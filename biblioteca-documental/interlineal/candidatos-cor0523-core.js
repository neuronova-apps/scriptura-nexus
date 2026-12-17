"use strict";
(function(root){
const A=root.SNBDA_COR0522,PLAN=root.SNBDA_COR0523_PLAN;
const COLLECTION="15f42966cc45881bb7981bcf75e74087efdc5582e639e2206b0cf2c1c2730b87",PARENT="|COR-05.2.2-activation-v1",STAGE="|COR-05.2.3-evidence-v1",SCHEMA="SN-BDA-09-COR-05.2.3-EVIDENCE-1";
const PLAN_SHA="a8b559bc0f1e391690913343363e66aa3b566fc1219411b13785acb10f50c185";
const id=r=>[r.file,r.start,r.end].join(":"),ensure=(ok,msg)=>{if(!ok)throw Error(msg)},sha=(P,o)=>P.sha(new TextEncoder().encode(JSON.stringify(o)));
const letters=s=>String(s??"").normalize("NFD").toLowerCase().replace(/[^\p{L}]/gu,""),plain=s=>String(s??"").replace(/\s+/gu," ").trim();
const flags=p=>[...(!p.complete?["marcadores-incompletos"]:[]),...(!p.single?["referencia-agrupada-o-no-individual"]:[]),...(!p.anchor?["anclaje-contextual-insuficiente"]:[]),...(p.shared?["texto-compartido-con-otras-coordenadas"]:[])];
function checkPlan(c,active){
 ensure(c.o.m.id===COLLECTION&&active?.layer&&active.cert?.overlaySha256===A.OVERLAY,"Recupera y activa primero la copia COR-05.2.2.");
 const rows=active.layer.effective,covered=new Set(rows.flatMap(r=>r.coords)),reserves=rows.filter(r=>!r.coords.length),map=new Map(reserves.map(r=>[id(r),r]));
 ensure(covered.size===31019&&reserves.length===223&&rows.reduce((s,r)=>s+r.groups,0)===677840&&reserves.reduce((s,r)=>s+r.groups,0)===2866,"Línea base posterior a COR-05.2.2 incompatible.");
 ensure(PLAN.length===57&&new Set(PLAN.map(r=>r.coordinate)).size===57&&new Set(PLAN.map(id)).size===57&&PLAN.reduce((s,r)=>s+r.groups,0)===1100,"Inventario de candidatos incompatible.");
 for(const p of PLAN){const r=map.get(id(p));ensure(r&&r.groups===p.groups&&!covered.has(p.coordinate)&&c.o.m.files[p.file]?.sha256===p.sourceSha256,"Candidato no se conserva en reserva: "+p.coordinate)}
 return PLAN;
}
function stream(forms,witnessForms){
 const left=letters(forms.join("")),right=letters(witnessForms.join(""));
 return {sourceLetters:left.length,witnessLetters:right.length,sourceForms:forms.length,witnessForms:witnessForms.length,missingSourceForms:forms.filter(s=>!plain(s)).length,missingWitnessForms:witnessForms.filter(s=>!plain(s)).length,equal:Boolean(left&&right&&left===right)};
}
function dimensions(passages){
 const structure=passages.filter(p=>p.structuralFlags.length===0).length;
 return {coordinates:passages.length,markers:passages.reduce((s,p)=>s+p.source.markers.length,0),withStructuralFlags:passages.length-structure,withoutStructuralFlags:structure,exactSameLanguageStream:passages.filter(p=>p.witnesses.some(w=>w.sameLanguage&&w.direct&&w.stream?.equal&&w.stream.missingSourceForms===0&&w.stream.missingWitnessForms===0)).length,alternateStream:passages.filter(p=>p.witnesses.some(w=>w.sameLanguage&&!w.direct&&w.stream?.equal&&w.stream.missingSourceForms===0&&w.stream.missingWitnessForms===0)).length,activeCoordinatesBefore:31019,missingBefore:84,activeCoordinatesAfter:31019,missingAfter:84,activated:0};
}
async function validate(P,c,active,report,parentDigest){
 checkPlan(c,active);
 ensure(report?.schema===SCHEMA&&report.collection===COLLECTION&&report.parentActivationSha256===parentDigest&&report.priorOverlaySha256===A.OVERLAY&&report.planSha256===PLAN_SHA&&await sha(P,PLAN)===PLAN_SHA&&report.passages?.length===57&&report.activatedInReader===false,"Cotejo incompatible.");
 for(const [i,x] of report.passages.entries()){
  const p=PLAN[i];ensure(x.coordinate===p.coordinate&&x.file===p.file&&x.start===p.start&&x.end===p.end&&x.sourceSha256===p.sourceSha256&&x.source.markers.length===p.groups&&JSON.stringify(x.structuralFlags)===JSON.stringify(flags(p)),"Entrada incompatible: "+p.coordinate);
  const ids={locations:x.source.markers.map(m=>[m.paragraph,m.markerNode]),numbers:x.source.markers.map(m=>m.number)};ensure(await sha(P,ids)===p.markerSha256,"Huella de marcadores distinta: "+p.coordinate);
 }
 ensure(JSON.stringify(report.counts)===JSON.stringify(dimensions(report.passages))&&report.counts.coordinates===57&&report.counts.markers===1100,"Controles de conservación no satisfechos.");
 return report;
}
root.SNBDA_COR0523={COLLECTION,PARENT,STAGE,SCHEMA,PLAN,PLAN_SHA,id,ensure,sha,letters,plain,flags,checkPlan,stream,dimensions,validate};
})(globalThis);
