"use strict";
(function(root){
 const check=(v,m)=>{if(!v)throw Error(m)};
 const revisions=["cor-05-1","cor-05-2-2","cor-05-2-3","cor-05-2-4","cor-05-3-2","cor-05-3-3-1","cor-05-3-3-2",...Array.from({length:7},(_,i)=>"cor-06-"+(i+1)),...Array.from({length:7},(_,i)=>"cor-"+String(i+7).padStart(2,"0")),...Array.from({length:6},(_,i)=>"cor-13-r0"+(i+1))];
 const label=r=>r.toUpperCase().replace(/^(COR-\d+)-(\d)/,"$1.$2").replace(/^(COR-\d+\.\d+)-(\d)/,"$1.$2").replace(/^(COR-\d+\.\d+\.\d+)-(\d)/,"$1.$2");
 function decode(s){check(typeof s==="string","Copia cifrada inválida.");const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new Blob([a])}
 function unwire(x,D){check(x&&/^[a-f0-9]{64}$/.test(x.digest)&&Number.isSafeInteger(x.rawBytes)&&x.rawBytes>0,"Registro cifrado incompatible.");const parts=Array.isArray(x.parts)?x.parts:[x.cipher];check(parts.length>0&&parts.length<=64&&parts.every(v=>typeof v==="string"),"Fragmentos cifrados inválidos.");return {digest:x.digest,rawBytes:x.rawBytes,blob:new Blob(parts.map(D.SNBDA_COR_SYNC_REMOTE.un64))}}
 async function download(D,token,revision,guard,status){guard();const client=D.SNBDA_COR_SYNC_REMOTE.client(token,undefined,undefined,revision),a=await client.availability();check(a.active,"Falta respaldo "+label(revision));const file=await client.download((n,m)=>{guard();status(label(revision)+": descargando "+n+"/"+m)},a.commit);guard();check(file.size<=268435456,"Copia demasiado grande.");return JSON.parse(await file.text())}
 async function base(D,c,pack,guard,status){
 const P=D.SNBDA09Custody,T=D.SNBDA0963Store,C=D.SNBDA09IndexCache,Z=D.SNBDA_COR016,K=D.SNBDA_COR02,H=D.SNBDA_COR03,key=c.key,collection=c.o.m.id,staged=new Map(),cacheStaged=new Map(),sequence=[];
const F=D.SNBDA_COR041,J=D.SNBDA_COR042,L=D.SNBDA_COR032,expected="c5f0a3c2220aac24db2799a4a0ef37ff7c6d3a9b771c8f77daa966ae7cc8756c",nodeHash="e131e0adde1ccf4a3e66823f8afcebe265b935e6bd2e4c147306a0adcec08068",suffixes=["COR-03.2.1-coordinate-overlay-v1","COR-03.2.2-coordinate-overlay-v1","COR-03.2.3-coordinate-overlay-v1","COR-03.2.3-R01-coordinate-overlay-v1","COR-03.2.4-node-inventory-v1"],names=["COR-01","COR-02","COR-03","COR-04.1","COR-04.2","COR-05.1"],same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),good=m=>m.checks&&Object.keys(m.checks).length&&Object.values(m.checks).every(x=>x===true);

 if(pack)check(pack.schema==="SN-BDA-09-COR-05.1-PORTABLE-1"&&pack.collection===collection&&pack.baseSha256===c.ch&&pack.unifiedDigest===expected&&pack.layers?.length===6&&pack.catalog?.length===5,"Copia distinta de la línea base aceptada.");
 const adapter={read:async id=>!pack?T.read(id):staged.get(id)||null,unseal:(...args)=>T.unseal(...args)};
 const ca={read:async id=>!pack?C.read(id):cacheStaged.get(id)||null,unseal:(...args)=>C.unseal(...args)};
 async function record(id,x){guard();const rec=!pack?await T.read(id):(()=>{check(x&&/^[a-f0-9]{64}$/.test(x.digest)&&Number.isSafeInteger(x.rawBytes)&&x.rawBytes>0,"Registro cifrado incompatible.");return {digest:x.digest,rawBytes:x.rawBytes,blob:decode(x.cipher)}})();if(!rec)throw Error("Falta un fragmento: "+id.split("|").slice(-2).join(" / "));if(!!pack)staged.set(id,rec);return rec}
 async function group(j,id,verifyManifest,verifyFragment){guard();if(!pack&&!await T.read(id+"|manifest"))throw Error("Falta "+names[j]+" en este navegador. Usa el perfil original donde completaste COR-05.1 o recupera una copia remota ya existente.");const source=pack?.layers[j];if(source&&(source.name!==names[j]||source.files?.length!==188))throw Error("Cadena incompleta: "+names[j]);
 const mr=await record(id+"|manifest",source?.manifest),m=await T.unseal(key,id+"|manifest",mr);await verifyManifest(m,mr);
 for(let i=0;i<188;i++){guard();if(source&&source.files[i]?.file!==i)throw Error("Orden de archivos incompatible.");const k=id+"|"+i,rec=await record(k,source?.files[i]);await verifyFragment(i,rec,m);sequence.push(k);status("Autenticando "+names[j]+" · "+(i+1)+"/188")}
 sequence.push(id+"|manifest");return {m,mr,id}
 }
 for(const [j,e] of [{prop:"correction",api:Z},{prop:"cor02",api:K},{prop:"cor03",api:H}].entries()){
 const id=e.api.prefix(c);await group(j,id,async()=>{c[e.prop]=await e.api.open(key,c,adapter);if(!c[e.prop])throw Error("Falta "+names[j]+" consolidada.");},async i=>{await e.api.fragment(key,c,i,adapter)});
 }
 const parentId=c.cor03.prefix+"|"+F.VERSION;
 const p1=await group(3,parentId,async(m)=>{if(m.schema!=="SN-BDA-09-COR-04.1-MANIFEST-1"||m.version!==F.VERSION||m.collection!==collection||m.parentDigest!==c.cor03.digest||!good(m)||m.counts.missingFields!==34587||m.files.length!==188)throw Error("COR-04.1 incompatible.");},async(i,rec,m)=>{const x=await T.unseal(key,parentId+"|"+i,rec);if(m.files[i].file!==i||m.files[i].sha256!==rec.digest||x.schema!=="SN-BDA-09-COR-04.1-FRAGMENT-1"||x.file!==i||x.parent!==c.cor03.manifest.files[i].sha256)throw Error("Fragmento COR-04.1 incompatible.");});
 const prevId=parentId+"|"+p1.mr.digest+"|"+J.VERSION;
 const p2=await group(4,prevId,async(m)=>{if(m.schema!=="SN-BDA-09-COR-04.2-MANIFEST-1"||m.version!==J.VERSION||m.collection!==collection||m.parentDigest!==p1.mr.digest||m.cor03Digest!==c.cor03.digest||!good(m)||m.counts.fields!==15320||m.files.length!==188)throw Error("COR-04.2 incompatible.");},async(i,rec,m)=>{const x=await T.unseal(key,prevId+"|"+i,rec);if(m.files[i].file!==i||m.files[i].sha256!==rec.digest||x.schema!=="SN-BDA-09-COR-04.2-FRAGMENT-1"||x.file!==i||x.parent!==p1.m.files[i].sha256)throw Error("Fragmento COR-04.2 incompatible.");});
 const unifiedId=prevId+"|"+p2.mr.digest+"|COR-05.1-unificacion-1";
 const u=await group(5,unifiedId,async(m,mr)=>{if(mr.digest!==expected||m.schema!=="SN-BDA-09-COR-05.1-MANIFEST-1"||m.collection!==collection||m.identity.baseSha256!==c.ch||m.identity.cor03Digest!==c.cor03.digest||m.identity.cor041Digest!==p1.mr.digest||m.identity.cor042Digest!==p2.mr.digest||!good(m)||m.files.length!==188||m.counts.eligibleComplement!==2038)throw Error("COR-05.1 no coincide con la línea aceptada.");},async(i,rec,m)=>{const x=await T.unseal(key,unifiedId+"|"+i,rec);if(m.files[i].file!==i||m.files[i].sha256!==rec.digest||x.schema!=="SN-BDA-09-COR-05.1-FRAGMENT-1"||x.file!==i||x.sourceSha256!==c.manifest.files[i].originalSha256||!same(x.parents,[p1.m.files[i].sha256,p2.m.files[i].sha256]))throw Error("Fragmento unificado incompatible.");});
 for(const [j,suffix] of suffixes.entries()){guard();const id=collection+"|"+suffix,entry=pack?.catalog[j];if(entry&&entry.suffix!==suffix)throw Error("Capa de coordenadas distinta.");const blob=!pack?await C.read(id):decode(entry.cipher);if(!blob)throw Error("Falta "+suffix);if(!!pack)cacheStaged.set(id,blob);}
 const layer=await L.open(key,c.o,c.rows,P,ca),nodeBinding=collection+"|"+suffixes[4],ni=await ca.unseal(key,nodeBinding,await ca.read(nodeBinding));if(await L.sha(P,ni)!==nodeHash||ni.collection!==collection||ni.inventory.length!==504||!same(layer.hashes,u.m.identity.coordinateLayerHashes)||u.m.identity.nodeInventorySha256!==nodeHash)throw Error("Capas de coordenadas o nodos incompatibles.");

 if(pack){
 // Preflight all existing entries before making any writes.
 for(const id of sequence){guard();const old=await T.read(id);if(old){if(old.digest!==staged.get(id).digest)throw Error("Existe un fragmento distinto; no se sobrescribe.");await T.unseal(key,id,old)}}
 for(const [id,b] of cacheStaged){guard();const old=await C.read(id);if(old&&await L.sha(P,await C.unseal(key,id,old))!==await L.sha(P,await C.unseal(key,id,b)))throw Error("Existe una capa de catálogo distinta; no se sobrescribe.");}
 let done=0;for(const id of sequence){guard();const rec=staged.get(id),old=await T.read(id);if(old&&old.digest!==rec.digest)throw Error("El fragmento cambió durante la recuperación.");if(!old)await T.add(id,rec,guard);const back=await T.read(id);if(!back||back.digest!==rec.digest)throw Error("Persistencia no confirmada.");await T.unseal(key,id,back);status("Recuperando registros cifrados: "+(++done)+"/"+sequence.length);}
 for(const [id,b] of cacheStaged){guard();const old=await C.read(id),digest=await L.sha(P,await C.unseal(key,id,b));if(old&&await L.sha(P,await C.unseal(key,id,old))!==digest)throw Error("La capa cambió durante la recuperación.");if(!old)await C.write(id,b,guard);if(await L.sha(P,await C.unseal(key,id,await C.read(id)))!==digest)throw Error("Persistencia del catálogo no confirmada.");}
 if((await T.read(unifiedId+"|manifest")).digest!==expected)throw Error("Línea base no recuperada.");await L.open(key,c.o,c.rows,P,C);status("COR-05.1 confirmado.");
 }
 }

 async function restore(D,c,token,guard,status){
  const P=D.SNBDA09Custody,T=D.SNBDA0963Store,C=D.SNBDA09IndexCache,A=D.SNBDA_COR0522;
  // Authenticate the entire local base before considering a network restore.
  try{await base(D,c,null,guard,status)}catch(e){guard();await base(D,c,await download(D,token,revisions[0],guard,status),guard,status)}
  return chain(D,c,token,guard,status);
 }
 async function chain(D,c,token,guard,status){
  const P=D.SNBDA09Custody,T=D.SNBDA0963Store,C=D.SNBDA09IndexCache,A=D.SNBDA_COR0522;
  let parent=null,latest=null;
  const apis=["SNBDA_COR0522","SNBDA_COR0523_ACT","SNBDA_COR0524_ACT","SNBDA_COR0532_ACT","SNBDA_COR05331_ACT","SNBDA_COR05332_ACT",...Array.from({length:7},(_,i)=>"SNBDA_COR06"+(i+1)),...Array.from({length:7},(_,i)=>"SNBDA_COR"+String(i+7).padStart(2,"0")),...Array.from({length:6},(_,i)=>"SNBDA_COR13_R0"+(i+1))];
  for(let i=0;i<apis.length;i++){
   guard();const revision=revisions[i+1],api=D[apis[i]],name=label(revision);check(api?.readActive&&api.ACTIVE,"Validador ausente: "+name);status("Comprobando "+name+" ("+(i+2)+"/"+revisions.length+")");
   const args=i===0?[P,C]:i<=3?[P,C,parent]:i<=5?[P,C,latest,parent]:[P,latest,parent];
   const binding=c.o.m.id+api.ACTIVE,read=store=>api.readActive(c.key,c,store,...args);
   let active=await read(T);
   if(!active){
    const pack=await download(D,token,revision,guard,status);
    check(pack.schema==="SN-BDA-09-"+name+"-PORTABLE-1"&&pack.collection===c.o.m.id&&(i===0?pack.parentDigest===A.PARENT:pack.parentActivationSha256===(i===6?D.SNBDA_COR05332_ACT.ACT_SHA:api.PARENT_SHA)),"Respaldo incompatible: "+name);
    const rec=unwire(pack.record,D),cert=await T.unseal(c.key,binding,rec);
    if(i===0){
     const b=await A.baseline(c.key,c,T,P,C),stageId=c.o.m.id+A.STAGE;
     await A.verify(P,c,b,cert);check(await A.sha(P,cert)===rec.digest,"Huella de respaldo distinta.");
     const old=await T.read(binding),staged=await C.read(stageId);if(old)check(A.equal(await T.unseal(c.key,binding,old),cert),"Copia local distinta.");
     guard();if(staged)check(await A.sha(P,await C.unseal(c.key,stageId,staged))===A.OVERLAY,"Capa local distinta.");else await C.write(stageId,await C.seal(c.key,stageId,cert.overlay),guard);
     check(await A.sha(P,await C.unseal(c.key,stageId,await C.read(stageId)))===A.OVERLAY,"Capa no confirmada.");
    }
    // Validate a staged record with the actual reader, prior to committing it.
    const staged={...T,read:id=>id===binding?Promise.resolve(rec):T.read(id)};
    check(await read(staged),"Acta no válida: "+name);guard();
    const old=await T.read(binding);if(old)check(old.digest===rec.digest,"Copia local distinta.");else await T.add(binding,rec,guard);
    active=await read(T);check(active,"Persistencia no confirmada: "+name);
   }
   parent=active;if(i===2)latest=active;
  }
  guard();return {verified:revisions.length,last:label(revisions.at(-1))};
 }
 const api={restore,chain,revisions,label};if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDAAllCorrections=api;
})(globalThis);
