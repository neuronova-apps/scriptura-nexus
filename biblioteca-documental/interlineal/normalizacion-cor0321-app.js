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
async function reference(pass){try{if(!B.isUnlocked()&&!await S.resume(B,"biblioteca-local")){if(!pass)throw Error("Se necesita acceso a LBLA 89.");await B.unlock(pass,"unlock")}guard();const entry=(await B.inspect()).entries.find(x=>x.id==="LBLA");if(!entry)throw Error("LBLA no disponible.");const data=await B.get("LBLA",entry.bytes),pack=SNBDA.unpack(data);if(pack.code!=="LBLA"||await P.sha(pack.raw)!=="19847fdb64e0c2b2b659802e910a6ba3c8b9c017115d2e94ea4369d2b3e2bef6")throw Error("Referencia LBLA 89 distinta.");return M.refIndex(JSON.parse(decoder.decode(pack.raw)))}finally{B.lock()}}
$("cancel").onclick=()=>{stop=true};
$("run").onclick=async()=>{if(busy)return;busy=true;stop=false;report=null;$("run").disabled=$("download").disabled=true;$("progress").value=0;
try{if(!(await V.inspect()).configured)throw Error("Recupera primero la biblioteca documental.");const pass=$("pass").value,bpass=$("bpass").value||pass;$("pass").value=$("bpass").value="";
if(!await S.resume(V,"documentos-locales-v1")){if(!pass)throw Error("Introduce la frase documental existente.");await V.unlock(pass,"unlock")}guard();
const key=V.sessionKey(),blob=await P.read();if(!blob)throw Error("Originales no disponibles.");const o=await P.open(key,blob),binding=o.m.id+"|09.3-index-3",sealed=await C.read(binding);if(!sealed)throw Error("Falta el catálogo histórico 09.3-index-3.");
const rows=await C.unseal(key,binding,sealed),ref=await reference(bpass);guard();
const covered=new Set(rows.flatMap(r=>r.coords)),missing=[...ref.coords].filter(c=>!covered.has(c)),reserves=rows.filter(r=>!r.coords.length);
if(covered.size!==31005||missing.length!==98||reserves.length!==244||reserves.reduce((s,r)=>s+r.groups,0)!==3182||rows.reduce((s,r)=>s+r.groups,0)!==677840||[...covered].some(c=>!ref.coords.has(c)))throw Error("Línea base distinta de COR-03.1: no se cambia el catálogo.");
const inventory=[],files=[],seen=new Set(),unmarked=[],categories={};let totalMarkers=0;
for(let i=0;i<188;i++){guard();status("Cotejando original "+(i+1)+"/188");const raw=await P.original(key,blob,o,i),parsed=E.capture(decoder.decode(raw),document),source=rows.filter(r=>r.file===i).sort((a,b)=>a.start-b.start),blocks=M.blocks(parsed),byStart=new Map(blocks.map(b=>[b.start,b]));
let markers=parsed.reduce((s,p)=>s+p.markers.filter(m=>m.role==="ordinal-marker").length,0),catalogued=source.reduce((s,r)=>s+r.groups,0);totalMarkers+=markers;
for(const p of parsed){if(!p.markers.some(m=>m.role==="ordinal-marker")){const ns=p.nodes.filter(n=>["original-script-candidate","linguistic-field-unresolved"].includes(n.role)&&n.text.trim());if(ns.length)unmarked.push({file:i,paragraph:p.ordinal,nodes:ns.map(n=>({ordinal:n.ordinal,role:n.role,lang:n.lang}))})}}
for(let j=0;j<source.length;j++){const r=source[j];if(r.coords.length)continue;const id=i+":"+r.start+":"+r.end;if(seen.has(id))throw Error("Bloque duplicado.");seen.add(id);
const b=byStart.get(r.start),p=parsed.slice(r.start,r.end+1);const count=p.reduce((s,x)=>s+x.markers.filter(m=>m.role==="ordinal-marker").length,0);
if(!p.length||p[0].ordinal!==r.start||p.at(-1).ordinal!==r.end||count!==r.groups)throw Error("Intervalo de origen incompatible "+id);
const block=b&&b.end===r.end?b:{label:p[0].label,text:p.map(x=>x.nodes.map(M.spanish).join("")).join(" ")};
const result=classifyBlock(block,source[j-1],source[j+1],ref,M);categories[result.status]=(categories[result.status]||0)+1;
inventory.push({file:i,originalSha256:o.m.files[i].sha256,start:r.start,end:r.end,groups:r.groups,previousState:r.state,...result,markerLocations:p.flatMap(x=>x.markers.filter(m=>m.role==="ordinal-marker").map(m=>[x.ordinal,m.ordinal]))});
}
files.push({file:i,sha256:o.m.files[i].sha256,markers,catalogued,unmarkedParagraphs:unmarked.filter(x=>x.file===i).length});$("progress").value=i+1;await new Promise(ok=>setTimeout(ok,0));}
const expected=new Map([["EXO.1.1",15],["1SA.1.1",24],["2SA.1.1",20],["1KI.1.1",20],["2KI.1.1",8],["JER.1.1",13],["GAL.1.1",20],["PHP.1.1",20],["1TH.1.1",19],["2TH.1.1",16]]);
const proposals=inventory.filter(r=>r.status==="exact-explicit-label-candidate"&&r.exactCoordinates.length===1&&r.compatibleCoordinates.length===1&&r.candidate===r.exactCoordinates[0]&&!covered.has(r.candidate));
const proposalIds=new Set(proposals.map(r=>r.candidate));
const baseSha256=await P.sha(new TextEncoder().encode(JSON.stringify(rows)));
const overlay={schema:"SN-BDA-09-COR-03.2.1-COORDINATE-OVERLAY-1",collection:o.m.id,baseBinding:binding,baseSha256,referenceSha256:"19847fdb64e0c2b2b659802e910a6ba3c8b9c017115d2e94ea4369d2b3e2bef6",entries:proposals.map(r=>({file:r.file,start:r.start,end:r.end,groups:r.groups,originalSha256:r.originalSha256,previousCoordinates:[],coordinate:r.candidate,label:r.label,markerLocations:r.markerLocations,evidence:"exact-normalized-spanish-and-explicit-book-chapter-verse"}))};
const proposalChecks={expectedCoordinates:proposals.length===10&&proposalIds.size===10&&[...expected.keys()].every(c=>proposalIds.has(c)),expectedGroups:proposals.every(r=>expected.get(r.candidate)===r.groups)&&proposals.reduce((s,r)=>s+r.groups,0)===175,sourceIntervals:proposals.every(r=>rows.filter(x=>x.file===r.file&&x.start===r.start&&x.end===r.end&&x.groups===r.groups&&!x.coords.length).length===1),noExistingCoordinate:proposals.every(r=>!covered.has(r.candidate)&&ref.coords.has(r.candidate))};
const possibleByCoordinate=new Map();for(const r of inventory){for(const c of new Set([...r.exactCoordinates,...r.suggestions.map(s=>s.coordinate)])){const a=possibleByCoordinate.get(c)||[];a.push({file:r.file,start:r.start,end:r.end,status:r.status});possibleByCoordinate.set(c,a)}}
const checks={files:files.length===188,markers:totalMarkers===677840,perFileMarkers:files.every(f=>f.markers===f.catalogued),reserveBlocks:inventory.length===244,reserveMarkers:inventory.reduce((s,r)=>s+r.markerLocations.length,0)===3182,unmarkedNodes:unmarked.reduce((s,r)=>s+r.nodes.length,0)===504,reference:ref.coords.size===31103,baseline:covered.size===31005&&missing.length===98};
const allChecks={...checks,...proposalChecks};
let staged=false,overlaySha256=null;const overlayBinding=o.m.id+"|COR-03.2.1-coordinate-overlay-v1";
if(Object.values(allChecks).every(Boolean)){guard();overlaySha256=await P.sha(new TextEncoder().encode(JSON.stringify(overlay)));const prior=await C.read(overlayBinding);if(prior){const old=await C.unseal(key,overlayBinding,prior);if(JSON.stringify(old)!==JSON.stringify(overlay))throw Error("Existe una capa distinta: no se sobrescribe.");}else{const encrypted=await C.seal(key,overlayBinding,overlay);guard();await C.write(overlayBinding,encrypted,guard);}
const saved=await C.read(overlayBinding);const verified=await C.unseal(key,overlayBinding,saved);if(await P.sha(new TextEncoder().encode(JSON.stringify(verified)))!==overlaySha256)throw Error("La huella de la capa guardada no coincide.");staged=true;}
report={schema:"SN-BDA-09-COR-03.2.1-REPORT-1",collection:o.m.id,baseSha256,overlaySha256,counts:{files:files.length,markers:totalMarkers,reference:ref.coords.size,coveredBefore:covered.size,missingBefore:missing.length,reserveBlocksBefore:inventory.length,reserveMarkersBefore:inventory.reduce((s,r)=>s+r.groups,0),proposedCoordinates:proposals.length,proposedMarkers:proposals.reduce((s,r)=>s+r.groups,0),coveredAfterIfActivated:covered.size+proposals.length,missingAfterIfActivated:missing.length-proposals.length,reserveBlocksAfterIfActivated:inventory.length-proposals.length,reserveMarkersAfterIfActivated:inventory.reduce((s,r)=>s+r.groups,0)-proposals.reduce((s,r)=>s+r.groups,0)},checks:allChecks,categories,files,overlay,stagedLocally:staged,activatedInReader:false,baseUnchanged:true,limitations:["Capa de coordenadas cifrada e independiente; no sustituye el catálogo histórico ni las correcciones acumuladas.","La activación en el lector se reserva para COR-03.2.5.","Los demás candidatos y campos lingüísticos permanecen pendientes."]};
$("download").disabled=false;status(staged?"Diez coordenadas verificadas y capa cifrada preparada. Descarga el informe; el lector conserva su catálogo actual.":"Controles no superados: descarga el informe. No se guardó una nueva capa.");$("summary").textContent=JSON.stringify({counts:report.counts,checks:allChecks,stagedLocally:staged,activatedInReader:false},null,2);
}catch(e){status("No completado: "+e.message)}finally{V.lock();B.lock();$("pass").value=$("bpass").value="";busy=false;$("run").disabled=false}};
$("download").onclick=()=>{if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="SN_BDA_09_COR_03_2_1_INFORME_NORMALIZACION.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
})();