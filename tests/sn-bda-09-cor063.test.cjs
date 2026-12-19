"use strict";
const test=require("node:test"),a=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),dir=fs.existsSync(path.join(__dirname,"recuperacion-cor063-core.js"))?__dirname:path.join(__dirname,"../biblioteca-documental/interlineal");
const M=require(path.join(dir,"recuperacion-cor063-core.js")),K=require(path.join(dir,"auditoria-cor0531-core.js"));
const group=(surface,lemma,morph,lex,code)=>({language:"he",marker:1,markerNode:2,fields:[{kind:"surface",text:surface,node:1},{kind:"lemma",text:lemma,node:3},...(morph?[{kind:"morph",text:morph,node:4}]:[]),...(lex?[{kind:"lexicalAdditional",text:lex,node:5}]:[]),...(code?[{kind:"strong",code,node:6}]:[])]});
const t={kind:"strong",file:0,paragraph:0,markerNode:2,coordinates:["GEN.1.1"],sourceSha256:"a".repeat(64),block:"0:0:0"}, compare=()=>"exact";
test("Artículo vocálico: clasificación sin fabricar Strong y sin alterar campos",()=>{
 const g=group("ַ","הַ","A","ה"),d=M.descriptor(g,true);a.equal(M.article(g,d),true);
 const e=M.decide(t,g,d,M.indexes(),M.dictIndex({}),[],compare);a.equal(e.origin,"classification");
 const v=M.complement(g,M.makeEntry(t,g,e,"a".repeat(64)));a.deepEqual(v.fields,g.fields);a.equal(v.correction.absence.classification,true);a.equal(K.assess(v,{}).definition,"noIndependentCode");
 for(const x of [group("בַ","הַ","A","ה"),group("ַ","הַ","A","ב"),group("ַ","הַ","N","ה"),group("ַ","הַ","A","ה","H1")])a.equal(M.article(x,M.descriptor(x)),false);
});
test("Strong único corroborado y conflictos reservados",()=>{
 const g=group("אָב","אָב","N"),d=M.descriptor(g),ks=M.keys(d),eligible=Object.fromEntries(Object.entries(ks).map(([k,v])=>[k,new Set([v])])),index=M.indexes(),dict=M.dictIndex({entries:{H1:[{lemma:"אָב"}]}});
 for(let i=2;i<=5;i++){const x=group("אָב","אָב","N",null,"H1");M.observe(index,eligible,x,M.descriptor(x),{file:i%2,paragraph:i,coordinates:["GEN.1."+i],sourceSha256:"a".repeat(64)},compare);}
 a.equal(M.decide(t,g,d,index,dict,[],compare).value,"H1");
 const x=group("אָב","אָב","N",null,"H2");M.observe(index,eligible,x,M.descriptor(x),{file:2,paragraph:6,coordinates:["GEN.1.6"],sourceSha256:"a".repeat(64)},compare);
 // A conflicting corpus lemma may not be treated as uniquely corroborated.
 a.equal(M.decide(t,g,d,index,dict,[],compare).value,undefined);
});
test("Romanización segmentaria e integración acumulativa",()=>{
 a.equal(M.romanize("ַ","he"),"a");a.equal(M.romanize("ָ","he"),"ā");a.equal(M.romanize("ַב","he"),"aḇ");a.equal(M.romanize("ַ1","he"),null);
 const app=fs.readFileSync(path.join(dir,"recuperacion-cor063-app.js"),"utf8"),reader=fs.readFileSync(path.join(dir,"consulta-cor016-app.js"),"utf8");a.match(app,/GRK_OT_PLUS:coordinate-only/);a.match(app,/stats.unresolvedSlots===17504/);a.match(reader,/SNBDA_COR063.apply/);a.ok(app.indexOf("await MASS.verify(P,c,latest,last,cert);guard()")<app.indexOf("remote.publish"));
});
