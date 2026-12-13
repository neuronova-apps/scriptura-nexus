"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs");
const C=require("../biblioteca-documental/textos-originales/correspondencia.js"),L=require("../biblioteca-documental/textos-originales/linguistica.js"),M=require("../biblioteca-documental/textos-originales/lector.js");
const ed=M.edition("GRK_NT_WH_PLUS"),donor=M.edition("TAGNT");
const target={chapter:"1",verse:"2",text:"λόγοςG3056 N-NSM",tokens:[{surface_form:"λόγος",strong_trad:"G3056",morph:"N-NSM"}]};
const source={chapter:"1",verse:"2",text:"λόγος",tokens:[{surface_form:"λόγος",strong_trad:"G3056",gloss_es:"palabra",transliteration:"logos",morph:"N-NSM",morph_system:"TAGNT_Tauber_Robinson",dStrong:"G3056G"}]};
test("exactitud por secuencia y código; no sobreescribir morfología",()=>{const p=C.compare(target,source,ed,donor,"MAT",L);assert.equal(p.status,"verified");assert.equal(p.matches[0].fields.glossEs,"palabra");assert.equal(p.matches[0].fields.morph,undefined);assert.equal(p.matches[0].donor,"TAGNT");assert.equal(target.tokens[0].gloss_es,undefined)});
test("no aceptar diferencias de forma, versificación o Strong",()=>{assert.equal(C.compare(target,{...source,verse:"3"},ed,donor,"MAT",L).status,"reference_unavailable");assert.equal(C.compare(target,{...source,text:"λογον",tokens:[{...source.tokens[0],surface_form:"λογον"}]},ed,donor,"MAT",L).status,"sequence_difference");assert.equal(C.compare(target,{...source,tokens:[{...source.tokens[0],strong_trad:"G3057"}]},ed,donor,"MAT",L).matches[0].status,"strong_difference");assert.equal(C.compare(target,source,M.edition("GRK_OT_PLUS"),donor,"GEN",L).status,"no_parallel")});
test("variantes y omisiones no se transfieren",()=>{assert.equal(C.compare(target,{...source,tokens:[{...source.tokens[0],variants:[{reading:"λόγον"}]}]},ed,donor,"MAT",L).matches[0].status,"variant_reserved");assert.equal(C.compare(target,{...source,omitted:true},ed,donor,"MAT",L).status,"omitted")});
test("Hebrew OT+ recibe solo anotación de la edición paralela y sistema explícito",()=>{const e=M.edition("HEB_OT_PLUS"),d=M.edition("TAHOT"),a={chapter:"1",verse:"1",text:"בקרH1242",tokens:[{surface_form:"בקר",strong_trad:"H1242"}]},b={...a,text:"בקר",tokens:[{surface_form:"בקר",strong_trad:"H1242",morph:"HNcmsa",morph_system:"ETCBC_OSHB"}]};const p=C.compare(a,b,e,d,"GEN",L);assert.equal(p.matches[0].fields.morph[0],"HNcmsa");assert.equal(p.matches[0].fields.system,"ETCBC_OSHB");assert.equal(a.tokens[0].morph,undefined)});
test("coordenadas múltiples se conservan y auditoría no contiene palabras ni códigos",async()=>{const small={...M,edition:id=>({...M.edition(id),books:id==="HEB_OT_PLUS"||id==="TAHOT"?["GEN"]:["MAT"]}),load:async(r,id,book)=>({chapters:new Map([["1",id==="GRK_NT_WH_PLUS"?[target]:id==="TAGNT"?[source,source]:[]]])})};const report=await C.inspect({},small,L);assert.equal(report.complete,true);assert.equal(report.editions[1].counts.reference_ambiguous,1);assert.doesNotMatch(JSON.stringify(report),/λόγος|G3056|palabra"/)});
test("panel y descarga separados de cierre y cobertura",()=>{const h=fs.readFileSync("biblioteca-documental/index.html","utf8"),a=fs.readFileSync("biblioteca-documental/textos-originales/lector-app.js","utf8");assert.match(h,/id="toOpt03Panel"/);assert.match(h,/id="toOpt01Panel"/);assert.match(a,/SN_TO_OPT_03_CORRESPONDENCIA_2\.json/);assert.match(a,/contextBook=null;morphCatalog=null/);assert.match(a,/resetCoverage\(\);resetAudit\(\);clearSelection\(\)/)});

test("normalización de acentos solo para consulta, conserva Strong y morfología",()=>{
 const s={...source,text:"ΛΟΓΟΣ",tokens:[{...source.tokens[0],surface_form:"ΛΟΓΟΣ"}]};
 const r=C.compare(target,s,ed,donor,"MAT",L);assert.equal(r.matches[0].method,"normalized");assert.equal(r.matches[0].fields.glossEs,"palabra");assert.equal(r.matches[0].fields.morph,undefined);
 const wrong={...s,tokens:[{...s.tokens[0],strong_trad:"G3057"}]};assert.equal(C.compare(target,wrong,ed,donor,"MAT",L).matches[0].status,"strong_difference")
});
test("hebreo con vocalización diferente y límites iguales, no asigna morfología a grupo",()=>{
 const e=M.edition("HEB_OT_PLUS"),d=M.edition("TAHOT"),a={chapter:"1",verse:"1",text:"בקרH1242 ארץH776",tokens:[{surface_form:"בקר",strong_trad:"H1242"},{surface_form:"ארץ",strong_trad:"H776"}]},b={...a,text:"בֹּקֶר אֶרֶץ",tokens:[{surface_form:"בֹּקֶר",strong_trad:"H1242",morph:"HNcmsa",morph_system:"ETCBC_OSHB"},{surface_form:"אֶרֶץ",strong_trad:"H776",gloss_en:"land"}]};
 assert.equal(C.compare(a,b,e,d,"GEN",L).matches[0].method,"normalized");
 const merged={...b,text:"בֹּקֶראֶרֶץ",tokens:[{surface_form:"בֹּקֶראֶרֶץ",strong_trad:"H1242",gloss_en:"group"}]};assert.equal(C.compare(a,merged,e,d,"GEN",L).matches[0].status,"sequence_difference");
});
test("anclas de tres palabras únicas en secuencias distintas; no usa similitud ni repetición",()=>{
 const mk=(words)=>({chapter:"1",verse:"2",text:words.map(w=>w[0]).join(" "),tokens:words.map(([surface_form,strong_trad])=>({surface_form,strong_trad,gloss_es:"dato"}))});
 const w=[["αλφα","G1"],["βητα","G2"],["γαμμα","G3"]],a=mk([["δελτα","G4"],...w]),b=mk([...w,["εψιλον","G5"]]);a.tokens.forEach(t=>delete t.gloss_es);
 const r=C.compare(a,b,ed,donor,"MAT",L);assert.equal(r.matches[0].status,"sequence_difference");assert.equal(r.matches[1].method,"local_context");assert.equal(r.matches[3].method,"local_context");
 const repeated=mk([...w,...w]);assert.equal(C.compare(a,repeated,ed,donor,"MAT",L).status,"sequence_difference");
 b.tokens[1].variants=[{reading:"x"}];assert.equal(C.compare(a,b,ed,donor,"MAT",L).status,"sequence_difference")
});
