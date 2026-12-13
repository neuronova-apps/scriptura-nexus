"use strict";
(function(root){
 const fields=Object.freeze([
  ["form","Forma original"],["lemma","Lema"],["transliteration","Transliteración de la forma"],["glossEs","Glosa en español"],["glossEn","Glosa en inglés"],["strong","Strong tradicional registrado"],["links","Strong tradicional consultable"],["extended","Strong extendido"],["original","Código Strong de la fuente"],["morph","Morfología de la ocurrencia"],["system","Sistema morfológico"],["wordType","Tipo de palabra"],["variants","Variantes estructuradas"],["morphDescription","Descripción morfológica por catálogo"]
 ]);
 const has=x=>Array.isArray(x)?x.some(has):typeof x==="string"?!!x.trim():typeof x==="number"?Number.isFinite(x):x&&typeof x==="object"?Object.values(x).some(has):false;
 const empty=()=>Object.fromEntries(fields.map(([k])=>[k,0]));
 const lexicalKeys=["classicEntry","classicLemma","classicDefinitionEn","stepEntry","stepLemmaUnique","stepLemmaTranslitUnique","stepLexicalClassUnique","stepAmbiguous","spanishEntry","spanishSingleReading","withoutStrong","multipleStrong"];
 const lexicalEmpty=()=>Object.fromEntries(lexicalKeys.map(k=>[k,0]));
 function eligible(t,L,ed){
  const s=L.surface(t);
  if(!s)return false;
  if(/^[\[(]\d{1,3}:\d{1,3}[^\])]*[\])]$/u.test(s))return false;
  return ed.language==="he"?/[\p{Script=Hebrew}]/u.test(s):/[\p{Script=Greek}]/u.test(s)
 }
 function fieldPresence(t,L,describe){
  const d=L.tokenDetails(t);
  return {form:has(d.surface),lemma:has(t.lemma),transliteration:has(d.transliteration),glossEs:has(d.glossEs),glossEn:has(d.glossEn),strong:has(d.strong),links:has(d.links),extended:has(d.extended),original:has(d.original),morph:has(d.morph),system:has(d.system),wordType:has(d.wordType),variants:has(d.variants),morphDescription:!!d.system&&d.morph.length>0&&d.morph.every(c=>describe(d.system,c))};
 }
 function lexical(t,L,R){
  const links=L.codeLinks(t),out=lexicalEmpty();
  if(links.length!==1){out[links.length?"multipleStrong":"withoutStrong"]=1;return out}
  const code=links[0],c=R.classic?.[code],s=R.step?.[code],es=R.spanish?.[code];
  if(c){out.classicEntry=1;out.classicLemma=+!!has(c.lemma);out.classicDefinitionEn=+!!has(c.strongs_def)}
  if(Array.isArray(s)&&s.length){out.stepEntry=1;
   const uniqueField=k=>s.every(v=>has(v[k]))&&new Set(s.map(v=>String(v[k]).normalize("NFC").trim())).size===1;
   out.stepLemmaUnique=+uniqueField("lemma");out.stepLemmaTranslitUnique=+uniqueField("translit");out.stepLexicalClassUnique=+uniqueField("morph");
   out.stepAmbiguous=+(s.length>1&&(!out.stepLemmaUnique||!out.stepLemmaTranslitUnique||!out.stepLexicalClassUnique));
  }
  if(Array.isArray(es)&&es.length){out.spanishEntry=1;out.spanishSingleReading=+(es.length===1)}
  return out
 }
 function increment(dst,src){for(const k of Object.keys(dst))dst[k]+=Number(src[k]||0)}
 const aggregate=()=>({tokens:0,excludedRecords:0,fields:empty()});
 function countTokens(tokens,acc,L,ed,describe){
  for(const t of tokens){if(!eligible(t,L,ed)){acc.excludedRecords++;continue}acc.tokens++;increment(acc.fields,fieldPresence(t,L,describe))}
 }
 function availability(resources,key){return resources.status?.[key]||(resources[key]?"available":"not_available")}
 async function audit(reader,M,L,resources={},guard=()=>{},progress=()=>{}){
  const editions=[],total=M.editions.reduce((n,e)=>n+e.books.length,0);let done=0;
  const cache=new Map(), lexicalCache=new Map();
  const inventoryExpected={TAHOT:[39,929,23261],HEB_OT_PLUS:[39,928,23191],GRK_OT_PLUS:[39,928,22905],TAGNT:[27,260,7958],GRK_NT_WH_PLUS:[27,260,7957]};
  function describe(system,code){const key=system+"\u0000"+code;if(!cache.has(key))cache.set(key,L.morphology(resources.morphology,system,code).length===1);return cache.get(key)}
  for(const ed of M.editions){
   guard();const result={id:ed.id,expectedBooks:ed.books.length,books:0,chapters:0,coordinates:0,omissions:0,missingText:0,source:aggregate(),projected:aggregate(),inlineTokens:0,separateTokens:0,unresolvedVerses:0,annotationConflicts:0,visibleAnnotationVerses:0,lexicalCandidates:lexicalEmpty(),missingFieldCandidates:{lemma:0,lexicalTransliteration:0,lexicalClassification:0,lexicalDefinitionEs:0,lexicalDefinitionEn:0},bookResults:[],errors:[]};
   if(resources.enrichment)result.enrichment={records:0,withLexicalData:0,classic:0,step:0,spanish:0,lemma:0,transliteration:0,classification:0,definitionEs:0,definitionEn:0,ambiguousStep:0,ambiguousSpanish:0,morphDescriptions:0};
   let books=[];try{books=M.books(reader,ed)}catch{result.errors.push({stage:"inventory",code:"INVENTARIO_NO_CONFORME"})}
   for(const book of books){
    guard();
    try{
     const b=await M.load(reader,ed.id,book);guard();
     const br={book,chapters:b.chapters.size,coordinates:b.count,source:aggregate(),projected:aggregate(),omissions:0,unresolvedVerses:0};
     for(const rows of b.chapters.values())for(const row of rows){
      guard();
      if(row.omitted){result.omissions++;br.omissions++;continue}
      if(!row.text.trim()){result.missingText++;continue}
      const profile={...ed,book,chapter:row.chapter,verse:row.verse};
      countTokens(row.tokens,br.source,L,ed,describe);
      const p=L.project(row.text,row.tokens,profile);
      countTokens(p.tokens,br.projected,L,ed,describe);
      if(!p.aligned&&p.tokens.length){result.unresolvedVerses++;br.unresolvedVerses++}
      result.annotationConflicts+=p.conflicts||0;
      if(L.readingIssues(row.text,row.tokens,profile,p).includes("ANOTACION_VISIBLE"))result.visibleAnnotationVerses++;
      for(const t of p.tokens){
       if(!eligible(t,L,ed))continue;
       if(p.aligned)result.inlineTokens++;else result.separateTokens++;
       const x=lexical(t,L,resources),d=fieldPresence(t,L,describe);increment(result.lexicalCandidates,x);
       // Candidatos léxicos, no traducciones contextuales ni morfología del token.
       if(!d.lemma&&(x.stepLemmaUnique||x.classicLemma))result.missingFieldCandidates.lemma++;
       if(!d.transliteration&&x.stepLemmaTranslitUnique)result.missingFieldCandidates.lexicalTransliteration++;
       if(x.stepLexicalClassUnique)result.missingFieldCandidates.lexicalClassification++;
       if(!d.glossEs&&x.spanishSingleReading)result.missingFieldCandidates.lexicalDefinitionEs++;
       if(!d.glossEn&&x.classicDefinitionEn)result.missingFieldCandidates.lexicalDefinitionEn++;
       if(resources.enrichment){const d=L.tokenDetails(t),k=JSON.stringify([ed.language,d.links,d.extended]);let e=lexicalCache.get(k);if(!e){e=resources.enrichment.resolve(t,L,resources,ed).stats;lexicalCache.set(k,e)}const r=result.enrichment;r.records++;r.withLexicalData+=+(!!(e.classic||e.step||e.spanish));for(const key of ["classic","step","spanish","lemma","transliteration","classification","definitionEs","definitionEn","ambiguousStep","ambiguousSpanish"])r[key]+=e[key];const mk=JSON.stringify([ed.id,d.system,d.morph]);let described=cache.get(mk);if(described===undefined){described=resources.enrichment.descriptions(d,ed,resources,L,resources.decoder).length===d.morph.length&&d.morph.length>0;cache.set(mk,described)}r.morphDescriptions+=+described}
      }
     }
     result.books++;result.chapters+=br.chapters;result.coordinates+=br.coordinates;result.bookResults.push(br);
     for(const key of ["source","projected"]){result[key].tokens+=br[key].tokens;result[key].excludedRecords+=br[key].excludedRecords;increment(result[key].fields,br[key].fields)}
    }catch{guard();result.errors.push({book,code:"LECTURA_NO_CONFORME"})}
    progress(++done,total,ed.id,book);
   }
   const expected=inventoryExpected[ed.id];result.inventoryMatches=!!expected&&result.books===expected[0]&&result.chapters===expected[1]&&result.coordinates===expected[2]&&result.omissions===(ed.id==="GRK_NT_WH_PLUS"?16:0);
   result.complete=result.errors.length===0&&result.books===result.expectedBooks&&result.missingText===0;
   editions.push(result)
  }
  guard();
  return {schema:resources.enrichment?"SN-TO-OPT-02-LOCAL-1":"SN-TO-OPT-01-LOCAL-1",generatedAt:new Date().toISOString(),scope:resources.enrichment?"Cobertura de consulta léxica y descripciones de referencia; disponibilidad por registro proyectado, no asignación contextual ni certificación filológica. Recursos privados y corpus no se modifican.":"Cobertura de registros lingüísticos originales y proyectados; no certifica equivalencia contextual, traducción, ni exactitud filológica. Recursos léxicos candidatos, no incorporados. Interlineal y cotejo entre ediciones reservados para OPT-03.",complete:editions.every(e=>e.complete),inventoryMatches:editions.length===5&&editions.every(e=>e.inventoryMatches),fields:fields.map(([id,label])=>({id,label})),resources:Object.fromEntries(["morphology","classic","step","spanish",...(resources.enrichment?["stepMorph"]:[])].map(k=>[k,availability(resources,k)])),editions,totals:Object.fromEntries(["books","chapters","coordinates","omissions","missingText","inlineTokens","separateTokens","unresolvedVerses","annotationConflicts","visibleAnnotationVerses"].map(k=>[k,editions.reduce((n,e)=>n+e[k],0)]))};
 }
 // Fuentes públicas ya incluidas en la aplicación. Se cargan archivos completos
 // de rutas fijas; jamás se envían formas, coordenadas, consultas ni códigos.
 async function publicResources(fetcher,guard){
  const r={status:{}};
  async function json(path){guard();const response=await fetcher("strong/datos/"+path,{credentials:"omit",mode:"same-origin",redirect:"error",referrerPolicy:"no-referrer"});if(!response.ok)throw Error("Recurso no disponible");const value=await response.json();guard();return value}
  try{const manifest=await json("manifest.json"),entries={};const files=manifest.files;
   if(!Array.isArray(files)||files.length!==13)throw Error("Inventario");
   for(const f of files){if(!/^[hg]-[1-8]\.json$/.test(f.file))throw Error("Ruta");const p=await json(f.file);if(Object.keys(p).length!==f.count)throw Error("Recuento");Object.assign(entries,p)}
   if(Object.keys(entries).length!==14197)throw Error("Inventario");r.classic=entries;r.status.classic="available"
  }catch{guard();r.status.classic="not_available"}
  try{const entries={};for(const name of ["step-gramatica-griega.json",...Array.from({length:5},(_,i)=>"step-gramatica-hebrea-"+(i+1)+".json")]){const p=await json(name);if(p.sourceCommit!=="02843f07cbb5009e00999a7c0efead6430dbb6e7"||!p.entries)throw Error("Revisión");Object.assign(entries,p.entries)}
   if(Object.keys(entries).length!==14197)throw Error("Inventario");r.step=entries;r.status.step="available"
  }catch{guard();r.status.step="not_available"}
  try{const p=await json("step-morfologia-es.json");if(p.revision!=="02843f07cbb5009e00999a7c0efead6430dbb6e7"||Object.keys(p.entries?.H||{}).length!==921||Object.keys(p.entries?.G||{}).length!==1644)throw Error("Inventario morfológico");r.stepMorph=p.entries;r.status.stepMorph="available"}catch{guard();r.status.stepMorph="not_available"}
  return r
 }
 // Lectura de la bóveda Strong española existente, sin crear base ni cambiarla.
 async function spanishResource(key,validate,guard){
  guard();const db=await new Promise((resolve,reject)=>{const req=indexedDB.open("sn-bda-strong-es-private-v1",1);req.onupgradeneeded=()=>req.transaction.abort();req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(Error("No disponible"));req.onblocked=()=>reject(Error("No disponible"))});
  try{
   const stored=await new Promise((resolve,reject)=>{const tx=db.transaction("data","readonly"),req=tx.objectStore("data").get("edition");req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(Error("No disponible"))});
   guard();if(!stored)throw Error("No disponible");
   const bytes=new Uint8Array(stored),MAX=16*1024*1024;if(bytes.byteLength<28||bytes.byteLength>MAX+28)throw Error("Tamaño");
   const raw=await crypto.subtle.decrypt({name:"AES-GCM",iv:bytes.slice(0,12),additionalData:new TextEncoder().encode("SN-BDA-STRONG-ES-1|Editorial Caribe 2002")},key,bytes.slice(12));guard();
   return validate(JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw))).entries
  }finally{db.close()}
 }
 const api={fields,audit,fieldPresence,lexical,publicResources,spanishResource};
 if(typeof module==="object"&&module.exports)module.exports=api;else root.SNTOOPT01=api
})(globalThis);
