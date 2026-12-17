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






const A=SNBDA_COR0522,N=SNBDA_COR0523,J=SNBDA_COR0523_ACT,F=SNBDA_COR0524,B=SNBDA_COR016,D=SNBDA_COR02,H=SNBDA_COR03,Z=SNBDA_COR042;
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
async function loadFile(c,b,i){
 guard();const mf=c.manifest.files[i],af=c.audit.files[i],raw=await P.original(c.key,c.blob,c.o,i);
 N.ensure(await P.sha(raw)===mf.originalSha256&&b.unified.files[i].sourceSha256===mf.originalSha256,"Fuente original distinta.");
 const ur=await T.read(b.unifiedId+"|"+i);N.ensure(ur?.digest===b.unified.files[i].sha256,"Fragmento unificado ausente o distinto.");await T.unseal(c.key,b.unifiedId+"|"+i,ur);
 const rr=await T.read(c.prefix+"|"+i),ar=await T.read(c.outPrefix+"|"+i);
 N.ensure(rr?.digest===mf.candidateSha256&&ar?.digest===af.cotejoSha256,"Candidato o cotejo anterior distinto.");
 const data=await T.unseal(c.key,c.prefix+"|"+i,rr),audit=await T.unseal(c.key,c.outPrefix+"|"+i,ar);
 const parsed=E.capture(dec.decode(raw),document),q=new Map(data.paragraphs.map(x=>[x.paragraph,x])),a=new Map(audit.results.map(x=>[x.paragraph,x]));
 return {i,parsed,blocks:new Map(M.blocks(parsed).map(x=>[x.start,x])),q,a,bb:await B.fragment(c.key,c,i,T),dd:await D.fragment(c.key,c,i,T),hh:await H.fragment(c.key,c,i,T)}
}
function spanishBlock(f,r){
 const b=f.blocks.get(r.start);return N.plain(b?.end===r.end?b.text:f.parsed.slice(r.start,r.end+1).map(p=>p.nodes.map(M.spanish).join("")).join(" "));
}
function summaryParagraph(p){
 return {paragraph:p.ordinal,kind:p.kind,label:p.label,style:p.style,spanish:N.plain(p.nodes.map(M.spanish).join("")),markerNumbers:p.markers.filter(m=>m.role==="ordinal-marker").map(m=>{const n=p.nodes[m.ordinal];return n.sub?.length===1&&/^\d+$/.test(n.sub[0].trim())?Number(n.sub[0]):null}),rawForms:p.nodes.filter(n=>n.role==="original-script-candidate").map(n=>N.plain(n.text))};
}
function adjacent(same,f,p,refs){
 const j=same.findIndex(r=>N.id(r)===N.id(p));N.ensure(j>=0,"Bloque fuera del inventario.");
 const rec=r=>r?{id:N.id(r),coordinates:r.coords,start:r.start,end:r.end,groups:r.groups,state:r.state,label:f.parsed[r.start]?.label||null,spanish:spanishBlock(f,r),reference:r.coords.flatMap(x=>refs.map.get(x)||[])}:null;
 return {previous:rec(same[j-1]),next:rec(same[j+1]),leftCatalogued:rec(same.slice(0,j).reverse().find(r=>r.coords.length)),rightCatalogued:rec(same.slice(j+1).find(r=>r.coords.length)),beforeParagraphs:f.parsed.slice(Math.max(0,p.start-2),p.start).map(summaryParagraph),afterParagraphs:f.parsed.slice(p.end+1,p.end+3).map(summaryParagraph)};
}
async function extract(c,p,f,same,refs){
 guard();const {parsed,q,a,bb,dd,hh}=f,ps=parsed.slice(p.start,p.end+1),compare=(code,lemma)=>X.compare(code,lemma,c.dictionary.pack),items=[];
 const rawLoc=ps.flatMap(x=>x.markers.filter(z=>z.role==="ordinal-marker").map(z=>[x.ordinal,z.ordinal]));
 for(const x of ps){if(!x.markers.some(z=>z.role==="ordinal-marker"))continue;
  N.ensure(q.has(x.ordinal)&&a.has(x.ordinal)&&q.get(x.ordinal).coordinates.length===0,"El párrafo no está en reserva original: "+N.id(p));
  const v=H.apply(x,D.apply(x,B.apply(x,W.hydrate(x,q.get(x.ordinal),a.get(x.ordinal)),bb.get(x.ordinal),compare),dd.get(x.ordinal),compare),hh.get(x.ordinal),compare);
  for(const g of v.items){const t=Z.target(g);items.push({paragraph:x.ordinal,number:g.marker,...t,morph:g.fields.filter(y=>y.kind==="morph"||y.kind==="morphAdditional").map(y=>N.plain(y.text)),complete:g.complete});}
 }
 const locations=items.map(g=>[g.paragraph,g.markerNode]),numbers=items.map(g=>g.number);
 N.ensure(items.length===p.groups&&A.equal(locations,rawLoc)&&await N.sha(P,{locations,numbers})===p.markerSha256,"Marcadores distintos: "+N.id(p));
 const spanish=spanishBlock(f,p),key=M.norm(spanish);
 N.ensure(await P.sha(enc.encode(key))===p.keySha256,"Texto documental distinto: "+N.id(p));
 const source={spanish,label:parsed[p.start]?.label||null,rawForms:ps.flatMap(x=>x.nodes.filter(n=>n.role==="original-script-candidate").map(n=>N.plain(n.text))),markers:items,paragraphs:ps.map(x=>({...summaryParagraph(x),nodes:x.nodes.map(n=>({ordinal:n.ordinal,role:n.role,tag:n.tag,lang:n.lang,text:n.text,style:n.style,sub:n.sub,sup:n.sup}))}))};
 return {file:p.file,start:p.start,end:p.end,sourceSha256:p.sourceSha256,historicalCoordinate:p.historicalCoordinate,markerDiagnostics:F.markerDiagnostics(numbers),source,context:adjacent(same,f,p,refs)};
}
function nearby(refs,coordinate,edition){
 const [book,ch,vs]=coordinate.split("."),rank=refs.rank.get(coordinate),set=new Set([coordinate]);
 for(const k of refs.order.slice(Math.max(0,rank-3),rank+4))if(k.startsWith(book+"."))set.add(k);
 if(/^\d+$/.test(vs))for(let n=Math.max(1,+vs-3);n<=+vs+3;n++)set.add(book+"."+ch+"."+n);
 // Psalm numbering may differ between editions; these are comparative candidates, not equivalences.
 if(edition==="GRK_OT_PLUS"&&book==="PSA"&&/^\d+$/.test(vs))for(const chapter of [+ch-1,+ch+1])if(chapter>0)for(let n=Math.max(1,+vs-2);n<=+vs+2;n++)set.add(book+"."+chapter+"."+n);
 return [...set];
}
async function witnesses(reader,p,refs,bookCache,paths){
 const book=p.coordinate.split(".")[0],nt=SNTO05.edition("TAGNT").books.includes(book),eds=nt?["TAGNT","GRK_NT_WH_PLUS"]:["TAHOT","HEB_OT_PLUS","GRK_OT_PLUS"],out=[];
 for(const ed of eds){
  guard();const e=SNTO05.edition(ed),sameLanguage=ed!=="GRK_OT_PLUS",hash=paths.get(e.dir+"/"+book+".json"),prior=p.witnesses.find(w=>w.edition===ed);
  N.ensure(hash&&(!prior?.sha256||prior.sha256===hash),"Testimonio distinto del inventario: "+ed+" "+book);
  const cacheId=ed+"|"+book;let b=bookCache.get(cacheId);if(!b){b=await SNTO05.load(reader,ed,book);bookCache.set(cacheId,b)}
  const candidates=[...new Set([...nearby(refs,p.coordinate,ed),...p.alternates.filter(x=>x.edition===ed).map(x=>x.coordinate)])];
  for(const coordinate of candidates){
   const direct=coordinate===p.coordinate,[bc,ch,vs]=coordinate.split("."),rr=(b.chapters.get(ch)||[]).filter(x=>x.verse===vs);
   if(bc!==book)continue;
   if(rr.length!==1||rr[0].omitted){out.push({edition:ed,coordinate,direct,sameLanguage,sha256:hash,state:rr.length!==1?(rr.length?"multiple-records":"coordinate-not-found"):"explicit-omission"});continue;}
   const row=rr[0],tokens=row.tokens.map(t=>{const x=SNTO06.tokenDetails(t),v=SNTO06.variantRows(t.variants);return {surface:x.surface,codes:x.links,morph:x.morph,variants:v.rows,limitedVariants:!!v.limited}});
   let projected=[],projectionState="not-compared";
   if(sameLanguage){try{const pr=SNTO06.project(row.text,row.tokens,{...e,book,chapter:ch,verse:vs});if(pr.aligned&&!pr.conflicts&&pr.tokens?.length){projected=pr.tokens.map(t=>SNTO06.surface(t));projectionState="projected"}else projectionState="projection-reserved";}catch{projectionState="projection-reserved"}}
   out.push({edition:ed,coordinate,direct,sameLanguage,sha256:hash,state:sameLanguage?"compare":"different-language-textual-witness",verseId:row.id,text:row.text,tokens,projected,projectionState});
  }
 }
 return out;
}
function compareBlock(block,coordinate,segments,ws,refs){
 const key=M.norm(block.source.spanish),joined=M.norm(segments.map(x=>x.text).join(" ")),score=Math.max(M.similarity(key,joined),...segments.map(x=>M.similarity(key,M.norm(x.text))));
 const [book,ch,v]=coordinate.split("."),label=block.source.label,at=refs.rank.get(coordinate),left=block.context.leftCatalogued?.coordinates||[],right=block.context.rightCatalogued?.coordinates||[];
 const l=left.length===1?refs.rank.get(left[0]):null,r=right.length===1?refs.rank.get(right[0]):null,bounded=Number.isInteger(l)&&Number.isInteger(r)&&l<at&&at<r&&r-l<=25;
 const labelVerse=label?.verseRaw===v&&(!label.chapterRaw||Number(label.chapterRaw)===Number(ch));
 const language=ws.filter(w=>w.sameLanguage&&w.tokens?.length),results=language.map(w=>({edition:w.edition,coordinate:w.coordinate,direct:w.direct,...F.variants(block.source,w)}));
 return {id:N.id(block),score:Math.round(score*1000)/1000,exactSpanish:!!key&&(key===joined||segments.some(x=>key===M.norm(x.text))),explicitVerse:!!labelVerse,betweenAnchors:bounded,witnesses:results};
}
function pairSummary(a,b){
 const signature=x=>x.source.markers.map(({paragraph,markerNode,...m})=>m),structure=x=>x.source.paragraphs.map(({paragraph,...p})=>p);
 return {ids:[N.id(a),N.id(b)],sameNormalizedSpanish:M.norm(a.source.spanish)===M.norm(b.source.spanish),sameMarkerNumbers:A.equal(a.source.markers.map(m=>m.number),b.source.markers.map(m=>m.number)),sameMarkerContent:A.equal(signature(a),signature(b)),sameOriginalForms:A.equal(a.source.rawForms,b.source.rawForms),sameParagraphStructure:A.equal(structure(a),structure(b))};
}
function show(r){
 report=r;$("download").disabled=false;$("scanProgress").value=170;$("reviewProgress").value=31;
 const c=r.counts;$("summary").textContent=c.coordinates+" coordenadas examinadas · "+c.reserveBlocks+" bloques · "+c.reserveMarkers+" marcadores conservados. "+c.additionalCandidateAssociations+" asociaciones complementarias para revisar. Ninguna activación nueva.";
 const ul=$("results");ul.replaceChildren();for(const x of r.passages){const li=document.createElement("li");li.textContent=x.coordinate+" · "+x.historicalCandidates.length+" candidatos del inventario"+(x.additionalCandidates.length?" + "+x.additionalCandidates.length+" nuevos indicios":"");ul.append(li)}
}
async function run(){
 if(busy)return;busy=true;stop=false;report=null;$("run").disabled=$("download").disabled=true;$("scanProgress").value=$("reviewProgress").value=0;$("summary").textContent="";$("results").replaceChildren();let reader=null;
 try{
  const pass=$("pass").value,bpass=$("bpass").value||pass;$("pass").value=$("bpass").value="";
  status("Verificando la línea base acumulada…");
  const {c,b}=await context(pass),parent=await T.read(c.o.m.id+J.ACTIVE),active=await J.readActive(c.key,c,T,P,C);
  const base=await F.verifyParent(P,c,active,parent?.digest),binding=c.o.m.id+F.STAGE,existing=await T.read(binding);
  if(existing){const r=await T.unseal(c.key,binding,existing);await F.validate(P,c,active,r,parent.digest);show(r);status("Cotejo privado de las 31 coordenadas ya autenticado. Descarga el informe.");return;}
  const {raw}=await reference(bpass),refs=referenceMap(raw);F.checkReference(refs,base.covered);
  const blocks=[],passages=[],fileRows=new Map(),blockMap=new Map(),paths=new Map(),bookCache=new Map();
  for(const x of active.layer.effective){const a=fileRows.get(x.file)||[];a.push(x);fileRows.set(x.file,a)}for(const a of fileRows.values())a.sort((x,y)=>x.start-y.start);
  let file=null;
  for(const [i,p] of F.PLAN.reserves.entries()){
   guard();status("Revisando bloque documental "+(i+1)+"/170");
   if(!file||file.i!==p.file)file=await loadFile(c,b,p.file);
   const x=await extract(c,p,file,fileRows.get(p.file),refs);blocks.push(x);blockMap.set(N.id(x),x);$("scanProgress").value=i+1;
   if(i%5===0)await new Promise(ok=>setTimeout(ok,0));
  }
  file=null;reader=await SNTO04.openReader(c.key,guard);for(const x of reader.list())paths.set(x.path.replace(/\.gz$/,""),x.sha256);
  let lastBook=null;
  for(const [i,p] of F.PLAN.residual.entries()){
   guard();status("Cotejando la coordenada "+(i+1)+"/31 · "+p.coordinate);
   const book=p.coordinate.split(".")[0];if(lastBook!==book){bookCache.clear();lastBook=book}
   const segments=refs.map.get(p.coordinate)||[],ws=await witnesses(reader,p,refs,bookCache,paths),historicalIds=p.candidates.map(x=>x.id),historical=new Set(historicalIds),additionalCandidates=[],indications=new Map();
   // Each reserve block is compared to the target. Additional hits are review leads only.
   for(const x of blocks){
    const z=compareBlock(x,p.coordinate,segments,ws,refs),direct=z.witnesses.some(w=>w.direct&&w.exactLetterStream),near=z.witnesses.some(w=>!w.direct&&w.exactLetterStream);
    indications.set(z.id,z);
    if(!historical.has(z.id)&&(z.exactSpanish||z.score>=.80||z.explicitVerse&&z.betweenAnchors||direct||near&&z.betweenAnchors))additionalCandidates.push({id:z.id,score:z.score,exactSpanish:z.exactSpanish,explicitVerse:z.explicitVerse,betweenAnchors:z.betweenAnchors,directStream:direct,nearStream:near});
   }
   const comparisons=[...historicalIds,...additionalCandidates.map(x=>x.id)].map(id=>indications.get(id));
   const pairs=historicalIds.length===2?[pairSummary(blockMap.get(historicalIds[0]),blockMap.get(historicalIds[1]))]:[];
   passages.push({coordinate:p.coordinate,category:p.category,reference:segments,neighborReference:nearby(refs,p.coordinate,"TAHOT").filter(k=>k!==p.coordinate&&refs.map.has(k)).map(k=>({coordinate:k,segments:refs.map.get(k)})),historicalCandidates:p.candidates,additionalCandidates,pairs,witnesses:ws,comparisons});
   $("reviewProgress").value=i+1;await new Promise(ok=>setTimeout(ok,0));
  }
  const r={schema:F.SCHEMA,collection:c.o.m.id,parentActivationSha256:parent.digest,planSha256:F.PLAN_SHA,counts:F.dimensions(blocks,passages),blocks,passages,activatedInReader:false,limitations:["Las coincidencias, duplicados aparentes y propuestas de segmentos son solo indicios de revisión; no asignan coordenadas.","Los números de marcadores ausentes no se inventan ni se rellenan con otra edición.","Las variantes y numeraciones alternativas son evidencia de cotejo, no sustituciones del documento original.","No se ha modificado ni activado ninguna corrección anterior."]};
  await F.validate(P,c,active,r,parent.digest);guard();const record=await T.seal(c.key,binding,r);await T.add(binding,record,guard);
  const saved=await T.read(binding);N.ensure(saved?.digest===record.digest,"El cotejo no persistió.");const verified=await T.unseal(c.key,binding,saved);await F.validate(P,c,active,verified,parent.digest);
  show(verified);status("Cotejo integral guardado y verificado localmente. Descarga el informe privado para resolver las 31 coordenadas; aún no se activaron nuevos casos.");
 }catch(e){status("No completado: "+e.message)}finally{reader?.close();V.lock();busy=false;$("run").disabled=false;}
}
$("run").onclick=run;$("cancel").onclick=()=>{stop=true;report=null;$("download").disabled=true;status("Operación cancelada.")};
$("download").onclick=()=>{
 if(!report||busy)return;
 if(!window.confirm("El informe contiene texto descifrado de tus documentos privados. Compártelo solo si tienes autorización."))return;
 const u=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=u;a.download="SN_BDA_09_COR_05_2_4_COTEJO_PRIVADO.json";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);
};
window.addEventListener("pagehide",()=>{stop=true;report=null;V.lock()});
})();
