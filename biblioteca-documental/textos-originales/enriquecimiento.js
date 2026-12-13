"use strict";
(function(root){
 const text=v=>typeof v==="string"?v.trim():"";
 const revision="02843f07cbb5009e00999a7c0efead6430dbb6e7";
 const normalizeExtended=s=>{const m=/^([HG])0*(\d{1,4})([A-Za-z]*)$/i.exec(text(s));return m?m[1].toUpperCase()+Number(m[2])+m[3].toUpperCase():""};
 function resolve(token,L,resources,ed){
  const d=L.tokenDetails(token),prefix=ed.language==="he"?"H":"G";
  const sections=[],stats={codes:0,classic:0,step:0,spanish:0,lemma:0,transliteration:0,classification:0,definitionEs:0,definitionEn:0,ambiguousStep:0,ambiguousSpanish:0};
  const codes=d.links.filter(c=>c[0]===prefix);stats.codes=codes.length;
  for(const code of codes){
   const classic=resources.classic?.[code],entries=resources.step?.[code],spanish=resources.spanish?.[code];
   const section={code,classic:null,step:[],spanish:[],variantStatus:"not_available"};
   if(classic){section.classic={lemma:text(classic.lemma),transliteration:text(classic.xlit)||text(classic.translit),definition:text(classic.strongs_def)};stats.classic=1;stats.lemma|=+!!section.classic.lemma;stats.transliteration|=+!!section.classic.transliteration;stats.definitionEn|=+!!section.classic.definition}
   if(Array.isArray(entries)&&entries.length){
    // Extended Strong must be an explicitly recorded variant; no derivation of
    // traditional codes and no selection by similar surface or lemma.
    const extended=d.extended.flatMap(s=>s.split(/[\s,;|/]+/)).map(normalizeExtended).filter(k=>k&&k.replace(/[A-Z]+$/,"")===code);
    const matched=extended.length?entries.filter(v=>extended.includes(normalizeExtended(v.variant))):[];
    const allMatched=extended.length>0&&extended.every(k=>matched.some(v=>normalizeExtended(v.variant)===k));
    const selected=allMatched?matched:entries;
    section.variantStatus=allMatched&&matched.length===1?"explicit_variant":allMatched&&matched.length>1?"multiple_explicit":extended.length?"variant_not_resolved":entries.length===1?"single_entry":"alternatives";
    section.step=selected.map(v=>({variant:text(v.variant),lemma:text(v.lemma),transliteration:text(v.translit),classification:text(v.morph)}));
    stats.step=1;stats.ambiguousStep|=+(section.variantStatus==="alternatives"||section.variantStatus==="multiple_explicit"||section.variantStatus==="variant_not_resolved");
    stats.lemma|=+section.step.some(v=>v.lemma);stats.transliteration|=+section.step.some(v=>v.transliteration);stats.classification|=+section.step.some(v=>v.classification)
   }
   if(Array.isArray(spanish)&&spanish.length){
    section.spanish=spanish.map(v=>({lemma:text(v.lemma),definition:text(v.text)})).filter(v=>v.definition);
    if(section.spanish.length){stats.spanish=1;stats.definitionEs=1;stats.ambiguousSpanish|=+(section.spanish.length>1)}
   }
   sections.push(section)
  }
  return {sections,stats}
 }
 function descriptions(d,ed,R,L,decoder){
  const result=[];
  if(!d.system||!d.morph.length)return result;
  // The imported STEP corpora use the pinned STEP morphology reference;
  // the two Greek DOCX profiles are Robinson or Robinson-like. Exact
  // catalogue lookups are labelled as reference readings, never converted
  // into a new morphological code or asserted to be an edition-wide crosswalk.
  const step=ed.id==="TAHOT"||ed.id==="TAGNT",greek=ed.language==="gr"&&["Robinson_WH","Greek_OT_Robinson_like"].includes(d.system);
  const prefix=ed.language==="he"?"H":"G";
  for(const code of d.morph){
   const original=L.morphology(R.morphology,d.system,code);
   if(original.length===1){result.push({code,source:"Catálogo de la colección",fields:[["Descripción",original[0]]]});continue}
   if(!R.stepMorph||!decoder||(!step&&!greek))continue;
   const groups=step?decoder.decode(code,prefix,R.stepMorph):[{code,fields:R.stepMorph.G?.[code]}];
   if(groups.length&&groups.every(g=>Array.isArray(g.fields)&&g.fields.length&&g.fields.every(f=>Array.isArray(f)&&f.length===2&&f.every(v=>typeof v==="string"&&v.trim())))){
    result.push({code,source:step?"STEP · catálogo TEHMC/TEGMC":"STEP · referencia de código Robinson (no equivalencia de sistemas)",fields:groups.flatMap(g=>g.fields.map(f=>[groups.length>1?g.code+" · "+f[0]:f[0],f[1]]))})
   }
  }
  return result
 }
 const api={revision,resolve,descriptions};
 if(typeof module==="object"&&module.exports)module.exports=api;else root.SNTOOPT02=api;
})(globalThis);
