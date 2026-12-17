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






const A=SNBDA_COR0522,N=SNBDA_COR0523,K=SNBDA_COR0521,B=SNBDA_COR016,D=SNBDA_COR02,H=SNBDA_COR03,Z=SNBDA_COR042;
const BIBLE=SNPBibleVault("biblioteca-local"),enc=new TextEncoder(),dec=new TextDecoder("utf-8",{fatal:true});
let busy=false,stop=false,report=null;
const status=s=>$("status").textContent=s,guard=()=>{if(stop||!V.isUnlocked())throw Error("Operación cancelada o sesión cerrada.")};
function unpackReference(data){
 const bytes=data instanceof Uint8Array?data:data instanceof ArrayBuffer?new Uint8Array(data):ArrayBuffer.isView(data)?new Uint8Array(data.buffer,data.byteOffset,data.byteLength):null;
 if(!bytes||bytes.length<5)throw Error("Paquete LBLA incompleto.");
 const n=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength).getUint32(0);
 if(n<1||n>=bytes.length-4)throw Error("Cabecera LBLA inválida.");
 const header=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes.subarray(4,4+n)));
 if(header?.code!=="LBLA")throw Error("El paquete no corresponde a LBLA.");
 return {code:header.code,raw:bytes.subarray(4+n)};
}

async function reference(pass){try{
 if(!BIBLE.isUnlocked()&&!await S.resume(BIBLE,"biblioteca-local")){if(!pass)throw Error("Se necesita acceso a LBLA 89.");await BIBLE.unlock(pass,"unlock")}
 guard();const entry=(await BIBLE.inspect()).entries.find(x=>x.id==="LBLA");if(!entry)throw Error("LBLA no disponible.");
 const pack=unpackReference(await BIBLE.get("LBLA",entry.bytes));A.ensure(await P.sha(pack.raw)===A.REFERENCE,"Referencia LBLA 89 distinta.");
 const raw=JSON.parse(dec.decode(pack.raw));return {raw,ref:M.refIndex(raw)}
}finally{BIBLE.lock()}}
async function context(pass){if(!(await V.inspect()).configured)throw Error("Recupera primero el interlineal privado.");
 if(!await S.resume(V,"documentos-locales-v1")){if(!pass)throw Error("Introduce la frase documental existente.");await V.unlock(pass,"unlock")}
 const c=await load(0);c.correction=await B.open(c.key,c,T);c.cor02=await D.open(c.key,c,T);c.cor03=await H.open(c.key,c,T);
 return {c,b:await A.baseline(c.key,c,T,P,C)}
}
function referenceMap(raw){
 const map=new Map(),order=[];
 for(const b of raw.books)for(const ch of b.chapters)for(const v of ch.items)if(v.type==="verse"){
  const coords=v.verse_numbers.map(n=>ch.usfm+"."+String(n)),segment={coordinates:coords,text:N.plain(v.lines.join(" "))};
  for(const coordinate of coords){if(!map.has(coordinate)){map.set(coordinate,[]);order.push(coordinate)}map.get(coordinate).push(segment)}
 }
 N.ensure(map.size===31103,"Inventario LBLA distinto.");return {map,order,rank:new Map(order.map((x,i)=>[x,i]))}
}
function spanishBlock(parsed,r){
 const block=M.blocks(parsed).find(b=>b.start===r.start&&b.end===r.end);
 return N.plain(block?block.text:parsed.slice(r.start,r.end+1).map(p=>p.nodes.map(M.spanish).join("")).join(" "));
}
function adjacent(rows,parsed,p,refs){
 const same=rows.filter(r=>r.file===p.file).sort((a,b)=>a.start-b.start),j=same.findIndex(r=>N.id(r)===N.id(p));
 N.ensure(j>=0,"Bloque no localizado.");
 const record=r=>r?{coordinates:r.coords,start:r.start,end:r.end,groups:r.groups,state:r.state,label:parsed[r.start]?.label||null,spanish:spanishBlock(parsed,r),reference:r.coords.flatMap(x=>refs.map.get(x)||[])}:null;
 return {previous:record(same[j-1]),next:record(same[j+1]),leftCatalogued:record(same.slice(0,j).reverse().find(r=>r.coords.length)),rightCatalogued:record(same.slice(j+1).find(r=>r.coords.length))}
}
async function loadFile(c,b,i){
 guard();const mf=c.manifest.files[i],af=c.audit.files[i],raw=await P.original(c.key,c.blob,c.o,i);
 N.ensure(await P.sha(raw)===mf.originalSha256&&b.unified.files[i].sourceSha256===mf.originalSha256,"Fuente original distinta.");
 const ur=await T.read(b.unifiedId+"|"+i);N.ensure(ur?.digest===b.unified.files[i].sha256,"Fragmento unificado ausente o distinto.");await T.unseal(c.key,b.unifiedId+"|"+i,ur);
 const rr=await T.read(c.prefix+"|"+i),ar=await T.read(c.outPrefix+"|"+i);
 N.ensure(rr?.digest===mf.candidateSha256&&ar?.digest===af.cotejoSha256,"Candidato o cotejo anterior distinto.");
 const data=await T.unseal(c.key,c.prefix+"|"+i,rr),audit=await T.unseal(c.key,c.outPrefix+"|"+i,ar);
 const parsed=E.capture(dec.decode(raw),document),q=new Map(data.paragraphs.map(x=>[x.paragraph,x])),a=new Map(audit.results.map(x=>[x.paragraph,x]));
 return {i,parsed,q,a,bb:await B.fragment(c.key,c,i,T),dd:await D.fragment(c.key,c,i,T),hh:await H.fragment(c.key,c,i,T)}
}
async function extract(c,b,p,f,active,refs){
 guard();const {parsed,q,a,bb,dd,hh}=f,ps=parsed.slice(p.start,p.end+1),compare=(code,lemma)=>X.compare(code,lemma,c.dictionary.pack),items=[];
 N.ensure(p.sourceSha256===c.manifest.files[p.file].originalSha256,"Huella del original distinta.");
 const rawLoc=ps.flatMap(x=>x.markers.filter(z=>z.role==="ordinal-marker").map(z=>[x.ordinal,z.ordinal]));
 for(const x of ps){if(!x.markers.some(z=>z.role==="ordinal-marker"))continue;
  N.ensure(q.has(x.ordinal)&&a.has(x.ordinal)&&q.get(x.ordinal).coordinates.length===0,"Párrafo no está en reserva original: "+p.coordinate);
  const v=H.apply(x,D.apply(x,B.apply(x,W.hydrate(x,q.get(x.ordinal),a.get(x.ordinal)),bb.get(x.ordinal),compare),dd.get(x.ordinal),compare),hh.get(x.ordinal),compare);
  for(const g of v.items){const t=Z.target(g);items.push({paragraph:x.ordinal,number:g.marker,...t,morph:g.fields.filter(y=>y.kind==="morph"||y.kind==="morphAdditional").map(y=>N.plain(y.text)),complete:g.complete});}
 }
 const locations=items.map(g=>[g.paragraph,g.markerNode]),numbers=items.map(g=>g.number);
 N.ensure(items.length===p.groups&&A.equal(locations,rawLoc)&&await N.sha(P,{locations,numbers})===p.markerSha256,"Marcadores distintos del inventario: "+p.coordinate);
 const rawForms=ps.flatMap(x=>x.nodes.filter(n=>n.role==="original-script-candidate").map(n=>N.plain(n.text)));
 const source={spanish:spanishBlock(parsed,p),label:parsed[p.start]?.label||null,rawForms,markers:items};
 const segments=refs.map.get(p.coordinate)||[],key=M.norm(source.spanish),single=segments.length===1&&segments[0].coordinates.length===1;
 N.ensure(single===p.single,"Estructura de referencia distinta: "+p.coordinate);
 // The similarity score in COR-05.2.1 is retained as past evidence, never used as automatic approval.
 return {coordinate:p.coordinate,file:p.file,start:p.start,end:p.end,sourceSha256:p.sourceSha256,structuralFlags:N.flags(p),priorEvidence:{score:p.score,completeMarkerSet:p.complete,singleReference:p.single,anchor:p.anchor,sharedMatches:p.shared,left:p.left,right:p.right},source,reference:{segments,exactNormalized:segments.some(s=>M.norm(s.text)===key),single},context:adjacent(active.layer.effective,parsed,p,refs)}
}
function near(refs,coordinate){
 const k=refs.rank.get(coordinate),b=coordinate.split(".")[0];return refs.order.slice(Math.max(0,k-2),k+3).filter(c=>c!==coordinate&&c.startsWith(b+"."))
}
async function witnessRows(reader,p,source,refs,cache,paths){
 const book=p.coordinate.split(".")[0],nt=SNTO05.edition("TAGNT").books.includes(book),eds=nt?["TAGNT","GRK_NT_WH_PLUS"]:["TAHOT","HEB_OT_PLUS","GRK_OT_PLUS"],results=[];
 const forms=[...source.markers].sort((a,b)=>a.number-b.number).map(x=>x.surface);
 for(const ed of eds){
  guard();const e=SNTO05.edition(ed),sameLanguage=ed!=="GRK_OT_PLUS",hash=paths.get(e.dir+"/"+book+".json"),prior=p.witnesses.find(w=>w.edition===ed);
  if(!hash){results.push({edition:ed,coordinate:p.coordinate,direct:true,sameLanguage,state:"missing-book"});continue}
  if(prior?.sha256)N.ensure(prior.sha256===hash,"Libro testigo cambió desde COR-05.2.1: "+ed+" "+book);
  // Bound the cache to one book across all editions to avoid retaining unrelated material.
  const cacheId=ed+"|"+book;let b=cache.get(cacheId);if(!b){b=await SNTO05.load(reader,ed,book);cache.set(cacheId,b)}
  const candidates=[p.coordinate,...(sameLanguage?[...new Set([...p.alternates.filter(x=>x.edition===ed).map(x=>x.coordinate),...near(refs,p.coordinate)])]:[])];
  for(const coordinate of candidates){
   const direct=coordinate===p.coordinate,[bb,ch,vs]=coordinate.split("."),rr=(b.chapters.get(ch)||[]).filter(x=>x.verse===vs);
   if(bb!==book)continue;
   if(rr.length!==1||rr[0].omitted){if(direct)results.push({edition:ed,coordinate,direct,sameLanguage,sha256:hash,state:rr.length!==1?(rr.length?"multiple-records":"coordinate-not-found"):"explicit-omission"});continue;}
   const row=rr[0],tokens=row.tokens.map(t=>{const x=SNTO06.tokenDetails(t);return {surface:x.surface,codes:x.links,morph:x.morph}});
   let projected=[],projectionState="not-compared";
   if(sameLanguage){try{const pr=SNTO06.project(row.text,row.tokens,{...e,book,chapter:ch,verse:vs});
    if(pr.aligned&&!pr.conflicts&&pr.tokens?.length){projected=pr.tokens.map(t=>SNTO06.surface(t));projectionState="projected"}else projectionState="projection-reserved";
   }catch{projectionState="projection-reserved"}}
   const rawStream=sameLanguage?N.stream(forms,tokens.map(x=>x.surface)):null,projectedStream=sameLanguage&&projected.length?N.stream(forms,projected):null;
   const stream=projectedStream?.equal?projectedStream:rawStream;
   const knownAlt=p.alternates.some(x=>x.edition===ed&&x.coordinate===coordinate);
   // Retain every direct witness; retain nearby candidates only when same-language
   // letter sequence agrees or the historical audit already identified it.
   if(direct||knownAlt||stream?.equal)results.push({edition:ed,coordinate,direct,sameLanguage,sha256:hash,state:sameLanguage?"compare":"different-language-textual-witness",verseId:row.id,text:row.text,tokens,projectionState,stream,rawStream,projectedStream,variantTokens:row.tokens.filter(t=>{const v=SNTO06.variantRows(t.variants);return v.rows.length||v.limited}).length});
  }
 }
 return results
}
function show(r){
 report=r;$("download").disabled=false;$("summary").textContent=JSON.stringify(r.counts,null,2);$("progress").value=57;
 const table=$("results");table.replaceChildren();
 for(const x of r.passages){
  const li=document.createElement("li"),strong=document.createElement("strong");strong.textContent=x.coordinate+" ("+x.source.markers.length+" marcadores)";li.append(strong,document.createTextNode(" · "+(x.structuralFlags.length?x.structuralFlags.join(", "):"sin alertas estructurales del inventario")+" · "+(x.witnesses.some(w=>w.sameLanguage&&w.direct&&w.stream?.equal&&w.stream.missingSourceForms===0&&w.stream.missingWitnessForms===0)?"secuencia de letras coincidente":"requiere cotejo lingüístico")));table.append(li)
 }
}
async function run(){
 if(busy)return;busy=true;stop=false;report=null;$("run").disabled=$("download").disabled=true;$("progress").value=0;$("summary").textContent="";$("results").replaceChildren();let reader=null;
 try{
  const pass=$("pass").value,bpass=$("bpass").value||pass;$("pass").value=$("bpass").value="";
  const {c,b}=await context(pass),active=await A.readActive(c.key,c,T,P,C),parent=await T.read(c.o.m.id+A.ACTIVE);
  N.ensure(active&&parent,"Falta la activación COR-05.2.2. Recupera esa copia primero.");
  const plan=N.checkPlan(c,active);N.ensure(await N.sha(P,plan)===N.PLAN_SHA,"Inventario de 57 candidatos modificado.");
  const binding=c.o.m.id+N.STAGE,existing=await T.read(binding);
  if(existing){const r=await T.unseal(c.key,binding,existing);await N.validate(P,c,active,r,parent.digest);show(r);status("Cotejo privado de los 57 candidatos ya guardado y autenticado. Descarga el informe.");return;}
  const {raw}=await reference(bpass),refs=referenceMap(raw),passages=[],pathsCache=new Map(),bookCache=new Map();let file=null,lastBook=null;
  reader=await SNTO04.openReader(c.key,guard);for(const x of reader.list())pathsCache.set(x.path.replace(/\.gz$/,""),x.sha256);
  for(const [i,p] of plan.entries()){
   guard();status("Cotejando "+(i+1)+"/57 · "+p.coordinate);const book=p.coordinate.split(".")[0];if(lastBook!==book){bookCache.clear();lastBook=book}
   if(!file||file.i!==p.file)file=await loadFile(c,b,p.file);
   const row=await extract(c,b,p,file,active,refs);row.witnesses=await witnessRows(reader,p,row.source,refs,bookCache,pathsCache);
   passages.push(row);$("progress").value=i+1;await new Promise(ok=>setTimeout(ok,0));
  }
  const r={schema:N.SCHEMA,collection:c.o.m.id,parentActivationSha256:parent.digest,priorOverlaySha256:A.OVERLAY,planSha256:N.PLAN_SHA,counts:N.dimensions(passages),passages,activatedInReader:false,limitations:["Candidato único no equivale a correspondencia confirmada. La similitud y la secuencia de letras son indicios, no aprobación semántica.","Los testimonios en otra lengua son comparativos, no intercambiables con la numeración hebrea.","Ausencias, agrupaciones, repeticiones y diferencias de versificación se mantienen en reserva hasta resolverlas."]};
  await N.validate(P,c,active,r,parent.digest);guard();
  const rec=await T.seal(c.key,binding,r);await T.add(binding,rec,guard);
  const saved=await T.read(binding);N.ensure(saved?.digest===rec.digest,"Cotejo no persistido.");const back=await T.unseal(c.key,binding,saved);await N.validate(P,c,active,back,parent.digest);
  show(back);status("Cotejo de los 57 candidatos guardado y verificado localmente. Descarga el archivo privado para la evaluación semántica. No se ha activado ningún candidato.")
 }catch(e){status("No completado: "+e.message)}finally{reader?.close();V.lock();busy=false;$("run").disabled=false;}
}
$("run").onclick=run;$("cancel").onclick=()=>{stop=true;report=null;$("download").disabled=true;status("Operación cancelada.")};
$("download").onclick=()=>{
 if(!report||busy)return;
 if(!window.confirm("El cotejo contiene texto descifrado de tus recursos privados. Compártelo únicamente si estás autorizado."))return;
 const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="SN_BDA_09_COR_05_2_3_COTEJO_PRIVADO.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
};
window.addEventListener("pagehide",()=>{stop=true;report=null;V.lock()});
})();
