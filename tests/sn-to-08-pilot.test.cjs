"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),P=require("../biblioteca-documental/textos-originales/pilot.js");
const mk=(c,v,h,literal=null)=>({edition:"TAHOT",source_id:"TAHOT:GEN."+c+"."+v+"@1#s1",book:"GEN",chapter:String(c),verse:String(v),hebrew_coordinate:h,literal,review:literal===null?"pendiente_traduccion":"pendiente_revision_humana",source:"bloque",reservation:false,references:{}});
const pack=rows=>({schema:P.SCHEMA,rows});
test("coordenadas nativas y hebreas sin desplazamiento",()=>{const a=mk(31,55,"GEN.32.1","A"),b=mk(32,1,"GEN.32.2","B");assert.equal(P.bindBook([a,b],{book:"GEN",chapters:new Map([["31",[{verse:"55"}]],["32",[{verse:"1"}]]])}).get("GEN.31.55").literal,"A");assert.equal(P.bindBook([a,b],{book:"GEN",chapters:new Map([["32",[{verse:"1"},{verse:"2"}]]])}).get("GEN.32.1").literal,"A");assert.throws(()=>P.bindBook([a],{book:"GEN",chapters:new Map([["32",[{verse:"1"},{verse:"2"}]]])}));});
test("importación incremental y conflicto sin sobrescritura",()=>{const a=mk(1,1,"GEN.1.1","A"),b=mk(1,2,"GEN.1.2"),c=mk(1,2,"GEN.1.2","B");assert.equal(P.validate(P.merge(pack([a,b]),pack([a,c]))).translated,2);assert.equal(P.validate(P.merge(pack([a,c]),pack([a,b]))).translated,2);assert.throws(()=>P.merge(pack([a]),pack([mk(1,1,"GEN.1.1","C")])),/distintas/);assert.throws(()=>P.validate(pack([a,a])),/repetida/);});
test("referencia local únicamente cuando coincide el segmento exacto",()=>{const C={positions:()=>[{raw:{items:[{verse_numbers:[],text:"titulo"},{verse_numbers:[1],text:"A"},{verse_numbers:[2,3],text:"B"}]}}],textOf:i=>i.text};assert.deepEqual(P.targetTexts("NBLA",{occurrence_ids:["NBLA:GEN.1@1.1@1#s2"],coordinates:["GEN.1.1"]},{},C),["A"]);assert.equal(P.targetTexts("NBLA",{occurrence_ids:["NBLA:GEN.1@1.1@1#s3"],coordinates:["GEN.1.1"]},{},C),null);assert.deepEqual(P.targetTexts("NBLA",{occurrence_ids:["NBLA:GEN.1@1.2,3@1#s3"],coordinates:["GEN.1.2,3"]},{},C),["B"]);});
test("AES-GCM: autenticación de alteraciones",async()=>{const k=await crypto.subtle.generateKey({name:"AES-GCM",length:256},false,["encrypt","decrypt"]),p=pack([mk(1,1,"GEN.1.1","A")]);const b=await P.seal(k,p);assert.deepEqual(await P.unseal(k,b),p);b[b.length-1]^=1;await assert.rejects(P.unseal(k,b));});

test("TLA: agrupaciones largas legítimas y rechazo de referencias cruzadas",()=>{
 const labels=Array.from({length:72},(_,i)=>String(i+20)).join(",");
 const r=mk(1,20,"GEN.1.20","A");
 const m={status:"AGRUPADA",semantic_reviewed:false,occurrence_ids:["TLA:GEN.1@1."+labels+"@1#s7"],coordinates:["GEN.1."+labels]};
 r.references.TLA=m;assert.ok(m.coordinates[0].length>80);assert.ok(m.occurrence_ids[0].length>180);
 assert.equal(P.validate(pack([r])).translated,1);
 for(const altered of [{...m,coordinates:["EXO.1."+labels]},{...m,coordinates:["GEN.2."+labels]},{...m,occurrence_ids:["TLA:EXO.1@1."+labels+"@1#s7"]},{...m,occurrence_ids:["NBLA:GEN.1@1."+labels+"@1#s7"]},{...m,coordinates:["GEN.1.20"]}]){
  r.references.TLA=altered;assert.throws(()=>P.validate(pack([r])),/Referencia incompatible/);
 }
});

test("la traducción nunca amplía la columna del número del versículo",()=>{
 const css=require("node:fs").readFileSync("biblioteca-documental/textos-originales/lectura.css","utf8");
 assert.match(css,/#to05Output \.to05Verse\{grid-template-columns:max-content minmax\(0,1fr\);align-items:start\}/);
 assert.match(css,/\.to05Verse>\.to05VerseLabel\{grid-column:1;grid-row:1/);
 assert.match(css,/\.to05Verse>p:first-of-type\{grid-column:2;grid-row:1;min-width:0/);
 assert.match(css,/\.to05Verse>\.to08Layers\{grid-column:2;min-width:0;max-width:100%/);
 assert.match(css,/@media\(max-width:640px\)[^\n]*\.to05Verse>\.to08Layers\{grid-column:1\/-1\}/);
});

test("ausencia del complemento local se distingue de traducción pendiente",()=>{
 const src=require("node:fs").readFileSync("biblioteca-documental/textos-originales/pilot.js","utf8");
 assert.match(src,/El complemento español no está instalado en este dispositivo/);
 assert.match(src,/if\(!loaded\|\|!index\)/);
 assert.match(src,/Recuperar traducciones/);
});
