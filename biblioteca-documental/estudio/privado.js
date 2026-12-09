"use strict";
(function(root){
 const MAX=32*1024*1024,RAW=256*1024*1024,enc=new TextEncoder(),dec=new TextDecoder("utf-8",{fatal:true}),aad=enc.encode("SN-BDA-08-PRIVATE-1"),hex=/^[a-f0-9]{64}$/;
 async function sha(bytes){return [...new Uint8Array(await crypto.subtle.digest("SHA-256",bytes))].map(x=>x.toString(16).padStart(2,"0")).join("")}
 function manifest(rows){
  if(!Array.isArray(rows)||rows.length!==48)throw Error("Se necesitan los 48 HTML originales de JFB.");
  const seen=new Set(),names=new Set(),counts={AT:0,NT:0};let size=0;
  for(const r of rows){if(!r||typeof r.name!=="string"||r.name.length>240||!/^.+\.html?$/i.test(r.name)||/[\/\\\u0000-\u001f]/.test(r.name)||!Object.hasOwn(counts,r.testament)||!hex.test(r.sha256)||seen.has(r.sha256)||names.has(r.name)||!Number.isSafeInteger(r.bytes)||r.bytes<1||r.bytes>32*1024*1024)throw Error("Inventario de originales no conforme.");seen.add(r.sha256);names.add(r.name);counts[r.testament]++;size+=r.bytes}
  if(counts.AT!==26||counts.NT!==22||size>RAW)throw Error("Colección incompleta o demasiado grande.");return size
 }
 async function pack(rows,files){
  const total=manifest(rows);if(files.length!==rows.length)throw Error("Selección inconsistente.");
  const header=enc.encode(JSON.stringify({schema:"SN-BDA-08-ORIGINALES-1",files:rows.map(({name,testament,sha256,bytes})=>({name,testament,sha256,bytes}))}));const prefix=new Uint8Array(4);new DataView(prefix.buffer).setUint32(0,header.length);
  const parts=[prefix,header];for(const r of rows){const f=files.find(x=>x.name===r.name&&x.size===r.bytes);if(!f||await sha(await f.arrayBuffer())!==r.sha256)throw Error("Un original cambió. No se guardó la colección.");parts.push(f)}
  const compressed=await new Response(new Blob(parts).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer();
  if(compressed.byteLength>MAX-28)throw Error("La colección comprimida excede el límite de copia privada.");return new Uint8Array(compressed)
 }
 async function unpack(compressed){
  if(!compressed.length||compressed.length>MAX-28)throw Error("Copia no admitida.");
  const reader=new Blob([compressed]).stream().pipeThrough(new DecompressionStream("gzip")).getReader(),parts=[];let size=0;
  try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>RAW+65540)throw Error("Copia descomprimida demasiado grande.");parts.push(value)}}finally{await reader.cancel().catch(()=>{})}
  const blob=new Blob(parts);if(blob.size<5)throw Error("Copia incompleta.");const len=new DataView(await blob.slice(0,4).arrayBuffer()).getUint32(0);
  if(len<1||len>65536||4+len>=blob.size)throw Error("Cabecera inválida.");
  const h=JSON.parse(dec.decode(await blob.slice(4,4+len).arrayBuffer()));if(h.schema!=="SN-BDA-08-ORIGINALES-1"||manifest(h.files)!==blob.size-4-len)throw Error("Inventario de copia inválido.");
  let offset=4+len;const files=[];for(const r of h.files){const bytes=await blob.slice(offset,offset+r.bytes).arrayBuffer();offset+=r.bytes;if(await sha(bytes)!==r.sha256)throw Error("Huella de original incorrecta.");files.push(new File([bytes],r.name,{type:"text/html"}))}
  return {files,rows:h.files}
 }
 async function seal(key,bytes){const iv=crypto.getRandomValues(new Uint8Array(12)),cipher=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:aad},key,bytes);return new Blob([iv,cipher]).arrayBuffer().then(b=>new Uint8Array(b))}
 async function unseal(key,bytes){if(bytes.length<29||bytes.length>MAX)throw Error("Copia cifrada inválida.");try{return new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv:bytes.slice(0,12),additionalData:aad},key,bytes.slice(12)))}catch{throw Error("La copia no corresponde a la clave de tu biblioteca documental o está dañada.")}}
 const open=()=>new Promise((ok,no)=>{const r=indexedDB.open("sn-bda-estudio-privado-v1",1);r.onupgradeneeded=()=>r.result.createObjectStore("data");r.onsuccess=()=>ok(r.result);r.onerror=()=>no(Error("Almacenamiento local no disponible."));r.onblocked=()=>no(Error("Cierra otras pestañas de la biblioteca."))});
 async function read(id="collection"){const d=await open();try{return await new Promise((ok,no)=>{const r=d.transaction("data").objectStore("data").get(id);r.onsuccess=()=>ok(r.result?new Uint8Array(r.result):null);r.onerror=()=>no(r.error)})}finally{d.close()}}
 // Immutable first copy; a concurrent tab or older recovery cannot overwrite it.
 async function save(bytes){const d=await open();try{await new Promise((ok,no)=>{const tx=d.transaction("data","readwrite");tx.oncomplete=ok;tx.onabort=()=>no(Error("Ya existe una colección guardada o no hay espacio. No se sustituyó."));tx.objectStore("data").add(bytes,"collection")})}finally{d.close()}}
 async function writeCache(bytes){const d=await open();try{await new Promise((ok,no)=>{const tx=d.transaction("data","readwrite");tx.oncomplete=ok;tx.onabort=()=>no(Error("No se pudo guardar el catálogo derivado."));tx.objectStore("data").put(bytes,"catalogue")})}finally{d.close()}}
 const repo="neuronova-apps/scriptura-nexus-biblioteca-privada",api="https://api.github.com/repos/"+repo,path="/contents/biblia-estudio/coleccion.bin";
 function base64(bytes){let s="";for(let i=0;i<bytes.length;i+=32768)s+=String.fromCharCode(...bytes.subarray(i,i+32768));return btoa(s)}
 function remote(token,transport=fetch){
  if(!/^github_pat_[A-Za-z0-9_]+$/.test(token))throw Error("Usa una credencial fine-grained limitada al repositorio privado.");
  async function call(p,method="GET",body,missing=false){const response=await transport(api+p,{method,headers:{Authorization:"Bearer "+token,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28",...(body?{"Content-Type":"application/json"}:{})},body:body?JSON.stringify(body):undefined,cache:"no-store",credentials:"omit",redirect:"error",referrerPolicy:"no-referrer"});if(response.status===404&&missing)return null;if(!response.ok)throw Error("GitHub respondió "+response.status+". Comprueba la credencial y el permiso Contents.");return response.json()}
  async function check(){const r=await call("");if(r.full_name?.toLowerCase()!==repo||r.private!==true||r.visibility!=="private"||r.default_branch!=="main")throw Error("El destino no es el repositorio privado autorizado.")}
  async function meta(){return call(path+"?ref=main","GET",undefined,true)}
  async function get(m){if(!m||!/^([a-f0-9]{40})$/.test(m.sha)||!Number.isSafeInteger(m.size)||m.size<29||m.size>MAX)throw Error("No hay una copia privada válida.");const b=await call("/git/blobs/"+m.sha);if(b.sha!==m.sha||b.encoding!=="base64"||typeof b.content!=="string"||b.content.length>MAX*2)throw Error("Copia remota inválida.");const bytes=Uint8Array.from(atob(b.content.replace(/\s/g,"")),c=>c.charCodeAt(0));if(bytes.length!==m.size)throw Error("Tamaño de copia incoherente.");return bytes}
  async function publish(bytes){await check();if(await meta())throw Error("Ya existe una copia privada. No se sobrescribirá.");if(bytes.length<29||bytes.length>MAX)throw Error("Copia demasiado grande.");await check();await call(path,"PUT",{message:"Guardar Biblia de estudio cifrada SN-BDA-08",branch:"main",content:base64(bytes)});const saved=await get(await meta());if(await sha(saved)!==await sha(bytes))throw Error("No se pudo confirmar la huella remota.");return saved.length}
  return {check,meta,get,publish}
 }
 root.SNBDA08Private={manifest,pack,unpack,seal,unseal,read,save,writeCache,remote,sha};
})(typeof window==="undefined"?globalThis:window);
