"use strict";
const test=require("node:test"),a=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),dir=fs.existsSync(path.join(__dirname,"recuperacion-cor09-core.js"))?__dirname:path.join(__dirname,"../biblioteca-documental/interlineal");
const F=require(path.join(dir,"recuperacion-cor09-fuentes.js")),M=require(path.join(dir,"recuperacion-cor09-core.js")),K=require(path.join(dir,"auditoria-cor0531-core.js"));
const row=(ref,form,tags,grammar,expanded)=>[ref,form,"","",tags,grammar,"","","","","",expanded].join("\t");
const g=(surface,lemma,morph)=>({id:"a",language:"he",marker:1,markerNode:2,fields:[{kind:"surface",text:surface,node:1},{kind:"lemma",text:lemma,node:3},{kind:"lexicalAdditional",text:lemma,node:5},...(morph?[{kind:"morph",text:morph,node:4}]:[])]});
const target={kind:"strong",file:0,paragraph:0,markerNode:2,coordinates:["GEN.1.5"],sourceSha256:"a".repeat(64),block:"0:0:0"};
const dict=M.dictIndex({entries:{H7225:[{lemma:"רֵאשִׁית"}],H5921:[{lemma:"עַל"}],H3651:[{lemma:"כֵּן"}]}}),compare=()=>"different";
const index=(lines)=>F.familyIndex(new Map([...F.parseTAHOT(lines.join("\n"),new Set(["GEN.1.1","GEN.1.2"]))].map(([k,row])=>[k,{row,sha256:"b".repeat(64)}])));
const prefix=n=>row("Gen.1."+n+"#01=L","בְּ/רֵאשִׁ֖ית","H9003/{H7225G}","HR/Ncfsa","H9003=ב=in/{H7225G=רֵאשִׁית=beginning}");
test("Familia gramatical: dos versículos respaldan afijo sin Strong",()=>{
 const x=g("בּ","בְּ","P"),d=M.descriptor(x,true),f=index([prefix(1),prefix(2)]),r=M.familyDecision(target,x,d,dict,[],compare,[],[],f,new Map());
 a.equal(r.value,M.FAMILY_CLASS);a.equal(r.origin,"classification");a.equal(new Set(r.sources.slice(1).map(w=>w.reference)).size,2);
 const v=M.complement(x,M.makeEntry(target,x,r,"a".repeat(64)));a.equal(K.assess(v,{}).slots.strong,"documentedAbsence");a.deepEqual(v.fields,x.fields);
});
test("No clasifica si hay un solo testigo, gramática incompatible o código rival",()=>{
 const x=g("בּ","בְּ","P"),d=M.descriptor(x,true),f=index([prefix(1),prefix(2)]);
 a.equal(M.familyDecision(target,x,d,dict,[],compare,[],[],index([prefix(1)]),new Map()),null);
 a.equal(M.familyDecision(target,x,{...d,morph:"N"},dict,[],compare,[],[],f,new Map()),null);
 a.equal(M.familyDecision(target,x,d,dict,[],compare,[],[{code:"H7225",exact:true}],f,new Map()),null);
});
test("Expresión compuesta contrastada conserva ambos códigos",()=>{
 const lines=[1,2].flatMap(n=>[row("Gen.1."+n+"#01=L","עַל","{H5921A}","HR","{H5921A=עַל=upon}"),row("Gen.1."+n+"#02=L","כֵּן","{H3651}","HTm","{H3651=כֵּן=so}")]),f=index(lines),x=g("עַל־כֵּן","עַל־כֵּן"),d=M.descriptor(x,true),r=M.familyDecision(target,x,d,dict,[],compare,[],[],f,new Map());
 a.equal(r.value,M.FAMILY_COMPOUND);a.deepEqual(M.complement(x,M.makeEntry(target,x,r,"a".repeat(64))).correction.absence.componentCodes,["H5921","H3651"]);
 const m=M.familyDecision({...target,kind:"morph"},x,d,dict,[],compare,[],[],f,new Map());a.equal(m.value,"HR/HTm");
});
test("Línea base y cadena conservadas",()=>{
 a.equal(Object.values(M.BASE).reduce((x,y)=>x+y),3783);
 const app=fs.readFileSync(path.join(dir,"recuperacion-cor09-app.js"),"utf8"),reader=fs.readFileSync(path.join(dir,"consulta-cor016-app.js"),"utf8");
 a.match(app,/MASS.verify\(P,c,latest,prior08,cert\)/);a.match(app,/result.length\+reservations.length===3783/);a.match(reader,/SNBDA_COR09.apply/);a.match(app,/client\(token,"cor-09"\)/);
});
