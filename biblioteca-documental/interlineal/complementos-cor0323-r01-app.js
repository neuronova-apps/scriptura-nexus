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
const secondBinding=o.m.id+"|COR-03.2.2-coordinate-overlay-v1",secondBlob=await C.read(secondBinding);if(!secondBlob)throw Error("Falta la capa COR-03.2.2.");
const second=await C.unseal(key,secondBinding,secondBlob),secondSha256=await sha(second);
if(second.schema!=="SN-BDA-09-COR-03.2.2-COORDINATE-OVERLAY-1"||second.collection!==o.m.id||second.baseSha256!==baseSha256||second.parentSha256!==parentSha256||second.baseBinding!==binding||second.referenceSha256!==parent.referenceSha256||secondSha256!=="7cd2ee80b6a658141d1f91756e2ece0dfadfb8e078311b4b98a3ca801ef6e8f2"||second.entries.length!==1||second.entries[0].coordinate!=="2CH.10.19"||second.entries[0].groups!==11||second.entries[0].originalSha256!==o.m.files[second.entries[0].file]?.sha256||rows.filter(r=>id(r)===id(second.entries[0])&&!r.coords.length&&r.groups===11).length!==1)throw Error("Capa COR-03.2.2 no coincide con el informe aceptado.");
const thirdBinding=o.m.id+"|COR-03.2.3-coordinate-overlay-v1",thirdBlob=await C.read(thirdBinding);if(!thirdBlob)throw Error("Falta la capa de diagnóstico COR-03.2.3.");
const third=await C.unseal(key,thirdBinding,thirdBlob),thirdSha256=await sha(third);
if(third.schema!=="SN-BDA-09-COR-03.2.3-COORDINATE-OVERLAY-1"||third.collection!==o.m.id||third.baseBinding!==binding||third.baseSha256!==baseSha256||third.parentSha256!==parentSha256||third.secondSha256!==secondSha256||third.referenceSha256!==parent.referenceSha256||thirdSha256!=="bccd86bcf1dd7e7ddf8548b9f69ae430431ecbccb58a4acdb7de216c26425457"||third.entries.length!==0)throw Error("La capa de diagnóstico COR-03.2.3 no coincide.");
const priorEntries=[...parent.entries,...second.entries],priorMap=new Map(priorEntries.map(e=>[id(e),e])),effectiveCovered=new Set([...covered,...priorEntries.map(e=>e.coordinate)]),remaining=[...ref.coords].filter(c=>!effectiveCovered.has(c)),sources=rows.map(r=>({...r,coords:priorMap.has(id(r))?[priorMap.get(id(r)).coordinate]:r.coords})).sort((a,b)=>a.file-b.file||a.start-b.start);
const inventory=[],files=[],priorVerified=new Set(),seen=new Set(),byCoordinate=new Map(),unmarked=[];let totalMarkers=0;
const chapter=c=>c.split(".").slice(0,2).join(".");
const refKeys=c=>[...new Set((ref.byCoordinate.get(c)||[]).filter(v=>v.labels.length===1).map(v=>v.key).filter(Boolean))];
function captureBlock(parsed,r,b){
 const p=parsed.slice(r.start,r.end+1),locations=p.flatMap(x=>x.markers.filter(m=>m.role==="ordinal-marker").map(m=>[x.ordinal,m.ordinal]));
 if(!p.length||p[0].ordinal!==r.start||p.at(-1).ordinal!==r.end||locations.length!==r.groups)throw Error("Intervalo documental incompatible "+id(r));
 const block=b&&b.end===r.end?b:{label:p[0].label,text:p.map(x=>x.nodes.map(M.spanish).join("")).join(" ")};
 const markerData=[];
 for(const x of p){const markers=x.markers.filter(m=>m.role==="ordinal-marker");for(let j=0;j<markers.length;j++){const m=markers[j],end=markers[j+1]?.ordinal??x.nodes.length,n=x.nodes[m.ordinal],raw=n?.sub?.length===1?String(n.sub[0]).trim():null,number=raw&&/^\d+$/.test(raw)?Number(raw):null;
 const content=x.nodes.slice(m.ordinal+1,end).filter(z=>z.role!=="label-candidate").filter(z=>z.text.trim()).map(z=>[z.tag,z.lang||"",z.role,z.text.normalize("NFC").replace(/\s+/gu," ").trim(),z.sub||[],z.sup||[]]);
 markerData.push({paragraph:x.ordinal,node:m.ordinal,number,signature:JSON.stringify(content)});}}
 return {block,key:M.norm(block.text),locations,markerData};
}
const targetCoords=new Set(),candidateMap=new Map();
for(let i=0;i<188;i++){guard();status("Primera revisión: original "+(i+1)+"/188");const raw=await P.original(key,blob,o,i),parsed=E.capture(decoder.decode(raw),document),source=sources.filter(r=>r.file===i),blocks=M.blocks(parsed),byStart=new Map(blocks.map(b=>[b.start,b]));
 const markers=parsed.reduce((s,p)=>s+p.markers.filter(m=>m.role==="ordinal-marker").length,0),catalogued=source.reduce((s,r)=>s+r.groups,0);totalMarkers+=markers;
 for(const p of parsed){if(!p.markers.some(m=>m.role==="ordinal-marker")){const ns=p.nodes.filter(n=>["original-script-candidate","linguistic-field-unresolved"].includes(n.role)&&n.text.trim());if(ns.length)unmarked.push({file:i,paragraph:p.ordinal,nodes:ns.map(n=>n.ordinal)})}}
 for(let j=0;j<source.length;j++){const r=source[j],prior=priorMap.get(id(r));if(r.coords.length&&!prior)continue;const k=id(r);if(seen.has(k))throw Error("Bloque duplicado "+k);seen.add(k);
 const d=captureBlock(parsed,r,byStart.get(r.start)),result=classifyBlock(d.block,source[j-1],source[j+1],ref,M);
 if(prior){if(!result.exactCoordinates.includes(prior.coordinate)||JSON.stringify(d.locations)!==JSON.stringify(prior.markerLocations))throw Error("Regresión de capa anterior: "+k);priorVerified.add(k);continue;}
 const left=source[j-1],right=source[j+1],anchors=[...(left?.coords||[]),...(right?.coords||[])],globalMatches=result.exactCoordinates.filter(c=>effectiveCovered.has(c));
 // Exact textual matches anywhere are reviewed; nearby already catalogued verses also qualify for fragment comparison.
 const possible=new Set([...globalMatches,...anchors.filter(c=>effectiveCovered.has(c)),...result.suggestions.map(x=>x.coordinate).filter(c=>effectiveCovered.has(c))]);
 const rec={file:i,start:r.start,end:r.end,groups:r.groups,originalSha256:o.m.files[i].sha256,...result,left:left?{id:id(left),coords:left.coords}:null,right:right?{id:id(right),coords:right.coords}:null,possibleCoordinates:[...possible],markerLocations:d.locations,key:d.key,markerData:d.markerData};
 inventory.push(rec);candidateMap.set(k,rec);for(const c of possible)targetCoords.add(c);
 }
 files.push({file:i,sha256:o.m.files[i].sha256,markers,catalogued});$("progress").value=i+1;await new Promise(ok=>setTimeout(ok,0));}
const matchingSources=sources.filter(r=>r.coords.some(c=>targetCoords.has(c))),fileTargets=new Map();
for(const r of matchingSources){const a=fileTargets.get(r.file)||[];a.push(r);fileTargets.set(r.file,a)}
let comparisonFiles=0,comparisonBlocks=0;
for(const [i,rs] of fileTargets){guard();status("Comparando apariciones catalogadas: archivo "+(i+1));const raw=await P.original(key,blob,o,i),parsed=E.capture(decoder.decode(raw),document),byStart=new Map(M.blocks(parsed).map(b=>[b.start,b]));comparisonFiles++;
 for(const r of rs){const d=captureBlock(parsed,r,byStart.get(r.start));comparisonBlocks++;const x={file:r.file,start:r.start,end:r.end,groups:r.groups,coords:r.coords,key:d.key,markerData:d.markerData};for(const c of r.coords){if(!targetCoords.has(c))continue;const a=byCoordinate.get(c)||[];a.push(x);byCoordinate.set(c,a)}}
 await new Promise(ok=>setTimeout(ok,0));}
function compareMarkers(candidate,existing){
 const valid=a=>a.every(m=>Number.isSafeInteger(m.number)&&m.number>0&&m.signature!=="[]"),unique=a=>new Set(a.map(m=>m.number)).size===a.length;
 const old=existing.flatMap(b=>b.markerData),oldNumbers=new Map();for(const m of old){const a=oldNumbers.get(m.number)||[];a.push(m.signature);oldNumbers.set(m.number,a)}
 const exactDuplicates=[],numberConflicts=[],distinctNumbers=[],signatureRepeats=[];
 const oldSignatures=new Set(old.map(m=>m.signature));
 for(const m of candidate){if(oldNumbers.has(m.number)){if(oldNumbers.get(m.number).includes(m.signature))exactDuplicates.push(m.number);else numberConflicts.push(m.number)}else{distinctNumbers.push(m.number);if(oldSignatures.has(m.signature))signatureRepeats.push(m.number)}}
 return {validNumbers:valid(candidate)&&valid(old),uniqueCandidateNumbers:unique(candidate),uniqueExistingNumbers:unique(old),exactDuplicates,numberConflicts,distinctNumbers,signatureRepeats};
}
function completeMarkerSets(base,candidate){
 if(!base.length||!candidate.length)return false;
 const a=[...base].sort((x,y)=>x-y),b=[...candidate].sort((x,y)=>x-y);
 return a.every((n,i)=>Number.isSafeInteger(n)&&n===i+1)&&b.every((n,i)=>Number.isSafeInteger(n)&&n===a.length+i+1);
}
const expectedR01=new Map([["SNG.1.4",[115,307,309,13,11,304,305]],["SNG.6.13",[116,234,235,9,10,231,232]],["SNG.7.9",[116,265,266,9,7,263,263]],["SNG.8.5",[116,300,302,14,10,297,298]],["LUK.9.43",[164,192,192,12,8,190,190]],["JHN.5.9",[167,208,208,7,13,206,206]],["ACT.8.1",[170,220,220,27,7,218,218]]]);
const coordOrder=[...ref.coords],successor=new Map(coordOrder.slice(0,-1).map((c,i)=>[c,coordOrder[i+1]]));
const reviews=[],proposals=[],categories={};
for(const r of inventory){const comparisons=[];
 for(const c of r.possibleCoordinates){const existing=byCoordinate.get(c)||[];if(!existing.length)continue;
 const matches=refKeys(c),exact=r.key.length>=8&&matches.includes(r.key),related=existing.filter(b=>b.coords.length===1&&b.coords[0]===c),previous=related.find(b=>id(b)===r.left?.id&&b.file===r.file),following=related.find(b=>id(b)===r.right?.id&&b.file===r.file);
 const marker=compareMarkers(r.markerData,existing);
 const concatBefore=Boolean(previous&&previous.key.length>=3&&r.key.length>=3&&matches.includes(previous.key+r.key)),concatAfter=Boolean(following&&following.key.length>=3&&r.key.length>=3&&matches.includes(r.key+following.key));
 const oneExisting=existing.length===1&&related.length===1,base=related[0],candidateNums=r.markerData.map(x=>x.number),baseNums=base?.markerData.map(x=>x.number)||[];
 const contiguousSet=completeMarkerSets(baseNums,candidateNums);
 const labelOk=!r.label||r.compatibleCoordinates.includes(c)||(!r.label.bookRaw&&!r.label.chapterRaw&&r.label.verseRaw===c.split(".")[2]);
 const uniqueExact=r.exactCoordinates.length===1&&r.exactCoordinates[0]===c;
 const localAnchor=Boolean(previous&&previous.end<r.start&&r.start-previous.end<=3&&r.right?.coords.length===1&&r.right.coords[0]===successor.get(c));
 const plan=expectedR01.get(c),expectedBlock=Boolean(plan&&r.file===plan[0]&&r.start===plan[1]&&r.end===plan[2]&&r.groups===plan[3]&&base?.groups===plan[4]&&base.start===plan[5]&&base.end===plan[6]);
 const complement=oneExisting&&labelOk&&exact&&uniqueExact&&localAnchor&&expectedBlock&&contiguousSet&&marker.validNumbers&&marker.uniqueCandidateNumbers&&marker.uniqueExistingNumbers&&marker.exactDuplicates.length===0&&marker.numberConflicts.length===0&&marker.signatureRepeats.length===0;
 const duplicate=exact&&existing.some(b=>b.key===r.key&&JSON.stringify(b.markerData.map(m=>[m.number,m.signature]))===JSON.stringify(r.markerData.map(m=>[m.number,m.signature])));
 const state=complement?"verified-complement":duplicate?"exact-duplicate-preserve-reserve":marker.numberConflicts.length&&exact?"number-conflict-review":exact?"exact-appearance-review":concatBefore||concatAfter?"fragment-review":"no-exact-evidence";
 comparisons.push({coordinate:c,state,exactText:exact,concatBefore,concatAfter,contiguousSet,uniqueExact,localAnchor,expectedBlock,existing:existing.map(b=>({file:b.file,start:b.start,end:b.end,groups:b.groups,coordinates:b.coords})),markerComparison:marker});
 if(complement)proposals.push({file:r.file,start:r.start,end:r.end,groups:r.groups,originalSha256:r.originalSha256,previousCoordinates:[],coordinate:c,label:r.label,markerLocations:r.markerLocations,evidence:"unique-exact-reference-local-anchors-and-complete-disjoint-marker-sets",placement:"after",rightAnchor:r.right.coords[0],documentOrderPreserved:true,anchor:{file:base.file,start:base.start,end:base.end,groups:base.groups},candidateMarkerNumbers:candidateNums,existingMarkerNumbers:baseNums});
 }
 const notable=comparisons.filter(x=>x.state!=="no-exact-evidence"),state=notable.some(x=>x.state==="verified-complement")?"verified-complement-candidate":notable.some(x=>x.state==="exact-duplicate-preserve-reserve")?"duplicate":notable.length?"review":"unresolved";categories[state]=(categories[state]||0)+1;
 reviews.push({file:r.file,start:r.start,end:r.end,groups:r.groups,status:state,exactCoordinates:r.exactCoordinates,missingExactCoordinates:r.exactCoordinates.filter(c=>!effectiveCovered.has(c)),comparisons:notable});
}
const frequency=(arr,key)=>{const m=new Map();for(const x of arr){const k=key(x);m.set(k,(m.get(k)||0)+1)}return m},byBlock=frequency(proposals,id),byCoord=frequency(proposals,x=>x.coordinate);
const entries=proposals.filter(e=>byBlock.get(id(e))===1&&byCoord.get(e.coordinate)===1);
const markerCount=entries.reduce((s,e)=>s+e.groups,0),overlay={schema:"SN-BDA-09-COR-03.2.3-R01-COORDINATE-OVERLAY-1",collection:o.m.id,baseBinding:binding,baseSha256,parentSha256,secondSha256,thirdSha256,referenceSha256:parent.referenceSha256,entries};
const priorTargets=new Set(priorEntries.map(id));
const checks={files:files.length===188,markers:totalMarkers===677840,perFileMarkers:files.every(f=>f.markers===f.catalogued),priorVerified:priorVerified.size===11,priorConserved:parentSha256===await sha(parent)&&secondSha256===await sha(second)&&thirdSha256===await sha(third),baseline:effectiveCovered.size===31016&&remaining.length===87,reserveBlocks:inventory.length===233,reserveMarkers:inventory.reduce((s,r)=>s+r.groups,0)===2996,reference:ref.coords.size===31103,comparisonCoverage:comparisonBlocks===matchingSources.length,uniqueEntries:new Set(entries.map(id)).size===entries.length&&new Set(entries.map(e=>e.coordinate)).size===entries.length,noOverlap:entries.every(e=>!priorTargets.has(id(e))&&candidateMap.has(id(e))&&effectiveCovered.has(e.coordinate)),markerConservation:entries.every(e=>e.groups===e.markerLocations.length)&&markerCount<=2996,unmarkedNodes:unmarked.reduce((s,r)=>s+r.nodes.length,0)===504};
checks.expectedSeven=entries.length===7&&markerCount===91&&[...expectedR01.keys()].every(c=>entries.some(e=>e.coordinate===c));checks.completeSets=entries.every(e=>completeMarkerSets(e.existingMarkerNumbers,e.candidateMarkerNumbers));checks.sourceOrder=entries.every(e=>JSON.stringify(e.markerLocations)===JSON.stringify(candidateMap.get(id(e)).markerLocations)&&JSON.stringify(e.candidateMarkerNumbers)===JSON.stringify(candidateMap.get(id(e)).markerData.map(m=>m.number)));let staged=false,overlaySha256=null;const overlayBinding=o.m.id+"|COR-03.2.3-R01-coordinate-overlay-v1";
if(Object.values(checks).every(Boolean)){guard();overlaySha256=await sha(overlay);const old=await C.read(overlayBinding);if(old){if(await sha(await C.unseal(key,overlayBinding,old))!==overlaySha256)throw Error("Ya existe una capa distinta; no se sobrescribe.");}else{const encrypted=await C.seal(key,overlayBinding,overlay);guard();await C.write(overlayBinding,encrypted,guard);}const stored=await C.read(overlayBinding);if(await sha(await C.unseal(key,overlayBinding,stored))!==overlaySha256)throw Error("Huella de capa guardada incorrecta.");staged=true;}
report={schema:"SN-BDA-09-COR-03.2.3-R01-REPORT-1",collection:o.m.id,baseSha256,parentSha256,secondSha256,thirdSha256,overlaySha256,counts:{files:files.length,markers:totalMarkers,reference:ref.coords.size,coveredBefore:effectiveCovered.size,missingBefore:remaining.length,reserveBlocksBefore:inventory.length,reserveMarkersBefore:2996,comparisonFiles,comparisonBlocks,targetCoordinates:targetCoords.size,proposedCoordinates:0,complementBlocks:entries.length,proposedMarkers:markerCount,coveredAfterIfActivated:effectiveCovered.size,missingAfterIfActivated:remaining.length,reserveBlocksAfterIfActivated:inventory.length-entries.length,reserveMarkersAfterIfActivated:2996-markerCount},checks,categories,files,overlay,reviewInventory:reviews,rejectedConflicts:proposals.filter(e=>!entries.includes(e)),missingCoordinates:remaining,stagedLocally:staged,activatedInReader:false,baseUnchanged:true,limitations:["Solo se aceptan los siete bloques verificados mediante coincidencia textual única, anclas contiguas, conjunto numérico completo, etiquetas compatibles y ausencia de solapamientos. Las secuencias originales se conservan sin ordenar ni renumerar. La pertenencia semántica individual y la presentación efectiva requieren verificación posterior.","Duplicados exactos y conflictos se conservan en reserva; no se eliminan originales.","Las comparaciones se limitan a coordenadas exactas o anclas documentales próximas; no se certifica la totalidad de la semántica.","La cobertura de coordenadas no cambia al recuperar segmentos de versículos ya catalogados.","Activación acumulativa pendiente de COR-03.2.5."]};
$("download").disabled=false;status(staged?"Revisión concluida. Capa cifrada preparada; descarga el informe.":"Controles no superados; descarga el informe sin activación.");$("summary").textContent=JSON.stringify({counts:report.counts,checks,categories,stagedLocally:staged},null,2);
}catch(e){status("No completado: "+e.message)}finally{V.lock();B.lock();$("pass").value=$("bpass").value="";busy=false;$("run").disabled=false}};
$("download").onclick=()=>{if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="SN_BDA_09_COR_03_2_3_R01_INFORME_COMPLEMENTOS.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
})();