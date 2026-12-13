"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),M=require("../biblioteca-documental/textos-originales/lector.js"),fs=require("node:fs");
function row(book,ch,v,text,status="OK"){return {verse_id:book+"."+ch+"."+v,book,chapter_orig:ch,verse_orig:v,text_nfc:text,text_original:text,status,tokens:[],locators:[]}}
test("cinco colecciones, 171 libros y grupos idiomáticos",()=>{
 assert.equal(M.editions.length,5);assert.equal(M.editions.reduce((s,e)=>s+e.books.length,0),171);
 assert.equal(M.editions.filter(e=>e.language==="he").length,2);assert.equal(M.editions.filter(e=>e.language==="gr").length,3);
});
test("esquema documental 1.0.0 en contenedores planos y anidados, conserva texto y etiqueta original",()=>{
 const rows=[row("GEN",1,1,"בְּרֵאשִׁית"),row("GEN",1,"2a","אֶרֶץ"),row("GEN",2,1,"וַיְכֻלּוּ")];
 for(const input of [{verses:rows},{chapters:{"1":{verses:rows.slice(0,2)},"2":{verses:rows.slice(2)}}}]){
  const b=M.normalizeBook(input,"GEN");assert.equal(b.count,3);assert.deepEqual([...b.chapters.keys()],["1","2"]);assert.deepEqual(M.labels(b.chapters.get("1")),["1","2a"]);assert.equal(b.chapters.get("1")[0].text,"בְּרֵאשִׁית");
 }
});
test("omite sin inventar, preserva texto original y no mezcla tokens/variantes",()=>{
 const r=row("MAT",1,"2","", "OMIT");r.tokens=[{surface_form:"texto no principal",variants:[{verse_id:"X"}]}];
 const b=M.normalizeBook({verses:[r,row("MAT",1,"3","Ἐν ἀρχῇ")]},"MAT").chapters.get("1");
 assert.equal(b[0].omitted,true);assert.equal(b[0].text,"");assert.equal(b[1].text,"Ἐν ἀρχῇ");
 assert.deepEqual(M.select(b,"2","3"),b);assert.deepEqual(M.select(b,"3"),[b[1]]);assert.throws(()=>M.select(b,"3","2"),/rango/);
});
test("rechaza libro distinto, coordenadas duplicadas, ausencia del esquema y tokens no válidos",()=>{
 assert.throws(()=>M.normalizeBook([row("EXO",1,1,"x")],"GEN"),/Coordenada/);
 const r=row("GEN",1,1,"x");assert.throws(()=>M.normalizeBook([r,r],"GEN"),/repetido/);
 assert.throws(()=>M.normalizeBook({unknown:[]}, "GEN"),/No se localizaron/);
 assert.throws(()=>M.normalizeBook([{...r,tokens:null}],"GEN"),/tokens/);
});
test("consulta solo rutas privadas previstas, sin equivalencia editorial",async()=>{
 const e=M.edition("TAGNT"),r={list:()=>e.books.map(b=>({path:e.dir+"/"+b+".json.gz"})),json:async p=>{assert.equal(p,e.dir+"/JHN.json");return {verses:[row("JHN",1,1,"λόγος")]}}};
 assert.equal(M.books(r,e).length,27);assert.equal((await M.load(r,"TAGNT","JHN")).count,1);
 await assert.rejects(M.load(r,"TAGNT","GEN"),/alcance/);assert.throws(()=>M.books({list:()=>[]},e),/Inventario/);
});
test("integración dentro de Biblia, sesión común, liberación y texto seguro",()=>{
 const h=fs.readFileSync("biblioteca-documental/index.html","utf8"),a=fs.readFileSync("biblioteca-documental/app.js","utf8"),v=fs.readFileSync("biblioteca-documental/textos-originales/lector-app.js","utf8");
 assert.match(h,/id="reader"[\s\S]*id="to05Language"[\s\S]*id="to05Spanish"[\s\S]*id="to05Original"/);
 assert.match(h,/id="edition"/);assert.match(h,/id="compareQuick"/);assert.match(a,/originalReader\?\.reset\(\);vault\.lock/);
 assert.match(v,/resume\(docVault,"documentos-locales-v1"\)/);assert.match(v,/reader\?\.close\(\)/);assert.match(v,/p\.dir=e\.language==="he"\?"rtl":"ltr"/);
 assert.doesNotMatch(v,/innerHTML|localStorage|sessionStorage|fetch\(/);
});

test("omisión explícita en texto o estado, sin deducir a partir de ausencia de Strong",()=>{
 const rows=[row("MAT",1,1,"[OMIT]"),row("MAT",1,2,"(OMIT)"),row("MAT",1,3,"","OMIT_MARKER"),row("MAT",1,4,"λόγος"),row("MAT",1,5,""),row("MAT",1,6,"OMIT λόγος")];
 const result=M.normalizeBook(rows,"MAT").chapters.get("1");
 assert.deepEqual(result.map(x=>x.omitted),[true,true,true,false,false,false]);
 assert.equal(result[0].text,"[OMIT]");
 const withText=row("MAT",1,7,"OMIT");withText.tokens=[{surface_form:"λόγος"}];assert.equal(M.normalizeBook([withText],"MAT").chapters.get("1")[0].omitted,false);
});

require("./sn-to-08-pilot.test.cjs");
