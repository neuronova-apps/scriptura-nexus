"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),crypto=require("node:crypto");
const G=require("../biblioteca-documental/textos-originales/glosas.js"),P=require("../biblioteca-documental/textos-originales/glosas-cor02-3.js"),F=require("../biblioteca-documental/textos-originales/ficha.js"),L=require("../biblioteca-documental/textos-originales/linguistica.js"),E=require("../biblioteca-documental/textos-originales/enriquecimiento.js"),M=require("../biblioteca-documental/textos-originales/lector.js");
test("catálogo exacto verificado, sin colisiones ni mezcla de notas",()=>{
 const bytes=fs.readFileSync("biblioteca-documental/textos-originales/glosas-cor02-3.js");
 assert.equal(crypto.createHash("sha256").update(bytes).digest("hex"),"b00ea05fcbf986b0f0cdb3974255a69631132e23353a746364d32d12e4f5bec1");
 assert.equal(G.catalogReady,true);assert.equal(G.count,5623);assert.equal(G.initialCount,540);assert.equal(G.expandedCount,5083);assert.equal(G.grammaticalCount,10);
 assert.equal(P.translations.filter(x=>x[2]==="regla").length,3998);
 assert.ok(!P.translations.some(x=>x[0]==="and/ burned"));assert.equal(G.translate("let it be"),"sea / haya");
});
test("TAHOT: traducción orientativa, nota separada, fuente inglesa intacta",()=>{
 const ed=M.edition("TAHOT"),t={surface_form:"יהוה",gloss_en:"Yahweh",strong_trad:"H3068"},d=L.tokenDetails(t);
 assert.equal(G.resolve(d,ed).spanish,"Yahvé");
 const note={surface_form:"את",gloss_en:"<obj.>",strong_trad:"H853"};
 const f=F.build(note,ed,L,E,{});assert.ok(f.word.some(r=>r.label==="Explicación gramatical"));assert.ok(!f.word.some(r=>r.label==="Glosa orientativa en español"));assert.ok(f.word.some(r=>r.label==="Glosa contextual en inglés"));
 assert.equal(G.resolve({...d,glossEs:"original"},ed).status,"original");assert.equal(G.resolve({...d,variants:[{reading:"x"}]},ed).status,"reserved");
});
test("Hebrew OT+ requiere correspondencia válida; griego no recibe expansión hebrea",()=>{
 const ed=M.edition("HEB_OT_PLUS"),donor=M.edition("TAHOT"),d=L.tokenDetails({surface_form:"יהוה",strong_trad:"H3068"}),match={status:"verified",donor:"TAHOT",method:"normalized",fields:{glossEn:"Yahweh"}};
 assert.equal(G.resolve(d,ed,match,donor).status,"oriented_parallel");assert.equal(G.resolve(d,ed,{...match,status:"variant_reserved"},donor).status,"no_english");
 assert.equal(G.resolve({...d,glossEn:"Yahweh"},M.edition("GRK_OT_PLUS")).status,"unmapped");
 assert.equal(G.resolve({...d,glossEn:"and/ burned"},donor).status,"unmapped");
 const n=G.resolve(d,ed,{...match,fields:{glossEn:"<obj.>"}},donor);assert.equal(n.status,"grammatical_parallel");assert.ok(n.note);assert.equal(n.spanish,undefined);
});
test("las 5083 claves se resuelven sin ambigüedad de catálogo, notas no léxicas",()=>{
 const ed=M.edition("TAHOT"),d={glossEs:"",analyses:[],variants:[]};
 for(const [english,spanish] of P.translations){const x=G.resolve({...d,glossEn:english},ed);assert.equal(x.status,"oriented_original",english);assert.equal(x.spanish,spanish,english)}
 for(const [english,note] of P.notes){const x=G.resolve({...d,glossEn:english},ed);assert.equal(x.status,"grammatical_original",english);assert.equal(x.note,note,english)}
});
