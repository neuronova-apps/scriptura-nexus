"use strict";
(function(root){
const G=typeof module==="object"&&module.exports?require("./recuperacion-cor0533-core.js"):root.SNBDA_COR0533,
 S=typeof module==="object"&&module.exports?require("./segmentacion-cor05332-core.js"):root.SNBDA_COR05332,
 M=typeof module==="object"&&module.exports?require("./recuperacion-cor061-core.js"):root.SNBDA_COR061,
 R=typeof module==="object"&&module.exports?require("./recuperacion-cor062-core.js"):root.SNBDA_COR062,
 P0=typeof module==="object"&&module.exports?require("./activacion-cor05332-core.js"):root.SNBDA_COR05332_ACT;
const SCHEMA="SN-BDA-09-COR-06.3-ACTIVATION-1",ACTIVE="|COR-06.3-activation-v1",PARENT_SHA="d2fa4e96a47115301e5538f5d74332a01cd02ac6483d7ae1f032f343f13b0bd0",BASE=Object.freeze({surface:0,surfaceTranslit:324,lemma:222,lemmaTranslit:222,morph:4468,strong:12268}),KINDS=Object.keys(BASE),SYSTEM="SN-romanizacion-segmentaria-2",CLASS="articulo-vocalico-no-independiente",ensure=(x,m)=>{if(!x)throw Error(m)},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),sha=M.sha,loc=M.loc,markerLoc=M.markerLoc,id=r=>[r.file,r.start,r.end].join(":"),hex=x=>/^[a-f0-9]{64}$/.test(x||""),txt=s=>String(s??"").trim().normalize("NFC"),lexOK=x=>["exact","normalized"].includes(x);
const descriptor=R.descriptor;
function lexicalKey(s,l){return S.strict(s,l)}
function dictIndex(pack){
 const exact=new Map(),normalized=new Map();
 for(const [code,rows] of Object.entries(pack.entries||{})){if(!Array.isArray(rows))continue;for(const r of rows){const l=code[0]==="G"?"grc":"he",f=lexicalKey(r.lemma,l),n=S.letters(r.lemma,l);if(!G.validCode(code,l)||!f||!n)continue;for(const [map,k] of [[exact,code[0]+":"+f],[normalized,code[0]+":"+n]]){let s=map.get(k);if(!s){s=new Set();map.set(k,s)}s.add(code)}}}
 return {exact,normalized};
}
function dictionaryCodes(d,index){if(!d.lemma||!d.strictLemma)return [];const prefix=d.language==="grc"?"G":"H",k=prefix+":"+d.strictLemma,n=prefix+":"+S.letters(d.lemma,d.language),a=index.exact.get(k),b=index.normalized.get(n);return a?.size===1?[...a]:!a?.size&&b?.size===1?[...b]:[]}
function keys(d){
 if(!["he","arc","grc"].includes(d.language)||!S.letters(d.surface,d.language))return {};
 return {form:JSON.stringify([d.language,d.strictSurface]),lemma:d.strictLemma?JSON.stringify([d.language,d.strictLemma]):null,formLemma:d.strictLemma?JSON.stringify([d.language,d.strictSurface,d.strictLemma]):null};
}
const indexes=()=>({form:new Map(),lemma:new Map(),formLemma:new Map()}),newBucket=()=>({values:new Map(),invalid:false});
function add(index,key,value,source){if(!key)return;let a=index.get(key);if(!a){a=newBucket();index.set(key,a)}let w=a.values.get(value);if(!w){w=[];a.values.set(value,w)}if(w.length<10&&!w.some(x=>x.coordinates[0]===source.coordinates[0]))w.push(source)}
function observe(index,eligible,g,d,source,compare){
 if(source.coordinates.length!==1)return;const k=keys(d);if(!k.form||!d.strictLemma||d.codes.length>1||(!d.code&&d.codes.length))return;
 const ref={edition:"LBLA-interlineal",...source,markerNode:g.markerNode};
 // Observe only documentary nodes, never previous inferred complements.
 if(d.code&&G.validCode(d.code,d.language)&&lexOK(compare(d.code,d.lemma))){
  if(eligible.form.has(k.form))add(index.form,k.form,JSON.stringify([d.lemma,d.code]),ref);
  if(eligible.lemma.has(k.lemma))add(index.lemma,k.lemma,d.code,ref);
 }
 if(d.morph&&G.validMorph(d.morph)&&!g.fields.some(f=>f.kind==="morphAdditional")){
  if(eligible.formLemma.has(k.formLemma))add(index.formLemma,k.formLemma,JSON.stringify([d.code||null,d.morph]),ref);
  // Morphological classes that are genuinely invariable can be corroborated across exact lemma occurrences.
  if(eligible.lemma.has(k.lemma))add(index.formLemma,"invariable:"+k.lemma,JSON.stringify([d.code||null,d.morph]),ref);
 }
}
function unique(index,key,coords,filter=()=>true){const a=index.get(key);if(!a)return null;const values=[...a.values].filter(([value])=>filter(value));if(values.length!==1)return null;const [value,w]=values[0];return {value,w:w.filter(s=>s.coordinates[0]!==coords[0])}}
function article(g,d){
 if(g.fields.some(f=>f.kind==="strong")||d.language!=="he"||d.code||d.codes.length||d.absence||d.morph!=="A"||d.strictLemma!==S.strict("הַ","he"))return false;
 const vowel=txt(d.surface).normalize("NFD").replace(/[\u0591-\u05AF\u05BD]/gu,"");
 return /^[\u05B6\u05B7\u05B8]$/u.test(vowel)&&g.fields.filter(f=>f.kind==="lexicalAdditional").length===1&&txt(g.fields.find(f=>f.kind==="lexicalAdditional").text)==="ה";
}
const vowels={"ְ":"ə","ֱ":"ĕ","ֲ":"ă","ֳ":"ŏ","ִ":"i","ֵ":"ē","ֶ":"e","ַ":"a","ָ":"ā","ֹ":"ō","ֺ":"ō","ֻ":"u","ׇ":"o"};
function romanize(form,lang){
 const standard=R.romanize(form,lang);if(standard)return standard;
 if(!["he","arc"].includes(lang))return null;
 const s=txt(form).normalize("NFD"),lead=s.match(/^[\u0591-\u05BD\u05BF\u05C1-\u05C2\u05C4-\u05C5\u05C7]+/u);if(!lead)return null;
 const marks=[...lead[0]].filter(c=>!/[\u0591-\u05AF\u05BD]/u.test(c));if(marks.length!==1||!vowels[marks[0]])return null;
 const rest=s.slice(lead[0].length),tail=rest?R.romanize(rest,lang):"";if(rest&&!tail)return null;return txt(vowels[marks[0]]+tail);
}
function decide(t,g,d,index,dict,ws,compare){
 const k=t.kind,hold=reason=>({reason}),take=(value,sources,reason,origin="internal",system="LBLA-interlineal",extra={})=>({value,sources,reason,origin,system,...extra}),self={edition:"LBLA-interlineal",file:t.file,paragraph:t.paragraph,markerNode:t.markerNode,coordinates:t.coordinates,sourceSha256:t.sourceSha256};
 if(g.fields.some(f=>f.kind===k||k==="morph"&&f.kind==="morphAdditional")||(g.correction?.complements||[]).some(f=>f.kind===k&&!f.referenceOnly))return hold("campo-documental-o-complemento-previo-preservado");
 if(k==="surfaceTranslit"||k==="lemmaTranslit"){
  const form=k==="surfaceTranslit"?d.surface:d.lemma,v=romanize(form,d.language);
  return v?take(v,[self],"romanizacion-segmentaria-del-original","derived",SYSTEM,{sourceForm:form}):hold("grafia-no-transliterable");
 }
 if(k==="strong"&&article(g,d))return take(CLASS,[self],"articulo-vocalico-segmentado-sin-strong-independiente","classification","clasificacion-gramatical");
 if(t.coordinates.length!==1||!S.letters(d.surface,d.language)||d.codes.length>1||d.codes.length&&!d.code)return hold("reserva-o-ancla-ambigua");
 const key=keys(d),usable=ws.filter(x=>x.whole&&x.exact&&!x.variant&&x.codes.length===1&&G.validCode(x.codes[0],d.language)&&hex(x.source?.sha256)&&x.source.edition!=="GRK_OT_PLUS"),codes=new Set(usable.map(x=>x.codes[0])),code=[...codes][0],eds=new Set(usable.map(x=>x.source.edition));
 if(codes.size>1||d.code&&code&&code!==d.code)return hold("strong-auxiliar-en-conflicto");
 const lex=dictionaryCodes(d,dict),lemmaEvidence=unique(index.lemma,key.lemma,t.coordinates),formEvidence=unique(index.form,key.form,t.coordinates);
 if(k==="lemma"&&!d.lemma&&formEvidence){
  const [value,c]=JSON.parse(formEvidence.value);
  if((!d.code||d.code===c)&&(!code||code===c)&&lexOK(compare(c,value))&&(code===c&&formEvidence.w.length>=2||formEvidence.w.length>=5&&new Set(formEvidence.w.map(x=>x.file)).size>=2))return take(value,formEvidence.w.slice(0,code?2:5).concat(usable.map(x=>({...x.source,code:c}))),"lema-por-forma-exacta-y-testigos");
 }
 if(k==="strong"&&!d.code&&!d.absence&&d.strictLemma){
  const candidate=lex[0],c=lemmaEvidence?.value;
  if((index.lemma.get(key.lemma)?.values.size||0)>1)return hold("testigos-lexicos-en-conflicto");
  if(candidate&&c&&candidate!==c||code&&candidate&&code!==candidate||code&&c&&code!==c)return hold("lexico-en-conflicto");
  if(code&&eds.size>=2&&lexOK(compare(code,d.lemma)))return take(code,usable.map(x=>({...x.source,code})),"strong-de-dos-ediciones-y-lema","external",null);
  if(candidate&&lexOK(compare(candidate,d.lemma))){
   if(code===candidate)return take(candidate,[self,...usable.map(x=>({...x.source,code:candidate}))],"strong-diccionario-univoco-y-ocurrencia-alineada","external",null);
   if(c===candidate&&lemmaEvidence.w.length>=3&&new Set(lemmaEvidence.w.map(x=>x.file)).size>=2)return take(candidate,lemmaEvidence.w.slice(0,3),"strong-lema-exacto-univoco-y-testigos");
  }
 }
 if(k==="morph"&&d.strictLemma){
  const matched=usable.filter(x=>!d.code||x.codes[0]===d.code),safeCode=d.code||code||lex[0],filter=v=>{const [c]=JSON.parse(v);return !safeCode||!c||c===safeCode};
  const full=unique(index.formLemma,key.formLemma,t.coordinates,filter),inv=unique(index.formLemma,"invariable:"+key.lemma,t.coordinates,filter);
  const pick=full?.w.length>=3?full:inv?.w.length>=5?inv:null;
  if(pick){const [c,value]=JSON.parse(pick.value);if(G.validMorph(value)&&(!safeCode||!c||c===safeCode)&&(!safeCode||lexOK(compare(safeCode,d.lemma)))&&(full===pick||S.inv(value)))return take(value,pick.w.slice(0,full===pick?3:5),"morfologia-forma-lema-o-categoria-invariable");}
  const ms=matched.filter(x=>x.system&&x.morph.length===1&&G.validMorph(x.morph[0])),v=new Set(ms.map(x=>JSON.stringify([x.system,x.morph[0]])));
  if(safeCode&&lexOK(compare(safeCode,d.lemma))&&ms.length&&v.size===1&&eds.size>=2){const [system,value]=JSON.parse([...v][0]);return take(value,matched.map(x=>({...x.source,code:safeCode,system:x.system||null})),"analisis-auxiliar-verificado-en-ocurrencia","external",system)}
 }
 return hold("evidencia-residual-insuficiente");
}
async function inventory(P,report,newest,parent,previous,last){
 ensure(last?.cert?.entries.length===10275&&await sha(P,last.cert)===PARENT_SHA,"Activa primero COR-06.2 confirmado.");
 const all=await R.inventory(P,report,newest,parent,previous),done=new Set(last.cert.entries.map(loc)),rows=all.filter(t=>!done.has(loc(t))),counts=Object.fromEntries(KINDS.map(k=>[k,0]));
 for(const t of rows)counts[t.kind]++;
 ensure(rows.length===17504&&new Set(rows.map(markerLoc)).size===13998&&same(counts,BASE),"Saldo COR-06.2 distinto.");return rows;
}
function validValue(e){return typeof e.value==="string"&&Boolean(e.value)&&(e.origin==="classification"?e.kind==="strong"&&e.value===CLASS:e.kind==="strong"?G.validCode(e.value,e.language):e.kind==="morph"?G.validMorph(e.value):e.kind==="lemma"?Boolean(S.strict(e.value,e.language)):["surfaceTranslit","lemmaTranslit"].includes(e.kind)&&G.validTranslit(e.value))}
const makeEntry=M.makeEntry;
function complement(g,e){
 ensure(validValue(e),"Valor inválido.");
 if(e.origin==="classification"){
  ensure(article(g,descriptor(g,true))&&e.kind==="strong"&&e.value===CLASS,"Clasificación de artículo no reproducible.");
  const old=g.correction||{},reservation=old.reservation?{...old.reservation,missing:old.reservation.missing.filter(k=>k!=="strong")}:null;
  ensure(!g.fields.some(f=>f.kind==="strong")&&!(old.complements||[]).some(f=>f.kind==="strong"&&!f.referenceOnly)&&!old.absence,"Strong existente.");
  return {...g,correction:{...old,absence:{reason:CLASS,provenance:"COR-06.3",classification:true,sources:e.sources},reservation:reservation?.missing.length?reservation:null}};
 }
 if(e.origin==="derived"){const d=descriptor(g,true),form=e.kind==="surfaceTranslit"?d.surface:d.lemma;ensure(["surfaceTranslit","lemmaTranslit"].includes(e.kind)&&e.system===SYSTEM&&e.sourceForm===form&&romanize(form,g.language)===e.value,"Romanización no reproducible.");}
 const out=M.complement(g,e),f=out.correction.complements.at(-1);f.provenance="COR-06.3";if(e.origin==="derived")f.note="Romanización segmentaria generada; no documental ni fonética.";return out;
}
async function apply(P,r,p,v,layer){
 const es=layer?.byParagraph.get(r.file+":"+p.ordinal);if(!es)return v;const by=new Map();for(const e of es){const a=by.get(e.markerNode)||[];a.push(e);by.set(e.markerNode,a)}
 let seen=0;const items=[];
 for(const g of v.items){const group=by.get(g.markerNode);if(!group){items.push(g);continue}const hash=await sha(P,G.state(g));let updated=g;
  for(const e of group){ensure(e.block===id(r)&&same(e.coordinates,r.coords)&&e.marker===g.marker&&e.language===g.language&&hash===e.stateSha256,"Marcador residual modificado.");updated=complement(updated,e);seen++}items.push(updated)}
 ensure(seen===es.length,"Destino ausente.");return {...v,items};
}
async function verify(P,c,latest,parent,cert){
 ensure(parent&&await sha(P,parent.cert)===PARENT_SHA&&c.o.m.id===P0.COLLECTION&&c.dictionary.identity.sha256===P0.DICT_SHA&&latest?.layer.covered.size===31103,"Restaura COR-06.2 primero.");
 ensure(cert?.schema===SCHEMA&&cert.collection===P0.COLLECTION&&cert.parentActivationSha256===PARENT_SHA&&cert.evidenceSha256===M.EVIDENCE&&cert.dictionarySha256===P0.DICT_SHA&&Array.isArray(cert.entries)&&cert.entries.length>0&&cert.entries.length<=17504,"Respaldo COR-06.3 incompatible.");
 const rows=new Map(latest.layer.effective.map(r=>[id(r),r])),byParagraph=new Map(),seen=new Set(),recovered=Object.fromEntries(KINDS.map(k=>[k,0]));let derived=0,classified=0;
 for(const e of cert.entries){const r=rows.get(e.block),k=loc(e),special=["derived","classification"].includes(e.origin);
  ensure(r&&r.file===e.file&&r.start<=e.paragraph&&r.end>=e.paragraph&&same(r.coords,e.coordinates)&&!seen.has(k)&&c.o.m.files[e.file]?.sha256===e.sourceSha256&&hex(e.stateSha256)&&validValue(e)&&["internal","external","derived","classification"].includes(e.origin)&&Array.isArray(e.sources)&&e.sources.every(s=>s.edition==="LBLA-interlineal"?c.o.m.files[s.file]?.sha256===s.sourceSha256:hex(s.sha256)),"Complemento o testigo inválido.");
  if(special){ensure(e.sources.length===1&&e.sources[0].file===e.file&&e.sources[0].markerNode===e.markerNode,"Evidencia especial inválida.");if(e.origin==="derived"){ensure(e.system===SYSTEM&&romanize(e.sourceForm,e.language)===e.value,"Romanización inválida.");derived++}else classified++}else ensure(e.coordinates.length===1&&e.sources.length>=2,"Cotejo insuficiente.");
  seen.add(k);recovered[e.kind]++;const p=e.file+":"+e.paragraph,a=byParagraph.get(p)||[];a.push(e);byParagraph.set(p,a);
 }
 ensure(KINDS.every(k=>recovered[k]<=BASE[k])&&same(recovered,cert.stats.resolvedBySlot)&&same(cert.stats.remainingBySlot,Object.fromEntries(KINDS.map(k=>[k,BASE[k]-recovered[k]])))&&cert.stats.derivedTransliterations===derived&&cert.stats.classifiedWithoutStrong===classified&&cert.stats.newComplements===cert.entries.length-classified&&cert.stats.pendingFields===17504-cert.entries.length&&cert.stats.pendingMarkers===13998-cert.stats.resolvedMarkers&&cert.stats.resolvedMarkers>=0&&cert.stats.resolvedMarkers<=cert.entries.length&&cert.stats.primaryCoveragePercent===100*(677840-cert.stats.pendingMarkers)/677840,"Saldo incoherente.");
 return {cert,byParagraph};
}
async function readActive(key,c,T,P,latest,parent){const binding=c.o.m.id+ACTIVE,record=await T.read(binding);if(!record)return null;const cert=await T.unseal(key,binding,record);ensure(await sha(P,cert)===record.digest,"Huella local distinta.");return verify(P,c,latest,parent,cert)}
const api={SCHEMA,ACTIVE,PARENT_SHA,BASE,KINDS,SYSTEM,CLASS,descriptor,dictIndex,keys,indexes,observe,decide,article,romanize,inventory,makeEntry,complement,apply,verify,readActive,sha,loc,markerLoc};
if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA_COR063=api;
})(globalThis);
