"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const dir=path.join(__dirname,"../biblioteca-documental/interlineal"),G=require(path.join(dir,"recuperacion-cor0533-core.js")),R02=require(path.join(dir,"complementacion-cor014-r02-core.js")),R01=require(path.join(dir,"complementacion-cor014-core.js")),K=require(path.join(dir,"auditoria-cor0531-core.js")),A=require(path.join(dir,"activacion-cor0532-core.js"));
const key=R01.key,compare=(code,lemma)=>code==="H1"&&lemma==="אָב"?"exact":"different",fields=[{kind:"surface",node:1,text:"אָב"},{kind:"lemma",node:2,text:"אָב"},{kind:"morph",node:3,text:"Ncmsa"},{kind:"strong",node:4,text:"1",code:"H1"}],g={marker:1,markerNode:0,language:"he",fields,correction:{}};
const d=G.describe(g,key),t=kind=>({kind,coordinates:["GEN.1.1"],anchorData:d,anchor:G.anchor(d,kind)}),none={status:"none",value:null,witnesses:[]},source=(i)=>({file:i,paragraph:4,sourceSha256:"b".repeat(64),coordinates:["GEN.1."+(i+2)]});
const w=(ed,code="H1",form="אָב",morph="Ncmsa",system="Source")=>({exact:true,variant:false,surface:form,details:{links:[code],analyses:[],morph:[morph],system,transliteration:"ʾāb"},source:{edition:ed,book:"GEN",chapter:"1",verse:"1",verseId:"v1",tokenIndex:2,alignment:"normalized-complete-stream",sha256:"a".repeat(64)}});
test("Identidades y recuento de la fase anterior, sin inclusión de nodos desvinculados",()=>{assert.equal(G.BASE,A.ACT_SHA);assert.equal(Object.values(G.EXPECTED).reduce((a,b)=>a+b,0),32272);assert.equal(G.EXPECTED.surfaceTranslit,13046);assert.equal(G.EXPECTED.strong,14089);assert.equal(G.SCHEMA,"SN-BDA-09-COR-05.3.3-EVIDENCE-1");});
test("Tres coordenadas documentales independientes, no complementos previos ni bloques sin coordenada",()=>{
 const a=G.anchor(d,"surfaceTranslit"),index=G.newIndex([a]),donor={...g,fields:[...fields,{kind:"surfaceTranslit",node:5,text:"ʾāb"}]};
 for(let i=0;i<3;i++)G.observe(index,a,donor,d,"surfaceTranslit",source(i),key,compare);
 let r=G.internal(index,a,["GEN.1.1"]);assert.equal(r.status,"verified");assert.equal(G.decide(t("surfaceTranslit"),r,[],key,compare).status,"verified-active-candidate");
 assert.equal(G.internal(index,a,["GEN.1.2"]).status,"insufficient");
 const old={...g,correction:{complements:[{kind:"surfaceTranslit",value:"incorrect",referenceOnly:false}]}};
 G.observe(index,a,old,d,"surfaceTranslit",source(4),key,compare);
 G.observe(index,a,{...donor,fields:[...fields,{kind:"surfaceTranslit",node:5,text:"wrong"}]},d,"surfaceTranslit",{...source(4),coordinates:[]},key,compare);
 assert.equal(G.internal(index,a,[]).status,"verified");
 G.observe(index,a,{...donor,fields:[...fields,{kind:"surfaceTranslit",node:5,text:"wrong"}]},d,"surfaceTranslit",source(5),key,compare);
 assert.equal(G.decide(t("surfaceTranslit"),G.internal(index,a,[]),[w("TAHOT")],key,compare).status,"reserved");
});
test("Strong no se inventa con una coincidencia ni se añade a una ausencia documentada",()=>{
 const without={...g,fields:fields.filter(x=>x.kind!=="strong")},a=G.describe(without,key),tr={...t("strong"),anchorData:a,anchor:G.anchor(a,"strong")};
 const good=[w("TAHOT"),w("HEB_OT_PLUS")];
 assert.equal(G.decide(tr,none,good,key,compare).value,"H1");
 assert.equal(G.decide(tr,none,[good[0]],key,compare).status,"reserved");
 assert.equal(G.decide(tr,none,[good[0],w("HEB_OT_PLUS","H2")],key,compare).reason,"codigos-auxiliares-contradictorios");
 assert.equal(G.decide({...tr,anchorData:{...a,absence:true}},none,good,key,compare).status,"reserved");
 assert.equal(G.decide({...tr,coordinates:[]},none,good,key,compare).status,"reserved");
 assert.equal(G.decide(tr,none,good.map(x=>({...x,variant:true})),key,compare).status,"reserved");
 assert.equal(G.decide(tr,none,[good[0],{...good[1],source:{...good[1].source,verse:"2"}}],key,compare).status,"reserved");
 assert.equal(G.decide(tr,none,good,()=>"different").status,"reserved");
});
test("El lema debe proceder de testimonios documentales y no solo de un encabezado Strong",()=>{
 const noLemma={...d,lemma:"",lemmaKey:""},tr={...t("lemma"),anchorData:noLemma,anchor:G.anchor(noLemma,"lemma")};
 const i={status:"verified",value:"אָב",witnesses:[source(1),source(2),source(3)]};
 assert.equal(G.decide(tr,none,[w("TAHOT"),w("HEB_OT_PLUS")],key,compare).status,"reserved");
 assert.equal(G.decide(tr,i,[],key,compare).status,"verified-active-candidate");
 assert.equal(G.decide(tr,{...i,value:"זֶה"},[],key,compare).status,"reserved");
});
test("Morfologías de sistemas distintos no se convierten ni sustituyen",()=>{
 const a={...d,morph:""},tr={...t("morph"),anchorData:a,anchor:G.anchor(a,"morph")};
 const left=w("TAHOT","H1","אָב","Ncmsa","X"),right=w("HEB_OT_PLUS","H1","אָב","Ncmsa","Y");
 assert.equal(G.decide(tr,none,[left,right],key,compare).status,"reserved");
 const accepted=G.decide(tr,none,[left,{...right,details:{...right.details,system:"X"}}],key,compare);
 assert.equal(accepted.status,"verified-active-candidate");assert.equal(accepted.system,"X");assert.equal(accepted.origin,"external");
 const i={status:"verified",value:"Ncmsa",witnesses:[source(1),source(2),source(3)]};
 assert.equal(G.decide(tr,i,[],key,compare).status,"reserved");
 assert.equal(G.decide(tr,i,[left],key,compare).origin,"internal");
});
test("El alineador conserva un código contradictorio en la posición de destino",()=>{
 const ts=[{surface:"א",codes:["H1"]},{surface:"ב",codes:["H2"]},{surface:"ג",codes:["H3"]}],tokens=[{surface:"א",links:["H1"]},{surface:"ב",links:["H9"]},{surface:"ג",links:["H3"]}],L={surface:t=>t.surface,tokenDetails:t=>t};
 let a=G.alignOccurrence(ts,tokens,"he",L,R02);
 assert.equal(a.mode,"complete-stream");assert.equal(a.out.get(1).j,1);
 a=G.alignOccurrence(ts,[{surface:"ד",links:["H4"]},...tokens],"he",L,R02);
 assert.equal(a.mode,"local-context");assert.equal(a.out.get(1).j,2);
 a=G.alignOccurrence(ts,[{surface:"ד",links:["H4"]},...tokens,...tokens],"he",L,R02);
 assert.ok(!a.out.has(1));
});
test("La recuperación es una operación estrictamente local y conserva capas y fuentes",()=>{
 const app=fs.readFileSync(path.join(dir,"recuperacion-cor0533-app.js"),"utf8"),html=fs.readFileSync(path.join(dir,"recuperacion-cor0533.html"),"utf8");
 assert.match(html,/connect-src 'none'/);assert.match(html,/activacion-cor0532-core\.js/);assert.match(app,/await ACT\.apply\(/);assert.match(app,/await ACT\.readActive/);assert.match(app,/G3\.verifyBaseline/);assert.match(app,/reportSha256/);assert.doesNotMatch(app,/\bfetch\(|\bT\.(?:seal|add|write|delete)\(|\bC\.(?:seal|write|add|delete)\(|\bP\.save\(|innerHTML|localStorage/);assert.match(app,/correctionActivated:false,noCorpusWrites:true/);assert.doesNotThrow(()=>new vm.Script(app));
});
