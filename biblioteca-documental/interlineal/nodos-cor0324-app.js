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
const L=SNBDA_COR032,layer=await L.open(key,o,rows,P,C),files=[],inventory=[],categories={},seen=new Set(),allLocations=new Set();let totalMarkers=0,checkedEntries=0;
for(let i=0;i<188;i++){guard();status("Clasificando original "+(i+1)+"/188");const raw=await P.original(key,blob,o,i),parsed=E.capture(decoder.decode(raw),document),source=layer.effective.filter(r=>r.file===i).sort((a,b)=>a.start-b.start),count=parsed.reduce((s,p)=>s+p.markers.filter(m=>m.role==="ordinal-marker").length,0);totalMarkers+=count;
for(const e of layer.entries.filter(e=>e.file===i)){const loc=parsed.slice(e.start,e.end+1).flatMap(p=>p.markers.filter(m=>m.role==="ordinal-marker").map(m=>[p.ordinal,m.ordinal]));if(JSON.stringify(loc)!==JSON.stringify(e.markerLocations))throw Error("Marcadores recuperados no coinciden: "+L.id(e));for(const l of loc){const k=i+":"+l.join(":");if(allLocations.has(k))throw Error("Marcador duplicado.");allLocations.add(k)}checkedEntries++;}
for(const p of parsed){if(p.markers.some(m=>m.role==="ordinal-marker"))continue;const ns=p.nodes.filter(n=>["original-script-candidate","linguistic-field-unresolved"].includes(n.role)&&n.text.trim());if(!ns.length)continue;
 const containing=source.find(r=>r.start<=p.ordinal&&r.end>=p.ordinal),left=source.filter(r=>r.end<p.ordinal).at(-1),right=source.find(r=>r.start>p.ordinal);
 for(const n of ns){const k=[i,p.ordinal,n.ordinal].join(":");if(seen.has(k))throw Error("Nodo duplicado.");seen.add(k);const classification=L.classify(n);categories[classification]=(categories[classification]||0)+1;inventory.push({file:i,paragraph:p.ordinal,node:n.ordinal,lang:n.lang,role:n.role,classification,nodeSha256:await L.sha(P,n),length:n.text.length,containing:containing?{start:containing.start,end:containing.end,coordinates:containing.coords}:null,left:left?{end:left.end,coordinates:left.coords,distance:p.ordinal-left.end}:null,right:right?{start:right.start,coordinates:right.coords,distance:right.start-p.ordinal}:null,state:"reserved-no-explicit-marker-link"});}
}
files.push({file:i,sha256:o.m.files[i].sha256,markers:count,catalogued:source.reduce((s,r)=>s+r.groups,0)});$("progress").value=i+1;await new Promise(ok=>setTimeout(ok,0));}
const checks={files:files.length===188,markers:totalMarkers===677840,perFileMarkers:files.every(f=>f.markers===f.catalogued),nodes:inventory.length===504,uniqueNodes:seen.size===504,paragraphs:new Set(inventory.map(n=>n.file+":"+n.paragraph)).size===473,priorEntries:checkedEntries===18,priorMarkers:allLocations.size===277,languageInventory:inventory.filter(n=>n.lang==="x-tl").length===503&&inventory.filter(n=>n.lang==="en-US").length===1};
const overlay={schema:"SN-BDA-09-COR-03.2.4-NODE-INVENTORY-1",collection:o.m.id,baseSha256:layer.baseSha256,layerHashes:layer.hashes,inventory,checks};
const inventorySha256=await L.sha(P,overlay),dest=o.m.id+"|COR-03.2.4-node-inventory-v1";let staged=false;
if(Object.values(checks).every(Boolean)){guard();const prior=await C.read(dest);if(prior){if(await L.sha(P,await C.unseal(key,dest,prior))!==inventorySha256)throw Error("Inventario diferente; no se sobrescribe.");}else{await C.write(dest,await C.seal(key,dest,overlay),guard)}const saved=await C.read(dest);if(await L.sha(P,await C.unseal(key,dest,saved))!==inventorySha256)throw Error("Inventario guardado incompatible.");staged=true;}
report={schema:"SN-BDA-09-COR-03.2.4-REPORT-1",collection:o.m.id,baseSha256:layer.baseSha256,layerHashes:layer.hashes,inventorySha256,counts:{files:files.length,markers:totalMarkers,nodes:inventory.length,paragraphs:new Set(inventory.map(n=>n.file+":"+n.paragraph)).size,linkedNodes:0,reservedNodes:inventory.length,priorEntries:checkedEntries,priorMarkers:allLocations.size},checks,categories,files,inventory,stagedLocally:staged,activatedInReader:false,limitations:["La clasificación formal no demuestra pertenencia a un marcador. No se asigna por proximidad ni se inventan campos.","Se reservan todos los nodos hasta cotejo lingüístico con evidencia explícita. La capa solo conserva inventario y contexto, no cambia COR-04."]};
$("download").disabled=false;$("summary").textContent=JSON.stringify({counts:report.counts,checks,categories,stagedLocally:staged},null,2);status(staged?"Inventario clasificado y guardado. Descarga el informe.":"Controles no superados; descarga el informe.");
}catch(e){status("No completado: "+e.message)}finally{V.lock();B.lock();$("pass").value=$("bpass").value="";busy=false;$("run").disabled=false}};
$("download").onclick=()=>{if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="SN_BDA_09_COR_03_2_4_INFORME_NODOS.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
})();