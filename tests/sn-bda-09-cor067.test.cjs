"use strict";
const test=require("node:test"),a=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),dir=fs.existsSync(path.join(__dirname,"recuperacion-cor067-core.js"))?__dirname:path.join(__dirname,"../biblioteca-documental/interlineal");
const F=require(path.join(dir,"recuperacion-cor067-fuentes.js")),M=require(path.join(dir,"recuperacion-cor067-core.js"));
test("Alineación local acepta contexto bilateral único pese a variantes en el resto del verso",()=>{
 const m=F.localAlign(["x","a","b","c","d","z"],["q","a","b","c","d","k"]);a.equal(m.get(2).j,2);a.equal(m.get(3).j,3);a.ok(!m.has(1));a.ok(!m.has(4));
 a.equal(F.localAlign(["a","b","c"],["a","b","c"]).size,3);
});
test("Alineación local rechaza duplicados, variantes sin contexto y barreras",()=>{
 a.equal(F.localAlign(["x","a","b","c","z"],["q","a","b","c","a","b","c","r"]).size,0);
 a.equal(F.localAlign(["x","a","b","c","z"],["q","a","","c","r"]).size,0);
 a.equal(F.localAlign(["x","a","b","c","z"],["q","a","b","d","r"]).size,0);
});
test("Tischendorf conserva código explícito, lema, morfología y barrera Qere discrepante",()=>{
 const r=F.parseTisch("MT 1:1.1 C Βίβλος Βίβλος N-NSF 976 βίβλος ! βίβλος\nMT 1:1.2 . αὐτοῦ, αὐτοῦ, P-GSM 846 αὐτός ! αὐτός\nMT 1:1.3 . τοῖς τοὺς T-APM 3588 ὁ ! ὁ","MT").get("1.1");
 a.equal(r[0].code,"G976");a.equal(r[0].morph,"N-NSF");a.equal(r[1].surface,"αὐτοῦ");a.ok(r[2].blocked);a.ok(F.path("MAT",true).url.includes(F.TIS_REF));
});
test("Strong griego explícito y conflicto entre testimonios quedan diferenciados",()=>{
 const t={kind:"strong",file:0,paragraph:0,markerNode:2,coordinates:["MAT.1.1"],sourceSha256:"a".repeat(64),block:"0:0:0"},g={language:"grc",marker:1,markerNode:2,fields:[{kind:"surface",text:"Βίβλος",node:1},{kind:"lemma",text:"βίβλος",node:3}]};
 const w={...F.parseTisch("MT 1:1.1 C Βίβλος Βίβλος N-NSF 976 βίβλος ! βίβλος","MT").get("1.1")[0],exact:true,source:{edition:"Tischendorf-2.8",revision:F.TIS_REF,sha256:"b".repeat(64),alignment:"explicit-segment-local-window",window:3}};
 const d=M.descriptor(g),dict=M.dictIndex({entries:{G976:[{lemma:"βίβλος"}]}}),compare=(c,l)=>c==="G976"&&l==="βίβλος"?"exact":"different";
 a.equal(M.decide(t,g,d,M.indexes(),dict,[],compare,[],[w]).value,"G976");
 a.equal(M.decide(t,g,d,M.indexes(),dict,[],compare,[],[w,{...w,code:"G977"}]).value,undefined);
 a.equal(M.decide(t,g,d,M.indexes(),dict,[],compare,[],[w,{...w,lemma:"λόγος",code:null}]).value,undefined);
});
test("Saldo exacto y continuidad de capa privada y lector",()=>{
 a.equal(Object.values(M.BASE).reduce((x,y)=>x+y),5390);
 const app=fs.readFileSync(path.join(dir,"recuperacion-cor067-app.js"),"utf8"),reader=fs.readFileSync(path.join(dir,"consulta-cor016-app.js"),"utf8"),remote=fs.readFileSync(path.join(dir,"remoto-cor-sync01.js"),"utf8");
 a.match(app,/stats.unresolvedSlots===5390/);a.match(app,/PARENT066.apply/);a.match(app,/MASS.verify\(P,c,latest,prior066,cert\)/);a.match(reader,/SNBDA_COR067.apply/);a.match(remote,/"cor-06-7"/);
});
