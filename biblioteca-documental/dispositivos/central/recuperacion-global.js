"use strict";
(function(root){
 const OWNER="documentos-locales-v1",BIBLE="biblioteca-local",BHASH="19847fdb64e0c2b2b659802e910a6ba3c8b9c017115d2e94ea4369d2b3e2bef6";
 const names=["Biblia","Documentos bíblicos","Strong","Diccionario bíblico","Biblia de estudio","Interlineal LBLA","Historia de la fe cristiana"];
 const error=e=>String(e?.message||e?.name||"No se pudo autenticar la colección.");
 function requireToken(t){if(!/^github_pat_[A-Za-z0-9_]+$/.test(t))throw Error("Faltan recursos locales. Introduce una credencial GitHub de solo lectura del repositorio privado.");return t}
 async function collection(P,key,token,guard){let b=await P.read(),restored=false;if(!b){const c=P.remote(requireToken(token));await c.check();b=await c.get(await c.meta());await P.unpack(await P.unseal(key,b));guard();await P.save(b);restored=true}const reopened=await P.read();if(!reopened)throw Error("La colección no se conservó.");await P.unpack(await P.unseal(key,reopened));guard();return restored}

 // Complete means every backed-up private family, not merely the navigation tabs.
 const privateFamilies=["biblioteca","strong-es","diccionario-biblico","biblia-estudio","biblia-estudio-guzik","biblia-estudio-expositor","interlineal","historia-fe","textos-originales","textos-originales-lxx-v3","traducciones-originales"];
 async function inventory(token,revisions,guard,transport=fetch){
  const repo="neuronova-apps/scriptura-nexus-biblioteca-privada",url="https://api.github.com/repos/"+repo;
  const opts={method:"GET",headers:{Accept:"application/vnd.github+json",Authorization:"Bearer "+requireToken(token),"X-GitHub-Api-Version":"2022-11-28"},cache:"no-store",credentials:"omit",redirect:"error",referrerPolicy:"no-referrer"};
  async function get(path){guard();const r=await transport(url+path,opts);if(!r.ok)throw Error("No se pudo comprobar el inventario privado (GitHub "+r.status+").");return r.json()}
  const meta=await get("");if(meta.full_name?.toLowerCase()!==repo||meta.private!==true||meta.visibility!=="private"||meta.default_branch!=="main")throw Error("Repositorio privado no confirmado.");
  const commit=(await get("/git/ref/heads/main")).object?.sha;if(!/^[a-f0-9]{40}$/.test(commit))throw Error("Revisión privada no confirmada.");
  function matches(actual,expected){const a=[...actual].sort(),b=[...expected].sort();if(JSON.stringify(a)!==JSON.stringify(b))throw Error("Inventario distinto: "+a.filter(x=>!b.includes(x)).concat(b.filter(x=>!a.includes(x))).join(", ")+". No se puede declarar una biblioteca completa.")}
  const treeSha=(await get("/git/commits/"+commit)).tree?.sha;if(!/^[a-f0-9]{40}$/.test(treeSha))throw Error("Árbol privado no confirmado.");
  const tree=await get("/git/trees/"+treeSha+"?recursive=1");if(tree.truncated||!Array.isArray(tree.tree))throw Error("Inventario privado incompleto.");
  const folders=[...privateFamilies,"historia-fe/indices","interlineal/catalogo-0933","interlineal/candidato-0966","interlineal/correcciones",...revisions.map(x=>"interlineal/correcciones/"+x)];
  matches(tree.tree.filter(x=>x.type==="tree").map(x=>x.path),folders);
  const blobs=tree.tree.filter(x=>x.type==="blob").map(x=>x.path),expected=["README.md"];
  for(const folder of folders){
   if(folder==="interlineal/correcciones")continue;
   if(["strong-es","diccionario-biblico","biblia-estudio","biblia-estudio-guzik","biblia-estudio-expositor"].includes(folder)){expected.push(folder+"/coleccion.bin");continue}
   const parts=blobs.filter(x=>x.startsWith(folder+"/")&&/^parte-\d{3}\.bin$/.test(x.slice(folder.length+1)));
   if(!parts.length)throw Error("Faltan fragmentos de "+folder+".");
   expected.push(folder+"/manifest.json",...parts.map((_,i)=>folder+"/parte-"+String(i).padStart(3,"0")+".bin"));
  }
  matches(blobs,expected);
  return commit;
 }
 async function study(P,parser,books,key,token,guard,status){
  let local=await P.read();const remote=P.remote(requireToken(token));await remote.check();const meta=await remote.meta();if(!meta)throw Error("No existe respaldo privado de la obra.");
  const hash=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-1",await new Blob([new TextEncoder().encode("blob "+bytes.length+"\0"),bytes]).arrayBuffer())),x=>x.toString(16).padStart(2,"0")).join("");
  if(local&&await hash(local)===meta.sha){await parser.open(await P.unseal(key,local),books,(n,m)=>{guard();status("Verificando capítulos "+n+"/"+m)},guard);return}
  const encrypted=await remote.get(meta),bytes=await P.unseal(key,encrypted);await parser.open(bytes,books,(n,m)=>{guard();status("Verificando capítulos "+n+"/"+m)},guard);
  guard();if(local){const previous=await P.unseal(key,local);if(previous.length!==bytes.length||previous.some((v,i)=>v!==bytes[i]))throw Error("La obra local es distinta del respaldo; se conserva sin sobrescribir.");return}
  await P.save(encrypted);local=await P.read();if(!local||await hash(local)!==await hash(encrypted))throw Error("No se confirmó la copia guardada.");await P.unseal(key,local);guard();
 }
 async function requiredActive(fn,name){const r=await fn();if(!r?.active)throw Error("No hay respaldo activo de "+name+".");return r}
 async function history(D,key,token,guard,status){const M=D.SNBDA10,I=D.SNBDA102,R=D.SNBDA10Remote;let h=await M.read(),i=await I.read(),p=h?await M.open(key,h,guard):null,q=i?await I.open(key,i,guard):null,newH=null,newI=null;
  if(!p?.acceptance){status("Historia: recuperando estudios y bloques…");const c=R.client(requireToken(token)),a=await c.availability();if(!a.active)throw Error("No existe respaldo de Historia.");newH=await c.download(()=>guard(),a.commit);p=await M.open(key,newH,guard)}
  if(!q){status("Historia: recuperando índices…");const c=R.indexClient(requireToken(token)),a=await c.availability();if(!a.active)throw Error("No existe respaldo de índices.");newI=await c.download(()=>guard(),a.commit);q=await I.open(key,newI,guard)}
  if(!p?.acceptance||p.rows.length!==37||q.rows.length!==10)throw Error("Inventario de Historia incompatible.");guard();if(newH)await M.save(newH,guard,true);if(newI)await I.save(newI,guard);
  p=await M.open(key,await M.read(),guard);q=await I.open(key,await I.read(),guard);if(!p.acceptance||p.rows.length!==37||q.rows.length!==10)throw Error("Historia no se conservó al reabrir.");
 }
 async function interlineal(D,V,token,pass,other,status,guard){
  const P=D.SNBDA09Custody,C=D.SNBDA09IndexCache,X=D.SNBDA09Cross,R=D.SNBDA0963,T=D.SNBDA0963Store,Q=D.SNBDA0964,F=D.SNBDA0966,Compat=D.SNBDA110Compat,key=V.sessionKey();
  await D.SNBDA110.prepare(V,token,pass,other,status,(n,m)=>status("Interlineal: "+n+" / "+m),guard);
  const blob=await P.read(),o=await P.open(key,blob),r=await C.read(o.m.id+"|09.3-index-3"),rows=await C.unseal(key,o.m.id+"|09.3-index-3",r),ch=await T.hash(new TextEncoder().encode(JSON.stringify(rows))),dictionary=await X.readDictionary(key,D.SNStrongES.validate,guard);
  if(o.m.files.length!==188||new Set(rows.flatMap(x=>x.coords)).size!==31005||rows.reduce((n,x)=>n+x.groups,0)!==677840)throw Error("Base de Interlineal incompatible.");
  const c={key,collection:o.m.id,ch,prefix:o.m.id+"|"+ch+"|"+R.VERSION,dh:dictionary.identity.sha256,bhash:BHASH,sourceHashes:o.m.files.map(f=>f.sha256)};
  const bind=()=>{c.outPrefix=c.prefix+"|"+Q.VERSION+"|"+c.mh+"|"+c.dh+"|"+BHASH};
  const mr=await T.read(c.prefix+"|manifest"),alternate=await Compat.read(key,c.prefix,T);if(alternate)c.dh=alternate.identity.sha256;
  let rs=null;if(mr){c.mh=mr.digest;bind();const ar=await T.read(c.outPrefix+"|manifest");if(ar){c.ah=ar.digest;const list=[];for(const k of F.keys(c)){guard();const x=await T.read(k);if(!x)break;list.push(x)}if(list.length===379)rs=list}}
  let downloaded=false;
  if(!rs){status("Interlineal: recuperando edición final y cotejo…");const remote=D.SNBDA0966Remote.client(requireToken(token)),a=await remote.availability();if(!a.active)throw Error("No existe respaldo final de Interlineal.");const p=await F.unpack(await remote.download((n,m)=>{guard();status("Interlineal: fragmento "+n+" / "+m)},a.commit));c.mh=p.header.manifestHash;c.ah=p.header.auditHash;c.dh=(await Compat.select(c,p.records,T,Q,token,a.commit,status,guard)).hash;bind();rs=p.records;downloaded=true}
  status("Interlineal: verificando originales y registros…");for(let i=0;i<188;i++){guard();await P.original(key,blob,o,i);if(i%16===0)status("Interlineal: originales "+(i+1)+" / 188")}
  await F.verify(rs,c,R,Q,T,guard,(n,m)=>status("Interlineal: pares verificados "+n+" / "+m));
  if(downloaded){const ids=F.keys(c);for(let j=0;j<ids.length;j++){guard();const old=await T.read(ids[j]);if(old){if(old.digest!==rs[j].digest)throw Error("Interlineal local distinto: se conserva sin sobrescribir.");await T.unseal(key,ids[j],old)}}for(let j=0;j<ids.length;j++){guard();if(!await T.read(ids[j]))await T.add(ids[j],rs[j],guard);const back=await T.read(ids[j]);if(back?.digest!==rs[j].digest)throw Error("Registro no conservado.");await T.unseal(key,ids[j],back);if(j%16===0)status("Interlineal: guardando "+(j+1)+" / 379")}}
  const m=await T.read(c.prefix+"|manifest"),a=await T.read(c.outPrefix+"|manifest");if(m?.digest!==c.mh||a?.digest!==c.ah)throw Error("Manifiestos no conservados.");const manifest=await T.unseal(key,c.prefix+"|manifest",m),audit=await T.unseal(key,c.outPrefix+"|manifest",a);guard();try{D.localStorage.setItem(F.FLAG,"1")}catch{}
  return {key,blob,o,rows,ch,prefix:c.prefix,outPrefix:c.outPrefix,manifest,audit,dictionary:(await Compat.read(key,c.prefix,T))||dictionary,manifestHash:m.digest,auditHash:a.digest}; 
 }
 async function executeModules(tasks,status=()=>{}){const results=[];for(const [name,fn] of tasks){status("Comprobando "+name+"…");try{await fn();results.push({name,ok:true})}catch(e){results.push({name,ok:false,error:error(e)})}}return results}
 // Opening an existing local library is not a recovery or a collection audit.
 async function openLocal({stores,biblePass,docsPass,remember},D=root){
  const S=D.SNBDASession,BV=stores.find(s=>s.owner===BIBLE).v,V=stores.find(s=>s.owner===OWNER).v;
  const bp=biblePass||docsPass,dp=docsPass||biblePass;
  if(bp||dp){
   if(!remember)throw Error("Para continuar a otra página sin repetir las frases, activa Mantener el acceso. Si prefieres una sesión manual, abre directamente el lector.");
   const session=await S.start(V,OWNER,dp,bp,true,"unlock");
   if(session.mode!=="trusted")throw Error(session.warning||"Este navegador no conservó la autorización local.");
  }
  const doc=await S.resume(V,OWNER),bib=await S.resume(BV,BIBLE);
  if(!doc||!bib)throw Error("No se pudo reabrir la autorización guardada. Introduce las frases originales y conserva el acceso en este dispositivo.");
  return {sessionVerified:true};
 }
 async function restore({stores,token,biblePass,docsPass,remember,validate,status=()=>{}},D=root){
  const S=D.SNBDASession,P=D.SNBDAPortable,missing=[];for(const s of stores){const x=await s.v.inspect();if(!x.configured||x.files!==s.count)missing.push(s)}
  if(missing.length){status("Recuperando la biblioteca base…");const file=await D.SNBDAcentral.client(requireToken(token)).download((n,m)=>status("Biblioteca base: fragmento "+n+" / "+m)),snaps=await P.decode(file);if(snaps.length!==2||stores.some(s=>snaps.find(x=>x.owner===s.owner)?.entries.length!==s.count))throw Error("Inventario central incompatible.");for(const s of missing){const pass=s.owner===BIBLE?biblePass||docsPass:docsPass||biblePass;await s.v.recover(snaps.find(x=>x.owner===s.owner),pass,(id,b)=>validate(s,id,b))}}
  const BV=stores.find(s=>s.owner===BIBLE).v,V=stores.find(s=>s.owner===OWNER).v,bp=biblePass||docsPass,dp=docsPass||biblePass;let session;
  if(bp&&dp){session=await S.start(V,OWNER,dp,bp,remember,"unlock");await BV.unlock(bp,"unlock")}else{const doc=await S.resume(V,OWNER),bib=await S.resume(BV,BIBLE);if(!doc||!bib)throw Error("Introduce las frases originales de la biblioteca. No se han sustituido archivos.");session=doc}
  const guard=()=>{if(!V.isUnlocked()||!BV.isUnlocked())throw Error("Sesión cerrada.")},key=V.sessionKey();guard();
  // Verify the complete base; counts alone are not authentication.
  for(const s of stores){const info=await s.v.inspect();if(info.files!==s.count)throw Error("Biblioteca base incompleta.");for(const e of info.entries){guard();const b=await s.v.get(e.id,e.bytes);if(!b)throw Error("No se pudo autenticar "+s.label+".");await validate(s,e.id,b)}}
  let ctx=null;const revision=await inventory(token,D.SNBDAAllCorrections.revisions,guard,D.fetch);
  const results=[{name:names[0],ok:true},{name:names[1],ok:true},...await executeModules([
   [names[2],()=>D.SNBDA110.strong(key,token,status,guard)],
   [names[3],async()=>{await collection(D.SNBDA07Private,key,token,guard);await D.SNBDACatalogBuild.ensure("dictionary",key,await D.SNBDA07Private.read(),status,guard,D)}],
   ["Biblia de estudio JFB",async()=>{await collection(D.SNBDA08Private,key,token,guard);await D.SNBDACatalogBuild.ensure("study",key,await D.SNBDA08Private.read(),status,guard,D)}],
   ["Biblia de estudio David Guzik",()=>study(D.SNGuzikPrivate,D.SNGuzikPackage,D.SNBDA08.books,key,token,guard,status)],
   ["Biblia de estudio del Expositor",()=>study(D.SNExpositorPrivate,D.SNExpositorPackage,D.SNBDA08.books,key,token,guard,status)],
   [names[5],async()=>{ctx=await interlineal(D,V,token,dp,bp,status,guard)}],
   ["Interlineal: todas las correcciones hasta COR-13-R06",async()=>{if(!ctx)throw Error("Primero se necesita el Interlineal base.");const r=await D.SNBDAAllCorrections.restore(D,ctx,token,guard,status);if(r.verified!==D.SNBDAAllCorrections.revisions.length)throw Error("Cadena de correcciones incompleta.")}],
   [names[6],()=>history(D,key,token,guard,status)],
   ["Textos bíblicos originales",()=>requiredActive(()=>D.SNTO04Recovery.restore(key,token,guard,status,D),"textos originales")],
   ["Complemento lingüístico de la Septuaginta",()=>requiredActive(()=>D.SNTOCOR04LXX.restore(key,token,guard,status,D),"Septuaginta")],
   ["Traducciones de textos originales",()=>requiredActive(()=>D.SNTO08Pilot.recoverLatest(key,token,guard,status,D),"traducciones")]
  ],status)];
  let sessionVerified=false;if(session.mode!=="manual"){const freshV=D.SNPBibleVault(OWNER),freshB=D.SNPBibleVault(BIBLE);try{sessionVerified=!!(await S.resume(freshV,OWNER))&&!!(await S.resume(freshB,BIBLE))}finally{freshV.lock();freshB.lock()}}
  try{const finalRevision=await inventory(token,D.SNBDAAllCorrections.revisions,guard,D.fetch);results.push({name:"Inventario completo del repositorio privado",ok:revision===finalRevision,...(revision===finalRevision?{}:{error:"El respaldo cambió durante la operación. Repite la recuperación para verificar los cambios."})})}catch(e){results.push({name:"Inventario completo del repositorio privado",ok:false,error:error(e)})}
  return {results,complete:results.every(x=>x.ok)&&sessionVerified,sessionVerified};
 }
 const api={restore,openLocal,executeModules,collection,history,interlineal,names,privateFamilies,inventory,study,requiredActive};if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDAAllRecovery=api;
})(globalThis);
