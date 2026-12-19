"use strict";
const test=require("node:test"),a=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),dir=fs.existsSync(path.join(__dirname,"recuperacion-cor066-core.js"))?__dirname:path.join(__dirname,"../biblioteca-documental/interlineal");
const M=require(path.join(dir,"recuperacion-cor066-core.js")),F=require(path.join(dir,"recuperacion-cor066-fuentes.js")),K=require(path.join(dir,"auditoria-cor0531-core.js"));
const hg=(surface,lemma,morph,code)=>({language:"he",marker:1,markerNode:2,fields:[{kind:"surface",text:surface,node:1},...(lemma?[{kind:"lemma",text:lemma,node:3}]:[]),...(morph?[{kind:"morph",text:morph,node:4}]:[]),...(code?[{kind:"strong",code,node:5}]:[])]});
const t={kind:"strong",file:0,paragraph:0,markerNode:2,coordinates:["GEN.1.1"],sourceSha256:"a".repeat(64),block:"0:0:0"},compare=(c,l)=>c==="H7225"&&l==="רֵאשִׁית"?"exact":"different";
const witness=(w,edition="OSHB")=>({...w,exact:true,source:{edition,revision:edition==="OSHB"?F.HB_REF:F.GNT_REF,sha256:"b".repeat(64),alignment:"explicit-segment-full-stream",symbol:w.symbol,segments:w.segments,segment:w.segment,morph:w.morph,code:w.code}});
test("OSHB conserva prefijo simbólico, número Strong y sistema de morfología de cada segmento",()=>{
 const ws=F.hbWord("בְּ/רֵאשִׁ֖ית","b/7225","HR/Ncfsa","01xeN");a.equal(ws.length,2);a.equal(ws[0].code,null);a.equal(ws[0].symbol,"b");a.equal(ws[1].code,"H7225");a.equal(ws[1].morph,"HNcfsa");
 a.equal(F.hbWord("בְּ/אָב","b/1","HR","x"),null);a.equal(F.hbWord("אָב","9999","HNcmsa","x"),null);
});
test("Prefijo ligado clasificado sin Strong inventado, con rechazo si existe código",()=>{
 const g=hg("בְּ","בְּ","P"),d=M.descriptor(g),w=witness(F.hbWord("בְּ/רֵאשִׁ֖ית","b/7225","HR/Ncfsa","01xeN")[0]),dict=M.dictIndex({});
 const e=M.decide(t,g,d,M.indexes(),dict,[],compare,[],w);a.equal(e.origin,"classification");const v=M.complement(g,M.makeEntry(t,g,e,"a".repeat(64)));a.equal(K.assess(v,{}).definition,"noIndependentCode");a.deepEqual(v.fields,g.fields);
 a.equal(M.prefixEvidence(d,w,M.dictIndex({entries:{H1:[{lemma:"בְּ"}]}}),[]),false);a.equal(M.prefixEvidence(d,w,dict,[{whole:true,exact:true,variant:false,codes:["H1"]}]),false);
});
test("Strong y morfología de fuente externa solo en el segmento correspondiente",()=>{
 const g=hg("רֵאשִׁ֖ית","רֵאשִׁית",null),d=M.descriptor(g),w=witness(F.hbWord("בְּ/רֵאשִׁ֖ית","b/7225","HR/Ncfsa","01xeN")[1]),dict=M.dictIndex({entries:{H7225:[{lemma:"רֵאשִׁית"}]}});
 const e=M.decide(t,g,d,M.indexes(),dict,[],compare,[],w);a.equal(e.value,"H7225");const m=M.decide({...t,kind:"morph"},g,d,M.indexes(),dict,[],compare,[],w);a.equal(m.value,"HNcfsa");a.equal(m.system,"OSHM");
 a.equal(M.decide({...t,kind:"morph"},g,d,M.indexes(),dict,[],compare,[],{...w,exact:false}).value,undefined);
});
test("MorphGNT interpreta esquema y añade lema de ocurrencia griega exacta",()=>{
 const data=F.parseGreek("010101 N- ----NSF- Βίβλος Βίβλος βίβλος βίβλος","61"),w=witness(data.get("1.1")[0],"MorphGNT"),g={language:"grc",marker:1,markerNode:2,fields:[{kind:"surface",text:"Βίβλος",node:1}]};
 const v=M.decide({...t,kind:"lemma"},g,M.descriptor(g),M.indexes(),M.dictIndex({}),[],()=> "different",[],w);a.equal(v.value,"βίβλος");
 a.throws(()=>F.parseGreek("010101 N- bad X Y Z X","61"));a.ok(F.path("MAT").url.includes(F.GNT_REF));a.ok(F.path("DAN").url.includes(F.HB_REF));
});
test("Fuentes públicas aisladas de credencial, lectura acumulativa y saldo",()=>{
 const app=fs.readFileSync(path.join(dir,"recuperacion-cor066-app.js"),"utf8"),reader=fs.readFileSync(path.join(dir,"consulta-cor016-app.js"),"utf8"),src=fs.readFileSync(path.join(dir,"recuperacion-cor066-fuentes.js"),"utf8");a.match(app,/stats.unresolvedSlots===5760/);a.match(app,/publicSources.evaluate/);a.match(src,/credentials:"omit"/);a.match(reader,/SNBDA_COR066.apply/);a.ok(app.indexOf("await MASS.verify(P,c,latest,final065,cert);guard()")<app.indexOf("remote.publish"));
});
