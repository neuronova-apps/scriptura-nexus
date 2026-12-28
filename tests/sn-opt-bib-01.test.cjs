const {test}=require("node:test");
const assert=require("node:assert/strict");
global.window=globalThis;
require("../biblioteca-documental/bible-core.js");
require("../biblioteca-documental/model.js");
require("../estudios/lectura-biblica-integrada.js");
const B=SNResearchBible,M=SNBDA,C=SNPBibleCore;
const item=(labels,text)=>({type:"verse",verse_numbers:labels,lines:[text],rlw_lines:[]});
const raw={books:[{usfm:"JHN",chapters:[{usfm:"JHN.1",items:[item([],"heading"),item([1],"fixture A"),item(["2-3"],"fixture B"),item(["4a"],"fixture C"),item(["4b"],"fixture D"),item([5],"fixture E")]}]}]};
const bytes=new TextEncoder().encode(JSON.stringify(raw));
async function fixture(){
 const v=await M.validate(bytes,null,"local");
 return {v,packed:code=>M.pack(bytes,v.bundle,"local",code)};
}
test("literal, rango unido, fragmentos y exclusión de encabezados",async()=>{
 const {v}=await fixture();
 assert.deepEqual(B.extract(C,v.data,"JHN",1,"1,3-4")[0].rows,[{labels:["1"],text:"fixture A"},{labels:["2-3"],text:"fixture B"},{labels:["4a"],text:"fixture C"},{labels:["4b"],text:"fixture D"}]);
 assert.equal(B.extract(C,v.data,"JHN",1)[0].rows.length,5);
});
test("no se inventan textos ni se entrega un rango incompleto",async()=>{
 const {v}=await fixture();
 for(const args of [["JHN",1,"1-6"],["JHN",2,"1"],["JHN",1,"0"],["JHN",1,"3-1"],["JHN",1,"1,x"]])assert.throws(()=>B.extract(C,v.data,...args));
});
async function mock({allowed=true,missing=false,wrong=false}={}){
 const {packed}=await fixture();let unlocked=false,watch, reads=0;
 const vault={isUnlocked:()=>unlocked,lock:()=>{unlocked=false},inspect:async()=>({entries:missing?[]:M.codes.map(id=>({id,bytes:1}))}),get:async code=>{reads++;return packed(wrong?"LBLA":code)}};
 const session={resume:async()=>{unlocked=allowed;return allowed?{mode:"trusted"}:null},watch:fn=>{watch=fn}};
 let locked=0;
 const reader=B.createReader({vault,session,model:M,core:C,onLock:()=>locked++});
 return {reader,logout:()=>watch(),reads:()=>reads,locked:()=>locked};
}
test("ediciones privadas, caché de una edición, y cierre",async()=>{
 const m=await mock();const a=await m.reader.load("NBLA");
 assert.equal(a.raw.books[0].usfm,"JHN");
 await m.reader.load("NBLA");assert.equal(m.reads(),1);
 for(const code of B.codes.filter(c=>c!=="RV1909"))await m.reader.load(code);
 assert.equal(m.reads(),10);
 m.logout();assert.equal(m.locked(),1);
 await m.reader.load("NBLA");assert.equal(m.reads(),11);
});
test("falta autorización, edición ausente, identidad errónea y código inválido",async()=>{
 for(const opts of [{allowed:false},{missing:true},{wrong:true}]){
  const m=await mock(opts);await assert.rejects(m.reader.load("NBLA"));
 }
 const m=await mock();await assert.rejects(m.reader.load("RV1909"));
});
test("cambio simultáneo de edición descarta la respuesta antigua",async()=>{
 const m=await mock();const a=m.reader.load("NBLA"),b=m.reader.load("LBLA");
 await assert.rejects(a);assert.equal((await b).raw.books[0].usfm,"JHN");
});
test("cierre durante la lectura descarta los resultados pendientes",async()=>{
 const m=await mock();await m.reader.load("NBLA");
 const p=m.reader.load("LBLA");m.logout();await assert.rejects(p);
});
