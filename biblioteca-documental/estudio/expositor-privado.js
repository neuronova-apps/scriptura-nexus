"use strict";
(function(root){
 const MAX=32*1024*1024, AAD=new TextEncoder().encode("SN-BDA-08-EXPOSITOR-PRIVATE-1");
 const DB="sn-bda-expositor-privado-v1",KEY="collection",repo="neuronova-apps/scriptura-nexus-biblioteca-privada",api="https://api.github.com/repos/"+repo,path="/contents/biblia-estudio-expositor/coleccion.bin";
 const valid=bytes=>bytes instanceof Uint8Array&&bytes.length>=29&&bytes.length<=MAX+28;
 const sha=bytes=>root.SNGuzikPackage.sha(bytes);
 async function seal(key,bytes){
  if(!(bytes instanceof Uint8Array)||!bytes.length||bytes.length>MAX)throw Error("Documento no admitido.");
  const iv=crypto.getRandomValues(new Uint8Array(12)),encrypted=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:AAD},key,bytes);
  return new Uint8Array(await new Blob([iv,encrypted]).arrayBuffer());
 }
 async function unseal(key,bytes){
  if(!valid(bytes))throw Error("Copia privada no admitida.");
  try{return new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv:bytes.slice(0,12),additionalData:AAD},key,bytes.slice(12)))}
  catch{throw Error("La copia está dañada o no corresponde a la frase de la biblioteca documental.")}
 }
 const open=()=>new Promise((ok,no)=>{
  const r=indexedDB.open(DB,1);let blocked=false;
  r.onupgradeneeded=()=>r.result.createObjectStore("data");r.onsuccess=()=>{if(blocked){r.result.close();return}r.result.onversionchange=()=>r.result.close();ok(r.result)};
  r.onerror=()=>no(Error("Almacenamiento local no disponible."));r.onblocked=()=>{blocked=true;no(Error("Cierra otras pestañas de la biblioteca."))}
 });
 async function read(){
  const d=await open();try{return await new Promise((ok,no)=>{const r=d.transaction("data").objectStore("data").get(KEY);r.onsuccess=()=>ok(r.result?new Uint8Array(r.result):null);r.onerror=()=>no(r.error)})}finally{d.close()}
 }
 async function save(bytes){
  if(!valid(bytes))throw Error("Copia privada no admitida.");
  const d=await open();try{await new Promise((ok,no)=>{const tx=d.transaction("data","readwrite");tx.oncomplete=ok;tx.onabort=()=>no(Error("Ya existe una copia local o no hay espacio. No se sustituyó."));tx.objectStore("data").add(bytes,KEY)})}finally{d.close()}
 }
 function base64(bytes){let s="";for(let i=0;i<bytes.length;i+=32768)s+=String.fromCharCode(...bytes.subarray(i,i+32768));return btoa(s)}
 function remote(token,transport=fetch){
  if(!/^github_pat_[A-Za-z0-9_]+$/.test(token))throw Error("Usa una credencial fine-grained del repositorio privado.");
  async function call(p,method="GET",body,missing=false){const response=await transport(api+p,{method,headers:{Authorization:"Bearer "+token,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28",...(body?{"Content-Type":"application/json"}:{})},body:body?JSON.stringify(body):undefined,cache:"no-store",credentials:"omit",redirect:"error",referrerPolicy:"no-referrer"});if(response.status===404&&missing)return null;if(!response.ok)throw Error("GitHub respondió "+response.status+". Comprueba la credencial y el permiso Contents.");return response.json()}
  async function check(){const r=await call("");if(r.full_name?.toLowerCase()!==repo||r.private!==true||r.visibility!=="private"||r.default_branch!=="main")throw Error("El destino no es el repositorio privado autorizado.")}
  async function meta(){return call(path+"?ref=main","GET",undefined,true)}
  async function get(m){if(!m||!/^([a-f0-9]{40})$/.test(m.sha)||!Number.isSafeInteger(m.size)||m.size<29||m.size>MAX+28)throw Error("No hay una copia privada del Expositor.");const b=await call("/git/blobs/"+m.sha);if(b.sha!==m.sha||b.encoding!=="base64"||typeof b.content!=="string"||b.content.length>(MAX+28)*2)throw Error("Copia remota inválida.");const bytes=Uint8Array.from(atob(b.content.replace(/\s/g,"")),c=>c.charCodeAt(0));if(bytes.length!==m.size||!valid(bytes))throw Error("Tamaño de copia incoherente.");return bytes}
  async function publish(bytes,guard=()=>{}){guard();if(!valid(bytes))throw Error("Copia no admitida.");await check();if(await meta())throw Error("Ya existe una copia privada del Expositor. No se sobrescribirá.");await check();guard();await call(path,"PUT",{message:"Guardar estudio del Expositor cifrado",branch:"main",content:base64(bytes)});guard();const saved=await get(await meta());if(await sha(saved)!==await sha(bytes))throw Error("No se pudo confirmar la huella remota.");return saved.length}
  return {check,meta,get,publish}
 }
 root.SNExpositorPrivate={seal,unseal,read,save,remote};
})(typeof window==="undefined"?globalThis:window);
