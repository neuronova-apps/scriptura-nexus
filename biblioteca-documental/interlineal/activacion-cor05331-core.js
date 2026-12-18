"use strict";
(function(root){
const G=typeof module==="object"&&module.exports?require("./recuperacion-cor0533-core.js"):root.SNBDA_COR0533,
 PARENT_SHA=G.BASE,ACTIVE="|COR-05.3.3.1-activation-v1",SCHEMA="SN-BDA-09-COR-05.3.3.1-ACTIVATION-1",
 COLLECTION="15f42966cc45881bb7981bcf75e74087efdc5582e639e2206b0cf2c1c2730b87",
 COORD_SHA="12aa447a0629b931514938a82ea22a6e03b377143326b147af7150ce14ced886",
 EVIDENCE_SHA="1868e01ea654231248e22af04cf64d0a01b2d16b32b755a9536eef0c355cc784",ACT_SHA="8282cf58a0935daa893e011940a25712bd7f125a8577b78496b9c883bd9a115f",
 DICT_SHA="177cea0f7354815bee2bfb5e737b4b9618769aef2a13fac4614b738c3419643a",
 counts=Object.freeze({coordinates:31103,missingCoordinates:0,documents:188,markers:677840,reserveBlocks:138,reserveMarkers:1305,unlinkedNodes:504,previousComplements:2035,activated:10,hebrew:3,greek:7,pendingBefore:32272,pendingAfter:32262,morphBefore:4693,morphAfter:4683,markersResolved:10}),
 ensure=(ok,msg)=>{if(!ok)throw Error(msg)},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),sha=(P,x)=>P.sha(new TextEncoder().encode(JSON.stringify(x))),id=r=>[r.file,r.start,r.end].join(":"),hex=x=>/^[a-f0-9]{64}$/.test(x||""),
 noteFor=t=>{const a=t.external.filter(w=>w.details.morph.length===1);return a.length>=2&&new Set(a.map(w=>w.details.morph[0])).size>1?"Clasificación comparativa del interlineal. Análisis auxiliares: "+a.map(w=>w.source.edition+" "+w.details.morph[0]).join(" / ")+". Se conserva la diferencia; no se afirma equivalencia entre sistemas.":null};
async function build(P,report){
 const {reportSha256,...draft}=report;
 ensure(reportSha256===EVIDENCE_SHA&&await sha(P,draft)===EVIDENCE_SHA&&draft.schema===G.SCHEMA&&draft.collection===COLLECTION&&draft.parentActivationSha256===PARENT_SHA&&draft.coordinateActivationSha256===COORD_SHA&&draft.dictionarySha256===DICT_SHA&&Object.values(draft.checks).every(Boolean)&&draft.correctionActivated===false&&draft.noCorpusWrites===true,"El cotejo no corresponde al informe aprobado.");
 ensure(draft.reviews.length===32272&&draft.counts.candidates===10&&draft.counts.retained===32262&&draft.counts.previouslyActivated===2035&&draft.counts.coordinates===31103&&draft.counts.markers===677840&&draft.reserves.length===138&&draft.unlinked.length===504,"Inventario de cotejo incompatible.");
 const accepted=draft.reviews.filter(t=>t.decision.status==="verified-active-candidate"),entries=[],seen=new Set();
 for(const t of accepted){
  const k=G.loc(t.file,t.paragraph,t.markerNode,t.kind),w=t.internal.witnesses,d=t.decision,aux=d.sources.filter(s=>s.edition!=="LBLA-interlineal");
  ensure(!seen.has(k)&&t.kind==="morph"&&t.coordinates.length===1&&["he","grc"].includes(t.language)&&hex(t.stateSha256)&&draft.files[t.file]?.sourceSha256===t.sourceSha256&&!t.source.fields.some(f=>["morph","morphAdditional"].includes(f.kind))&&!t.source.previousComplements.some(f=>f.kind==="morph"&&!f.referenceOnly)&&draft.reviews.filter(r=>r.file===t.file&&r.paragraph===t.paragraph&&r.markerNode===t.markerNode).length===1&&G.validMorph(d.value)&&d.origin==="internal"&&t.internal.status==="verified"&&t.internal.value===d.value&&t.anchor&&w.length>=3&&new Set(w.map(s=>s.coordinates[0])).size===w.length&&w.every(s=>s.edition==="LBLA-interlineal"&&s.anchor===t.anchor&&s.value===d.value&&s.lexicalValidated&&s.coordinates.length===1&&s.coordinates[0]!==t.coordinates[0]&&draft.files[s.file]?.sourceSha256===s.sourceSha256&&s.nodes.length===1)&&same(d.sources.filter(s=>s.edition==="LBLA-interlineal"),w.slice(0,3))&&aux.length>=1&&aux.every(s=>s.code===t.anchorData.code&&t.external.some(x=>x.exact&&!x.variant&&x.details.links.length===1&&x.details.links[0]===s.code&&same({...x.source,code:s.code},s))),"Testimonio morfológico no confirmado.");
  seen.add(k);entries.push({file:t.file,paragraph:t.paragraph,markerNode:t.markerNode,marker:t.marker,language:t.language,coordinates:t.coordinates,block:t.block,sourceSha256:t.sourceSha256,kind:t.kind,stateSha256:t.stateSha256,anchor:t.anchor,anchorData:t.anchorData,internal:t.internal,external:t.external,value:d.value,sources:d.sources,origin:d.origin,note:noteFor(t)});
 }
 ensure(entries.length===10&&entries.filter(e=>e.language==="he").length===3&&entries.filter(e=>e.language==="grc").length===7&&entries.filter(e=>e.note).length===1,"Conjunto morfológico distinto.");
 return {schema:SCHEMA,collection:COLLECTION,parentActivationSha256:PARENT_SHA,coordinateActivationSha256:COORD_SHA,evidenceSha256:EVIDENCE_SHA,dictionarySha256:DICT_SHA,counts,entries};
}
async function verify(P,c,latest,parent,cert){
 ensure(c.o.m.id===COLLECTION&&c.dictionary.identity.sha256===DICT_SHA&&latest&&parent&&await sha(P,latest.cert)===COORD_SHA&&await sha(P,parent.cert)===PARENT_SHA&&latest.layer.covered.size===31103&&latest.layer.reserve.length===138&&latest.layer.reserve.reduce((s,r)=>s+r.groups,0)===1305&&latest.layer.effective.reduce((s,r)=>s+r.groups,0)===677840&&parent.cert.entries.length===2035,"Recupera primero COR-05.3.2 y las capas anteriores.");
 ensure(cert?.schema===SCHEMA&&cert.collection===COLLECTION&&cert.parentActivationSha256===PARENT_SHA&&cert.coordinateActivationSha256===COORD_SHA&&cert.evidenceSha256===EVIDENCE_SHA&&cert.dictionarySha256===DICT_SHA&&same(cert.counts,counts)&&await sha(P,cert)===ACT_SHA,"Acta de recuperación morfológica distinta.");
 const rows=new Map(latest.layer.effective.map(r=>[id(r),r])),byParagraph=new Map(),seen=new Set();
 for(const e of cert.entries){
  const r=rows.get(e.block),k=G.loc(e.file,e.paragraph,e.markerNode,e.kind);
  ensure(r&&r.file===e.file&&r.start<=e.paragraph&&r.end>=e.paragraph&&r.coords.length===1&&same(r.coords,e.coordinates)&&!seen.has(k)&&c.o.m.files[e.file]?.sha256===e.sourceSha256&&e.kind==="morph"&&G.validMorph(e.value)&&hex(e.stateSha256),"Destino de morfología no confirmado.");
  seen.add(k);const p=e.file+":"+e.paragraph,a=byParagraph.get(p)||[];a.push(e);byParagraph.set(p,a);
 }
 ensure(seen.size===10,"Complementos morfológicos incompletos.");return {cert,byParagraph};
}
async function apply(P,r,p,v,layer){
 const entries=layer?.byParagraph.get(r.file+":"+p.ordinal);if(!entries)return v;
 const by=new Map(entries.map(e=>[e.markerNode,e])),seen=new Set(),items=[];
 for(const g of v.items){
  const e=by.get(g.markerNode);if(!e){items.push(g);continue}
  ensure(id(r)===e.block&&same(r.coords,e.coordinates)&&g.marker===e.marker&&g.language===e.language&&await sha(P,G.state(g))===e.stateSha256&&!g.fields.some(f=>["morph","morphAdditional"].includes(f.kind))&&!(g.correction?.complements||[]).some(f=>f.kind==="morph"&&!f.referenceOnly),"El marcador ya contiene morfología o la fuente ha cambiado.");
  const f={kind:"morph",value:e.value,sources:e.sources,referenceOnly:false,origin:"internal",provenance:"COR-05.3.3.1",system:"LBLA-interlineal",...(e.note?{note:e.note}:{})},old=g.correction||{},reservation=old.reservation?{...old.reservation,missing:old.reservation.missing.filter(k=>k!=="morph")}:null;
  items.push({...g,correction:{...old,complements:[...(old.complements||[]),f],reservation:reservation?.missing.length?reservation:null}});seen.add(g.markerNode);
 }
 ensure(seen.size===entries.length,"Marcador morfológico ausente.");return {...v,items};
}
async function readActive(key,c,T,P,C,latest,parent){
 const binding=c.o.m.id+ACTIVE,record=await T.read(binding);if(!record)return null;
 ensure(record.digest===ACT_SHA,"Acta local morfológica distinta.");return verify(P,c,latest,parent,await T.unseal(key,binding,record));
}
const api={PARENT_SHA,ACTIVE,SCHEMA,COLLECTION,COORD_SHA,EVIDENCE_SHA,DICT_SHA,ACT_SHA,counts,build,verify,apply,readActive,sha};
if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA_COR05331_ACT=api;
})(globalThis);
