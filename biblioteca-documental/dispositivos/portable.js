"use strict";
(function(root){
 const owners=["biblioteca-local","documentos-locales-v1"],MAX=512*1024*1024,MAX_RECORD=64*1024*1024+16,enc=new TextEncoder(),dec=new TextDecoder("utf-8",{fatal:true});
 function bytes(a){return a instanceof Uint8Array?a:new Uint8Array(a)}
 function encode(snapshots){
  const chunks=[],headers=[];let offset=0;
  function take(value){const b=bytes(value);if(!b.length||offset+b.length>MAX)throw Error("Copia demasiado grande");const spec={offset,length:b.length};offset+=b.length;chunks.push(b);return spec}
  function cipher(r){return {iv:take(r.iv),cipher:take(r.cipher)}}
  for(const s of snapshots)headers.push({owner:s.owner,salt:take(s.salt),proof:cipher(s.proof),seal:cipher(s.seal),entries:s.entries.map(r=>({id:r.id,...cipher(r)}))});
  const header=enc.encode(JSON.stringify({schema:"SN-BDA-PORTABLE-1",collections:headers}));if(header.length>1024*1024)throw Error("Manifiesto demasiado grande");
  const prefix=new Uint8Array(4);new DataView(prefix.buffer).setUint32(0,header.length);
  if(4+header.length+offset>MAX)throw Error("Copia demasiado grande");
  return new Blob([prefix,header,...chunks],{type:"application/octet-stream"});
 }
 async function decode(file){
  if(file.size<5||file.size>MAX)throw Error("Tamaño de copia no admitido");
  const size=new DataView(await file.slice(0,4).arrayBuffer()).getUint32(0);if(size<1||size>1024*1024||4+size>=file.size)throw Error("Cabecera inválida");
  const h=JSON.parse(dec.decode(await file.slice(4,4+size).arrayBuffer()));if(h.schema!=="SN-BDA-PORTABLE-1"||!Array.isArray(h.collections)||!h.collections.length||h.collections.length>2)throw Error("Formato de copia incompatible");
  let cursor=0;const used=new Set(),out=[],start=4+size;
  async function take(s,min,max=min){if(!s||!Number.isSafeInteger(s.offset)||!Number.isSafeInteger(s.length)||s.offset!==cursor||s.length<min||s.length>max||start+cursor+s.length>file.size)throw Error("Registro de copia inválido");const b=await file.slice(start+cursor,start+cursor+s.length).arrayBuffer();cursor+=s.length;return b}
  async function cipher(r,proof=false,seal=false){return {iv:new Uint8Array(await take(r.iv,12)),cipher:await take(r.cipher,proof?28:17,proof?28:seal?65536:MAX_RECORD)}}
  for(const c of h.collections){if(!owners.includes(c.owner)||used.has(c.owner)||!Array.isArray(c.entries)||!c.entries.length||c.entries.length>(c.owner===owners[0]?10:74))throw Error("Colección inválida");used.add(c.owner);
   const s={owner:c.owner,salt:new Uint8Array(await take(c.salt,16)),proof:await cipher(c.proof,true),seal:await cipher(c.seal,false,true),entries:[]},ids=new Set();
   for(const r of c.entries){if(typeof r.id!=="string"||! /^[A-Z0-9_]{1,64}$/.test(r.id)||ids.has(r.id))throw Error("Identidad inválida o repetida");ids.add(r.id);s.entries.push({id:r.id,...await cipher(r)})}out.push(s);
  }
  if(start+cursor!==file.size)throw Error("Datos adicionales o incompletos");return out
 }
 root.SNBDAPortable={encode,decode,owners};
})(window);
