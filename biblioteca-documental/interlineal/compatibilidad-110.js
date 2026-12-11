"use strict";(function(root){const api=(function compatFactory(root){
 const HEX=/^[a-f0-9]{64}$/,GIT=/^[a-f0-9]{40}$/,MAX=16*1024*1024,API="https://api.github.com/repos/neuronova-apps/scriptura-nexus-biblioteca-privada";
 const id=p=>p+"|09.6.6-compatible-dictionary";
 function error(e){const name=e?.name||"Error",message=String(e?.message||"").trim();return message?(name==="Error"?message:name+": "+message):({OperationError:"OperationError: no se pudo autenticar o descifrar el registro con la clave y la vinculación esperadas.",QuotaExceededError:"QuotaExceededError: almacenamiento local insuficiente.",AbortError:"AbortError: operación interrumpida por el navegador.",NotReadableError:"NotReadableError: el navegador no pudo leer el registro.",DataError:"DataError: registro incompatible."}[name]||name+": el navegador no proporcionó detalles.")}
 async function fromText(raw,T){if(typeof raw!=="string"||new TextEncoder().encode(raw).length>MAX)throw Error("Diccionario fuera de límite.");const pack=root.SNStrongES.validate(JSON.parse(raw)),sha256=await T.hash(new TextEncoder().encode(raw));return {raw,pack,identity:{sha256,status:pack.status,counts:pack.counts}}}
 async function read(key,prefix,T){const rec=await T.read(id(prefix));if(!rec)return null;const x=await T.unseal(key,id(prefix),rec),d=await fromText(x.raw,T);if(x.sha256!==d.identity.sha256)throw Error("Huella del diccionario compatible incorrecta.");return d}
 async function save(key,prefix,d,T,guard){const k=id(prefix),old=await read(key,prefix,T);if(old){if(old.identity.sha256!==d.identity.sha256)throw Error("Ya existe otra edición vinculada; no se sobrescribe.");return}const rec=await T.seal(key,k,{raw:d.raw,sha256:d.identity.sha256});guard();await T.add(k,rec,guard);const back=await read(key,prefix,T);if(back.identity.sha256!==d.identity.sha256)throw Error("No se conservó el diccionario compatible.")}
 async function remote(key,token,ref,T,guard){
  if(!GIT.test(ref)||!/^github_pat_[A-Za-z0-9_]+$/.test(token))throw Error("Referencia o credencial no válida.");
  await root.SNBDAcentral.client(token).check();
  async function get(path){guard();const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),90000);try{const r=await fetch(API+path,{headers:{Authorization:"Bearer "+token,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"},credentials:"omit",cache:"no-store",redirect:"error",referrerPolicy:"no-referrer",signal:controller.signal});if(!r.ok)throw Error("Strong: GitHub respondió "+r.status+".");return await r.json()}finally{clearTimeout(timer)}}
  const m=await get("/contents/strong-es/coleccion.bin?ref="+ref);if(!GIT.test(m.sha)||!Number.isSafeInteger(m.size)||m.size<29||m.size>MAX+28)throw Error("Inventario Strong inválido.");
  const b=await get("/git/blobs/"+m.sha);if(b.sha!==m.sha||b.encoding!=="base64"||typeof b.content!=="string"||b.content.length>24*1024*1024)throw Error("Fragmento Strong inválido.");const bytes=Uint8Array.from(atob(b.content.replace(/\s/g,"")),c=>c.charCodeAt(0));if(bytes.length!==m.size)throw Error("Tamaño Strong incompatible.");
  const plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:bytes.slice(0,12),additionalData:new TextEncoder().encode("SN-BDA-STRONG-ES-1|Editorial Caribe 2002")},key,bytes.slice(12));guard();return fromText(new TextDecoder("utf-8",{fatal:true}).decode(plain),T)
 }
 async function select(c,records,T,Q,token,remoteCommit,status,guard){
  // First authenticate the original candidate manifest, independent of dictionary selection.
  status("Autenticando manifiesto de reconstrucción 09.6.3…");try{await T.unseal(c.key,c.prefix+"|manifest",records[376])}catch(e){throw Error("Manifiesto 09.6.3: "+error(e))}
  const prefix=hash=>c.prefix+"|"+Q.VERSION+"|"+c.mh+"|"+hash+"|"+c.bhash;
  async function matches(hash){if(!HEX.test(hash))return false;try{const a=await T.unseal(c.key,prefix(hash)+"|manifest",records[377]);return a.schema===Q.REPORT&&a.dictionary?.sha256===hash&&a.sourceManifestSha256===c.mh&&a.catalogHash===c.ch}catch(e){if(e?.name==="OperationError")return false;throw e}}
  status("Autenticando manifiesto de cotejo 09.6.4…");
  if(await matches(c.dh))return {hash:c.dh,alternate:false};
  const saved=await read(c.key,c.prefix,T);if(saved&&await matches(saved.identity.sha256))return {hash:saved.identity.sha256,alternate:true};
  // Read the exact historical dictionary at the backup commit. Never replace current Strong.
  // The backup commit was confirmed in GitHub; current HEAD may have changed since publication.
  const refs=[...new Set([ "55a0fb3824e24eff103a152350fa6e1fa1c7b9b0",remoteCommit,"65f07dc1d0b05df50e0182d2a8649c58d622cf75","d13afa7cbaa54bccd247d30687de26426a5420a8","0e05609a8a73dfff3f68bb39c052e5bb5b30f198","b4213abd3b9cf7a71538a4c794d1359d4d1a0956","d46a2e3ddb1dc7ea975af5683f57e8f106c10c79","114f8108e2ec60c3cc4f20e656d269b1f8e96da3","60ef0fd6dc963e78b3e69cb3ae75cf604470bbf5","aeb2b905d7e0290258243684486c68f6016b3257"].filter(r=>GIT.test(r)))],seen=new Set([c.dh]);let last="";
  for(const [i,ref] of refs.entries()){guard();status("Buscando edición Strong del cotejo ("+(i+1)+"/"+refs.length+")…");let d;try{d=await remote(c.key,token,ref,T,guard)}catch(e){last=error(e);if(e?.name!=="OperationError")throw Error("Recuperación Strong histórica: "+last);continue}if(seen.has(d.identity.sha256))continue;seen.add(d.identity.sha256);if(await matches(d.identity.sha256)){await save(c.key,c.prefix,d,T,guard);return {hash:d.identity.sha256,alternate:true}}}
  throw Error("El manifiesto 09.6.3 se autentica, pero ninguna edición Strong privada disponible abre el cotejo 09.6.4. Se necesita la edición exacta del equipo de origen; no se reemplazó ningún diccionario."+(last?" Último detalle: "+last:""));
 }
 return {error,read,select}
})(root);if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA110Compat=api})(globalThis);