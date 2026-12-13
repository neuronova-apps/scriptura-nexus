"use strict";
(function(root){
 const DB="sn-bda-study-session-v1",STORE="sessions",DEVICE="device-v2",LEGACY="active",REVOKED="sn-bda-device-revoked-v2",SIGNAL="sn-bda-device-lock-v2";
 const OWNERS=["biblioteca-local","documentos-locales-v1"];
 let active=null,disposeWatch=null,epoch=0;
 const random=()=>Array.from(crypto.getRandomValues(new Uint8Array(24)),x=>x.toString(16).padStart(2,"0")).join("");
 const req=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error||Error("No se pudo acceder al almacenamiento de acceso"))});
 const done=tx=>new Promise((ok,no)=>{tx.oncomplete=ok;tx.onabort=()=>no(tx.error||Error("Operación de acceso cancelada"));tx.onerror=()=>{}});
 function db(){return new Promise((ok,no)=>{const r=indexedDB.open(DB,1);let blocked=false;r.onupgradeneeded=()=>r.result.createObjectStore(STORE);r.onsuccess=()=>{if(blocked){r.result.close();return}r.result.onversionchange=()=>r.result.close();ok(r.result)};r.onerror=()=>no(r.error);r.onblocked=()=>{blocked=true;no(Error("Almacenamiento de acceso ocupado"))}})}
 const revoked=id=>{try{return localStorage.getItem(REVOKED)===id}catch{return false}};
 function valid(r){return !!r&&r.version===2&&/^[a-f0-9]{48}$/.test(r.id)&&!!r.keys&&typeof r.keys==="object"&&!revoked(r.id)}
 function clearLegacy(){try{sessionStorage.removeItem("sn-bda-tab-v1");localStorage.removeItem("sn-bda-trusted-v1")}catch{}}
 async function current(){const d=await db();try{return await req(d.transaction(STORE).objectStore(STORE).get(DEVICE))}finally{d.close()}}
 async function read(){try{return await current()}catch{return await current()}}
 async function save(keys){
  const d=await db();try{
   const tx=d.transaction(STORE,"readwrite"),finish=done(tx),s=tx.objectStore(STORE);let record;
   const r=s.get(DEVICE);
   r.onsuccess=()=>{const old=valid(r.result)?r.result:null;record={version:2,id:old?.id||random(),keys:{...(old?.keys||{}),...keys}};s.put(record,DEVICE);s.delete(LEGACY)};
   await finish;clearLegacy();return record;
  }finally{d.close()}
 }
 async function erase(){const d=await db();try{const tx=d.transaction(STORE,"readwrite"),finish=done(tx),s=tx.objectStore(STORE);s.delete(DEVICE);s.delete(LEGACY);await finish}finally{d.close()}}
 async function start(vault,owner,pass,otherPass,remember,mode="unlock",independent=false){
  if(!OWNERS.includes(owner))throw Error("Colección no admitida");
  const mark=epoch,otherOwner=OWNERS.find(x=>x!==owner),other=root.SNPBibleVault(otherOwner),keys={};let warning="";
  try{
   if(independent){await vault.unlock(pass,mode);keys[owner]=vault.sessionKey()}
   try{const info=await other.inspect();if(info.configured&&info.files>0){try{await other.unlock(otherPass||pass,"unlock")}catch{throw Error("No se pudo desbloquear la otra biblioteca. Si usa una frase distinta, escríbela en el campo opcional.")}keys[otherOwner]=other.sessionKey()}}
   catch(e){if(!independent)throw e;warning="La otra biblioteca permanece bloqueada. Puedes abrirla con su propia frase."}
   if(!independent){await vault.unlock(pass,mode);keys[owner]=vault.sessionKey()}
   if(mark!==epoch){vault.lock();throw Error("Acceso cancelado por cierre voluntario")}
   if(!remember)return {mode:"manual",warning};
   try{
    active=await save(keys);
    if(mark!==epoch){vault.lock();throw Error("Acceso cancelado")}
    try{root.navigator.storage?.persist?.().catch(()=>{})}catch{}
    return {mode:"trusted",warning};
   }catch(e){if(mark!==epoch)throw e;return {mode:"manual",warning:"No se pudo recordar el acceso en este navegador. "+warning}}
  }finally{other.lock()}
 }
 async function resume(vault,owner){
  if(!OWNERS.includes(owner))return null;
  const mark=epoch;
  try{
   const r=await read();if(!valid(r)||!r.keys[owner])return null;
   await vault.resumeSession(r.keys[owner]);
   const latest=await read();
   if(mark!==epoch||!valid(latest)||latest.id!==r.id){vault.lock();return null}
   active=latest;return {mode:"trusted"};
  }catch{vault.lock();return null}
 }
 function announce(id){
  const msg={kind:"lock",id,event:random()};
  try{localStorage.setItem(SIGNAL,JSON.stringify(msg))}catch{}
  try{const ch=new root.BroadcastChannel(SIGNAL);ch.postMessage(msg);ch.close()}catch{}
 }
 async function end(){
  epoch++;let id=active?.id||null;active=null;
  if(disposeWatch){disposeWatch();disposeWatch=null}
  try{id=(await read())?.id||id}catch{}
  let revokedLocally=false;
  if(id)try{localStorage.setItem(REVOKED,id);revokedLocally=true}catch{}
  clearLegacy();
  let erased=false;try{await erase();erased=true}catch{}
  announce(id);
  if(!erased&&!revokedLocally){try{root.alert("El acceso se cerrará en esta página, pero no se pudo retirar la autorización guardada. Vuelve a cerrar el acceso cuando el almacenamiento esté disponible.")}catch{}}
  return erased||revokedLocally;
 }
 // No timers, no expiration, no checks on visibility or page navigation.
 // Only an explicit logout message from another tab locks an open reader.
 function watch(onLock){
  if(disposeWatch)disposeWatch();
  let stopped=false,ch=null;
  const receive=msg=>{if(stopped||msg?.kind!=="lock"||!active||(msg.id&&msg.id!==active.id))return;epoch++;active=null;disposeWatch?.();disposeWatch=null;onLock()};
  const storage=e=>{if(e.key!==SIGNAL||!e.newValue)return;try{receive(JSON.parse(e.newValue))}catch{}};
  root.addEventListener("storage",storage);
  try{ch=new root.BroadcastChannel(SIGNAL);ch.onmessage=e=>receive(e.data)}catch{}
  disposeWatch=()=>{stopped=true;root.removeEventListener("storage",storage);if(ch)ch.close()};
 }
 root.SNBDASession={start,startIndependent:(vault,owner,pass,otherPass,remember,mode="unlock")=>start(vault,owner,pass,otherPass,remember,mode,true),resume,end,watch};
})(window);
