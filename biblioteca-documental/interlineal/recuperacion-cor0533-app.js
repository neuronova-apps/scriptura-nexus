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
 return {c,b,latest,nodes,active};
}
const G3=SNBDA_COR0533,ACT=SNBDA_COR0532_ACT,G=SNBDA_COR0532,PLAN=SNBDA_COR0532_PLAN,Z=SNBDA_COR042,key=SNBDA_COR014.key;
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
 const M=SNTO05,L=SNTO06,R02=SNBDA_COR014R02,cache=new Map(),paths=new Map(reader.list().map(x=>[x.path.replace(/\.gz$/,""),x.sha256])),stats={},coverage={};
 const required=["TAHOT","HEB_OT_PLUS","TAGNT","GRK_NT_WH_PLUS"];
 for(const ed of required){
  const edition=M.edition(ed);ensure(edition&&edition.books.some(b=>/^[a-f0-9]{64}$/.test(paths.get(edition.dir+"/"+b+".json")||"")),"Recupera la edición original "+ed+" antes de continuar.");
 }
 async function book(ed,b){const k=ed+"|"+b;if(cache.has(k)){const x=cache.get(k);cache.delete(k);cache.set(k,x);return x}guard();const value=await M.load(reader,ed,b);guard();cache.set(k,value);while(cache.size>4)cache.delete(cache.keys().next().value);return value}
 async function evaluate(v,coords,wanted){
  const out=new Map(),gs=[...v.items].sort((a,b)=>a.markerNode-b.markerNode),ts=gs.map(g=>G3.describe(g,key)),langs=new Set(ts.map(t=>t.language)),lang=langs.size===1?ts[0].language:[...langs].every(l=>["he","arc"].includes(l))?"he":null,ref=coords.length===1&&/^([1-3]?[A-Z]{2,3})\.([1-9]\d*)\.([1-9]\d*)$/.exec(coords[0]);
  if(!wanted.size||!ref||!["he","arc","grc"].includes(lang)){tally(stats,"paragraph-without-unique-reference-or-language");return out}
  const [,b,ch,vs]=ref;
  for(const ed of lang==="grc"?["TAGNT","GRK_NT_WH_PLUS"]:["TAHOT","HEB_OT_PLUS"]){
   const edition=M.edition(ed),hash=paths.get(edition.dir+"/"+b+".json");
   if(!edition.books.includes(b)||!hash){tally(stats,ed+":missing-book");continue}
   ensure(/^[a-f0-9]{64}$/.test(hash),"Huella de edición original inválida.");
   const bk=await book(ed,b),rows=(bk.chapters.get(ch)||[]).filter(x=>x.verse===vs);if(rows.length!==1||rows[0].omitted){tally(stats,ed+":reference-reserved");continue}
   const row=rows[0],projection=L.project(row.text,row.tokens,{...edition,book:b,chapter:ch,verse:vs});
   if(!projection.aligned||projection.conflicts||!projection.tokens.length){tally(stats,ed+":projection-reserved");continue}
   const align=G3.alignOccurrence(ts,projection.tokens,lang,L,R02);tally(stats,ed+":"+align.mode);
   for(const [i,m] of align.out){
    const g=gs[i],t=ts[i];if(!wanted.has(g.markerNode))continue;
    const token=projection.tokens[m.j],surface=L.surface(token),details=L.tokenDetails(token),vr=L.variantRows(token.variants);
    const w={surface,exact:Boolean(t.form&&t.form===key(surface,t.language)),variant:vr.rows.length>0||vr.limited,details:{links:details.links,morph:details.morph,system:details.system,transliteration:details.transliteration,analyses:details.analyses},source:{edition:ed,book:b,chapter:ch,verse:vs,verseId:row.id,tokenIndex:m.j,sha256:hash,alignment:m.method}};
    const z=out.get(g.markerNode)||[];z.push(w);out.set(g.markerNode,z);tally(coverage,ed);
   }
  }
  return out;
 }
 return {evaluate,stats,coverage,close:()=>cache.clear()};
}
async function review(c,b,latest,nodes,active){
 await verifyPlan(c,b,latest);
 const rowsByFile=new Map(),allCoordinates=new Set(),stats=K.newStats(),scopes={active:K.newStats(),reserve:K.newStats()},languages={},targets=[],keys=new Set(),files=[],seenActive=new Set(),reserves=[],unlinked=[],seenTarget=new Set();
 for(const r of latest.layer.effective){const a=rowsByFile.get(r.file)||[];a.push(r);rowsByFile.set(r.file,a);for(const co of r.coords)allCoordinates.add(co);if(!r.coords.length)reserves.push({id:id(r),file:r.file,start:r.start,end:r.end,markers:r.groups,sourceSha256:c.o.m.files[r.file].sha256})}
 ensure(rowsByFile.size===188&&allCoordinates.size===31103&&[...allCoordinates].every(x=>latest.layer.covered.has(x))&&reserves.length===138&&reserves.reduce((n,r)=>n+r.markers,0)===1305,"No se conserva la cobertura de coordenadas y reservas.");
 const localEntries=c.dictionary.pack.entries;ensure(localEntries&&typeof localEntries==="object","Diccionario Strong local sin entradas.");
 const compare=(code,lemma)=>X.compare(code,lemma,c.dictionary.pack);
 let reader=null,aux=null;
 try{
  reader=await SNTO04.openReader(c.key,guard);aux=await createAux(reader);
  for(let i=0;i<188;i++){
   guard();status("1/2 · Auditando campos y cotejando ediciones originales: "+(i+1)+" de 188. Mantén esta pestaña abierta.");
   const rows=rowsByFile.get(i)||[],f=await loadFile(c,b,i,rows,true),fileStats=K.newStats(),ni=unique(nodes.inventory.filter(n=>n.file===i),n=>n.paragraph+":"+n.node),seenNodes=new Set(),seenQ=new Set(),seenU=new Set(),u=unique(f.u.rows,x=>x.paragraph),blocks=new Map(rows.map(r=>[id(r),[]]));
   let pending=0,activeFields=0;
   for(const p of f.parsed){
    guard();if(!marked(p)){
     for(const n of p.nodes.filter(n=>["original-script-candidate","linguistic-field-unresolved"].includes(n.role)&&n.text.trim())){
      const k=p.ordinal+":"+n.ordinal,old=ni.get(k);ensure(old&&!seenNodes.has(k)&&await N.sha(P,n)===old.nodeSha256&&SNBDA_COR032.classify(n)===old.classification,"Nodo sin vinculación no conciliado.");seenNodes.add(k);unlinked.push({file:i,paragraph:p.ordinal,node:n.ordinal,nodeSha256:old.nodeSha256,classification:old.classification,linked:false});
     }
     continue;
    }
    const source=f.view(p),r=source.block,originalAssigned=source.items.flatMap(g=>g.fields.map(x=>x.node)),reserved=new Set(source.reserves.map(n=>n.ordinal));
    ensure(new Set(originalAssigned).size===originalAssigned.length&&reserved.size===source.reserves.length&&originalAssigned.every(n=>!reserved.has(n))&&!seenQ.has(p.ordinal),"Nodos o marcadores documentales duplicados.");
    seenQ.add(p.ordinal);const old=K.priorFields(u.get(p.ordinal),source.q,source.items,H);if(old.size)seenU.add(p.ordinal);
    const v=await ACT.apply(P,r,p,source,active),scope=r.coords.length?"active":"reserve",applied=active.byParagraph.get(i+":"+p.ordinal)||[];
    ensure(v.items.length===source.items.length&&v.items.every((g,j)=>same(g.fields,source.items[j].fields)&&g.complete===source.items[j].complete),"La capa anterior altera el documento.");
    for(const e of applied){const k=G3.loc(i,p.ordinal,e.markerNode,e.kind);ensure(!seenActive.has(k),"Complemento activo repetido.");seenActive.add(k);activeFields++}
    const assessments=v.items.map(g=>K.assess(g,localEntries)),wanted=new Set(v.items.filter((g,j)=>assessments[j].unresolved.length&&r.coords.length===1).map(g=>g.markerNode));
    const witnesses=wanted.size?await aux.evaluate(v,r.coords,wanted):new Map();
    const gs=blocks.get(id(r));
    for(const [j,g] of v.items.entries()){
     const a=assessments[j],ls=languages[g.language]||(languages[g.language]=K.newStats());
     for(const s of [stats,fileStats,scopes[scope],ls])K.add(s,g,a);
     gs.push([p.ordinal,g.markerNode]);
     if(!a.unresolved.length)continue;
     const d=G3.describe(g,key),state=G3.state(g),stateSha256=await N.sha(P,state);
     for(const kind of a.unresolved){
      ensure(a.slots[kind]==="missing","El inventario contiene un campo inválido no previsto.");
      const k=G3.loc(i,p.ordinal,g.markerNode,kind),anchor=G3.anchor(d,kind);
      ensure(!seenTarget.has(k)&&!seenActive.has(k)&&!g.fields.some(f=>f.kind===kind)&&!(g.correction?.complements||[]).some(f=>f.kind===kind&&!f.referenceOnly),"Campo residual duplicado o ya cubierto.");
      seenTarget.add(k);if(anchor&&r.coords.length===1)keys.add(anchor);
      targets.push({file:i,paragraph:p.ordinal,markerNode:g.markerNode,marker:g.marker,language:g.language,coordinates:r.coords,block:id(r),sourceSha256:f.sourceSha256,kind,anchor,anchorData:d,stateSha256,source:{fields:state.fields,absence:Boolean(state.absence),previousComplements:state.complements.map(x=>({kind:x.kind,referenceOnly:x.referenceOnly,provenance:x.provenance||null}))},external:witnesses.get(g.markerNode)||[]});pending++;
     }
    }
   }
   K.assertStats(fileStats);
   ensure(seenQ.size===f.qm.size&&seenQ.size===f.am.size&&seenU.size===u.size&&seenNodes.size===ni.size&&fileStats.markers===PLAN.files[i].markers&&fileStats.markers===c.manifest.files[i].counts.markers&&fileStats.markers===c.cor03.manifest.files[i].markers&&f.parsed.length===c.cor03.manifest.files[i].paragraphs&&pending===fileStats.unresolvedSlots,"Inventario del documento no conciliado: "+(i+1));
   for(const r of rows){const z=blocks.get(id(r));ensure(z.length===r.groups&&(!r.cor032||same(z,r.cor032.markerLocations)),"Bloque documental no conservado: "+id(r))}
   files.push({file:i,sourceSha256:f.sourceSha256,priorFragmentSha256:b.unified.files[i].sha256,paragraphs:f.parsed.length,markers:fileStats.markers,active0532:activeFields,pending,stats:fileStats});
   $("progress").value=i+1;$("summary").textContent=summary(stats,targets.length,files.length);await new Promise(ok=>setTimeout(ok,0));
  }
  K.assertStats(stats);for(const group of [scopes,languages]){for(const s of Object.values(group))K.assertStats(s);ensure(Object.values(group).reduce((n,s)=>n+s.markers,0)===stats.markers,"Clasificación de marcadores incompleta.");}
  G3.verifyBaseline(stats,scopes,seenActive.size);
  ensure(targets.length===32272&&unlinked.length===504&&new Set(unlinked.map(n=>[n.file,n.paragraph,n.node].join(":"))).size===504&&files.reduce((n,f)=>n+f.paragraphs,0)===119888&&files.reduce((n,f)=>n+f.active0532,0)===2035,"No se conserva el inventario acumulativo.");
  const index=G3.newIndex(keys);let observed=0;
  for(let i=0;i<188;i++){
   guard();status("2/2 · Buscando testimonios documentales independientes: "+(i+1)+" de 188.");
   const f=await loadFile(c,b,i,rowsByFile.get(i),false);let count=0;
   for(const p of f.parsed){
    if(!marked(p))continue;const v=f.view(p);count+=v.items.length;
    if(v.block.coords.length!==1)continue;
    for(const g of v.items){
     // Only original classified fields feed this index. No active supplement
     // can become evidence for another supplement, and no reserved block is a donor.
     const d=G3.describe(g,key),source={file:i,paragraph:p.ordinal,coordinates:v.block.coords,sourceSha256:f.sourceSha256};
     for(const kind of G3.KINDS){
      if(kind==="surface")continue;
      const a=G3.anchor(d,kind);if(a&&index.has(a))G3.observe(index,a,g,d,kind,source,key,compare);
     }
    }
   }
   ensure(count===files[i].markers,"Recuento de testimonios no conserva los marcadores.");observed+=count;
   $("progress").value=188+i+1;$("summary").textContent="Campos pendientes confirmados: 32.272\nMarcadores reexaminados: "+fmt(observed)+" / 677.840\nAnclas lingüísticas distintas: "+fmt(index.size);await new Promise(ok=>setTimeout(ok,0));
  }
  const reviews=targets.map(t=>{const internal=G3.internal(index,t.anchor,t.coordinates),decision=G3.decide(t,internal,t.external,key,compare);return {...t,internal,decision}});
  const results=G3.countDecisions(reviews);
  const checks={files:files.length===188&&files.every((f,i)=>f.markers===PLAN.files[i].markers),coverage:allCoordinates.size===31103,markers:stats.markers===677840&&observed===677840,previousActivation:seenActive.size===2035&&(await T.read(c.o.m.id+ACT.ACTIVE))?.digest===ACT.ACT_SHA,parentPreserved:(await T.read(c.o.m.id+L.ACTIVE))?.digest===L.ACT_SHA&&(await T.read(b.unifiedId+"|manifest"))?.digest===A.PARENT&&(await T.read(c.cor03.prefix+"|manifest"))?.digest===c.cor03.digest,reserves:reserves.length===138&&reserves.reduce((n,r)=>n+r.markers,0)===1305&&reviews.filter(t=>!t.coordinates.length).length===119&&reviews.filter(t=>!t.coordinates.length).every(t=>t.decision.status==="reserved"),unlinked:unlinked.length===504&&unlinked.every(n=>!n.linked),targets:reviews.length===32272&&results.candidates+results.retained===32272,documentedAbsence:stats.withDocumentedAbsence===129866,noActivation:true};
  ensure(Object.values(checks).every(Boolean),"Controles acumulativos no superados.");
  return {schema:G3.SCHEMA,collection:c.o.m.id,parentActivationSha256:ACT.ACT_SHA,coordinateActivationSha256:L.ACT_SHA,unifiedSha256:A.PARENT,diagnosticSha256:ACT.DIAGNOSTIC_SHA,previousEvidenceSha256:ACT.EVIDENCE_SHA,dictionarySha256:c.dictionary.identity.sha256,counts:{coordinates:allCoordinates.size,missingCoordinates:0,files:188,paragraphs:119888,markers:stats.markers,activeMarkers:scopes.active.markers,reserveBlocks:reserves.length,reserveMarkers:scopes.reserve.markers,unlinkedNodes:unlinked.length,previouslyActivated:seenActive.size,unresolvedMarkers:stats.unresolvedMarkers,unresolvedSlots:stats.unresolvedSlots,retained:results.retained,candidates:results.candidates,activated:0},checks,stats,byScope:scopes,byLanguage:languages,results,auxiliary:{alignmentModes:aux.stats,witnessOccurrences:aux.coverage},files,reserves,unlinked,reviews,readerChanged:false,correctionActivated:false,noCorpusWrites:true,limitations:["Solo se preparan complementos comparativos de campos realmente ausentes. Se requiere una revisión del informe antes de activar.","Las coincidencias de forma, lema y código no certifican por sí solas el análisis contextual. Los sistemas morfológicos distintos se conservan separados.","Los códigos Strong documentados como ausentes, los 504 nodos sin vínculo y las 138 reservas documentales no se modifican.","Se conserva la evidencia de conflictos y los campos sin testimonio. No se usa un complemento previo como donante ni se altera la fuente original.","El cotejo de originales se limita a ocurrencias alineadas en TAHOT, Hebrew OT+, TAGNT y Greek NT WH+; las variantes y divergencias que impiden identificación segura se reservan. No se generan glosas ni se asocia la LXX griega al hebreo."]};
 }finally{aux?.close();reader?.close()}
}
$("cancel").onclick=()=>{stop=true;status("Cancelando cotejo…")};
$("run").onclick=async()=>{
 if(busy)return;busy=true;stop=false;report=null;$("run").disabled=$("download").disabled=true;$("cancel").disabled=false;$("progress").value=0;$("summary").textContent="";const pass=$("pass").value;$("pass").value="";
 try{
  status("Comprobando el respaldo COR-05.3.2 y las ediciones originales…");
  const {c,b,latest,nodes,active}=await context(pass),draft=await review(c,b,latest,nodes,active);guard();
  report={...draft,reportSha256:await N.sha(P,draft)};guard();$("download").disabled=false;status("Cotejo completado. Descarga el informe privado para revisar las propuestas antes de incorporarlas.");
  $("summary").textContent=["Coordenadas conservadas: 31.103 / 31.103","Marcadores examinados: "+fmt(report.counts.markers),"Campos pendientes confirmados: "+fmt(report.counts.unresolvedSlots),"Complementos candidatos: "+fmt(report.counts.candidates),...G3.KINDS.map(k=>({surface:"Forma original",surfaceTranslit:"Transliteración de la forma",lemma:"Lema",lemmaTranslit:"Transliteración del lema",morph:"Morfología",strong:"Strong"}[k])+": "+fmt(report.results.byKind[k].candidate)+" / "+fmt(report.results.byKind[k].pending)),"Campos conservados en revisión: "+fmt(report.counts.retained),"No se activaron correcciones ni se alteraron los documentos."].join("\n");
 }catch(e){report=null;status("No completado: "+e.message)}finally{V.lock();busy=false;$("run").disabled=false;$("cancel").disabled=true;$("pass").value=""}
};
$("download").onclick=()=>{if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="SN_BDA_09_COR_05_3_3_COTEJO_PRIVADO.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
window.addEventListener("pagehide",()=>{stop=true;V.lock()});
})();
