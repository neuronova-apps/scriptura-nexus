"use strict";
(function(root){
const ACTIVE="|COR-05.3.2-activation-v1",SCHEMA="SN-BDA-09-COR-05.3.2-ACTIVATION-1",COLLECTION="15f42966cc45881bb7981bcf75e74087efdc5582e639e2206b0cf2c1c2730b87",PARENT_SHA="12aa447a0629b931514938a82ea22a6e03b377143326b147af7150ce14ced886",UNIFIED_SHA="c5f0a3c2220aac24db2799a4a0ef37ff7c6d3a9b771c8f77daa966ae7cc8756c",DIAGNOSTIC_SHA="5e22bc51788dfd6adaf7d360ecf4e1142b6cb725f35cf501ca9084689e956139",PLAN_SHA="925f2a99aaa3e1121b4c2d19be524cfb599687e6b2b01ef93eb67b4c1073017b",EVIDENCE_SHA="c7954847928fb0edc0b6947170c742d063fae191b1344ac816d27d4ab7f012b8",ACT_SHA="7785dc535b5dc77a2c988ab1a6b3fe44cb6f921bcf9259c609ec5dce046b343b";
const ensure=(x,m)=>{if(!x)throw Error(m)},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),sha=(P,x)=>P.sha(new TextEncoder().encode(JSON.stringify(x))),id=r=>[r.file,r.start,r.end].join(":"),loc=(f,p,n)=>[f,p,n].join(":"),
 fields=g=>g.fields.map(x=>({kind:x.kind,node:x.node,lang:x.lang,text:x.text,code:x.code||null})),
 validValue=x=>typeof x==="string"&&x===x.trim().normalize("NFC")&&x.length>0&&x.length<=200&&/[\p{Script=Latin}ʾʿ]/u.test(x)&&!/[\p{Script=Hebrew}\p{Script=Greek}\p{N}]/u.test(x),
 counts=Object.freeze({coordinates:31103,missingCoordinates:0,markers:677840,reserveBlocks:138,reserveMarkers:1305,candidates:2038,activated:2035,internal:2030,external:5,reserveCandidates:3,unlinkedNodes:504,linkedNodes:0,documentaryDuplicates:22,separatePsalmTitles:116});
async function build(P,report){
 const {reportSha256,...draft}=report;
 ensure(reportSha256===EVIDENCE_SHA&&await sha(P,draft)===EVIDENCE_SHA&&draft.schema==="SN-BDA-09-COR-05.3.2-EVIDENCE-1"&&draft.collection===COLLECTION&&draft.diagnosticSha256===DIAGNOSTIC_SHA&&draft.planSha256===PLAN_SHA&&draft.parentActivationSha256===PARENT_SHA&&draft.unifiedSha256===UNIFIED_SHA&&Object.values(draft.checks).every(x=>x===true)&&draft.readerChanged===false&&draft.correctionActivated===false&&draft.noCorpusWrites===true,"El archivo de cotejo no coincide con el informe revisado.");
 ensure(draft.complements.length===2038&&draft.reserves.length===138&&draft.unlinked.length===504&&draft.unlinked.every(n=>!n.linked&&!n.containing&&!n.candidates.length)&&draft.reserves.filter(x=>x.classification==="boundary-duplicate-confirmed"&&x.comparison.some(c=>c.exactCopy)).length===7&&draft.reserves.filter(x=>x.classification==="prior-duplicate-retained").length===15&&draft.reserves.filter(x=>x.classification==="separate-psalm-title").length===116,"Reservas no conciliadas.");
 const entries=[],seen=new Set(),reserved=[];
 for(const t of draft.complements){
  const k=loc(t.file,t.paragraph,t.markerNode);ensure(!seen.has(k)&&t.kind==="surfaceTranslit"&&validValue(t.value)&&t.source?.marker===t.marker&&t.source.markerNode===t.markerNode&&t.source.language===t.language&&t.source.missing.includes(t.kind)&&!t.source.fields.some(f=>f.kind===t.kind)&&draft.files[t.file]?.sourceSha256===t.sourceSha256,"Candidato lingüístico incompatible.");seen.add(k);
  if(t.origin==="internal"){
   ensure(t.anchor&&t.internalStatus==="verified"&&t.sources.length>=3&&new Set(t.sources.flatMap(s=>s.coordinates)).size>=3&&t.verifiedDonors.length===t.sources.length&&t.sources.every((s,i)=>{const d=t.verifiedDonors[i];return s.edition==="LBLA-interlineal"&&d&&s.file===d.file&&s.paragraph===d.paragraph&&s.markerNode===d.markerNode&&same(s.coordinates,d.coordinates)&&same(s.nodes,d.nodes)&&d.anchor===t.anchor&&d.value===t.value&&d.coordinates.length===1&&!d.coordinates.some(c=>t.coordinates.includes(c))&&draft.files[d.file]?.sourceSha256===d.sourceSha256}),"Testimonios documentales no confirmados.");
  }else ensure(t.origin==="external"&&t.externalStatus==="verified"&&t.external?.status==="verified"&&t.external.value===t.value&&t.sources.length>0&&t.sources.every(s=>s.edition==="TAHOT"&&t.external.sources.some(x=>["edition","book","chapter","verse","verseId","tokenIndex","sha256","alignment"].every(k=>s[k]===x[k])))&&t.internalStatus!=="conflict","Testimonio auxiliar no confirmado.");
  if(!t.coordinates.length){ensure(t.decision==="verified-reserve-candidate","Candidato de reserva incompatible.");reserved.push(k);continue}
  ensure(t.coordinates.length===1&&t.decision==="verified-active-candidate","Candidato activo no confirmado.");
  entries.push({file:t.file,paragraph:t.paragraph,markerNode:t.markerNode,marker:t.marker,language:t.language,coordinates:t.coordinates,block:t.block,sourceSha256:t.sourceSha256,kind:t.kind,value:t.value,sources:t.sources,origin:t.origin,anchor:t.anchor,fieldsSha256:await sha(P,t.source.fields)});
 }
 ensure(entries.length===2035&&entries.filter(e=>e.origin==="internal").length===2030&&entries.filter(e=>e.origin==="external").length===5&&reserved.length===3,"Cantidad de complementos distinta.");
 return {schema:SCHEMA,collection:COLLECTION,parentActivationSha256:PARENT_SHA,unifiedSha256:UNIFIED_SHA,diagnosticSha256:DIAGNOSTIC_SHA,planSha256:PLAN_SHA,evidenceSha256:EVIDENCE_SHA,counts,entries};
}
async function verify(P,c,latest,cert){
 ensure(c.o.m.id===COLLECTION&&latest&&await sha(P,latest.cert)===PARENT_SHA&&latest.layer.covered.size===31103&&latest.layer.reserve.length===138&&latest.layer.reserve.reduce((s,r)=>s+r.groups,0)===1305&&latest.layer.effective.reduce((s,r)=>s+r.groups,0)===677840,"Recupera primero COR-05.2.4 y su línea base.");
 ensure(cert?.schema===SCHEMA&&cert.collection===COLLECTION&&cert.parentActivationSha256===PARENT_SHA&&cert.evidenceSha256===EVIDENCE_SHA&&cert.planSha256===PLAN_SHA&&cert.unifiedSha256===UNIFIED_SHA&&same(cert.counts,counts)&&await sha(P,cert)===ACT_SHA,"Huella de activación no corresponde al cotejo aprobado.");
 const rows=new Map(latest.layer.effective.map(r=>[id(r),r])),byParagraph=new Map(),seen=new Set();
 for(const e of cert.entries){
  const r=rows.get(e.block),k=loc(e.file,e.paragraph,e.markerNode);
  ensure(r&&r.file===e.file&&r.start<=e.paragraph&&r.end>=e.paragraph&&r.coords.length===1&&same(e.coordinates,r.coords)&&!seen.has(k)&&c.o.m.files[e.file]?.sha256===e.sourceSha256&&e.kind==="surfaceTranslit"&&validValue(e.value)&&/^[a-f0-9]{64}$/.test(e.fieldsSha256),"Destino de complemento no confirmado.");seen.add(k);
  const p=e.file+":"+e.paragraph,a=byParagraph.get(p)||[];a.push(e);byParagraph.set(p,a);
 }
 ensure(seen.size===counts.activated,"Complementos de activación incompletos.");
 return {cert,byParagraph};
}
async function apply(P,r,p,v,layer){
 const entries=layer?.byParagraph.get(r.file+":"+p.ordinal);if(!entries)return v;
 const by=new Map(entries.map(e=>[e.markerNode,e])),seen=new Set(),items=[];
 for(const g of v.items){
  const e=by.get(g.markerNode);if(!e){items.push(g);continue}
  ensure(id(r)===e.block&&same(r.coords,e.coordinates)&&g.marker===e.marker&&g.language===e.language&&await sha(P,fields(g))===e.fieldsSha256&&!g.fields.some(f=>f.kind===e.kind)&&!(g.correction?.complements||[]).some(f=>f.kind===e.kind&&!f.referenceOnly),"El marcador ya contiene el campo o su fuente ha cambiado.");
  const f={kind:e.kind,value:e.value,sources:e.sources,referenceOnly:false,origin:e.origin,provenance:"COR-05.3.2"};
  const old=g.correction||{},reservation=old.reservation?{...old.reservation,missing:old.reservation.missing.filter(k=>k!==e.kind)}:null;
  items.push({...g,correction:{...old,complements:[...(old.complements||[]),f],reservation:reservation?.missing.length?reservation:null}});seen.add(g.markerNode);
 }
 ensure(seen.size===entries.length,"Marcador de complemento ausente.");
 return {...v,items};
}
async function readActive(key,c,T,P,C,latest){
 const binding=c.o.m.id+ACTIVE,record=await T.read(binding);if(!record)return null;
 ensure(record.digest===ACT_SHA,"Acta local de complementos incompatible.");
 return verify(P,c,latest,await T.unseal(key,binding,record));
}
const api={ACTIVE,SCHEMA,COLLECTION,PARENT_SHA,UNIFIED_SHA,DIAGNOSTIC_SHA,PLAN_SHA,EVIDENCE_SHA,ACT_SHA,counts,build,verify,apply,readActive,fields,sha};
if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA_COR0532_ACT=api;
})(globalThis);
