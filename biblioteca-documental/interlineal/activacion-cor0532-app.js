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
 return {c,b,latest,nodes};
}
const ACT=SNBDA_COR0532_ACT,G=SNBDA_COR0532,PLAN=SNBDA_COR0532_PLAN,Z=SNBDA_COR042,key=SNBDA_COR014.key;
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
const REM=SNBDA_COR_SYNC_REMOTE,PORT="SN-BDA-09-COR-05.3.2-PORTABLE-1";
function client(token,revision){return REM.client(token,(url,opts)=>{guard();return fetch(url,opts)},undefined,revision)}
function unwire(x){N.ensure(x&&/^[a-f0-9]{64}$/.test(x.digest)&&Number.isSafeInteger(x.rawBytes)&&x.rawBytes>0&&typeof x.cipher==="string","Registro cifrado inválido.");return {digest:x.digest,rawBytes:x.rawBytes,blob:new Blob([REM.un64(x.cipher)])}}
async function wire(rec){return {digest:rec.digest,rawBytes:rec.rawBytes,cipher:REM.b64(new Uint8Array(await rec.blob.arrayBuffer()))}}
async function parentBackup(token,c,prev){
 const remote=client(token,"cor-05-2-4"),a=await remote.availability();N.ensure(a.active,"Guarda o recupera primero COR-05.2.4.");
 const blob=await remote.download((n,m)=>status("Verificando respaldo anterior "+n+"/"+m),a.commit);
 const pack=JSON.parse(await blob.text());guard();
 N.ensure(pack.schema==="SN-BDA-09-COR-05.2.4-PORTABLE-1"&&pack.collection===N.COLLECTION&&pack.parentActivationSha256===L.PARENT_SHA,"Respaldo anterior incompatible.");
 const rec=unwire(pack.record);
 N.ensure(rec.digest===L.ACT_SHA&&A.equal(await T.unseal(c.key,c.o.m.id+L.ACTIVE,rec),prev.cert),"El respaldo anterior no coincide con el acta local.");
 return a.commit;
}
async function retrieve(remote,c,prev,commit){
 const blob=await remote.download((n,m)=>status("Comprobando respaldo privado "+n+"/"+m),commit),pack=JSON.parse(await blob.text());guard();
 N.ensure(pack.schema===PORT&&pack.collection===N.COLLECTION&&pack.parentActivationSha256===ACT.PARENT_SHA,"Respaldo incompatible.");
 const record=unwire(pack.record),cert=await T.unseal(c.key,c.o.m.id+ACT.ACTIVE,record);await ACT.verify(P,c,prev,cert);
 return {record,cert,sha256:await T.hash(await blob.arrayBuffer())};
}
async function install(c,prev,saved){
 const binding=c.o.m.id+ACT.ACTIVE,old=await T.read(binding);guard();
 if(old)N.ensure(A.equal(await T.unseal(c.key,binding,old),saved.cert),"Existe otra activación local; no se sobrescribe.");
 else await T.add(binding,saved.record,guard);
 const active=await ACT.readActive(c.key,c,T,P,C,prev);N.ensure(active&&A.equal(active.cert,saved.cert),"La activación local no se confirmó.");
 return active;
}
async function preflight(c,b,latest,cert){
 const layer=await ACT.verify(P,c,latest,cert),byFile=new Map(),targets=new Map();
 for(const r of latest.layer.effective){const a=byFile.get(r.file)||[];a.push(r);byFile.set(r.file,a)}
 for(const [k,es] of layer.byParagraph){const i=es[0].file,a=targets.get(i)||[];a.push(es);targets.set(i,a)}
 let total=0,resolved=0;
 for(const [i,groups] of targets){
  guard();status("Validando los marcadores del documento "+(i+1)+" de 188 · "+total+" de 2.035.");
  const f=await loadFile(c,b,i,byFile.get(i),true),unified=unique(f.u.rows,x=>x.paragraph);
  for(const es of groups){
   const p=f.parsed[es[0].paragraph],v=f.view(p,true),row=unified.get(p.ordinal),prior=K.priorFields(row,v.q,v.items,H),gs=new Map(v.items.map(g=>[g.markerNode,g]));
   for(const e of es){
    const item=row.fields.find(x=>x.markerNode===e.markerNode&&x.kind===e.kind),g=gs.get(e.markerNode);
    ensure(g&&item&&prior.has(e.markerNode+"|"+e.kind),"Candidato previo no localizado.");
    const q=G.target(g,item,Z,key);ensure(q.anchor===e.anchor&&q.value===e.value&&q.origin===e.origin&&same(q.sources,e.sources)&&H.unresolved(g).includes(e.kind),"La propuesta unificada no coincide.");
    if(H.unresolved(g).length===1)resolved++;
   }
   const updated=await ACT.apply(P,v.block,p,v,layer);ensure(updated.items.length===v.items.length&&updated.items.every((g,j)=>same(g.fields,v.items[j].fields)&&g.complete===v.items[j].complete)&&es.every(e=>!H.unresolved(updated.items.find(g=>g.markerNode===e.markerNode)).includes(e.kind)),"El complemento no conserva el original.");
   total+=es.length;
  }
  await new Promise(ok=>setTimeout(ok,0));
 }
 ensure(total===2035&&resolved===2018,"No todos los complementos coinciden con el inventario anterior.");
 return {verified:total,markersWithAllPrimarySlotsResolved:resolved};
}
function output(cert,baseCommit,commit,sha256,verified){
 report={schema:"SN-BDA-09-COR-05.3.2-REPORT-1",collection:N.COLLECTION,parentActivationSha256:ACT.PARENT_SHA,evidenceSha256:ACT.EVIDENCE_SHA,diagnosticSha256:ACT.DIAGNOSTIC_SHA,planSha256:ACT.PLAN_SHA,activationSha256:ACT.ACT_SHA,counts:cert.counts,preflight:verified,pilot:cert.entries.slice(0,3).map(e=>({coordinate:e.coordinates[0],marker:e.marker,kind:e.kind,origin:e.origin})),privateBackup:{verified:true,baseCommit,commit,sha256},activatedInLocalReader:true,noCorpusWrites:true,limitations:["Complementos de transliteración de la forma original, no reconstrucciones documentales ni nuevas glosas.","Tres complementos de reservas y los 504 nodos sin vínculo se conservan sin activación.","Las otras reservas lingüísticas siguen pendientes."]};
 $("summary").textContent=JSON.stringify(report,null,2);$("download").disabled=false;$("reader").hidden=false;
}
async function run(mode){
 if(busy)return;
 const token=$("token").value.trim(),pass=$("pass").value,file=$("evidence").files[0];if(!token){status("Introduce la credencial privada de GitHub.");return}
 if(mode==="activate"&&!file){status("Selecciona el informe privado de cotejo COR-05.3.2.");return}
 if(mode==="activate"&&!window.confirm("Guardar el respaldo cifrado y activar únicamente 2.035 transliteraciones verificadas. No se modificarán los documentos originales. ¿Continuar?"))return;
 busy=true;stop=false;report=null;$("download").disabled=true;$("reader").hidden=true;$("summary").textContent="";$("activate").disabled=$("restore").disabled=true;$("pass").value=$("token").value="";
 try{
  status("Comprobando la colección y las correcciones anteriores…");const {c,b,latest}=await context(pass);await verifyPlan(c,b,latest);
  let cert=null,verified=null;
  if(mode==="activate"){
   ensure(file.size<=20*1024*1024,"Informe de cotejo demasiado grande.");cert=await ACT.build(P,JSON.parse(await file.text()));verified=await preflight(c,b,latest,cert);
  }
  const baseCommit=await parentBackup(token,c,latest),remote=client(token,"cor-05-3-2");let a=await remote.availability();
  if(mode==="activate"&&!a.active){
   guard();const record=await T.seal(c.key,c.o.m.id+ACT.ACTIVE,cert),pack={schema:PORT,collection:N.COLLECTION,parentActivationSha256:ACT.PARENT_SHA,record:await wire(record)};
   const published=await remote.publish(new Blob([JSON.stringify(pack)],{type:"application/json"}),(n,m)=>status("Guardando respaldo cifrado "+n+"/"+m),status);a={active:true,commit:published.commit};
  }
  ensure(a.active,"Aún no existe el respaldo COR-05.3.2; guárdalo desde el equipo de origen.");
  const saved=await retrieve(remote,c,latest,a.commit);if(cert)ensure(A.equal(cert,saved.cert),"Existe un respaldo distinto; no se sobrescribe.");
  if(!verified)verified=await preflight(c,b,latest,saved.cert);
  await install(c,latest,saved);output(saved.cert,baseCommit,a.commit,saved.sha256,verified);
  status("COR-05.3.2 guardada, verificada y activada localmente: 2.035 transliteraciones complementarias. Cobertura conservada: 31.103 coordenadas.");
 }catch(e){status("No completado: "+e.message)}finally{V.lock();busy=false;$("activate").disabled=$("restore").disabled=false}
}
$("activate").onclick=()=>run("activate");$("restore").onclick=()=>run("restore");$("cancel").onclick=()=>{stop=true;status("Operación cancelada.")};
$("download").onclick=()=>{if(!report)return;const u=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=u;a.download="SN_BDA_09_COR_05_3_2_INFORME_ACTIVACION.json";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
window.addEventListener("pagehide",()=>{stop=true;V.lock()});
})();
