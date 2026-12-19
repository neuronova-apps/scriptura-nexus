"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),crypto=require("node:crypto"),fs=require("node:fs"),path=require("node:path");
const dir=fs.existsSync(path.join(__dirname,"recuperacion-cor061-core.js"))?__dirname:path.join(__dirname,"../biblioteca-documental/interlineal");
const M=require(path.join(dir,"recuperacion-cor061-core.js")),G=require(path.join(dir,"recuperacion-cor0533-core.js")),P={sha:b=>crypto.createHash("sha256").update(b).digest("hex")};
const compare=()=>"exact",target=(kind,coordinates=["GEN.1.1"])=>({kind,coordinates}),g=(surface="אָב",translit="av",code="H1")=>({language:"he",marker:1,markerNode:2,fields:[{kind:"surface",text:surface,node:1},{kind:"lemma",text:"אָב",node:3},...(translit?[{kind:"surfaceTranslit",text:translit,node:4}]:[]),...(code?[{kind:"strong",code,node:5}]:[]),{kind:"morph",text:"N",node:6}]});
function witnesses(index,donor,kind,n=5){for(let i=2;i<=n+1;i++)M.observe(index,donor,M.descriptor(donor),kind,{file:i%2,paragraph:i,coordinates:["GEN.1."+i],sourceSha256:"a".repeat(64)},compare)}
test("Transliteración exacta no depende de Strong y no prescinde de marcas",()=>{
 const missing=g("אָב",null,null),d=M.descriptor(missing),index=M.newIndex([M.signature(d,"surfaceTranslit")]);
 witnesses(index,g(),"surfaceTranslit",3);assert.equal(M.decide(target("surfaceTranslit"),d,index,[],compare).value,"av");
 assert.notEqual(M.signature(M.descriptor(g("אָ֖ב")),"surfaceTranslit"),M.signature(d,"surfaceTranslit"));
 witnesses(index,g("אָב","ab"),"surfaceTranslit",3);assert.equal(M.decide(target("surfaceTranslit"),d,index,[],compare).value,undefined);
});
test("Strong recuperado con cinco testigos y lema; no se atribuye código de segmento ni sustituye una ausencia",()=>{
 const d=M.descriptor(g("אָב",null,null)),index=M.newIndex([M.signature(d,"strong")]);witnesses(index,g(),"strong");
 assert.equal(M.decide(target("strong"),d,index,[],compare).value,"H1");
 assert.equal(M.decide(target("strong"),{...d,absence:true},index,[],compare).value,undefined);
 const ws=[{whole:true,exact:true,variant:false,codes:["H2"],source:{edition:"TAHOT",sha256:"a".repeat(64)}}];
 assert.equal(M.decide(target("strong"),d,index,ws,compare).value,undefined);
 const empty=M.newIndex([]);assert.equal(M.decide(target("strong"),d,empty,[{...ws[0],whole:false},{...ws[0],whole:false,source:{...ws[0].source,edition:"HEB_OT_PLUS"}}],compare).value,undefined);
});
test("Dos campos del mismo marcador se aplican juntos sin modificar el original; rechaza duplicados",async()=>{
 const original=g("אָב",null,null),r={file:1,start:0,end:0,coords:["GEN.1.1"]},base={file:1,paragraph:0,markerNode:2,marker:1,language:"he",block:"1:0:0",coordinates:r.coords,stateSha256:await M.sha(P,G.state(original)),sources:[{edition:"LBLA-interlineal"}],origin:"internal",system:"LBLA-interlineal"};
 const es=[{...base,kind:"surfaceTranslit",value:"av"},{...base,kind:"strong",value:"H1"}],layer={byParagraph:new Map([["1:0",es]])};
 const out=await M.apply(P,r,{ordinal:0},{items:[original]},layer);assert.deepEqual(out.items[0].fields,original.fields);assert.equal(out.items[0].correction.complements.length,2);assert.equal(out.items[0].correction.complements[1].code,"H1");assert.equal(original.correction,undefined);await assert.rejects(M.apply(P,r,{ordinal:0},out,layer),/modificado/);
});
test("Publicación solo después de recuperación y verificación, y lector conserva capa previa",()=>{
 const app=fs.readFileSync(path.join(dir,"recuperacion-cor061-app.js"),"utf8"),reader=fs.readFileSync(path.join(dir,"consulta-cor016-app.js"),"utf8");assert.ok(app.indexOf("await MASS.verify(P,c,latest,parent,cert);guard()")<app.indexOf("remote.publish"));assert.match(reader,/SNBDA_COR05332_ACT.apply/);assert.match(reader,/SNBDA_COR061.apply/);assert.match(app,/stats.unresolvedSlots===32059/);
});
