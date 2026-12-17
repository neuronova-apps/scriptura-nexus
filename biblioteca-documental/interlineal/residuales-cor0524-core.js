"use strict";
(function(root){
const N=root.SNBDA_COR0523,J=root.SNBDA_COR0523_ACT,PLAN=root.SNBDA_COR0524_PLAN;
const SCHEMA="SN-BDA-09-COR-05.2.4-EVIDENCE-1",STAGE="|COR-05.2.4-evidence-v1",PLAN_SHA="e24bc386101ed8294f35f1021604f458ab84f50db9721bcf2b3ddf366e53065b",PARENT_SHA=J.ACT_SHA;
const {ensure,sha,id,plain,letters,stream}=N;
const sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),norm=s=>String(s??"").normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}\p{M}]/gu,"");
const categories=["possible-duplicate","alternative-blocks","prior-reservation"];
function checkPlan(c,active){
 ensure(c.o.m.id===N.COLLECTION&&active?.cert?.schema===J.SCHEMA&&active?.layer,"Recupera y activa primero COR-05.2.3.");
 const rows=active.layer.effective,covered=new Set(rows.flatMap(x=>x.coords)),reserve=rows.filter(x=>!x.coords.length),byId=new Map(reserve.map(r=>[id(r),r]));
 ensure(covered.size===31072&&reserve.length===170&&byId.size===170&&sum(rows,x=>x.groups)===677840&&sum(reserve,x=>x.groups)===1824,"La cobertura acumulada no coincide.");
 const ids=PLAN.reserves.map(id),coords=PLAN.residual.map(x=>x.coordinate),candidates=PLAN.residual.flatMap(x=>x.candidates.map(y=>y.id));
 ensure(ids.length===170&&new Set(ids).size===170&&coords.length===31&&new Set(coords).size===31&&candidates.length===58&&new Set(candidates).size===58,"Inventario residual incompatible.");
 const refs=new Map(PLAN.reserves.map(x=>[id(x),x]));
 ensure(sum(PLAN.reserves,x=>x.groups)===1824&&sum(PLAN.reserves.filter(x=>x.historicalCoordinate),x=>x.groups)===875&&PLAN.residual.filter(x=>x.category===categories[0]).length===15&&PLAN.residual.filter(x=>x.category===categories[1]).length===12&&PLAN.residual.filter(x=>x.category===categories[2]).length===4,"Grupos residuales incompatibles.");
 for(const r of PLAN.reserves)ensure(byId.get(id(r))?.groups===r.groups&&c.o.m.files[r.file]?.sha256===r.sourceSha256,"Bloque de reserva distinto: "+id(r));
 for(const r of PLAN.residual){ensure(!covered.has(r.coordinate)&&r.candidates.every(x=>refs.get(x.id)?.historicalCoordinate===r.coordinate),"Coordenada residual distinta: "+r.coordinate)}
 return {covered,reserve,refs};
}
async function verifyParent(P,c,active,parentDigest){
 const base=checkPlan(c,active);
 ensure(parentDigest===PARENT_SHA&&await sha(P,active.cert)===PARENT_SHA&&await sha(P,PLAN)===PLAN_SHA,"Acta anterior o inventario modificado.");
 return base;
}
function checkReference(refs,covered){
 const missing=refs.order.filter(x=>!covered.has(x)),expected=PLAN.residual.map(x=>x.coordinate);
 ensure(refs.map.size===31103&&new Set(refs.order).size===31103&&[...covered].every(x=>refs.map.has(x))&&same(missing,expected),"Las 31 coordenadas no coinciden con LBLA 89.");
}
function markerDiagnostics(numbers){
 const valid=numbers.filter(x=>Number.isInteger(x)&&x>0),set=new Set(valid),max=valid.length?Math.max(...valid):0;
 ensure(max<=10000,"Numeración de marcador fuera del límite.");
 return {missing:Array.from({length:max},(_,i)=>i+1).filter(x=>!set.has(x)),duplicates:[...set].filter(x=>valid.filter(y=>y===x).length>1),invalid:numbers.length-valid.length,ordered:valid.every((n,i)=>i===0||n>valid[i-1]),complete:valid.length===numbers.length&&set.size===numbers.length&&max===numbers.length};
}
function variants(source,witness){
 const forms=source.markers.map(m=>m.surface),sorted=[...source.markers].sort((a,b)=>(a.number??0)-(b.number??0)).map(m=>m.surface),raw=witness.tokens?.map(t=>t.surface)||[],projected=witness.projected||[];
 const doc=stream(forms,raw),numeric=stream(sorted,raw),projectedDoc=projected.length?stream(forms,projected):null,projectedNumeric=projected.length?stream(sorted,projected):null;
 const words=a=>a.map(letters).filter(Boolean).sort(),bagsEqual=forms.length>0&&raw.length>0&&same(words(forms),words(raw));
 const exact=[doc,numeric,projectedDoc,projectedNumeric].some(x=>x?.equal&&!x.missingSourceForms&&!x.missingWitnessForms);
 return {documentOrder:doc,numericOrder:numeric,projectedDocumentOrder:projectedDoc,projectedNumericOrder:projectedNumeric,normalizedWordMultisetEqual:bagsEqual,exactLetterStream:exact};
}
function dimensions(blocks,passages){
 return {coordinates:passages.length,reserveBlocks:blocks.length,reserveMarkers:sum(blocks,x=>x.source.markers.length),historicalCandidateBlocks:blocks.filter(x=>x.historicalCoordinate).length,historicalCandidateMarkers:sum(blocks.filter(x=>x.historicalCoordinate),x=>x.source.markers.length),otherReserveBlocks:blocks.filter(x=>!x.historicalCoordinate).length,possibleDuplicates:passages.filter(x=>x.category===categories[0]).length,alternativeBlocks:passages.filter(x=>x.category===categories[1]).length,priorReservations:passages.filter(x=>x.category===categories[2]).length,additionalCandidateAssociations:sum(passages,x=>x.additionalCandidates.length),coordinatesWithSameLanguageDirectStream:passages.filter(x=>x.comparisons.some(z=>z.witnesses.some(w=>w.direct&&w.exactLetterStream))).length,activeCoordinatesBefore:31072,missingBefore:31,activeCoordinatesAfter:31072,missingAfter:31,totalMarkers:677840,retainedComplements:2038,unlinkedNodes:504,activated:0};
}
async function validate(P,c,active,report,parentDigest){
 await verifyParent(P,c,active,parentDigest);
 ensure(report?.schema===SCHEMA&&report.collection===N.COLLECTION&&report.parentActivationSha256===PARENT_SHA&&report.planSha256===PLAN_SHA&&report.activatedInReader===false&&report.blocks?.length===170&&report.passages?.length===31,"Cotejo residual incompatible.");
 const blocks=new Map();
 for(const [i,x] of report.blocks.entries()){
  const p=PLAN.reserves[i];ensure(id(x)===id(p)&&x.sourceSha256===p.sourceSha256&&x.historicalCoordinate===p.historicalCoordinate&&x.source?.markers?.length===p.groups,"Bloque residual distinto: "+id(p));
  const ids={locations:x.source.markers.map(m=>[m.paragraph,m.markerNode]),numbers:x.source.markers.map(m=>m.number)};
  ensure(await sha(P,ids)===p.markerSha256&&same(x.markerDiagnostics,markerDiagnostics(ids.numbers))&&x.markerDiagnostics.complete===p.complete,"Marcadores residuales distintos: "+id(p));
  ensure(await P.sha(new TextEncoder().encode(norm(x.source.spanish)))===p.keySha256,"Texto de reserva distinto: "+id(p));
  ensure(x.source?.paragraphs?.length===p.end-p.start+1&&x.source.paragraphs.every((r,j)=>r.paragraph===p.start+j),"Estructura del bloque distinta: "+id(p));
  blocks.set(id(x),x);
 }
 for(const [i,x] of report.passages.entries()){
  const p=PLAN.residual[i],known=p.candidates.map(z=>z.id),additional=x.additionalCandidates?.map(z=>z.id)||[],compared=x.comparisons?.map(z=>z.id)||[];
  ensure(x.coordinate===p.coordinate&&x.category===p.category&&same(x.historicalCandidates,p.candidates)&&x.reference?.length&&x.reference.every(z=>z.coordinates.includes(p.coordinate))&&new Set([...known,...additional]).size===known.length+additional.length&&[...known,...additional].every(z=>blocks.has(z))&&same(compared,[...known,...additional]),"Cotejo incompleto: "+p.coordinate);
  ensure(p.witnesses.every(w=>x.witnesses.some(z=>z.edition===w.edition&&z.coordinate===p.coordinate&&z.sha256===w.sha256)),"Testimonio directo distinto: "+p.coordinate);
 }
 ensure(same(report.counts,dimensions(report.blocks,report.passages))&&report.counts.activated===0,"No se conserva la cobertura previa.");
 return report;
}
root.SNBDA_COR0524={SCHEMA,STAGE,PLAN,PLAN_SHA,PARENT_SHA,ensure,sha,id,plain,checkPlan,verifyParent,checkReference,markerDiagnostics,variants,dimensions,validate};
})(globalThis);
