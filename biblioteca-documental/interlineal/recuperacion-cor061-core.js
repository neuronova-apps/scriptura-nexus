"use strict";
(function(root){
const G=typeof module==="object"&&module.exports?require("./recuperacion-cor0533-core.js"):root.SNBDA_COR0533,
 S=typeof module==="object"&&module.exports?require("./segmentacion-cor05332-core.js"):root.SNBDA_COR05332,
 PARENT=typeof module==="object"&&module.exports?require("./activacion-cor05332-core.js"):root.SNBDA_COR05332_ACT;
const SCHEMA="SN-BDA-09-COR-06.1-ACTIVATION-1",ACTIVE="|COR-06.1-activation-v1",EVIDENCE="1868e01ea654231248e22af04cf64d0a01b2d16b32b755a9536eef0c355cc784",BASE=Object.freeze({surface:0,surfaceTranslit:13046,lemma:222,lemmaTranslit:222,morph:4480,strong:14089}),KINDS=Object.keys(BASE);
const ensure=(x,m)=>{if(!x)throw Error(m)},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),sha=(P,x)=>P.sha(new TextEncoder().encode(JSON.stringify(x))),id=r=>[r.file,r.start,r.end].join(":"),loc=t=>[t.file,t.paragraph,t.markerNode,t.kind].join(":"),markerLoc=t=>[t.file,t.paragraph,t.markerNode].join(":"),hex=x=>/^[a-f0-9]{64}$/.test(x||""),txt=s=>String(s??"").trim().normalize("NFC"),lexOK=x=>["exact","normalized"].includes(x);
function descriptor(g){const d=G.describe(g,S.strict);return {...d,strictSurface:S.strict(d.surface,d.language),strictLemma:S.strict(d.lemma,d.language)}}
function signature(d,k){
 const l=d.language,f=d.strictSurface,m=d.strictLemma,c=d.code,a=d.absence;
 if(!["he","arc","grc"].includes(l)||!f||d.codes.length>1||(d.codes.length&&!c)||a&&c)return null;
 let p;
 // Transliterations depend on the written form, not an assigned Strong. Preserve
 // accent and vowel marks in the signature, including Hebrew stress marks.
 if(k==="surfaceTranslit")p=[txt(d.surface)];
 if(k==="lemmaTranslit"&&m)p=[txt(d.lemma)];
 if(k==="lemma"&&c&&G.validMorph(d.morph))p=[f,c,d.morph];
 if(k==="strong"&&m&&G.validMorph(d.morph))p=[f,m,d.morph];
 if(k==="morph"&&m&&c)p=[f,m,c];
 return p?JSON.stringify([l,k,...p]):null;
}
function newIndex(keys){return new Map([...keys].filter(Boolean).map(k=>[k,{value:null,conflict:false,observations:0,witnesses:[]}]))}
function observe(index,g,d,k,source,compare){
 const key=signature(d,k);if(!key||source.coordinates.length!==1)return;
 if(k==="lemmaTranslit"&&!index.has(key)&&g.fields.some(f=>f.kind===k))index.set(key,{value:null,conflict:false,observations:0,witnesses:[]});
 const a=index.get(key);if(!a)return;
 const z=G.donor(g,d,k,S.strict,compare);
 // No inferred or previously added complement is used as a donor.
 if(!z)return;if(z.ambiguous){a.conflict=true;return}
 if(k==="strong"||k==="lemma"||k==="morph"){if(!z.lexicalValidated){a.conflict=true;return}}
 if(a.value!==null&&a.value!==z.value)a.conflict=true;else a.value=z.value;
 a.observations++;
 if(a.witnesses.length<8&&!a.witnesses.some(w=>w.coordinates[0]===source.coordinates[0]))a.witnesses.push({edition:"LBLA-interlineal",...source,markerNode:g.markerNode,nodes:z.nodes});
}
function decide(t,d,idx,ws,compare){
 const k=t.kind,a=idx.get(signature(d,k)),w=a?.witnesses.filter(x=>x.coordinates[0]!==t.coordinates[0])||[],hold=reason=>({reason}),take=(value,sources,reason,origin="internal",system="LBLA-interlineal")=>({value,sources,reason,origin,system});
 if(t.coordinates.length!==1||!d.strictSurface||d.codes.length>1||d.codes.length&&!d.code)return hold("reserva-o-ancla-ambigua");
 if(a?.conflict)return hold("testigos-exactos-en-conflicto");
 const usable=ws.filter(x=>x.whole&&x.exact&&!x.variant&&x.codes.length===1&&G.validCode(x.codes[0],d.language)&&hex(x.source?.sha256)),codes=new Set(usable.map(x=>x.codes[0]));
 if(codes.size>1||d.code&&codes.size&&!codes.has(d.code))return hold("strong-auxiliar-en-conflicto");
 const matched=usable.filter(x=>x.codes[0]===d.code),eds=new Set(usable.map(x=>x.source.edition));
 if(k==="surfaceTranslit"||k==="lemmaTranslit"){
  if(w.length>=3&&G.validTranslit(a.value))return take(a.value,w.slice(0,3),"transliteracion-documental-de-forma-exacta");
  return hold("transliteracion-no-corroborada");
 }
 if(k==="lemma"){
  if(d.code&&w.length>=3&&a.value&&S.strict(a.value,d.language)&&lexOK(compare(d.code,a.value)))return take(a.value,w.slice(0,3),"lema-documental-de-forma-y-morfologia-exactas");
  return hold("lema-no-corroborado");
 }
 if(k==="strong"){
  if(d.absence||d.code||!d.strictLemma)return hold("strong-no-aplicable-o-lema-ausente");
  const code=[...codes][0],donor=a?.value;
  if(code&&donor&&code!==donor)return hold("strong-documental-en-conflicto");
  if(code&&eds.size>=2&&lexOK(compare(code,d.lemma)))return take(code,usable.map(x=>({...x.source,code})),"dos-ediciones-alineadas-y-lema","external",null);
  if(donor&&G.validCode(donor,d.language)&&lexOK(compare(donor,d.lemma))&&((code===donor&&w.length>=3)||(!code&&w.length>=5&&new Set(w.map(x=>x.file)).size>=2)))return take(donor,w.slice(0,code?3:5).concat(usable.map(x=>({...x.source,code:donor}))),"strong-documental-de-forma-lema-y-morfologia-exactos");
  return hold("strong-no-corroborado");
 }
 if(k==="morph"&&d.code&&d.strictLemma&&lexOK(compare(d.code,d.lemma))){
  if(w.length>=5&&G.validMorph(a.value)&&(matched.length||S.inv(a.value)))return take(a.value,w.slice(0,5).concat(matched.map(x=>({...x.source,code:d.code}))),"morfologia-documental-con-ancla-exacta");
  const ms=matched.filter(x=>x.system&&x.morph.length===1&&G.validMorph(x.morph[0])),variants=new Set(ms.map(x=>JSON.stringify([x.system,x.morph[0]])));
  if(variants.size===1&&new Set(ms.map(x=>x.source.edition)).size>=2){const [system,value]=JSON.parse([...variants][0]);if(!a?.value||a.value===value)return take(value,ms.map(x=>({...x.source,code:d.code,system})),"morfologia-auxiliar-mismo-sistema","external",system)}
 }
 return hold("campo-no-corroborado");
}
async function inventory(P,report,previous,parent){
 const {reportSha256,...draft}=report;
 ensure(reportSha256===EVIDENCE&&await sha(P,draft)===EVIDENCE&&draft.counts.unresolvedSlots===32272&&draft.reviews.length===32272,"Selecciona el cotejo privado COR-05.3.3 original.");
 ensure(previous?.cert?.entries.length===10&&parent?.cert?.entries.length===203&&await sha(P,parent.cert)===PARENT.ACT_SHA,"Faltan activaciones anteriores.");
 const activated=new Set([...previous.cert.entries,...parent.cert.entries].map(loc)),reviews=draft.reviews.filter(t=>!activated.has(loc(t))),counts=Object.fromEntries(KINDS.map(k=>[k,0]));
 for(const t of reviews)counts[t.kind]++;
 ensure(reviews.length===32059&&new Set(reviews.map(loc)).size===32059&&same(counts,BASE),"Inventario residual distinto.");return reviews;
}
function validValue(e){if(typeof e.value!=="string"||!e.value.trim())return false;return e.kind==="strong"?G.validCode(e.value,e.language):e.kind==="morph"?G.validMorph(e.value):e.kind==="lemma"?Boolean(S.strict(e.value,e.language)):["surfaceTranslit","lemmaTranslit"].includes(e.kind)&&G.validTranslit(e.value)}
function makeEntry(t,g,decision,stateSha256){return {file:t.file,paragraph:t.paragraph,markerNode:t.markerNode,marker:g.marker,language:g.language,kind:t.kind,coordinates:t.coordinates,block:t.block,sourceSha256:t.sourceSha256,stateSha256,...decision}}
function complement(g,e){
 const old=g.correction||{},reservation=old.reservation?{...old.reservation,missing:old.reservation.missing.filter(k=>k!==e.kind)}:null;
 ensure(KINDS.includes(e.kind)&&validValue(e)&&!g.fields.some(f=>f.kind===e.kind||e.kind==="morph"&&f.kind==="morphAdditional")&&!(old.complements||[]).some(f=>f.kind===e.kind&&!f.referenceOnly)&&!(e.kind==="strong"&&old.absence),"Campo anterior o ausencia documentada: no se sustituye.");
 const f={kind:e.kind,value:e.value,...(e.kind==="strong"?{code:e.value}:{}),sources:e.sources,referenceOnly:false,origin:e.origin,provenance:"COR-06.1",system:e.system,note:"Complemento contrastado; se conserva el documento original."};
 return {...g,correction:{...old,complements:[...(old.complements||[]),f],reservation:reservation?.missing.length?reservation:null}};
}
async function apply(P,r,p,v,layer){
 const es=layer?.byParagraph.get(r.file+":"+p.ordinal);if(!es)return v;
 const by=new Map();for(const e of es){const a=by.get(e.markerNode)||[];a.push(e);by.set(e.markerNode,a)}
 let seen=0;const items=[];
 for(const g of v.items){const group=by.get(g.markerNode);if(!group){items.push(g);continue}
  const hash=await sha(P,G.state(g));let updated=g;
  for(const e of group){ensure(e.block===id(r)&&same(e.coordinates,r.coords)&&e.marker===g.marker&&e.language===g.language&&hash===e.stateSha256,"Marcador residual modificado.");updated=complement(updated,e);seen++}items.push(updated);
 }
 ensure(seen===es.length,"Destino ausente.");return {...v,items};
}
async function verify(P,c,latest,parent,cert){
 ensure(parent&&await sha(P,parent.cert)===PARENT.ACT_SHA&&c.o.m.id===PARENT.COLLECTION&&c.dictionary.identity.sha256===PARENT.DICT_SHA&&latest?.layer.covered.size===31103,"Restaura COR-05.3.3.2 antes de continuar.");
 ensure(cert?.schema===SCHEMA&&cert.collection===PARENT.COLLECTION&&cert.parentActivationSha256===PARENT.ACT_SHA&&cert.evidenceSha256===EVIDENCE&&cert.dictionarySha256===PARENT.DICT_SHA&&Array.isArray(cert.entries)&&cert.entries.length>0&&cert.entries.length<=32059,"Respaldo COR-06.1 incompatible.");
 const rows=new Map(latest.layer.effective.map(r=>[id(r),r])),byParagraph=new Map(),seen=new Set(),recovered=Object.fromEntries(KINDS.map(k=>[k,0]));
 for(const e of cert.entries){const r=rows.get(e.block),k=loc(e);ensure(r&&r.file===e.file&&r.start<=e.paragraph&&r.end>=e.paragraph&&e.coordinates.length===1&&same(r.coords,e.coordinates)&&!seen.has(k)&&c.o.m.files[e.file]?.sha256===e.sourceSha256&&hex(e.stateSha256)&&validValue(e)&&["internal","external"].includes(e.origin)&&Array.isArray(e.sources)&&e.sources.length>=2&&e.sources.every(s=>s.edition==="LBLA-interlineal"?c.o.m.files[s.file]?.sha256===s.sourceSha256:hex(s.sha256)),"Complemento o testimonio inválido.");seen.add(k);recovered[e.kind]++;const p=e.file+":"+e.paragraph,a=byParagraph.get(p)||[];a.push(e);byParagraph.set(p,a)}
 ensure(KINDS.every(k=>recovered[k]<=BASE[k])&&same(recovered,cert.stats.recoveredBySlot)&&same(cert.stats.remainingBySlot,Object.fromEntries(KINDS.map(k=>[k,BASE[k]-recovered[k]])))&&cert.stats.markersAudited===677840&&cert.stats.documentsOpened===188&&cert.stats.pendingFields===32059-cert.entries.length&&cert.stats.pendingMarkers===28062-cert.stats.resolvedMarkers&&cert.stats.resolvedMarkers>=0&&cert.stats.resolvedMarkers<=cert.entries.length&&cert.stats.resolvedMarkers<=28062&&cert.stats.primaryCoveragePercent===100*(677840-cert.stats.pendingMarkers)/677840,"Saldo incoherente.");
 return {cert,byParagraph};
}
async function readActive(key,c,T,P,latest,parent){const binding=c.o.m.id+ACTIVE,record=await T.read(binding);if(!record)return null;const cert=await T.unseal(key,binding,record);ensure(await sha(P,cert)===record.digest,"Huella local distinta.");return verify(P,c,latest,parent,cert)}
const api={SCHEMA,ACTIVE,EVIDENCE,BASE,KINDS,descriptor,signature,newIndex,observe,decide,inventory,makeEntry,complement,apply,verify,readActive,sha,loc,markerLoc};
if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA_COR061=api;
})(globalThis);
