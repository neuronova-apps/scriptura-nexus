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
const getStat=(o,k)=>o[k]||(o[k]=K.newStats());
function summary(stats,counts,files){
 const pct=n=>n.toLocaleString("es-PE");
 return [
 "Documentos auditados: "+pct(files)+" / 188",
 "Marcadores inspeccionados: "+pct(stats.markers)+" / 677.840",
 "Con todos los campos principales disponibles o con ausencia Strong documentada: "+pct(stats.allPrimaryAvailableOrAbsence),
 "Marcadores con campos principales por resolver: "+pct(stats.unresolvedMarkers),
 "Campos principales por resolver: "+pct(stats.unresolvedSlots),
 "Marcadores sin código Strong independiente (ausencia documentada): "+pct(stats.withDocumentedAbsence),
 "Candidatos previos de complemento sin activar: "+pct(counts.eligibleComplement),
 "Nodos sin vinculación verificados: "+pct(counts.unlinkedNodes)
 ].join("\n");
}
function historicalCounts(){return {fields:0,unresolvedFields:0,documentaryPendingMarkers:0,unresolvedMarkers:0,eligibleComplement:0,eligibleDocumentary:0,unlinkedNodes:0};}
function compareCounts(actual,expected,file){
 ensure(actual.fields===expected.missingFields&&actual.unresolvedFields===expected.unresolvedFields&&actual.documentaryPendingMarkers===expected.documentaryPendingMarkers&&actual.unresolvedMarkers===expected.unresolvedMarkers&&actual.eligibleComplement===expected.eligibleComplement&&actual.eligibleDocumentary===expected.eligibleDocumentary&&actual.unlinkedNodes===expected.unlinkedNodes,"Inventario COR-05.1 no conservado: archivo "+(file+1));
}
async function audit(c,b,latest,nodes){
 const scopes={},languages={},books={},stats=K.newStats(),counts=historicalCounts(),files=[],reserves=[],blockIncidents=[],unlinked=[],controls=new Map(),pilot={},spanishEmptyParagraphs=[],extraLines=[],allCoordinates=new Set(),rowsByFile=new Map(),excluded=unique(latest.cert.excluded,x=>x.id);
 const controlsWanted=new Set(["GEN.1.1","GEN.2.4","GEN.14.1","GEN.31.47","LEV.19.28","PSA.23.1","EZR.4.8","DAN.2.4","MAT.1.1","JHN.1.1","ROM.8.1","HEB.1.1","REV.22.21",...A.expected.map(x=>x[0]),...J.accepted.map(x=>x.coordinate),...L.decisions.map(x=>x.coordinate)].filter(Boolean));
 // The pinned final catalog supplies each source interval exactly once. Shared coordinates are not counted as additional markers.
 for(const r of latest.layer.effective){const xs=rowsByFile.get(r.file)||[];xs.push(r);rowsByFile.set(r.file,xs);for(const co of r.coords)allCoordinates.add(co)}
 ensure(allCoordinates.size===31103&&[...allCoordinates].every(co=>latest.layer.covered.has(co))&&rowsByFile.size===188,"Cobertura de coordenadas no conservada.");
 const compare=(code,lemma)=>X.compare(code,lemma,c.dictionary.pack),entries=c.dictionary.pack.entries;
 ensure(entries&&typeof entries==="object","Diccionario sin entradas.");
 for(let i=0;i<188;i++){
  guard();status("Auditando documento "+(i+1)+" de 188. Mantén esta pestaña abierta.");
  const mf=c.manifest.files[i],af=c.audit.files[i],uf=b.unified.files[i],raw=await P.original(c.key,c.blob,c.o,i),ri=await T.read(c.prefix+"|"+i),ai=await T.read(c.outPrefix+"|"+i),ui=await T.read(b.unifiedId+"|"+i);
  ensure(mf.file===i&&af.file===i&&uf.file===i&&mf.originalSha256===c.o.m.files[i].sha256&&af.sourceSha256===mf.originalSha256&&uf.sourceSha256===mf.originalSha256&&ri?.digest===mf.candidateSha256&&ai?.digest===af.cotejoSha256&&af.candidateSha256===ri.digest&&ui?.digest===uf.sha256,"Huella documental distinta: archivo "+(i+1));
  const data=await T.unseal(c.key,c.prefix+"|"+i,ri),aud=await T.unseal(c.key,c.outPrefix+"|"+i,ai),u=await T.unseal(c.key,b.unifiedId+"|"+i,ui);
  ensure(data.schema===R.SCHEMA&&data.file===i&&data.engine===R.ENGINE&&data.sourceSha256===mf.originalSha256&&aud.schema===Q.SCHEMA&&aud.file===i&&aud.candidateSha256===ri.digest&&aud.dictionarySha256===c.dictionary.identity.sha256&&u.schema==="SN-BDA-09-COR-05.1-FRAGMENT-1"&&u.file===i&&u.sourceSha256===mf.originalSha256,"Identidad de fragmento no conciliada.");
  const parsed=E.capture(dec.decode(raw),document),qm=unique(data.paragraphs,x=>x.paragraph),am=unique(aud.results,x=>x.paragraph),um=unique(u.rows,x=>x.paragraph),ni=unique(nodes.inventory.filter(x=>x.file===i),x=>x.paragraph+":"+x.node);
  const bb=await B.fragment(c.key,c,i,T),dd=await D.fragment(c.key,c,i,T),hh=await H.fragment(c.key,c,i,T),rows=rowsByFile.get(i)||[],part=K.partition(rows,i,parsed.length),fileStats=K.newStats(),fc=historicalCounts(),issues=[],usedQ=new Set(),usedU=new Set(),usedN=new Set(),blockData=new Map(rows.map(r=>[id(r),{locations:[],numbers:[]}]));
  for(const p of parsed){
   guard();const markers=p.nodes.filter(x=>x.role==="ordinal-marker"),block=part.map.get(p.ordinal);
   if(!markers.length){
    for(const n of p.nodes.filter(n=>["original-script-candidate","linguistic-field-unresolved"].includes(n.role)&&n.text.trim())){
     const key=p.ordinal+":"+n.ordinal,x=ni.get(key);ensure(x&&await N.sha(P,n)===x.nodeSha256&&!usedN.has(key),"Nodo sin marcador no conciliado: archivo "+(i+1));
     usedN.add(key);fc.unlinkedNodes++;unlinked.push({file:i,paragraph:p.ordinal,node:n.ordinal,role:n.role,language:n.lang,classification:SNBDA_COR032.classify(n),nodeSha256:x.nodeSha256});
    }continue;
   }
   const q=qm.get(p.ordinal),a=am.get(p.ordinal);ensure(block&&q&&a,"Marcador fuera de bloque o cotejo.");
   const original=block.historicalCoords??block.coords;
   ensure(same(q.coordinates,original)||(original.length>0&&original.every(co=>q.coordinates.includes(co))),"Coordenada histórica distinta.");
   const view=H.apply(p,D.apply(p,B.apply(p,W.hydrate(p,q,a),bb.get(p.ordinal),compare),dd.get(p.ordinal),compare),hh.get(p.ordinal),compare);
   const ordered=[...view.items].sort((x,y)=>x.markerNode-y.markerNode),rawLoc=markers.map(m=>m.ordinal);
   ensure(same(ordered.map(g=>g.markerNode),rawLoc)&&new Set(rawLoc).size===rawLoc.length&&!usedQ.has(p.ordinal),"Ubicaciones de marcador distintas.");
   usedQ.add(p.ordinal);
   const assigned=view.items.flatMap(g=>g.fields.map(f=>f.node)),reserved=view.reserves.map(n=>n.ordinal),rs=new Set(reserved);
   ensure(new Set(assigned).size===assigned.length&&rs.size===reserved.length&&assigned.every(n=>!rs.has(n)),"Nodo asignado más de una vez.");
   const prior=K.priorFields(um.get(p.ordinal),q,view.items,H);
   if(prior.size)usedU.add(p.ordinal);
   const groupPrior=new Map();
   for(const f of prior.values()){const arr=groupPrior.get(f.markerNode)||[];arr.push(f);groupPrior.set(f.markerNode,arr);fc.fields++;fc.unresolvedFields+=Number(f.stillUnresolved);fc.eligibleComplement+=Number(f.decision.state==="eligible-complement");fc.eligibleDocumentary+=Number(f.decision.state==="eligible-documentary")}
   fc.documentaryPendingMarkers+=groupPrior.size;
   fc.unresolvedMarkers+=[...groupPrior.values()].filter(xs=>xs.some(f=>f.stillUnresolved)).length;
   const bookSet=new Set(block.coords.map(co=>co.split(".")[0])),book=bookSet.size===1?[...bookSet][0]:bookSet.size?"MULTIPLE":"SIN_COORDENADA";
   if(!p.nodes.map(M.spanish).join("").trim())spanishEmptyParagraphs.push({file:i,paragraph:p.ordinal,block:id(block),coordinates:block.coords,markers:ordered.length});
   const scope=block.coords.length?"active":"reserve",bs=getStat(books,book),ss=getStat(scopes,scope),blockState=blockData.get(id(block)),pIssues=[];
   for(const g of ordered){
    const v=K.assess(g,entries),ls=getStat(languages,g.language||"unknown");
    for(const x of [stats,fileStats,bs,ss,ls])K.add(x,g,v);
    blockState.locations.push([p.ordinal,g.markerNode]);blockState.numbers.push(g.marker);
    const issue=K.incident(g,v,groupPrior.get(g.markerNode)||[]);if(issue)pIssues.push(issue);
   }
   if(block.coords.includes("GEN.2.4")){
    const find=n=>ordered.find(g=>g.marker===n),g10=find(10),g11=find(11),g12=find(12);
    if(g10&&g11&&g12)pilot.gen24=pilot.gen24||Boolean(g10.fields.some(f=>f.code==="H1992")&&g10.fields.some(f=>f.kind==="morph")&&g11.fields.some(f=>f.kind==="lemma")&&g11.fields.some(f=>f.kind==="morph")&&g11.correction?.absence&&!g11.fields.some(f=>f.kind==="strong")&&g12.fields.some(f=>f.code==="H3117")&&g12.fields.some(f=>f.kind==="lemma")&&g12.fields.some(f=>f.kind==="morph"));
   }
   if(block.coords.includes("HEB.1.1")){
    const f=(n,kind,val)=>ordered.filter(g=>g.marker===n).length===1&&ordered.find(g=>g.marker===n).fields.some(x=>x.kind===kind&&(x.code||x.text.trim()).normalize("NFC")===val.normalize("NFC"));
    if([5,6,7].every(n=>ordered.some(g=>g.marker===n)))pilot.heb11=pilot.heb11||Boolean(f(5,"surface","ὁ")&&f(5,"strong","G3588")&&f(6,"surface","θεὸς")&&f(6,"strong","G2316")&&f(7,"surface","λαλήσας")&&f(7,"lemma","λαλέω")&&f(7,"strong","G2980"));
   }
   if(pIssues.length)issues.push({paragraph:p.ordinal,block:id(block),coordinates:block.coords,markers:pIssues});
   for(const co of block.coords)if(controlsWanted.has(co)){const t=controls.get(co)||{coordinate:co,markers:0,blocks:[]};t.markers+=ordered.length;if(!t.blocks.includes(id(block)))t.blocks.push(id(block));controls.set(co,t)}
  }
  ensure(usedQ.size===qm.size&&usedQ.size===am.size&&usedU.size===um.size&&usedN.size===ni.size&&parsed.length===c.cor03.manifest.files[i].paragraphs&&fileStats.markers===mf.counts.markers&&fileStats.markers===c.cor03.manifest.files[i].markers,"Cobertura documental distinta: archivo "+(i+1));
  compareCounts(fc,uf,i);K.assertStats(fileStats);
  let total=0;
  for(const r of rows){
   const z=blockData.get(id(r)),d=K.diagnostics(z.numbers);ensure(z.locations.length===r.groups,"Marcadores del bloque distintos: "+id(r));total+=r.groups;
   if(r.cor032)ensure(same(z.locations,r.cor032.markerLocations),"Marcadores recuperados distintos: "+id(r));
   if(!r.coords.length){const x=excluded.get(id(r));if(x)ensure(x.markers===r.groups,"Reserva previamente clasificada distinta.");reserves.push({id:id(r),file:i,start:r.start,end:r.end,markers:r.groups,classification:x?.reason||"requires-documentary-review",associatedCoordinate:x?.coordinate||null,markerDiagnostics:d,sourceSha256:mf.originalSha256})}
   else if(d.invalid||d.missing.length||d.duplicates.length)blockIncidents.push({id:id(r),file:i,start:r.start,end:r.end,coordinates:r.coords,markers:r.groups,diagnostics:d,note:"Numeración documental: no implica por sí sola pérdida de una palabra."});
   for(const extra of r.cor032?.extraParagraphs||[]){
    const p=parsed[extra.paragraph],spanish=String(p?.nodes.map(M.spanish).join("")??"").replace(/\s+/gu," ").trim();
    ensure(p&&spanish&&!p.markers.some(m=>m.role==="ordinal-marker")&&!p.nodes.some(n=>n.role==="original-script-candidate")&&await N.sha(P,{paragraph:extra.paragraph,spanish})===extra.sha256,"Texto español sin marcador no conciliado.");
    extraLines.push({file:i,paragraph:extra.paragraph,coordinates:r.coords,sha256:extra.sha256});
   }
  }
  ensure(total===fileStats.markers,"Marcadores no repartidos íntegramente.");
  const obj={file:i,sourceSha256:mf.originalSha256,priorFragmentSha256:ui.digest,paragraphs:parsed.length,stats:fileStats,prior:fc,incidents:issues};
  files.push(obj);for(const [k,v] of Object.entries(fc))counts[k]+=v;
  $("progress").value=i+1;$("summary").textContent=summary(stats,counts,files.length);await new Promise(ok=>setTimeout(ok,0));
 }
 K.assertStats(stats);for(const group of [scopes,languages,books]){for(const s of Object.values(group))K.assertStats(s);ensure(Object.values(group).reduce((n,s)=>n+s.markers,0)===stats.markers,"Agrupación del inventario no conservada.")}
 compareCounts(counts,b.unified.counts,-1);
 ensure(controls.size===controlsWanted.size&&[...controls.values()].every(t=>t.markers>0),"Faltan pasajes de control.");
 const checks={files:files.length===188,paragraphs:files.reduce((n,x)=>n+x.paragraphs,0)===119888,markers:stats.markers===677840,coverage:allCoordinates.size===31103,partition:scopes.active?.markers===676535&&scopes.reserve?.markers===1305,retainedReserves:reserves.length===138&&reserves.reduce((n,x)=>n+x.markers,0)===1305&&reserves.filter(x=>x.classification==="duplicate-documentary-copy").length===15&&reserves.filter(x=>x.classification==="separate-title").length===11,priorInventory:counts.fields===34587&&counts.unresolvedFields===34307&&counts.eligibleComplement===2038&&counts.eligibleDocumentary===0,unlinkedNodes:unlinked.length===504,extraLines:extraLines.length===2,controls:[...controls.values()].every(t=>t.markers>0),linguisticRegression:pilot.gen24===true&&pilot.heb11===true,parentPreserved:(await T.read(c.o.m.id+L.ACTIVE))?.digest===L.ACT_SHA&&(await T.read(c.o.m.id+J.ACTIVE))?.digest===L.PARENT_SHA&&(await T.read(b.unifiedId+"|manifest"))?.digest===A.PARENT&&(await T.read(c.cor03.prefix+"|manifest"))?.digest===c.cor03.digest};
 ensure(Object.values(checks).every(Boolean),"Uno o más controles acumulativos no coinciden.");
 return {schema:"SN-BDA-09-COR-05.3.1-REPORT-1",collection:c.o.m.id,parentActivationSha256:L.ACT_SHA,unifiedManifestSha256:A.PARENT,identity:{...b.unified.identity,originalManifestSha256:c.manifestHash,auditSha256:c.auditHash,dictionarySha256:c.dictionary.identity.sha256,cor01Sha256:B.DIGEST},counts:{coordinates:allCoordinates.size,missingCoordinates:0,files:188,paragraphs:119888,markers:stats.markers,activeMarkers:scopes.active.markers,reserveBlocks:reserves.length,reserveMarkers:scopes.reserve.markers,previousEligibleComplements:counts.eligibleComplement,unlinkedNodes:unlinked.length},checks,stats,byScope:scopes,byLanguage:languages,byBook:books,prior:counts,files,reserves,unlinked,blockIncidents,spanishEmptyParagraphs,extraLines,pilot,controls:[...controls.values()],readerChanged:false,correctionActivated:false,noCorpusWrites:true,limitations:["Inventario del lector efectivo COR-01/02/03 y COR-05.2.4, no reanálisis semántico ni alineación de cada palabra con ediciones auxiliares.","Morfología adicional visible cuenta como disponible; el inventario histórico COR-05.1 se conserva con su criterio original.","Presencia de una definición Strong no certifica una glosa contextual. La ausencia de un código independiente documentada no es un error automático.","Louw-Nida y campos léxicos adicionales se contabilizan como opcionales; no se presuponen obligatorios en cada marcador.","Las incidencias de numeración pueden corresponder a títulos, continuaciones o estructuras compartidas; no se corrigen automáticamente.","Los 2.038 complementos elegibles permanecen candidatos, no se suman a los complementos activos. No se transmite texto bíblico ni se escribe en las capas existentes."]};
}
$("cancel").onclick=()=>{stop=true;status("Cancelando auditoría…")};
$("run").onclick=async()=>{
 if(busy)return;busy=true;stop=false;report=null;$("run").disabled=$("download").disabled=true;$("cancel").disabled=false;$("progress").value=0;$("summary").textContent="";
 const pass=$("pass").value;$("pass").value="";
 try{status("Comprobando la línea base acumulativa…");const {c,b,latest,nodes}=await context(pass);const draft=await audit(c,b,latest,nodes);guard();const bytes=enc.encode(JSON.stringify(draft));report={...draft,reportSha256:await P.sha(bytes)};guard();$("download").disabled=false;status("Auditoría completada. Descarga el informe diagnóstico para continuar.");$("summary").textContent=summary(report.stats,report.prior,188)+"\nCoordenadas: 31.103 / 31.103.\nNo se activaron correcciones ni se alteraron los documentos.";
 }catch(e){report=null;status("No completado: "+e.message)}finally{V.lock();busy=false;$("run").disabled=false;$("cancel").disabled=true;$("pass").value=""}
};
$("download").onclick=()=>{if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="SN_BDA_09_COR_05_3_1_INFORME_DIAGNOSTICO.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
})();
