"use strict";
(function(){
const $=id=>document.getElementById(id),V=SNPBibleVault("documentos-locales-v1"),S=SNBDASession,P=SNBDA09Custody,E=SNBDA09Profile,C=SNBDA09IndexCache,M=SNBDA09Catalog,X=SNBDA09Cross,R=SNBDA0963,T=SNBDA0963Store,Q=SNBDA0964,U=SNBDA09View,W=SNBDA0965;

const bhash="19847fdb64e0c2b2b659802e910a6ba3c8b9c017115d2e94ea4369d2b3e2bef6";
async function load(m){guard(m);const key=V.sessionKey(),blob=await P.read();if(!blob)throw Error("Originales locales no disponibles.");const o=await P.open(key,blob),sealed=await C.read(o.m.id+"|09.3-index-3");if(!sealed)throw Error("Catálogo local no disponible.");const rows=await C.unseal(key,o.m.id+"|09.3-index-3",sealed);guard(m);
const ch=await T.hash(new TextEncoder().encode(JSON.stringify(rows))),prefix=o.m.id+"|"+ch+"|"+R.VERSION,mr=await T.read(prefix+"|manifest");if(!mr)throw Error("Falta la colección 09.6.3 en este navegador. Usa Recuperar interlineal privado; no repitas el procesamiento.");const manifest=await T.unseal(key,prefix+"|manifest",mr);
if(manifest.schema!==R.REPORT||manifest.engine!==R.ENGINE||manifest.catalogHash!==ch||manifest.files.length!==188||!Object.values(manifest.checks).every(Boolean))throw Error("Manifiesto candidato incompatible.");
const dictionary=(await SNBDA110Compat.read(key,prefix,T))||await X.readDictionary(key,SNStrongES.validate,()=>guard(m)),outPrefix=prefix+"|"+Q.VERSION+"|"+mr.digest+"|"+dictionary.identity.sha256+"|"+bhash,qr=await T.read(outPrefix+"|manifest");if(!qr)throw Error("Falta el cotejo 09.6.4 correspondiente al diccionario local.");const audit=await T.unseal(key,outPrefix+"|manifest",qr);guard(m);
if(audit.schema!==Q.REPORT||audit.collection!==o.m.id||audit.catalogHash!==ch||audit.sourceManifestSha256!==mr.digest||audit.dictionary.sha256!==dictionary.identity.sha256||audit.files.length!==188||!Object.values(audit.checks).every(Boolean)||audit.counts.resolutionProposals!==0||audit.counts.coordinateProposedMarkers!==0)throw Error("Cotejo no coincide con la línea aceptada.");
return {key,blob,o,rows,ch,prefix,outPrefix,manifest,audit,dictionary,manifestHash:mr.digest,auditHash:qr.digest};
}






const A=SNBDA_COR0522,N=SNBDA_COR0523,J=SNBDA_COR0523_ACT,F=SNBDA_COR0524,L=SNBDA_COR0524_ACT,B=SNBDA_COR016,D=SNBDA_COR02,H=SNBDA_COR03,K=SNBDA_COR0531;
const {ensure,same,inc,id,unique}=K,enc=new TextEncoder(),dec=new TextDecoder("utf-8",{fatal:true});
let stop=false,busy=false,report=null;
const status=s=>$("status").textContent=s,guard=()=>{if(stop||!V.isUnlocked())throw Error("Operación cancelada o sesión cerrada.")};
async function context(pass){
 if(!(await V.inspect()).configured)throw Error("Recupera primero el interlineal privado.");
 if(!await S.resume(V,"documentos-locales-v1")){if(!pass)throw Error("Introduce la frase documental existente.");await V.unlock(pass,"unlock")}
 const c=await load(0);c.correction=await B.open(c.key,c,T);c.cor02=await D.open(c.key,c,T);c.cor03=await H.open(c.key,c,T);
 const b=await A.baseline(c.key,c,T,P,C),prior=await A.readActive(c.key,c,T,P,C),next=await J.readActive(c.key,c,T,P,C,prior),latest=await L.readActive(c.key,c,T,P,C,next);
 ensure(prior&&next&&latest,"Recupera primero las activaciones COR-05.2.2, COR-05.2.3 y COR-05.2.4.");
 ensure(c.o.m.id===N.COLLECTION&&await N.sha(P,latest.cert)===L.ACT_SHA&&latest.layer.covered.size===31103&&latest.layer.reserve.length===138,"Línea base COR-05.2.4 distinta.");
 const nb=c.o.m.id+"|COR-03.2.4-node-inventory-v1",nr=await C.read(nb),nodes=await C.unseal(c.key,nb,nr);
 ensure(nodes.inventory.length===504&&await N.sha(P,nodes)===b.unified.identity.nodeInventorySha256,"Inventario de nodos pendiente distinto.");
 const active=await ACT.readActive(c.key,c,T,P,C,latest);
 ensure(active&&await N.sha(P,active.cert)===G3.BASE,"Recupera primero la activación COR-05.3.2.");
 const newest=await NEW.readActive(c.key,c,T,P,C,latest,active);
 ensure(newest&&await N.sha(P,newest.cert)===G4.PARENT,"Recupera primero COR-05.3.3.1.");
 return {c,b,latest,nodes,active,newest};
}
const G4=SNBDA_COR05332,PLAN4=SNBDA_COR05332_PLAN,NEW=SNBDA_COR05331_ACT,G3=SNBDA_COR0533,ACT=SNBDA_COR0532_ACT,G=SNBDA_COR0532,PLAN=SNBDA_COR0532_PLAN,Z=SNBDA_COR042,key=SNBDA_COR014.key;
async function verifyPlan(c,b,latest){
 ensure(await N.sha(P,PLAN)===G.PLAN_SHA&&PLAN.collection===c.o.m.id&&PLAN.parentActivationSha256===L.ACT_SHA&&PLAN.unifiedSha256===A.PARENT&&PLAN.files.length===188&&PLAN.reserves.length===138,"Plan diagnóstico distinto.");
 const active=unique(latest.layer.reserve,G.id);
 ensure(PLAN.reserves.every(x=>{const a=active.get(x.id);return a&&a.groups===x.markers&&x.sourceSha256===c.o.m.files[x.file].sha256})&&PLAN.files.every((x,i)=>x.file===i&&x.sourceSha256===c.o.m.files[i].sha256&&x.priorFragmentSha256===b.unified.files[i].sha256)&&PLAN.files.reduce((s,x)=>s+x.markers,0)===677840&&PLAN.files.reduce((s,x)=>s+x.targets,0)===2038&&PLAN.files.reduce((s,x)=>s+x.nodes,0)===504,"Inventario diagnóstico no conciliado.");
}
async function loadFile(c,b,i,rows,withUnified){
 guard();const mf=c.manifest.files[i],af=c.audit.files[i],uf=b.unified.files[i],raw=await P.original(c.key,c.blob,c.o,i),rr=await T.read(c.prefix+"|"+i),ar=await T.read(c.outPrefix+"|"+i);
 ensure(mf.file===i&&af.file===i&&uf.file===i&&mf.originalSha256===c.o.m.files[i].sha256&&uf.sourceSha256===mf.originalSha256&&af.sourceSha256===mf.originalSha256&&rr?.digest===mf.candidateSha256&&ar?.digest===af.cotejoSha256&&af.candidateSha256===rr.digest,"Fuente o cotejo distinto: "+(i+1));
 const d=await T.unseal(c.key,c.prefix+"|"+i,rr),a=await T.unseal(c.key,c.outPrefix+"|"+i,ar);
 ensure(d.schema===R.SCHEMA&&d.file===i&&d.engine===R.ENGINE&&d.sourceSha256===mf.originalSha256&&a.schema===Q.SCHEMA&&a.file===i&&a.candidateSha256===rr.digest&&a.dictionarySha256===c.dictionary.identity.sha256,"Identidad de fragmento distinta.");
 let u=null;
 if(withUnified){const ur=await T.read(b.unifiedId+"|"+i);ensure(ur?.digest===uf.sha256,"Falta inventario unificado.");u=await T.unseal(c.key,b.unifiedId+"|"+i,ur);ensure(u.schema==="SN-BDA-09-COR-05.1-FRAGMENT-1"&&u.file===i&&u.sourceSha256===mf.originalSha256,"Inventario no conciliado.")}
 const parsed=E.capture(dec.decode(raw),document),part=K.partition(rows,i,parsed.length),qm=unique(d.paragraphs,x=>x.paragraph),am=unique(a.results,x=>x.paragraph),bb=await B.fragment(c.key,c,i,T),dd=await D.fragment(c.key,c,i,T),hh=await H.fragment(c.key,c,i,T),compare=(code,lemma)=>X.compare(code,lemma,c.dictionary.pack);
 const cache=new Map(),view=(p,retain=false)=>{
  if(cache.has(p.ordinal))return cache.get(p.ordinal);
  const block=part.map.get(p.ordinal),q=qm.get(p.ordinal),aq=am.get(p.ordinal),rawNodes=p.nodes.filter(n=>n.role==="ordinal-marker").map(n=>n.ordinal);
  ensure(block&&q&&aq,"Párrafo fuera de bloque reconocido.");const original=block.historicalCoords??block.coords;
  ensure(same(q.coordinates,original)||(original.length>0&&original.every(co=>q.coordinates.includes(co))),"Coordenadas históricas distintas.");
  const v=H.apply(p,D.apply(p,B.apply(p,W.hydrate(p,q,aq),bb.get(p.ordinal),compare),dd.get(p.ordinal),compare),hh.get(p.ordinal),compare),items=[...v.items].sort((x,y)=>x.markerNode-y.markerNode);
  ensure(same(items.map(g=>g.markerNode),rawNodes),"Ubicaciones de marcador distintas.");
  const result={...v,items,block,q};if(retain)cache.set(p.ordinal,result);return result;
 };
 return {i,parsed,part,qm,am,u,view,compare,sourceSha256:mf.originalSha256,blocks:new Map(M.blocks(parsed).map(x=>[x.start,x]))};
}
const marked=p=>p.nodes.some(n=>n.role==="ordinal-marker"),fmt=n=>n.toLocaleString("es-PE");
function tally(o,k,n=1){o[k]=(o[k]||0)+n}
function summary(stats,rest,files){
 return ["Documentos auditados: "+fmt(files)+" / 188","Marcadores auditados: "+fmt(stats.markers)+" / 677.840","Campos principales pendientes: "+fmt(stats.unresolvedSlots),"Con todos los campos disponibles o ausencia Strong documentada: "+fmt(stats.allPrimaryAvailableOrAbsence),"Campos evaluados: "+fmt(rest)].join("\n");
}
const CURRENT=SNBDA_COR05332_ACT, REM=SNBDA_COR_SYNC_REMOTE, PORT="SN-BDA-09-COR-05.3.3.2-PORTABLE-1";
const client=(token,revision)=>REM.client(token,(url,opts)=>{guard();return fetch(url,opts)},undefined,revision);
function unwire(x){ensure(x&&/^[a-f0-9]{64}$/.test(x.digest)&&Number.isSafeInteger(x.rawBytes)&&x.rawBytes>0&&typeof x.cipher==="string","Registro cifrado inválido.");return {digest:x.digest,rawBytes:x.rawBytes,blob:new Blob([REM.un64(x.cipher)])}}
async function wire(rec){return {digest:rec.digest,rawBytes:rec.rawBytes,cipher:REM.b64(new Uint8Array(await rec.blob.arrayBuffer()))}}
async function preflight(c,b,latest,parent,newest,cert){
 const layer=await CURRENT.verify(P,c,latest,newest,cert),rowsByFile=new Map(),tasks=new Map(),compare=(code,lemma)=>X.compare(code,lemma,c.dictionary.pack);
 for(const r of latest.layer.effective){const a=rowsByFile.get(r.file)||[];a.push(r);rowsByFile.set(r.file,a)}
 for(const e of cert.entries){let m=tasks.get(e.file);if(!m){m=new Map();tasks.set(e.file,m)}const a=m.get(e.paragraph)||[];a.push(e);m.set(e.paragraph,a);
  ensure(e.internal.witnesses.every(w=>c.o.m.files[w.file]?.sha256===w.sourceSha256)&&same(G4.decide(e,e.internal,e.external,compare),e.decision),"Testimonio o decisión incompatible.")}
 let verified=0,resolved=0;
 for(const [i,paragraphs] of tasks){
  guard();status("Validación por lote: "+verified+" de 203 complementos.");
  const f=await loadFile(c,b,i,rowsByFile.get(i),false);
  for(const [ordinal,es] of paragraphs){
   const p=f.parsed[ordinal],source=f.view(p),r=source.block,v4=await ACT.apply(P,r,p,source,parent),v=await NEW.apply(P,r,p,v4,newest),updated=await CURRENT.apply(P,r,p,v,layer);
   ensure(updated.items.length===v.items.length&&updated.items.every((g,j)=>same(g.fields,v.items[j].fields)&&v.items[j].correction?.complements?.every((x,k)=>same(x,g.correction.complements[k]))!==false),"Se alterarían campos anteriores.");
   const old=new Map(v.items.map(g=>[g.markerNode,g])),next=new Map(updated.items.map(g=>[g.markerNode,g]));
   for(const e of es){const before=old.get(e.markerNode),after=next.get(e.markerNode),a=K.assess(before,c.dictionary.pack.entries),z=K.assess(after,c.dictionary.pack.entries);
    ensure(same(G4.describe(before),e.descriptor)&&a.unresolved.includes("morph")&&!z.unresolved.includes("morph")&&same(z.unresolved,a.unresolved.filter(k=>k!=="morph"))&&after.correction.complements.at(-1).value===e.decision.value,"Morfología no incorporada.");
    verified++;if(!z.unresolved.length)resolved++;
   }
  }
  await new Promise(ok=>setTimeout(ok,0));
 }
 ensure(verified===203&&(await T.read(c.o.m.id+NEW.ACTIVE))?.digest===NEW.ACT_SHA&&(await T.read(c.o.m.id+ACT.ACTIVE))?.digest===ACT.ACT_SHA,"Validación acumulativa incompleta.");
 return {verified,resolved,documentsReopened:tasks.size,pendingFields:32262-verified,pendingMarkers:28264-resolved,morphPending:4683-verified,remainingBySlot:{surface:0,surfaceTranslit:13046,lemma:222,lemmaTranslit:222,morph:4683-verified,strong:14089},primaryCoveragePercent:100*(677840-28264+resolved)/677840};
}
async function readPack(remote,c,latest,newest,commit){const blob=await remote.download((n,m)=>status("Verificando respaldo cifrado "+n+"/"+m),commit),pack=JSON.parse(await blob.text());ensure(pack.schema===PORT&&pack.collection===CURRENT.COLLECTION&&pack.parentActivationSha256===CURRENT.PARENT_SHA,"Respaldo incompatible.");const record=unwire(pack.record),cert=await T.unseal(c.key,c.o.m.id+CURRENT.ACTIVE,record);await CURRENT.verify(P,c,latest,newest,cert);return {record,cert}}
async function run(mode){
 if(busy)return;const token=$("token").value.trim(),pass=$("pass").value,file=$("evidence").files[0];if(!token){status("Introduce la credencial privada de GitHub.");return}if(mode==="activate"&&!file){status("Selecciona el cotejo privado COR-05.3.3.2.");return}
 busy=true;stop=false;report=null;$("activate").disabled=$("restore").disabled=true;$("download").disabled=true;$("reader").hidden=true;$("pass").value=$("token").value="";
 try{
  status("Comprobando la colección y activaciones anteriores…");const {c,b,latest,active,newest}=await context(pass);await verifyPlan(c,b,latest);
  const parentRemote=client(token,"cor-05-3-3-1"),pa=await parentRemote.availability();ensure(pa.active,"Guarda o recupera primero COR-05.3.3.1.");
  const parentPack=JSON.parse(await (await parentRemote.download(()=>{},pa.commit)).text());ensure(parentPack.schema==="SN-BDA-09-COR-05.3.3.1-PORTABLE-1"&&parentPack.collection===CURRENT.COLLECTION&&same(await T.unseal(c.key,c.o.m.id+NEW.ACTIVE,unwire(parentPack.record)),newest.cert),"Respaldo previo distinto.");
  let cert=null,verified=null;
  if(mode==="activate"){ensure(file.size<=80*1024*1024,"Informe demasiado grande.");cert=await CURRENT.build(P,JSON.parse(await file.text()));verified=await preflight(c,b,latest,active,newest,cert)}
  const remote=client(token,"cor-05-3-3-2");let a=await remote.availability();
  if(cert&&!a.active){const record=await T.seal(c.key,c.o.m.id+CURRENT.ACTIVE,cert),pack={schema:PORT,collection:CURRENT.COLLECTION,parentActivationSha256:CURRENT.PARENT_SHA,parentCommit:pa.commit,record:await wire(record)};const published=await remote.publish(new Blob([JSON.stringify(pack)],{type:"application/json"}),(n,m)=>status("Guardando respaldo cifrado "+n+"/"+m),status);a={active:true,commit:published.commit}}
  ensure(a.active,"No existe respaldo COR-05.3.3.2.");const saved=await readPack(remote,c,latest,newest,a.commit);if(cert)ensure(same(saved.cert,cert),"Respaldo distinto; no se sobrescribe.");if(!verified)verified=await preflight(c,b,latest,active,newest,saved.cert);
  const binding=c.o.m.id+CURRENT.ACTIVE,old=await T.read(binding);guard();if(old)ensure(same(await T.unseal(c.key,binding,old),saved.cert),"Activación local distinta.");else await T.add(binding,saved.record,guard);
  ensure((await CURRENT.readActive(c.key,c,T,P,C,latest,newest))?.cert.entries.length===203,"Activación local no confirmada.");
  report={schema:"SN-BDA-09-COR-05.3.3.2-REPORT-1",activationSha256:CURRENT.ACT_SHA,backupCommit:a.commit,parentCommit:pa.commit,coordinates:31103,previousComplements:2045,newComplements:203,totalComplements:2248,...verified};
  $("summary").textContent=JSON.stringify(report,null,2);$("download").disabled=false;$("reader").hidden=false;status("203 complementos guardados, verificados y activados en este dispositivo. Campos principales pendientes: "+fmt(verified.pendingFields)+".");
 }catch(e){status("No completado: "+e.message)}finally{V.lock();busy=false;$("activate").disabled=$("restore").disabled=false}
}
$("activate").onclick=()=>run("activate");$("restore").onclick=()=>run("restore");$("cancel").onclick=()=>{stop=true;status("Cancelando…")};
$("download").onclick=()=>{if(!report)return;const u=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=u;a.download="SN_BDA_09_COR_05_3_3_2_INFORME_ACTIVACION.json";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
window.addEventListener("pagehide",()=>{stop=true;V.lock()});
})();
