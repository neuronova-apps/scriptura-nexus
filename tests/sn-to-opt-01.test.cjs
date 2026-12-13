"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs");
const A=require("../biblioteca-documental/textos-originales/cobertura.js"),L=require("../biblioteca-documental/textos-originales/linguistica.js"),M=require("../biblioteca-documental/textos-originales/lector.js");
test("campos originales y proyección no inventan glosas, lemas o morfología",()=>{
 const t={surface_form:"λόγος",strong_trad:"G3056",gloss_es:"palabra",morph:"N-NSM",morph_system:"Robinson_WH"};
 const r=A.fieldPresence(t,L,()=>true);assert.equal(r.glossEs,true);assert.equal(r.lemma,false);assert.equal(r.transliteration,false);assert.equal(r.morphDescription,true);assert.equal(r.extended,false);
 const h=A.fieldPresence({surface_form:"אֶרֶץ",strong_trad:"H776"},L,()=>true);assert.equal(h.morph,false);assert.equal(h.morphDescription,false)
});
test("candidatos léxicos conservan ambigüedad y no se convierten en anotaciones contextuales",()=>{
 const t={surface_form:"λόγος",strong_trad:"G3056"},r=A.lexical(t,L,{classic:{G3056:{lemma:"λόγος",strongs_def:"word"}},step:{G3056:[{lemma:"λόγος",translit:"logos",morph:"G:N-M"},{lemma:"λόγος",translit:"logos",morph:"G:N-F"}]},spanish:{G3056:[{lemma:"λόγος",text:"palabra"}]}});
 assert.equal(r.stepLemmaUnique,1);assert.equal(r.stepLexicalClassUnique,0);assert.equal(r.stepAmbiguous,1);assert.equal(r.spanishSingleReading,1);assert.equal(A.lexical({strong_trad:["G3056","G3057"]},L,{}).multipleStrong,1);assert.equal(A.lexical({dStrong:"G3056G"},L,{}).withoutStrong,1)
});
test("auditoría de palabra distingue denominadores, omisiones y recursos no disponibles; no exporta texto",async()=>{
 const model={...M,editions:[{...M.edition("GRK_NT_WH_PLUS"),books:["MAT"]}]};
 const reader={list:()=>[{path:"paquetes_restringidos/greek_nt_wh_plus/MAT.json.gz"}],json:async()=>[{book:"MAT",chapter_orig:1,verse_orig:1,verse_id:"MAT.1.1",text_nfc:"λόγοςG3056 N-NSM",tokens:[{surface_form:"λόγος",strong_trad:"G3056",morph:"N-NSM"}]},{book:"MAT",chapter_orig:1,verse_orig:2,verse_id:"MAT.1.2",text_nfc:"[OMIT]",tokens:[]}]};
 const report=await A.audit(reader,model,L);assert.equal(report.complete,true);const e=report.editions[0];assert.equal(e.coordinates,2);assert.equal(e.omissions,1);assert.equal(e.source.tokens,1);assert.equal(e.projected.tokens,1);assert.equal(e.source.fields.system,0);assert.equal(e.projected.fields.system,1);assert.equal(e.projected.fields.glossEs,0);assert.equal(report.resources.spanish,"not_available");assert.doesNotMatch(JSON.stringify(report),/λόγος|G3056/);
});
test("inventario ausente no se presenta como cobertura cero completa",async()=>{const report=await A.audit({list:()=>[]},M,L);assert.equal(report.complete,false);assert.equal(report.totals.books,0);assert.ok(report.editions.every(e=>e.errors.length))});
test("panel técnico separado; sin cambio de verificador de cierre ni scripts lingüísticos",()=>{const html=fs.readFileSync("biblioteca-documental/index.html","utf8"),app=fs.readFileSync("biblioteca-documental/textos-originales/lector-app.js","utf8");assert.match(html,/id="toOpt01Panel"/);assert.match(html,/Verificador SN-TO-07 · revisión 5.1/);assert.match(app,/resetAudit\(\);resetCoverage\(\);clearSelection\(\)/);assert.match(app,/SN_TO_OPT_01_COBERTURA_LINGUISTICA\.json/);assert.match(app,/SN_TO_07_VERIFICACION_LOCAL_5_1\.json/)});
