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
const G=SNBDA_COR0532,PLAN=SNBDA_COR0532_PLAN,Z=SNBDA_COR042,key=SNBDA_COR014.key;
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
function spanish(f,r){const b=f.blocks.get(r.start);return N.plain(b?.end===r.end?b.text:f.parsed.slice(r.start,r.end+1).map(p=>p.nodes.map(M.spanish).join("")).join(" "))}
function marked(p){return p?.nodes.some(n=>n.role==="ordinal-marker")}
function captureBlock(f,r){
 const locations=[],numbers=[],markers=[];
 for(const p of f.parsed.slice(r.start,r.end+1))if(marked(p))for(const g of f.view(p,true).items){locations.push([p.ordinal,g.markerNode]);numbers.push(g.marker);markers.push(G.groupSignature(g))}
 ensure(markers.length===r.groups,"Número de marcadores del bloque distinto.");
 return {id:id(r),coordinates:r.coords,sourceSha256:f.sourceSha256,spanish:spanish(f,r),locations,numbers,markers};
}
function summaryMarker(g){return {marker:g.marker,markerNode:g.markerNode,language:g.language,surface:g.fields.filter(f=>f.kind==="surface").map(f=>f.text),lemma:g.fields.filter(f=>f.kind==="lemma").map(f=>f.text),strong:g.fields.filter(f=>f.kind==="strong").map(f=>f.code),morph:g.fields.filter(f=>f.kind==="morph"||f.kind==="morphAdditional").map(f=>f.text),surfaceTranslit:g.fields.filter(f=>f.kind==="surfaceTranslit").map(f=>f.text),lemmaTranslit:g.fields.filter(f=>f.kind==="lemmaTranslit").map(f=>f.text),missing:H.unresolved(g),absence:Boolean(g.correction?.absence)}}
const describeBlock=r=>r?{id:id(r),coordinates:r.coords,start:r.start,end:r.end,markers:r.groups}:null;
function nodeContext(f,p,rows){
 const containing=f.part.map.get(p.ordinal),left=rows.filter(r=>r.end<p.ordinal).at(-1),right=rows.find(r=>r.start>p.ordinal),near=[];
 for(let j=Math.max(0,p.ordinal-2);j<=Math.min(f.parsed.length-1,p.ordinal+2);j++){
  if(j===p.ordinal)continue;const q=f.parsed[j],block=f.part.map.get(j);
  near.push({paragraph:j,style:q.style,label:q.label,spanish:N.plain(q.nodes.map(M.spanish).join("")),block:describeBlock(block),markers:marked(q)?f.view(q,true).items.map(summaryMarker):[],unmarkedForms:marked(q)?[]:q.nodes.filter(n=>["original-script-candidate","linguistic-field-unresolved"].includes(n.role)&&n.text.trim()).map(n=>({ordinal:n.ordinal,role:n.role,lang:n.lang,text:n.text}))});
 }
 return {id:f.i+":"+p.ordinal,file:f.i,paragraph:p.ordinal,containing:describeBlock(containing),left:describeBlock(left),right:describeBlock(right),paragraphSource:{style:p.style,label:p.label,nodes:p.nodes.map(n=>({ordinal:n.ordinal,role:n.role,lang:n.lang,tag:n.tag,text:n.text,sub:n.sub,sup:n.sup,style:n.style}))},near}
}
async function review(c,b,latest,nodes){
 await verifyPlan(c,b,latest);const byFile=new Map(),wantedCoords=new Set(PLAN.reserves.filter(x=>x.coordinate).map(x=>x.coordinate)),reservePlan=unique(PLAN.reserves,x=>x.id),reserveSources=new Map(),activeSources=new Map(),targets=[],targetKeys=new Set(),donorLocs=new Map(),foundDonors=new Map(),nodeRecords=[],nodeContexts=[],nodePotentials=new Map(),files=[];
 for(const r of latest.layer.effective){const z=byFile.get(r.file)||[];z.push(r);byFile.set(r.file,z)}
 for(const z of byFile.values())z.sort((a,b)=>a.start-b.start||a.end-b.end);
 let donorReader=null,aux=null,externalUnavailable=null;
 try{donorReader=await SNTO04.openReader(c.key,guard);aux=await Z.witnesses(donorReader,SNTO05,SNTO06,SNBDA_COR014R02,key,guard)}catch(e){externalUnavailable="No fue posible abrir las ediciones auxiliares verificadas."}
 try{
  for(let i=0;i<188;i++){
   guard();status("1/2 · Conciliando candidatos y reservas: documento "+(i+1)+" de 188.");
   const rows=byFile.get(i)||[],pf=PLAN.files[i],f=await loadFile(c,b,i,rows,true),tRows=[],nRows=[],ni=unique(nodes.inventory.filter(n=>n.file===i),n=>n.paragraph+":"+n.node),seenNodes=new Set();
   for(const r of rows)if(reservePlan.has(id(r))||r.coords.some(co=>wantedCoords.has(co))){
    const source=captureBlock(f,r);
    if(reservePlan.has(id(r))){const plan=reservePlan.get(id(r));ensure(await N.sha(P,source.spanish)===plan.spanishSha256&&await N.sha(P,{locations:source.locations,numbers:source.numbers})===plan.locationsSha256,"Reserva distinta del cotejo aceptado.");reserveSources.set(plan.id,source)}
    else for(const co of r.coords.filter(co=>wantedCoords.has(co))){const a=activeSources.get(co)||[];a.push(source);activeSources.set(co,a)}
   }
   for(const row of f.u.rows){
    const eligible=row.fields.filter(x=>x.decision?.state==="eligible-complement");
    if(!eligible.length)continue;
    const p=f.parsed[row.paragraph];ensure(marked(p),"Candidato sin marcador original.");
    const v=f.view(p,true),prior=K.priorFields(row,v.q,v.items,H),gs=new Map(v.items.map(g=>[g.markerNode,g])),coords=v.block.coords;
    const external=eligible.some(x=>x.proposal?.sources?.some(s=>s.edition!=="LBLA-interlineal"));let ws=null;
    if(external&&aux){try{ws=await aux.evaluate(v,coords)}catch(e){guard();ws=null;}}
    for(const item of eligible){
     const g=gs.get(item.markerNode);ensure(g&&prior.has(item.markerNode+"|"+item.kind),"Candidato previo no localizado.");
     const q=G.target(g,item,Z,key),t={file:i,paragraph:p.ordinal,markerNode:g.markerNode,marker:g.marker,language:g.language,coordinates:coords,block:id(v.block),sourceSha256:f.sourceSha256,...q,source:{...summaryMarker(g),fields:g.fields.map(x=>({kind:x.kind,node:x.node,lang:x.lang,text:x.text,code:x.code||null}))}};
     tRows.push(G.targetRow(p.ordinal,g,coords,item));targets.push(t);if(t.anchor)targetKeys.add(t.anchor);
     if(t.origin==="internal")for(const x of t.sources){ensure(Number.isInteger(x.file)&&x.file>=0&&x.file<188&&Number.isInteger(x.paragraph)&&Number.isInteger(x.markerNode)&&Array.isArray(x.nodes),"Testimonio interno no localizado.");const k=G.loc(x.file,x.paragraph,x.markerNode);donorLocs.set(k,true)}
     else t.external=ws?Z.external(Z.target(g),t.kind,ws.get(g.markerNode)||[],key,f.compare):{status:"unavailable"};
    }
   }
   for(const p of f.parsed){
    if(marked(p))continue;
    const ns=p.nodes.filter(n=>["original-script-candidate","linguistic-field-unresolved"].includes(n.role)&&n.text.trim());
    if(!ns.length)continue;
    const context=nodeContext(f,p,rows);nodeContexts.push(context);
    const possible=[];
    if(context.containing?.coordinates.length)for(const q of context.near.filter(q=>Math.abs(q.paragraph-p.ordinal)===1&&q.block?.id===context.containing.id&&q.markers.length)){
     const v=f.view(f.parsed[q.paragraph],true);
     for(const g of v.items)for(const kind of H.unresolved(g).filter(k=>Z.kinds.includes(k))){
      const anchor=Z.anchor(g,kind,key);if(anchor){targetKeys.add(anchor);possible.push({file:i,paragraph:q.paragraph,markerNode:g.markerNode,marker:g.marker,coordinates:v.block.coords,block:id(v.block),kind,anchor,source:summaryMarker(g)})}
     }
    }
    nodePotentials.set(context.id,possible);
    for(const n of ns){
     const k=p.ordinal+":"+n.ordinal,e=ni.get(k),hash=await N.sha(P,n),classification=SNBDA_COR032.classify(n);
     ensure(e&&!seenNodes.has(k)&&hash===e.nodeSha256&&e.classification===classification,"Nodo sin vínculo no conciliado.");
     seenNodes.add(k);nRows.push(G.nodeRow(p.ordinal,n,classification,hash));
     nodeRecords.push({file:i,paragraph:p.ordinal,node:n,nodeSha256:hash,classification,context:context.id,containing:context.containing,sourceSha256:f.sourceSha256});
    }
   }
   ensure(tRows.length===pf.targets&&await N.sha(P,G.sortTargets(tRows))===pf.targetSha256&&nRows.length===pf.nodes&&seenNodes.size===ni.size&&await N.sha(P,G.sortNodes(nRows))===pf.nodeSha256,"No coincide el inventario diagnóstico del documento "+(i+1));
   files.push({file:i,sourceSha256:f.sourceSha256,targets:tRows.length,nodes:nRows.length,markers:0});
   $("progress").value=i+1;$("summary").textContent="Candidatos localizados: "+targets.length+" / 2.038\nNodos examinados: "+nodeRecords.length+" / 504\nReservas cotejadas: "+reserveSources.size+" / 138";await new Promise(ok=>setTimeout(ok,0));
  }
  const index=new Map();let markers=0;
  // Scan the complete current documentary corpus, including all newly recovered coordinates,
  // for conflicting transliterations of the exact same anchored form and lemma.
  for(let i=0;i<188;i++){
   guard();status("2/2 · Revalidando testimonios lingüísticos: documento "+(i+1)+" de 188.");
   const f=await loadFile(c,b,i,byFile.get(i)||[],false);let count=0;
   for(const p of f.parsed){
    if(!marked(p))continue;const v=f.view(p),coords=v.block.coords;
    for(const g of v.items){
     count++;const k=G.loc(i,p.ordinal,g.markerNode);
     for(const kind of Z.kinds){
      const wanted=kind==="surfaceTranslit"&&donorLocs.has(k);
      if(!g.fields.some(x=>x.kind===kind)&&!wanted)continue;
      const anchor=Z.anchor(g,kind,key),value=Z.value(g,kind);
      if(wanted)foundDonors.set(k,{file:i,paragraph:p.ordinal,markerNode:g.markerNode,coordinates:coords,nodes:value?.nodes||[],anchor,value:value?.value||null,sourceSha256:f.sourceSha256,source:summaryMarker(g)});
      if(anchor&&value&&targetKeys.has(anchor)&&coords.length===1)Z.observe(index,anchor,g,kind,{file:i,paragraph:p.ordinal,coordinates:coords});
     }
    }
   }
   ensure(count===PLAN.files[i].markers&&count===c.manifest.files[i].counts.markers&&count===c.cor03.manifest.files[i].markers,"Marcadores no conservados.");files[i].markers=count;markers+=count;
   $("progress").value=188+i+1;$("summary").textContent="Marcadores examinados: "+markers.toLocaleString("es-PE")+" / 677.840\nTestimonios originales localizados: "+foundDonors.size+" / "+donorLocs.size;await new Promise(ok=>setTimeout(ok,0));
  }
  const complementReviews=targets.map(t=>({...t,...G.decide(t,index,foundDonors,Z)})),reserves=PLAN.reserves.map(p=>{
   const source=reserveSources.get(p.id);ensure(source,"Bloque en reserva no conservado.");
   const related=activeSources.get(p.coordinate)||[],decision=G.classifyReserve(p,source,related,M.norm,latest.layer.covered);
   return {...p,...decision,source,comparisonSources:p.kind==="psalm-title"?[]:related};
  });
  const unlinked=nodeRecords.map(n=>{
   const candidates=G.nodeEvidence(n,nodePotentials.get(n.context)||[],index,Z);
   return {...n,candidates,decision:candidates.length===1?"candidate-contextual-review":candidates.length>1?"ambiguous-contextual-review":"retained-no-explicit-marker",linked:false};
  });
  const countBy=(arr,k)=>{const o={};for(const v of arr)inc(o,v[k]);return o},byDecision=countBy(complementReviews,"decision"),byOrigin=countBy(complementReviews,"origin"),byReserve=countBy(reserves,"classification"),byNode=countBy(unlinked,"decision");
  const counts={coordinates:latest.layer.covered.size,missingCoordinates:0,markers,reserveBlocks:reserves.length,reserveMarkers:reserves.reduce((s,r)=>s+r.markers,0),candidates:complementReviews.length,verifiedActive:byDecision["verified-active-candidate"]||0,verifiedReserve:byDecision["verified-reserve-candidate"]||0,retainedComplementReview:byDecision["retained-for-review"]||0,unlinkedNodes:unlinked.length,nodeContexts:nodeContexts.length,nodesWithUniqueCandidate:byNode["candidate-contextual-review"]||0,linkedNodes:0,activated:0};
  const checks={files:files.length===188&&files.every((f,i)=>f.markers===PLAN.files[i].markers),coverage:counts.coordinates===31103&&counts.missingCoordinates===0,markers:markers===677840,targets:complementReviews.length===2038&&new Set(complementReviews.map(t=>G.loc(t.file,t.paragraph,t.markerNode))).size===2038&&byOrigin.internal===2033&&byOrigin.external===5,scope:complementReviews.filter(t=>t.coordinates.length).length===2035&&complementReviews.filter(t=>!t.coordinates.length).length===3,decisions:counts.verifiedActive+counts.verifiedReserve+counts.retainedComplementReview===2038,reserves:reserves.length===138&&counts.reserveMarkers===1305&&reserves.filter(r=>r.classification==="separate-psalm-title").length===116&&reserves.filter(r=>r.classification==="prior-duplicate-retained").length===15,nodes:counts.unlinkedNodes===504&&counts.nodeContexts===473&&new Set(unlinked.map(n=>G.loc(n.file,n.paragraph,n.node.ordinal))).size===504,sourcePreserved:(await T.read(c.o.m.id+L.ACTIVE))?.digest===L.ACT_SHA&&(await T.read(b.unifiedId+"|manifest"))?.digest===A.PARENT,noActivation:counts.activated===0&&counts.linkedNodes===0};
  ensure(Object.values(checks).every(Boolean),"Controles acumulativos no superados.");
  return {schema:"SN-BDA-09-COR-05.3.2-EVIDENCE-1",collection:c.o.m.id,diagnosticSha256:PLAN.diagnosticSha256,planSha256:G.PLAN_SHA,parentActivationSha256:L.ACT_SHA,unifiedSha256:A.PARENT,counts,checks,byDecision,byOrigin,byReserve,byNode,externalUnavailable,files,complements:complementReviews,reserves,unlinked,nodeContexts,readerChanged:false,correctionActivated:false,noCorpusWrites:true,limitations:["Complementos comparativos revalidados, no sustituciones ni atribución de nodos originales. Solo se prepara una candidata para activación posterior si hay evidencia suficiente.","No se inserta un encabezado como versículo ni se elimina una copia documental. Los siete límites se comparan con las coordenadas activas.","Coincidencia de transliteración y proximidad no prueban por sí solas la pertenencia de un nodo; los 504 nodos permanecen sin asignación hasta revisión explícita.","Informe de cotejo privado: contiene ámbitos documentales y evidencias lingüísticas. No se transmite contenido al repositorio público."]};
 }finally{aux?.close();donorReader?.close()}
}
$("cancel").onclick=()=>{stop=true;status("Cancelando cotejo…")};
$("run").onclick=async()=>{
 if(busy)return;busy=true;stop=false;report=null;$("run").disabled=$("download").disabled=true;$("cancel").disabled=false;$("progress").value=0;$("summary").textContent="";const pass=$("pass").value;$("pass").value="";
 try{status("Comprobando el diagnóstico y la línea base…");const {c,b,latest,nodes}=await context(pass);const draft=await review(c,b,latest,nodes);guard();report={...draft,reportSha256:await N.sha(P,draft)};guard();$("download").disabled=false;status("Cotejo completado. Descarga el informe privado para revisar las propuestas antes de activarlas.");$("summary").textContent=["Coordenadas conservadas: 31.103 / 31.103","Marcadores revisados: "+report.counts.markers.toLocaleString("es-PE"),"Complementos con evidencia revalidada en coordenadas activas: "+report.counts.verifiedActive,"Complementos verificados en reservas: "+report.counts.verifiedReserve,"Complementos que requieren revisión: "+report.counts.retainedComplementReview,"Reservas documentales: "+report.counts.reserveBlocks,"Nodos examinados: "+report.counts.unlinkedNodes+"; vinculados: 0","No se alteraron los documentos ni el lector."].join("\n");
 }catch(e){report=null;status("No completado: "+e.message)}finally{V.lock();busy=false;$("run").disabled=false;$("cancel").disabled=true;$("pass").value=""}
};
$("download").onclick=()=>{if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="SN_BDA_09_COR_05_3_2_COTEJO_PRIVADO.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
})();
