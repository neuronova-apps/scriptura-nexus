"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs");
const A=require("../biblioteca-documental/textos-originales/verificacion.js"),M=require("../biblioteca-documental/textos-originales/lector.js"),L=require("../biblioteca-documental/textos-originales/linguistica.js");
test("recuentos documentales exactos, cinco colecciones",()=>{
 assert.deepEqual(Object.values(A.expected).reduce((a,x)=>a.map((v,i)=>v+x[i]),[0,0,0]),[171,3305,85272]);
});
test("auditoría detecta recuentos incompletos, conserva muestras y no exporta texto",async()=>{
 const reader={list:()=>M.editions.flatMap(e=>e.books.map(b=>({path:e.dir+"/"+b+".json.gz"}))),json:async path=>{
  const book=path.split("/").pop().split(".")[0];
  return [{verse_id:book+".1.1",book,chapter_orig:1,verse_orig:1,text_nfc:"PRIVATE_SENTINEL",status:"OK",tokens:[{surface_form:"PRIVATE_SENTINEL",strong_trad:"G3056",morph:"N-NSM"}]}]
 }};
 let last=0;const report=await A.audit(reader,M,L,()=>{},n=>last=n);
 assert.equal(last,171);assert.equal(report.conform,false);assert.equal(report.totals.books,171);assert.equal(report.totals.coordinates,171);
 assert.ok(report.editions.every(e=>e.samples.some(s=>s.readable&&s.strong)));
 assert.doesNotMatch(JSON.stringify(report),/PRIVATE_SENTINEL/);
});
test("guard cancela examen y los errores de lectura quedan registrados",async()=>{
 const reader={list:()=>M.editions.flatMap(e=>e.books.map(b=>({path:e.dir+"/"+b+".json.gz"}))),json:async()=>{throw Error("PRIVATE_SENTINEL")}};
 const result=await A.audit(reader,M,L);assert.equal(result.conform,false);assert.equal(result.totals.books,0);
 assert.equal(result.editions.reduce((n,e)=>n+e.errors.length,0),171);assert.doesNotMatch(JSON.stringify(result),/PRIVATE_SENTINEL/);
 let checks=0;await assert.rejects(A.audit(reader,M,L,()=>{if(++checks>4)throw Error("sesión cerrada")}),/sesión cerrada/);
});
test("verificación técnica integrada, sin alterar lector español ni generar otra sesión",()=>{
 const h=fs.readFileSync("biblioteca-documental/index.html","utf8"),v=fs.readFileSync("biblioteca-documental/textos-originales/lector-app.js","utf8");
 assert.ok(h.indexOf('id="to07Panel"')>h.indexOf('id="bibleTechnical"'));
 assert.match(v,/root\.SNTO07\.audit\(r,M,L,\(\)=>guard\(e\)/);
 assert.match(v,/resetAudit\(\);clearSelection\(\)/);assert.match(v,/openSample\(e,ed,sample\)/);assert.doesNotMatch(v,/fetch\(|innerHTML|localStorage|sessionStorage/);
});

test("auditoría local registra referencias y resultados por libro sin exportar texto",async()=>{
 const reader={list:()=>M.editions.flatMap(e=>e.books.map(b=>({path:e.dir+"/"+b+".json.gz"}))),json:async path=>{
  const book=path.split("/").pop().split(".")[0];return [{verse_id:book+".1.1",book,chapter_orig:1,verse_orig:1,text_nfc:"λόγοςG3056 PRIVATE_SENTINEL",status:"OK",tokens:[]}]
 }};
 const report=await A.audit(reader,M,L);
 assert.equal(report.schema,"SN-TO-07-LOCAL-5.1");assert.equal(report.conform,false);
 assert.ok(report.editions.every(e=>e.visibleAnnotationVerses===e.books&&e.readingIncidences.length===e.books&&e.bookResults.length===e.books));
 assert.ok(report.editions.every(e=>e.readingIncidences.every(r=>r.chapter==="1"&&r.verse==="1"&&r.codes.includes("ANOTACION_VISIBLE"))));
 assert.doesNotMatch(JSON.stringify(report),/PRIVATE_SENTINEL/);
});

test("auditoría identifica marcas de omisión y registros sin anotaciones por coordenada",async()=>{
 const reader={list:()=>M.editions.flatMap(e=>e.books.map(b=>({path:e.dir+"/"+b+".json.gz"}))),json:async path=>{
  const book=path.split("/").pop().split(".")[0];return [{verse_id:book+".1.1",book,chapter_orig:1,verse_orig:1,text_nfc:"[OMIT]",status:"OK",tokens:[]},{verse_id:book+".1.2",book,chapter_orig:1,verse_orig:2,text_nfc:"λόγος",status:"OK",tokens:[]}]
 }};
 const report=await A.audit(reader,M,L);
 assert.ok(report.editions.every(e=>e.omissionReferences.length===e.books&&e.unannotatedReferences.length===e.books));
 assert.ok(report.editions.every(e=>e.omissionReferences.every(r=>r.verse==="1")));
 assert.doesNotMatch(JSON.stringify(report),/λόγος/);
});
