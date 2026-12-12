"use strict";(function(root){const api=(function recoveryFactory(root){
 const DOC="documentos-locales-v1",BIBLE="biblioteca-local",B="09.3-index-3",BHASH="19847fdb64e0c2b2b659802e910a6ba3c8b9c017115d2e94ea4369d2b3e2bef6";
 const passFor=(owner,docPass,biblePass)=>owner===DOC?docPass:biblePass||docPass;
 function needs(info,count){return !info.configured||info.files<count}
 async function base(V,token,docPass,biblePass,status,progress,guard){
  const BV=root.SNPBibleVault(BIBLE),G=root.SNBDAcentral,Port=root.SNBDAPortable,M=root.SNBDA,D=root.SNBDADocs,S=root.SNBDASession;
  const stores=[{v:V,owner:DOC,count:74,label:"Documentos"},{v:BV,owner:BIBLE,count:10,label:"Biblias"}];
  async function validate(s,id,bytes){if(s.owner===DOC)return D.validate(bytes,id);const p=M.unpack(bytes);if(p.code!==id||!M.codes.includes(id))throw Error("Edición incompatible.");const a=await M.validate(p.raw,p.bundle,p.origin);if(!root.SNBDAHistoricalCheck(id,a)||root.SNBDAIdentify(a.hash,p.raw.length)!==id)throw Error("Original bíblico no conforme.")}
  try{
   const missing=[];for(const s of stores){const info=await s.v.inspect();if(needs(info,s.count))missing.push(s)}
   if(missing.length){status("Recuperando biblioteca base: "+missing.map(s=>s.label).join(" y ")+"…");const file=await G.client(token).download((n,m)=>{guard();progress(n,m);status("Biblioteca base: fragmento "+n+" / "+m)}),snaps=await Port.decode(file);guard();if(snaps.length!==2||stores.some(s=>snaps.find(x=>x.owner===s.owner)?.entries.length!==s.count))throw Error("Inventario de biblioteca central incompatible.");
    for(const s of missing){const p=passFor(s.owner,docPass,biblePass);if(!p)throw Error("Introduce la frase original de "+s.label+".");status("Restaurando "+s.label+"…");try{await s.v.recover(snaps.find(x=>x.owner===s.owner),p,(id,b)=>validate(s,id,b))}catch(e){throw Error(s.label+": "+e.message)}guard()}
   }
   for(const s of stores){guard();if(s.v.isUnlocked())continue;const m=await S.resume(s.v,s.owner);if(!m){const p=passFor(s.owner,docPass,biblePass);if(!p)throw Error("Introduce la frase original de "+s.label+".");try{await s.v.unlock(p,"unlock")}catch(e){throw Error(s.label+": "+e.message)}}}
   const f=(await BV.inspect()).entries.find(x=>x.id==="LBLA");if(!f)throw Error("LBLA no disponible en la biblioteca recuperada.");const data=await BV.get("LBLA",f.bytes);if(!data)throw Error("LBLA no se pudo autenticar.");const p=M.unpack(data);if(p.code!=="LBLA"||await root.SNBDA09Custody.sha(p.raw)!==BHASH)throw Error("LBLA no coincide con la referencia histórica.");
   return root.SNBDA09Final.refIndex(JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(p.raw)));
  }finally{BV.lock()}
 }
 function validateRows(rows,ref){if(!Array.isArray(rows)||rows.length>150000)throw Error("Índice no válido.");for(const r of rows)if(!Number.isSafeInteger(r.file)||r.file<0||r.file>=188||!Number.isSafeInteger(r.start)||!Number.isSafeInteger(r.end)||r.start<0||r.end<r.start||r.end>100000||!Number.isSafeInteger(r.groups)||r.groups<1||!Array.isArray(r.coords)||r.coords.some(c=>!ref.coords.has(c))||!["no-label-or-short","unknown-book-label","ambiguous","no-exact-match","normalized-text-and-label","context-label-text","boundary-label-text"].includes(r.state)||!!r.coords.length!==["normalized-text-and-label","context-label-text","boundary-label-text"].includes(r.state)||["context-label-text","boundary-label-text"].includes(r.state)&&(r.coords.length!==1||!r.evidence||!ref.coords.has(r.evidence.left)||!ref.coords.has(r.evidence.right)||!Number.isFinite(r.evidence.similarity)||r.evidence.similarity<(r.state==="boundary-label-text"?0.90:0.78)||r.evidence.similarity>1))throw Error("Registro de índice inválido.");return rows}
 async function strong(key,token,status,guard){
  const X=root.SNBDA09Cross,M=root.SNStrongES,MAX=16*1024*1024,API="https://api.github.com/repos/neuronova-apps/scriptura-nexus-biblioteca-privada";
  // Existing data is authenticated first. Only an absent record may be restored.
  const d=await new Promise((ok,no)=>{const r=indexedDB.open("sn-bda-strong-es-private-v1",1);r.onupgradeneeded=()=>r.result.createObjectStore("data");r.onsuccess=()=>ok(r.result);r.onerror=()=>no(Error("No se pudo abrir Strong local."));r.onblocked=()=>no(Error("Cierra otras pestañas de Strong."))});
  const read=()=>new Promise((ok,no)=>{const r=d.transaction("data").objectStore("data").get("edition");r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
  try{if(await read()){return await X.readDictionary(key,M.validate,guard)}
   status("Recuperando diccionario Strong español…");await root.SNBDAcentral.client(token).check();
   async function get(path){guard();const r=await fetch(API+path,{headers:{Authorization:"Bearer "+token,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"},credentials:"omit",cache:"no-store",redirect:"error",referrerPolicy:"no-referrer"});if(!r.ok)throw Error("Strong: GitHub respondió "+r.status+".");return r.json()}
   const m=await get("/contents/strong-es/coleccion.bin?ref=main");if(!/^[a-f0-9]{40}$/.test(m.sha)||!Number.isSafeInteger(m.size)||m.size<29||m.size>MAX+28)throw Error("Inventario Strong inválido.");
   const b=await get("/git/blobs/"+m.sha);if(b.sha!==m.sha||b.encoding!=="base64"||typeof b.content!=="string"||b.content.length>24*1024*1024)throw Error("Fragmento Strong inválido.");
   const bytes=Uint8Array.from(atob(b.content.replace(/\s/g,"")),c=>c.charCodeAt(0));if(bytes.length!==m.size)throw Error("Tamaño Strong incompatible.");
   const plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:bytes.slice(0,12),additionalData:new TextEncoder().encode("SN-BDA-STRONG-ES-1|Editorial Caribe 2002")},key,bytes.slice(12));M.validate(JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(plain)));guard();
   await new Promise((ok,no)=>{const tx=d.transaction("data","readwrite");tx.oncomplete=ok;tx.onabort=()=>no(Error("Strong local existente o almacenamiento insuficiente; no se sobrescribió."));tx.objectStore("data").add(bytes,"edition")});guard();return await X.readDictionary(key,M.validate,guard)
  }finally{d.close()}
 }
 async function prepare(V,token,docPass,biblePass,status,progress,outerGuard){
  const ref=await base(V,token,docPass,biblePass,status,progress,outerGuard),key=V.sessionKey(),guard=()=>{outerGuard();if(!V.isUnlocked())throw Error("Sesión cerrada.")},P=root.SNBDA09Custody,C=root.SNBDA09IndexCache,T=root.SNBDA09Portable,M=root.SNBDA09Final;
  guard();let blob=await P.read(),opened;
  if(!blob){status("Recuperando 188 originales cifrados…");blob=await root.SNBDA09Remote.client(token).download((n,m)=>{guard();progress(n,m);status("Originales: fragmento "+n+" / "+m)});opened=await P.verify(key,blob,(n,m)=>{progress(n,m);status("Autenticando original "+n+" / "+m)},guard)}
  else opened=await P.open(key,blob);
  const id=opened.m.id,binding=id+"|"+B,existing=await C.read(binding);let portable=null;
  if(!existing){status("Recuperando catálogo preparado…");const remote=root.SNBDA09PortableRemote.client(token),a=await remote.availability();if(!a.active)throw Error("No existe respaldo del catálogo.");const b=await remote.download((n,m)=>{guard();progress(n,m)},a.commit);portable=T.check(await C.unseal(key,T.binding(id),b),id,M,ref,r=>validateRows(r,ref));}
  else{const rows=validateRows(await C.unseal(key,binding,existing),ref),c=M.audit(rows,ref,188).counts;if(c.covered!==31005||c.groups!==677840||c.blocks!==34411)throw Error("Catálogo local incompatible; no se sustituye.")}
  guard();if(!await P.read())await P.save(blob,guard);
  if(portable){const entries=[[binding,portable.rows],[binding+"|09.4-ling-1",portable.linguistic],[binding+"|09.4-cotejo-1|"+portable.cross.dictionary.sha256,portable.cross]];for(const [k,v] of entries){guard();const old=await C.read(k);if(old){if(JSON.stringify(await C.unseal(key,k,old))!==JSON.stringify(v))throw Error("Índice local diferente: no se sobrescribe.")}else await C.write(k,await C.seal(key,k,v),guard)}}
  status("Autenticando diccionario Strong local o recuperado…");try{await strong(key,token,status,guard)}catch(e){throw Error("Strong: "+(e?.message||e?.name||"fallo de autenticación"))}guard();return true
 }
 return {needs,passFor,validateRows,prepare,strong}
})(root);if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA110=api})(globalThis);