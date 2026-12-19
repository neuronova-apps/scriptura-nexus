"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),crypto=require("node:crypto"),path=require("node:path"),dir=fs.existsSync(path.join(__dirname,"recuperacion-cor062-core.js"))?__dirname:path.join(__dirname,"../biblioteca-documental/interlineal");
const M=require(path.join(dir,"recuperacion-cor062-core.js")),G=require(path.join(dir,"recuperacion-cor0533-core.js")),PREV=require(path.join(dir,"recuperacion-cor061-core.js")),P={sha:b=>crypto.createHash("sha256").update(b).digest("hex")};
const compare=()=>"exact",group=(code=null,lex="a")=>({language:"he",marker:1,markerNode:2,fields:[{kind:"surface",text:"אָב",node:1},{kind:"lemma",text:"אָב",node:3},{kind:"morph",text:"N",node:4},{kind:"lexicalAdditional",text:lex,node:5},...(code?[{kind:"strong",code,node:6}]:[])]});
test("Romanización grafemática de las tres lenguas, con rechazo de caracteres ajenos",()=>{
 assert.equal(M.romanize("בְּרֵאשִׁית","he"),"bərēʾšiyṯ");assert.equal(M.romanize("מַלְכָּא","arc"),"maləkāʾ");assert.equal(M.romanize("λόγος","grc"),"lógos");assert.equal(M.romanize("ἁ","grc"),"ha");assert.equal(M.romanize("אָב1","he"),null);assert.equal(M.romanize("λόγος","he"),null);
});
test("Strong contextual distingue particiones léxicas y reserva conflictos",()=>{
 const g=group(),d=M.descriptor(g),eligible=new Set([PREV.signature(d,"strong")]),index=new Map(),context=["","אָב"],t={kind:"strong",coordinates:["GEN.1.1"]};
 for(let i=2;i<=7;i++){let x=group("H1");M.observe(index,eligible,x,M.descriptor(x),"strong",context,{file:i%2,paragraph:i,coordinates:["GEN.1."+i],sourceSha256:"a".repeat(64)},compare)}
 const w=group("H2","otro");M.observe(index,eligible,w,M.descriptor(w),"strong",["","ב"],{file:0,paragraph:8,coordinates:["GEN.1.8"],sourceSha256:"a".repeat(64)},compare);
 assert.equal(M.decide(t,g,d,index,context,[],compare).value,"H1");assert.equal(M.decide(t,g,d,index,context,[{whole:true,exact:true,variant:false,codes:["H2"],source:{edition:"TAHOT",sha256:"a".repeat(64)}}],compare).value,undefined);
 assert.equal(M.decide(t,g,{...d,absence:true},index,context,[],compare).value,undefined);
});
test("Complemento derivado es reproducible y no reemplaza evidencia documental",async()=>{
 const g=group(),r={file:0,start:0,end:0,coords:["GEN.1.1"]},t={kind:"surfaceTranslit",file:0,paragraph:0,markerNode:2,coordinates:r.coords,block:"0:0:0",sourceSha256:"a".repeat(64)},decision=M.decide(t,g,M.descriptor(g),new Map(),[],[],compare),e=M.makeEntry(t,g,decision,await M.sha(P,G.state(g))),layer={byParagraph:new Map([["0:0",[e]]])};assert.equal(e.origin,"derived");const v=await M.apply(P,r,{ordinal:0},{items:[g]},layer);assert.equal(v.items[0].correction.complements[0].origin,"derived");assert.deepEqual(v.items[0].fields,g.fields);await assert.rejects(M.apply(P,r,{ordinal:0},v,layer),/modificado/);assert.throws(()=>M.complement(g,{...e,value:"inventado"}),/reproducible/);
});
test("Aplicación valida inventario antes de publicar y lector identifica romanización",()=>{
 const app=fs.readFileSync(path.join(dir,"recuperacion-cor062-app.js"),"utf8"),reader=fs.readFileSync(path.join(dir,"consulta-cor016-app.js"),"utf8"),render=fs.readFileSync(path.join(dir,"presentacion-cor016.js"),"utf8");assert.match(app,/stats.unresolvedSlots===27779/);assert.ok(app.indexOf("await MASS.verify(P,c,latest,previous,cert);guard()")<app.indexOf("remote.publish"));assert.match(reader,/SNBDA_COR061.apply/);assert.match(reader,/SNBDA_COR062.apply/);assert.match(render,/Romanización grafemática generada/);
});
