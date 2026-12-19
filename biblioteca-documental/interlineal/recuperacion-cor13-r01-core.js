"use strict";
(function(root){
const PARENT=typeof module==="object"&&module.exports?require("./recuperacion-cor13-core.js"):root.SNBDA_COR13,
 F=typeof module==="object"&&module.exports?require("./recuperacion-cor13-fuentes.js"):root.SNBDA_COR13_SOURCES,
 S=typeof module==="object"&&module.exports?require("./segmentacion-cor05332-core.js"):root.SNBDA_COR05332,
 G=typeof module==="object"&&module.exports?require("./recuperacion-cor0533-core.js"):root.SNBDA_COR0533,
 M=typeof module==="object"&&module.exports?require("./recuperacion-cor061-core.js"):root.SNBDA_COR061;
const SCHEMA="SN-BDA-09-COR-13-R01-ACTIVATION-1",ACTIVE="|COR-13-R01-activation-v1",PARENT_SHA="2edece3fc1dc0d614a29cd583f37be4f068a4d4a1834013bf0cc997e3e0ba3bb",BASE={surface:0,surfaceTranslit:0,lemma:85,lemmaTranslit:87,morph:361,strong:339},KINDS=Object.keys(BASE),SYSTEM=PARENT.SYSTEM,ensure=(x,m)=>{if(!x)throw Error(m)},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),id=r=>[r.file,r.start,r.end].join(":"),hex=x=>/^[a-f0-9]{64}$/.test(x||""),blank=()=>Object.fromEntries(KINDS.map(k=>[k,0])),{sha,loc,markerLoc,descriptor,makeEntry,dictIndex,romanize}=PARENT;
const rev={"OSHB":F.HB_REF,"MorphGNT":F.GNT_REF,"Tischendorf-2.8":F.TIS_REF,"STEP-TAHOT-RAW":F.STEP_REF},uniq=xs=>[...new Set(xs)],txt=x=>String(x??"").trim().normalize("NFC"),shape=(x,l)=>F.accentShape(x,l),lexOK=x=>["exact","normalized"].includes(x),self=t=>({edition:"LBLA-interlineal",file:t.file,paragraph:t.paragraph,markerNode:t.markerNode,coordinates:t.coordinates,sourceSha256:t.sourceSha256});
function validWitness(w,t,g){return w&&hex(w.sha256)&&rev[w.edition]===w.revision&&w.reference===t.coordinates[0]&&w.alignment==="direct-residual-exact"&&S.strict(w.sourceForm,g.language)===descriptor(g,true).strictSurface&&Boolean(w.wordId)}
function decide(t,g,d,dict,compare,witnesses){
 const hold=reason=>({reason}),k=t.kind,l=d.language,src=self(t),form=d.surface;
 if(g.fields.some(f=>f.kind===k||k==="morph"&&f.kind==="morphAdditional")||(g.correction?.complements||[]).some(f=>f.kind===k&&!f.referenceOnly))return hold("campo-previo-preservado");
 if(k==="lemmaTranslit"&&d.lemma){const v=romanize(d.lemma,l);if(v)return {value:v,reason:"romanizacion-r01-lema",origin:"derived",system:SYSTEM,sourceForm:d.lemma,sources:[src]}}
 if(t.coordinates.length!==1||!d.strictSurface||d.codes.length>1)return hold("reserva-o-ancla-ambigua");
 const ws=witnesses.filter(w=>validWitness(w,t,g)),coded=ws.filter(w=>G.validCode(w.code||"",l)),codes=uniq(coded.map(w=>w.code)),lemmas=uniq(ws.filter(w=>w.lemma&&!w.affix).map(w=>shape(w.lemma,l)));
 if(codes.length>1||d.code&&codes.some(x=>x!==d.code))return hold("conflicto-directo-de-codigos");
 const code=d.code||codes[0],rows=(dict.entries[code]||[]).filter(w=>S.strict(w.lemma,l)),known=Boolean(d.lemma),match=known&&code&&(lexOK(compare(code,d.lemma))||rows.some(w=>shape(w.lemma,l)===shape(d.lemma,l))||coded.some(w=>w.lemma&&shape(w.lemma,l)===shape(d.lemma,l)));
 const other=known&&lemmas.some(v=>v!==shape(d.lemma,l)),agreed=uniq(coded.map(w=>w.edition)).length>=2;
 // Exact written occurrence plus a corroborating lemma/lexicon or two
 // source editions with agreement. No silent replacement of a known lemma.
 const identity=Boolean(code&&rows.length&&(match||agreed&&!other&&known||!known&&agreed));
 const take=(value,sources,system)=>({value,reason:"cotejo-directo-r01-"+k,origin:"external",system,sources:[src,...sources]});
 if(k==="strong"&&!d.code&&!d.absence&&identity&&coded.length)return take(code,coded,"Strong tradicional");
 if(k==="lemma"&&!d.lemma&&code&&rows.length){
  const explicit=ws.filter(w=>(w.code===code||l==="grc"&&!w.code)&&w.lemma&&!w.affix&&rows.some(x=>shape(x.lemma,l)===shape(w.lemma,l)));
  const vals=uniq(explicit.map(w=>shape(w.lemma,l)));
  if(vals.length===1&&(agreed||d.code||uniq(explicit.map(w=>w.edition)).length>=2)&&explicit.length)return take(explicit[0].lemma,uniq([...explicit,...coded]),explicit[0].system);
  const vals2=uniq(rows.map(w=>txt(w.lemma)));if(vals2.length===1&&agreed&&coded.length)return take(vals2[0],coded,"Diccionario Strong local");
 }
 if(k==="morph"&&identity&&known){
  const eligible=ws.filter(w=>(w.code===code||l==="grc"&&!w.code&&w.lemma&&shape(w.lemma,l)===shape(d.lemma,l))&&G.validMorph(w.morph||"")&&(!w.lemma||shape(w.lemma,l)===shape(d.lemma,l)||agreed));
  for(const sys of ["OSHM","STEP-TAHOT-ETCBC","MorphGNT-CCAT","Robinson"]){const xs=eligible.filter(w=>w.system===sys),vs=uniq(xs.map(w=>w.morph));if(vs.length===1)return take(vs[0],uniq([...xs,...coded]),sys)}
 }
 return hold(ws.length?"evidencia-directa-insuficiente-o-conflictiva":"sin-coincidencia-directa-de-ocurrencia");
}
function complement(g,e){
 if(e.origin==="derived")ensure(e.kind==="lemmaTranslit"&&e.system===SYSTEM&&descriptor(g,true).lemma===e.sourceForm&&romanize(e.sourceForm,g.language)===e.value,"Romanización no reproducible.");
 else{const ws=e.sources.slice(1);ensure(e.origin==="external"&&ws.length&&ws.every(w=>validWitness(w,e,g)),"Prueba de ocurrencia inválida.");if(e.kind==="strong")ensure(ws.some(w=>w.code===e.value),"Strong sin ocurrencia.");if(e.kind==="morph")ensure(ws.some(w=>w.morph===e.value&&w.system===e.system),"Morfología sin ocurrencia.");}
 const out=M.complement(g,e),f=out.correction.complements.at(-1);f.provenance="COR-13-R01";f.note=e.origin==="derived"?"Romanización del lema generado.":"Cotejo directo de la ocurrencia; se conserva el documento LBLA original y la nomenclatura de la fuente.";return out;
}
async function apply(P,r,p,v,layer){
 const es=layer?.byParagraph.get(r.file+":"+p.ordinal);if(!es)return v;const by=new Map();for(const e of es){const a=by.get(e.markerNode)||[];a.push(e);by.set(e.markerNode,a)}
 let seen=0;const items=[];for(const g of v.items){const group=by.get(g.markerNode);if(!group){items.push(g);continue}const h=await sha(P,G.state(g));let x=g;for(const e of group){ensure(e.stateSha256===h&&e.block===id(r)&&same(e.coordinates,r.coords)&&e.marker===g.marker&&e.language===g.language,"Marcador modificado.");x=complement(x,e);seen++}items.push(x)}ensure(seen===es.length,"Destino ausente.");return {...v,items};
}
async function verify(P,c,latest,parent,cert){
 ensure(parent&&await sha(P,parent.cert)===PARENT_SHA&&parent.cert.reservations.length===872,"Activa primero COR-13.");
 ensure(cert?.schema===SCHEMA&&cert.collection===c.o.m.id&&cert.parentActivationSha256===PARENT_SHA&&cert.dictionarySha256===c.dictionary.identity.sha256&&Array.isArray(cert.entries)&&Array.isArray(cert.reservations),"Respaldo incompatible.");
 const expected=new Map(parent.cert.reservations.map(e=>[loc(e),e])),byParagraph=new Map(),seen=new Set(),resolved=blank(),remaining=blank(),markers=new Set(),allMarkers=new Set();let derived=0;
 for(const e of [...cert.entries,...cert.reservations]){const k=loc(e),old=expected.get(k);ensure(old&&!seen.has(k)&&e.block===old.block&&same(e.coordinates,old.coordinates)&&e.sourceSha256===old.sourceSha256&&e.sourceSha256===c.o.m.files[e.file]?.sha256&&hex(e.stateSha256),"Campo no pertenece a la reserva COR-13.");seen.add(k);allMarkers.add(markerLoc(e));}
 for(const e of cert.entries){ensure(typeof e.value==="string"&&e.value&&["external","derived"].includes(e.origin)&&Array.isArray(e.sources)&&e.sources[0]?.edition==="LBLA-interlineal"&&e.sources[0].file===e.file&&e.sources[0].markerNode===e.markerNode&&e.sources[0].sourceSha256===e.sourceSha256,"Complemento sin referencia.");if(e.origin==="derived"){ensure(e.kind==="lemmaTranslit"&&e.system===SYSTEM&&romanize(e.sourceForm,e.language)===e.value&&e.sources.length===1,"Romanización inválida.");derived++}else ensure(e.coordinates.length===1&&e.sources.length>=2&&e.sources.slice(1).every(w=>rev[w.edition]===w.revision&&hex(w.sha256)&&w.reference===e.coordinates[0]&&w.alignment==="direct-residual-exact"&&w.wordId),"Fuente inválida.");if(e.kind==="strong")ensure(G.validCode(e.value,e.language)&&c.dictionary.pack.entries[e.value]?.length&&e.sources.some(w=>w.code===e.value),"Strong inválido.");if(e.kind==="morph")ensure(G.validMorph(e.value)&&e.sources.some(w=>w.morph===e.value&&w.system===e.system),"Morfología inválida.");resolved[e.kind]++;const p=e.file+":"+e.paragraph,a=byParagraph.get(p)||[];a.push(e);byParagraph.set(p,a)}
 for(const e of cert.reservations){ensure(typeof e.reason==="string"&&e.reason,"Reserva sin motivo.");remaining[e.kind]++;markers.add(markerLoc(e))}
 const s=cert.stats;ensure(seen.size===872&&allMarkers.size===512&&same(s.resolvedBySlot,resolved)&&same(s.remainingBySlot,remaining)&&KINDS.every(k=>resolved[k]+remaining[k]===BASE[k])&&s.pendingFields===cert.reservations.length&&s.pendingMarkers===markers.size&&s.resolvedMarkers===512-markers.size&&s.readerMarkersReplayed===512&&s.readerFieldsReplayed===872&&s.newComplements===cert.entries.length&&s.derivedTransliterations===derived&&s.primaryCoveragePercent===100*(677840-markers.size)/677840,"Saldo no conciliado.");return {cert,byParagraph};
}
async function readActive(key,c,T,P,latest,parent){const binding=c.o.m.id+ACTIVE,record=await T.read(binding);if(!record)return null;const cert=await T.unseal(key,binding,record);ensure(await sha(P,cert)===record.digest,"Huella local distinta.");return verify(P,c,latest,parent,cert)}
const api={SCHEMA,ACTIVE,PARENT_SHA,BASE,KINDS,SYSTEM,sha,loc,markerLoc,descriptor,makeEntry,dictIndex,romanize,decide,complement,apply,verify,readActive};
if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA_COR13_R01=api;
})(globalThis);
