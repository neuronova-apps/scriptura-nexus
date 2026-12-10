"use strict";
(function(root){
 const SCHEMA="SN-BDA-10-HFC-1",MAX=32*1024*1024,RAW=64*1024*1024,enc=new TextEncoder(),dec=new TextDecoder("utf-8",{fatal:true}),aad=enc.encode(SCHEMA);
 const sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",b)),v=>v.toString(16).padStart(2,"0")).join("");
 function base64(b){let s="";for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(s)}
 function bytes(s){if(typeof s!=="string"||s.length>RAW*2)throw Error("Contenido fuera del límite.");return Uint8Array.from(atob(s),c=>c.charCodeAt(0))}
 function describe(name,text){
  if(/^SN_HFC_DOC_.+\.md$/i.test(name)){
   const header=/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(text)?.[1]||"";
   const value=k=>{const a=new RegExp("^"+k+":\\s*([^\\r\\n]+)","m").exec(header);return a?a[1].trim().replace(/^["']|["']$/g,""):""};
   const code=value("code"),title=/^#\s+(.+)$/m.exec(text)?.[1]||value("title")||name;
   return {kind:"hfc",code:/^DOC-\d{3}$/.test(code)?code:null,title,status:value("status")||"sin_estado_explicito",version:value("version")||null}
  }
  if(/^Diccionario de la Historia de la Iglesia Lexham\.html?$/i.test(name))return {kind:"lexham-historia",code:null,title:"Diccionario de la Historia de la Iglesia Lexham",status:"fuente_original_perfil_pendiente",version:null};
  throw Error("Archivo ajeno a Historia de la fe cristiana: "+name)
 }
 async function prepare(files,guard=()=>{},progress=()=>{}){
  if(!files.length||files.length>64)throw Error("Selecciona los documentos HFC disponibles y, opcionalmente, el HTML histórico.");
  const seen=new Set(),names=new Set(),rows=[];let total=0;
  for(const f of files){guard();if(!f.name||f.name.length>240||/[\\/\u0000-\u001f]/.test(f.name)||names.has(f.name)||f.size<1||f.size>RAW||total+f.size>RAW)throw Error("Selección inválida o demasiado grande.");names.add(f.name);total+=f.size;const b=new Uint8Array(await f.arrayBuffer()),hash=await sha(b);guard();if(seen.has(hash))throw Error("Original idéntico repetido: "+f.name);seen.add(hash);const meta=describe(f.name,dec.decode(b));rows.push({name:f.name,bytes:b.length,sha256:hash,...meta,data:base64(b)});progress(rows.length,files.length)}
  return {schema:SCHEMA,rows}
 }
 async function validate(p,guard=()=>{}){
  if(p?.schema!==SCHEMA||!Array.isArray(p.rows)||!p.rows.length||p.rows.length>64)throw Error("Colección incompatible.");
  const names=new Set(),hashes=new Set();let total=0;
  for(const r of p.rows){guard();if(typeof r.name!=="string"||r.name.length>240||/[\\/\u0000-\u001f]/.test(r.name)||names.has(r.name)||hashes.has(r.sha256)||!Number.isSafeInteger(r.bytes)||r.bytes<1||total+r.bytes>RAW)throw Error("Inventario incompatible.");const b=bytes(r.data);if(b.length!==r.bytes||await sha(b)!==r.sha256)throw Error("Huella de original incorrecta.");const m=describe(r.name,dec.decode(b));if(Object.keys(m).some(k=>m[k]!==r[k]))throw Error("Metadatos no concordantes.");total+=r.bytes;names.add(r.name);hashes.add(r.sha256)}
  guard();return p
 }
 function audit(p){const rows=p.rows.map(({data,...r})=>r),h=rows.filter(r=>r.kind==="hfc"),ids=new Map();for(const r of h)if(r.code)ids.set(r.code,(ids.get(r.code)||0)+1);return {schema:"SN-BDA-10-INVENTARIO-1",referenceHFC:31,files:rows,hfc:h.length,dictionary:rows.length-h.length,distinctCodes:ids.size,duplicateCodes:[...ids].filter(([,n])=>n>1).map(([code,count])=>({code,count})),withoutCode:h.filter(r=>!r.code).length,states:h.reduce((a,r)=>(a[r.status]=(a[r.status]||0)+1,a),Object.create(null)),limitations:["Inventario de originales, no revisión histórica o doctrinal","El número de documentos no prueba una historia cronológica completa","El diccionario se consulta como fuente sin artículo acreditado"]}}
 async function seal(key,p){const raw=enc.encode(JSON.stringify(p));if(raw.length>RAW*2)throw Error("Paquete demasiado grande.");const z=await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer();if(z.byteLength>MAX-28)throw Error("Copia comprimida excede 32 MiB.");const iv=crypto.getRandomValues(new Uint8Array(12)),cipher=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:aad},key,z);return new Blob([iv,cipher])}
 async function open(key,b,guard=()=>{}){if(!b||b.size<29||b.size>MAX)throw Error("Copia cifrada incompatible.");const z=await crypto.subtle.decrypt({name:"AES-GCM",iv:await b.slice(0,12).arrayBuffer(),additionalData:aad},key,await b.slice(12).arrayBuffer());guard();const reader=new Blob([z]).stream().pipeThrough(new DecompressionStream("gzip")).getReader(),parts=[];let n=0;try{for(;;){guard();const r=await reader.read();if(r.done)break;n+=r.value.length;if(n>RAW*2)throw Error("Copia descomprimida demasiado grande.");parts.push(r.value)}}finally{await reader.cancel().catch(()=>{})}return validate(JSON.parse(dec.decode(await new Blob(parts).arrayBuffer())),guard)}
 const db=()=>new Promise((ok,no)=>{const r=indexedDB.open("sn-bda-hfc-private-v1",1);r.onupgradeneeded=()=>r.result.createObjectStore("data");r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(Error("Cierra otras pestañas."))});
 async function read(){const d=await db();try{return await new Promise((ok,no)=>{const r=d.transaction("data").objectStore("data").get("collection");r.onsuccess=()=>ok(r.result||null);r.onerror=()=>no(r.error)})}finally{d.close()}}
 async function save(b,guard){const d=await db();try{guard();await new Promise((ok,no)=>{const tx=d.transaction("data","readwrite");tx.oncomplete=ok;tx.onabort=()=>no(Error("No se guardó: existe una colección o falta espacio."));tx.objectStore("data").add(b,"collection")})}finally{d.close()}}
 const source=r=>dec.decode(bytes(r.data));
 const api={SCHEMA,describe,prepare,validate,audit,seal,open,read,save,source,sha};if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA10=api;
})(globalThis);
