"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const G=require("../biblioteca-documental/textos-originales/glosas.js"),L=require("../biblioteca-documental/textos-originales/linguistica.js"),M=require("../biblioteca-documental/textos-originales/lector.js"),C=require("../biblioteca-documental/textos-originales/correspondencia.js");
test("inventario agrupa glosas reales NFC y espacios, conserva mayúsculas y signos, separa reservas",async()=>{
 const ed={...M.edition("TAHOT"),books:["GEN"]};
 const toks=[{surface_form:"ארץ",gloss_en:"new  phrase"},{surface_form:"יום",gloss_en:"new phrase"},{surface_form:"אור",gloss_en:"New phrase"},{surface_form:"מים",gloss_en:"[new phrase]"},{surface_form:"עץ",gloss_en:"new phrase",variants:[{reading:"secret"}]},{surface_form:"בית",gloss_en:"land"},{surface_form:"איש",gloss_en:"other phrase",gloss_es:"persona"},{surface_form:"אשה"}];
 const m={...M,editions:[ed],load:async()=>({chapters:new Map([["1",[{chapter:"1",verse:"1",text:toks.map(t=>t.surface_form).join(" "),tokens:toks}]]])})};
 const ordinary=await G.audit({},m,L,C);assert.equal(ordinary.inventory,undefined);assert.doesNotMatch(JSON.stringify(ordinary),/new phrase/);
 const r=await G.audit({},m,L,C,()=>{},()=>{},{inventory:true});
 assert.equal(r.schema,"SN-TO-COR-02-1-LOCAL-1");assert.equal(r.inventory.uniqueExpressions,3);assert.equal(r.inventory.totalPending,5);assert.equal(r.inventory.eligible,4);assert.equal(r.inventory.reserved,1);assert.equal(r.inventory.expressions[0].english,"new phrase");assert.equal(r.inventory.expressions[0].byEdition.TAHOT.original,3);assert.equal(r.inventory.expressions[0].eligible,2);assert.equal(r.inventory.reconciliation[0].conform,true);
 assert.doesNotMatch(JSON.stringify(r),/ארץ|secret|persona|other phrase/);
});
test("una glosa paralela cuenta por separado, no duplica el repertorio",async()=>{
 const a={...M.edition("TAHOT"),books:["GEN"]},b={...M.edition("HEB_OT_PLUS"),books:["GEN"]};
 const row=(donor)=>({chapter:"1",verse:"1",text:"ארץ",tokens:[{surface_form:"ארץ",strong_trad:"H776",...(donor?{gloss_en:"new phrase"}:{})}]});
 const m={...M,editions:[a,b],load:async(r,id)=>({chapters:new Map([["1",[row(id==="TAHOT")]]])})};
 const c={...C,compare:()=>({status:"verified",matches:[{status:"verified",method:"exact",donor:"TAHOT",fields:{glossEn:"new phrase"}}]})};
 const r=await G.audit({},m,L,c,()=>{},()=>{},{inventory:true});assert.equal(r.inventory.uniqueExpressions,1);assert.equal(r.inventory.totalPending,2);assert.equal(r.inventory.expressions[0].byEdition.HEB_OT_PLUS.parallel,1);assert.equal(r.inventory.expressions[0].byEdition.TAHOT.original,1);
});
test("panel explícito y exportación separada; controlador válido",()=>{
 const h=fs.readFileSync("biblioteca-documental/index.html","utf8"),a=fs.readFileSync("biblioteca-documental/textos-originales/lector-app.js","utf8");
 assert.match(h,/id="toCor021Verify"/);assert.match(h,/id="toCor021Download"/);assert.match(a,/SN_TO_COR_02_1_INVENTARIO_GLOSAS\.json/);assert.match(a,/verifyGloss\(true\)/);assert.match(a,/downloadGloss\(false\)/);assert.doesNotThrow(()=>new vm.Script(a))
});
