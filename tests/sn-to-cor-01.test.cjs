"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs");
const C=require("../biblioteca-documental/textos-originales/tagnt-lectura.js"),L=require("../biblioteca-documental/textos-originales/linguistica.js"),M=require("../biblioteca-documental/textos-originales/lector.js");
const token=(surface_form,i)=>({surface_form,strong_trad:"G"+(i+1),variants:[{edition:"witness"}]});
test("anotación extra no impide seleccionar palabras inequívocas; conserva texto y token",()=>{
 const s="α β, γ.",ts=["α","δ","β","γ"].map(token),before=JSON.stringify(ts),r=C.partial(s,ts,L);
 assert.equal(r.linked,3);assert.equal(r.unmatched.length,1);assert.equal(r.unmatched[0],ts[1]);assert.equal(r.parts.map(p=>p.text).join(""),s);assert.equal(JSON.stringify(ts),before)
});
test("repetición y orden alternativo ambiguos no se eligen arbitrariamente",()=>{
 let r=C.partial("α β",["α","α","β"].map(token),L);assert.equal(r.linked,1);assert.equal(r.parts.filter(p=>p.token)[0].text,"β");
 r=C.partial("α β",["β","α"].map(token),L);assert.equal(r.linked,0);assert.equal(r.unmatched.length,2)
});
test("NFC sí, semejanza ortográfica no; palabras parciales no se insertan",()=>{
 const s="λο\u0301γος β",ts=["λόγος","γ"].map(token),r=C.partial(s,ts,L);assert.equal(r.linked,1);assert.equal(r.unmatchedWords,1);assert.equal(r.parts.map(p=>p.text).join(""),s);
 assert.equal(C.partial("λόγος",[token("λογος",0)],L).linked,0);assert.equal(C.partial("λόγος",[token("λόγ",0)],L).linked,0)
});
test("se aplica solo a TAGNT no alineado; los motores OPT y las demás ediciones no cambian",()=>{
 const ts=["α","δ","β"].map(token),s="α β",e=M.edition("TAGNT");assert.equal(L.project(s,ts,e).aligned,false);assert.equal(C.presentation(s,ts,e,L).linked,2);
 for(const ed of M.editions.filter(x=>x.id!=="TAGNT"))assert.equal(C.presentation(s,ts,ed,L),null);
 assert.equal(C.presentation("α",[ts[0]],e,L),null)
});
test("auditoría no exporta palabras, códigos ni variantes; muestra coordenadas y recuentos",async()=>{
 const m={edition:id=>({...M.edition(id),books:["2JN"]}),load:async()=>({chapters:new Map([["1",[{chapter:"1",verse:"9",text:"α β",tokens:["α","δ","β"].map(token)}]]])})};
 const r=await C.audit({},m,L);assert.equal(r.complete,false);assert.equal(r.fullyLinkedAfter,1);assert.equal(r.recoveredLinks,2);assert.equal(r.changedText,0);assert.equal(r.reservedAnnotations,1);assert.equal(r.samples[0].verse,"9");assert.doesNotMatch(JSON.stringify(r),/α|β|δ|G1|witness/)
});
test("panel técnico, lectura parcial y ficha conservada",()=>{
 const h=fs.readFileSync("biblioteca-documental/index.html","utf8"),a=fs.readFileSync("biblioteca-documental/textos-originales/lector-app.js","utf8");
 assert.match(h,/id="toCor01Panel"/);assert.match(h,/tagnt-lectura\.js\?v=1/);assert.match(a,/SN_TO_COR_01_TAGNT\.json/);assert.match(a,/recovered\.parts\.map/);assert.match(a,/recovered\?recovered\.unmatched:aligned\.tokens/);assert.match(a,/F\.build\(token,ed,L,E,R,match,donor\)/)
});
