"use strict";
(function(root){
const PARENT=typeof module==="object"&&module.exports?require("./recuperacion-cor13-core.js"):root.SNBDA_COR13,
 F=typeof module==="object"&&module.exports?require("./recuperacion-cor13-fuentes.js"):root.SNBDA_COR13_SOURCES,
 S=typeof module==="object"&&module.exports?require("./segmentacion-cor05332-core.js"):root.SNBDA_COR05332,
 G=typeof module==="object"&&module.exports?require("./recuperacion-cor0533-core.js"):root.SNBDA_COR0533,
 M=typeof module==="object"&&module.exports?require("./recuperacion-cor061-core.js"):root.SNBDA_COR061;
const SCHEMA="SN-BDA-09-COR-13-R03-ACTIVATION-1",ACTIVE="|COR-13-R03-activation-v1",PARENT_SHA="ff31a872d215e47db4bd6763ef4bbb899af5a24503f2fd26d4f75f14184c4c64",BASE={surface:0,surfaceTranslit:0,lemma:58,lemmaTranslit:61,morph:204,strong:242},KINDS=Object.keys(BASE),SYSTEM=PARENT.SYSTEM,ensure=(x,m)=>{if(!x)throw Error(m)},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),id=r=>[r.file,r.start,r.end].join(":"),hex=x=>/^[a-f0-9]{64}$/.test(x||""),blank=()=>Object.fromEntries(KINDS.map(k=>[k,0])),{sha,loc,markerLoc,descriptor,makeEntry,dictIndex,romanize}=PARENT;
const rev={"OSHB":F.HB_REF,"MorphGNT":F.GNT_REF,"Tischendorf-2.8":F.TIS_REF,"STEP-TAHOT-RAW":F.STEP_REF},uniq=xs=>[...new Set(xs)],txt=x=>String(x??"").trim().normalize("NFC"),shape=(x,l)=>F.accentShape(x,l),lexOK=x=>["exact","normalized"].includes(x),self=t=>({edition:"LBLA-interlineal",file:t.file,paragraph:t.paragraph,markerNode:t.markerNode,coordinates:t.coordinates,sourceSha256:t.sourceSha256});
const PRIVATE=new Set(["TAHOT","HEB_OT_PLUS","TAGNT","GRK_NT_WH_PLUS"]),PREFIX={c:["ו","וְ"],b:["ב","בְּ"],d:["ה","הַ"],k:["כ","כְּ"],l:["ל","לְ"],m:["מ","מִן"]};
const CLASS=PARENT.CLASS,STEP_CLASS=PARENT.STEP_CLASS,COMPOUND_CLASS=PARENT.COMPOUND_CLASS;
const validSource=(w,t)=>w&&hex(w.sha256)&&(rev[w.edition]===w.revision&&Boolean(rev[w.edition])||PRIVATE.has(w.edition)&&w.alignment==="private-context-r02")&&w.reference===t.coordinates[0]&&["direct-residual-exact","public-context-r02","step-context-r02","private-context-r02"].includes(w.alignment)&&Boolean(w.wordId);
function validWitness(w,t,g){return validSource(w,t)&&Boolean(shape(w.sourceForm,g.language))&&shape(w.sourceForm,g.language)===shape(descriptor(g,true).surface,g.language)}
function contextualWitnesses(ref,g,publicHits,stepHit,privateHits){
 const l=g.language,out=[];
 for(const w of publicHits||[])if(w.exact&&w.source?.wordId)out.push({...w.source,reference:ref,alignment:"public-context-r02",sourceForm:w.surface,lemma:w.lemma||null,code:w.code||null,morph:w.morph,system:w.system,symbol:w.symbol,segments:w.segments,segment:w.segment,anchorAlignment:w.source.alignment});
 if(stepHit?.exact&&stepHit.parts?.length){const parts=stepHit.parts,one=parts.length===1?parts[0]:null;out.push({...stepHit.source,reference:ref,alignment:"step-context-r02",sourceForm:parts.map(x=>x.surface).join(" "),lemma:one?.lemma||null,code:one?.code||null,morph:parts.map(x=>x.morph).join("/"),system:"STEP-TAHOT-ETCBC",affix:one?.affix||false,root:one?.root||false,rawCode:one?.rawCode||null,segment:one?.segment,segments:one?.segments,components:stepHit.source.components})}
 for(const w of privateHits||[]){if(w.variant||!(w.whole&&w.exact||w.segmentVerified)||w.codes?.length!==1)continue;const actual=w.surface;
 // The original token must match the complete written segment. A multi-code
 // partition is corroboration only when the actual segment spelling is exact.
 if(w.segmentVerified)continue;
 const ms=Array.isArray(w.morph)?w.morph:[w.morph],morph=ms.length===1?ms[0]:null;
 out.push({...w.source,reference:ref,alignment:"private-context-r02",sourceForm:actual,wordId:String(w.source.verseId)+":"+w.source.tokenIndex,code:w.codes[0],morph,system:w.system,lemma:null});
 }return out.filter(w=>validWitness(w,{coordinates:[ref]},g));
}
function bound(w,d){
 const l=d.language,letter=S.letters(d.surface,l);if(!["he","arc"].includes(l)||w.code||!w.morph||w.segments<2||w.segment>=w.segments-1)return null;
 if(w.edition==="OSHB"&&PREFIX[w.symbol]&&PREFIX[w.symbol][0]===letter&&/[HA](?:C|R|Td)$/.test(w.morph))return {lemma:PREFIX[w.symbol][1],classification:CLASS};
 if(w.edition==="STEP-TAHOT-RAW"&&w.affix&&/^H9\d{3}$/.test(w.rawCode||"")&&w.lemma&&S.letters(w.lemma,l)===letter&&/[HA](?:C|R|Rd|Td)$/.test(w.morph))return {lemma:w.lemma,classification:STEP_CLASS};
 return null;
}
function compound(w,d){return w.edition==="STEP-TAHOT-RAW"&&w.alignment==="step-context-r02"&&w.components?.length>1&&w.components.every(p=>p.root&&G.validCode(p.code,d.language))&&new Set(w.components.map(p=>p.code)).size>1&&w.components.map(p=>shape(p.surface,d.language)).join("")===shape(d.surface,d.language)}

// Lexical adjudication only when the written form identifies the family.
const RULES={
 bow:{code:"H7812",alternatives:["H2331"],url:"https://biblehub.com/hebrew/7812.htm"},
 ramoth:{code:"H7433",alternatives:["H1568","H7413","H7416"],url:"https://www.blueletterbible.org/lexicon/h7433/wlc/wlc/"},
 hadad:{code:"H1909",alternatives:["H1928"],url:"https://biblehub.com/hebrew/1909.htm"},
 hadar:{code:"H1928",alternatives:["H1909"],url:"https://biblehub.com/hebrew/1928.htm"},
 epho:{code:"H645",alternatives:[],url:"https://biblehub.com/hebrew/645.htm"},
 shammah:{code:"H8033",alternatives:["H8034","H8048"],url:"https://biblehub.com/hebrew/8033.htm"},
 night:{code:"H3915",alternatives:["H3916"],url:"https://biblehub.com/hebrew/3915.htm"},
 face:{code:"H6440",alternatives:["H6437"],url:"https://biblehub.com/hebrew/6440.htm"}
};
function family(t,g,d){
 if(t.coordinates.length!==1||d.language!=="he"||d.codes.length>1||d.absence)return null;
 const ref=t.coordinates[0],f=S.letters(d.surface,"he"),l=S.letters(d.lemma,"he"),v=shape(d.surface,"he"),raw=g.fields.filter(x=>x.kind==="lexicalTranslit").map(x=>x.text).join(" "),at=(...xs)=>xs.includes(f);
 let id,lemma,morph,system="SN-R03 categoría gramatical";
 if(l==="חוה"&&/ḥwh\s*2/u.test(raw)&&/^[האנית]שתחו[ויהתם]*$/u.test(f)){
  id="bow";const tags={VHw1_P:["נשתחוה"],VHw3MS_J:["ישתחו"],VHw3MP_J:["ישתחוו"],VHw3MP:["ישתחוו"],VHp3_P:["השתחוו","השתחו"],VHp2MP:["השתחויתם"],VHp2MS:["השתחוית"],VHw1_S:["אשתחוה"],VHp1_S:["השתחויתי"],VHw3MS:["ישתחו"],VHp3MS:["השתחוה"]};
  const tag=raw.match(/\bVH(?:w|p)[A-Za-z0-9-]+\b/g)||[];if(tag.length===1&&tags[tag[0].replace(/-/g,"_")]?.includes(f)){morph=tag[0];system="LBLA etiqueta morfológica del campo léxico";}
 }else if(["רמתגלעד","רמותגלעד"].includes(f)&&["רמתגלעד","רמותגלעד"].includes(l)){id="ramoth";morph="NPROP-LOC";}
 else if(at("הדדעזר","הדרעזר")&&/^(?:2SA|1CH)\./.test(ref)&&(!l||["הדדעזר","הדרעזר"].includes(l))){
  id=f==="הדדעזר"?"hadad":"hadar";lemma=id==="hadad"?"הֲדַדְעֶזֶר":"הֲדַרְעֶזֶר";morph="NPROP-M";
 }else if(["אפוא","אפו"].includes(f)&&["אפוא","אפו"].includes(l)&&[shape("אֵפוֹא","he"),shape("אֵפוֹ","he")].includes(v)){id="epho";morph="PART";}
 else if(["NUM.15.18","NUM.35.25","DEU.7.1","DEU.28.21","JER.13.7","JER.40.4"].includes(ref)&&v===shape("שָׁמָּה","he")&&(!l||["שם","שמה"].includes(l))){id="shammah";lemma="שָׁם";morph="ADV-LOC";}
 else if(at("לילה","ללה")&&l==="לילה"&&d.morph==="NC-SA"){id="night";}
 else if(at("פני")&&l==="פנה"&&d.morph==="NCMPC"){id="face";}
 if(!id)return null;const rule=RULES[id];if(d.code&&d.code!==rule.code)return null;
 const value=t.kind==="strong"&&!d.code?rule.code:t.kind==="morph"?morph:t.kind==="lemma"&&!d.lemma?lemma:undefined;
 if(!value)return null;
 return {id,rule,value,system:t.kind==="strong"?"Strong tradicional":t.kind==="lemma"?"Strong tradicional":system};
}
function familyDecision(t,g,d){
 const f=family(t,g,d);if(!f)return null;
 return {value:f.value,reason:"adjudicacion-familia-r03-"+f.id,origin:"reconstructed",system:f.system,sources:[self(t),{edition:"Strong/BDB · referencia léxica",alignment:"family-adjudication-r03",rule:f.id,url:f.rule.url,reference:t.coordinates[0],sourceForm:d.surface,code:f.rule.code}]};
}
function validFamilySource(e,w){const r=RULES[w?.rule];return r&&w.edition==="Strong/BDB · referencia léxica"&&w.alignment==="family-adjudication-r03"&&w.url===r.url&&w.code===r.code&&w.reference===e.coordinates[0]&&e.reason==="adjudicacion-familia-r03-"+w.rule;}
function decide(t,g,d,dict,compare,witnesses){
 const hold=reason=>({reason}),k=t.kind,l=d.language,src=self(t),form=d.surface;
 if(g.fields.some(f=>f.kind===k||k==="morph"&&f.kind==="morphAdditional")||(g.correction?.complements||[]).some(f=>f.kind===k&&!f.referenceOnly))return hold("campo-previo-preservado");
 if(k==="lemmaTranslit"&&d.lemma){const v=romanize(d.lemma,l);if(v)return {value:v,reason:"romanizacion-r02-lema",origin:"derived",system:SYSTEM,sourceForm:d.lemma,sources:[src]}}
 if(t.coordinates.length!==1||!shape(d.surface,l)||d.codes.length>1)return hold("reserva-o-ancla-ambigua");
 const all=witnesses.filter(w=>validWitness(w,t,g)&&!(w.symbol&&w.code)),context=all.filter(w=>w.alignment!=="direct-residual-exact"),contextEditions=new Set(context.map(w=>w.edition)),ws=all.filter(w=>w.alignment!=="direct-residual-exact"||!contextEditions.has(w.edition)),coded=ws.filter(w=>G.validCode(w.code||"",l)),codes=uniq(coded.map(w=>w.code)),lemmas=uniq(ws.filter(w=>w.lemma&&!w.affix).map(w=>shape(w.lemma,l)));
 const fd=familyDecision(t,g,d);if(fd){const rule=RULES[fd.sources[1].rule];if(dict.entries[rule.code]?.length&&codes.every(c=>c===rule.code||rule.alternatives.includes(c)))return fd;}
 const take2=(value,sources,system,origin="external",reason="cotejo-contextual-r02-"+k)=>({value,reason,origin,system,sources:[src,...sources]});
 const bounds=ws.map(w=>({w,b:bound(w,d)})).filter(x=>x.b),boundLemmas=uniq(bounds.map(x=>S.letters(x.b.lemma,l)));
 if(!codes.length&&!d.code&&bounds.length&&boundLemmas.length===1&&(!d.lemma||S.letters(d.lemma,l)===boundLemmas[0])){
  const h=bounds.find(x=>x.w.alignment!=="direct-residual-exact")||bounds[0];
  if(k==="lemma"&&!d.lemma)return take2(h.b.lemma,[h.w],h.w.system,"external","lema-afijo-identificado-r02");
  if(k==="morph"&&G.validMorph(h.w.morph))return take2(h.w.morph,[h.w],h.w.system);
  if(k==="strong"&&!d.absence)return take2(h.b.classification,[h.w],h.w.system,"classification","afijo-ligado-r02");
 }
 const comp=context.find(w=>compound(w,d));
 if(comp&&!codes.length&&!d.code&&k==="strong"&&!d.absence)return take2(COMPOUND_CLASS,[comp],comp.system,"classification","expresion-compuesta-r02");
 // Authoritative contextual lemma even where one source lacks a Strong tag.
 if(k==="lemma"&&!d.lemma&&context.length){const ls=context.filter(w=>w.lemma&&!w.affix&&S.strict(w.lemma,l)&&!w.components?.length||w.lemma&&!w.affix&&w.components?.length===1&&S.strict(w.lemma,l));const us=uniq(ls.map(w=>shape(w.lemma,l)));if(us.length===1&&codes.length<=1&&(!d.code||!codes.length||codes[0]===d.code)){const x=ls[0];if(x&&(x.code&&G.validCode(x.code,l)&&dict.entries[x.code]?.length||l==="grc"&&x.edition==="MorphGNT"))return take2(x.lemma,[x],x.system)}}
 // Morphology is admissible when a contextual source explicitly identifies
 // the same lemma, even if the Strong numbering remains contested.
 if(k==="morph"&&d.lemma){const morphs=context.filter(w=>w.lemma&&shape(w.lemma,l)===shape(d.lemma,l)&&G.validMorph(w.morph||"")&&(!d.code||!w.code||w.code===d.code));for(const sys of ["STEP-TAHOT-ETCBC","MorphGNT-CCAT","Robinson"]){const a=morphs.filter(w=>w.system===sys);if(a.length&&uniq(a.map(w=>w.morph)).length===1)return take2(a[0].morph,a,sys)}}

 if(codes.length>1||d.code&&codes.some(x=>x!==d.code))return hold("conflicto-directo-de-codigos");
 const code=d.code||codes[0],rows=(dict.entries[code]||[]).filter(w=>S.strict(w.lemma,l)),known=Boolean(d.lemma),match=known&&code&&(lexOK(compare(code,d.lemma))||rows.some(w=>shape(w.lemma,l)===shape(d.lemma,l))||coded.some(w=>w.lemma&&shape(w.lemma,l)===shape(d.lemma,l)));
 const other=known&&lemmas.some(v=>v!==shape(d.lemma,l)),agreed=uniq(coded.map(w=>w.edition)).length>=2;
 // Exact written occurrence plus a corroborating lemma/lexicon or two
 // source editions with agreement. No silent replacement of a known lemma.
 const identity=Boolean(code&&rows.length&&(match||agreed&&!other&&known||!known&&agreed));
 const take=(value,sources,system)=>({value,reason:"cotejo-directo-r02-"+k,origin:"external",system,sources:[src,...sources]});
 if(k==="strong"&&!d.code&&!d.absence&&identity&&coded.length)return take(code,coded,"Strong tradicional");
 if(k==="lemma"&&!d.lemma&&code&&rows.length){
  const explicit=ws.filter(w=>(w.code===code||l==="grc"&&!w.code)&&w.lemma&&!w.affix&&rows.some(x=>shape(x.lemma,l)===shape(w.lemma,l)));
  const vals=uniq(explicit.map(w=>shape(w.lemma,l)));
  if(vals.length===1&&(agreed||d.code||uniq(explicit.map(w=>w.edition)).length>=2)&&explicit.length)return take(explicit[0].lemma,uniq([...explicit,...coded]),explicit[0].system);
  const vals2=uniq(rows.map(w=>txt(w.lemma)));if(vals2.length===1&&agreed&&coded.length)return take(vals2[0],coded,"Diccionario Strong local");
 }
 if(k==="morph"&&identity&&known){
  const eligible=ws.filter(w=>(w.code===code||l==="grc"&&!w.code&&w.lemma&&shape(w.lemma,l)===shape(d.lemma,l))&&G.validMorph(w.morph||"")&&(!w.lemma||shape(w.lemma,l)===shape(d.lemma,l)||agreed));
  for(const sys of uniq(["OSHM","STEP-TAHOT-ETCBC","MorphGNT-CCAT","Robinson",...eligible.map(w=>w.system).filter(Boolean)])){const xs=eligible.filter(w=>w.system===sys),vs=uniq(xs.map(w=>w.morph));if(vs.length===1)return take(vs[0],uniq([...xs,...coded]),sys)}
 }
 return hold(ws.length?"evidencia-directa-insuficiente-o-conflictiva":"sin-coincidencia-directa-de-ocurrencia");
}
function complement(g,e){
 if(e.origin==="classification"){
 const d=descriptor(g,true),w=e.sources[1],old=g.correction||{};ensure(e.kind==="strong"&&!d.code&&!d.codes.length&&!d.absence&&!g.fields.some(f=>f.kind==="strong")&&validWitness(w,e,g)&&(e.value===COMPOUND_CLASS?compound(w,d):bound(w,d)?.classification===e.value),"Clasificación no reproducible.");
 const reservation=old.reservation?{...old.reservation,missing:old.reservation.missing.filter(k=>k!=="strong")}:null;return {...g,correction:{...old,absence:{reason:e.value,provenance:"COR-13-R03",classification:true,sources:e.sources,...(e.value===COMPOUND_CLASS?{componentCodes:uniq(w.components.map(p=>p.code))}:{})},reservation:reservation?.missing.length?reservation:null}};
 }
 if(e.origin==="derived")ensure(e.kind==="lemmaTranslit"&&e.system===SYSTEM&&descriptor(g,true).lemma===e.sourceForm&&romanize(e.sourceForm,g.language)===e.value,"Romanización no reproducible.");
 else if(e.origin==="reconstructed"){const candidate=familyDecision(e,g,descriptor(g,true));ensure(candidate&&candidate.value===e.value&&candidate.system===e.system&&candidate.reason===e.reason&&same(candidate.sources,e.sources),"Adjudicación no reproducible.");}
 else{const ws=e.sources.slice(1);ensure(e.origin==="external"&&ws.length&&ws.every(w=>validWitness(w,e,g)),"Prueba de ocurrencia inválida.");if(e.kind==="strong")ensure(ws.some(w=>w.code===e.value),"Strong sin ocurrencia.");if(e.kind==="morph")ensure(ws.some(w=>w.morph===e.value&&w.system===e.system),"Morfología sin ocurrencia.");if(e.kind==="lemma"&&e.reason==="lema-afijo-identificado-r02")ensure(ws.some(w=>bound(w,descriptor(g,true))?.lemma===e.value),"Lema de afijo inválido.");}
 const out=M.complement(g,e),f=out.correction.complements.at(-1);f.provenance="COR-13-R03";f.note=e.origin==="reconstructed"?"Reconstrucción lingüística mediante adjudicación de familia; no equivale a un dato documentado en la edición LBLA original. Fuente: "+e.sources[1].url:e.origin==="derived"?"Romanización del lema generado.":"Cotejo directo de la ocurrencia; se conserva el documento LBLA original y la nomenclatura de la fuente.";return out;
}
async function apply(P,r,p,v,layer){
 const es=layer?.byParagraph.get(r.file+":"+p.ordinal);if(!es)return v;const by=new Map();for(const e of es){const a=by.get(e.markerNode)||[];a.push(e);by.set(e.markerNode,a)}
 let seen=0;const items=[];for(const g of v.items){const group=by.get(g.markerNode);if(!group){items.push(g);continue}const h=await sha(P,G.state(g));let x=g;for(const e of group){ensure(e.stateSha256===h&&e.block===id(r)&&same(e.coordinates,r.coords)&&e.marker===g.marker&&e.language===g.language,"Marcador modificado.");x=complement(x,e);seen++}items.push(x)}ensure(seen===es.length,"Destino ausente.");return {...v,items};
}
async function verify(P,c,latest,parent,cert){
 ensure(parent&&await sha(P,parent.cert)===PARENT_SHA&&parent.cert.reservations.length===565,"Activa primero COR-13-R02.");
 ensure(cert?.schema===SCHEMA&&cert.collection===c.o.m.id&&cert.parentActivationSha256===PARENT_SHA&&cert.dictionarySha256===c.dictionary.identity.sha256&&Array.isArray(cert.entries)&&Array.isArray(cert.reservations),"Respaldo incompatible.");
 const expected=new Map(parent.cert.reservations.map(e=>[loc(e),e])),byParagraph=new Map(),seen=new Set(),resolved=blank(),remaining=blank(),markers=new Set(),allMarkers=new Set();let derived=0,classified=0,reconstructed=0;
 for(const e of [...cert.entries,...cert.reservations]){const k=loc(e),old=expected.get(k);ensure(old&&!seen.has(k)&&e.block===old.block&&same(e.coordinates,old.coordinates)&&e.sourceSha256===old.sourceSha256&&e.sourceSha256===c.o.m.files[e.file]?.sha256&&hex(e.stateSha256),"Campo no pertenece a la reserva COR-13-R02.");seen.add(k);allMarkers.add(markerLoc(e));}
 for(const e of cert.entries){ensure(typeof e.value==="string"&&e.value&&["external","derived","classification","reconstructed"].includes(e.origin)&&Array.isArray(e.sources)&&e.sources[0]?.edition==="LBLA-interlineal"&&e.sources[0].file===e.file&&e.sources[0].markerNode===e.markerNode&&e.sources[0].sourceSha256===e.sourceSha256,"Complemento sin referencia.");if(e.origin==="derived"){ensure(e.kind==="lemmaTranslit"&&e.system===SYSTEM&&romanize(e.sourceForm,e.language)===e.value&&e.sources.length===1,"Romanización inválida.");derived++}else if(e.origin==="reconstructed"){ensure(e.coordinates.length===1&&e.sources.length===2&&validFamilySource(e,e.sources[1])&&c.dictionary.pack.entries[e.sources[1].code]?.length,"Fuente léxica inválida.");reconstructed++;}else ensure(e.coordinates.length===1&&e.sources.length>=2&&e.sources.slice(1).every(w=>validSource(w,e)),"Fuente inválida.");if(e.origin==="classification"){ensure(e.kind==="strong"&&[CLASS,STEP_CLASS,COMPOUND_CLASS].includes(e.value),"Clasificación inválida.");classified++;}else if(e.kind==="strong")ensure(G.validCode(e.value,e.language)&&c.dictionary.pack.entries[e.value]?.length&&e.sources.some(w=>w.code===e.value),"Strong inválido.");if(e.kind==="morph")ensure(G.validMorph(e.value)&&(e.origin==="reconstructed"||e.sources.some(w=>w.morph===e.value&&w.system===e.system)),"Morfología inválida.");resolved[e.kind]++;const p=e.file+":"+e.paragraph,a=byParagraph.get(p)||[];a.push(e);byParagraph.set(p,a)}
 for(const e of cert.reservations){ensure(typeof e.reason==="string"&&e.reason,"Reserva sin motivo.");remaining[e.kind]++;markers.add(markerLoc(e))}
 const s=cert.stats;ensure(seen.size===565&&allMarkers.size===308&&same(s.resolvedBySlot,resolved)&&same(s.remainingBySlot,remaining)&&KINDS.every(k=>resolved[k]+remaining[k]===BASE[k])&&s.pendingFields===cert.reservations.length&&s.pendingMarkers===markers.size&&s.resolvedMarkers===308-markers.size&&s.readerMarkersReplayed===308&&s.readerFieldsReplayed===565&&s.newComplements===cert.entries.length-classified&&s.classifiedWithoutStrong===classified&&s.derivedTransliterations===derived&&s.reconstructedComplements===reconstructed&&s.primaryCoveragePercent===100*(677840-markers.size)/677840,"Saldo no conciliado.");return {cert,byParagraph};
}
async function readActive(key,c,T,P,latest,parent){const binding=c.o.m.id+ACTIVE,record=await T.read(binding);if(!record)return null;const cert=await T.unseal(key,binding,record);ensure(await sha(P,cert)===record.digest,"Huella local distinta.");return verify(P,c,latest,parent,cert)}
const api={SCHEMA,ACTIVE,PARENT_SHA,BASE,KINDS,SYSTEM,sha,loc,markerLoc,descriptor,makeEntry,dictIndex,romanize,contextualWitnesses,segmentEvidence:PARENT.segmentEvidence,decide,complement,apply,verify,readActive};
if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA_COR13_R03=api;
})(globalThis);
