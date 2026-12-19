"use strict";
(function(root){
const G=typeof module==="object"&&module.exports?require("./recuperacion-cor0533-core.js"):root.SNBDA_COR0533,
 S=typeof module==="object"&&module.exports?require("./segmentacion-cor05332-core.js"):root.SNBDA_COR05332,
 M=typeof module==="object"&&module.exports?require("./recuperacion-cor061-core.js"):root.SNBDA_COR061,
 P0=typeof module==="object"&&module.exports?require("./activacion-cor05332-core.js"):root.SNBDA_COR05332_ACT;
const SCHEMA="SN-BDA-09-COR-06.2-ACTIVATION-1",ACTIVE="|COR-06.2-activation-v1",PARENT_SHA="102e984c7aa0a447e7c09bb6961e1303a34d13014188a163226a210ccd5c1299",BASE=Object.freeze({surface:0,surfaceTranslit:10502,lemma:222,lemmaTranslit:222,morph:4480,strong:12353}),KINDS=Object.keys(BASE),SYSTEM="SN-romanizacion-grafematica-1",ensure=(x,m)=>{if(!x)throw Error(m)},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),sha=M.sha,loc=M.loc,markerLoc=M.markerLoc,id=r=>[r.file,r.start,r.end].join(":"),hex=x=>/^[a-f0-9]{64}$/.test(x||""),txt=s=>String(s??"").trim().normalize("NFC"),lexOK=x=>["exact","normalized"].includes(x);
const H={"א":"ʾ","ב":"b","ג":"g","ד":"d","ה":"h","ו":"w","ז":"z","ח":"ḥ","ט":"ṭ","י":"y","כ":"k","ך":"k","ל":"l","מ":"m","ם":"m","נ":"n","ן":"n","ס":"s","ע":"ʿ","פ":"p","ף":"p","צ":"ṣ","ץ":"ṣ","ק":"q","ר":"r","ש":"š","ת":"t"}, V={"ְ":"ə","ֱ":"ĕ","ֲ":"ă","ֳ":"ŏ","ִ":"i","ֵ":"ē","ֶ":"e","ַ":"a","ָ":"ā","ֹ":"ō","ֺ":"ō","ֻ":"u","ׇ":"o"},SOFT={"ב":"ḇ","ג":"ḡ","ד":"ḏ","כ":"ḵ","ך":"ḵ","פ":"p̄","ף":"p̄","ת":"ṯ"};
const GR={"α":"a","β":"b","γ":"g","δ":"d","ε":"e","ζ":"z","η":"ē","θ":"th","ι":"i","κ":"k","λ":"l","μ":"m","ν":"n","ξ":"x","ο":"o","π":"p","ρ":"r","σ":"s","ς":"s","τ":"t","υ":"y","φ":"ph","χ":"ch","ψ":"ps","ω":"ō"};
// Orthographic, not phonetic: the scheme retains written vowels, marks uncertain
// shewa as ə, maps consonantal graphemes independently of matres lectionis,
// and deliberately does not infer historical pronunciation or a missing vowel.
function romanize(input,lang){
 const src=txt(input);if(!src||src.length>200||!["he","arc","grc"].includes(lang))return null;
 const groups=[];for(const ch of src.normalize("NFD")){
  if(/\p{M}/u.test(ch)){if(!groups.length||groups.at(-1).punct)return null;groups.at(-1).marks.push(ch);continue}
  if(/[\u05BE\u05C0\u05C3\u05C6\s\-·.,;:!?׳״'’]/u.test(ch)){groups.push({punct:true,ch:/[\u05BE\-]/u.test(ch)?"-":ch==="׳"||ch==="״"?"'":ch});continue}
  if(!(lang==="grc"?GR[ch.toLowerCase()]:H[ch]))return null;groups.push({ch,marks:[]});
 }
 let out="",letters=0;
 for(let i=0;i<groups.length;i++){
  const {ch,marks,punct}=groups[i];if(punct){out+=ch;continue}letters++;
  if(lang==="grc"){
   if(marks.some(m=>!["\u0300","\u0301","\u0304","\u0306","\u0308","\u0313","\u0314","\u0342","\u0345"].includes(m)))return null;
   let val=GR[ch.toLowerCase()],rough=marks.includes("\u0314");
   if(ch.toLowerCase()==="ρ"&&rough)val+="h";else if(rough){const prev=groups[i-1],diph=prev&&!prev.punct&&/[αεηοιυω]/u.test(prev.ch.toLowerCase())&&/^[ιυ]$/u.test(ch.toLowerCase());if(diph){const last=GR[prev.ch.toLowerCase()];if(out.endsWith(last))out=out.slice(0,-last.length)+"h"+last;else return null}else val="h"+val}
   if(ch!==ch.toLowerCase())val=val[0].toUpperCase()+val.slice(1);
   val+=marks.filter(m=>["\u0300","\u0301","\u0304","\u0306","\u0308","\u0342"].includes(m)).map(m=>m==="\u0342"?"\u0302":m).join("");
   if(marks.includes("\u0345"))val+="i";out+=val;
  }else{
   if(marks.some(m=>!V[m]&&!/[\u0591-\u05AF\u05BD\u05BF\u05BC\u05C1\u05C2\u05C4\u05C5]/u.test(m)))return null;
   const vowels=marks.filter(m=>V[m]);if(vowels.length>1)return null;
   const dot=marks.includes("\u05BC"),sin=marks.includes("\u05C2"),shin=marks.includes("\u05C1");
   if((sin||shin)&&ch!=="ש"||sin&&shin)return null;
   let val=ch==="ש"?(sin?"ś":shin?"š":"š̆"):dot?H[ch]:SOFT[ch]||H[ch];
   if(ch==="ו"&&dot&&!vowels.length)val="û";else if(dot&&!SOFT[ch])val+="·";
   out+=val+vowels.map(m=>V[m]).join("");
  }
 }
 out=txt(out);return letters&&G.validTranslit(out)?out:null;
}
function descriptor(g,effective=false){
 const d=M.descriptor(g);if(!effective)return d;
 const comp=k=>(g.correction?.complements||[]).find(x=>x.kind===k&&!x.referenceOnly);
 const lemma=comp("lemma"),strong=comp("strong"),morph=comp("morph");
 if(!d.lemma&&lemma){d.lemma=lemma.value;d.strictLemma=S.strict(d.lemma,d.language)}
 if(!d.code&&!d.codes.length&&strong&&!d.absence){d.code=strong.code;d.codes=[strong.code]}
 if(!d.morph&&morph)d.morph=morph.value;
 return d;
}
function anchors(g,d,k,neighbors){
 const base=M.signature(d,k);if(!base)return [];
 // Refine the broad form/lemma/morphology group by documentary lexical
 // segments or neighboring written words; do not vote across rival senses.
 const features=g.fields.filter(f=>["lexicalAdditional","lexicalReference","lexicalTranslit","numericIndex"].includes(f.kind)).map(f=>[f.kind,txt(f.text)]);
 const result=[];
 if(features.length)result.push(JSON.stringify([base,"lexical",features]));
 const n=neighbors||[];if(n.some(Boolean))result.push(JSON.stringify([base,"context",n]));
 return result;
}
function observe(index,eligible,g,d,k,neighbors,source,compare){
 if(!eligible.has(M.signature(d,k))||source.coordinates.length!==1)return;
 const keys=anchors(g,d,k,neighbors);if(!keys.length)return;
 const z=G.donor(g,d,k,S.strict,compare);if(!z)return;
 for(const key of keys){let a=index.get(key);if(!a){a={values:new Map(),invalid:false};index.set(key,a)}
  if(z.ambiguous||!z.lexicalValidated){a.invalid=true;continue}
  const w=a.values.get(z.value)||[];if(w.length<8&&!w.some(x=>x.coordinates[0]===source.coordinates[0]))w.push({edition:"LBLA-interlineal",...source,markerNode:g.markerNode,nodes:z.nodes});a.values.set(z.value,w);
 }
}
function decide(t,g,d,index,neighbors,ws,compare){
 const k=t.kind,hold=reason=>({reason}),take=(value,sources,reason,origin="internal",system="LBLA-interlineal",extra={})=>({value,sources,reason,origin,system,...extra});
 if(k==="surfaceTranslit"||k==="lemmaTranslit"){
  const form=k==="surfaceTranslit"?d.surface:d.lemma,v=romanize(form,d.language);
  if(v)return take(v,[{edition:"LBLA-interlineal",file:t.file,paragraph:t.paragraph,markerNode:t.markerNode,coordinates:t.coordinates,sourceSha256:t.sourceSha256}],"romanizacion-grafematica-del-original","derived",SYSTEM,{sourceForm:form});
  return hold("grafia-no-transliterable");
 }
 if(t.coordinates.length!==1||!d.strictSurface||d.codes.length>1||d.codes.length&&!d.code)return hold("reserva-o-ancla-ambigua");
 const variants=anchors(g,d,k,neighbors).map(key=>index.get(key)).filter(Boolean),strict=variants.filter(a=>!a.invalid&&a.values.size===1).map(a=>{const [value,w]=[...a.values][0];return {value,w:w.filter(x=>x.coordinates[0]!==t.coordinates[0])}}).filter(x=>x.w.length>=3);
 const donors=new Set(strict.map(x=>x.value));if(donors.size>1)return hold("particiones-contextuales-en-conflicto");
 const best=strict.sort((a,b)=>b.w.length-a.w.length)[0],candidate=best?.value;
 const usable=ws.filter(x=>x.whole&&x.exact&&!x.variant&&x.codes.length===1&&G.validCode(x.codes[0],d.language)&&hex(x.source?.sha256)),codes=new Set(usable.map(x=>x.codes[0])),eds=new Set(usable.map(x=>x.source.edition)),code=[...codes][0];
 if(codes.size>1||d.code&&code&&d.code!==code)return hold("strong-auxiliar-en-conflicto");
 if(k==="strong"&&!d.absence&&!d.code&&d.strictLemma){
  if(code&&candidate&&code!==candidate)return hold("strong-contextual-en-conflicto");
  if(code&&eds.size>=2&&lexOK(compare(code,d.lemma)))return take(code,usable.map(x=>({...x.source,code})),"dos-ediciones-y-lema-contrastado","external",null);
  if(candidate&&G.validCode(candidate,d.language)&&lexOK(compare(candidate,d.lemma))&&(code===candidate||best.w.length>=5&&new Set(best.w.map(x=>x.file)).size>=2))return take(candidate,best.w.slice(0,code?3:5).concat(usable.map(x=>({...x.source,code:candidate}))),"strong-contexto-o-segmentacion-lexica");
 }
 if(k==="lemma"&&d.code&&candidate&&S.strict(candidate,d.language)&&lexOK(compare(d.code,candidate)))return take(candidate,best.w.slice(0,3),"lema-con-ancla-contextual");
 if(k==="morph"&&d.code&&d.strictLemma&&lexOK(compare(d.code,d.lemma))){
  const matched=usable.filter(x=>x.codes[0]===d.code),ms=matched.filter(x=>x.system&&x.morph.length===1&&G.validMorph(x.morph[0])),v=new Set(ms.map(x=>JSON.stringify([x.system,x.morph[0]])));
  if(candidate&&G.validMorph(candidate)&&(matched.length&&best.w.length>=3||S.inv(candidate)&&best.w.length>=5))return take(candidate,best.w.slice(0,matched.length?3:5).concat(matched.map(x=>({...x.source,code:d.code}))),"morfologia-con-ancla-contextual");
  if(v.size===1&&new Set(ms.map(x=>x.source.edition)).size>=2){const [system,value]=JSON.parse([...v][0]);if(!candidate||candidate===value)return take(value,ms.map(x=>({...x.source,code:d.code,system})),"morfologia-de-dos-ediciones-mismo-sistema","external",system)}
 }
 return hold("evidencia-residual-insuficiente");
}
async function inventory(P,report,newest,parent,previous){
 ensure(previous?.cert?.entries.length===4280&&await sha(P,previous.cert)===PARENT_SHA,"Activa primero la copia COR-06.1 confirmada.");
 const all=await M.inventory(P,report,newest,parent),done=new Set(previous.cert.entries.map(loc)),rows=all.filter(t=>!done.has(loc(t))),counts=Object.fromEntries(KINDS.map(k=>[k,0]));
 for(const t of rows)counts[t.kind]++;
 ensure(rows.length===27779&&new Set(rows.map(markerLoc)).size===24105&&same(counts,BASE),"Saldo COR-06.1 distinto.");return rows;
}
function validValue(e){return typeof e.value==="string"&&Boolean(e.value)&&(e.kind==="strong"?G.validCode(e.value,e.language):e.kind==="morph"?G.validMorph(e.value):e.kind==="lemma"?Boolean(S.strict(e.value,e.language)):["surfaceTranslit","lemmaTranslit"].includes(e.kind)&&G.validTranslit(e.value))}
function makeEntry(t,g,decision,stateSha256){return M.makeEntry(t,g,decision,stateSha256)}
function complement(g,e){
 ensure(validValue(e),"Valor inválido.");if(e.origin==="derived"){
  const field=e.kind==="surfaceTranslit"?"surface":"lemma",d=descriptor(g,true),form=field==="surface"?d.surface:d.lemma;ensure(["surfaceTranslit","lemmaTranslit"].includes(e.kind)&&e.system===SYSTEM&&e.sourceForm===form&&romanize(form,g.language)===e.value,"Romanización derivada no reproducible.");
 }
 const out=M.complement(g,e),f=out.correction.complements.at(-1);f.provenance="COR-06.2";if(e.origin==="derived")f.note="Romanización grafemática generada a partir de la grafía original; no es una transliteración documental LBLA ni una transcripción fonética.";return out;
}
async function apply(P,r,p,v,layer){
 const es=layer?.byParagraph.get(r.file+":"+p.ordinal);if(!es)return v;const by=new Map();for(const e of es){const a=by.get(e.markerNode)||[];a.push(e);by.set(e.markerNode,a)}
 let seen=0;const items=[];
 for(const g of v.items){const group=by.get(g.markerNode);if(!group){items.push(g);continue}const hash=await sha(P,G.state(g));let updated=g;
  for(const e of group){ensure(e.block===id(r)&&same(e.coordinates,r.coords)&&e.marker===g.marker&&e.language===g.language&&hash===e.stateSha256,"Marcador residual modificado.");updated=complement(updated,e);seen++}items.push(updated)}
 ensure(seen===es.length,"Destino ausente.");return {...v,items};
}
async function verify(P,c,latest,parent,cert){
 ensure(parent&&await sha(P,parent.cert)===PARENT_SHA&&c.o.m.id===P0.COLLECTION&&c.dictionary.identity.sha256===P0.DICT_SHA&&latest?.layer.covered.size===31103,"Restaura COR-06.1 primero.");
 ensure(cert?.schema===SCHEMA&&cert.collection===P0.COLLECTION&&cert.parentActivationSha256===PARENT_SHA&&cert.evidenceSha256===M.EVIDENCE&&cert.dictionarySha256===P0.DICT_SHA&&Array.isArray(cert.entries)&&cert.entries.length>0&&cert.entries.length<=27779,"Respaldo COR-06.2 incompatible.");
 const rows=new Map(latest.layer.effective.map(r=>[id(r),r])),byParagraph=new Map(),seen=new Set(),recovered=Object.fromEntries(KINDS.map(k=>[k,0]));let derived=0;
 for(const e of cert.entries){const r=rows.get(e.block),k=loc(e),isDerived=e.origin==="derived";
  ensure(r&&r.file===e.file&&r.start<=e.paragraph&&r.end>=e.paragraph&&same(r.coords,e.coordinates)&&!seen.has(k)&&c.o.m.files[e.file]?.sha256===e.sourceSha256&&hex(e.stateSha256)&&validValue(e)&&["internal","external","derived"].includes(e.origin)&&Array.isArray(e.sources)&&e.sources.every(s=>s.edition==="LBLA-interlineal"?c.o.m.files[s.file]?.sha256===s.sourceSha256:hex(s.sha256)),"Complemento o testigo inválido.");
  if(isDerived){ensure(["surfaceTranslit","lemmaTranslit"].includes(e.kind)&&e.system===SYSTEM&&romanize(e.sourceForm,e.language)===e.value&&e.sources.length===1&&e.sources[0].file===e.file&&e.sources[0].markerNode===e.markerNode,"Romanización inválida.");derived++}else ensure(e.coordinates.length===1&&e.sources.length>=2,"Cotejo insuficiente.");
  seen.add(k);recovered[e.kind]++;const p=e.file+":"+e.paragraph,a=byParagraph.get(p)||[];a.push(e);byParagraph.set(p,a);
 }
 ensure(KINDS.every(k=>recovered[k]<=BASE[k])&&same(recovered,cert.stats.recoveredBySlot)&&same(cert.stats.remainingBySlot,Object.fromEntries(KINDS.map(k=>[k,BASE[k]-recovered[k]])))&&cert.stats.derivedTransliterations===derived&&cert.stats.pendingFields===27779-cert.entries.length&&cert.stats.pendingFieldsExcludingDerived===cert.stats.pendingFields+derived&&cert.stats.documentaryResolvedMarkers>=0&&cert.stats.documentaryResolvedMarkers<=cert.stats.resolvedMarkers&&cert.stats.primaryCoveragePercentExcludingDerived===100*(677840-24105+cert.stats.documentaryResolvedMarkers)/677840&&cert.stats.pendingMarkers===24105-cert.stats.resolvedMarkers&&cert.stats.resolvedMarkers>=0&&cert.stats.resolvedMarkers<=cert.entries.length&&cert.stats.primaryCoveragePercent===100*(677840-cert.stats.pendingMarkers)/677840,"Saldo incoherente.");
 return {cert,byParagraph};
}
async function readActive(key,c,T,P,latest,parent){const binding=c.o.m.id+ACTIVE,record=await T.read(binding);if(!record)return null;const cert=await T.unseal(key,binding,record);ensure(await sha(P,cert)===record.digest,"Huella local distinta.");return verify(P,c,latest,parent,cert)}
const api={SCHEMA,ACTIVE,PARENT_SHA,BASE,KINDS,SYSTEM,descriptor,anchors,observe,decide,romanize,inventory,makeEntry,complement,apply,verify,readActive,sha,loc,markerLoc};
if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA_COR062=api;
})(globalThis);
