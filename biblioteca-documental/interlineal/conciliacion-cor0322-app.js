"use strict";
(function(){
const $=id=>document.getElementById(id),V=SNPBibleVault("documentos-locales-v1"),B=SNPBibleVault("biblioteca-local"),S=SNBDASession,P=SNBDA09Custody,M=SNBDA09Catalog,C=SNBDA09IndexCache,E=SNBDA09Profile,decoder=new TextDecoder("utf-8",{fatal:true});
function classifyBlock(block,left,right,ref,M){
 const key=M.norm(block.text),label=block.label||null;
 const normBook=s=>String(s??"").normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^\p{L}\p{N}]/gu,"");
 const alias="Gn Ex Lv Nm Dt Jos Jue Rt 1S 2S 1R 2R 1Cr 2Cr Esd Neh Est Job Sal Pr Ec Cnt Is Jer Lm Ez Dn Os Jl Am Abd Jon Mi Nah Hab Sof Hag Zac Mal Mt Mr Lc Jn Hch Ro 1Co 2Co Gá Ef Fil Col 1Ts 2Ts 1Ti 2Ti Tit Flm He Stg 1P 2P 1Jn 2Jn 3Jn Jud Ap".split(" ");
 const books=new Map(),addAlias=(s,c)=>{const k=normBook(s);if(!k)return;if(books.has(k)&&books.get(k)!==c)books.set(k,null);else if(!books.has(k))books.set(k,c)};
 ref.books.forEach((b,i)=>{for(const v of [b.code,b.name,alias[i]])if(v)addAlias(v,b.code)});
 const supplemental={"Éx":"EXO","1 Sm":"1SA","2 Sm":"2SA","1 Re":"1KI","2 Re":"2KI","Jr":"JER","Gl":"GAL","Flp":"PHP","1 Tes":"1TH","2 Tes":"2TH"};
 for(const [s,c] of Object.entries(supplemental))addAlias(s,c);
 const explicitBook=label?.bookRaw?books.get(normBook(label.bookRaw)):null;
 const compatible=c=>{const [b,ch,v]=c.split(".");return (!label?.bookRaw||explicitBook===b)&&(!label?.chapterRaw||Number(label.chapterRaw)===Number(ch))&&(!label?.verseRaw||label.verseRaw===v)};
 const exact=[...new Set((ref.texts.get(key)||[]).flatMap(x=>x.labels.map(v=>x.chapter+"."+v)))];
 const matching=exact.filter(compatible);
 const anchors=[...(left?.coords||[]),...(right?.coords||[])];
 const chapterOf=c=>c.split(".").slice(0,2).join(".");
 const context=left?.coords.length===1&&right?.coords.length===1&&chapterOf(left.coords[0])===chapterOf(right.coords[0])?chapterOf(left.coords[0]):null;
 const local=matching.filter(c=>context&&chapterOf(c)===context);
 const bounded=local.filter(c=>{const v=Number(c.split(".")[2]),a=Number(left.coords[0].split(".")[2]),z=Number(right.coords[0].split(".")[2]);return Number.isInteger(v)&&v>=a&&v<=z});
 const suggestions=[];
 if(label?.verseRaw&&(explicitBook&&label.chapterRaw||context)){
  const chap=explicitBook&&label.chapterRaw?explicitBook+"."+Number(label.chapterRaw):context;
  const coord=chap+"."+label.verseRaw;
  if(compatible(coord)&&ref.coords.has(coord)){
   const scores=(ref.byCoordinate.get(coord)||[]).map(v=>M.similarity(key,v.key));
   suggestions.push({coordinate:coord,similarity:scores.length?Math.round(Math.max(...scores)*1000)/1000:null});
  }
 }
 const status=key.length>=8&&matching.length===1&&label?.bookRaw&&label?.chapterRaw&&label?.verseRaw?"exact-explicit-label-candidate":key.length>=8&&bounded.length===1?"exact-context-candidate":matching.length===1?"exact-single-review":matching.length>1?"exact-multiple-review":exact.length?"exact-label-conflict":suggestions.length?"label-context-review":"no-candidate";
 const candidate=status==="exact-explicit-label-candidate"?matching[0]:status==="exact-context-candidate"?bounded[0]:null;
 return {status,candidate,exactCoordinates:exact,compatibleCoordinates:matching,contextCoordinates:bounded,anchors,suggestions,label,normalizedLength:key.length};
}
let busy=false,stop=false,report=null;
function guard(){if(stop||!V.isUnlocked())throw Error("Operación cancelada o sesión cerrada.");}
const status=s=>{$("status").textContent=s};
function unpackReference(data){
 const bytes=data instanceof Uint8Array?data:data instanceof ArrayBuffer?new Uint8Array(data):ArrayBuffer.isView(data)?new Uint8Array(data.buffer,data.byteOffset,data.byteLength):null;
 if(!bytes||bytes.length<5)throw Error("Paquete LBLA incompleto.");
 const n=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength).getUint32(0);
 if(n<1||n>=bytes.length-4)throw Error("Cabecera LBLA inválida.");
 const header=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes.subarray(4,4+n)));
 if(header?.code!=="LBLA")throw Error("El paquete no corresponde a LBLA.");
 return {code:header.code,raw:bytes.subarray(4+n)};
}
async function reference(pass){try{if(!B.isUnlocked()&&!await S.resume(B,"biblioteca-local")){if(!pass)throw Error("Se necesita acceso a LBLA 89.");await B.unlock(pass,"unlock")}guard();const entry=(await B.inspect()).entries.find(x=>x.id==="LBLA");if(!entry)throw Error("LBLA no disponible.");const data=await B.get("LBLA",entry.bytes),pack=unpackReference(data);if(pack.code!=="LBLA"||await P.sha(pack.raw)!=="19847fdb64e0c2b2b659802e910a6ba3c8b9c017115d2e94ea4369d2b3e2bef6")throw Error("Referencia LBLA 89 distinta.");return M.refIndex(JSON.parse(decoder.decode(pack.raw)))}finally{B.lock()}}
$("cancel").onclick=()=>{stop=true};
$("run").onclick=async()=>{if(busy)return;busy=true;stop=false;report=null;$("run").disabled=$("download").disabled=true;$("progress").value=0;
try{if(!(await V.inspect()).configured)throw Error("Recupera primero la biblioteca documental.");const pass=$("pass").value,bpass=$("bpass").value||pass;$("pass").value=$("bpass").value="";
if(!await S.resume(V,"documentos-locales-v1")){if(!pass)throw Error("Introduce la frase documental existente.");await V.unlock(pass,"unlock")}guard();
const key=V.sessionKey(),blob=await P.read();if(!blob)throw Error("Originales no disponibles.");const o=await P.open(key,blob),binding=o.m.id+"|09.3-index-3",sealed=await C.read(binding);if(!sealed)throw Error("Falta el catálogo histórico 09.3-index-3.");
const rows=await C.unseal(key,binding,sealed),ref=await reference(bpass);guard();
const covered=new Set(rows.flatMap(r=>r.coords)),missing=[...ref.coords].filter(c=>!covered.has(c)),reserves=rows.filter(r=>!r.coords.length);
if(covered.size!==31005||missing.length!==98||reserves.length!==244||reserves.reduce((s,r)=>s+r.groups,0)!==3182||rows.reduce((s,r)=>s+r.groups,0)!==677840||[...covered].some(c=>!ref.coords.has(c)))throw Error("Línea base distinta de COR-03.1: no se cambia el catálogo.");
const sha=async x=>P.sha(new TextEncoder().encode(JSON.stringify(x))),baseSha256=await sha(rows);
const parentBinding=o.m.id+"|COR-03.2.1-coordinate-overlay-v1",parentBlob=await C.read(parentBinding);if(!parentBlob)throw Error("Falta la capa COR-03.2.1.");
const parent=await C.unseal(key,parentBinding,parentBlob),parentSha256=await sha(parent);
const id=r=>[r.file,r.start,r.end].join(":");
const expected=new Map([["EXO.1.1",15],["1SA.1.1",24],["2SA.1.1",20],["1KI.1.1",20],["2KI.1.1",8],["JER.1.1",13],["GAL.1.1",20],["PHP.1.1",20],["1TH.1.1",19],["2TH.1.1",16]]);
const parentById=new Map(parent.entries.map(e=>[id(e),e]));
if(parent.schema!=="SN-BDA-09-COR-03.2.1-COORDINATE-OVERLAY-1"||parent.collection!==o.m.id||parent.baseBinding!==binding||parent.baseSha256!==baseSha256||parent.referenceSha256!=="19847fdb64e0c2b2b659802e910a6ba3c8b9c017115d2e94ea4369d2b3e2bef6"||parentSha256!=="2145c3e5487ef3cc33df7be3e037233e6fdb21aecf6038243ff60a8cfd88fbee"||parent.entries.length!==10||parentById.size!==10||new Set(parent.entries.map(e=>e.coordinate)).size!==10||parent.entries.some(e=>expected.get(e.coordinate)!==e.groups||covered.has(e.coordinate)||e.originalSha256!==o.m.files[e.file]?.sha256||rows.filter(r=>id(r)===id(e)&&r.groups===e.groups&&!r.coords.length).length!==1))throw Error("Capa COR-03.2.1 no coincide con el informe aceptado.");
const effectiveCovered=new Set([...covered,...parent.entries.map(e=>e.coordinate)]),remaining=[...ref.coords].filter(c=>!effectiveCovered.has(c)),remainingSet=new Set(remaining);
const coordinateOrder=[...ref.coords],rank=new Map(coordinateOrder.map((c,i)=>[c,i])),chapter=c=>c.split(".").slice(0,2).join("."),book=c=>c.split(".")[0];
const sources=rows.map(r=>({...r,coords:parentById.has(id(r))?[parentById.get(id(r)).coordinate]:r.coords})).sort((a,b)=>a.file-b.file||a.start-b.start);
const inventory=[],files=[],seen=new Set(),byId=new Map(),parentVerified=new Set(),grouped=[],fragments=[],sequences=[],unmarked=[];let totalMarkers=0;
for(let i=0;i<188;i++){guard();status("Cotejando original "+(i+1)+"/188");const raw=await P.original(key,blob,o,i),parsed=E.capture(decoder.decode(raw),document),source=sources.filter(r=>r.file===i),blocks=M.blocks(parsed),byStart=new Map(blocks.map(b=>[b.start,b]));
let markers=parsed.reduce((s,p)=>s+p.markers.filter(m=>m.role==="ordinal-marker").length,0),catalogued=source.reduce((s,r)=>s+r.groups,0);totalMarkers+=markers;
for(const p of parsed){if(!p.markers.some(m=>m.role==="ordinal-marker")){const ns=p.nodes.filter(n=>["original-script-candidate","linguistic-field-unresolved"].includes(n.role)&&n.text.trim());if(ns.length)unmarked.push({file:i,paragraph:p.ordinal,nodes:ns.map(n=>({ordinal:n.ordinal,role:n.role,lang:n.lang}))})}}
for(let j=0;j<source.length;j++){const r=source[j],prior=parentById.get(id(r));if(r.coords.length&&!prior)continue;const k=id(r);if(seen.has(k))throw Error("Bloque duplicado.");seen.add(k);
const b=byStart.get(r.start),p=parsed.slice(r.start,r.end+1),locations=p.flatMap(x=>x.markers.filter(m=>m.role==="ordinal-marker").map(m=>[x.ordinal,m.ordinal]));
if(!p.length||p[0].ordinal!==r.start||p.at(-1).ordinal!==r.end||locations.length!==r.groups)throw Error("Intervalo de origen incompatible "+k);
const block=b&&b.end===r.end?b:{label:p[0].label,text:p.map(x=>x.nodes.map(M.spanish).join("")).join(" ")};
const result=classifyBlock(block,source[j-1],source[j+1],ref,M);
if(prior){if(result.candidate!==prior.coordinate||JSON.stringify(locations)!==JSON.stringify(prior.markerLocations)||result.status!=="exact-explicit-label-candidate")throw Error("Regresión de COR-03.2.1: "+k);parentVerified.add(k);continue;}
const rec={file:i,originalSha256:o.m.files[i].sha256,start:r.start,end:r.end,groups:r.groups,previousState:r.state,...result,markerLocations:locations,key:M.norm(block.text),paragraphKeys:p.filter(x=>x.markers.some(m=>m.role==="ordinal-marker")).map(x=>({paragraph:x.ordinal,key:M.norm(x.nodes.map(M.spanish).join(""))}))};inventory.push(rec);byId.set(k,rec);
}
files.push({file:i,sha256:o.m.files[i].sha256,markers,catalogued});$("progress").value=i+1;await new Promise(ok=>setTimeout(ok,0));}
const bookNorm=s=>String(s??"").normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^\p{L}\p{N}]/gu,"");
const aliases="Gn Ex Lv Nm Dt Jos Jue Rt 1S 2S 1R 2R 1Cr 2Cr Esd Neh Est Job Sal Pr Ec Cnt Is Jer Lm Ez Dn Os Jl Am Abd Jon Mi Nah Hab Sof Hag Zac Mal Mt Mr Lc Jn Hch Ro 1Co 2Co Gá Ef Fil Col 1Ts 2Ts 1Ti 2Ti Tit Flm He Stg 1P 2P 1Jn 2Jn 3Jn Jud Ap".split(" ");
const bookMap=new Map(),add=(s,c)=>{const k=bookNorm(s);if(!k)return;if(bookMap.has(k)&&bookMap.get(k)!==c)bookMap.set(k,null);else if(!bookMap.has(k))bookMap.set(k,c)};
ref.books.forEach((b,i)=>[b.code,b.name,aliases[i]].forEach(s=>add(s,b.code)));
for(const [s,c] of Object.entries({"Éx":"EXO","1 Sm":"1SA","2 Sm":"2SA","1 Re":"1KI","2 Re":"2KI","Jr":"JER","Gl":"GAL","Flp":"PHP","1 Tes":"1TH","2 Tes":"2TH"}))add(s,c);
function compatible(l,c){const [b,ch,v]=c.split(".");return !l||(!l.bookRaw||bookMap.get(bookNorm(l.bookRaw))===b)&&(!l.chapterRaw||Number(l.chapterRaw)===Number(ch))&&(!l.verseRaw||l.verseRaw===v)}
function keys(c){return [...new Set((ref.byCoordinate.get(c)||[]).filter(x=>x.labels.length===1).map(x=>x.key).filter(Boolean))]}
function exact(r,c){return r.key.length>=8&&keys(c).includes(r.key)&&compatible(r.label,c)}
const candidates=[];
function entry(r,c,rule,evidence){return {file:r.file,start:r.start,end:r.end,groups:r.groups,originalSha256:r.originalSha256,previousCoordinates:[],coordinate:c,label:r.label,markerLocations:r.markerLocations,evidence:rule,context:evidence}}
for(let i=0;i<sources.length;){if(sources[i].coords.length){i++;continue}let j=i;while(j<sources.length&&!sources[j].coords.length)j++;
const run=sources.slice(i,j).map(r=>byId.get(id(r))),left=sources[i-1],right=sources[j],a=left?.coords.length===1?left.coords[0]:null,z=right?.coords.length===1?right.coords[0]:null;
const ai=rank.get(a),zi=rank.get(z),bounded=Number.isInteger(ai)&&Number.isInteger(zi)&&zi>ai&&zi-ai<=80&&book(a)===book(z);
const gap=bounded?coordinateOrder.slice(ai+1,zi):[];
const evidence={left:a,right:z,leftFile:left?.file??null,rightFile:right?.file??null,files:[...new Set(run.map(r=>r.file))],gap,blocks:run.map(r=>({file:r.file,start:r.start,end:r.end,groups:r.groups,label:r.label}))};
const sequenceExact=bounded&&gap.length===run.length&&gap.every(c=>remainingSet.has(c))&&run.every((r,n)=>exact(r,gap[n]))&&run.every((r,n)=>r.label?.verseRaw===gap[n].split(".")[2]);
if(sequenceExact){for(let n=0;n<run.length;n++)candidates.push(entry(run[n],gap[n],"exact-consecutive-sequence",evidence));}
for(const r of run){
const possible=new Set([...r.exactCoordinates,...r.suggestions.map(s=>s.coordinate),...gap]);
if(a&&r.label?.verseRaw){const c=chapter(a)+"."+r.label.verseRaw;if(ref.coords.has(c))possible.add(c)}
if(z&&r.label?.verseRaw){const c=chapter(z)+"."+r.label.verseRaw;if(ref.coords.has(c))possible.add(c)}
for(const c of remaining){if(r.label?.chapterRaw&&r.label?.verseRaw&&compatible(r.label,c))possible.add(c)}
r.reviewCandidates=[...possible].filter(c=>remainingSet.has(c)&&compatible(r.label,c)).map(c=>({coordinate:c,exact:exact(r,c),similarity:Math.round(Math.max(0,...keys(c).map(k=>M.similarity(r.key,k)))*1000)/1000})).sort((a,b)=>b.similarity-a.similarity);
if(!sequenceExact){const hits=r.reviewCandidates.filter(x=>x.exact),globalExact=r.exactCoordinates.filter(c=>compatible(r.label,c));if(hits.length===1&&globalExact.length===1&&globalExact[0]===hits[0].coordinate&&r.label?.verseRaw){
const c=hits[0].coordinate,n=rank.get(c),sameChapterAnchor=(a&&left.file===r.file&&chapter(a)===chapter(c)&&n-ai===1)||(z&&right.file===r.file&&chapter(z)===chapter(c)&&zi-n===1);
if(sameChapterAnchor||bounded&&gap.includes(c)&&r.file===left.file&&r.file===right.file)candidates.push(entry(r,c,"unique-exact-label-and-local-anchor",evidence));
}}
for(const c of r.reviewCandidates.map(x=>x.coordinate)){const idx=rank.get(c);if(!Number.isInteger(idx))continue;let concat="";const cs=[];for(let n=idx;n<Math.min(idx+8,coordinateOrder.length);n++){const v=coordinateOrder[n],ks=keys(v);if(book(v)!==book(c)||ks.length!==1||!remainingSet.has(v))break;concat+=ks[0];cs.push(v);if(cs.length>1&&concat===r.key&&r.key.length>=8)grouped.push({file:r.file,start:r.start,end:r.end,groups:r.groups,coordinates:[...cs],evidence:"exact-concatenation",paragraphs:r.paragraphKeys.map(p=>({paragraph:p.paragraph,exactCoordinates:cs.filter(v=>keys(v).includes(p.key))})),state:"review-before-splitting"});if(concat.length>=r.key.length)break;}}
}
if(bounded)for(let n=0;n<run.length;n++){let concat="";for(let q=n;q<Math.min(n+8,run.length);q++){if(q>n&&(run[q].file!==run[q-1].file||run[q].label?.verseRaw&&run[q].label.verseRaw!==run[n].label?.verseRaw))break;concat+=run[q].key;if(q>n&&concat.length>=8)for(const c of gap){if(remainingSet.has(c)&&run.slice(n,q+1).every(r=>compatible(r.label,c))&&keys(c).includes(concat))fragments.push({coordinate:c,blocks:run.slice(n,q+1).map(r=>({file:r.file,start:r.start,end:r.end,groups:r.groups})),evidence:"exact-fragment-concatenation",state:"review-before-joining"});}}}
sequences.push({...evidence,exactSequence:sequenceExact,remainingCoordinates:gap.filter(c=>remainingSet.has(c))});i=j;}
const byCoordinate=new Map(),byBlock=new Map();for(const c of candidates){const x=byCoordinate.get(c.coordinate)||[];x.push(c);byCoordinate.set(c.coordinate,x);const k=id(c),y=byBlock.get(k)||[];y.push(c);byBlock.set(k,y)}
const entries=candidates.filter(c=>byCoordinate.get(c.coordinate).length===1&&byBlock.get(id(c)).length===1);
const overlay={schema:"SN-BDA-09-COR-03.2.2-COORDINATE-OVERLAY-1",collection:o.m.id,baseBinding:binding,baseSha256,parentSha256,referenceSha256:parent.referenceSha256,entries};
const newCoords=new Set(entries.map(e=>e.coordinate)),newBlocks=new Set(entries.map(id)),markerCount=entries.reduce((s,e)=>s+e.groups,0);
const checks={files:files.length===188,markers:totalMarkers===677840,perFileMarkers:files.every(f=>f.markers===f.catalogued),parentVerified:parentVerified.size===10,parentConserved:parentSha256===await sha(parent),reserveBlocks:inventory.length===234,reserveMarkers:inventory.reduce((s,r)=>s+r.groups,0)===3007,reference:ref.coords.size===31103,baseline:effectiveCovered.size===31015&&remaining.length===88,uniqueNewCoordinates:newCoords.size===entries.length,uniqueNewBlocks:newBlocks.size===entries.length,noOverlap:entries.every(e=>remainingSet.has(e.coordinate)&&!parentById.has(id(e))&&byId.has(id(e))),markerConservation:entries.every(e=>e.groups===e.markerLocations.length)&&markerCount<=3007,unmarkedNodes:unmarked.reduce((s,r)=>s+r.nodes.length,0)===504};
let staged=false,overlaySha256=null;const overlayBinding=o.m.id+"|COR-03.2.2-coordinate-overlay-v1";
if(Object.values(checks).every(Boolean)){guard();overlaySha256=await sha(overlay);const old=await C.read(overlayBinding);if(old){if(await sha(await C.unseal(key,overlayBinding,old))!==overlaySha256)throw Error("Ya existe una capa distinta; no se sobrescribe.");}else{const encrypted=await C.seal(key,overlayBinding,overlay);guard();await C.write(overlayBinding,encrypted,guard);}const stored=await C.read(overlayBinding);if(await sha(await C.unseal(key,overlayBinding,stored))!==overlaySha256)throw Error("Huella de capa guardada incorrecta.");staged=true;}
const cleanInventory=inventory.map(({key,paragraphKeys,...r})=>r);
report={schema:"SN-BDA-09-COR-03.2.2-REPORT-1",collection:o.m.id,baseSha256,parentSha256,overlaySha256,counts:{files:files.length,markers:totalMarkers,reference:ref.coords.size,coveredBefore:effectiveCovered.size,missingBefore:remaining.length,reserveBlocksBefore:inventory.length,reserveMarkersBefore:3007,proposedCoordinates:entries.length,proposedMarkers:markerCount,coveredAfterIfActivated:effectiveCovered.size+entries.length,missingAfterIfActivated:remaining.length-entries.length,reserveBlocksAfterIfActivated:inventory.length-entries.length,reserveMarkersAfterIfActivated:3007-markerCount,groupedReview:grouped.length,fragmentReview:fragments.length,sequences:sequences.length},checks,files,overlay,missingCoordinates:remaining.filter(c=>!newCoords.has(c)),sequences,groupedReview:grouped,fragmentReview:fragments,rejectedConflicts:candidates.filter(c=>!entries.includes(c)),reserveInventory:cleanInventory,stagedLocally:staged,activatedInReader:false,baseUnchanged:true,limitations:["Las asignaciones automáticas requieren coincidencia textual exacta, etiqueta y contexto documental; las similitudes son solo propuestas de revisión.","Los bloques agrupados y fragmentos no se dividen ni fusionan automáticamente.","Los límites entre archivos solo se aceptan en secuencias completas con dos anclas y etiquetas exactas; no se infiere por proximidad sola.","Los campos lingüísticos y las asociaciones previas se conservan sin cambios.","Activación acumulativa pendiente de COR-03.2.5."]};
$("download").disabled=false;status(staged?"Conciliación concluida. Capa cifrada preparada; descarga el informe.":"Controles no superados. Descarga el informe; no se guardó una capa.");$("summary").textContent=JSON.stringify({counts:report.counts,checks,stagedLocally:staged},null,2);
}catch(e){status("No completado: "+e.message)}finally{V.lock();B.lock();$("pass").value=$("bpass").value="";busy=false;$("run").disabled=false}};
$("download").onclick=()=>{if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="SN_BDA_09_COR_03_2_2_INFORME_CONCILIACION.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
})();