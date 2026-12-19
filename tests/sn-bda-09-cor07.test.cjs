"use strict";
const test=require("node:test"),a=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),dir=fs.existsSync(path.join(__dirname,"recuperacion-cor07-core.js"))?__dirname:path.join(__dirname,"../biblioteca-documental/interlineal");
const F=require(path.join(dir,"recuperacion-cor07-fuentes.js")),M=require(path.join(dir,"recuperacion-cor07-core.js")),K=require(path.join(dir,"auditoria-cor0531-core.js"));
const hg=(surface,lemma,morph,code)=>({language:"he",marker:1,markerNode:2,fields:[{kind:"surface",text:surface,node:1},{kind:"lemma",text:lemma,node:3},{kind:"lexicalAdditional",text:lemma,node:6},...(morph?[{kind:"morph",text:morph,node:4}]:[]),...(code?[{kind:"strong",code,node:5}]:[])]});
const t={kind:"strong",file:0,paragraph:0,markerNode:2,coordinates:["GEN.1.1"],sourceSha256:"a".repeat(64),block:"0:0:0"};
const dict=M.dictIndex({entries:{H4994:[{lemma:"נָא"}],H1:[{lemma:"אָב"}]}}),compare=(c,l)=>c==="H4994"&&l==="נָא"?"exact":"different";
const f={edition:"OSHB",revision:F.HB_REF,sha256:"b".repeat(64),rows:new Map([["2.1",F.hbWord("נָא","4994","HTj","x")],["2.2",F.hbWord("נָא","4994","HTj","y")]])};
test("Ventana de caracteres admite segmentación desigual sin transferir código de palabra completa",()=>{
 const A=["abcdef","ghi","jkl","mnopqr"],B=["abc","defghi","jkl","mno","pqr"];
 a.equal(F.charAlign(A,B).get(2).j,2);a.ok(!F.charAlign(A,B).has(1));a.ok(!F.charAlign(["abcdef","jkl","mnopqr"],["abc","","def","jkl","mnopqr"]).has(1));
});
test("Concordancia exacta agrupa dos ocurrencias y preserva origen reconstruido",()=>{
 const idx=new Map(),want=new Set([F.formKey("נָא","he")]);F.addConcordance(idx,want,f,"GEN");const g=hg("נָ֥א","נָא",null),d=M.descriptor(g,true);
 const e=M.concordanceDecision(t,g,d,M.indexes(),dict,[],compare,[],idx);a.equal(e.value,"H4994");a.equal(e.origin,"reconstructed");a.equal(e.sources.length,3);
 const v=M.complement(g,M.makeEntry(t,g,e,"a".repeat(64)));a.equal(K.assess(v,{}).slots.strong,"activeComplement");a.deepEqual(v.fields,g.fields);
 const m=M.concordanceDecision({...t,kind:"morph"},g,d,M.indexes(),dict,[],compare,[],idx);a.equal(m.value,"HTj");
});
test("Morfología rival y ocurrencia solitaria no se resuelven por mayoría",()=>{
 const idx=new Map(),want=new Set([F.formKey("נָא","he")]);F.addConcordance(idx,want,{...f,rows:new Map([["2.1",F.hbWord("נָא","4994","HTj","x")]])},"GEN");const g=hg("נָא","נָא",null),d=M.descriptor(g,true);
 a.equal(M.concordanceDecision(t,g,d,M.indexes(),dict,[],compare,[],idx).value,undefined);
 F.addConcordance(idx,want,{...f,rows:new Map([["2.2",F.hbWord("נָא","4994","HTj","y")],["2.3",F.hbWord("נָא","4994","HTn","z")]])},"GEN");
 a.equal(M.concordanceDecision({...t,kind:"morph"},g,d,M.indexes(),dict,[],compare,[],idx).value,undefined);
});
test("TBESH: código tradicional exacto; variantes extendidas no se convierten",()=>{
 const lex=F.parseSTEP("H4994\tH4994 =\tH4994\tנָא\tna\tH:Part\tparticle","c".repeat(64)),g=hg("נָא","נָא","P"),d=M.descriptor(g,true);
 const e=M.lexicalDecision(t,g,d,M.indexes(),dict,[],compare,[],lex);a.equal(e.value,"H4994");
 a.equal(M.lexicalDecision(t,g,d,M.indexes(),dict,[],compare,[{code:"H1"}],lex).value,"H4994");
 a.equal(M.lexicalDecision(t,g,d,M.indexes(),dict,[],()=> "multiple",[],lex),null);
 const rival=F.parseSTEP("H4994\tH4994 =\tH4994\tנָא\tna\tH:Part\tparticle\nH9999\tH9999 =\tH9999\tנָא\tna\tH:Part\tparticle","c".repeat(64));
 a.equal(M.lexicalDecision(t,g,d,M.indexes(),dict,[],compare,[],rival),null);
});
test("Saldo, ciclos monotónicos, reservas y continuidad del lector",()=>{
 a.equal(Object.values(M.BASE).reduce((x,y)=>x+y),4910);
 const app=fs.readFileSync(path.join(dir,"recuperacion-cor07-app.js"),"utf8"),core=fs.readFileSync(path.join(dir,"recuperacion-cor07-core.js"),"utf8"),reader=fs.readFileSync(path.join(dir,"consulta-cor016-app.js"),"utf8");
 a.match(app,/while\(change>0&&result.length<4910\)/);a.match(app,/result.length\+reservations.length===4910/);a.match(app,/await MASS.verify\(P,c,latest,prior067,cert\)/);a.match(core,/cert.reservations.length===cert.stats.pendingFields/);a.match(reader,/SNBDA_COR07.apply/);
});
