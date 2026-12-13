"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs");
const G=require("../biblioteca-documental/textos-originales/glosas.js"),L=require("../biblioteca-documental/textos-originales/linguistica.js"),E=require("../biblioteca-documental/textos-originales/enriquecimiento.js"),F=require("../biblioteca-documental/textos-originales/ficha.js"),M=require("../biblioteca-documental/textos-originales/lector.js"),C=require("../biblioteca-documental/textos-originales/correspondencia.js");
test("repertorio de traducciones de glosas inglesas completas; no aproximaciones",()=>{
 assert.ok(G.count>400);assert.equal(G.translate("let it be"),"sea / haya");assert.equal(G.translate("[the] animal[s] of"),"[el] animal de / [los] animales de");
 assert.equal(G.translate("let it be something else"),"");assert.equal(G.translate("Lord"),"Señor");assert.equal(G.translate("LORD"),"SEÑOR");assert.equal(G.translate("unknown gloss"),"");assert.equal(G.translate("let us"),"")
});
test("ficha ofrece glosa orientativa en español con procedencia, sin sustituir fuente ni léxico",()=>{
 const ed=M.edition("TAHOT"),t={surface_form:"יְהִי",strong_trad:"H1961",gloss_en:"let it be"},before=JSON.stringify(t);
 const f=F.build(t,ed,L,E,{spanish:{H1961:[{lemma:"הָיָה",text:"existir"}]}});
 const g=f.word.find(x=>x.label==="Glosa orientativa en español");
 assert.equal(g.items[0].value,"sea / haya");assert.match(g.items[0].sources[0],/TAHOT.*traducción orientativa/);assert.ok(f.word.some(x=>x.label==="Glosa contextual en inglés"&&x.items[0].value==="let it be"));
 assert.ok(!f.word.some(x=>x.label==="Glosa contextual en español"));assert.equal(f.lexical[0].rows.find(x=>x.label==="Definición léxica en español").items[0].value,"existir");assert.equal(JSON.stringify(t),before)
});
test("glosa española propia y paralela prevalecen; no se traducen variantes reservadas",()=>{
 const ed=M.edition("HEB_OT_PLUS"),donor=M.edition("TAHOT"),match={status:"verified",donor:"TAHOT",method:"normalized",fields:{glossEn:"[the] animal[s] of"}};
 const t={surface_form:"חית",strong_trad:"H2416"},d=L.tokenDetails(t);
 assert.equal(G.resolve(d,ed,match,donor).status,"oriented_parallel");
 assert.equal(G.resolve({...d,glossEs:"animal"},ed,match,donor).status,"original");
 assert.equal(G.resolve(d,ed,{...match,fields:{...match.fields,glossEs:"animales de"}},donor).status,"parallel");
 assert.equal(G.resolve(d,ed,{...match,status:"variant_reserved"},donor).status,"no_english");
 assert.equal(G.resolve({...d,glossEn:"word",variants:[{reading:"x"}]},ed,match,donor).status,"reserved");
 assert.equal(G.resolve({...d,glossEn:"word",analyses:[{},{}]},ed,match,donor).status,"reserved");
 assert.equal(G.resolve(d,M.edition("GRK_OT_PLUS"),match,donor).status,"no_english")
});
test("sin glosa inglesa no se infiere traducción de Strong, tampoco en Septuaginta",()=>{
 const t={surface_form:"λόγος",strong_trad:"G3056"},f=F.build(t,M.edition("GRK_OT_PLUS"),L,E,{spanish:{G3056:[{lemma:"λόγος",text:"palabra"}]}});
 assert.equal(f.word.find(x=>x.label==="Glosa contextual en español").items[0].value,"No registrada");assert.ok(!f.word.some(x=>x.label==="Glosa orientativa en español"))
});
test("auditoría agregada distingue fuente, repertorio y reservas; no exporta texto",async()=>{
 const ed=M.edition("TAHOT"),tokens=[{surface_form:"ארץ",gloss_en:"land"},{surface_form:"מים",gloss_en:"unknown gloss"},{surface_form:"אור",gloss_es:"luz"},{surface_form:"יום"}];
 const model={...M,editions:[{...ed,books:["GEN"]}],load:async()=>({chapters:new Map([["1",[{chapter:"1",verse:"1",text:"ארץ מים אור יום",tokens}] ]])})};
 const r=await G.audit({},model,L,C),x=r.editions[0];assert.equal(r.complete,false);assert.equal(x.records,4);assert.equal(x.counts.original,1);assert.equal(x.counts.oriented_original,1);assert.equal(x.counts.unmapped,1);assert.equal(x.counts.no_english,1);assert.doesNotMatch(JSON.stringify(r),/ארץ|unknown gloss|luz/)
});
test("intervención limitada a glosas y ficha; exportación separada y carga local",()=>{
 const h=fs.readFileSync("biblioteca-documental/index.html","utf8"),a=fs.readFileSync("biblioteca-documental/textos-originales/lector-app.js","utf8");
 assert.match(h,/glosas\.js\?v=1/);assert.match(h,/id="toCor02Panel"/);assert.match(a,/SN_TO_COR_02_GLOSAS_ES\.json/);assert.match(a,/SN_TO_COR_01_TAGNT\.json/);assert.doesNotMatch(fs.readFileSync("biblioteca-documental/textos-originales/glosas.js","utf8"),/fetch\(|localStorage|sessionStorage|innerHTML/)
});
