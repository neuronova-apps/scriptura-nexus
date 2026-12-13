"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),L=require("../biblioteca-documental/textos-originales/linguistica.js");
test("STEP y DOCX: conserva datos sin deducir campos no disponibles",()=>{
 const t=L.tokenDetails({surface_form:"λόγος",dStrong:"G3056G",strong_trad:"G03056",morph:"N-NSM",morph_system:"Robinson_WH",transliteration:"logos",gloss_en:"word",gloss_es:"palabra",variants:[{edition:"NA28",reading:"λόγος"}]});
 assert.equal(t.surface,"λόγος");assert.deepEqual(t.links,["G3056"]);assert.deepEqual(t.extended,["G3056G"]);assert.equal(t.glossEs,"palabra");assert.deepEqual(t.morph,["N-NSM"]);
 const h=L.tokenDetails({surface_form:"אֶרֶץ",strong_original:"H776",strong_trad:"H0776"});
 assert.equal(h.glossEs,"");assert.deepEqual(h.morph,[]);assert.equal(h.transliteration,"");assert.deepEqual(h.links,["H776"]);
 assert.deepEqual(L.codeLinks({dStrong:"G3056G"}),[]);assert.deepEqual(L.codeLinks({strong_trad:"G3056G H9999 H0000 G1;H2"}),["G1","H2"]);
});
test("alineación exacta conserva puntuación, diacríticos y orden lógico RTL",()=>{
 const s="בְּרֵאשִׁית בָּרָא׃",ts=[{surface_form:"בְּרֵאשִׁית"},{surface_form:"בָּרָא"}],r=L.align(s,ts);
 assert.equal(r.aligned,true);assert.equal(r.parts.map(p=>p.text).join(""),s);assert.equal(r.parts.filter(p=>p.token).length,2);
 const g=L.align("Ἐν ἀρχῇ, λόγος.",[{surface_nfc:"Ἐν"},{surface_nfc:"ἀρχῇ"},{surface_nfc:"λόγος"}]);assert.equal(g.aligned,true);assert.equal(g.parts.map(p=>p.text).join(""),"Ἐν ἀρχῇ, λόγος.");
});
test("desplazamientos, variantes, segmentación y formas parciales no provocan alineación inventada",()=>{
 for(const tokens of [[{surface_form:"λόγος"},{surface_form:"Ἐν"}],[{surface_form:"λόγ"}],[{surface_form:"λόγος"},{surface_form:"variante"}],[{surface_form:"λόγος"}]]){
  const r=L.align("Ἐν λόγος",tokens);assert.equal(r.aligned,false);assert.deepEqual(r.parts,[{text:"Ἐν λόγος"}]);assert.equal(r.tokens.length,tokens.length);
 }
 assert.equal(L.align("λόγος",[{surface_form:"λόγ"}]).aligned,false);
 assert.equal(L.align("λόγος",[]).aligned,false);
});
test("variantes conservan valor y testimonio y no infieren identidad editorial",()=>{
 const r=L.variantRows([{edition:"NA28",reading:"λόγος",movement:true},{qere:"א",ketiv:"ב"}]);
 assert.equal(r.rows.length,5);assert.ok(r.rows.some(x=>x.value==="NA28"));assert.ok(r.rows.some(x=>x.value==="true"));assert.equal(L.variantRows(null).rows.length,0);
});
test("morfología se resuelve solamente por sistema y código explícitos no ambiguos",()=>{
 const c={systems:{Robinson_WH:{"N-NSM":{description_es:"sustantivo nominativo singular masculino"}}}};
 assert.deepEqual(L.morphology(c,"Robinson_WH","N-NSM"),["sustantivo nominativo singular masculino"]);
 assert.deepEqual(L.morphology(c,"ETCBC_OSHB","N-NSM"),[]);
 assert.deepEqual(L.morphology([{system:"Robinson_WH",code:"N-NSM",description:"a"},{system:"Robinson_WH",code:"N-NSM",description:"b"}],"Robinson_WH","N-NSM"),[]);
});
test("interfaz acotada al lector original, conserva sesión y enlace Strong existente",()=>{
 const v=fs.readFileSync("biblioteca-documental/textos-originales/lector-app.js","utf8"),h=fs.readFileSync("biblioteca-documental/index.html","utf8");
 assert.match(v,/L\.align\(row\.text,row\.tokens\)/);assert.match(v,/strong\/#"\+new URLSearchParams\(\{buscar:code\}\)/);assert.match(v,/clearSelection\(\);reader\?\.close\(\)/);
 assert.match(v,/guard\(e\);closeWord\(\)/);assert.match(v,/if\(!row\.omitted&&row\.text\.trim\(\)\)/);assert.doesNotMatch(v,/innerHTML|localStorage|sessionStorage|fetch\(/);
 assert.match(h,/linguistica\.js\?v=1/);
});

test("cambio entre las cinco ediciones y español: una apertura del lector por sesión, liberación al cerrar",async()=>{
 const vm=require("node:vm"),M=require("../biblioteca-documental/textos-originales/lector.js");
 class Element{
  constructor(){this.value="";this.children=[];this.hidden=false;this.textContent=""}
  replaceChildren(...xs){this.children=xs;this.value=xs[0]?.value??""}
  append(...xs){this.children.push(...xs)}
  setAttribute(){} remove(){} after(){} focus(){}
 }
 const els=new Map(),get=id=>{if(!els.has(id))els.set(id,new Element());return els.get(id)};
 const doc={getElementById:get,createElement:()=>new Element(),createDocumentFragment:()=>new Element(),createTextNode:text=>({text})};
 let opened=0,closed=0,unlocked=true,docUnlocked=false,reads=[],pending;
 const vault={lock(){docUnlocked=false},isUnlocked:()=>docUnlocked,sessionKey:()=>({})};
 const pack={list:()=>M.editions.flatMap(e=>e.books.map(b=>({path:e.dir+"/"+b+".json.gz"}))),json:async path=>{reads.push(path);const book=path.split("/").pop().split(".")[0];return [{verse_id:book+".1.1",book,chapter_orig:1,verse_orig:1,text_nfc:"λόγος",status:"OK",tokens:[{surface_form:"λόγος"}]}]},close(){closed++}};
 const root={SNTO05:M,SNTO06:L,SNTO04:{openReader:async()=>{opened++;return pack}},SNBDASession:{resume:async()=>{docUnlocked=true;return {expires:Date.now()+100000}}},SNPBibleVault:()=>vault,addEventListener(){}};
 vm.runInNewContext(fs.readFileSync("biblioteca-documental/textos-originales/lector-app.js","utf8"),{window:root,document:doc,Option:class{constructor(text,value){this.text=text;this.value=value}}});
 const view=root.SNTO05View.mount({run:fn=>{pending=fn();return pending},unlocked:()=>unlocked,title:x=>x});
 async function language(v){get("to05Language").value=v;get("to05Language").onchange();await pending}
 async function edition(v){get("to05Edition").value=v;get("to05Edition").onchange();await pending}
 await language("he");await edition("HEB_OT_PLUS");await language("gr");await edition("TAGNT");await edition("GRK_NT_WH_PLUS");await language("es");await language("he");
 assert.equal(opened,1);assert.equal(closed,0);assert.ok(M.editions.every(ed=>reads.some(p=>p.startsWith(ed.dir+"/"))));
 assert.equal(get("to05Original").hidden,false);
 view.reset();assert.equal(closed,1);assert.equal(docUnlocked,false);assert.equal(get("to05Original").hidden,true);
 await language("gr");assert.equal(opened,2);
 unlocked=false;await edition("TAGNT");assert.equal(closed,2);assert.match(get("to05Status").textContent,/sesión común/);
});
