"use strict";
(function(root){
const G=typeof module==="object"&&module.exports?require("./recuperacion-cor0533-core.js"):root.SNBDA_COR0533,
 S=typeof module==="object"&&module.exports?require("./segmentacion-cor05332-core.js"):root.SNBDA_COR05332,
 M=typeof module==="object"&&module.exports?require("./recuperacion-cor061-core.js"):root.SNBDA_COR061,
 R=typeof module==="object"&&module.exports?require("./recuperacion-cor062-core.js"):root.SNBDA_COR062,
 LAST=typeof module==="object"&&module.exports?require("./recuperacion-cor063-core.js"):root.SNBDA_COR063,
 PRIOR=typeof module==="object"&&module.exports?require("./recuperacion-cor064-core.js"):root.SNBDA_COR064,
 P0=typeof module==="object"&&module.exports?require("./activacion-cor05332-core.js"):root.SNBDA_COR05332_ACT;
const SCHEMA="SN-BDA-09-COR-06.5-ACTIVATION-1",ACTIVE="|COR-06.5-activation-v1",PARENT_SHA="45da45a78c7c900ea8fadff32f473bb0e56857acbddd19c185d9eb70f24092e9",BASE=Object.freeze({surface:0,surfaceTranslit:23,lemma:133,lemmaTranslit:133,morph:2801,strong:2980}),KINDS=Object.keys(BASE),SYSTEM="SN-romanizacion-segmentaria-2",CLASS="articulo-vocalico-no-independiente",ensure=(x,m)=>{if(!x)throw Error(m)},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),sha=M.sha,loc=M.loc,markerLoc=M.markerLoc,id=r=>[r.file,r.start,r.end].join(":"),hex=x=>/^[a-f0-9]{64}$/.test(x||""),txt=s=>String(s??"").trim().normalize("NFC"),lexOK=x=>["exact","normalized"].includes(x);
const descriptor=R.descriptor;
function lexicalKey(s,l){return S.strict(s,l)}
function dictIndex(pack){
 const exact=new Map(),normalized=new Map();
 for(const [code,rows] of Object.entries(pack.entries||{})){if(!Array.isArray(rows))continue;for(const r of rows){const l=code[0]==="G"?"grc":"he",f=lexicalKey(r.lemma,l),n=S.letters(r.lemma,l);if(!G.validCode(code,l)||!f||!n)continue;for(const [map,k] of [[exact,code[0]+":"+f],[normalized,code[0]+":"+n]]){let s=map.get(k);if(!s){s=new Set();map.set(k,s)}s.add(code)}}}
 return {exact,normalized,entries:pack.entries||{}};
}
function dictionaryCodes(d,index){if(!d.lemma||!d.strictLemma)return [];const prefix=d.language==="grc"?"G":"H",k=prefix+":"+d.strictLemma,n=prefix+":"+S.letters(d.lemma,d.language),a=index.exact.get(k),b=index.normalized.get(n);return a?.size===1?[...a]:!a?.size&&b?.size===1?[...b]:[]}
function keys(d){
 if(!["he","arc","grc"].includes(d.language)||!S.letters(d.surface,d.language))return {};
 return {form:JSON.stringify([d.language,d.strictSurface]),lemma:d.strictLemma?JSON.stringify([d.language,d.strictLemma]):null,formLemma:d.strictLemma?JSON.stringify([d.language,d.strictSurface,d.strictLemma]):null};
}
const indexes=()=>({form:new Map(),lemma:new Map(),formLemma:new Map(),lexical:new Map(),conditioned:new Map(),translit:new Map(),contextCode:new Map(),contextMorph:new Map(),bareMorph:new Map()}),newBucket=()=>({values:new Map(),invalid:false});
function add(index,key,value,source){if(!key)return;let a=index.get(key);if(!a){a=newBucket();index.set(key,a)}let w=a.values.get(value);if(!w){w=[];a.values.set(value,w)}if(w.length<10&&!w.some(x=>x.coordinates[0]===source.coordinates[0]))w.push(source)}
function feature(g,d){const a=g.fields.filter(f=>f.kind==="lexicalAdditional");return a.length===1?S.letters(a[0].text,d.language):""}
function lexicalAnchor(g,d){const k=keys(d),x=feature(g,d);return k.formLemma&&x?JSON.stringify([k.formLemma,x]):null}
function observe(index,eligible,g,d,source,compare,neighbors=[]){
 if(source.coordinates.length!==1)return;const k=keys(d);
 const rawRef={edition:"LBLA-interlineal",...source,markerNode:g.markerNode};
 for(const kind of ["surfaceTranslit","lemmaTranslit"]){const form=kind==="surfaceTranslit"?d.surface:d.lemma,v=g.fields.filter(f=>f.kind===kind);if(form&&v.length===1&&typeof v[0].text==="string"&&G.validTranslit(txt(v[0].text))&&eligible.translit?.has(JSON.stringify([kind,d.language,txt(form)])))add(index.translit,JSON.stringify([kind,d.language,txt(form)]),txt(v[0].text),rawRef);}
 if(!k.form||!d.strictLemma||d.codes.length>1||(!d.code&&d.codes.length))return;
 const ref={edition:"LBLA-interlineal",...source,markerNode:g.markerNode};
 const context=contextKeys(d,neighbors);
 if(eligible.form.has(k.form)||eligible.formLemma.has(k.formLemma)){
  if(d.code&&G.validCode(d.code,d.language)&&lexOK(compare(d.code,d.lemma)))for(const x of context)add(index.contextCode,x,d.code,ref);
  if(d.morph&&G.validMorph(d.morph)&&!g.fields.some(f=>f.kind==="morphAdditional")){
   for(const x of context)add(index.contextMorph,x,JSON.stringify([d.code||null,d.morph]),ref);
   if(eligible.formLemma.has(k.formLemma))add(index.bareMorph,k.formLemma,d.morph,ref);
  }
 }
 // Observe only documentary nodes, never previous inferred complements.
 if(d.code&&G.validCode(d.code,d.language)&&lexOK(compare(d.code,d.lemma))){
  if(eligible.form.has(k.form))add(index.form,k.form,JSON.stringify([d.lemma,d.code]),ref);
  if(eligible.lemma.has(k.lemma))add(index.lemma,k.lemma,d.code,ref);
  if(eligible.formLemma.has(k.formLemma)){
   const lk=lexicalAnchor(g,d);if(lk)add(index.lexical,lk,d.code,ref);
   if(d.morph)add(index.conditioned,JSON.stringify([k.formLemma,d.morph]),d.code,ref);
   add(index.conditioned,k.formLemma,d.code,ref);
  }
 }
 if(d.morph&&G.validMorph(d.morph)&&!g.fields.some(f=>f.kind==="morphAdditional")){
  if(eligible.formLemma.has(k.formLemma))add(index.formLemma,k.formLemma,JSON.stringify([d.code||null,d.morph]),ref);
  // Morphological classes that are genuinely invariable can be corroborated across exact lemma occurrences.
  if(eligible.lemma.has(k.lemma))add(index.formLemma,"invariable:"+k.lemma,JSON.stringify([d.code||null,d.morph]),ref);
 }
}
function unique(index,key,coords,filter=()=>true){const a=index.get(key);if(!a)return null;const values=[...a.values].filter(([value])=>filter(value));if(values.length!==1)return null;const [value,w]=values[0];return {value,w:w.filter(s=>s.coordinates[0]!==coords[0])}}
function morphWitness(index,key,coords,code){
 const a=index.get(key);if(!a)return null;const by=new Map();
 for(const [v,w] of a.values){const [c,m]=JSON.parse(v);if(c&&c!==code)continue;const z=by.get(m)||[];for(const x of w)if(x.coordinates[0]!==coords[0]&&!z.some(y=>y.coordinates[0]===x.coordinates[0]))z.push(x);by.set(m,z);}
 if(by.size!==1)return null;const [value,w]=[...by][0];return {value:JSON.stringify([code,value]),w};
}
function article(g,d){
 if(g.fields.some(f=>f.kind==="strong")||d.language!=="he"||d.code||d.codes.length||d.absence||d.morph!=="A"||d.strictLemma!==S.strict("הַ","he"))return false;
 const vowel=txt(d.surface).normalize("NFD").replace(/[\u0591-\u05AF\u05BD]/gu,"");
 return /^[\u05B6\u05B7\u05B8]$/u.test(vowel)&&g.fields.filter(f=>f.kind==="lexicalAdditional").length===1&&txt(g.fields.find(f=>f.kind==="lexicalAdditional").text)==="ה";
}
const vowels={"ְ":"ə","ֱ":"ĕ","ֲ":"ă","ֳ":"ŏ","ִ":"i","ֵ":"ē","ֶ":"e","ַ":"a","ָ":"ā","ֹ":"ō","ֺ":"ō","ֻ":"u","ׇ":"o"};
function romanize(form,lang){
 const standard=LAST.romanize(form,lang);if(standard)return standard;
 if(!["he","arc"].includes(lang))return null;
 const s=txt(form).normalize("NFD"),lead=s.match(/^[\u0591-\u05BD\u05BF\u05C1-\u05C2\u05C4-\u05C5\u05C7]+/u);if(!lead)return null;
 const marks=[...lead[0]].filter(c=>!/[\u0591-\u05AF\u05BD]/u.test(c));if(marks.length!==1||!vowels[marks[0]])return null;
 const rest=s.slice(lead[0].length),tail=rest?R.romanize(rest,lang):"";if(rest&&!tail)return null;return txt(vowels[marks[0]]+tail);
}
// The lexical identity of both neighboring documentary forms is used to distinguish homographs.
function contextKeys(d,neighbors){
 const k=keys(d);if(!k.formLemma||neighbors.length!==2)return [];
 const norm=x=>x&&x.language===d.language&&S.letters(x.lemma||x.surface,x.language)||"";
 const l=norm(neighbors[0]),r=norm(neighbors[1]);if(!l||!r)return [];
 return [JSON.stringify([k.formLemma,l,r])];
}
function contextWitness(index,keys,coords){
 const xs=keys.map(k=>unique(index,k,coords)).filter(x=>x?.w.length>=2);
 return new Set(xs.map(x=>x.value)).size===1?xs[0]:null;
}
// Only complete, nonoverlapping partitions of an auxiliary word are allowed.
// A specific written segment can claim a code only if its own lemma matches the
// lexicon and no other segment can claim that code. No code is inherited from
// the entire word simply because the segment is inside it.
function segmentEvidence(groups,token,matchMap,tokenIndex,compare){
 if(token.variant||!Array.isArray(token.codes)||!token.codes.length)return new Map();
 const parts=groups.map(g=>({g,m:matchMap.get(g.id)})).filter(x=>x.m?.j===tokenIndex).sort((a,b)=>a.m.offset[0]-b.m.offset[0]);
 if(parts.length<2||parts.some(x=>x.m.whole||x.m.mode!=="segment-stream"))return new Map();
 const l=parts[0].g.language,letters=S.letters(token.surface,l);if(!letters)return new Map();
 let end=0;for(const x of parts){const [a,b]=x.m.offset;if(x.g.language!==l||a!==end||b<=a||letters.slice(a,b)!==S.letters(x.g.surface,l))return new Map();end=b;}if(end!==letters.length)return new Map();
 const out=new Map();
 for(const {g,m} of parts){
  const lemma=g.lemma; if(!lemma)continue;
  const codes=token.codes.filter(c=>G.validCode(c,l)&&lexOK(compare(c,lemma))&&(!g.codes.length||g.codes.length===1&&g.codes[0]===c)&&!parts.some(x=>x.g.id!==g.id&&(x.g.codes.includes(c)||lexOK(compare(c,x.g.lemma||x.g.surface)))));
  if(codes.length!==1)continue;
  const c=codes[0],paired=(token.analyses||[]).filter(x=>x.code===c&&G.validMorph(x.morph||"")),morph=[...new Set(paired.map(x=>x.morph))];
  // A grammar tag for a whole token cannot be copied to an affix. A paired
  // explicit analysis of a distinct code is evidence of an individual segment.
  const graphemes=token.surface.normalize("NFD").match(/\p{L}\p{M}*/gu)||[],segmentForm=graphemes.slice(m.offset[0],m.offset[1]).join(""),exact=graphemes.length===letters.length&&S.strict(segmentForm,l)===S.strict(g.surface,l);
  const pairedMorph=exact&&token.codes.length>1&&morph.length===1&&token.system&&paired.length===1?morph:[];
  out.set(g.id,{code:c,morph:pairedMorph,offset:m.offset,partition:parts.map(x=>({id:x.g.id,offset:x.m.offset})),system:pairedMorph.length?token.system:null});
 }
 return out;
}
function decide(t,g,d,index,dict,ws,compare,neighbors=[]){
 const k=t.kind,hold=reason=>({reason}),take=(value,sources,reason,origin="internal",system="LBLA-interlineal")=>({value,sources,reason,origin,system}),self={edition:"LBLA-interlineal",file:t.file,paragraph:t.paragraph,markerNode:t.markerNode,coordinates:t.coordinates,sourceSha256:t.sourceSha256};
 if(g.fields.some(f=>f.kind===k||k==="morph"&&f.kind==="morphAdditional")||(g.correction?.complements||[]).some(f=>f.kind===k&&!f.referenceOnly))return hold("campo-previo-preservado");
 if(!["strong","morph","lemma"].includes(k))return PRIOR.decide(t,g,d,index,dict,ws,compare);
 if(t.coordinates.length!==1||!S.letters(d.surface,d.language)||d.codes.length>1||d.codes.length&&!d.code)return hold("reserva-o-ancla-ambigua");
 const key=keys(d),ctx=contextKeys(d,neighbors),ctxCode=contextWitness(index.contextCode,ctx,t.coordinates);
 const segment=ws.filter(x=>x.segmentVerified&&x.codes.length===1&&!x.variant&&G.validCode(x.codes[0],d.language)&&hex(x.source?.sha256)&&x.source.edition!=="GRK_OT_PLUS"&&d.lemma&&lexOK(compare(x.codes[0],d.lemma)));
 const whole=ws.filter(x=>x.whole&&!x.variant&&x.codes.length===1&&G.validCode(x.codes[0],d.language)&&S.letters(x.surface,d.language)===S.letters(d.surface,d.language)&&hex(x.source?.sha256)&&x.source.edition!=="GRK_OT_PLUS");
 const candidates=new Set([...segment,...whole].map(x=>x.codes[0]));
 if(candidates.size>1||d.code&&candidates.size&&!candidates.has(d.code))return hold("testigos-de-segmento-en-conflicto");
 const c=[...candidates][0],ext=[...segment,...whole].map(x=>({...x.source,code:x.codes[0]})),dictionary=dictionaryCodes(d,dict)[0],local=unique(index.conditioned,key.formLemma,t.coordinates);
 if(k==="strong"&&!d.code&&!d.absence&&d.lemma){
  if(c&&ctxCode&&c!==ctxCode.value||c&&local&&c!==local.value||c&&dictionary&&c!==dictionary)return hold("identidad-lexica-en-conflicto");
  if(segment.length&&c&&lexOK(compare(c,d.lemma))&&(dictionary===c||ctxCode?.value===c||local?.value===c||new Set(segment.map(x=>x.source.edition)).size>=2)&&(feature(g,d)===S.letters(d.lemma,d.language)||d.morph||segment.length>=2||ctxCode?.value===c))return take(c,[self,...ext,...(ctxCode?.value===c?ctxCode.w.slice(0,2):[])],"strong-segmento-delimitado-y-lexema-contrastado","external",null);
  if(ctxCode&&lexOK(compare(ctxCode.value,d.lemma))&&(!dictionary||dictionary===ctxCode.value)&&(!c||c===ctxCode.value)&&(!local||local.value===ctxCode.value))return take(ctxCode.value,ctxCode.w.slice(0,4).concat(ext),"strong-contexto-bilateral-documental");
 }
 if(k==="morph"&&d.lemma){
  const code=d.code||c||ctxCode?.value||dictionary,ctxMorph=ctx.map(x=>morphWitness(index.contextMorph,x,t.coordinates,code)).find(x=>x?.w.length>=2);
  if(code&&(!lexOK(compare(code,d.lemma))||c&&c!==code||ctxCode&&ctxCode.value!==code||local&&local.value!==code))return hold("morfologia-lexema-en-conflicto");
  if(ctxMorph){const [,v]=JSON.parse(ctxMorph.value);if(G.validMorph(v)&&(!code||d.code===code||ctxCode?.value===code||c===code))return take(v,ctxMorph.w.slice(0,3).concat(ext),"morfologia-contexto-bilateral-documental");}
  const bare=unique(index.bareMorph,key.formLemma,t.coordinates);
  if(bare?.w.length>=3&&S.inv(bare.value)&&feature(g,d)===S.letters(d.lemma,d.language)&&(!code||lexOK(compare(code,d.lemma))))return take(bare.value,bare.w.slice(0,4),"morfologia-invariable-sin-dependencia-de-strong");
  const ms=segment.filter(x=>x.codes[0]===code&&x.system&&x.morph.length===1&&G.validMorph(x.morph[0])),tags=new Set(ms.map(x=>JSON.stringify([x.system,x.morph[0]])));
  if(code&&ms.length&&tags.size===1&&(d.code===code||dictionary===code)&& (new Set(ms.map(x=>x.source.edition)).size>=2||bare?.value===ms[0].morph[0]&&bare.w.length>=1))return take(ms[0].morph[0],[self,...ms.map(x=>({...x.source,code,system:x.system})),...(bare?.value===ms[0].morph[0]?bare.w.slice(0,2):[])],"morfologia-par-explicito-de-segmento","external",ms[0].system);
 }
 // Previous rules can now run on a newly recovered lemma/code, never on another segment's code.
 return PRIOR.decide(t,g,d,index,dict,ws.filter(x=>!x.segmentVerified),compare);
}
async function inventory(P,report,newest,parent,previous,last,confirmed,latest){
 ensure(latest?.cert?.entries.length===2375&&await sha(P,latest.cert)===PARENT_SHA,"Activa primero COR-06.4 confirmado.");
 const all=await PRIOR.inventory(P,report,newest,parent,previous,last,confirmed),done=new Set(latest.cert.entries.map(loc)),rows=all.filter(t=>!done.has(loc(t))),counts=Object.fromEntries(KINDS.map(k=>[k,0]));
 for(const t of rows)counts[t.kind]++;
 ensure(rows.length===6070&&new Set(rows.map(markerLoc)).size===4800&&same(counts,BASE),"Saldo COR-06.4 distinto.");return rows;
}
function validValue(e){return typeof e.value==="string"&&Boolean(e.value)&&(e.origin==="classification"?e.kind==="strong"&&e.value===CLASS:e.kind==="strong"?G.validCode(e.value,e.language):e.kind==="morph"?G.validMorph(e.value):e.kind==="lemma"?Boolean(S.strict(e.value,e.language)):["surfaceTranslit","lemmaTranslit"].includes(e.kind)&&G.validTranslit(e.value))}
const makeEntry=M.makeEntry;
function complement(g,e){
 ensure(validValue(e),"Valor inválido.");
 if(e.origin==="derived"){const d=descriptor(g,true),form=e.kind==="surfaceTranslit"?d.surface:d.lemma;ensure(["surfaceTranslit","lemmaTranslit"].includes(e.kind)&&e.system===SYSTEM&&e.sourceForm===form&&romanize(form,g.language)===e.value,"Romanización no reproducible.");}
 const out=M.complement(g,e),f=out.correction.complements.at(-1);f.provenance="COR-06.5";if(e.origin==="external"&&e.kind==="morph")f.note="Análisis de la ocurrencia en el sistema morfológico de la edición indicada, sin conversión a la nomenclatura LBLA.";if(e.origin==="derived")f.note="Romanización segmentaria generada; no documental ni fonética.";return out;
}
async function apply(P,r,p,v,layer){
 const es=layer?.byParagraph.get(r.file+":"+p.ordinal);if(!es)return v;const by=new Map();for(const e of es){const a=by.get(e.markerNode)||[];a.push(e);by.set(e.markerNode,a)}
 let seen=0;const items=[];
 for(const g of v.items){const group=by.get(g.markerNode);if(!group){items.push(g);continue}const hash=await sha(P,G.state(g));let updated=g;
  for(const e of group){ensure(e.block===id(r)&&same(e.coordinates,r.coords)&&e.marker===g.marker&&e.language===g.language&&hash===e.stateSha256,"Marcador residual modificado.");updated=complement(updated,e);seen++}items.push(updated)}
 ensure(seen===es.length,"Destino ausente.");return {...v,items};
}
async function verify(P,c,latest,parent,cert){
 ensure(parent&&await sha(P,parent.cert)===PARENT_SHA&&c.o.m.id===P0.COLLECTION&&c.dictionary.identity.sha256===P0.DICT_SHA&&latest?.layer.covered.size===31103,"Restaura COR-06.4 primero.");
 ensure(cert?.schema===SCHEMA&&cert.collection===P0.COLLECTION&&cert.parentActivationSha256===PARENT_SHA&&cert.evidenceSha256===M.EVIDENCE&&cert.dictionarySha256===P0.DICT_SHA&&Array.isArray(cert.entries)&&cert.entries.length>0&&cert.entries.length<=6070,"Respaldo COR-06.5 incompatible.");
 const previousLocations=new Set(parent.cert.entries.map(loc)),rows=new Map(latest.layer.effective.map(r=>[id(r),r])),byParagraph=new Map(),seen=new Set(),recovered=Object.fromEntries(KINDS.map(k=>[k,0]));let derived=0,classified=0;
 for(const e of cert.entries){const r=rows.get(e.block),k=loc(e),special=e.origin==="derived";
  ensure(r&&r.file===e.file&&r.start<=e.paragraph&&r.end>=e.paragraph&&same(r.coords,e.coordinates)&&!seen.has(k)&&!previousLocations.has(k)&&c.o.m.files[e.file]?.sha256===e.sourceSha256&&hex(e.stateSha256)&&validValue(e)&&["internal","external","derived"].includes(e.origin)&&Array.isArray(e.sources)&&e.sources.every(s=>s.edition==="LBLA-interlineal"?c.o.m.files[s.file]?.sha256===s.sourceSha256:hex(s.sha256)&&(["he","arc"].includes(e.language)?["TAHOT","HEB_OT_PLUS"].includes(s.edition):["TAGNT","GRK_NT_WH_PLUS"].includes(s.edition))),"Complemento o testigo inválido.");
  if(special){ensure(e.sources.length===1&&e.sources[0].file===e.file&&e.sources[0].markerNode===e.markerNode,"Evidencia especial inválida.");if(e.origin==="derived"){ensure(e.system===SYSTEM&&romanize(e.sourceForm,e.language)===e.value,"Romanización inválida.");derived++}else classified++}else ensure(e.coordinates.length===1&&e.sources.length>=2,"Cotejo insuficiente.");
  seen.add(k);recovered[e.kind]++;const p=e.file+":"+e.paragraph,a=byParagraph.get(p)||[];a.push(e);byParagraph.set(p,a);
 }
 ensure(KINDS.every(k=>recovered[k]<=BASE[k])&&same(recovered,cert.stats.resolvedBySlot)&&same(cert.stats.remainingBySlot,Object.fromEntries(KINDS.map(k=>[k,BASE[k]-recovered[k]])))&&cert.stats.derivedTransliterations===derived&&cert.stats.classifiedWithoutStrong===classified&&cert.stats.newComplements===cert.entries.length-classified&&cert.stats.pendingFields===6070-cert.entries.length&&cert.stats.pendingMarkers===4800-cert.stats.resolvedMarkers&&cert.stats.resolvedMarkers>=0&&cert.stats.resolvedMarkers<=cert.entries.length&&cert.stats.primaryCoveragePercent===100*(677840-cert.stats.pendingMarkers)/677840&&cert.stats.pendingFieldsExcludingDerivedAndClassified===23859-cert.entries.length+derived&&cert.stats.documentaryResolvedMarkers>=0&&cert.stats.documentaryResolvedMarkers<=cert.stats.resolvedMarkers&&cert.stats.primaryCoveragePercentExcludingDerivedAndClassified===100*(655475+cert.stats.documentaryResolvedMarkers)/677840,"Saldo incoherente.");
 return {cert,byParagraph};
}
async function readActive(key,c,T,P,latest,parent){const binding=c.o.m.id+ACTIVE,record=await T.read(binding);if(!record)return null;const cert=await T.unseal(key,binding,record);ensure(await sha(P,cert)===record.digest,"Huella local distinta.");return verify(P,c,latest,parent,cert)}
const api={SCHEMA,ACTIVE,PARENT_SHA,BASE,KINDS,SYSTEM,CLASS,descriptor,dictIndex,keys,indexes,observe,decide,segmentEvidence,contextKeys,article,romanize,inventory,makeEntry,complement,apply,verify,readActive,sha,loc,markerLoc};
if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA_COR065=api;
})(globalThis);
