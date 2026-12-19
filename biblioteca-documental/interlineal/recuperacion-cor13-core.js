"use strict";
(function(root){
const G=typeof module==="object"&&module.exports?require("./recuperacion-cor0533-core.js"):root.SNBDA_COR0533,
 S=typeof module==="object"&&module.exports?require("./segmentacion-cor05332-core.js"):root.SNBDA_COR05332,
 M=typeof module==="object"&&module.exports?require("./recuperacion-cor061-core.js"):root.SNBDA_COR061,
 R=typeof module==="object"&&module.exports?require("./recuperacion-cor062-core.js"):root.SNBDA_COR062,
 LAST=typeof module==="object"&&module.exports?require("./recuperacion-cor063-core.js"):root.SNBDA_COR063,
 PRIOR=typeof module==="object"&&module.exports?require("./recuperacion-cor064-core.js"):root.SNBDA_COR064,
 PREVIOUS=typeof module==="object"&&module.exports?require("./recuperacion-cor065-core.js"):root.SNBDA_COR065,
 PARENT066=typeof module==="object"&&module.exports?require("./recuperacion-cor066-core.js"):root.SNBDA_COR066,
 PARENT067=typeof module==="object"&&module.exports?require("./recuperacion-cor067-core.js"):root.SNBDA_COR067,
 PARENT07=typeof module==="object"&&module.exports?require("./recuperacion-cor07-core.js"):root.SNBDA_COR07,
 PARENT08=typeof module==="object"&&module.exports?require("./recuperacion-cor08-core.js"):root.SNBDA_COR08,
 PARENT09=typeof module==="object"&&module.exports?require("./recuperacion-cor09-core.js"):root.SNBDA_COR09,
 PARENT10=typeof module==="object"&&module.exports?require("./recuperacion-cor10-core.js"):root.SNBDA_COR10,
 PARENT11=typeof module==="object"&&module.exports?require("./recuperacion-cor11-core.js"):root.SNBDA_COR11,
 PARENT12=typeof module==="object"&&module.exports?require("./recuperacion-cor12-core.js"):root.SNBDA_COR12,
 SOURCES=typeof module==="object"&&module.exports?require("./recuperacion-cor13-fuentes.js"):root.SNBDA_COR13_SOURCES,
 P0=typeof module==="object"&&module.exports?require("./activacion-cor05332-core.js"):root.SNBDA_COR05332_ACT;
const SCHEMA="SN-BDA-09-COR-13-ACTIVATION-1",ACTIVE="|COR-13-activation-v1",PARENT_SHA="d6eeb8f6d3fb9d8baa076b5cbe116dcdc1272ece1d1a06c955c305c96e875a94",BASE=Object.freeze({surface:0,surfaceTranslit:0,lemma:89,lemmaTranslit:91,morph:371,strong:350}),KINDS=Object.keys(BASE),SYSTEM="SN-romanizacion-segmentaria-2",CLASS="prefijo-ligado-sin-strong-independiente-oshb",STEP_CLASS="afijo-ligado-sin-strong-tradicional-step",COMPOUND_CLASS="expresion-compuesta-sin-strong-unico",FAMILY_CLASS="afijo-gramatical-documentado-familia-step",FAMILY_COMPOUND="expresion-compuesta-familia-sin-strong-unico",ARTICLE_CLASS="articulo-vocal-documentado-lbla",ensure=(x,m)=>{if(!x)throw Error(m)},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),sha=M.sha,loc=M.loc,markerLoc=M.markerLoc,id=r=>[r.file,r.start,r.end].join(":"),hex=x=>/^[a-f0-9]{64}$/.test(x||""),txt=s=>String(s??"").trim().normalize("NFC"),lexOK=x=>["exact","normalized"].includes(x);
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
 const lex=g.fields.filter(f=>f.kind==="lexicalAdditional"),trans=g.fields.filter(f=>f.kind==="lemmaTranslit");
 return /^[\u05B6\u05B7\u05B8]$/u.test(vowel)&&(lex.length===1&&txt(lex[0].text)==="ה"||lex.length===0&&trans.length===1&&["hǎ","ha","hă","hā"].includes(txt(trans[0].text)));
}
const vowels={"ְ":"ə","ֱ":"ĕ","ֲ":"ă","ֳ":"ŏ","ִ":"i","ֵ":"ē","ֶ":"e","ַ":"a","ָ":"ā","ֹ":"ō","ֺ":"ō","ֻ":"u","ׇ":"o"};
function romanize(form,lang){
 const standard=LAST.romanize(form,lang);if(standard)return standard;
 if(["he","arc"].includes(lang)&&/[־׀\s]/u.test(txt(form))){const parts=txt(form).split(/[־׀\s]+/u).filter(Boolean);if(parts.length&&parts.every(x=>S.strict(x,lang))){const values=parts.map(x=>romanize(x,lang));if(values.every(Boolean)){const v=values.join("-");if(G.validTranslit(v))return v;}}}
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
const prefixLetters={b:"ב",c:"ו",d:"ה",k:"כ",l:"ל",m:"מ"};
const prefixGrammar=(sym,local,external)=>sym==="d"?["A","HTd","ATd"].includes(local)&&/[HA]Td$/.test(external):sym==="c"?["C","HC","AC"].includes(local)&&/[HA]C$/.test(external):["P","HR","AR"].includes(local)&&/[HA]R$/.test(external);
function prefixEvidence(d,w,dict,ws){
 if(!w||w.source?.edition!=="OSHB"||w.source.revision!==SOURCES.HB_REF||w.code||!w.symbol||w.source.symbol!==w.symbol||w.segments<2||w.segment>=w.segments-1||d.absence||d.code||d.codes.length)return false;
 const p=prefixLetters[w.symbol],s=S.letters(d.surface,d.language),l=S.letters(d.lemma,d.language);
 // Bound prefixes must be identified explicitly by the source, the written
 // segment, and its LBLA lemma. A lexicon entry or documentary code blocks classification.
 if(!p||s!==p||l!==p||S.letters(w.surface,d.language)!==p||!d.morph)return false;
 if(!prefixGrammar(w.symbol,d.morph,w.morph))return false;
 if(dict.normalized.get("H:"+l)?.size||ws.some(x=>(x.segmentVerified||x.whole&&x.exact)&&!x.variant&&x.codes.length))return false;
 return true;
}
function decideOne(t,g,d,index,dict,ws,compare,neighbors=[],external=null){
 const k=t.kind,hold=reason=>({reason}),take=(value,sources,reason,origin="external",system=null)=>({value,sources,reason,origin,system}),self={edition:"LBLA-interlineal",file:t.file,paragraph:t.paragraph,markerNode:t.markerNode,coordinates:t.coordinates,sourceSha256:t.sourceSha256};
 if(g.fields.some(f=>f.kind===k||k==="morph"&&f.kind==="morphAdditional")||(g.correction?.complements||[]).some(f=>f.kind===k&&!f.referenceOnly))return hold("campo-previo-preservado");
 if(!external||t.coordinates.length!==1||!["he","arc","grc"].includes(d.language))return PREVIOUS.decide(t,g,d,index,dict,ws,compare,neighbors);
 const w=external,src=w.source,validSource=src&&hex(src.sha256)&&["explicit-segment-full-stream","explicit-segment-local-window","explicit-segment-character-window"].includes(src.alignment)&&(w.language==="grc"?(src.edition==="MorphGNT"&&src.revision===SOURCES.GNT_REF||src.edition==="Tischendorf-2.8"&&src.revision===SOURCES.TIS_REF):src.edition==="OSHB"&&src.revision===SOURCES.HB_REF);
 if(!validSource||w.language!==d.language||S.letters(w.surface,d.language)!==S.letters(d.surface,d.language))return hold("testimonio-externo-no-conciliado");
 const spell=w.exact&&S.strict(w.surface,d.language)===S.strict(d.surface,d.language),lex=d.lemma,greek=w.language==="grc",sameLemma=greek&&lex&&S.strict(w.lemma,"grc")===S.strict(lex,"grc");
 const externalCode=w.code||null,dictCode=dictionaryCodes(d,dict)[0],local=unique(index.conditioned,keys(d).formLemma,t.coordinates);
 const witnesses=ws.filter(x=>!x.variant&&(x.segmentVerified||x.whole&&x.exact)&&x.codes.length===1);
 const conflicting=code=>witnesses.some(x=>x.codes[0]!==code&&lex&&lexOK(compare(x.codes[0],lex)))||local&&local.value!==code&&lex&&lexOK(compare(local.value,lex));
 const prefix=src.edition==="OSHB"&&w.symbol&&prefixLetters[w.symbol]===S.letters(d.surface,d.language)&&w.segments>1&&w.segment<w.segments-1&&lex&&S.letters(lex,d.language)===prefixLetters[w.symbol];
 if(k==="strong"&&!d.code&&!d.absence){
  if(prefixEvidence(d,w,dict,ws))return take(CLASS,[self,src],"prefijo-ligado-identificado-sin-numero-tradicional","classification","OSHB");
  if(externalCode&&lex&&(!greek||sameLemma&&spell)&&lexOK(compare(externalCode,lex))&&(!dictCode||dictCode===externalCode)&&!conflicting(externalCode))return take(externalCode,[self,src],"strong-de-segmento-documentado","external",null);
  if(greek&&sameLemma&&spell&&dictCode&&lexOK(compare(dictCode,lex))&&!conflicting(dictCode))return take(dictCode,[self,src],"strong-lema-morphgnt-y-diccionario-univoco","external",null);
 }
 if(k==="lemma"&&!d.lemma&&spell){
  if(greek&&S.strict(w.lemma,"grc")&&(!d.code||lexOK(compare(d.code,w.lemma))))return take(w.lemma,[self,src],"lema-de-ocurrencia-exacta","external",src.edition);
  if(externalCode&&(!d.code||d.code===externalCode)){
   const rows=(dict.entries[externalCode]||[]).filter(x=>S.strict(x.lemma,d.language)),vals=[...new Set(rows.map(x=>txt(x.lemma)))];
   if(vals.length===1&&lexOK(compare(externalCode,vals[0])))return take(vals[0],[self,src],"lema-oshb-y-diccionario-univoco","external",null);
  }
 }
 if(k==="morph"&&spell&&w.morph&&G.validMorph(w.morph)&&w.system){
  const ok=greek?sameLemma&&(!d.code||lexOK(compare(d.code,w.lemma))):externalCode?Boolean(lex&&lexOK(compare(externalCode,lex))&&(!d.code||d.code===externalCode)&&!conflicting(externalCode)):prefix;
  if(ok)return take(w.morph,[self,src],"morfologia-de-segmento-documentado-en-fuente-nueva","external",w.system);
 }
 // Do not bypass contradictory explicit code or lemma in the new source.
 if(externalCode&&d.code&&externalCode!==d.code||externalCode&&d.lemma&&lexOK(compare(externalCode,d.lemma))&&conflicting(externalCode)||greek&&d.lemma&&!sameLemma)return hold("testimonio-nuevo-en-conflicto");
 return PREVIOUS.decide(t,g,d,index,dict,ws,compare,neighbors);
}
function decideDirect(t,g,d,index,dict,ws,compare,neighbors=[],external=[]){
 const xs=Array.isArray(external)?external:external?[external]:[];
 if(!xs.length)return PARENT066.decide(t,g,d,index,dict,ws,compare,neighbors,null);
 const codes=new Set(xs.filter(w=>w.code).map(w=>w.code)),lemmas=new Set(xs.filter(w=>w.lemma).map(w=>S.letters(w.lemma,d.language)));
 if(codes.size>1||lemmas.size>1)return {reason:"testimonios-externos-en-conflicto"};
 const proposals=xs.map(w=>decideOne(t,g,d,index,dict,ws,compare,neighbors,w));
 if(proposals.some(x=>x.reason==="testimonio-nuevo-en-conflicto"))return {reason:"testimonio-nuevo-en-conflicto"};
 const good=proposals.filter(x=>x.value);
 if(!good.length)return proposals[0];
 if(t.kind!=="morph"&&new Set(good.map(x=>x.value)).size>1)return {reason:"testimonios-externos-en-conflicto"};
 const externalGood=good.filter(x=>x.origin==="external"||x.origin==="classification");
 if(t.kind==="morph"&&externalGood.length>1&&new Set(externalGood.map(x=>x.system)).size===1&&new Set(externalGood.map(x=>x.value)).size>1)return {reason:"morfologias-en-conflicto"};
 return externalGood[0]||good[0];
}
// A concordance assertion is a reconstruction, not a claim that the target
// verse is attested. Use only actual annotated exact forms, a known lexical
// identity and distinct donor verses. Never propagate inferred entries as donors.
function concordanceDecision(t,g,d,index,dict,ws,compare,external,concordance){
 const hold=reason=>({reason}),k=t.kind;
 if(!["strong","morph","lemma"].includes(k)||t.coordinates.length!==1||!d.strictSurface||d.codes.length>1||d.absence)return hold("reserva-o-ancla-ambigua");
 const bucket=concordance?.get(SOURCES.formKey(d.surface,d.language));if(!bucket)return hold("sin-concordancia-exacta");
 const self={edition:"LBLA-interlineal",file:t.file,paragraph:t.paragraph,markerNode:t.markerNode,coordinates:t.coordinates,sourceSha256:t.sourceSha256};
 const donors=[...bucket.values()].flat().filter(w=>w.source.book+"."+w.source.chapter+"."+w.source.verse!==t.coordinates[0]);
 const lex=d.lemma,dc=dictionaryCodes(d,dict)[0],local=unique(index.conditioned,keys(d).formLemma,t.coordinates);
 const direct=Array.isArray(external)?external:external?[external]:[];
 const directCodes=[...new Set([...ws.filter(x=>!x.variant&&(x.segmentVerified||x.whole&&x.exact)&&x.codes.length===1).map(x=>x.codes[0]),...direct.filter(w=>w.code).map(w=>w.code)])];
 const compatible=w=>w.language===d.language&&w.exact&&w.source.alignment==="concordance-exact-form"&&(!w.lemma||!lex||S.strict(w.lemma,d.language)===S.strict(lex,d.language))&&(!w.code||!lex||lexOK(compare(w.code,lex)));
 const eligible=donors.filter(compatible),coded=eligible.filter(w=>w.code&&G.validCode(w.code,d.language));
 const independent=xs=>new Set(xs.map(w=>[w.source.book,w.source.chapter,w.source.verse].join("."))).size>=2;
 const sources=xs=>[self,...xs.filter((w,i,a)=>a.findIndex(z=>same(z.source,w.source))===i).slice(0,8).map(w=>w.source)];
 const take=(v,xs,system,reason)=>({value:v,sources:sources(xs),reason,origin:"reconstructed",system});
 if(k==="strong"&&!d.code&&lex&&dc&&lexOK(compare(dc,lex))){
  // Even a different lemma in a rival witness cannot override the target lemma.
  // But an actual competing code compatible with that lemma always blocks.
  if(directCodes.some(c=>c!==dc)||local&&local.value!==dc||coded.some(w=>w.code!==dc))return hold("concordancia-strong-en-conflicto");
  const hits=coded.filter(w=>w.code===dc);
  if(independent(hits)&&!eligible.some(w=>w.symbol))return take(dc,hits,null,"strong-reconstruido-concordancia-exacta-y-lema");
 }
 if(k==="morph"&&lex){
  const code=d.code||dc;if(!code||!lexOK(compare(code,lex))||directCodes.some(c=>c!==code)||local&&local.value!==code)return hold("concordancia-morfologia-lexema-en-conflicto");
  // Explicitly filter by established lexical identity. Do not vote between
  // incompatible tags within a source grammar system.
  const hits=eligible.filter(w=>w.system&&G.validMorph(w.morph||"")&&(w.code===code||!w.code&&w.lemma&&S.strict(w.lemma,d.language)===d.strictLemma));
  for(const system of ["OSHM","MorphGNT-CCAT","Robinson"]){
   const xs=hits.filter(w=>w.system===system),tags=new Set(xs.map(w=>w.morph));
   if(tags.size!==1||!independent(xs))continue;const v=xs[0].morph;
   if(direct.some(w=>w.system===system&&w.exact&&w.morph!==v)||ws.some(w=>w.system===system&&!w.variant&&w.whole&&w.exact&&w.morph.length===1&&w.morph[0]!==v))continue;
   return take(v,xs,system,"morfologia-reconstruida-concordancia-exacta-y-lexema");
  }
 }
 if(k==="lemma"&&!lex&&d.code){
  if(directCodes.some(c=>c!==d.code))return hold("concordancia-lema-en-conflicto");
  const hits=coded.filter(w=>w.code===d.code&&w.lemma&&lexOK(compare(d.code,w.lemma))),vals=new Set(hits.map(w=>txt(w.lemma)));
  if(vals.size===1&&independent(hits))return take(hits[0].lemma,hits,null,"lema-reconstruido-concordancia-exacta-y-strong");
 }
 return hold("concordancia-insuficiente-o-ambigua");
}
function lexicalDecision(t,g,d,index,dict,ws,compare,external,lexicon){
 if(t.kind!=="strong"||d.code||d.absence||!d.strictLemma||!d.strictSurface||t.coordinates.length!==1||!["he","arc"].includes(d.language))return null;
 const key=SOURCES.formKey(d.lemma,d.language),rows=lexicon?.get(key)||[],dc=dictionaryCodes(d,dict)[0];
 // Extended or unified numbers are never collapsed into a traditional code.
 if(!dc||!lexOK(compare(dc,d.lemma))||dict.exact.get("H:"+d.strictLemma)?.size!==1||!rows.length||rows.some(w=>w.code!==dc)||!rows.some(w=>w.conventional))return null;
 const rawLex=g.fields.filter(f=>f.kind==="lexicalAdditional");
 if(d.strictSurface!==d.strictLemma&&!(d.morph&&rawLex.length===1&&S.strict(rawLex[0].text,d.language)===d.strictLemma))return null;
 const xs=Array.isArray(external)?external:external?[external]:[],local=unique(index.conditioned,keys(d).formLemma,t.coordinates);
 if(xs.some(w=>w.symbol))return null;
 const alternatives=[...new Set([...xs.filter(w=>w.code).map(w=>w.code),...ws.filter(w=>!w.variant&&(w.segmentVerified||w.whole&&w.exact)&&w.codes.length===1).map(w=>w.codes[0]),...(local?[local.value]:[])])].filter(c=>c!==dc);
 // Only reconcile rivals demonstrably incompatible with the explicit LBLA
 // lemma. Unknown, multiple or lexically compatible rivals remain reserved.
 if(alternatives.length&&(!(rawLex.length===1&&S.strict(rawLex[0].text,d.language)===d.strictLemma)||alternatives.some(c=>compare(c,d.lemma)!=="different")))return null;
 const self={edition:"LBLA-interlineal",file:t.file,paragraph:t.paragraph,markerNode:t.markerNode,coordinates:t.coordinates,sourceSha256:t.sourceSha256};
 return {value:dc,sources:[self,rows.find(w=>w.conventional).source],reason:"strong-reconstruido-lema-documental-doble-lexicon",origin:"reconstructed",system:"Strong tradicional",rejectedCodes:alternatives};
}
function priorDecide(t,g,d,index,dict,ws,compare,neighbors=[],external=[],concordance=null,lexicon=null){
 const direct=decideDirect(t,g,d,index,dict,ws,compare,neighbors,external);
 if(direct.value||/preservado|contradic/.test(direct.reason))return direct;
 if(/conflicto/.test(direct.reason))return lexicalDecision(t,g,d,index,dict,ws,compare,external,lexicon)||direct;
 const inferred=concordanceDecision(t,g,d,index,dict,ws,compare,external,concordance);
 if(inferred.value||/conflicto/.test(inferred.reason))return inferred;
 return lexicalDecision(t,g,d,index,dict,ws,compare,external,lexicon)||{reason:inferred.reason||direct.reason};
}
function rawStepDecision(t,g,d,dict,ws,compare,external,step){
 if(!step||t.coordinates.length!==1||!["he","arc"].includes(d.language)||d.codes.length>1||(t.kind==="strong"&&d.absence)||!step.source||step.source.revision!==SOURCES.STEP_REF||step.source.edition!=="STEP-TAHOT-RAW"||!hex(step.source.sha256)||step.source.alignment!=="explicit-segment-span")return null;
 if(g.fields.some(f=>f.kind===t.kind||t.kind==="morph"&&f.kind==="morphAdditional")||(g.correction?.complements||[]).some(f=>!f.referenceOnly&&f.kind===t.kind))return null;
 const parts=step.parts,src=step.source,lang=d.language;if(!Array.isArray(parts)||!parts.length||parts.some(w=>w.language!==lang)||parts.map(w=>S.letters(w.surface,lang)).join("")!==S.letters(d.surface,lang))return null;
 const self={edition:"LBLA-interlineal",file:t.file,paragraph:t.paragraph,markerNode:t.markerNode,coordinates:t.coordinates,sourceSha256:t.sourceSha256};
 const xs=Array.isArray(external)?external:external?[external]:[],roots=parts.filter(w=>w.root&&w.code&&G.validCode(w.code,lang));
 const lemmaMatches=w=>Boolean(d.lemma&&w.lemma&&S.letters(w.lemma,lang)&&S.letters(w.lemma,lang)===S.letters(d.lemma,lang));
 const rival=code=>[...ws.filter(w=>!w.variant&&(w.segmentVerified||w.whole&&w.exact)&&w.codes.length===1).map(w=>w.codes[0]),...xs.filter(w=>w.code).map(w=>w.code)].some(c=>c!==code&&compare(c,d.lemma)!=="different");
 const take=(value,reason,system=null,origin="external")=>({value,sources:[self,src],reason,system,origin});
 const affix=parts.length===1&&parts[0].affix&&parts[0].segments>1&&/^H9\d{3}$/.test(parts[0].rawCode)&&!parts[0].root;
 const joinedLemma=roots.map(w=>S.letters(w.lemma,lang)).join(""),composite=roots.length>=2&&parts.every(w=>w.affix||w.root&&w.code)&&roots.every(w=>w.lemma&&dict.entries[w.code]?.length)&&Boolean(d.lemma&&joinedLemma&&joinedLemma===S.letters(d.lemma,lang));
 const oneRoot=roots.length===1&&parts.every(w=>w.affix||w===roots[0])&&lemmaMatches(roots[0]),code=oneRoot?roots[0].code:null;
 const rawLex=g.fields.filter(f=>f.kind==="lexicalAdditional"),rootEvidence=oneRoot&&dict.entries[code]?.length&&!rival(code)&&(!d.code||d.code===code)&&(lexOK(compare(code,d.lemma))||S.strict(roots[0].lemma,lang)===d.strictLemma||step.exact&&rawLex.some(f=>S.letters(f.text,lang)===S.letters(d.lemma,lang)));
 if(t.kind==="strong"&&!d.code){
  if(affix&&!xs.some(w=>w.code)&&!ws.some(w=>!w.variant&&(w.segmentVerified||w.whole&&w.exact)&&w.codes.length)&& (step.exact||d.lemma&&S.letters(d.lemma,lang)===S.letters(parts[0].lemma,lang)&&d.morph))return take(STEP_CLASS,"afijo-explicito-step-sin-numero-tradicional",src.system,"classification");
  // A marker covering two distinct lexical segments gets no invented single
  // number. Both traditional constituent codes remain visible in evidence.
  if(composite&&step.exact&&new Set(roots.map(w=>w.code)).size>1&&!xs.some(w=>w.code)&&!ws.some(w=>!w.variant&&w.whole&&w.exact&&w.codes.length===1))return take(COMPOUND_CLASS,"expresion-compuesta-codigos-documentados",src.system,"classification");
  if(rootEvidence)return take(code,"strong-de-lema-y-segmento-explicito-step",src.system);
 }
 if(t.kind==="lemma"&&!d.lemma&&step.exact&&roots.length===1&&parts.length===1&&roots[0].lemma&&S.strict(roots[0].lemma,lang)&&(!d.code||d.code===roots[0].code)&&dict.entries[roots[0].code]?.length&&!rival(roots[0].code))return take(roots[0].lemma,"lema-explicito-step",src.system);
 const invariant=parts.length===1&&rootEvidence&&/^[HA](?:[Cc]|R|T[cdijnor])$/.test(parts[0].morph)&&S.strict(roots[0].lemma,lang)===d.strictLemma;
 if(t.kind==="morph"&&(step.exact||invariant)&&(affix||rootEvidence||composite)&&parts.every(w=>G.validMorph(w.morph||""))){
  return take(parts.map(w=>w.morph).join("/"),parts.length>1?"morfologia-segmentada-documentada-step":"morfologia-explicita-step",src.system);
 }
 return null;
}
function priorRawDecide(t,g,d,index,dict,ws,compare,neighbors=[],external=[],concordance=null,lexicon=null,step=null){
 const direct=rawStepDecision(t,g,d,dict,ws,compare,external,step);
 if(direct)return direct;
 return priorDecide(t,g,d,index,dict,ws,compare,neighbors,external,concordance,lexicon);
}
const familyKeys=d=>d.language==="he"?["affix:"+S.letters(d.lemma,"he"),"affix:"+S.letters(d.surface,"he"),"particle:"+S.letters(d.lemma,"he"),"compound:"+SOURCES.shape(d.surface,"he"),"root10:"+SOURCES.accentShape(d.surface,"he"),"particle10:"+SOURCES.accentShape(d.lemma,"he"),"compound10:"+SOURCES.accentShape(d.surface,"he"),"affix10:"+S.letters(d.surface,"he"),"article10","affix11:he:"+S.letters(d.surface,"he")]:d.language==="arc"?["affix11:arc:"+S.letters(d.surface,"arc")]:[];
function docFamilyKey(g,d){
 if(d.language!=="he"||!d.strictLemma)return null;
 const hints=g.fields.filter(f=>["lemmaTranslit","lexicalAdditional","lexicalTranslit","numericIndex"].includes(f.kind)).map(f=>[f.kind,txt(f.text)]);
 if(!hints.some(x=>x[0]==="numericIndex")||!hints.some(x=>x[0]==="lemmaTranslit"))return null;
 return JSON.stringify([d.language,d.strictLemma,SOURCES.shape(d.surface,"he"),hints]);
}
function observeDocFamily(index,wanted,g,d,source,compare){
 const key=docFamilyKey(g,d);if(!key||!wanted.has(key)||!d.code||d.codes.length!==1||!lexOK(compare(d.code,d.lemma))||source.coordinates.length!==1)return;
 let m=index.get(key);if(!m){m=new Map();index.set(key,m)}const xs=m.get(d.code)||[];
 if(xs.length<5&&!xs.some(x=>x.coordinates[0]===source.coordinates[0]))xs.push({edition:"LBLA-interlineal",...source,markerNode:g.markerNode});m.set(d.code,xs);
}
const donors=(families,key)=>[...(families?.get(key)?.values()||[])].flat();
const independent=xs=>new Set(xs.map(x=>x.ref)).size>=2;
const rawLex=(g,d)=>g.fields.filter(f=>f.kind==="lexicalAdditional").some(f=>S.letters(f.text,d.language)===S.letters(d.lemma,d.language));
const vowelOnly=s=>/^[ֶַָ]$/u.test(txt(s).normalize("NFD").replace(/[֑-ֽ֯]/gu,""));
function familyDecision(t,g,d,dict,ws,compare,neighbors,external,families,docs){
 if(d.language!=="he"||t.coordinates.length!==1||d.codes.length>1||t.kind==="strong"&&(d.code||d.absence)||g.fields.some(f=>f.kind===t.kind||t.kind==="morph"&&f.kind==="morphAdditional")||(g.correction?.complements||[]).some(f=>!f.referenceOnly&&f.kind===t.kind))return null;
 const self={edition:"LBLA-interlineal",file:t.file,paragraph:t.paragraph,markerNode:t.markerNode,coordinates:t.coordinates,sourceSha256:t.sourceSha256};
 const xs=Array.isArray(external)?external:external?[external]:[],actualCodes=[...new Set([...xs.filter(w=>w.code&&w.exact).map(w=>w.code),...ws.filter(w=>!w.variant&&(w.segmentVerified||w.whole&&w.exact)&&w.codes.length===1).map(w=>w.codes[0])])];
 const l=S.letters(d.lemma,"he"),f=S.letters(d.surface,"he"),shape=SOURCES.shape(d.surface,"he"),take=(value,hits,reason,origin="reconstructed",other=[])=>({value,sources:[self,...Array.from(new Map(hits.map(w=>[w.ref,w])).values()).slice(0,5).map(w=>w.source),...other.slice(0,3)],reason,origin,system:"STEP-TAHOT-ETCBC"});
 // Bound morphemes are already explicitly delimited and named by the LBLA
 // grammar. The donor is evidence of the grammatical family, not this verse.
 if(t.kind==="strong"&&d.morph&&rawLex(g,d)){
  const prev=neighbors?.[0],next=neighbors?.[1],article=d.morph==="A"&&l==="ה"&&(f==="ה"||vowelOnly(d.surface)),prep=d.morph==="P"&&["ב","כ","ל","מ"].includes(f)&&(l===f||f==="מ"&&l==="מן"),conj=d.morph==="C"&&f==="ו"&&l==="ו";
  if(article||prep||conj){
   let hits=[];
   if(article&&vowelOnly(d.surface)){
    const p=prev&&S.letters(prev.surface,"he");if(prev?.language==="he"&&prev.morph==="P"&&["ב","כ","ל"].includes(p)&&next?.language==="he"&&S.letters(next.surface,"he"))hits=donors(families,"affix:"+p).filter(x=>x.parts.length===1&&x.parts[0].morph==="HRd");
   }else hits=donors(families,"affix:"+(prep?f:l)).filter(x=>x.parts.length===1&&x.parts[0].affix&&(article?x.parts[0].morph==="HTd":prep?/^HRd?$/.test(x.parts[0].morph):/^H[Cc]$/.test(x.parts[0].morph)));
   if(independent(hits)&&!actualCodes.length)return take(FAMILY_CLASS,hits,"familia-afijo-gramatical-documentado","classification");
  }
 }
 // An exact compound spanning independent roots may have no single code.
 const compounds=donors(families,"compound:"+shape).filter(x=>x.parts.map(w=>S.letters(w.lemma,"he")).join("")===l&&x.parts.every(w=>w.root&&w.code&&dict.entries[w.code]?.length));
 const compositions=new Set(compounds.map(x=>JSON.stringify(x.parts.map(w=>w.code))));
 if(compounds.length&&compositions.size===1&&independent(compounds)&&new Set(compounds[0].parts.map(w=>w.code)).size>1){
  if(t.kind==="strong"&&!actualCodes.length)return take(FAMILY_COMPOUND,compounds,"familia-expresion-compuesta-codigos-documentados","classification");
  const tags=new Set(compounds.map(x=>x.parts.map(w=>w.morph).join("/")));
  if(t.kind==="morph"&&tags.size===1&&[...tags].every(v=>G.validMorph(v)))return take([...tags][0],compounds,"familia-morfologia-compuesta-contrastada");
 }
 // An invariable particle: same documentary lemma, lexical identity backed
 // by either existing Strong, a unique lexicon entry, or documentary numeric
 // disambiguation. No voting between homonymous lexical codes.
 if(!["strong","morph"].includes(t.kind)||!l||!f)return null;
 const p=donors(families,"particle:"+l).filter(x=>x.parts.length===1&&x.parts[0].code&&x.parts[0].lemma&&S.strict(x.parts[0].lemma,"he")===d.strictLemma);
 const key=docFamilyKey(g,d),doc=docs?.get(key),docCode=doc?.size===1?[...doc.keys()][0]:null,docWitness=docCode?doc.get(docCode).filter(x=>x.coordinates[0]!==t.coordinates[0]):[];
 const uniqueDict=dictionaryCodes(d,dict)[0],code=d.code||uniqueDict||(docWitness.length>=2?docCode:null);
 if(!code||!dict.entries[code]?.length||actualCodes.some(c=>c!==code&&compare(c,d.lemma)!=="different"))return null;
 const hits=p.filter(x=>x.parts[0].code===code),tags=new Set(hits.map(x=>x.parts[0].morph));
 const exactFamily=f===l||hits.some(x=>S.letters(x.parts[0].surface,"he")===f),suffix=neighbors?.[1],shortened=l==="הנה"&&["הנ"].includes(f)&&suffix?.language==="he"&&["אני","אנכי","אתה","את","הוא","היא","אנחנו","אנו","אתם","אתן","הם","הן"].includes(S.letters(suffix.lemma,"he"));
 if(!independent(hits)||!rawLex(g,d)||(!exactFamily&&!shortened))return null;
 if(t.kind==="strong"&&(!p.some(x=>x.parts[0].code!==code)||docWitness.length>=2)&&(!uniqueDict||uniqueDict===code))return take(code,hits,"familia-strong-particula-desambiguada","reconstructed",docWitness);
 if(t.kind==="morph"&&tags.size===1&&/^[HA]T[a-zA-Z]+$/.test([...tags][0]))return take([...tags][0],hits,"familia-morfologia-particula-invariable","reconstructed",docWitness);
 return null;
}

const norm10=s=>SOURCES.accentShape(s,"he"),lex10=(g,d)=>g.fields.filter(f=>f.kind==="lexicalAdditional").some(f=>S.letters(String(f.text).trim().split(/\s+/u)[0],"he")===S.letters(d.lemma,"he"));
const compoundMatch10=(g,d,ps)=>{const l=S.letters(d.lemma,"he"),surf=norm10(d.surface),stem=ps.map(x=>S.letters(x.lemma,"he")).join("");return Boolean(l&&surf&&ps.map(x=>norm10(x.surface)).join("")===surf&&(stem===l||/[\s־]/u.test(txt(d.surface))&&norm10(d.lemma)===surf&&ps.length>=2));};
function family10Decision(t,g,d,dict,ws,compare,neighbors,external,step,families){
 if(d.language!=="he"||t.coordinates.length!==1||d.codes.length>1||t.kind==="strong"&&(d.code||d.absence)||g.fields.some(f=>f.kind===t.kind||t.kind==="morph"&&f.kind==="morphAdditional")||(g.correction?.complements||[]).some(f=>!f.referenceOnly&&f.kind===t.kind))return null;
 const l=S.letters(d.lemma,"he"),f=S.letters(d.surface,"he"),form=norm10(d.surface),lemma=norm10(d.lemma),self={edition:"LBLA-interlineal",file:t.file,paragraph:t.paragraph,markerNode:t.markerNode,coordinates:t.coordinates,sourceSha256:t.sourceSha256};
 const ext=Array.isArray(external)?external:external?[external]:[],actual=[...new Set([...ext.filter(w=>w.code&&w.exact).map(w=>w.code),...ws.filter(w=>!w.variant&&(w.segmentVerified||w.whole&&w.exact)&&w.codes.length===1).map(w=>w.codes[0])])];
 const exactStep=step?.exact&&step.parts?.length===1&&step.parts[0].root&&step.parts[0].code?step.parts[0].code:null;
 const take=(value,hits,reason,origin="reconstructed")=>({value,sources:[self,...Array.from(new Map(hits.map(w=>[w.ref,w])).values()).slice(0,5).map(w=>w.source)],reason:"familia-10-"+reason,origin,system:"STEP-TAHOT-ETCBC"});
 // A vowel written as an article is not a separate lexical word. Require
 // explicit raw morphology and lemma plus two original bound article witnesses.
 if(t.kind==="strong"&&d.morph==="A"&&l==="ה"&&vowelOnly(d.surface)&&rawLex(g,d)&&!actual.length&&!exactStep){
  const hits=donors(families,"article10").filter(x=>x.parts.length===1&&x.parts[0].affix&&["HTd","HRd"].includes(x.parts[0].morph));
  if(independent(hits))return take(FAMILY_CLASS,hits,"articulo-vocal-ligado","classification");
 }
 const grammar=l==="ה"&&f==="ה"?"A":l==="ו"&&f==="ו"?"C":(["ב","כ","ל"].includes(l)&&f===l||l==="מן"&&f==="מ")?"P":null;
 if(grammar&&(!d.morph||d.morph===grammar||grammar==="P"&&/^HRd?$/.test(d.morph)||grammar==="A"&&d.morph==="HTd"||grammar==="C"&&/^HCc?$/.test(d.morph))&&lex10(g,d)){
  const hits=donors(families,"affix10:"+f).filter(x=>x.parts.length===1&&x.parts[0].affix&&(grammar==="A"?x.parts[0].morph==="HTd":grammar==="C"?/^HCc?$/.test(x.parts[0].morph):/^HRd?$/.test(x.parts[0].morph)));
  if(independent(hits)&&!actual.length&&!exactStep){
   if(t.kind==="strong"&&d.morph)return take(FAMILY_CLASS,hits,"afijo-lexico-documentado","classification");
   const tags=new Set(hits.map(x=>x.parts[0].morph));if(t.kind==="morph"&&tags.size===1)return take([...tags][0],hits,"morfologia-afijo");
  }
 }
 // Resolve exact compound forms across accents, with two independent
 // attestations and unanimous traditional constituent codes.
 const compounds=donors(families,"compound10:"+form).filter(x=>x.parts.every(w=>w.root&&w.code&&dict.entries[w.code]?.length)&&compoundMatch10(g,d,x.parts));
 const compositions=new Set(compounds.map(x=>JSON.stringify(x.parts.map(w=>w.code))));
 if(compounds.length&&compositions.size===1&&independent(compounds)&&new Set(compounds[0].parts.map(w=>w.code)).size>1&&!dictionaryCodes(d,dict).length){
  const codes=compounds[0].parts.map(w=>w.code),tags=new Set(compounds.map(x=>x.parts.map(w=>w.morph).join("/")));
  if(actual.every(c=>codes.includes(c))&&!exactStep){
   if(t.kind==="strong")return take(FAMILY_COMPOUND,compounds,"compuesto-normalizado","classification");
   if(t.kind==="morph"&&tags.size===1&&G.validMorph([...tags][0]))return take([...tags][0],compounds,"morfologia-compuesto-normalizado");
  }
 }
 // Exact vocalized shape (only accents/dagesh normalized), matching lemma
 // and traditional dictionary entry; homonyms require a concordant actual
 // occurrence, never a majority vote.
 if(!form||!["strong","morph","lemma"].includes(t.kind))return null;
 const rootHits=donors(families,"root10:"+form).filter(x=>x.parts.length===1&&x.parts[0].root&&x.parts[0].code&&dict.entries[x.parts[0].code]?.length);
 if(t.kind==="lemma"&&!d.lemma){
  const raw=g.fields.filter(x=>x.kind==="lexicalAdditional").map(x=>txt(x.text)).filter(x=>S.strict(x,"he"));
  if(raw.length!==1)return null;
  const hits=rootHits.filter(x=>norm10(x.parts[0].lemma)===norm10(raw[0])&&(!d.code||x.parts[0].code===d.code)&&actual.every(c=>c===x.parts[0].code));
  if(independent(hits)&&new Set(hits.map(x=>x.parts[0].code)).size===1)return take(raw[0],hits,"lema-documental-normalizado");return null;
 }
 if(!lemma||!lex10(g,d))return null;
 const hits0=rootHits.filter(x=>norm10(x.parts[0].lemma)===lemma&&lexOK(compare(x.parts[0].code,d.lemma))||norm10(x.parts[0].lemma)===lemma&&dict.entries[x.parts[0].code]?.some(z=>norm10(z.lemma)===lemma));
 const allCodes=new Set(hits0.map(x=>x.parts[0].code));const actualCodes=new Set([...actual,...(exactStep?[exactStep]:[]),...(d.code?[d.code]:[])]);
 if(actualCodes.size>1)return null;
 const code=actualCodes.size===1?[...actualCodes][0]:allCodes.size===1?[...allCodes][0]:null;
 if(allCodes.size>1&&!d.code&&(!exactStep||exactStep!==code))return null;
 if(!code||!allCodes.has(code))return null;
 const hits=hits0.filter(x=>x.parts[0].code===code);
 if(!independent(hits))return null;
 if(t.kind==="strong"){const r=take(code,hits,"strong-raiz-normalizada");if(allCodes.size>1&&exactStep===code)r.sources.push(step.source);return r;}
 const tags=new Set(hits.map(x=>x.parts[0].morph));
 if(t.kind==="morph"&&tags.size===1&&G.validMorph([...tags][0])){const r=take([...tags][0],hits,"morfologia-raiz-normalizada");if(allCodes.size>1&&exactStep===code)r.sources.push(step.source);return r;}
 return null;
}

const naIndex=g=>{const n=g.fields.filter(f=>f.kind==="numericIndex").map(f=>txt(f.text)),a=g.fields.filter(f=>f.kind==="lemmaTranslit"),b=g.fields.filter(f=>f.kind==="lexicalTranslit");return n.length>=1&&n.every(x=>x==="1")&&a.length===1&&b.length===1&&/\s1$/.test(txt(a[0].text))&&/\s1$/.test(txt(b[0].text));};
const pronounTag={הוא:"3ms",היא:"3fs",אני:"1cs",אנכי:"1cs",אנחנו:"1cp",אנו:"1cp",הם:"3mp",הן:"3fp"};
const affixCategory=(l,f)=>l==="ה"&&f==="ה"?"A":l==="ו"&&f==="ו"?"C":(["ב","כ","ל"].includes(l)&&f===l||l==="מן"&&f==="מ")?"P":null;
const tagCategory=(m,cat)=>cat==="A"?/^[HA]Td$/.test(m):cat==="C"?/^[HA][Cc]c?$/.test(m):/^[HA]Rd?$/.test(m);
function family11Decision(t,g,d,dict,ws,compare,neighbors,external,step,families,concordance){
 const k=t.kind,lang=d.language;
 if(g.fields.some(f=>f.kind===k||k==="morph"&&f.kind==="morphAdditional")||(g.correction?.complements||[]).some(f=>!f.referenceOnly&&f.kind===k)||k==="strong"&&(d.code||d.codes.length||d.absence))return null;
 const self={edition:"LBLA-interlineal",file:t.file,paragraph:t.paragraph,markerNode:t.markerNode,coordinates:t.coordinates,sourceSha256:t.sourceSha256};
 if(["surfaceTranslit","lemmaTranslit"].includes(k)){const form=k==="surfaceTranslit"?d.surface:d.lemma,v=romanize(form,lang);if(v&&G.validTranslit(v))return {value:v,sources:[self],reason:"romanizacion-segmentaria-documental-cor11",origin:"derived",system:SYSTEM,sourceForm:form};return null;}
 // A vowel-only article has no lexical consonant: the original marker itself
 // explicitly identifies it as an assimilated article, not a free lexeme.
 if(k==="strong"&&article(g,d))return {value:ARTICLE_CLASS,sources:[{...self,evidence:g.fields.filter(x=>["surface","lemma","morph","lexicalAdditional"].includes(x.kind)).map(x=>({kind:x.kind,node:x.node,text:x.text}))}],reason:"articulo-asimilado-vocal-morfologia-documental",origin:"classification",system:"LBLA-interlineal"};
 if(!["he","arc"].includes(lang)||t.coordinates.length!==1||d.codes.length>1)return null;
 const ext=Array.isArray(external)?external:external?[external]:[],actual=[...new Set([...ext.filter(w=>w.code&&w.exact).map(w=>w.code),...ws.filter(w=>!w.variant&&(w.segmentVerified||w.whole&&w.exact)&&w.codes.length===1).map(w=>w.codes[0])])];
 const l=S.letters(d.lemma,lang),f=S.letters(d.surface,lang),bucket=concordance?.get(SOURCES.formKey(d.surface,lang)),occ=[...(bucket?.values()||[])].flat().filter(w=>w.language===lang&&w.exact&&w.source?.alignment==="concordance-exact-form"&&w.source.book+"."+w.source.chapter+"."+w.source.verse!==t.coordinates[0]);
 const refs=xs=>new Set(xs.map(w=>[w.source.book,w.source.chapter,w.source.verse].join("."))),distinct=xs=>Array.from(new Map(xs.map(w=>[[w.source.book,w.source.chapter,w.source.verse].join("."),w])).values()).slice(0,5);
 const take=(value,hits,reason,system="OSHM")=>({value,sources:[self,...distinct(hits).map(w=>w.source)],reason:"concordancia-11-"+reason,origin:"reconstructed",system});
 // LBLA explicitly marks homonym 1 twice. The other homonym is not a particle;
 // require actual particle attestations of the traditional code in the corpus.
 if(lang==="he"&&["strong","morph"].includes(k)&&S.strict(d.lemma,lang)===S.strict("נָא",lang)&&S.strict(d.surface,lang)===S.strict("נָא",lang)&&rawLex(g,d)&&naIndex(g)&&t.coordinates[0]!=="EXO.12.9"&&(!d.code||d.code==="H4994")&&dict.entries.H4994?.length){
  const stepCode=step?.exact&&step.parts?.length===1?step.parts[0].code:null;
  // A conflicting exact occurrence is never overridden by the homonym rule.
  if(!actual.some(c=>c==="H4995")&&(!stepCode||stepCode==="H4994")&&!actual.some(c=>c!=="H4994"&&compare(c,d.lemma)!=="different")){
   const hits=occ.filter(w=>w.code==="H4994"&&w.system==="OSHM"&&/^HT[A-Za-z]+$/.test(w.morph));
   if(refs(hits).size>=2){if(k==="strong")return take("H4994",hits,"particula-na-indice-documental");const ms=new Set(hits.map(w=>w.morph));if(ms.size===1)return take([...ms][0],hits,"morfologia-particula-na");}
   const hs=donors(families,"root10:"+norm10(d.surface)).filter(w=>w.parts.length===1&&w.parts[0].code==="H4994"&&/^HT[A-Za-z]+$/.test(w.parts[0].morph));
   if(independent(hs)){const ms=new Set(hs.map(w=>w.parts[0].morph));if(k==="strong"||ms.size===1)return {value:k==="strong"?"H4994":[...ms][0],sources:[self,...Array.from(new Map(hs.map(w=>[w.ref,w])).values()).slice(0,5).map(w=>w.source)],reason:"familia-11-particula-na-indice-documental",origin:"reconstructed",system:"STEP-TAHOT-ETCBC"};}
  }
 }
 // A known pronominal lemma disambiguates gender/person of an explicitly
 // attested suffix. We recover morphology, never manufacture a Strong.
 if(k==="morph"&&d.code&&rawLex(g,d)&&pronounTag[l]){
  const p=pronounTag[l],hits=occ.filter(w=>w.system==="OSHM"&&w.segment>0&&w.segments>1&&(!w.code||w.code===d.code)&&w.morph===((lang==="he"?"H":"A")+"Sp"+p));
  if(refs(hits).size>=2&&!actual.some(c=>c!==d.code&&compare(c,d.lemma)!=="different"))return take(hits[0].morph,hits,"sufijo-pronominal-con-lema");
 }
 // Affixes require written lexical identity and compatible grammar in
 // independently attested bound segments. Incompatible whole-word codes
 // are excluded (they belong to the adjacent root).
 const cat=affixCategory(l,f);
 if(cat&&lex10(g,d)&&(!d.morph||d.morph===cat||tagCategory(d.morph,cat))&&!actual.some(c=>compare(c,d.lemma)!=="different")){
  const hits=donors(families,"affix11:"+lang+":"+f).filter(x=>x.parts.length===1&&x.parts[0].affix&&tagCategory(x.parts[0].morph,cat));
  if(independent(hits)){
   const src=[self,...Array.from(new Map(hits.map(w=>[w.ref,w])).values()).slice(0,5).map(w=>w.source)];
   if(k==="strong"&&d.morph)return {value:FAMILY_CLASS,sources:src,reason:"familia-11-afijo-documentado",origin:"classification",system:"STEP-TAHOT-ETCBC"};
   if(k==="morph")return {value:cat,sources:src,reason:"familia-11-categoria-afijo",origin:"reconstructed",system:"LBLA-categoria-gramatical"};
  }
 }
 // An affix aligned at the actual verse can supply a missing lemma from
 // the explicit source, but an isolated consonant without that alignment cannot.
 if(k==="lemma"&&!d.lemma&&step?.exact&&step.parts?.length===1){
  const w=step.parts[0];if(w.affix&&w.lemma&&S.strict(w.lemma,lang)&&S.letters(w.lemma,lang)===f&&affixCategory(f,f)&&!actual.length)return {value:w.lemma,sources:[self,step.source],reason:"lema-afijo-explicito-step-cor11",origin:"external",system:"STEP-TAHOT-ETCBC"};
 }
 return null;
}

// Documentary donor index: only untouched LBLA fields are observed, not
// earlier generated complements. Keep every conflicting signature.
const norm12=(s,lang)=>lang==="grc"?S.strict(s,lang):SOURCES.accentShape(s,lang);
const pronoun12={...pronounTag,אתם:"2mp",אתן:"2fp",אתה:"2ms",את:"2fs"};
function keys12(d){
 const f=norm12(d.surface,d.language),l=norm12(d.lemma,d.language),p=pronoun12[S.letters(d.lemma,d.language)],out=[];
 if(f){out.push(JSON.stringify(["doc12-form",d.language,f]));if(l)out.push(JSON.stringify(["doc12-lemma",d.language,f,l]));}
 if(p&&d.language==="he"&&S.letters(d.surface,"he"))out.push(JSON.stringify(["doc12-suffix",d.language,S.letters(d.surface,"he"),S.letters(d.lemma,"he"),p]));
 return out;
}
function observe12(index,wanted,g,d,src,compare){
 if(src.coordinates.length!==1||!d.strictLemma||d.codes.length!==1||!d.code||!d.morph||!G.validMorph(d.morph)||!G.validCode(d.code,d.language))return;
 const eligible=keys12(d).filter(k=>wanted.has(k));if(!eligible.length)return;const f=g.fields.filter(x=>["surface","lemma","strong","morph"].includes(x.kind));
 if(!["surface","lemma","strong","morph"].every(k=>f.some(x=>x.kind===k)))return;
 const p=pronoun12[S.letters(d.lemma,d.language)],suffix=p&&d.language==="he"&&d.morph.toLowerCase()==="rs"+p;
 // Codes paired with an explicitly written pronoun suffix retain LBLA's
 // own traditional numbering, even if the headword uses another gender.
 if(!lexOK(compare(d.code,d.lemma))&&!suffix)return;
 const ref={edition:"LBLA-interlineal",...src,markerNode:g.markerNode,alignment:"documental-familia-cor12",language:d.language,surface:d.surface,lemma:d.lemma,code:d.code,morph:d.morph,nodes:f.map(x=>({kind:x.kind,node:x.node}))};
 for(const key of eligible){let m=index.get(key);if(!m){m=new Map();index.set(key,m)}const sig=JSON.stringify([d.lemma,d.code,d.morph]),xs=m.get(sig)||[];if(xs.length<5&&!xs.some(x=>x.coordinates[0]===src.coordinates[0]))xs.push(ref);m.set(sig,xs);}
}
function documentary12(t,g,d,dict,ws,compare,external,step,docs,concordance){
 const k=t.kind,lang=d.language;if(!["lemma","strong","morph"].includes(k)||t.coordinates.length!==1||d.codes.length>1||k==="strong"&&(d.code||d.absence)||g.fields.some(x=>x.kind===k||k==="morph"&&x.kind==="morphAdditional")||(g.correction?.complements||[]).some(x=>!x.referenceOnly&&x.kind===k))return null;
 const self={edition:"LBLA-interlineal",file:t.file,paragraph:t.paragraph,markerNode:t.markerNode,coordinates:t.coordinates,sourceSha256:t.sourceSha256};
 const ext=Array.isArray(external)?external:external?[external]:[],actual=[...new Set([...ext.filter(w=>w.code&&w.exact).map(w=>w.code),...ws.filter(w=>!w.variant&&(w.segmentVerified||w.whole&&w.exact)&&w.codes.length===1).map(w=>w.codes[0])])],stepCode=step?.exact&&step.parts?.length===1&&step.parts[0].root?step.parts[0].code:null;
 if(stepCode)actual.push(stepCode);
 const uniq=x=>[...new Set(x)],refs=xs=>new Set(xs.map(x=>x.coordinates[0])),take=(v,xs,key)=>({value:v,sources:[self,...Array.from(new Map(xs.map(w=>[w.coordinates[0],w])).values()).slice(0,5)],reason:"documental-12-"+k,origin:"reconstructed",system:"LBLA-interlineal",documentaryAnchor:key});
 const keys=keys12(d).filter(x=>d.lemma?!x.includes('"doc12-form"'):x.includes('"doc12-form"'));
 for(const key of keys){
  const suffix=key.includes('"doc12-suffix"'),p=pronoun12[S.letters(d.lemma,lang)];
  const all=[...(docs?.get(key)?.values()||[])].flat().filter(x=>x.coordinates[0]!==t.coordinates[0]&&dict.entries[x.code]?.length);
  if(!all.length)continue;
  let hits=all.filter(x=>(!d.code||d.code===x.code)&&(!d.morph||d.morph===x.morph)&&(!suffix||p&&x.morph.toLowerCase()==="rs"+p));
  // The target lemma is required unless a direct aligned source independently
  // corroborates the unique candidate, or both corpus systems attest the code.
  if(!d.lemma){
   if(k!=="lemma")continue;
   const c=uniq(hits.map(x=>x.code)),ls=uniq(hits.map(x=>norm12(x.lemma,lang)));
   if(c.length!==1||ls.length!==1)continue;
   const matched=actual.includes(c[0])&&actual.every(x=>x===c[0]);
   const bucket=concordance?.get(SOURCES.formKey(d.surface,lang)),pub=[...(bucket?.values()||[])].flat().filter(w=>w.code===c[0]&&w.exact),pubRefs=new Set(pub.map(w=>[w.source.book,w.source.chapter,w.source.verse].join(".")));
   if(!matched&&(pubRefs.size<2||[...(bucket?.values()||[])].flat().some(w=>w.exact&&w.code&&w.code!==c[0])))continue;
   if(actual.some(x=>x!==c[0]))continue;
  }else{
   if(!rawLex(g,d)&&!d.code&&!d.morph)continue;
   // Contextual direct codes can reject a candidate; a code belonging to
   // a clearly different lexical lemma is not a competing identity.
   hits=hits.filter(x=>actual.every(c=>c===x.code||compare(c,d.lemma)==="different"));
  }
  if(!hits.length)continue;
  const vals=uniq(hits.map(x=>x[k==="strong"?"code":k]));
  if(vals.length!==1||refs(hits).size<2)continue;
  if(k==="strong"&&!suffix&&!lexOK(compare(vals[0],d.lemma)))continue;
  if(k==="morph"&&uniq(hits.map(x=>x.code)).length!==1&&!suffix&& !d.code)continue;
  return take(vals[0],hits,key);
 }
 return null;
}
function family12Decision(t,g,d,dict,ws,compare,external,step,families,concordance,docs){
 const k=t.kind,lang=d.language;if(!["he","arc","grc"].includes(lang)||!["lemma","morph","strong"].includes(k)||t.coordinates.length!==1||d.codes.length>1||k==="strong"&&(d.code||d.absence)||g.fields.some(x=>x.kind===k||k==="morph"&&x.kind==="morphAdditional")||(g.correction?.complements||[]).some(x=>!x.referenceOnly&&x.kind===k))return null;
 const self={edition:"LBLA-interlineal",file:t.file,paragraph:t.paragraph,markerNode:t.markerNode,coordinates:t.coordinates,sourceSha256:t.sourceSha256};
 const ext=Array.isArray(external)?external:external?[external]:[],actual=[...new Set([...ext.filter(w=>w.code&&w.exact).map(w=>w.code),...ws.filter(w=>!w.variant&&(w.segmentVerified||w.whole&&w.exact)&&w.codes.length===1).map(w=>w.codes[0])])];
 // Explicit lexical lemma and source morphology, known bound prefix
 // (exclude min, which may carry a traditional independent code).
 if(k==="strong"&&["he","arc"].includes(lang)){
  const l=S.letters(d.lemma,lang),f=S.letters(d.surface,lang),cat=affixCategory(l,f);
  if(cat&&["ב","כ","ל","ה","ו"].includes(f)&&g.fields.some(x=>x.kind==="morph"&&txt(x.text)===cat)&&g.fields.some(x=>x.kind==="lemma"&&S.letters(x.text,lang)===l)&&(!g.fields.some(x=>x.kind==="lexicalAdditional")||lex10(g,d))&&!ext.some(x=>x.exact&&x.code)&&!(step?.exact&&step.parts?.some(x=>x.root&&x.code))){
   const hits=donors(families,"affix11:"+lang+":"+f).filter(x=>x.parts.length===1&&x.parts[0].affix&&tagCategory(x.parts[0].morph,cat));
   if(independent(hits))return {value:FAMILY_CLASS,sources:[self,...Array.from(new Map(hits.map(w=>[w.ref,w])).values()).slice(0,5).map(w=>w.source)],reason:"familia-12-afijo-dominio-documental",origin:"classification",system:"STEP-TAHOT-ETCBC"};
  }
 }
 const doc=documentary12(t,g,d,dict,ws,compare,external,step,docs,concordance);if(doc)return doc;
 // Known Greek lemma: the same fully vocalized form, lemma and unanimous
 // source tag across distinct donor verses; no transfer across lemma conflicts.
 if(lang==="grc"&&d.lemma&&k==="morph"){
  const bucket=concordance?.get(SOURCES.formKey(d.surface,lang)),all=[...(bucket?.values()||[])].flat().filter(w=>w.exact&&S.strict(w.lemma,lang)===d.strictLemma&&w.system&&(!d.code||!w.code||w.code===d.code)&&G.validMorph(w.morph||""));
  for(const sys of ["MorphGNT-CCAT","Robinson"]){const xs=all.filter(w=>w.system===sys),tags=new Set(xs.map(w=>w.morph)),refs=new Map(xs.map(w=>[[w.source.book,w.source.chapter,w.source.verse].join("."),w]));if(tags.size!==1||refs.size<2||ext.some(w=>w.exact&&w.system===sys&&w.morph!==xs[0].morph))continue;return {value:xs[0].morph,sources:[self,...[...refs.values()].slice(0,5).map(w=>w.source)],reason:"concordancia-12-morfologia-griega-lema-exacto",origin:"reconstructed",system:sys};}
 }
 return null;
}
// Final lexical adjudication: require written lemma, unique dictionary identity,
 // two distinct exact-form corpus attestations, and no conflicting direct code.
function family13Decision(t,g,d,dict,ws,compare,external,step,concordance){
 if(t.kind!=="strong"||d.code||d.codes.length||d.absence||!d.lemma||!d.strictSurface||t.coordinates.length!==1||!g.fields.some(f=>f.kind==="lemma"&&norm12(f.text,d.language)===norm12(d.lemma,d.language))||g.fields.some(f=>f.kind==="strong"))return null;
 const cs=dict.normalized.get((d.language==="grc"?"G":"H")+":"+S.letters(d.lemma,d.language))||new Set(),matching=[...cs].filter(c=>lexOK(compare(c,d.lemma))&&(dict.entries[c]||[]).some(x=>norm12(x.lemma,d.language)===norm12(d.lemma,d.language)));
 if(matching.length!==1)return null;const code=matching[0],bucket=concordance?.get(SOURCES.formKey(d.surface,d.language));
 const all=[...(bucket?.values()||[])].flat().filter(w=>w.exact&&w.language===d.language&&w.source?.alignment==="concordance-exact-form"&&S.strict(w.source.sourceForm,d.language)===d.strictSurface);
 const direct=[...(Array.isArray(external)?external:external?[external]:[]).filter(w=>w.exact&&w.code).map(w=>w.code),...ws.filter(w=>!w.variant&&(w.segmentVerified||w.whole&&w.exact)&&w.codes.length===1).map(w=>w.codes[0]),...(step?.exact&&step.parts?.length===1&&step.parts[0].root&&step.parts[0].code?[step.parts[0].code]:[])];
 if(direct.some(c=>c!==code)||all.some(w=>w.code&&w.code!==code))return null;
 const hits=all.filter(w=>w.code===code&&(!w.lemma||norm12(w.lemma,d.language)===norm12(d.lemma,d.language))&&[w.source.book,w.source.chapter,w.source.verse].join(".")!==t.coordinates[0]),refs=new Map(hits.map(w=>[[w.source.book,w.source.chapter,w.source.verse].join("."),w.source]));
 if(refs.size<2)return null;
 return {value:code,origin:"reconstructed",reason:"concordancia-13-strong-lema-normalizado",system:"Strong tradicional",sources:[{edition:"LBLA-interlineal",file:t.file,paragraph:t.paragraph,markerNode:t.markerNode,coordinates:t.coordinates,sourceSha256:t.sourceSha256},...[...refs.values()].slice(0,5)]};
}
function decide(t,g,d,index,dict,ws,compare,neighbors=[],external=[],concordance=null,lexicon=null,step=null,families=null,docs=null){
 if(["surfaceTranslit","lemmaTranslit"].includes(t.kind)){const old=priorRawDecide(t,g,d,index,dict,ws,compare,neighbors,external,concordance,lexicon,step);if(old.value&&old.origin!=="derived")return old;}const added=family11Decision(t,g,d,dict,ws,compare,neighbors,external,step,families,concordance);if(added)return added;const direct=rawStepDecision(t,g,d,dict,ws,compare,external,step);if(direct)return direct;
 const next=family12Decision(t,g,d,dict,ws,compare,external,step,families,concordance,docs);if(next)return next;const improved=family10Decision(t,g,d,dict,ws,compare,neighbors,external,step,families);if(improved)return improved;const family=familyDecision(t,g,d,dict,ws,compare,neighbors,external,families,docs);if(family)return family;
 const final=family13Decision(t,g,d,dict,ws,compare,external,step,concordance);if(final)return final;
 return priorRawDecide(t,g,d,index,dict,ws,compare,neighbors,external,concordance,lexicon,step);
}
async function inventory(P,report,newest,parent,previous,last,confirmed,latest,finalPrior,prior066,prior067,prior07,prior08,prior09,prior10,prior11,prior12){
 ensure(prior12?.cert?.entries.length===391&&await sha(P,prior12.cert)===PARENT_SHA,"Activa primero COR-12 confirmado.");
 const all=await PARENT12.inventory(P,report,newest,parent,previous,last,confirmed,latest,finalPrior,prior066,prior067,prior07,prior08,prior09,prior10,prior11),done=new Set(prior12.cert.entries.map(loc)),rows=all.filter(t=>!done.has(loc(t))),counts=Object.fromEntries(KINDS.map(k=>[k,0]));
 for(const t of rows)counts[t.kind]++;
 ensure(rows.length===901&&new Set(rows.map(markerLoc)).size===524&&same(counts,BASE),"Saldo COR-13 distinto.");return rows;
}
function validValue(e){return typeof e.value==="string"&&Boolean(e.value)&&(e.origin==="classification"?e.kind==="strong"&&[CLASS,STEP_CLASS,COMPOUND_CLASS,FAMILY_CLASS,FAMILY_COMPOUND,ARTICLE_CLASS].includes(e.value):e.kind==="strong"?G.validCode(e.value,e.language):e.kind==="morph"?G.validMorph(e.value):e.kind==="lemma"?Boolean(S.strict(e.value,e.language)):["surfaceTranslit","lemmaTranslit"].includes(e.kind)&&G.validTranslit(e.value))}
const makeEntry=M.makeEntry;
function complement(g,e){
 ensure(validValue(e),"Valor inválido.");
 if(e.origin==="classification"&&e.value===ARTICLE_CLASS){const d=descriptor(g,true),old=g.correction||{};ensure(article(g,d)&&e.sources.length===1&&e.sources[0].markerNode===g.markerNode,"Artículo vocal no reproducible.");const reservation=old.reservation?{...old.reservation,missing:old.reservation.missing.filter(k=>k!=="strong")}:null;return {...g,correction:{...old,absence:{reason:ARTICLE_CLASS,provenance:"COR-13",classification:true,sources:e.sources},reservation:reservation?.missing.length?reservation:null}};}
 if(e.origin==="classification"&&[FAMILY_CLASS,FAMILY_COMPOUND].includes(e.value)){
  const d=descriptor(g,true),old=g.correction||{},xs=e.sources.filter(x=>x.edition==="STEP-TAHOT-RAW"&&x.alignment==="familia-gramatical-documentada"),ps=xs[0]?.components||[];
  ensure(e.kind==="strong"&&!d.absence&&!d.code&&!d.codes.length&&!g.fields.some(f=>f.kind==="strong")&&new Set(xs.map(x=>x.reference)).size>=2&&ps.length>0&&(e.value===FAMILY_CLASS?ps.every(x=>x.affix)&&d.morph&&(rawLex(g,d)||lex10(g,d)||e.reason==="familia-12-afijo-dominio-documental"&&!g.fields.some(x=>x.kind==="lexicalAdditional")&&affixCategory(S.letters(d.lemma,d.language),S.letters(d.surface,d.language))===d.morph):((ps.map(x=>S.letters(x.lemma,g.language)).join("")===S.letters(d.lemma,g.language))||compoundMatch10(g,d,ps))&&new Set(ps.map(x=>x.code)).size>1),"Clasificación de familia no reproducible.");
  const reservation=old.reservation?{...old.reservation,missing:old.reservation.missing.filter(k=>k!=="strong")}:null;
  return {...g,correction:{...old,absence:{reason:e.value,provenance:"COR-13",classification:true,sources:e.sources,...(e.value===FAMILY_COMPOUND?{componentCodes:[...new Set(ps.map(x=>x.code))]}:{})},reservation:reservation?.missing.length?reservation:null}};
 }
 if(e.origin==="classification"&&[STEP_CLASS,COMPOUND_CLASS].includes(e.value)){
  const d=descriptor(g,true),old=g.correction||{},w=e.sources.find(x=>x.edition==="STEP-TAHOT-RAW"),parts=w?.components||[];
  ensure(e.kind==="strong"&&w?.revision===SOURCES.STEP_REF&&w.alignment==="explicit-segment-span"&&!d.absence&&!d.code&&!d.codes.length&&!g.fields.some(f=>f.kind==="strong")&&parts.map(x=>S.letters(x.surface,g.language)).join("")===S.letters(d.surface,g.language)&&(e.value===STEP_CLASS?parts.length===1&&parts[0].affix&&!parts[0].root&&parts[0].segments>1&&/^H9\d{3}$/.test(parts[0].rawCode):w.exact&&new Set(parts.filter(x=>x.root).map(x=>x.code)).size>1),"Clasificación STEP no reproducible.");
  const reservation=old.reservation?{...old.reservation,missing:old.reservation.missing.filter(k=>k!=="strong")}:null;
  return {...g,correction:{...old,absence:{reason:e.value,provenance:"COR-13",classification:true,sources:e.sources,...(e.value===COMPOUND_CLASS?{componentCodes:[...new Set(parts.filter(x=>x.root&&x.code).map(x=>x.code))]}:{})},reservation:reservation?.missing.length?reservation:null}};
 }
 if(e.origin==="classification"){
  const d=descriptor(g,true),old=g.correction||{},src=e.sources.find(x=>x.edition==="OSHB"),symbol=src?.symbol;
  ensure(e.kind==="strong"&&e.value===CLASS&&src?.revision===SOURCES.HB_REF&&src.segments>1&&src.segment<src.segments-1&&!d.absence&&!d.code&&!d.codes.length&&!g.fields.some(f=>f.kind==="strong")&&!(old.complements||[]).some(f=>f.kind==="strong"&&!f.referenceOnly)&&prefixLetters[symbol]===S.letters(d.surface,g.language)&&prefixLetters[symbol]===S.letters(d.lemma,g.language)&&prefixGrammar(symbol,d.morph,src.morph),"Clasificación no reproducible.");
  const reservation=old.reservation?{...old.reservation,missing:old.reservation.missing.filter(k=>k!=="strong")}:null;
  return {...g,correction:{...old,absence:{reason:CLASS,provenance:"COR-13",classification:true,sources:e.sources},reservation:reservation?.missing.length?reservation:null}};
 }
 if(e.origin==="derived"){const d=descriptor(g,true),form=e.kind==="surfaceTranslit"?d.surface:d.lemma;ensure(["surfaceTranslit","lemmaTranslit"].includes(e.kind)&&e.system===SYSTEM&&e.sourceForm===form&&romanize(form,g.language)===e.value,"Romanización no reproducible.");}
 if(e.origin==="reconstructed"&&e.reason==="concordancia-11-sufijo-pronominal-con-lema"){const d=descriptor(g,true);ensure(rawLex(g,d)&&pronounTag[S.letters(d.lemma,d.language)]&&e.value===(d.language==="he"?"H":"A")+"Sp"+pronounTag[S.letters(d.lemma,d.language)]&&e.sources.slice(1).every(w=>w.morph===e.value&&w.segment>0),"Sufijo no reproducible.");}
 if(e.origin==="reconstructed"&&/particula-na/.test(e.reason)){const d=descriptor(g,true);ensure(naIndex(g)&&rawLex(g,d)&&S.strict(d.surface,"he")===S.strict("נָא","he")&&e.sources.slice(1).every(w=>w.edition==="OSHB"?w.code==="H4994":w.components?.every(x=>x.code==="H4994")),"Identidad de partícula no reproducible.");}
 if(e.origin==="reconstructed"&&e.reason==="familia-11-categoria-afijo"){const d=descriptor(g,true),cat=affixCategory(S.letters(d.lemma,d.language),S.letters(d.surface,d.language));ensure(cat===e.value&&lex10(g,d)&&e.sources.slice(1).every(w=>w.components?.every(x=>x.affix&&tagCategory(x.morph,cat))),"Categoría de afijo no reproducible.");}
 if(e.origin==="reconstructed"&&e.reason.startsWith("familia-10-")){const d=descriptor(g,true),xs=e.sources.filter(x=>x.alignment==="familia-gramatical-documentada");ensure(new Set(xs.map(x=>x.reference)).size>=2&&xs.every(x=>Array.isArray(x.components)&&x.components.length&&(e.kind==="strong"?x.components.length===1&&x.components[0].code===e.value&&norm10(x.components[0].lemma)===norm10(d.lemma):e.kind==="morph"?x.components.map(w=>w.morph).join("/")===e.value:e.kind==="lemma"?x.components.length===1&&norm10(x.components[0].lemma)===norm10(e.value):false)),"Testimonios de COR-13 incompatibles.");}
 if(e.origin==="reconstructed"&&e.reason.startsWith("familia-")){const d=descriptor(g,true),xs=e.sources.filter(x=>x.alignment==="familia-gramatical-documentada");ensure(new Set(xs.map(x=>x.reference)).size>=2&&xs.every(x=>x.components?.length)&&(S.letters(d.lemma,g.language)||e.kind==="lemma"&&g.fields.some(x=>x.kind==="lexicalAdditional"&&txt(x.text)===e.value)),"Reconstrucción de familia no reproducible.");}else if(e.origin==="reconstructed"&&e.reason.startsWith("documental-12-")){const d=descriptor(g,true),xs=e.sources.slice(1);ensure(keys12(d).includes(e.documentaryAnchor)&&new Set(xs.map(x=>x.coordinates[0])).size>=2&&xs.every(x=>x.edition==="LBLA-interlineal"&&x.alignment==="documental-familia-cor12"&&keys12(x).includes(e.documentaryAnchor)&&x[e.kind==="strong"?"code":e.kind]===e.value),"Donantes documentales no reproducibles.");}else if(e.origin==="reconstructed"&&e.reason!=="strong-reconstruido-lema-documental-doble-lexicon"){const d=descriptor(g,true);ensure(e.sources.slice(1).every(w=>w.alignment==="concordance-exact-form"&&S.strict(w.sourceForm,g.language)===d.strictSurface),"Forma de concordancia no reproducible.");}
 if(e.reason==="strong-reconstruido-lema-documental-doble-lexicon"){const d=descriptor(g,true),w=e.sources.find(x=>x.edition==="STEP-TBESH");ensure(w&&w.code===e.value&&S.strict(w.lemma,g.language)===d.strictLemma,"Lema lexicográfico no reproducible.");}
 const rawStep=e.sources.find(x=>x.edition==="STEP-TAHOT-RAW");
 if(rawStep&&e.origin==="external"){const d=descriptor(g,true),parts=rawStep.components||[];ensure(rawStep.revision===SOURCES.STEP_REF&&rawStep.alignment==="explicit-segment-span"&&parts.length>0&&parts.map(x=>S.letters(x.surface,g.language)).join("")===S.letters(d.surface,g.language)&&(e.kind==="strong"?parts.filter(x=>x.root&&x.code===e.value).length===1:e.kind==="morph"?parts.map(x=>x.morph).join("/")===e.value:e.kind==="lemma"?parts.some(x=>(x.root||e.reason==="lema-afijo-explicito-step-cor11"&&x.affix)&&x.lemma===e.value):false),"Complemento STEP no reproducible.");}
 const out=M.complement(g,e),f=out.correction.complements.at(-1);f.provenance="COR-13";if(e.origin==="reconstructed")f.note="Reconstrucción lingüística por concordancia de formas verdaderamente atestiguadas; no es una recuperación de la ocurrencia documental LBLA.";if(e.origin==="external"&&e.kind==="morph"&&e.sources.some(x=>x.edition==="STEP-TAHOT-RAW"))f.note="Morfología explícita de los segmentos en STEP-TAHOT (ETCBC); no se sustituye la fuente LBLA.";else if(e.origin==="external"&&e.kind==="morph")f.note="Análisis de la ocurrencia en el sistema morfológico de la edición indicada, sin conversión a la nomenclatura LBLA.";if(e.origin==="derived")f.note="Romanización segmentaria generada; no documental ni fonética.";return out;
}
async function apply(P,r,p,v,layer){
 const es=layer?.byParagraph.get(r.file+":"+p.ordinal);if(!es)return v;const by=new Map();for(const e of es){const a=by.get(e.markerNode)||[];a.push(e);by.set(e.markerNode,a)}
 let seen=0;const items=[];
 for(const g of v.items){const group=by.get(g.markerNode);if(!group){items.push(g);continue}const hash=await sha(P,G.state(g));let updated=g;
  for(const e of group){ensure(e.block===id(r)&&same(e.coordinates,r.coords)&&e.marker===g.marker&&e.language===g.language&&hash===e.stateSha256,"Marcador residual modificado.");updated=complement(updated,e);seen++}items.push(updated)}
 ensure(seen===es.length,"Destino ausente.");return {...v,items};
}
async function verify(P,c,latest,parent,cert){
 ensure(parent&&await sha(P,parent.cert)===PARENT_SHA&&c.o.m.id===P0.COLLECTION&&c.dictionary.identity.sha256===P0.DICT_SHA&&latest?.layer.covered.size===31103,"Restaura COR-12 primero.");
 ensure(cert?.schema===SCHEMA&&cert.collection===P0.COLLECTION&&cert.parentActivationSha256===PARENT_SHA&&cert.evidenceSha256===M.EVIDENCE&&cert.dictionarySha256===P0.DICT_SHA&&Array.isArray(cert.entries)&&cert.entries.length<=901,"Respaldo COR-13 incompatible.");
 const previousLocations=new Set(parent.cert.entries.map(loc)),rows=new Map(latest.layer.effective.map(r=>[id(r),r])),byParagraph=new Map(),seen=new Set(),recovered=Object.fromEntries(KINDS.map(k=>[k,0]));let derived=0,classified=0,reconstructed=0;
 for(const e of cert.entries){const r=rows.get(e.block),k=loc(e),special=e.origin==="derived"||e.origin==="classification"&&e.value===ARTICLE_CLASS;
  ensure(r&&r.file===e.file&&r.start<=e.paragraph&&r.end>=e.paragraph&&same(r.coords,e.coordinates)&&!seen.has(k)&&!previousLocations.has(k)&&c.o.m.files[e.file]?.sha256===e.sourceSha256&&hex(e.stateSha256)&&validValue(e)&&["internal","external","derived","classification","reconstructed"].includes(e.origin)&&Array.isArray(e.sources)&&e.sources.every(s=>s.edition==="LBLA-interlineal"?c.o.m.files[s.file]?.sha256===s.sourceSha256:hex(s.sha256)&&(["he","arc"].includes(e.language)?["TAHOT","HEB_OT_PLUS"].includes(s.edition)||(s.edition==="OSHB"&&s.revision===SOURCES.HB_REF||s.edition==="STEP-TBESH"&&s.revision===SOURCES.STEP_REF||s.edition==="STEP-TAHOT-RAW"&&s.revision===SOURCES.STEP_REF):["TAGNT","GRK_NT_WH_PLUS"].includes(s.edition)||s.edition==="MorphGNT"&&s.revision===SOURCES.GNT_REF||s.edition==="Tischendorf-2.8"&&s.revision===SOURCES.TIS_REF)),"Complemento o testigo inválido.");
  if(special){ensure(e.sources.length===1&&e.sources[0].file===e.file&&e.sources[0].markerNode===e.markerNode,"Evidencia especial inválida.");if(e.origin==="derived"){ensure(e.system===SYSTEM&&romanize(e.sourceForm,e.language)===e.value,"Romanización inválida.");derived++}else classified++}else {ensure(e.coordinates.length===1&&e.sources.length>=2,"Cotejo insuficiente.");if(e.origin==="classification"){ensure(e.sources.some(x=>x.edition==="OSHB"&&x.revision===SOURCES.HB_REF&&x.symbol&&x.segments>1&&x.segment<x.segments-1||x.edition==="STEP-TAHOT-RAW"&&x.revision===SOURCES.STEP_REF&&["explicit-segment-span","familia-gramatical-documentada"].includes(x.alignment)&&Array.isArray(x.components)&&x.components.length>0),"Prefijo no documentado.");if([FAMILY_CLASS,FAMILY_COMPOUND].includes(e.value))ensure(new Set(e.sources.filter(x=>x.alignment==="familia-gramatical-documentada").map(x=>x.reference)).size>=2,"Familia sin dos testimonios.");classified++;}}
  if(e.origin==="reconstructed"){ensure(e.sources[0]?.edition==="LBLA-interlineal"&&e.sources[0].file===e.file&&e.sources[0].markerNode===e.markerNode&&(e.reason.startsWith("documental-12-")&&new Set(e.sources.slice(1).filter(w=>w.edition==="LBLA-interlineal"&&w.alignment==="documental-familia-cor12").map(w=>w.coordinates[0])).size>=2||new Set(e.sources.slice(1).filter(w=>w.alignment==="concordance-exact-form").map(w=>[w.book,w.chapter,w.verse].join("."))).size>=2||e.reason.startsWith("familia-")&&new Set(e.sources.filter(w=>w.edition==="STEP-TAHOT-RAW"&&w.alignment==="familia-gramatical-documentada").map(w=>w.reference)).size>=2||e.kind==="strong"&&e.reason==="strong-reconstruido-lema-documental-doble-lexicon"&&e.sources.some(w=>w.edition==="STEP-TBESH"&&w.revision===SOURCES.STEP_REF&&w.alignment==="lexicon-exact-lemma"&&w.code===e.value&&/^H\d{4}$/.test(w.rawCode))),"Reconstrucción sin concordancia suficiente.");reconstructed++;}
  seen.add(k);recovered[e.kind]++;const p=e.file+":"+e.paragraph,a=byParagraph.get(p)||[];a.push(e);byParagraph.set(p,a);
 }
 ensure(KINDS.every(k=>recovered[k]<=BASE[k])&&same(recovered,cert.stats.resolvedBySlot)&&same(cert.stats.remainingBySlot,Object.fromEntries(KINDS.map(k=>[k,BASE[k]-recovered[k]])))&&cert.stats.derivedTransliterations===derived&&cert.stats.classifiedWithoutStrong===classified&&cert.stats.classifiedAffixes+cert.stats.classifiedCompounds===classified&&cert.stats.classifiedCompounds===cert.entries.filter(e=>e.origin==="classification"&&[COMPOUND_CLASS,FAMILY_COMPOUND].includes(e.value)).length&&cert.stats.newComplements===cert.entries.length-classified&&cert.stats.pendingFields===901-cert.entries.length&&cert.stats.pendingMarkers===524-cert.stats.resolvedMarkers&&cert.stats.resolvedMarkers>=0&&cert.stats.resolvedMarkers<=cert.entries.length&&cert.stats.primaryCoveragePercent===100*(677840-cert.stats.pendingMarkers)/677840&&cert.stats.reconstructedComplements===reconstructed&&cert.stats.pendingFieldsExcludingDerivedAndClassified===22396-cert.entries.length+derived+classified+reconstructed&&cert.stats.documentaryResolvedMarkers>=0&&cert.stats.documentaryResolvedMarkers<=cert.stats.resolvedMarkers&&cert.stats.primaryCoveragePercentExcludingDerivedAndClassified===100*(656523+cert.stats.documentaryResolvedMarkers)/677840,"Saldo incoherente.");
 const reserved=new Set(),remaining=Object.fromEntries(KINDS.map(k=>[k,0]));
 ensure(Array.isArray(cert.reservations)&&cert.reservations.length===cert.stats.pendingFields&&cert.stats.reservationsCount===cert.reservations.length,"Inventario de reservas incompleto.");
 ensure(Array.isArray(cert.stats.rounds)&&cert.stats.rounds.length>0&&cert.stats.rounds.every((r,i)=>r.cycle===i+1&&Number.isInteger(r.recovered)&&r.recovered>=0)&&cert.stats.rounds.reduce((n,r)=>n+r.recovered,0)===cert.entries.length&&(cert.stats.pendingFields===0||cert.stats.rounds.at(-1).recovered===0),"Ciclos no conciliados.");
 for(const e of cert.reservations){const r=rows.get(e.block),k=loc(e);ensure(r&&r.file===e.file&&r.start<=e.paragraph&&r.end>=e.paragraph&&same(r.coords,e.coordinates)&&!seen.has(k)&&!reserved.has(k)&&!previousLocations.has(k)&&KINDS.includes(e.kind)&&hex(e.sourceSha256)&&c.o.m.files[e.file]?.sha256===e.sourceSha256&&hex(e.stateSha256)&&typeof e.reason==="string"&&e.reason,"Reserva inválida.");reserved.add(k);remaining[e.kind]++}
 ensure(same(remaining,cert.stats.remainingBySlot),"Reservas no conciliadas.");
 const fa=cert.stats.finalAudit;ensure(fa?.documentsVerified===188&&fa.markersAudited===677840&&fa.readerMarkersReplayed===524&&fa.readerFieldsReplayed===901&&fa.fieldsPreserved===true&&fa.remainingFields===cert.stats.pendingFields&&fa.closureStatus===(cert.stats.pendingFields?"CERRADO_CON_RESERVAS":"CERRADO_SIN_RESERVAS_FUNCIONALES"),"Auditoría de cierre incompleta.");
 const inv=cert.stats.residualMarkerInventory;ensure(cert.stats.markersIndividuallyReviewed===524&&Array.isArray(inv)&&inv.length===cert.stats.pendingMarkers&&inv.reduce((n,x)=>n+x.fields.length,0)===cert.stats.pendingFields&&new Set(inv.map(x=>[x.file,x.paragraph,x.markerNode].join(":"))).size===inv.length&&inv.every(x=>x.fields.every(f=>reserved.has(loc({...x,kind:f.kind})))),"Revisión individual no conciliada.");
 return {cert,byParagraph};
}
async function readActive(key,c,T,P,latest,parent){const binding=c.o.m.id+ACTIVE,record=await T.read(binding);if(!record)return null;const cert=await T.unseal(key,binding,record);ensure(await sha(P,cert)===record.digest,"Huella local distinta.");return verify(P,c,latest,parent,cert)}
const api={SCHEMA,ACTIVE,PARENT_SHA,BASE,KINDS,SYSTEM,CLASS,STEP_CLASS,COMPOUND_CLASS,FAMILY_CLASS,FAMILY_COMPOUND,ARTICLE_CLASS,descriptor,dictIndex,keys,indexes,observe,decide,prefixEvidence,segmentEvidence,contextKeys,article,romanize,concordanceDecision,lexicalDecision,rawStepDecision,familyDecision,family10Decision,family11Decision,family12Decision,family13Decision,documentary12,keys12,observe12,familyKeys,docFamilyKey,observeDocFamily,inventory,makeEntry,complement,apply,verify,readActive,sha,loc,markerLoc};
if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA_COR13=api;
})(globalThis);
