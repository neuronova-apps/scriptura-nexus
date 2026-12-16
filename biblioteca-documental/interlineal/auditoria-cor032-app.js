"use strict";
(function(){
const $=id=>document.getElementById(id),V=SNPBibleVault("documentos-locales-v1"),B=SNPBibleVault("biblioteca-local"),S=SNBDASession,P=SNBDA09Custody,M=SNBDA09Catalog,C=SNBDA09IndexCache,E=SNBDA09Profile,decoder=new TextDecoder("utf-8",{fatal:true});
function classifyBlock(block,left,right,ref,M){
 const key=M.norm(block.text),label=block.label||null;
 const alias="Gn Ex Lv Nm Dt Jos Jue Rt 1S 2S 1R 2R 1Cr 2Cr Esd Neh Est Job Sal Pr Ec Cnt Is Jer Lm Ez Dn Os Jl Am Abd Jon Mi Nah Hab Sof Hag Zac Mal Mt Mr Lc Jn Hch Ro 1Co 2Co Gá Ef Fil Col 1Ts 2Ts 1Ti 2Ti Tit Flm He Stg 1P 2P 1Jn 2Jn 3Jn Jud Ap".split(" ");
 const books=new Map();ref.books.forEach((b,i)=>{for(const v of [b.code,b.name,alias[i]])if(v)books.set(M.norm(v),b.code)});
 const explicitBook=label?.bookRaw?books.get(M.norm(label.bookRaw)):null;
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
const possibleByCoordinate=new Map();for(const r of inventory){for(const c of new Set([...r.exactCoordinates,...r.suggestions.map(s=>s.coordinate)])){const a=possibleByCoordinate.get(c)||[];a.push({file:r.file,start:r.start,end:r.end,status:r.status});possibleByCoordinate.set(c,a)}}
const checks={files:files.length===188,markers:totalMarkers===677840,perFileMarkers:files.every(f=>f.markers===f.catalogued),reserveBlocks:inventory.length===244,reserveMarkers:inventory.reduce((s,r)=>s+r.markerLocations.length,0)===3182,unmarkedNodes:unmarked.reduce((s,r)=>s+r.nodes.length,0)===504,reference:ref.coords.size===31103,baseline:covered.size===31005&&missing.length===98};
report={schema:"SN-BDA-09-COR-03.2-AUDIT-1",collection:o.m.id,mode:"read-only",counts:{files:files.length,markers:totalMarkers,covered:covered.size,reference:ref.coords.size,missing:missing.length,reserveBlocks:inventory.length,reserveMarkers:inventory.reduce((s,r)=>s+r.groups,0),unmarkedNodes:unmarked.reduce((s,r)=>s+r.nodes.length,0),candidateBlocks:inventory.filter(r=>r.candidate).length},checks,categories,files,missingCoordinates:missing.map(c=>({coordinate:c,possibleBlocks:possibleByCoordinate.get(c)||[],status:possibleByCoordinate.has(c)?"candidates-review":"no-candidate-not-proven-absent"})),reserveInventory:inventory,unmarkedInventory:unmarked,activated:false,limitations:["No se altera el índice ni las correcciones acumuladas.","Los candidatos exactos no son asignaciones aprobadas.","No se declara ausencia documental por falta de coincidencia.","Los campos lingüísticos residuales requieren conciliación posterior."]};$("download").disabled=false;status(Object.values(checks).every(Boolean)?"Inventario documental completado. Descarga el informe para validar los candidatos.":"Inventario completado con discrepancias. Descarga el informe; no se ha modificado el catálogo.");$("summary").textContent=JSON.stringify({counts:report.counts,checks,categories},null,2);
}catch(e){status("No completado: "+e.message)}finally{V.lock();B.lock();$("pass").value=$("bpass").value="";busy=false;$("run").disabled=false}};
$("download").onclick=()=>{if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="SN_BDA_09_COR_03_2_INVENTARIO_COORDENADAS.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
})();