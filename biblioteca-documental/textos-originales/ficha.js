"use strict";
(function(root){
 const G=typeof module==="object"&&module.exports?require("./glosas.js"):root.SNTOCOR02;
 const str=x=>typeof x==="string"?x.trim():"";
 const val=x=>Array.isArray(x)?x.filter(Boolean).join(" · "):str(x);
 const canonical=s=>str(s).normalize("NFC").replace(/\s+/gu," ");
 const methods={exact:"secuencia exacta",normalized:"secuencia normalizada",local_context:"contexto local de tres palabras",documented_occurrence:"ocurrencia cotejada documentalmente (COR-04)"};
 const expectedDonors={HEB_OT_PLUS:"TAHOT",GRK_NT_WH_PLUS:"TAGNT"};
 function row(label,items){return {label,items}}
 function item(value,source){return {value,sources:[source]}}
 function add(rows,label,value,source){
  value=val(value);if(!value)return;
  let r=rows.find(x=>x.label===label);if(!r){r=row(label,[]);rows.push(r)}
  let i=r.items.find(x=>canonical(x.value)===canonical(value));
  if(!i){r.items.push(item(value,source));return}
  if(!i.sources.includes(source))i.sources.push(source)
 }
 function build(token,ed,L,E,R={},match=null,donor=null){
  const d=L.tokenDetails(token),own=ed.label,parallel=match?.status==="verified"&&donor&&donor.id===expectedDonors[ed.id]&&donor.id===match.donor&&donor.language===ed.language&&Object.hasOwn(methods,match.method)?match.fields||{}:{};
  const parallelLabel=donor&&Object.keys(parallel).length?donor.label+" · edición paralela":"";
  const word=[],technical=[],grammar=[],lexical=[];
  const sourceField=(label,key,value)=>{if(val(value))add(word,label,value,own);else if(parallelLabel&&val(parallel[key]))add(word,label+" (edición paralela)",parallel[key],parallelLabel)};
  if(str(token.lemma))add(word,"Lema registrado",token.lemma,own);
  sourceField("Transliteración de la palabra","transliteration",d.transliteration);
  sourceField("Glosa contextual en español","glossEs",d.glossEs);
  sourceField("Glosa contextual en inglés","glossEn",d.glossEn);
  if(!d.glossEs&&!val(parallel.glossEs)){
   const hint=G?.resolve(d,ed,match,donor);
   if(hint?.spanish)add(word,"Glosa orientativa en español",hint.spanish,hint.source);
   else if(hint?.note)add(word,"Explicación gramatical",hint.note,hint.source);
   else word.push(row("Glosa contextual en español",[{value:"No registrada",sources:[]}]))
  }
  // A lexical definition never fills the contextual gloss or the surface transliteration.
  const lexicalData=E.resolve(token,L,R,ed);
  for(const entry of lexicalData.sections){
   const rows=[],extra=[];
   for(const [i,v] of entry.spanish.entries()){const source="Strong español"+(entry.spanish.length>1?" · lectura "+(i+1):"");add(rows,"Lema de referencia",v.lemma,source);add(rows,"Definición léxica en español",v.definition,source)}
   for(const [i,v] of entry.step.entries()){
    const source="STEP"+(v.variant?" · "+v.variant:"")+(entry.step.length>1&&(!v.variant||entry.step.filter(x=>x.variant===v.variant).length>1)?" · lectura "+(i+1):"");
    add(rows,"Lema de referencia",v.lemma,source);add(rows,"Transliteración del lema",v.transliteration,source);add(extra,"Clasificación léxica (código)",v.classification,source)
   }
   if(entry.classic){add(rows,"Lema de referencia",entry.classic.lemma,"Strong clásico");add(rows,"Transliteración del lema",entry.classic.transliteration,"Strong clásico");add(extra,"Definición léxica en inglés",entry.classic.definition,"Strong clásico")}
   // Keep alternatives associated with their source variant; never choose one
   // because its spelling happens to resemble the selected occurrence.
   if(rows.length||extra.length)lexical.push({code:entry.code,rows,extra,alternatives:["alternatives","multiple_explicit","variant_not_resolved"].includes(entry.variantStatus)||entry.spanish.length>1});
  }
  const ownMorph=d.morph.length>0;
  const useParallelMorph=!ownMorph&&parallelLabel&&Array.isArray(parallel.morph)&&parallel.morph.length&&str(parallel.system);
  const morphData=useParallelMorph?{...d,morph:parallel.morph,system:parallel.system}:d;
  const grammarSource=useParallelMorph?parallelLabel:own;
  const morphEdition=useParallelMorph?donor:ed;
  if(morphData.morph.length){
   const descriptions=E.descriptions(morphData,morphEdition,R,L,R.decoder);
   for(const code of morphData.morph){
    const desc=descriptions.find(v=>v.code===code);
    const rows=[];
    if(desc){for(const [label,value] of desc.fields)add(rows,label,value,grammarSource+" · "+desc.source)}
    else add(rows,"Código registrado (sin descripción)",code,grammarSource);
    grammar.push({code,rows})
   }
   add(technical,"Código morfológico",morphData.morph,grammarSource);
   add(technical,"Sistema morfológico",morphData.system,grammarSource)
  }
  if(d.original.length&&canonical(val(d.original))!==canonical(val(d.strong)))add(technical,"Código Strong de la fuente",d.original,own);
  if(d.strong.length&&canonical(val(d.strong))!==canonical(val(d.links)))add(technical,"Strong registrado",d.strong,own);
  if(d.extended.length)add(technical,"Strong extendido",d.extended,own);else if(parallelLabel)add(technical,"Strong extendido de la edición paralela",parallel.extended,parallelLabel);
  if(d.wordType)add(technical,"Tipo de palabra (código registrado)",d.wordType,own);else if(parallelLabel)add(technical,"Tipo de palabra (código de la edición paralela)",parallel.wordType,parallelLabel);
  if(d.analyses.length>1)add(technical,"Análisis alternativos registrados",d.analyses.map(x=>[x.sourceCode,x.code,x.morph].filter(Boolean).join(" · ")).join(" / "),own);
  const variants=L.variantRows(d.variants);
  return {word,links:d.links,lexical,grammar,grammarSource:useParallelMorph?parallelLabel:"",technical,variants,parallelNote:parallelLabel?"Complementos de "+donor.label+" por "+methods[match.method]+" y Strong coincidente. Son datos de la edición paralela, no una identificación filológica definitiva.":"",resourceNotice:Object.values(R.status||{}).some(s=>s!=="available")?"Algún recurso complementario no está disponible en esta sesión.":""}
 }
 const api={build};
 if(typeof module==="object"&&module.exports)module.exports=api;else root.SNTOOPT04=api;
})(globalThis);
