"use strict";
(function(root){
const G=typeof module==="object"&&module.exports?require("./recuperacion-cor0533-core.js"):root.SNBDA_COR0533,
 S=typeof module==="object"&&module.exports?require("./segmentacion-cor05332-core.js"):root.SNBDA_COR05332,
 M=typeof module==="object"&&module.exports?require("./recuperacion-cor061-core.js"):root.SNBDA_COR061,
 R=typeof module==="object"&&module.exports?require("./recuperacion-cor062-core.js"):root.SNBDA_COR062,
 LAST=typeof module==="object"&&module.exports?require("./recuperacion-cor063-core.js"):root.SNBDA_COR063,
 P0=typeof module==="object"&&module.exports?require("./activacion-cor05332-core.js"):root.SNBDA_COR05332_ACT;
const SCHEMA="SN-BDA-09-COR-06.4-ACTIVATION-1",ACTIVE="|COR-06.4-activation-v1",PARENT_SHA="37ffc60ffd9c9b595589a1f69a94358d1c248848806611ceccdecfa099227399",BASE=Object.freeze({surface:0,surfaceTranslit:26,lemma:146,lemmaTranslit:146,morph:3572,strong:4555}),KINDS=Object.keys(BASE),SYSTEM="SN-romanizacion-segmentaria-2",CLASS="articulo-vocalico-no-independiente",ensure=(x,m)=>{if(!x)throw Error(m)},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),sha=M.sha,loc=M.loc,markerLoc=M.markerLoc,id=r=>[r.file,r.start,r.end].join(":"),hex=x=>/^[a-f0-9]{64}$/.test(x||""),txt=s=>String(s??"").trim().normalize("NFC"),lexOK=x=>["exact","normalized"].includes(x);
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
const indexes=()=>({form:new Map(),lemma:new Map(),formLemma:new Map(),lexical:new Map(),conditioned:new Map(),translit:new Map()}),newBucket=()=>({values:new Map(),invalid:false});
function add(index,key,value,source){if(!key)return;let a=index.get(key);if(!a){a=newBucket();index.set(key,a)}let w=a.values.get(value);if(!w){w=[];a.values.set(value,w)}if(w.length<10&&!w.some(x=>x.coordinates[0]===source.coordinates[0]))w.push(source)}
function feature(g,d){const a=g.fields.filter(f=>f.kind==="lexicalAdditional");return a.length===1?S.letters(a[0].text,d.language):""}
function lexicalAnchor(g,d){const k=keys(d),x=feature(g,d);return k.formLemma&&x?JSON.stringify([k.formLemma,x]):null}
function observe(index,eligible,g,d,source,compare){
 if(source.coordinates.length!==1)return;const k=keys(d);
 const rawRef={edition:"LBLA-interlineal",...source,markerNode:g.markerNode};
 for(const kind of ["surfaceTranslit","lemmaTranslit"]){const form=kind==="surfaceTranslit"?d.surface:d.lemma,v=g.fields.filter(f=>f.kind===kind);if(form&&v.length===1&&typeof v[0].text==="string"&&G.validTranslit(txt(v[0].text))&&eligible.translit?.has(JSON.stringify([kind,d.language,txt(form)])))add(index.translit,JSON.stringify([kind,d.language,txt(form)]),txt(v[0].text),rawRef);}
 if(!k.form||!d.strictLemma||d.codes.length>1||(!d.code&&d.codes.length))return;
 const ref={edition:"LBLA-interlineal",...source,markerNode:g.markerNode};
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
function decide(t,g,d,index,dict,ws,compare){
 const k=t.kind,hold=reason=>({reason}),take=(value,sources,reason,origin="internal",system="LBLA-interlineal",extra={})=>({value,sources,reason,origin,system,...extra}),self={edition:"LBLA-interlineal",file:t.file,paragraph:t.paragraph,markerNode:t.markerNode,coordinates:t.coordinates,sourceSha256:t.sourceSha256};
 if(g.fields.some(f=>f.kind===k||k==="morph"&&f.kind==="morphAdditional")||(g.correction?.complements||[]).some(f=>f.kind===k&&!f.referenceOnly))return hold("campo-previo-preservado");
 if(k==="surfaceTranslit"||k==="lemmaTranslit"){
  const form=k==="surfaceTranslit"?d.surface:d.lemma,q=unique(index.translit,JSON.stringify([k,d.language,txt(form)]),t.coordinates);
  if(q?.w.length>=2)return take(q.value,q.w.slice(0,3),"romanizacion-documental-forma-exacta");
  const v=romanize(form,d.language);return v?take(v,[self],"romanizacion-segmentaria-reproducible","derived",SYSTEM,{sourceForm:form}):hold("grafia-no-transliterable");
 }
 if(t.coordinates.length!==1||!S.letters(d.surface,d.language)||d.codes.length>1||d.codes.length&&!d.code)return hold("reserva-o-ancla-ambigua");
 const key=keys(d),usable=ws.filter(x=>x.whole&&!x.variant&&S.letters(x.surface,d.language)===S.letters(d.surface,d.language)&&x.codes.length===1&&G.validCode(x.codes[0],d.language)&&hex(x.source?.sha256)&&x.source.edition!=="GRK_OT_PLUS"&&(x.exact||x.source.alignment==="whole-stream"||x.source.alignment==="unique-context-with-gaps")),codes=new Set(usable.map(x=>x.codes[0])),code=[...codes][0],eds=new Set(usable.map(x=>x.source.edition));
 if(codes.size>1||d.code&&code&&code!==d.code)return hold("strong-auxiliar-en-conflicto");
 const ext=usable.map(x=>({...x.source,code:x.codes[0]})),lex=dictionaryCodes(d,dict),forms=unique(index.form,key.form,t.coordinates),lemmaEvidence=unique(index.lemma,key.lemma,t.coordinates),lexical=unique(index.lexical,lexicalAnchor(g,d),t.coordinates),conditioned=unique(index.conditioned,JSON.stringify([key.formLemma,d.morph]),t.coordinates),sameForm=unique(index.conditioned,key.formLemma,t.coordinates);
 const consistent=[lexical,conditioned,sameForm].filter(Boolean),localCodes=new Set(consistent.map(x=>x.value));
 if(localCodes.size>1)return hold("particiones-lexicas-en-conflicto");
 const local=consistent.sort((a,b)=>b.w.length-a.w.length)[0],dictionary=lex[0],independent=x=>x?.w.length>=2;
 if(k==="lemma"&&!d.lemma){
  if(forms){const [value,c]=JSON.parse(forms.value);if((!d.code||d.code===c)&&(!code||code===c)&&lexOK(compare(c,value))&&(forms.w.length>=3&&new Set(forms.w.map(x=>x.file)).size>=2||forms.w.length>=1&&code===c))return take(value,forms.w.slice(0,3).concat(ext),"lema-forma-exacta-y-ocurrencia");}
  const c=d.code||code,rows=(dict.entries[c]||[]).filter(x=>S.letters(x.lemma,d.language)===S.letters(d.surface,d.language)),vals=[...new Set(rows.map(x=>txt(x.lemma)))];
  if(c&&code===c&&vals.length===1&&lexOK(compare(c,vals[0]))&&(!forms||JSON.parse(forms.value)[0]===vals[0]))return take(vals[0],[self,...ext],"lema-diccionario-y-palabra-alineada","external",null);
 }
 if(k==="strong"&&!d.code&&!d.absence&&d.strictLemma){
  if(code&&local&&code!==local.value)return hold("strong-local-y-auxiliar-en-conflicto");
  if(code&&dictionary&&code!==dictionary)return hold("strong-diccionario-en-conflicto");
  if(code&&lexOK(compare(code,d.lemma))&&(eds.size>=2||dictionary===code||local?.value===code&&local.w.length>=1))return take(code,[self,...ext,...(local?.value===code?local.w.slice(0,2):[])],"strong-alineacion-ampliada-y-lexema","external",null);
  // Exact lexical subpartition reconciles homonyms; the broad lemma alone never votes away a conflict.
  if(local&&independent(local)&&lexOK(compare(local.value,d.lemma))&&(!dictionary||dictionary===local.value)&&(feature(g,d)===S.letters(d.lemma,d.language)||d.morph)&&(!code||code===local.value))return take(local.value,local.w.slice(0,4),"strong-subparticion-documental-forma-lema-rasgo");
  if(dictionary&&lexOK(compare(dictionary,d.lemma))&&feature(g,d)===S.letters(d.lemma,d.language)&&lemmaEvidence?.value===dictionary&&lemmaEvidence.w.length>=1)return take(dictionary,[self,...lemmaEvidence.w.slice(0,3)],"strong-lema-lexical-explicito-y-testigo");
 }
 if(k==="morph"&&d.strictLemma){
  const c=d.code||code||local?.value||dictionary;
  if(!c||!lexOK(compare(c,d.lemma))||code&&c!==code||local&&c!==local.value)return hold("morfologia-sin-lexema-conciliado");
  const full=morphWitness(index.formLemma,key.formLemma,t.coordinates,c),inv=morphWitness(index.formLemma,"invariable:"+key.lemma,t.coordinates,c);
  const matched=usable.filter(x=>x.codes[0]===c),ms=matched.filter(x=>x.exact&&x.system&&x.morph.length===1&&G.validMorph(x.morph[0])),sameSystems=new Map();
  for(const w of ms){const set=sameSystems.get(w.system)||new Set();set.add(w.morph[0]);sameSystems.set(w.system,set)}
  if([...sameSystems.values()].some(x=>x.size>1))return hold("morfologia-auxiliar-en-conflicto");
  if(full?.w.length>=1&&matched.some(x=>x.exact)){const [,v]=JSON.parse(full.value);if(G.validMorph(v)&&!ms.some(x=>x.system==="LBLA-interlineal"&&x.morph[0]!==v))return take(v,full.w.slice(0,3).concat(ext),"morfologia-documental-y-ocurrencia-alineada");}
  if(inv?.w.length>=2){const [,v]=JSON.parse(inv.value);if(S.inv(v)&&G.validMorph(v)&&(!full||JSON.parse(full.value)[1]===v))return take(v,inv.w.slice(0,4),"morfologia-invariable-con-lexema-verificado");}
  // A source analysis is preserved verbatim in its own system, not silently converted to LBLA notation.
  if(ms.length&&sameSystems.size===1&&(d.code===c||dictionary===c||eds.size>=2)&&(!full||JSON.parse(full.value)[1]===ms[0].morph[0]||ms[0].system!=="LBLA-interlineal")){
   const w=ms[0];return take(w.morph[0],[self,...ms.map(x=>({...x.source,code:c,system:x.system}))],"morfologia-documental-de-la-ocurrencia-alineada","external",w.system);
  }
 }
 return hold("evidencia-residual-insuficiente");
}
async function inventory(P,report,newest,parent,previous,last,confirmed){
 ensure(confirmed?.cert?.entries.length===9059&&await sha(P,confirmed.cert)===PARENT_SHA,"Activa primero COR-06.3 confirmado.");
 const all=await LAST.inventory(P,report,newest,parent,previous,last),done=new Set(confirmed.cert.entries.map(loc)),rows=all.filter(t=>!done.has(loc(t))),counts=Object.fromEntries(KINDS.map(k=>[k,0]));
 for(const t of rows)counts[t.kind]++;
 ensure(rows.length===8445&&new Set(rows.map(markerLoc)).size===5729&&same(counts,BASE),"Saldo COR-06.3 distinto.");return rows;
}
function validValue(e){return typeof e.value==="string"&&Boolean(e.value)&&(e.origin==="classification"?e.kind==="strong"&&e.value===CLASS:e.kind==="strong"?G.validCode(e.value,e.language):e.kind==="morph"?G.validMorph(e.value):e.kind==="lemma"?Boolean(S.strict(e.value,e.language)):["surfaceTranslit","lemmaTranslit"].includes(e.kind)&&G.validTranslit(e.value))}
const makeEntry=M.makeEntry;
function complement(g,e){
 ensure(validValue(e),"Valor inválido.");
 if(e.origin==="derived"){const d=descriptor(g,true),form=e.kind==="surfaceTranslit"?d.surface:d.lemma;ensure(["surfaceTranslit","lemmaTranslit"].includes(e.kind)&&e.system===SYSTEM&&e.sourceForm===form&&romanize(form,g.language)===e.value,"Romanización no reproducible.");}
 const out=M.complement(g,e),f=out.correction.complements.at(-1);f.provenance="COR-06.4";if(e.origin==="external"&&e.kind==="morph")f.note="Análisis de la ocurrencia en el sistema morfológico de la edición indicada, sin conversión a la nomenclatura LBLA.";if(e.origin==="derived")f.note="Romanización segmentaria generada; no documental ni fonética.";return out;
}
async function apply(P,r,p,v,layer){
 const es=layer?.byParagraph.get(r.file+":"+p.ordinal);if(!es)return v;const by=new Map();for(const e of es){const a=by.get(e.markerNode)||[];a.push(e);by.set(e.markerNode,a)}
 let seen=0;const items=[];
 for(const g of v.items){const group=by.get(g.markerNode);if(!group){items.push(g);continue}const hash=await sha(P,G.state(g));let updated=g;
  for(const e of group){ensure(e.block===id(r)&&same(e.coordinates,r.coords)&&e.marker===g.marker&&e.language===g.language&&hash===e.stateSha256,"Marcador residual modificado.");updated=complement(updated,e);seen++}items.push(updated)}
 ensure(seen===es.length,"Destino ausente.");return {...v,items};
}
async function verify(P,c,latest,parent,cert){
 ensure(parent&&await sha(P,parent.cert)===PARENT_SHA&&c.o.m.id===P0.COLLECTION&&c.dictionary.identity.sha256===P0.DICT_SHA&&latest?.layer.covered.size===31103,"Restaura COR-06.3 primero.");
 ensure(cert?.schema===SCHEMA&&cert.collection===P0.COLLECTION&&cert.parentActivationSha256===PARENT_SHA&&cert.evidenceSha256===M.EVIDENCE&&cert.dictionarySha256===P0.DICT_SHA&&Array.isArray(cert.entries)&&cert.entries.length>0&&cert.entries.length<=8445,"Respaldo COR-06.4 incompatible.");
 const previousLocations=new Set(parent.cert.entries.map(loc)),rows=new Map(latest.layer.effective.map(r=>[id(r),r])),byParagraph=new Map(),seen=new Set(),recovered=Object.fromEntries(KINDS.map(k=>[k,0]));let derived=0,classified=0;
 for(const e of cert.entries){const r=rows.get(e.block),k=loc(e),special=e.origin==="derived";
  ensure(r&&r.file===e.file&&r.start<=e.paragraph&&r.end>=e.paragraph&&same(r.coords,e.coordinates)&&!seen.has(k)&&!previousLocations.has(k)&&c.o.m.files[e.file]?.sha256===e.sourceSha256&&hex(e.stateSha256)&&validValue(e)&&["internal","external","derived"].includes(e.origin)&&Array.isArray(e.sources)&&e.sources.every(s=>s.edition==="LBLA-interlineal"?c.o.m.files[s.file]?.sha256===s.sourceSha256:hex(s.sha256)&&(["he","arc"].includes(e.language)?["TAHOT","HEB_OT_PLUS"].includes(s.edition):["TAGNT","GRK_NT_WH_PLUS"].includes(s.edition))),"Complemento o testigo inválido.");
  if(special){ensure(e.sources.length===1&&e.sources[0].file===e.file&&e.sources[0].markerNode===e.markerNode,"Evidencia especial inválida.");if(e.origin==="derived"){ensure(e.system===SYSTEM&&romanize(e.sourceForm,e.language)===e.value,"Romanización inválida.");derived++}else classified++}else ensure(e.coordinates.length===1&&e.sources.length>=2,"Cotejo insuficiente.");
  seen.add(k);recovered[e.kind]++;const p=e.file+":"+e.paragraph,a=byParagraph.get(p)||[];a.push(e);byParagraph.set(p,a);
 }
 ensure(KINDS.every(k=>recovered[k]<=BASE[k])&&same(recovered,cert.stats.resolvedBySlot)&&same(cert.stats.remainingBySlot,Object.fromEntries(KINDS.map(k=>[k,BASE[k]-recovered[k]])))&&cert.stats.derivedTransliterations===derived&&cert.stats.classifiedWithoutStrong===classified&&cert.stats.newComplements===cert.entries.length-classified&&cert.stats.pendingFields===8445-cert.entries.length&&cert.stats.pendingMarkers===5729-cert.stats.resolvedMarkers&&cert.stats.resolvedMarkers>=0&&cert.stats.resolvedMarkers<=cert.entries.length&&cert.stats.primaryCoveragePercent===100*(677840-cert.stats.pendingMarkers)/677840&&cert.stats.pendingFieldsExcludingDerivedAndClassified===26221-cert.entries.length+derived&&cert.stats.documentaryResolvedMarkers>=0&&cert.stats.documentaryResolvedMarkers<=cert.stats.resolvedMarkers&&cert.stats.primaryCoveragePercentExcludingDerivedAndClassified===100*(654573+cert.stats.documentaryResolvedMarkers)/677840,"Saldo incoherente.");
 return {cert,byParagraph};
}
async function readActive(key,c,T,P,latest,parent){const binding=c.o.m.id+ACTIVE,record=await T.read(binding);if(!record)return null;const cert=await T.unseal(key,binding,record);ensure(await sha(P,cert)===record.digest,"Huella local distinta.");return verify(P,c,latest,parent,cert)}
const api={SCHEMA,ACTIVE,PARENT_SHA,BASE,KINDS,SYSTEM,CLASS,descriptor,dictIndex,keys,indexes,observe,decide,article,romanize,inventory,makeEntry,complement,apply,verify,readActive,sha,loc,markerLoc};
if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA_COR064=api;
})(globalThis);
