"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const F=require("../biblioteca-documental/textos-originales/ficha.js"),E=require("../biblioteca-documental/textos-originales/enriquecimiento.js"),L=require("../biblioteca-documental/textos-originales/linguistica.js"),M=require("../biblioteca-documental/textos-originales/lector.js");
const R={classic:{G3056:{lemma:"λόγος",translit:"logos",strongs_def:"word"}},step:{G3056:[{lemma:"λόγος",translit:"logos",variant:"G3056G",morph:"G:N-M"}]},spanish:{G3056:[{lemma:"λόγος",text:"palabra"}]},morphology:{Robinson_WH:{"N-NSM":{description_es:"Sustantivo nominativo singular masculino"}}}};
test("una ficha conserva original, deduplica lema con procedencia y distingue la glosa de la definición",()=>{
 const t={surface_form:"λόγος",strong_trad:"G3056",gloss_es:"mensaje",transliteration:"logos",morph:"N-NSM",morph_system:"Robinson_WH"};
 const f=F.build(t,M.edition("GRK_NT_WH_PLUS"),L,E,R);
 assert.equal(f.word.find(r=>r.label==="Glosa contextual en español").items[0].value,"mensaje");
 const lemma=f.lexical[0].rows.find(r=>r.label==="Lema de referencia");assert.equal(lemma.items.length,1);assert.equal(lemma.items[0].sources.length,3);
 assert.equal(f.lexical[0].rows.find(r=>r.label==="Definición léxica en español").items[0].value,"palabra");
 assert.equal(f.grammar.length,1);assert.equal(f.grammar[0].rows[0].items[0].value,"Sustantivo nominativo singular masculino");assert.deepEqual(f.links,["G3056"]);assert.equal(t.gloss_es,"mensaje")
});
test("sin glosa contextual no se sustituye por definición; el mismo modelo sirve para las cinco ediciones",()=>{
 for(const ed of M.editions){const t={surface_form:ed.language==="he"?"ארץ":"λόγος",strong_trad:ed.language==="he"?"H776":"G3056"};const f=F.build(t,ed,L,E,R);assert.equal(f.word.find(r=>r.label==="Glosa contextual en español").items[0].value,"No registrada");assert.equal(f.grammar.length,0);assert.equal(f.parallelNote,"");assert.equal(t.gloss_es,undefined)}
});
test("complementos paralelos explícitos no sobreescriben datos; morfología conserva edición donante",()=>{
 const ed=M.edition("HEB_OT_PLUS"),donor=M.edition("TAHOT"),t={surface_form:"ארץ",strong_trad:"H776",gloss_es:"tierra"};
 const match={status:"verified",donor:"TAHOT",method:"normalized",fields:{glossEs:"otro",transliteration:"ʾereṣ",morph:["HNcmsa"],system:"ETCBC_OSHB"}};
 const f=F.build(t,ed,L,E,{morphology:{ETCBC_OSHB:{HNcmsa:{description_es:"Sustantivo"}}}},match,donor);
 assert.equal(f.word.find(r=>r.label==="Glosa contextual en español").items[0].value,"tierra");
 assert.match(f.word.find(r=>r.label.includes("Transliteración")).items[0].sources[0],/TAHOT/);
 assert.match(f.grammarSource,/TAHOT/);assert.match(f.parallelNote,/normalizada/);assert.equal(f.grammar[0].rows[0].items[0].value,"Sustantivo");
 assert.equal(F.build(t,ed,L,E,{}, {...match,status:"variant_reserved"},donor).grammar.length,0);
 assert.equal(F.build(t,ed,L,E,{}, match,M.edition("TAGNT")).grammar.length,0);
 assert.equal(t.morph,undefined)
});
test("variantes, códigos de origen, alternativas léxicas y fallos de recursos no desaparecen",()=>{
 const t={surface_form:"λόγος",strong_trad:"G3056",strong_original:"03056",dStrong:"G3056G",word_type:"NKO",morph:"UNKNOWN",morph_system:"Robinson_WH",variants:[{edition:"NA28",reading:"λόγον"}]};
 const f=F.build(t,M.edition("TAGNT"),L,E,{...R,step:{G3056:[{lemma:"λόγος",variant:"G3056G"},{lemma:"λέξις",variant:"G3056H"}]},spanish:{G3056:[{lemma:"λόγος",text:"palabra"},{lemma:"λόγος",text:"discurso"}]},status:{classic:"available",step:"not_available"}});
 assert.equal(f.lexical[0].alternatives,true);assert.equal(f.lexical[0].rows.find(r=>r.label==="Definición léxica en español").items.length,2);
 assert.ok(f.technical.some(r=>r.label==="Strong extendido"));assert.ok(f.technical.some(r=>r.label==="Tipo de palabra (código registrado)"));assert.ok(f.variants.rows.length);assert.match(f.resourceNotice,/no está disponible/);assert.equal(f.grammar[0].rows[0].items[0].value,"UNKNOWN")
});
test("ficha única con correspondencia automática y detalles contraídos, sin cambiar lector ni auditorías",()=>{
 const h=fs.readFileSync("biblioteca-documental/index.html","utf8"),a=fs.readFileSync("biblioteca-documental/textos-originales/lector-app.js","utf8");
 assert.match(h,/ficha\.js\?v=4/);assert.match(a,/await parallelWord\(e,row,ed,book,ch,index,sourceData\)/);assert.match(a,/current=C.rowsAt\(sourceData,ch,row.verse\)/);assert.doesNotMatch(a,/Consultar correspondencia en|_snLoad/);assert.match(a,/if\(wordPanel!==panel\)return/);
 assert.match(a,/Fuentes y datos técnicos/);assert.match(a,/SN_TO_OPT_02_ENRIQUECIMIENTO\.json/);assert.match(a,/SN_TO_OPT_03_CORRESPONDENCIA_2\.json/);assert.doesNotThrow(()=>new vm.Script(a))
});

test("las lecturas con varios lemas y definiciones conservan identificador de asociación",()=>{
 const r={spanish:{G3056:[{lemma:"λόγος",text:"palabra"},{lemma:"λέξις",text:"discurso"}]}};
 const f=F.build({surface_form:"λόγος",strong_trad:"G3056"},M.edition("TAGNT"),L,E,r);
 const rows=f.lexical[0].rows,lemmas=rows.find(x=>x.label==="Lema de referencia"),defs=rows.find(x=>x.label==="Definición léxica en español");
 assert.equal(lemmas.items.length,2);assert.equal(defs.items.length,2);assert.equal(lemmas.items[1].sources[0],defs.items[1].sources[0]);assert.notEqual(lemmas.items[0].sources[0],lemmas.items[1].sources[0])
});
