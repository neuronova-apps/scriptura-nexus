"use strict";
(function(root){
 const EXPECTED=Object.freeze({
  "SN_HFC_RD_04_CATALOGO_MAESTRO.json": "c9d8e627b5346c61e1d3831c3fc186dac226326529f79a658659ac3472b32037",
  "SN_HFC_RD_04_INDICE_HISTORICO.json": "d290a40c6bba33654050780bd36c48c9b160ae5b83d4790b13b82868d04efef1",
  "SN_HFC_RD_04_INDICE_DOCTRINAL_CONFESIONAL.json": "bfa2680f7c58417dd752dfa0433735e4ee5a8fe5d6a69e44dc7c148a6b2907ec",
  "SN_HFC_RD_04_INDICE_BIBLICO.json": "df5b7f7e1575cfe6d54762e6d98e720d2c01db67947c0b1681d96e664e84b4bd",
  "SN_HFC_RD_04_INDICE_LINGUISTICO.json": "8ce9d8b967f29e99fdb95fa123271357bbeb0adc8bd25d47284603c375e9b139",
  "SN_HFC_RD_04_CATALOGO_FUENTES.json": "a97c533320e7ff3689fe0d09c7e355221668e7a55cb5786f3e286f17e19226b2",
  "SN_HFC_RD_04_REGISTRO_RESERVAS.json": "2a9e280863b136c987e40d8fb8012ea9cef533e3c17f442669cedb442d9f913c",
  "SN_HFC_RD_04_RELACIONES_DOCUMENTALES.json": "75db881107a0ee3b68091de48b0bfe486f2e4efecf93b8cbd062f3489e505272",
  "SN_HFC_RD_05_CONCILIACION_FINAL_FUENTES.json": "e558728d90fd7aac0f7648198ef619c92eb78c4296662945baf3afe33c5699dc",
  "SN_HFC_RD_05_REGISTRO_RESERVAS_FINALES.json": "2361e7f6344142b2228e54119088d2a0160cd81b96f83235a4a4047e36450210"
});

 const SCHEMA="SN-BDA-10-INDICES-1",MAX=32*1024*1024,RAW=64*1024*1024,enc=new TextEncoder(),dec=new TextDecoder("utf-8",{fatal:true}),aad=enc.encode(SCHEMA);
 const sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",b)),v=>v.toString(16).padStart(2,"0")).join("");
 function b64(b){let s="";for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(s)}
 function bytes(s){if(typeof s!=="string"||s.length>RAW*2)throw Error("Contenido de índice inválido.");return Uint8Array.from(atob(s),c=>c.charCodeAt(0))}
 function parse(b){const v=JSON.parse(dec.decode(b));if(!v||typeof v!=="object")throw Error("Índice JSON no estructurado.");return v}
 const names=Object.keys(EXPECTED);
 async function validate(p,guard=()=>{}){
  if(p?.schema!==SCHEMA||!Array.isArray(p.rows)||p.rows.length!==names.length)throw Error("Se requieren los diez índices y catálogos autorizados.");
  const seen=new Set();let total=0;
  for(const r of p.rows){guard();if(!Object.hasOwn(EXPECTED,r.name)||seen.has(r.name)||r.sha256!==EXPECTED[r.name])throw Error("Índice no autorizado o duplicado.");const b=bytes(r.data);total+=b.length;if(!b.length||total>RAW||b.length!==r.bytes||await sha(b)!==r.sha256)throw Error("Huella de índice incorrecta: "+r.name);parse(b);seen.add(r.name)}
  guard();return p
 }
 async function prepare(files,guard=()=>{},progress=()=>{}){
  if(files.length!==names.length)throw Error("Selecciona los diez archivos JSON autorizados.");
  const map=new Map(files.map(f=>[f.name,f]));if(map.size!==names.length||names.some(n=>!map.has(n)))throw Error("Selección incompleta o duplicada.");
  const rows=[];let total=0;
  for(const name of names){guard();const f=map.get(name);total+=f.size;if(f.size<1||total>RAW)throw Error("Selección de índices demasiado grande.");const b=new Uint8Array(await f.arrayBuffer()),hash=await sha(b);if(hash!==EXPECTED[name])throw Error("Huella no coincidente: "+name);parse(b);rows.push({name,bytes:b.length,sha256:hash,data:b64(b)});progress(rows.length,names.length)}
  return validate({schema:SCHEMA,rows},guard)
 }
 function shape(v){if(Array.isArray(v))return {type:"array",count:v.length,fields:[...new Set(v.slice(0,32).flatMap(x=>x&&typeof x==="object"&&!Array.isArray(x)?Object.keys(x):[]))].sort()};return {type:"object",fields:Object.entries(v).map(([key,value])=>({key,type:Array.isArray(value)?"array":value===null?"null":typeof value,...(Array.isArray(value)?{count:value.length,fields:[...new Set(value.slice(0,32).flatMap(x=>x&&typeof x==="object"&&!Array.isArray(x)?Object.keys(x):[]))].sort()}: {})}))}}
 function audit(p){return {schema:"SN-BDA-10-INDICES-INVENTARIO-1",files:p.rows.map(({name,bytes:n,sha256,data})=>({name,bytes:n,sha256,structure:shape(parse(bytes(data)))})),verified:p.rows.length,reference:names.length,finalSources:"SN_HFC_RD_05_CONCILIACION_FINAL_FUENTES.json",finalReserves:"SN_HFC_RD_05_REGISTRO_RESERVAS_FINALES.json"}}
 async function seal(key,p){const z=await new Response(new Blob([enc.encode(JSON.stringify(p))]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer();if(z.byteLength>MAX-28)throw Error("Índices cifrados exceden 32 MiB.");const iv=crypto.getRandomValues(new Uint8Array(12));return new Blob([iv,await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:aad},key,z)])}
 async function open(key,b,guard=()=>{}){if(!b||b.size<29||b.size>MAX)throw Error("Paquete de índices incompatible.");const z=await crypto.subtle.decrypt({name:"AES-GCM",iv:await b.slice(0,12).arrayBuffer(),additionalData:aad},key,await b.slice(12).arrayBuffer());const reader=new Blob([z]).stream().pipeThrough(new DecompressionStream("gzip")).getReader(),parts=[];let n=0;try{for(;;){guard();const r=await reader.read();if(r.done)break;n+=r.value.length;if(n>RAW*2)throw Error("Índices descomprimidos demasiado grandes.");parts.push(r.value)}}finally{await reader.cancel().catch(()=>{})}return validate(JSON.parse(dec.decode(await new Blob(parts).arrayBuffer())),guard)}
 const db=()=>new Promise((ok,no)=>{const r=indexedDB.open("sn-bda-hfc-indices-v1",1);r.onupgradeneeded=()=>r.result.createObjectStore("data");r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(Error("Cierra otras pestañas."))});
 async function read(){const d=await db();try{return await new Promise((ok,no)=>{const r=d.transaction("data").objectStore("data").get("indices");r.onsuccess=()=>ok(r.result||null);r.onerror=()=>no(r.error)})}finally{d.close()}}
 async function save(b,guard=()=>{}){const d=await db();try{guard();await new Promise((ok,no)=>{const tx=d.transaction("data","readwrite");tx.oncomplete=ok;tx.onabort=()=>no(Error("No se guardaron los índices: ya existe una copia o falta espacio."));tx.objectStore("data").add(b,"indices")})}finally{d.close()}}
 function sources(p){if(p?.schema!==SCHEMA||p.rows.length!==names.length)throw Error("Colección de índices incompatible.");return new Map(p.rows.map(r=>[r.name,parse(bytes(r.data))]))}
 const api={EXPECTED,SCHEMA,prepare,validate,audit,shape,seal,open,read,save,sources};if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA102=api;
})(globalThis);
