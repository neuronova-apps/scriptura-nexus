"use strict";
(function(root){
const G=typeof module==="object"&&module.exports?require("./segmentacion-cor05332-core.js"):root.SNBDA_COR05332;
const EVIDENCE_SHA="7cc680311e9c43f4e63e9f06a75e2fc4594459f0afa86471cfd9c55b57cc2037",ACT_SHA="46142b23d94bc5d8a53fee90d39e0bd775ab81769dbc421dd188e87e0c89ed23",PARENT_SHA=G.PARENT,ACTIVE="|COR-05.3.3.2-activation-v1",SCHEMA="SN-BDA-09-COR-05.3.3.2-ACTIVATION-1",COLLECTION="15f42966cc45881bb7981bcf75e74087efdc5582e639e2206b0cf2c1c2730b87",COORD_SHA="12aa447a0629b931514938a82ea22a6e03b377143326b147af7150ce14ced886",DICT_SHA="177cea0f7354815bee2bfb5e737b4b9618769aef2a13fac4614b738c3419643a";
const ensure=(x,m)=>{if(!x)throw Error(m)},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),sha=(P,x)=>P.sha(new TextEncoder().encode(JSON.stringify(x))),id=r=>[r.file,r.start,r.end].join(":"),loc=e=>[e.file,e.paragraph,e.markerNode].join(":"),hex=x=>/^[a-f0-9]{64}$/.test(x||"");
async function build(P,report){
 const {reportSha256,...draft}=report;
 ensure(reportSha256===EVIDENCE_SHA&&await sha(P,draft)===EVIDENCE_SHA&&draft.schema===G.SCHEMA&&draft.collection===COLLECTION&&draft.parentActivationSha256===PARENT_SHA&&draft.coordinateActivationSha256===COORD_SHA&&draft.dictionarySha256===DICT_SHA&&draft.planSha256===G.PLAN_SHA&&Object.values(draft.checks).every(Boolean)&&!draft.correctionActivated&&draft.noCorpusWrites,"Informe privado distinto del cotejo aprobado.");
 ensure(draft.reviews.length===4683&&draft.counts.candidates===203&&draft.counts.retained===4480&&draft.counts.totalPending===32262&&draft.stats.markers===677840,"Inventario de cotejo incompatible.");
 const entries=draft.reviews.filter(t=>t.decision.status==="candidate").map(t=>({...t}));
 ensure(entries.length===203&&new Set(entries.map(loc)).size===203&&entries.every(e=>e.kind==="morph"&&e.coordinates.length===1&&G.valid(e.decision.value)&&e.decision.origin==="internal"&&!e.decision.referenceOnly&&e.internal.witnesses.length>=5&&hex(e.stateSha256)&&draft.files[e.file].sourceSha256===e.sourceSha256),"Candidatos morfológicos incompatibles.");
 return {schema:SCHEMA,collection:COLLECTION,parentActivationSha256:PARENT_SHA,coordinateActivationSha256:COORD_SHA,dictionarySha256:DICT_SHA,evidenceSha256:EVIDENCE_SHA,entries};
}
async function verify(P,c,latest,parent,cert){
 ensure(c.o.m.id===COLLECTION&&c.dictionary.identity.sha256===DICT_SHA&&latest&&parent&&await sha(P,latest.cert)===COORD_SHA&&await sha(P,parent.cert)===PARENT_SHA&&latest.layer.covered.size===31103,"Recupera primero COR-05.3.3.1 y las capas anteriores.");
 ensure(cert?.schema===SCHEMA&&await sha(P,cert)===ACT_SHA,"Acta morfológica distinta.");
 const rows=new Map(latest.layer.effective.map(r=>[id(r),r])),byParagraph=new Map(),seen=new Set();
 for(const e of cert.entries){const r=rows.get(e.block),k=loc(e);ensure(r&&r.file===e.file&&r.start<=e.paragraph&&r.end>=e.paragraph&&same(r.coords,e.coordinates)&&!seen.has(k)&&c.o.m.files[e.file]?.sha256===e.sourceSha256,"Destino documental distinto.");seen.add(k);const p=e.file+":"+e.paragraph,a=byParagraph.get(p)||[];a.push(e);byParagraph.set(p,a)}
 ensure(seen.size===203,"Complementos incompletos.");return {cert,byParagraph};
}
async function apply(P,r,p,v,layer){
 const entries=layer?.byParagraph.get(r.file+":"+p.ordinal);if(!entries)return v;
 const by=new Map(entries.map(e=>[e.markerNode,e])),seen=new Set(),items=[];
 const G3=typeof module==="object"&&module.exports?require("./recuperacion-cor0533-core.js"):root.SNBDA_COR0533;
 for(const g of v.items){const e=by.get(g.markerNode);if(!e){items.push(g);continue}
 ensure(id(r)===e.block&&same(r.coords,e.coordinates)&&g.marker===e.marker&&g.language===e.language&&await sha(P,G3.state(g))===e.stateSha256&&!g.fields.some(f=>["morph","morphAdditional"].includes(f.kind))&&!(g.correction?.complements||[]).some(f=>f.kind==="morph"&&!f.referenceOnly),"Marcador modificado o morfología ya presente.");
 const f={kind:"morph",value:e.decision.value,sources:e.decision.sources,referenceOnly:false,origin:"internal",provenance:"COR-05.3.3.2",system:"LBLA-interlineal"},old=g.correction||{},reservation=old.reservation?{...old.reservation,missing:old.reservation.missing.filter(k=>k!=="morph")}:null;
 items.push({...g,correction:{...old,complements:[...(old.complements||[]),f],reservation:reservation?.missing.length?reservation:null}});seen.add(g.markerNode)}
 ensure(seen.size===entries.length,"Marcador morfológico ausente.");return {...v,items};
}
async function readActive(key,c,T,P,C,latest,parent){const binding=c.o.m.id+ACTIVE,record=await T.read(binding);if(!record)return null;ensure(record.digest===ACT_SHA,"Acta local distinta.");return verify(P,c,latest,parent,await T.unseal(key,binding,record))}
const api={EVIDENCE_SHA,ACT_SHA,PARENT_SHA,ACTIVE,SCHEMA,COLLECTION,COORD_SHA,DICT_SHA,build,verify,apply,readActive,sha};
if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA_COR05332_ACT=api;
})(globalThis);
