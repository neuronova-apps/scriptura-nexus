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
async function createAux(reader){
 const M=SNTO05,L=SNTO06,cache=new Map(),paths=new Map(reader.list().map(x=>[x.path.replace(/\.gz$/,""),x.sha256])),stats={};
 for(const ed of ["TAHOT","HEB_OT_PLUS","TAGNT","GRK_NT_WH_PLUS"]){const x=M.edition(ed);ensure(x&&x.books.some(b=>paths.has(x.dir+"/"+b+".json")),"Recupera la edición "+ed+".")}
 async function book(ed,b){const k=ed+"|"+b;if(cache.has(k)){const x=cache.get(k);cache.delete(k);cache.set(k,x);return x}guard();const x=await M.load(reader,ed,b);cache.set(k,x);while(cache.size>4)cache.delete(cache.keys().next().value);return x}
 async function evaluate(block,groups,wanted){
  const out=new Map(),ref=block.coords.length===1&&/^([1-3]?[A-Z]{2,3})\.([1-9]\d*)\.([1-9]\d*)$/.exec(block.coords[0]),langs=new Set(groups.map(x=>x.language)),lang=langs.size===1?groups[0].language:[...langs].every(x=>["he","arc"].includes(x))?"he":null;
  if(!ref||!["he","arc","grc"].includes(lang))return out;
  const [,b,ch,vs]=ref;
  for(const ed of lang==="grc"?["TAGNT","GRK_NT_WH_PLUS"]:["TAHOT","HEB_OT_PLUS"]){
   const edition=M.edition(ed),hash=paths.get(edition.dir+"/"+b+".json");if(!edition.books.includes(b)||!hash){tally(stats,ed+":missing-book");continue}
   ensure(/^[a-f0-9]{64}$/.test(hash),"Huella de edición original inválida.");const bk=await book(ed,b),rows=(bk.chapters.get(ch)||[]).filter(x=>x.verse===vs);if(rows.length!==1||rows[0].omitted){tally(stats,ed+":reference-reserved");continue}
   const row=rows[0],projection=L.project(row.text,row.tokens,{...edition,book:b,chapter:ch,verse:vs});if(!projection.aligned||projection.conflicts||!projection.tokens.length){tally(stats,ed+":projection-reserved");continue}
   const ts=projection.tokens.map(token=>{const d=L.tokenDetails(token),vr=L.variantRows(token.variants);return {surface:L.surface(token),codes:d.links,morph:d.morph,system:d.system,variant:vr.rows.length>0||vr.limited||d.analyses.length>1}});
   for(const [id,m] of G4.align(groups,ts,lang)){
    if(!wanted.has(id))continue;const token=ts[m.j],w={surface:token.surface,codes:token.codes,morph:token.morph,system:token.system,variant:token.variant,whole:m.whole,exact:m.exact,offset:m.offset,source:{edition:ed,book:b,chapter:ch,verse:vs,verseId:row.id,tokenIndex:m.j,sha256:hash,alignment:m.mode,order:m.order,whole:m.whole,offset:m.offset}};const a=out.get(id)||[];a.push(w);out.set(id,a);tally(stats,ed+":"+m.mode);
   }
  }return out
 }
 return {evaluate,stats,close:()=>cache.clear()}
}
async function review(c,b,latest,nodes,parent,newest){
 await verifyPlan(c,b,latest);ensure(await N.sha(P,PLAN4)===G4.PLAN_SHA&&PLAN4.collection===c.o.m.id&&PLAN4.parent===G4.PARENT&&PLAN4.evidenceSha256===NEW.EVIDENCE_SHA&&PLAN4.files.length===188,"Inventario morfológico distinto.");
 const rowsByFile=new Map(),targets=[],keys=new Set(),files=[],stats=K.newStats(),scopes={active:K.newStats(),reserve:K.newStats()},activeKeys=new Set(),newKeys=new Set(),seenNodes=new Set(),allCoords=new Set(),reserves=[];
 for(const r of latest.layer.effective){const a=rowsByFile.get(r.file)||[];a.push(r);rowsByFile.set(r.file,a);for(const co of r.coords)allCoords.add(co);if(!r.coords.length)reserves.push({id:id(r),markers:r.groups,file:r.file})} ensure(rowsByFile.size===188&&allCoords.size===31103&&[...allCoords].every(co=>latest.layer.covered.has(co)),"Cobertura no conciliada.");
 const compare=(code,lemma)=>X.compare(code,lemma,c.dictionary.pack),entries=c.dictionary.pack.entries,loc=(p,g)=>p.ordinal+":"+g.markerNode;
 let reader=null,aux=null;
 try{
  reader=await SNTO04.openReader(c.key,guard);aux=await createAux(reader);
  for(let i=0;i<188;i++){
   guard();status("1/2 · Conciliando morfología y segmentos: documento "+(i+1)+" de 188.");
   const f=await loadFile(c,b,i,rowsByFile.get(i),false),pf=PLAN4.files[i],fileStats=K.newStats(),actual=[],blocks=new Map(),byBlock=new Map(),ni=unique(nodes.inventory.filter(n=>n.file===i),n=>n.paragraph+":"+n.node);
   ensure(pf.file===i&&pf.sourceSha256===f.sourceSha256,"Fuente diagnóstica distinta.");
   for(const p of f.parsed){
    if(!marked(p)){for(const n of p.nodes.filter(n=>["original-script-candidate","linguistic-field-unresolved"].includes(n.role)&&n.text.trim())){const k=p.ordinal+":"+n.ordinal,x=ni.get(k);ensure(x&&await N.sha(P,n)===x.nodeSha256&&!seenNodes.has(i+":"+k),"Nodo sin marcador distinto.");seenNodes.add(i+":"+k)}continue;}
    const source=f.view(p),r=source.block,v4=await ACT.apply(P,r,p,source,parent),v=await NEW.apply(P,r,p,v4,newest),groups=blocks.get(id(r))||[];
    for(const e of parent.byParagraph.get(i+":"+p.ordinal)||[]){const k=G3.loc(i,p.ordinal,e.markerNode,e.kind);ensure(!activeKeys.has(k),"Complemento anterior duplicado.");activeKeys.add(k)}
    for(const e of newest.byParagraph.get(i+":"+p.ordinal)||[]){const k=G3.loc(i,p.ordinal,e.markerNode,e.kind);ensure(!newKeys.has(k),"Complemento morfológico duplicado.");newKeys.add(k)}
    ensure(v.items.length===source.items.length&&v.items.every((g,j)=>same(g.fields,source.items[j].fields)),"El lector alteró campos documentales.");
    for(const g of v.items){
     const a=K.assess(g,entries),scope=r.coords.length?"active":"reserve";
     for(const z of [stats,fileStats,scopes[scope]])K.add(z,g,a);
     const d=G4.describe(g),gid=loc(p,g);groups.push({id:gid,marker:g.marker,language:g.language,surface:d.surface,codes:d.codes});
     if(!a.unresolved.includes("morph"))continue;
     ensure(a.slots.morph==="missing","Campo morfológico inválido distinto del inventario.");actual.push([p.ordinal,g.markerNode,g.marker,g.language,r.coords]);
     const t={file:i,paragraph:p.ordinal,markerNode:g.markerNode,marker:g.marker,language:g.language,coordinates:r.coords,block:id(r),sourceSha256:f.sourceSha256,kind:"morph",descriptor:d,stateSha256:await N.sha(P,G3.state(g)),external:[]};
     if(d.shape&&r.coords.length===1)keys.add(d.shape);
     const a2=byBlock.get(id(r))||[];a2.push(t);byBlock.set(id(r),a2);targets.push(t);
    }
    blocks.set(id(r),groups);
   }
   for(const r of rowsByFile.get(i)){const gs=blocks.get(id(r))||[];ensure(gs.length===r.groups,"Marcadores del bloque distintos.");const ts=byBlock.get(id(r));if(!ts||!r.coords.length)continue;const w=await aux.evaluate(r,gs,new Set(ts.map(t=>t.paragraph+":"+t.markerNode)));for(const t of ts)t.external=w.get(t.paragraph+":"+t.markerNode)||[]}
   K.assertStats(fileStats);ensure(fileStats.markers===pf.markers&&actual.length===pf.targets&&await N.sha(P,actual)===pf.sha256,"Inventario morfológico exacto no conservado: documento "+(i+1));
   files.push({file:i,sourceSha256:f.sourceSha256,markers:fileStats.markers,targets:actual.length,sha256:pf.sha256,stats:fileStats});$("progress").value=i+1;$("summary").textContent="Marcadores auditados: "+fmt(stats.markers)+" / 677.840\nCampos morfológicos localizados: "+fmt(targets.length)+" / 4.683";await new Promise(ok=>setTimeout(ok,0));
  }
  K.assertStats(stats);for(const s of Object.values(scopes))K.assertStats(s);
  ensure(stats.markers===677840&&stats.unresolvedSlots===32262&&stats.unresolvedMarkers===28264&&stats.bySlot.morph.missing===4683&&stats.withDocumentedAbsence===129866&&scopes.active.markers===676535&&scopes.reserve.markers===1305&&activeKeys.size===2035&&newKeys.size===10&&seenNodes.size===504&&targets.length===4683&&allCoords.size===31103&&reserves.length===138,"No se conserva la línea base posterior a COR-05.3.3.1.");
  const index=G4.init(keys);let observed=0;
  for(let i=0;i<188;i++){
   guard();status("2/2 · Reuniendo testimonios documentales independientes: documento "+(i+1)+" de 188.");
   const f=await loadFile(c,b,i,rowsByFile.get(i),false);let n=0;
   for(const p of f.parsed){if(!marked(p))continue;const v=f.view(p);n+=v.items.length;if(v.block.coords.length!==1)continue;for(const g of v.items){const d=G4.describe(g);if(index.has(d.shape))G4.observe(index,g,d,{file:i,paragraph:p.ordinal,coordinates:v.block.coords,sourceSha256:f.sourceSha256},compare)}}
   ensure(n===files[i].markers,"Recuento de testigos diferente.");observed+=n;$("progress").value=188+i+1;$("summary").textContent="Campos morfológicos confirmados: 4.683\nMarcadores reexaminados: "+fmt(observed)+" / 677.840";await new Promise(ok=>setTimeout(ok,0));
  }
  const byReason={},byLanguage={},byAlignment={},reviews=targets.map(t=>{const internal=G4.internal(index,t.descriptor,t.coordinates),decision=G4.decide(t,internal,t.external,compare);tally(byReason,decision.reason);const a=byLanguage[t.language]||(byLanguage[t.language]={pending:0,candidates:0});a.pending++;a.candidates+=Number(decision.status==="candidate");for(const w of t.external)tally(byAlignment,w.source.alignment);return {...t,internal,decision}}),candidates=reviews.filter(t=>t.decision.status==="candidate").length;
  const checks={coverage:allCoords.size===31103,markers:observed===677840,files:files.length===188,priorComplements:activeKeys.size===2035&&newKeys.size===10&&(await T.read(c.o.m.id+ACT.ACTIVE))?.digest===ACT.ACT_SHA&&(await T.read(c.o.m.id+NEW.ACTIVE))?.digest===NEW.ACT_SHA,originalsPreserved:(await T.read(c.o.m.id+L.ACTIVE))?.digest===L.ACT_SHA&&(await T.read(b.unifiedId+"|manifest"))?.digest===A.PARENT&&(await T.read(c.cor03.prefix+"|manifest"))?.digest===c.cor03.digest,reserves:reserves.length===138&&reserves.reduce((n,r)=>n+r.markers,0)===1305&&reviews.filter(r=>!r.coordinates.length).length===4&&reviews.filter(r=>!r.coordinates.length).every(r=>r.decision.status==="reserved"),unlinked:seenNodes.size===504,targets:reviews.length===4683&&new Set(reviews.map(r=>[r.file,r.paragraph,r.markerNode].join(":"))).size===4683,noActivation:true};
  ensure(Object.values(checks).every(Boolean),"Controles acumulativos no superados.");
  return {schema:G4.SCHEMA,collection:c.o.m.id,parentActivationSha256:NEW.ACT_SHA,previousActivationSha256:ACT.ACT_SHA,coordinateActivationSha256:L.ACT_SHA,planSha256:G4.PLAN_SHA,previousEvidenceSha256:NEW.EVIDENCE_SHA,dictionarySha256:c.dictionary.identity.sha256,counts:{coordinates:31103,files:188,markers:677840,previousComplements:2035,previousMorphComplements:10,pending:4683,candidates,retained:4683-candidates,totalPending:32262,reserveBlocks:138,reserveMarkers:1305,unlinkedNodes:504,activated:0},checks,stats,byScope:scopes,results:{byReason,byLanguage,byAlignment,auxiliary:aux.stats},files,reviews,readerChanged:false,correctionActivated:false,noCorpusWrites:true,limitations:["Solo candidatos, no activación. Cinco coordenadas documentales independientes, sin usar complementos previos como testigos.","Se distingue alineación de palabra completa y segmento. Nunca se asigna al segmento la morfología de una palabra completa.","No se crea un código Strong; se admiten categorías documentales invariantes con ancla léxica exacta bajo las reglas de cotejo. La clasificación contextual no queda certificada.","No se convierten ni equiparan sistemas morfológicos auxiliares."]};
 }finally{aux?.close();reader?.close()}
}
$("cancel").onclick=()=>{stop=true;status("Cancelando cotejo…")};
$("run").onclick=async()=>{if(busy)return;busy=true;stop=false;report=null;$("run").disabled=$("download").disabled=true;$("cancel").disabled=false;$("progress").value=0;$("summary").textContent="";const pass=$("pass").value;$("pass").value="";
 try{status("Comprobando la capa COR-05.3.3.1…");const {c,b,latest,nodes,active,newest}=await context(pass),draft=await review(c,b,latest,nodes,active,newest);guard();report={...draft,reportSha256:await N.sha(P,draft)};$("download").disabled=false;status("Cotejo completado. Descarga el informe privado para revisar los candidatos.");$("summary").textContent=["Coordenadas conservadas: 31.103 / 31.103","Marcadores: 677.840","Campos morfológicos pendientes comprobados: 4.683","Candidatos morfológicos: "+fmt(report.counts.candidates),"Conservados en revisión: "+fmt(report.counts.retained),"No se activaron correcciones."].join("\n")}catch(e){report=null;status("No completado: "+e.message)}finally{V.lock();busy=false;$("run").disabled=false;$("cancel").disabled=true;$("pass").value=""}};
$("download").onclick=()=>{if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="SN_BDA_09_COR_05_3_3_2_COTEJO_PRIVADO.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
window.addEventListener("pagehide",()=>{stop=true;V.lock()});
})();
