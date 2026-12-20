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
const G4=SNBDA_COR05332,PLAN4=SNBDA_COR05332_PLAN,NEW=SNBDA_COR05331_ACT,G3=SNBDA_COR0533,ACT=SNBDA_COR0532_ACT,G=SNBDA_COR0532,PLAN=SNBDA_COR0532_PLAN,Z=SNBDA_COR052,key=SNBDA_COR014.key;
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
async function createAux(reader,compare){
 const M=SNTO05,L=SNTO06,cache=new Map(),paths=new Map(reader.list().map(x=>[x.path.replace(/\.gz$/,""),x.sha256])),stats={};
 for(const ed of ["TAHOT","HEB_OT_PLUS","GRK_OT_PLUS","TAGNT","GRK_NT_WH_PLUS"]){const x=M.edition(ed);ensure(x&&x.books.some(b=>paths.has(x.dir+"/"+b+".json")),"Recupera la edición "+ed+".")}
 async function book(ed,b){const k=ed+"|"+b;if(cache.has(k)){const x=cache.get(k);cache.delete(k);cache.set(k,x);return x}guard();const x=await M.load(reader,ed,b);cache.set(k,x);while(cache.size>4)cache.delete(cache.keys().next().value);return x}
 async function evaluate(block,groups,wanted){
  const out=new Map(),ref=block.coords.length===1&&/^([1-3]?[A-Z]{2,3})\.([1-9]\d*)\.([1-9]\d*)$/.exec(block.coords[0]),langs=new Set(groups.map(x=>x.language)),lang=langs.size===1?groups[0].language:[...langs].every(x=>["he","arc"].includes(x))?"he":null;
  if(!ref||!["he","arc","grc"].includes(lang))return out;
  const [,b,ch,vs]=ref;
  if(lang!=="grc"){const ed="GRK_OT_PLUS",edition=M.edition(ed),hash=paths.get(edition.dir+"/"+b+".json");if(edition.books.includes(b)&&hash){const bk=await book(ed,b),rows=(bk.chapters.get(ch)||[]).filter(x=>x.verse===vs&&!x.omitted);tally(stats,rows.length===1?"GRK_OT_PLUS:coordinate-only":"GRK_OT_PLUS:coordinate-reserved")}else tally(stats,"GRK_OT_PLUS:missing-book");}
  for(const ed of lang==="grc"?["TAGNT","GRK_NT_WH_PLUS"]:["TAHOT","HEB_OT_PLUS"]){
   const edition=M.edition(ed),hash=paths.get(edition.dir+"/"+b+".json");if(!edition.books.includes(b)||!hash){tally(stats,ed+":missing-book");continue}
   ensure(/^[a-f0-9]{64}$/.test(hash),"Huella de edición original inválida.");const bk=await book(ed,b),rows=(bk.chapters.get(ch)||[]).filter(x=>x.verse===vs);if(rows.length!==1||rows[0].omitted){tally(stats,ed+":reference-reserved");continue}
   const row=rows[0],projection=L.project(row.text,row.tokens,{...edition,book:b,chapter:ch,verse:vs});if(!projection.aligned||projection.conflicts||!projection.tokens.length){tally(stats,ed+":projection-reserved");continue}
   const ts=projection.tokens.map(token=>{const d=L.tokenDetails(token),vr=L.variantRows(token.variants);return {surface:L.surface(token),codes:d.links,morph:d.morph,system:d.system,analyses:d.analyses,variant:vr.rows.length>0||vr.limited,multiAnalysis:d.analyses.length>1}});
   const gs=groups.filter(g=>!g.skip),aligned=G4.align(gs,ts,lang),segGroups=gs.map(g=>({...g,codes:g.effectiveCodes||g.codes})),cacheSeg=new Map();
   for(const [id,m] of aligned){
    if(!wanted.has(id))continue;const token=ts[m.j],w={surface:token.surface,codes:token.codes,morph:token.morph,system:token.system,variant:token.variant||token.multiAnalysis,whole:m.whole,exact:m.exact,offset:m.offset,source:{edition:ed,book:b,chapter:ch,verse:vs,verseId:row.id,tokenIndex:m.j,sha256:hash,alignment:m.mode,order:m.order,whole:m.whole,offset:m.offset}};const a=out.get(id)||[];a.push(w);out.set(id,a);tally(stats,ed+":"+m.mode);
    if(!m.whole){if(!cacheSeg.has(m.j))cacheSeg.set(m.j,MASS.segmentEvidence(segGroups,token,aligned,m.j,compare));const hit=cacheSeg.get(m.j).get(id);if(hit){a.push({...w,segmentVerified:true,variant:false,codes:[hit.code],morph:hit.morph,system:hit.system,source:{...w.source,alignment:"segment-lexeme-partition",partition:hit.partition,code:hit.code}});tally(stats,ed+":segment-lexeme-partition");}}

   }
  }return out
 }
 return {evaluate,stats,close:()=>cache.clear()}
}
const CURRENT=SNBDA_COR05332_ACT, PREV=SNBDA_COR061, LAST=SNBDA_COR062, CONF=SNBDA_COR063, PRIOR=SNBDA_COR064, FINAL=SNBDA_COR065, PARENT066=SNBDA_COR066, PARENT067=SNBDA_COR067, PARENT07=SNBDA_COR07, PARENT08=SNBDA_COR08, PARENT09=SNBDA_COR09, PARENT10=SNBDA_COR10, PARENT11=SNBDA_COR11, PARENT12=SNBDA_COR12, PARENT13=SNBDA_COR13, PARENTR01=SNBDA_COR13_R01, PARENTR02=SNBDA_COR13_R02, PARENTR03=SNBDA_COR13_R03, PARENTR04=SNBDA_COR13_R04, MASS=SNBDA_COR13_R05, REM=SNBDA_COR_SYNC_REMOTE, PORT="SN-BDA-09-COR-13-R05-PORTABLE-1";
const client=(token,revision)=>REM.client(token,(url,opts)=>{guard();return fetch(url,opts)},undefined,revision);
function unwire(x){ensure(x&&/^[a-f0-9]{64}$/.test(x.digest)&&Number.isSafeInteger(x.rawBytes)&&x.rawBytes>0,"Registro cifrado inválido.");const parts=Array.isArray(x.parts)?x.parts:[x.cipher];ensure(parts.length>0&&parts.length<=64&&parts.every(x=>typeof x==="string"),"Fragmentos cifrados inválidos.");return {digest:x.digest,rawBytes:x.rawBytes,blob:new Blob(parts.map(REM.un64))}}
async function wire(rec){const parts=[];for(let i=0;i<rec.blob.size;i+=4*1024*1024)parts.push(REM.b64(new Uint8Array(await rec.blob.slice(i,i+4*1024*1024).arrayBuffer())));return {digest:rec.digest,rawBytes:rec.rawBytes,parts}}
const blank=()=>Object.fromEntries(MASS.KINDS.map(k=>[k,0]));
async function recover(c,b,latest,active,newest,parent,previous,last,confirmed,prior065,final065,prior066,prior067,prior07,prior08,prior09,prior10,prior11,prior12,prior13,priorR01,priorR02,priorR03,priorR04){
 const old=priorR04.cert.reservations,keys=new Map(),rowsByFile=new Map(),pending=[],counts=blank(),dict=MASS.dictIndex(c.dictionary.pack),entries=c.dictionary.pack.entries,compare=(code,lemma)=>X.compare(code,lemma,c.dictionary.pack);
 ensure(old.length===106,"Saldo COR-13 distinto.");
 for(const r of latest.layer.effective){const a=rowsByFile.get(r.file)||[];a.push(r);rowsByFile.set(r.file,a)}
 for(const t of old){const k=MASS.markerLoc(t),a=keys.get(k)||[];a.push(t);keys.set(k,a);counts[t.kind]++}
 ensure(keys.size===66&&same(counts,MASS.BASE),"Inventario de reservas distinto.");
 const targets=new Map(),refs=new Set();for(const jobs of keys.values()){const t=jobs[0],f=targets.get(t.file)||new Map(),a=f.get(t.paragraph)||[];a.push(jobs);f.set(t.paragraph,a);targets.set(t.file,f);if(t.coordinates.length===1)refs.add(t.coordinates[0])}
 const originalReader=await SNTO04.openReader(c.key,guard),aux=await createAux(originalReader,compare),publicSources=await SNBDA_COR13_SOURCES.open(fetch,new Set()),step=await SNBDA_COR13_SOURCES.openTAHOT(fetch,refs,guard,s=>status("Preparando las referencias originales · "+s),null);
 try{
 const result=[],reservations=[],recovered=blank(),directCache=new Map(),lexicalFamilies=new Set(),referenceMatches=[];let progress=0,derived=0,classified=0,reconstructed=0;
 for(const [i,paragraphs] of targets){
  guard();status("Corrección focalizada · documento "+(++progress)+" de "+targets.size+" · "+pending.length+" marcadores revisados.");
  const f=await loadFile(c,b,i,rowsByFile.get(i),false);
  for(const [ordinal,groups] of paragraphs){
   const p=f.parsed[ordinal];ensure(p&&p.ordinal===ordinal,"Párrafo residual ausente.");
   const source=f.view(p),r=source.block,v4=await ACT.apply(P,r,p,source,active),v5=await NEW.apply(P,r,p,v4,newest),v6=await CURRENT.apply(P,r,p,v5,parent),v7=await PREV.apply(P,r,p,v6,previous),v8=await LAST.apply(P,r,p,v7,last),v9=await CONF.apply(P,r,p,v8,confirmed),v10=await PRIOR.apply(P,r,p,v9,prior065),v11=await FINAL.apply(P,r,p,v10,final065),v12=await PARENT066.apply(P,r,p,v11,prior066),v13=await PARENT067.apply(P,r,p,v12,prior067),v14=await PARENT07.apply(P,r,p,v13,prior07),v15=await PARENT08.apply(P,r,p,v14,prior08),v16=await PARENT09.apply(P,r,p,v15,prior09),v17=await PARENT10.apply(P,r,p,v16,prior10),v18=await PARENT11.apply(P,r,p,v17,prior11),v19=await PARENT12.apply(P,r,p,v18,prior12),v20=await PARENT13.apply(P,r,p,v19,prior13),v21=await PARENTR01.apply(P,r,p,v20,priorR01),v22=await PARENTR02.apply(P,r,p,v21,priorR02),v23=await PARENTR03.apply(P,r,p,v22,priorR03),v=await PARENTR04.apply(P,r,p,v23,priorR04);
   ensure(v.items.length===source.items.length&&v.items.every((g,j)=>same(g.fields,source.items[j].fields)),"Campos documentales alterados.");
   // Context consists of the entire documented block, not just the residual form.
   const contextualGroups=[];for(const q of f.parsed.slice(r.start,r.end+1)){if(!marked(q))continue;const view=q.ordinal===p.ordinal?v:f.view(q);for(const item of view.items){const raw=MASS.descriptor(item),eff=MASS.descriptor(item,true);contextualGroups.push({id:q.ordinal+":"+item.markerNode,marker:item.marker,language:item.language,surface:eff.surface||raw.surface,codes:raw.codes,lemma:eff.lemma,effectiveCodes:eff.codes,skip:Boolean(item.correction?.absence?.classification&&!G4.letters(eff.surface,item.language))})}}
   const wanted=new Set(groups.map(j=>p.ordinal+":"+j[0].markerNode)),ref0=r.coords.length===1?r.coords[0]:null;
   if(!ref0){const nearest=[...(rowsByFile.get(i)||[])].filter(x=>x.coords.length===1).sort((x,y)=>Math.abs(x.start-ordinal)-Math.abs(y.start-ordinal));const books=[...new Set(nearest.map(x=>x.coords[0].split(".")[0]))].slice(0,2);const matches=await publicSources.locate(books,contextualGroups);referenceMatches.push({file:i,paragraph:ordinal,matches});}
   const [pub,priv]=ref0?await Promise.all([publicSources.evaluate(...ref0.split("."),contextualGroups,wanted),aux.evaluate(r,contextualGroups,wanted)]):[new Map(),new Map()],steps=ref0?step.evaluate(ref0,contextualGroups,wanted):new Map();
   for(const jobs of groups){
    const t=jobs[0],g=v.items.find(g=>g.markerNode===t.markerNode),pre=v23.items.find(g=>g.markerNode===t.markerNode);
    ensure(g&&pre&&jobs.every(j=>j.block===id(r)&&same(j.coordinates,r.coords)&&j.sourceSha256===f.sourceSha256)&&jobs.every(j=>j.stateSha256===t.stateSha256)&&await MASS.sha(P,G3.state(pre))===t.stateSha256&&same([...K.assess(g,entries).unresolved].sort(),jobs.map(j=>j.kind).sort()),"Reserva COR-13 desplazada.");
    const hash=await MASS.sha(P,G3.state(g)),d=MASS.descriptor(g,true),ref=t.coordinates.length===1?t.coordinates[0]:"",parts=ref.split("."),cacheKey=JSON.stringify([ref,g.language,d.surface]);lexicalFamilies.add(JSON.stringify([g.language,SNBDA_COR13_SOURCES.accentShape(d.surface,g.language),SNBDA_COR13_SOURCES.accentShape(d.lemma,g.language)]));if(!directCache.has(cacheKey))directCache.set(cacheKey,ref?[...await publicSources.direct(...parts,d.surface,g.language),...step.direct(ref,d.surface,g.language)]:[]);const gid=p.ordinal+":"+g.markerNode,ws=[...directCache.get(cacheKey),...MASS.contextualWitnesses(ref,g,pub.get(gid),steps.get(gid),priv.get(gid))];
    let updated=g;const added=[],remaining=[],rank={lemma:0,strong:1,morph:2,lemmaTranslit:3};
    for(const job of [...jobs].sort((a,b)=>rank[a.kind]-rank[b.kind])){
     const decision=MASS.decide(job,updated,MASS.descriptor(updated,true),dict,compare,ws,MASS.neighborForms(v.items,g));
     if(!decision.value){const e={...job,stateSha256:hash,reason:decision.reason};remaining.push(e);reservations.push(e);continue}
     const e=MASS.makeEntry(job,g,decision,hash),trial=MASS.complement(updated,e),before=K.assess(updated,entries),after=K.assess(trial,entries);
     ensure(same(before.unresolved.filter(x=>x!==job.kind),after.unresolved)&&same(trial.fields,g.fields),"La corrección alteraría otro campo.");updated=trial;added.push(e);result.push(e);recovered[job.kind]++;if(e.origin==="derived")derived++;if(e.origin==="classification")classified++;if(e.origin==="reconstructed")reconstructed++;
    }
    pending.push({jobs,g,updated,remaining,added,paragraphItems:v.items});
   }
  }
  $("progress").value=progress;await new Promise(ok=>setTimeout(ok,0));
 }
 ensure(pending.length===66&&result.length+reservations.length===106,"Inventario final incompleto.");
 ensure((publicSources.stats["OSHB:books"]||0)+(publicSources.stats["MorphGNT:books"]||0)+(publicSources.stats["Tischendorf-2.8:books"]||0)>0,"No se pudo consultar ninguna fuente de ocurrencias.");
 const byParagraph=new Map(),replay=new Map();for(const e of result){const k=e.file+":"+e.paragraph,a=byParagraph.get(k)||[];a.push(e);byParagraph.set(k,a)}
 for(const t of pending){const j=t.jobs[0],k=j.file+":"+j.paragraph,a=replay.get(k)||[];a.push(t);replay.set(k,a)}
 let readerMarkersReplayed=0,readerFieldsReplayed=0;for(const group of replay.values()){guard();const j=group[0].jobs[0],[file,start,end]=j.block.split(":").map(Number),r={file,start,end,coords:j.coordinates},p={ordinal:j.paragraph},v=await MASS.apply(P,r,p,{items:group[0].paragraphItems},{byParagraph});for(let i=0;i<group.length;i++){const t=group[i],g=v.items.find(x=>x.markerNode===t.g.markerNode);ensure(same(G3.state(g),G3.state(t.updated))&&same(g.fields,t.g.fields)&&same([...K.assess(g,entries).unresolved].sort(),t.remaining.map(x=>x.kind).sort()),"Lector no conciliado.");readerMarkersReplayed++;readerFieldsReplayed+=t.jobs.length}}
 const pendingMarkers=pending.filter(t=>t.remaining.length).length,residualMarkerInventory=pending.filter(t=>t.remaining.length).map(t=>({file:t.jobs[0].file,paragraph:t.jobs[0].paragraph,markerNode:t.jobs[0].markerNode,coordinates:t.jobs[0].coordinates,language:t.g.language,fields:t.remaining.map(j=>({kind:j.kind,reason:j.reason}))}));
 const stats={documentsReviewed:targets.size,lexicalFamiliesReviewed:lexicalFamilies.size,occurrenceLookups:directCache.size,markersIndividuallyReviewed:66,readerMarkersReplayed,readerFieldsReplayed,fieldsPreserved:true,resolvedBySlot:recovered,remainingBySlot:Object.fromEntries(MASS.KINDS.map(k=>[k,MASS.BASE[k]-recovered[k]])),pendingFields:reservations.length,pendingMarkers,resolvedMarkers:66-pendingMarkers,primaryCoveragePercent:100*(677840-pendingMarkers)/677840,newComplements:result.length-classified,derivedTransliterations:derived,residualMarkerInventory,classifiedWithoutStrong:classified,reconstructedComplements:reconstructed,referenceMatches,editionConsultations:{...aux.stats,...publicSources.stats,...step.stats}};
 return {schema:MASS.SCHEMA,collection:CURRENT.COLLECTION,parentActivationSha256:MASS.PARENT_SHA,dictionarySha256:CURRENT.DICT_SHA,stats,entries:result,reservations};
 }finally{publicSources.close();step.close();aux.close();originalReader.close()}
}
async function readPack(remote,c,latest,parent,commit){const blob=await remote.download((n,m)=>status("Verificando respaldo cifrado "+n+"/"+m),commit),pack=JSON.parse(await blob.text());ensure(pack.schema===PORT&&pack.collection===CURRENT.COLLECTION&&pack.parentActivationSha256===MASS.PARENT_SHA,"Respaldo incompatible.");const record=unwire(pack.record),cert=await T.unseal(c.key,c.o.m.id+MASS.ACTIVE,record);ensure(await MASS.sha(P,cert)===record.digest,"Huella de respaldo distinta.");await MASS.verify(P,c,latest,parent,cert);return {record,cert}}
async function run(mode){
 if(busy)return;const token=$("token").value.trim(),pass=$("pass").value,file=null;if(!token){status("Introduce la credencial privada de GitHub.");return}
 busy=true;stop=false;report=null;$("activate").disabled=$("restore").disabled=true;$("download").disabled=true;$("reader").hidden=true;$("progress").value=0;$("pass").value=$("token").value="";
 try{
  status("Comprobando activaciones anteriores…");const {c,b,latest,active,newest}=await context(pass);await verifyPlan(c,b,latest);const parent=await CURRENT.readActive(c.key,c,T,P,C,latest,newest);ensure(parent,"Activa primero COR-05.3.3.2.");const previous=await PREV.readActive(c.key,c,T,P,latest,parent);ensure(previous,"Activa primero COR-06.1.");const last=await LAST.readActive(c.key,c,T,P,latest,previous);ensure(last,"Activa primero COR-06.2.");const confirmed=await CONF.readActive(c.key,c,T,P,latest,last);ensure(confirmed,"Activa primero COR-06.3.");const prior065=await PRIOR.readActive(c.key,c,T,P,latest,confirmed);ensure(prior065,"Activa primero COR-06.4.");const final065=await FINAL.readActive(c.key,c,T,P,latest,prior065);ensure(final065,"Activa primero COR-06.5.");const prior066=await PARENT066.readActive(c.key,c,T,P,latest,final065);ensure(prior066,"Activa primero COR-06.6.");const prior067=await PARENT067.readActive(c.key,c,T,P,latest,prior066);ensure(prior067,"Activa primero COR-06.7.");const prior07=await PARENT07.readActive(c.key,c,T,P,latest,prior067);ensure(prior07,"Activa primero COR-07.");const prior08=await PARENT08.readActive(c.key,c,T,P,latest,prior07);ensure(prior08,"Activa primero COR-08.");const prior09=await PARENT09.readActive(c.key,c,T,P,latest,prior08);ensure(prior09,"Activa primero COR-09.");const prior10=await PARENT10.readActive(c.key,c,T,P,latest,prior09);ensure(prior10,"Activa primero COR-10.");const prior11=await PARENT11.readActive(c.key,c,T,P,latest,prior10);ensure(prior11,"Activa primero COR-11.");const prior12=await PARENT12.readActive(c.key,c,T,P,latest,prior11);ensure(prior12,"Activa primero COR-12.");const prior13=await PARENT13.readActive(c.key,c,T,P,latest,prior12);ensure(prior13,"Activa primero COR-13.");const priorR01=await PARENTR01.readActive(c.key,c,T,P,latest,prior13);ensure(priorR01,"Activa primero COR-13-R01.");const priorR02=await PARENTR02.readActive(c.key,c,T,P,latest,priorR01);ensure(priorR02,"Activa primero COR-13-R02.");const priorR03=await PARENTR03.readActive(c.key,c,T,P,latest,priorR02);ensure(priorR03,"Activa primero COR-13-R03.");const priorR04=await PARENTR04.readActive(c.key,c,T,P,latest,priorR03);ensure(priorR04&&await MASS.sha(P,priorR04.cert)===MASS.PARENT_SHA,"Activa primero COR-13-R04.");
  const priorRemote=client(token,"cor-13-r04"),pa=await priorRemote.availability();ensure(pa.active,"No existe el respaldo anterior.");const priorPack=JSON.parse(await (await priorRemote.download(()=>{},pa.commit)).text());ensure(priorPack.schema==="SN-BDA-09-COR-13-R04-PORTABLE-1"&&same(await T.unseal(c.key,c.o.m.id+PARENTR04.ACTIVE,unwire(priorPack.record)),priorR04.cert),"Respaldo anterior distinto.");
  const remote=client(token,"cor-13-r05");let a=await remote.availability(),cert=null;
  if(!a.active&&mode==="activate"){
   cert=await recover(c,b,latest,active,newest,parent,previous,last,confirmed,prior065,final065,prior066,prior067,prior07,prior08,prior09,prior10,prior11,prior12,prior13,priorR01,priorR02,priorR03,priorR04);
   await MASS.verify(P,c,latest,priorR04,cert);guard();
   const record=await T.seal(c.key,c.o.m.id+MASS.ACTIVE,cert),pack={schema:PORT,collection:CURRENT.COLLECTION,parentActivationSha256:MASS.PARENT_SHA,parentCommit:pa.commit,record:await wire(record)};
   const published=await remote.publish(new Blob([JSON.stringify(pack)],{type:"application/json"}),(n,m)=>status("Guardando respaldo cifrado "+n+"/"+m),status);a={active:true,commit:published.commit};
  }
  ensure(a.active,"No existe aún un respaldo COR-13-R05.");const saved=await readPack(remote,c,latest,priorR04,a.commit);if(cert)ensure(same(saved.cert,cert),"Respaldo distinto; no se sobrescribe.");
  const binding=c.o.m.id+MASS.ACTIVE,old=await T.read(binding);guard();if(old)ensure(same(await T.unseal(c.key,binding,old),saved.cert),"Activación local distinta.");else await T.add(binding,saved.record,guard);
  ensure((await MASS.readActive(c.key,c,T,P,latest,priorR04))?.cert.entries.length===saved.cert.entries.length,"Activación local no confirmada.");
  report={schema:"SN-BDA-09-COR-13-R05-REPORT-1",activationSha256:saved.record.digest,backupCommit:a.commit,parentCommit:pa.commit,coordinates:31103,previousComplements:24961,newComplements:saved.cert.stats.newComplements,totalComplements:24961+saved.cert.stats.newComplements,previousClassifiedWithoutStrong:9240,...saved.cert.stats};
  $("summary").textContent=JSON.stringify(report,null,2);$("download").disabled=false;$("reader").hidden=false;status((saved.cert.stats.pendingFields?"Corrección directa completada con reservas. ":"Corrección directa completada sin reservas funcionales. ")+fmt(saved.cert.stats.newComplements)+" complementos (incluye "+fmt(saved.cert.stats.reconstructedComplements)+" reconstrucciones contrastadas) y "+fmt(saved.cert.stats.classifiedWithoutStrong)+" segmentos clasificados sin Strong independiente, guardados y activados. Pendientes: "+fmt(saved.cert.stats.pendingFields)+".");
 }catch(e){status("No completado: "+e.message)}finally{V.lock();busy=false;$("activate").disabled=$("restore").disabled=false}
}
$("activate").onclick=()=>run("activate");$("restore").onclick=()=>run("restore");$("cancel").onclick=()=>{stop=true;status("Cancelando…")};
$("download").onclick=()=>{if(!report)return;const u=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=u;a.download="SN_BDA_09_COR_13_R05_INFORME_ACTIVACION.json";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
window.addEventListener("pagehide",()=>{stop=true;V.lock()});
})();
