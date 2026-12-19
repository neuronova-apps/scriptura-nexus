"use strict";
const test=require("node:test"),a=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),dir=fs.existsSync(path.join(__dirname,"recuperacion-cor064-core.js"))?__dirname:path.join(__dirname,"../biblioteca-documental/interlineal");
const M=require(path.join(dir,"recuperacion-cor064-core.js")),K=require(path.join(dir,"auditoria-cor0531-core.js"));
const group=(surface,lemma,morph,lex,code)=>({language:"he",marker:1,markerNode:2,fields:[{kind:"surface",text:surface,node:1},...(lemma?[{kind:"lemma",text:lemma,node:3}]:[]),...(morph?[{kind:"morph",text:morph,node:4}]:[]),...(lex?[{kind:"lexicalAdditional",text:lex,node:5}]:[]),...(code?[{kind:"strong",code,node:6}]:[])]});
const t={kind:"strong",file:0,paragraph:0,markerNode:2,coordinates:["GEN.1.1"],sourceSha256:"a".repeat(64),block:"0:0:0"}, compare=()=>"exact",dict=M.dictIndex({entries:{H1:[{lemma:"אָב"}]}}),ws=(code="H1",opts={})=>({whole:true,exact:false,variant:false,codes:[code],surface:"אב",morph:["N"],system:"source-system",source:{edition:"TAHOT",sha256:"a".repeat(64),alignment:"whole-stream"},...opts});
test("Alineación ampliada de palabra completa, sin atribuir Strong de otro idioma o segmento",()=>{
 const g=group("אָב","אָב",null,"אב"),d=M.descriptor(g),ix=M.indexes();
 a.equal(M.decide(t,g,d,ix,dict,[ws()],compare).value,"H1");
 a.equal(M.decide(t,g,d,ix,dict,[ws("H1",{whole:false})],compare).value,undefined);
 a.equal(M.decide(t,g,d,ix,dict,[ws("H1",{source:{edition:"GRK_OT_PLUS",sha256:"a".repeat(64),alignment:"whole-stream"}})],compare).value,undefined);
 a.equal(M.decide(t,g,d,ix,dict,[ws(),ws("H2")],compare).value,undefined);
});
test("Morfología de ocurrencia exacta conserva el sistema original y rechaza variante vocal",()=>{
 const g=group("אָב","אָב",null,"אב","H1"),d=M.descriptor(g),job={...t,kind:"morph"},ix=M.indexes();
 const e=M.decide(job,g,d,ix,dict,[ws("H1",{surface:"אָב",exact:true})],compare);
 a.equal(e.value,"N");a.equal(e.system,"source-system");a.equal(e.origin,"external");
 const v=M.complement(g,M.makeEntry(job,g,e,"a".repeat(64)));a.deepEqual(v.fields,g.fields);a.equal(v.correction.complements[0].system,"source-system");a.equal(K.assess(v,{H1:[{text:"a"}]}).slots.morph,"activeComplement");
 a.equal(M.decide(job,g,d,ix,dict,[ws()],compare).value,undefined);
});
test("Recuperación de lema por diccionario y palabra alineada",()=>{
 const g=group("אָב",null,null,null,"H1"),d=M.descriptor(g),e=M.decide({...t,kind:"lemma"},g,d,M.indexes(),dict,[ws("H1",{surface:"אָב",exact:true})],compare);a.equal(e.value,"אָב");a.equal(e.sources.length,2);
});
test("Cadena acumulativa y publicación posterior a la validación",()=>{
 const app=fs.readFileSync(path.join(dir,"recuperacion-cor064-app.js"),"utf8"),reader=fs.readFileSync(path.join(dir,"consulta-cor016-app.js"),"utf8"),html=fs.readFileSync(path.join(dir,"recuperacion-cor064.html"),"utf8");
 a.match(app,/groups\.filter\(g=>!g.skip\)/);a.match(app,/stats.unresolvedSlots===8445/);a.match(app,/CONF.apply/);a.match(reader,/SNBDA_COR064.apply/);a.match(html,/recuperacion-cor064-core.js/);a.ok(app.indexOf("await MASS.verify(P,c,latest,confirmed,cert);guard()")<app.indexOf("remote.publish"));
});
