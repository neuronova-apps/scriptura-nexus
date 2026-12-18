"use strict";
(function(root){
const BASE="7785dc535b5dc77a2c988ab1a6b3fe44cb6f921bcf9259c609ec5dce046b343b",
 SCHEMA="SN-BDA-09-COR-05.3.3-EVIDENCE-1",
 KINDS=["surface","surfaceTranslit","lemma","lemmaTranslit","morph","strong"],
 EXPECTED=Object.freeze({surface:0,surfaceTranslit:13046,lemma:222,lemmaTranslit:222,morph:4693,strong:14089}),
 ensure=(ok,msg)=>{if(!ok)throw Error(msg)},txt=s=>String(s??"").trim().normalize("NFC"),
 equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b),loc=(f,p,n,k)=>[f,p,n,k].join(":"),
 lexOK=s=>s==="exact"||s==="normalized",
 validCode=(code,lang)=>typeof code==="string"&&/^[HG][1-9]\d{0,3}$/.test(code)&&code[0]===(lang==="grc"?"G":"H")&&+code.slice(1)<=(code[0]==="H"?8674:5624),
 validTranslit=s=>s.length>0&&s.length<=200&&/[\p{Script=Latin}ʾʿ]/u.test(s)&&!/[\p{Script=Hebrew}\p{Script=Greek}\p{N}]/u.test(s),
 validMorph=s=>s.length>0&&s.length<=80&&/^[A-Za-z][A-Za-z0-9+\/\-.:()]*$/u.test(s),
 read=(g,k)=>g.fields.filter(x=>x.kind===k),
 one=xs=>xs.length===1?txt(xs[0].text):"",
 asCode=(xs,lang)=>{const z=[...new Set(xs.map(x=>x.code))];return z.length===1&&validCode(z[0],lang)?z[0]:""};
function describe(g,key){
 const l=g.language,fs=read(g,"surface"),ls=read(g,"lemma"),cs=read(g,"strong"),ms=read(g,"morph"),a=Boolean(g.correction?.absence);
 return {language:l,surface:one(fs),form:key(one(fs),l),lemma:one(ls),lemmaKey:key(one(ls),l),code:asCode(cs,l),codes:[...new Set(cs.map(x=>x.code))],absence:a,morph:read(g,"morphAdditional").length?"":one(ms)};
}
function anchor(d,kind){
 const {language:l,form:f,lemmaKey:m,code:c,codes,absence:a,morph}=d;
 if(!["he","arc","grc"].includes(l)||!f||kind!=="strong"&&(codes.length>1||codes.length===1&&!c)||a&&c)return null;
 const lexical=c||a&&validMorph(morph)&&"documented-no-code:"+morph;
 let parts=null;
 if(kind==="surfaceTranslit"&&m&&lexical)parts=[f,m,lexical];
 if(kind==="lemmaTranslit"&&m&&lexical)parts=[m,lexical];
 if(kind==="lemma"&&c&&validMorph(morph))parts=[f,c,morph];
 if(kind==="morph"&&m&&c)parts=[f,m,c];
 if(kind==="strong"&&m&&!a&&validMorph(morph))parts=[f,m,morph];
 return parts?JSON.stringify([l,kind,...parts]):null;
}
function donor(g,d,kind,key,compare){
 let fs=read(g,kind),value="";
 if(kind==="morph"&&read(g,"morphAdditional").length)return {ambiguous:true};
 if(!fs.length)return null;
 if(kind==="strong"){
  if(d.codes.length!==1||!d.code)return {ambiguous:true};
  value=d.code;
 } else if(kind==="surfaceTranslit"||kind==="lemmaTranslit"){
  fs=[...fs].sort((a,b)=>a.node-b.node);value=txt(fs.map(f=>f.text).join(""));
  if(!validTranslit(value))return {ambiguous:true};
 } else if(kind==="lemma"){
  value=one(fs);if(!value||!key(value,d.language))return {ambiguous:true};
 } else if(kind==="morph"){
  value=one(fs);if(!validMorph(value))return {ambiguous:true};
 } else return null;
 // Keep spelling-level or code conflicts even when a donor is not lexically usable.
 const lexicalValidated=kind==="strong"?lexOK(compare(value,d.lemma)):
  kind==="lemma"?Boolean(d.code&&lexOK(compare(d.code,value))):
  d.code?lexOK(compare(d.code,d.lemma)):d.absence;
 return {value,nodes:fs.map(f=>f.node),lexicalValidated};
}
function observe(index,k,g,d,kind,source,key,compare){
 if(!k||!index.has(k)||source.coordinates.length!==1)return;
 const v=donor(g,d,kind,key,compare);if(!v)return;
 const a=index.get(k);
 if(v.ambiguous){a.conflict=true;return}
 if(a.value===null)a.value=v.value;else if(a.value!==v.value)a.conflict=true;
 a.observations++;
 if(v.lexicalValidated&&a.witnesses.length<4&&!a.witnesses.some(w=>w.coordinates[0]===source.coordinates[0]))a.witnesses.push({edition:"LBLA-interlineal",...source,markerNode:g.markerNode,anchor:k,value:v.value,nodes:v.nodes,lexicalValidated:true});
}
function internal(index,k,coords){
 if(!k||!index.has(k))return {status:"no-anchor",value:null,witnesses:[],observations:0};
 const x=index.get(k),w=x.witnesses.filter(y=>!coords.includes(y.coordinates[0]));
 return {status:x.conflict?"conflict":w.length>=3?"verified":x.value===null?"none":"insufficient",value:x.value,witnesses:w,observations:x.observations};
}
function witness(w,d,key){
 const q=w?.details;
 return Boolean(w?.exact&&!w.variant&&q&&Array.isArray(q.links)&&q.links.length===1&&validCode(q.links[0],d.language)&&q.analyses.length<=1&&key(w.surface,d.language)===d.form&&/^[a-f0-9]{64}$/.test(w.source?.sha256||"")&&(d.language==="grc"?["TAGNT","GRK_NT_WH_PLUS"]:["TAHOT","HEB_OT_PLUS"]).includes(w.source.edition)&&Number.isInteger(w.source.tokenIndex)&&w.source.tokenIndex>=0&&typeof w.source.verseId==="string"&&["normalized-complete-stream","unique-context-window-neighbor"].includes(w.source.alignment));
}
function decide(t,i,ws,key,compare){
 const d=t.anchorData,k=t.kind,base={status:"reserved",reason:"sin-evidencia-suficiente",value:null,origin:null,sources:[],system:null};
 const hold=reason=>({...base,reason});
 const accept=(value,origin,sources,reason,system=null)=>({...base,status:"verified-active-candidate",value,origin,sources,reason,system});
 if(t.coordinates.length!==1)return hold("bloque-documental-en-reserva-o-coordenada-multiple");
 if(!["he","arc","grc"].includes(d.language)||!d.form||d.codes.length>1||d.codes.length===1&&!d.code||d.absence&&d.code)return hold("ancla-linguistica-ambigua");
 if(k==="strong"&&d.absence)return hold("ausencia-de-strong-documentada");
 if(i.status==="conflict")return hold("testimonios-internos-contradictorios");
 const safe=ws.filter(w=>witness(w,d,key)&&[w.source.book,w.source.chapter,w.source.verse].join(".")===t.coordinates[0]),codes=new Set(safe.map(w=>w.details.links[0])),eds=new Set(safe.map(w=>w.source.edition));
 if(codes.size>1||d.code&&codes.size&&!codes.has(d.code))return hold("codigos-auxiliares-contradictorios");
 const matching=safe.filter(w=>w.details.links[0]===d.code),auxSources=matching.map(w=>({...w.source,code:w.details.links[0]}));
 const donorSources=i.witnesses.slice(0,3);
 const lemmaOK=Boolean(d.code&&d.lemma&&lexOK(compare(d.code,d.lemma)));
 if(k==="strong"){
  // The code is an occurrence-specific supplement, not an invented documentary node.
  if(d.code||!d.lemma||eds.size<2||codes.size!==1)return hold("strong-requiere-dos-ediciones-y-lema");
  const code=[...codes][0];if(!lexOK(compare(code,d.lemma)))return hold("strong-no-conciliado-con-diccionario");
  if(i.value&&i.value!==code)return hold("strong-contradice-testimonio-documental");
  return accept(code,"external",safe.map(w=>({...w.source,code})).concat(i.status==="verified"?donorSources:[]),"dos-ediciones-alineadas-y-lema-del-diccionario");
 }
 if(k==="surfaceTranslit"||k==="lemmaTranslit"){
  const ext=lemmaOK?matching.filter(w=>validTranslit(txt(w.details.transliteration))&&(k==="surfaceTranslit"||key(w.surface,d.language)===d.lemmaKey)):[];
  const vals=new Set(ext.map(w=>txt(w.details.transliteration)));
  if(vals.size>1||i.value&&vals.size&&!vals.has(i.value))return hold("transliteraciones-contradictorias");
  if(i.status==="verified"&&(lemmaOK||d.absence)&&validTranslit(i.value))return accept(i.value,"internal",donorSources,"tres-coordenadas-documentales-con-ancla-exacta");
  if(vals.size===1&&d.lemmaKey&&t.anchor)return accept([...vals][0],"external",ext.map(w=>({...w.source,code:d.code})),"forma-exacta-y-strong-alineados");
  return hold("transliteracion-no-corroborada");
 }
 if(k==="lemma"){
  if(d.code&&i.status==="verified"&&key(i.value,d.language)&&lexOK(compare(d.code,i.value)))return accept(i.value,"internal",donorSources,"lema-documental-repetido-y-diccionario");
  return hold("lema-de-diccionario-no-equivale-a-lema-documental");
 }
 if(k==="morph"){
  if(i.status==="verified"&&lemmaOK&&matching.length&&validMorph(i.value))return accept(i.value,"internal",donorSources.concat(auxSources),"morfologia-documental-repetida-y-cotejo-de-la-ocurrencia");
  const ms=matching.filter(w=>w.details.system&&w.details.morph.length===1&&validMorph(txt(w.details.morph[0]))),distinct=new Set(ms.map(w=>JSON.stringify([w.details.system,txt(w.details.morph[0])])));
  // Distinct morphological systems are not treated as synonyms.
  if(lemmaOK&&eds.size>=2&&distinct.size===1&&new Set(ms.map(w=>w.source.edition)).size>=2){
   const [system,value]=JSON.parse([...distinct][0]);return accept(value,"external",ms.map(w=>({...w.source,code:d.code,system})),"dos-ediciones-coinciden-en-morfologia-y-sistema",system);
  }
  return hold(distinct.size>1?"sistemas-o-analisis-morfologicos-distintos":"morfologia-contextual-insuficiente");
 }
 return hold("campo-no-recuperable-por-esta-regla");
}
// Preserve disagreements at the target itself: complete-stream alignment is
// positional, or a unique 3-form window anchored by a different marker's Strong.
function alignOccurrence(target,tokens,lang,L,R02){
 const plain=target.map(t=>({...t,codes:[]})),full=R02.align(plain,tokens,lang,L);
 if(full.mode==="complete-stream")return {out:full.out,mode:"complete-stream"};
 const a=target.map(t=>R02.norm(t.surface,lang)),b=tokens.map(t=>R02.norm(L.surface(t),lang)),details=tokens.map(t=>L.tokenDetails(t)),out=new Map();
 if(a.some(x=>!x)||b.some(x=>!x))return {out,mode:"unusable-form"};
 const windows=xs=>{const m=new Map();for(let i=0;i+2<xs.length;i++){const k=JSON.stringify(xs.slice(i,i+3)),z=m.get(k)||[];z.push(i);m.set(k,z)}return m};
 const A=windows(a),B=windows(b),forward=new Map(),reverse=new Map();
 for(const [k,is] of A){
  const js=B.get(k);if(is.length!==1||js?.length!==1)continue;
  const i=is[0],j=js[0];
  for(let d=0;d<3;d++){
   const peers=[0,1,2].filter(x=>x!==d);
   if(peers.some(x=>target[i+x].codes.length>1||target[i+x].codes.length===1&&details[j+x].links.length&&!details[j+x].links.includes(target[i+x].codes[0])))continue;
   if(!peers.some(x=>target[i+x].codes.length===1&&details[j+x].links.length===1&&target[i+x].codes[0]===details[j+x].links[0]))continue;
   const f=forward.get(i+d)||new Set(),r=reverse.get(j+d)||new Set();f.add(j+d);r.add(i+d);forward.set(i+d,f);reverse.set(j+d,r);
  }
 }
 const aligned=[...forward].filter(([i,js])=>js.size===1&&reverse.get([...js][0])?.size===1).map(([i,js])=>[i,[...js][0]]).sort((x,y)=>x[0]-y[0]);
 if(aligned.some((x,i)=>i&&x[1]<=aligned[i-1][1]))return {out,mode:"crossing-reserved"};
 for(const [i,j] of aligned)out.set(i,{j,method:"unique-context-window-neighbor"});
 return {out,mode:out.size?"local-context":"sequence-unverified"};
}
function state(g){return {marker:g.marker,markerNode:g.markerNode,language:g.language,fields:g.fields.map(f=>({kind:f.kind,node:f.node,lang:f.lang,text:f.text,code:f.code||null})),absence:g.correction?.absence||null,complements:g.correction?.complements||[]}}
function newIndex(keys){return new Map([...keys].map(k=>[k,{value:null,conflict:false,observations:0,witnesses:[]}]))}
function verifyBaseline(s,scope,activated){
 const unresolved=Object.fromEntries(KINDS.map(k=>[k,s.bySlot[k].missing+s.bySlot[k].blankOrInvalid]));
 ensure(equal(unresolved,EXPECTED)&&s.markers===677840&&s.unresolvedSlots===32272&&s.unresolvedMarkers===28274&&s.allPrimaryAvailableOrAbsence===649566&&s.withDocumentedAbsence===129866&&s.bySlot.surfaceTranslit.activeComplement===2052&&scope.active.markers===676535&&scope.reserve.markers===1305&&scope.reserve.unresolvedSlots===119&&scope.active.unresolvedSlots===32153&&activated===2035,"El inventario efectivo no coincide con la línea base COR-05.3.2.");
 return unresolved;
}
function countDecisions(xs){
 const byKind=Object.fromEntries(KINDS.map(k=>[k,{pending:0,candidate:0,retained:0}])),byReason={},byLanguage={},byOrigin={},seen=new Set();
 for(const t of xs){const k=loc(t.file,t.paragraph,t.markerNode,t.kind);ensure(!seen.has(k)&&KINDS.includes(t.kind),"Campo residual duplicado.");seen.add(k);
  const accepted=t.decision.status==="verified-active-candidate";ensure(!accepted||t.coordinates.length===1&&t.decision.value&&t.decision.sources.length,"Complemento fuera de alcance.");
  byKind[t.kind].pending++;byKind[t.kind][accepted?"candidate":"retained"]++;byReason[t.decision.reason]=(byReason[t.decision.reason]||0)+1;
  const l=byLanguage[t.language]||(byLanguage[t.language]={pending:0,candidate:0});l.pending++;l.candidate+=Number(accepted);
  if(accepted)byOrigin[t.decision.origin]=(byOrigin[t.decision.origin]||0)+1;
 }
 ensure(KINDS.every(k=>byKind[k].pending===EXPECTED[k]),"Los campos residuales no están íntegramente clasificados.");
 const candidates=Object.values(byKind).reduce((n,k)=>n+k.candidate,0);
 return {byKind,byReason,byLanguage,byOrigin,candidates,retained:xs.length-candidates};
}
const api={BASE,SCHEMA,KINDS,EXPECTED,describe,anchor,donor,observe,internal,decide,newIndex,alignOccurrence,state,verifyBaseline,countDecisions,validCode,validMorph,validTranslit,loc};
if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA_COR0533=api;
})(globalThis);
