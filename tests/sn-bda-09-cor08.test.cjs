"use strict";
const test=require("node:test"),a=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),dir=fs.existsSync(path.join(__dirname,"recuperacion-cor08-core.js"))?__dirname:path.join(__dirname,"../biblioteca-documental/interlineal");
const F=require(path.join(dir,"recuperacion-cor08-fuentes.js")),M=require(path.join(dir,"recuperacion-cor08-core.js")),K=require(path.join(dir,"auditoria-cor0531-core.js"));
const row=(ref,form,tags,grammar,expanded)=>[ref,form,"","",tags,grammar,"","","","","",expanded].join("\t");
const g=(surface,lemma,morph)=>({id:"a",language:"he",marker:1,markerNode:2,fields:[{kind:"surface",text:surface,node:1},{kind:"lemma",text:lemma,node:3},...(morph?[{kind:"morph",text:morph,node:4}]:[])]});
const target={kind:"strong",file:0,paragraph:0,markerNode:2,coordinates:["GEN.1.1"],sourceSha256:"a".repeat(64),block:"0:0:0"};
const dict=M.dictIndex({entries:{H7225:[{lemma:"רֵאשִׁית"}],H5921:[{lemma:"עַל"}],H3651:[{lemma:"כֵּן"}]}}),compare=(c,l)=>c==="H7225"?"exact":"different";
const raw=row("Gen.1.1#01=L","בְּ/רֵאשִׁ֖ית","H9003/{H7225G}","HR/Ncfsa","H9003=ב=in/{H7225G=רֵאשִׁית=beginning}");
test("TAHOT original mantiene el código extendido del afijo, raíz y morfología",()=>{
 const t=F.parseTAHOT(raw,new Set(["GEN.1.1"])).get("GEN.1.1");a.equal(t.length,2);a.equal(t[0].affix,true);a.equal(t[0].code,null);a.equal(t[1].code,"H7225");a.equal(t[1].morph,"HNcfsa");
 a.equal(F.parseTAHOT(raw.replace("#01=L","#01=Q"),new Set(["GEN.1.1"])).get("GEN.1.1")[0].blocked,true);
});
test("Reconoce afijo explícito sin inventar Strong y conserva código de raíz",()=>{
 const t=F.parseTAHOT(raw,new Set(["GEN.1.1"])).get("GEN.1.1"),a1=g("בְּ","בְּ","P"),a2={...g("רֵאשִׁית","רֵאשִׁית"),id:"b"};
 const hits=F.tahotEvidence(t,[{...a1,surface:"בְּ"},{...a2,surface:"רֵאשִׁית"}],new Set(["a","b"]),"b".repeat(64));
 const d=M.rawStepDecision(target,a1,M.descriptor(a1,true),dict,[],compare,[],hits.get("a"));a.equal(d.value,M.STEP_CLASS);
 const v=M.complement(a1,M.makeEntry(target,a1,d,"a".repeat(64)));a.equal(K.assess(v,{}).slots.strong,"documentedAbsence");a.deepEqual(v.fields,a1.fields);
 const d2=M.rawStepDecision(target,a2,M.descriptor(a2,true),dict,[],compare,[],hits.get("b"));a.equal(d2.value,"H7225");
 a.equal(M.rawStepDecision(target,a1,M.descriptor(a1,true),dict,[],compare,[{code:"H1"}],hits.get("a")),null);
});
test("Expresión compuesta conserva ambos Strong, sin asignar arbitrariamente uno",()=>{
 const txt=[row("Gen.1.1#01=L","עַל","{H5921A}","HR","{H5921A=עַל=upon}"),row("Gen.1.1#02=L","כֵּן","{H3651}","HTm","{H3651=כֵּן=so}")].join("\n"),t=F.parseTAHOT(txt,new Set(["GEN.1.1"])).get("GEN.1.1"),x={...g("עַל־כֵּן","עַל־כֵּן"),surface:"עַל־כֵּן"};
 const w=F.tahotEvidence(t,[x],new Set(["a"]),"b".repeat(64)).get("a"),d=M.rawStepDecision(target,x,M.descriptor(x,true),dict,[],compare,[],w);a.equal(d.value,M.COMPOUND_CLASS);
 const v=M.complement(x,M.makeEntry(target,x,d,"a".repeat(64)));a.deepEqual(v.correction.absence.componentCodes,["H5921","H3651"]);
 const m=M.rawStepDecision({...target,kind:"morph"},x,M.descriptor(x,true),dict,[],compare,[],w);a.equal(m.value,"HR/HTm");
});
test("Saldo exacto, fuente nueva y conservación de cadena acumulativa",()=>{
 a.equal(Object.values(M.BASE).reduce((x,y)=>x+y),4537);
 const app=fs.readFileSync(path.join(dir,"recuperacion-cor08-app.js"),"utf8"),reader=fs.readFileSync(path.join(dir,"consulta-cor016-app.js"),"utf8");a.match(app,/openTAHOT/);a.match(app,/MASS.verify\(P,c,latest,prior07,cert\)/);a.match(app,/result.length\+reservations.length===4537/);a.match(reader,/SNBDA_COR08.apply/);
});
