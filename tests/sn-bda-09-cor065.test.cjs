"use strict";
const test=require("node:test"),a=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),dir=fs.existsSync(path.join(__dirname,"recuperacion-cor065-core.js"))?__dirname:path.join(__dirname,"../biblioteca-documental/interlineal");
const M=require(path.join(dir,"recuperacion-cor065-core.js")),K=require(path.join(dir,"auditoria-cor0531-core.js"));
const compare=(c,l)=>({H1:"בְּ",H2:"בַּיִת"}[c]===l?"exact":"different");
const gs=[{id:"p",language:"he",surface:"בְּ",lemma:"בְּ",codes:[]},{id:"b",language:"he",surface:"בַּיִת",lemma:"בַּיִת",codes:[]}],tok={surface:"בְּבַּיִת",codes:["H1","H2"],analyses:[{code:"H1",morph:"P"},{code:"H2",morph:"N"}],system:"source-system",variant:false};
const map=new Map([["p",{j:0,whole:false,mode:"segment-stream",offset:[0,1]}],["b",{j:0,whole:false,mode:"segment-stream",offset:[1,4]}]]);
test("Partición completa: código de cada lexema y no de la palabra completa",()=>{
 const x=M.segmentEvidence(gs,tok,map,0,compare);a.equal(x.get("p").code,"H1");a.equal(x.get("b").code,"H2");a.deepEqual(x.get("b").morph,["N"]);
 const single=M.segmentEvidence(gs,{...tok,codes:["H2"]},map,0,compare);a.equal(single.has("p"),false);a.equal(single.get("b").code,"H2");a.deepEqual(single.get("b").morph,[]);
 a.equal(M.segmentEvidence(gs,{...tok,variant:true},map,0,compare).size,0);
 a.equal(M.segmentEvidence(gs,tok,new Map([["b",map.get("b")]]),0,compare).size,0);
 const ambiguous=gs.map(g=>({...g,lemma:"בַּיִת"}));a.equal(M.segmentEvidence(ambiguous,tok,map,0,compare).size,0);
});
test("Strong de segmento requiere concordancia lexical y no acepta contradicción",()=>{
 const g={language:"he",marker:1,markerNode:2,fields:[{kind:"surface",text:"בַּיִת",node:1},{kind:"lemma",text:"בַּיִת",node:3},{kind:"lexicalAdditional",text:"בית",node:4}]};
 const d=M.descriptor(g),t={kind:"strong",file:0,paragraph:0,markerNode:2,coordinates:["GEN.1.1"],sourceSha256:"a".repeat(64),block:"0:0:0"},dict=M.dictIndex({entries:{H2:[{lemma:"בַּיִת"}]}}),w={segmentVerified:true,whole:false,codes:["H2"],morph:[],source:{edition:"TAHOT",sha256:"a".repeat(64),alignment:"segment-lexeme-partition"}};
 const e=M.decide(t,g,d,M.indexes(),dict,[w],compare);a.equal(e.value,"H2");const v=M.complement(g,M.makeEntry(t,g,e,"a".repeat(64)));a.deepEqual(v.fields,g.fields);a.equal(K.assess(v,{H2:[{text:"house"}]}).slots.strong,"activeComplement");
 a.equal(M.decide(t,g,d,M.indexes(),dict,[{...w,segmentVerified:false}],compare).value,undefined);
});
test("Contexto bilateral no equivale a coincidencia unilateral",()=>{
 const d=M.descriptor({language:"he",fields:[{kind:"surface",text:"בַּיִת"},{kind:"lemma",text:"בַּיִת"}]});const n={language:"he",lemma:"בְּ"};
 a.equal(M.contextKeys(d,[n,n]).length,1);a.equal(M.contextKeys(d,[n,null]).length,0);
});
test("Línea base exacta y continuidad en lector y respaldo",()=>{
 const app=fs.readFileSync(path.join(dir,"recuperacion-cor065-app.js"),"utf8"),reader=fs.readFileSync(path.join(dir,"consulta-cor016-app.js"),"utf8");
 a.match(app,/stats.unresolvedSlots===6070/);a.match(app,/MASS.segmentEvidence/);a.match(reader,/SNBDA_COR065.apply/);a.ok(app.indexOf("await MASS.verify(P,c,latest,prior065,cert);guard()")<app.indexOf("remote.publish"));
});
