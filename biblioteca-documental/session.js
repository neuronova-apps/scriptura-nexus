"use strict";
(function(root){
 const DB="sn-bda-study-session-v1",STORE="sessions",SKEY="sn-bda-tab-v1",TKEY="sn-bda-trusted-v1",SIGNAL="sn-bda-session-event-v1";
 const OWNERS=["biblioteca-local","documentos-locales-v1"],HOUR=3600000,SESSION=12*HOUR,TRUST=30*24*HOUR;
 let dbPromise,active=null,timer=null,disposeWatch=null;
 const req=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error||Error("No se pudo acceder a la sesión"))});
 const done=tx=>new Promise((ok,no)=>{tx.oncomplete=ok;tx.onabort=()=>no(tx.error||Error("Sesión cancelada"));tx.onerror=()=>{}});
 function db(){if(!dbPromise)dbPromise=new Promise((ok,no)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE);r.onsuccess=()=>{r.result.onversionchange=()=>{r.result.close();dbPromise=null};ok(r.result)};r.onerror=()=>{dbPromise=null;no(r.error)};r.onblocked=()=>{dbPromise=null;no(Error("Cierra otras pestañas para iniciar sesión"))}});return dbPromise}
 const random=()=>Array.from(crypto.getRandomValues(new Uint8Array(24)),x=>x.toString(16).padStart(2,"0")).join("");
 const readMarker=()=>{try{return sessionStorage.getItem(SKEY)||localStorage.getItem(TKEY)||""}catch{return ""}};
 function clearMarkers(expected){try{if(!expected||sessionStorage.getItem(SKEY)===expected)sessionStorage.removeItem(SKEY);if(!expected||localStorage.getItem(TKEY)===expected)localStorage.removeItem(TKEY)}catch{}}
 function notify(){try{localStorage.setItem(SIGNAL,random())}catch{}}
 async function current(){const d=await db();return req(d.transaction(STORE).objectStore(STORE).get("active"))}
 async function remove(expected){const d=await db(),tx=d.transaction(STORE,"readwrite"),finish=done(tx),s=tx.objectStore(STORE);if(expected){const r=s.get("active");r.onsuccess=()=>{if(r.result?.id===expected)s.delete("active")}}else s.delete("active");await finish}
 function valid(r,marker){const now=Date.now();return !!r&&!!marker&&r.id===marker&&/^[a-f0-9]{48}$/.test(marker)&&Number.isSafeInteger(r.created)&&Number.isSafeInteger(r.expires)&&r.created<=now&&now<r.expires&&r.expires-r.created===(r.trusted?TRUST:SESSION)&&r.keys&&typeof r.keys==="object"}
 async function start(vault,owner,pass,otherPass,remember,mode="unlock",independent=false){
  if(!OWNERS.includes(owner))throw Error("Colección no admitida");
  const otherOwner=OWNERS.find(x=>x!==owner),other=root.SNPBibleVault(otherOwner),keys={};let warning="";
  try{
   if(independent){await vault.unlock(pass,mode);keys[owner]=vault.sessionKey()}
   try{const info=await other.inspect();
   if(info.configured&&info.files>0){try{await other.unlock(otherPass||pass,"unlock")}catch{throw Error("No se pudo desbloquear la otra biblioteca. Si usa una frase distinta, escríbela en el campo opcional.")}keys[otherOwner]=other.sessionKey()}}
   catch(e){if(!independent)throw e;warning="La otra biblioteca permanece bloqueada. Puedes abrirla con su propia frase."}
   if(!independent){await vault.unlock(pass,mode);keys[owner]=vault.sessionKey()}
   const created=Date.now(),id=random(),trusted=!!remember,r={id,created,expires:created+(trusted?TRUST:SESSION),trusted,keys};
   try{
    const d=await db(),tx=d.transaction(STORE,"readwrite"),finish=done(tx);tx.objectStore(STORE).put(r,"active");await finish;
    clearMarkers();if(trusted)localStorage.setItem(TKEY,id);else sessionStorage.setItem(SKEY,id);
    active=r;notify();if(trusted)try{root.navigator.storage?.persist?.().catch(()=>{})}catch{}return {mode:trusted?"trusted":"tab",expires:r.expires,warning}
   }catch(e){try{await remove(id)}catch{}clearMarkers(id);active=null;return {mode:"manual",warning}}
  }finally{other.lock()}
 }
 async function resume(vault,owner){
  try{const marker=readMarker(),r=await current();if(!valid(r,marker)){if(r&&Date.now()>=r.expires){await remove(r.id);clearMarkers(r.id)}return null}if(!r.keys[owner])return null;
   await vault.resumeSession(r.keys[owner]);const latest=await current();if(!valid(latest,readMarker())||latest.id!==r.id){vault.lock();return null}active=r;return {mode:r.trusted?"trusted":"tab",expires:r.expires}
  }catch{vault.lock();return null}
 }
 async function end(){const id=active?.id||readMarker();active=null;if(disposeWatch){disposeWatch();disposeWatch=null}if(id)clearMarkers(id);if(timer)clearTimeout(timer);try{if(id)await remove(id);return true}catch{return false}finally{notify()}}
 // The maximum portable setTimeout delay is 2^31-1 ms (about 24.8 days).
 // Recheck long trusted sessions periodically instead of overflowing the timer.
 function watch(onLock){
  if(disposeWatch)disposeWatch();let stopped=false,checking=false;const id=active?.id;
  function close(){if(stopped||active?.id!==id)return;active=null;clearMarkers(id);disposeWatch?.();disposeWatch=null;onLock()}
  async function check(){if(stopped||checking||active?.id!==id)return;checking=true;try{const r=await current();if(stopped||active?.id!==id)return;if(!valid(r,readMarker())||r.id!==id){if(r?.id===id&&Date.now()>=r.expires)try{await remove(id)}catch{}close()}}catch{close()}finally{checking=false}}
  function schedule(){if(stopped||active?.id!==id)return;const remaining=active.expires-Date.now();if(remaining<=0){check();return}timer=setTimeout(async()=>{await check();schedule()},Math.min(remaining,3600000))}
  const storage=e=>{if(e.key===SIGNAL||e.key===TKEY||e.key===null)check()},visible=()=>{if(!document.hidden)check()},pageshow=e=>{if(e.persisted)check()};
  root.addEventListener("storage",storage);document.addEventListener("visibilitychange",visible);root.addEventListener("pageshow",pageshow);disposeWatch=()=>{stopped=true;root.removeEventListener("storage",storage);document.removeEventListener("visibilitychange",visible);root.removeEventListener("pageshow",pageshow);if(timer)clearTimeout(timer)};schedule();
 }
 root.SNBDASession={start,startIndependent:(vault,owner,pass,otherPass,remember,mode="unlock")=>start(vault,owner,pass,otherPass,remember,mode,true),resume,end,watch};
})(window);
