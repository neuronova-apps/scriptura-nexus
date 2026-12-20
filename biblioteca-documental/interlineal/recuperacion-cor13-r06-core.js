"use strict";
(function(root){
const node=typeof module==="object"&&module.exports,
 R=node?require("./recuperacion-cor13-r05-core.js"):root.SNBDA_COR13_R05,
 G=node?require("./recuperacion-cor0533-core.js"):root.SNBDA_COR0533,
 M=node?require("./recuperacion-cor061-core.js"):root.SNBDA_COR061;
const SCHEMA="SN-BDA-09-COR-13-R06-ACTIVATION-1",ACTIVE="|COR-13-R06-activation-v1",PARENT_SHA="e3e269e719edf610fb88e3727774e2d941b3df71f29c62ee153edae3f6f2f198",BASE={surface:0,surfaceTranslit:0,lemma:0,lemmaTranslit:3,morph:1,strong:1},KINDS=Object.keys(BASE),SYSTEM="SN-R06 romanización léxica",ensure=(x,m)=>{if(!x)throw Error(m)},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),blank=()=>Object.fromEntries(KINDS.map(k=>[k,0])),{sha,loc,markerLoc,descriptor,makeEntry,dictIndex}=R;
const targets={"27:184:3":["DEU.12.28","שמר"],"44:128:3":["DEU.12.28","שמר"],"143:219:198":["EZK.36.27","תשמרו"],"140:193:121":["EZK.18.10","אח"]};
const key=t=>[t.file,t.paragraph,t.markerNode].join(":"),letters=s=>String(s||"").normalize("NFD").replace(/\p{M}/gu,"").trim().replace(/\s+(?:1|I)$/u,""),hex=s=>/^[a-f0-9]{64}$/.test(s||"");
const LEX="https://www.blueletterbible.org/lexicon/h8104/kjv/wlc/0-3/",EZK="https://www.aionianbible.org/Bibles/Hebrew---Hebrew-STEPBible/Ezekiel/36/27",BDB="https://www2.mf.no/dokumenter/studier/eksamen/BDB.pdf#page=129",WLC="https://scripturecode.org/bible/ezekiel/18/10";
const TEXTUAL="variante-textual-EZK-18-10-BDB-dittografia-posible; H251 es una asignación de referencia controvertida, no una identificación léxica definitiva";
function scope(t){const a=targets[key(t)];return a&&same(t.coordinates,[a[0]])&&(a[0]==="EZK.18.10"?["morph","strong"].includes(t.kind):t.kind==="lemmaTranslit")}
function sources(t,d){return [{edition:"LBLA-interlineal",file:t.file,paragraph:t.paragraph,markerNode:t.markerNode,coordinates:t.coordinates,sourceSha256:t.sourceSha256},{edition:"Strong H8104 / lema vocalizado",alignment:"canonical-lemma-r06",url:LEX,reference:t.coordinates[0],occurrenceUrl:t.coordinates[0]==="EZK.36.27"?EZK:LEX,sourceForm:d.surface,lemma:"שָׁמַר",code:"H8104"}]}
function decide(t,g,d,dict){
 const hold=reason=>({reason});
 if(!scope(t)||d.language!=="he"||letters(d.surface)!==targets[key(t)][1])return hold("ancla-residual-no-conciliada-r06");
 if(t.coordinates[0]==="EZK.18.10")return hold(TEXTUAL);
 if(g.fields.some(f=>f.kind===t.kind)||(g.correction?.complements||[]).some(f=>f.kind===t.kind&&!f.referenceOnly))return hold("campo-previo-preservado");
 if(letters(d.lemma)!=="שמר"||d.codes.length!==1||d.codes[0]!=="H8104"||d.absence||!dict.entries.H8104?.length)return hold("lema-o-codigo-no-conciliado-r06");
 return {value:"šāmar",reason:"romanizacion-canonica-H8104-r06",origin:"reconstructed",system:SYSTEM,sources:sources(t,d)};
}
function complement(g,e){const d=descriptor(g,true),candidate=decide(e,g,d,{entries:{H8104:[true]}});ensure(candidate.value===e.value&&candidate.value&&same(candidate.sources,e.sources)&&candidate.origin===e.origin&&candidate.reason===e.reason&&candidate.system===e.system,"Romanización no reproducible.");const out=M.complement(g,e),f=out.correction.complements.at(-1);f.provenance="COR-13-R06";f.note="Romanización del lema hebreo H8104 según su vocalización léxica; no es una transcripción documental LBLA. Fuente: "+LEX;return out;}
async function apply(P,r,p,v,layer){const es=layer?.byParagraph.get(r.file+":"+p.ordinal);if(!es)return v;let count=0;const items=[];for(const g of v.items){const e=es.find(e=>e.markerNode===g.markerNode);if(!e){items.push(g);continue}ensure(e.stateSha256===await sha(P,G.state(g))&&e.block===[r.file,r.start,r.end].join(":")&&same(e.coordinates,r.coords)&&e.marker===g.marker&&e.language===g.language,"Marcador modificado.");items.push(complement(g,e));count++;}ensure(count===es.length,"Destino ausente.");return {...v,items}}
async function verify(P,c,latest,parent,cert){
 ensure(parent&&await sha(P,parent.cert)===PARENT_SHA&&parent.cert.reservations.length===5,"Activa primero COR-13-R05.");
 ensure(cert?.schema===SCHEMA&&cert.collection===c.o.m.id&&cert.parentActivationSha256===PARENT_SHA&&cert.dictionarySha256===c.dictionary.identity.sha256&&Array.isArray(cert.entries)&&Array.isArray(cert.reservations),"Respaldo incompatible.");
 const expected=new Map(parent.cert.reservations.map(t=>[loc(t),t])),seen=new Set(),markers=new Set(),all=new Set(),resolved=blank(),remaining=blank(),byParagraph=new Map();
 for(const e of [...cert.entries,...cert.reservations]){const k=loc(e),t=expected.get(k);ensure(t&&scope(e)&&!seen.has(k)&&e.block===t.block&&same(e.coordinates,t.coordinates)&&e.language===t.language&&e.sourceSha256===t.sourceSha256&&e.sourceSha256===c.o.m.files[e.file]?.sha256&&hex(e.stateSha256),"Campo ajeno a R05.");seen.add(k);all.add(markerLoc(e))}
 for(const e of cert.entries){const d={surface:e.sources?.[1]?.sourceForm};ensure(e.kind==="lemmaTranslit"&&e.value==="šāmar"&&e.origin==="reconstructed"&&e.system===SYSTEM&&e.reason==="romanizacion-canonica-H8104-r06"&&letters(d.surface)===targets[key(e)][1]&&same(e.sources,sources(e,d))&&c.dictionary.pack.entries.H8104?.length,"Evidencia inválida.");resolved[e.kind]++;const k=e.file+":"+e.paragraph,a=byParagraph.get(k)||[];a.push(e);byParagraph.set(k,a)}
 for(const e of cert.reservations){ensure(typeof e.reason==="string"&&e.reason&&(!["morph","strong"].includes(e.kind)||e.reason===TEXTUAL),"Reserva inválida.");remaining[e.kind]++;markers.add(markerLoc(e))}
 const s=cert.stats;ensure(seen.size===5&&all.size===4&&same(s.resolvedBySlot,resolved)&&same(s.remainingBySlot,remaining)&&KINDS.every(k=>resolved[k]+remaining[k]===BASE[k])&&s.pendingFields===cert.reservations.length&&s.pendingMarkers===markers.size&&s.resolvedMarkers===4-markers.size&&s.readerMarkersReplayed===4&&s.readerFieldsReplayed===5&&s.newComplements===cert.entries.length&&s.classifiedWithoutStrong===0&&s.derivedTransliterations===0&&s.reconstructedComplements===cert.entries.length&&s.primaryCoveragePercent===100*(677840-markers.size)/677840,"Saldo no conciliado.");
 return {cert,byParagraph}
}
async function readActive(key,c,T,P,latest,parent){const binding=c.o.m.id+ACTIVE,record=await T.read(binding);if(!record)return null;const cert=await T.unseal(key,binding,record);ensure(await sha(P,cert)===record.digest,"Huella local distinta.");return verify(P,c,latest,parent,cert)}
const api={SCHEMA,ACTIVE,PARENT_SHA,BASE,KINDS,SYSTEM,sha,loc,markerLoc,descriptor,makeEntry,dictIndex,decide,complement,apply,verify,readActive,TEXTUAL,referenceEvidence:{lexicon:LEX,occurrence:EZK,textual:BDB,traditionalAssignment:WLC}};
if(node)module.exports=api;else root.SNBDA_COR13_R06=api;
})(globalThis);
