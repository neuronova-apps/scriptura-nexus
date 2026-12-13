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
 assert.match(v,/L\.project\(row\.text,row\.tokens,\{\.\.\.e,book,chapter:ch,verse:row\.verse\}\)/);assert.match(v,/strong\/#"\+new URLSearchParams\(\{buscar:code\}\)/);assert.match(v,/clearSelection\(\);reader\?\.close\(\)/);
 assert.match(v,/guard\(e\);closeWord\(\)/);assert.match(v,/if\(!row\.omitted&&row\.text\.trim\(\)\)/);assert.doesNotMatch(v,/innerHTML|localStorage|sessionStorage|fetch\(/);
 assert.match(h,/linguistica\.js\?v=8/);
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

test("DOCX griego: separa anotaciones, incluso número sin prefijo",()=>{
 const ed={id:"GRK_OT_PLUS"},raw="λογοςG3056 N-NSM καιG2532 CONJ την3588 T-ASF γηνG1065 N-ASF";
 const tokens=[{surface_form:"λογος",strong_trad:"G3056",morph:"N-NSM"},{surface_form:"και",strong_trad:"G2532",morph:"CONJ"},{surface_form:"την3588",morph:"T-ASF"},{surface_form:"γην",strong_trad:"G1065",morph:"N-ASF"}];
 const r=L.project(raw,tokens,ed);
 assert.equal(r.mode,"docx-annotated");assert.equal(r.aligned,true);assert.equal(r.structured,true);
 assert.equal(r.parts.map(p=>p.text).join(""),"λογος και την γην");
 assert.deepEqual(L.codeLinks(r.tokens[0]),["G3056"]);assert.equal(r.tokens[2].strong_original,"3588");assert.deepEqual(L.codeLinks(r.tokens[2]),[]);
 assert.equal(r.tokens[2].morph,"T-ASF");assert.equal(tokens[2].surface_form,"την3588");
});
test("DOCX hebreo y WH: Strong explícito y signos preservados",()=>{
 const h=L.project("אֶרֶץH776 בַּיִתH1004׃",[],{id:"HEB_OT_PLUS"});
 assert.equal(h.aligned,true);assert.equal(h.parts.map(p=>p.text).join(""),"אֶרֶץ בַּיִת׃");assert.deepEqual(L.codeLinks(h.tokens[1]),["H1004"]);
 const w=L.project("λόγος G3056 N-NSM, γῆ G1093 N-NSF.",[],{id:"GRK_NT_WH_PLUS"});
 assert.equal(w.parts.map(p=>p.text).join(""),"λόγος, γῆ.");assert.deepEqual(L.codeLinks(w.tokens[1]),["G1093"]);
 assert.equal(w.tokens[0].morph_system,"Robinson_WH");
});
test("no quitar anotaciones desconocidas, números sin evidencia ni reasignar variantes",()=>{
 for(const x of ["λόγος3588","λόγοςG3056 UNKNOWN","λόγοςG3056 N-NSM 123","λόγοςH3056 N-NSM"]){const r=L.project(x,[],{id:"GRK_OT_PLUS"});assert.equal(r.mode,"separate");assert.equal(r.parts[0].text,x)}
 const r=L.project("λόγοςG3056 N-NSM",[{surface_form:"λόγος",strong_trad:"G123",gloss_es:"incorrecto"}],{id:"GRK_OT_PLUS"});
 assert.equal(r.conflicts,1);assert.equal(L.tokenDetails(r.tokens[0]).glossEs,"");assert.deepEqual(L.codeLinks(r.tokens[0]),["G3056"]);
 const s=L.project("λόγοςG3056 N-NSM",[],{id:"TAGNT"});assert.equal(s.mode,"separate");
});

test("Greek OT+: mezcla de Strong y morfología sin Strong, incluso unida a la palabra",()=>{
 const raw="καιG2532 CONJ διεχωρισενV-AAI-3S οG3588 T-NSM θεοςG2316 N-NSM";
 const r=L.project(raw,[{surface_form:"και",strong_trad:"G2532"},{surface_form:"διεχωρισενV-AAI-3S",morph:"V-AAI-3S"},{surface_form:"ο",strong_trad:"G3588"},{surface_form:"θεος",strong_trad:"G2316"}],{id:"GRK_OT_PLUS"});
 assert.equal(r.aligned,true);assert.equal(r.structured,true);
 assert.equal(r.parts.map(p=>p.text).join(""),"και διεχωρισεν ο θεος");
 assert.equal(r.tokens[1].morph,"V-AAI-3S");assert.deepEqual(L.codeLinks(r.tokens[1]),[]);
});
test("Greek OT+: adjetivo sin Strong y palabra verbal con morfología separada",()=>{
 const r=L.project("ηG3588 T-NSF γηG1065 N-NSF ακατασκευαστοςA-NSM καιG2532 CONJ ειπεν V-AAI-3S",[],{id:"GRK_OT_PLUS"});
 assert.equal(r.aligned,true);assert.equal(r.parts.map(p=>p.text).join(""),"η γη ακατασκευαστος και ειπεν");
 assert.equal(r.tokens[2].morph,"A-NSM");assert.equal(r.tokens[4].morph,"V-AAI-3S");
 assert.deepEqual(L.codeLinks(r.tokens[2]),[]);
});
test("palabras sin ninguna anotación, mezcla WH y hebreo; se conservan signos",()=>{
 const g=L.project("και ειπενV-AAI-3S θεοςG2316 N-NSM.",[],{id:"GRK_NT_WH_PLUS"});
 assert.equal(g.aligned,true);assert.equal(g.parts.map(p=>p.text).join(""),"και ειπεν θεος.");
 assert.deepEqual(L.codeLinks(g.tokens[0]),[]);assert.equal(g.tokens[1].morph,"V-AAI-3S");
 const h=L.project("אֶרֶץH776 וְ בַּיִתH1004׃",[],{id:"HEB_OT_PLUS"});
 assert.equal(h.aligned,true);assert.equal(h.parts.map(p=>p.text).join(""),"אֶרֶץ וְ בַּיִת׃");
});
test("solo morfología sin Strong: no se inventa número; correspondencia estructurada se conserva",()=>{
 const x=L.project("ειπενV-AAI-3S",[{surface_form:"ειπεν",strong_trad:"G2036",gloss_es:"decir"}],{id:"GRK_OT_PLUS"});
 assert.equal(x.aligned,true);assert.deepEqual(L.codeLinks(x.tokens[0]),["G2036"]);assert.equal(x.tokens[0].gloss_es,"decir");
 const y=L.project("ειπενV-AAI-3S",[],{id:"GRK_OT_PLUS"});assert.equal(y.aligned,true);assert.deepEqual(L.codeLinks(y.tokens[0]),[]);
});

test("WH: variantes con corchetes antes de Strong conservadas sin etiquetas",()=>{
 const ed={id:"GRK_NT_WH_PLUS",language:"gr"};
 const raw="καιG2532 CONJ | [ου]G3739 R-GSM | ουG3739 R-GSM | ετεκενG5088 V-2AAI-3S";
 const r=L.project(raw,[],ed);
 assert.equal(r.aligned,true);assert.equal(r.parts.map(p=>p.text).join(""),"και | [ου] | ου | ετεκεν");
 assert.equal(r.tokens.length,4);assert.deepEqual(L.codeLinks(r.tokens[1]),["G3739"]);assert.deepEqual(L.readingIssues(raw,[],ed,r),[]);
});
test("WH: cierre de corchete y variantes múltiples",()=>{
 const ed={id:"GRK_NT_WH_PLUS",language:"gr"};
 const raw="| [ο]G3588 T-NSM | οG3588 T-NSM | ιωσηφG2501 N-PRI";
 const r=L.project(raw,[{surface_form:"ο"},{surface_form:"ο"},{surface_form:"ιωσηφ"}],ed);
 assert.equal(r.structured,true);assert.equal(r.parts.map(p=>p.text).join(""),"| [ο] | ο | ιωσηφ");
 assert.deepEqual(L.readingIssues(raw,[],ed,r),[]);
});
test("diagnóstico de la salida detecta etiquetas y escritura inesperada",()=>{
 const ed={id:"GRK_NT_WH_PLUS",language:"gr"};
 assert.ok(L.readingIssues("λόγοςG3056 UNKNOWN",[],ed).includes("ANOTACION_VISIBLE"));
 assert.ok(L.readingIssues("λόγος UNKNOWN",[],ed).includes("LETRAS_LATINAS_EN_LECTURA"));
 assert.ok(L.readingIssues("λόγος",[],{id:"HEB_OT_PLUS",language:"he"}).includes("SIN_ESCRITURA_ESPERADA"));
});

test("STEP: segmentación literal completa y equivalencia canónica, sin reconstruir ni invertir palabras",()=>{
 const gr={id:"TAGNT",language:"gr"},he={id:"TAHOT",language:"he"};
 const source="καὶ λόγος",tokens=[{surface_form:"καὶ"},{surface_form:"λό"},{surface_form:"γος"}];
 const x=L.project(source,tokens,gr);assert.equal(x.mode,"segmented");assert.equal(x.parts.map(p=>p.text).join(""),source);
 const s="α\u0301",y=L.project(s,[{surface_form:"ά"}],gr);assert.equal(y.mode,"segmented");assert.equal(y.parts[0].text,s);
 const h=L.project("וְבַיִת",[{surface_form:"וְ"},{surface_form:"בַיִת"}],he);assert.equal(h.aligned,true);
 assert.equal(L.project(source,[{surface_form:"λόγος"},{surface_form:"καὶ"}],gr).aligned,false);
 assert.equal(L.project(source,[{surface_form:"καὶ"},{surface_form:"λό"}],gr).aligned,false);
});
test("diagnóstico no exporta texto, Strong, glosa o formas",()=>{
 const source="λόγοςG3056 PRIVATE_SENTINEL",tokens=[{surface_form:"λόγος",gloss_es:"PRIVATE_SENTINEL"}],ed={id:"GRK_OT_PLUS",language:"gr"};
 const d=L.diagnostic(source,tokens,ed,L.project(source,tokens,ed));
 assert.doesNotMatch(JSON.stringify(d),/λόγος|PRIVATE_SENTINEL|3056/);assert.equal(d.tokenCount,1);
});

test("Hebrew OT+: regresión de signos hebreos adyacentes a Strong",()=>{
 const ed={id:"HEB_OT_PLUS",language:"he"},raw="אֶרֶץ־H776 בַּיִת׃H1004 אֵת׀H853";
 const r=L.project(raw,[{surface_form:"אֶרֶץ־",strong_trad:"H776"},{surface_form:"בַּיִת׃",strong_trad:"H1004"},{surface_form:"אֵת׀",strong_trad:"H853"}],ed);
 assert.equal(r.aligned,true);assert.equal(r.structured,true);
 assert.equal(r.parts.map(p=>p.text).join(""),"אֶרֶץ־ בַּיִת׃ אֵת׀");
 assert.deepEqual(L.readingIssues(raw,[],ed,r),[]);
});
test("Greek OT+: conserva localizador explícito de versificación y no lo toma como código",()=>{
 const ed={id:"GRK_OT_PLUS",language:"gr"},raw="[28:23a] λόγοςG3056 N-NSM γῆG1093 N-NSF";
 const r=L.project(raw,[{surface_form:"[28:23a]"},{surface_form:"λόγος",strong_trad:"G3056"},{surface_form:"γῆ",strong_trad:"G1093"}],ed);
 assert.equal(r.aligned,true);assert.equal(r.structured,true);assert.equal(r.parts.map(p=>p.text).join(""),"[28:23a] λόγος γῆ");
 assert.deepEqual(L.readingIssues(raw,[],ed,r),[]);
});
test("Greek WH+: puntuación antes de código, morfología explícita y anotación desconocida",()=>{
 const ed={id:"GRK_NT_WH_PLUS",language:"gr"},raw="λόγος,G3056 N-NSM ἀπ’G575 PREP γῆG1093 N:NSF";
 const r=L.project(raw,[{surface_form:"λόγος"},{surface_form:"ἀπ"},{surface_form:"γῆ",morph:"N:NSF"}],ed);
 assert.equal(r.aligned,true);assert.equal(r.parts.map(p=>p.text).join(""),"λόγος, ἀπ’ γῆ");assert.equal(r.tokens[2].morph,"N:NSF");
 assert.deepEqual(L.readingIssues(raw,[],ed,r),[]);
 assert.equal(L.project("λόγοςG3056 UNKNOWN",[],ed).mode,"separate");
});
test("diagnóstico separa escritura hebrea, griega y latina sin revelar formas",()=>{
 const ed={id:"HEB_OT_PLUS",language:"he"},raw="אֶרֶץH776";
 const d=L.diagnostic(raw,[],ed,L.project(raw,[],ed));assert.match(d.sourceShape,/^H+L#$/);assert.doesNotMatch(JSON.stringify(d),/776|אֶרֶץ/);
});

test("Greek OT+: referencia con sufijo griego no se confunde con una palabra",()=>{
 const ed={id:"GRK_OT_PLUS",language:"gr"},raw="[28:23α] λόγοςG3056 N-NSM [28:23β] γῆG1093 N-NSF";
 const tokens=[{surface_form:"[28:23α]"},{surface_form:"λόγος",strong_trad:"G3056"},{surface_form:"[28:23β]"},{surface_form:"γῆ",strong_trad:"G1093"}];
 const r=L.project(raw,tokens,ed);assert.equal(r.aligned,true);assert.equal(r.structured,true);
 assert.equal(r.parts.map(p=>p.text).join(""),"[28:23α] λόγος [28:23β] γῆ");
 assert.equal(r.tokens.length,2);assert.deepEqual(L.readingIssues(raw,tokens,ed,r),[]);
});
test("WH+: localizador parentético se mantiene; número aislado no se elimina",()=>{
 const ed={id:"GRK_NT_WH_PLUS",language:"gr"},raw="(13:13) λόγοςG3056 N-NSM";
 const r=L.project(raw,[],ed);assert.equal(r.aligned,true);assert.equal(r.parts.map(p=>p.text).join(""),"(13:13) λόγος");
 assert.equal(L.project("λόγοςG3056 N-NSM 123",[],ed).aligned,false);
});
test("localizador no se consume entre palabra y anotación",()=>{
 const ed={id:"GRK_OT_PLUS",language:"gr"},raw="λόγος[1:2α]G3056 N-NSM";
 const r=L.project(raw,[],ed);assert.equal(r.aligned,false);assert.equal(r.parts.map(p=>p.text).join(""),raw);
});

test("SN-TO-07.5: varios análisis de una palabra preservan cada código y morfología",()=>{
 const ed={id:"GRK_NT_WH_PLUS",language:"gr"};
 const r=L.project("λόγοςG3056 N-NSM G3057 N-ASM καιG2532 COND",[],ed);
 assert.equal(r.aligned,true);assert.equal(r.parts.map(p=>p.text).join(""),"λόγος και");
 assert.deepEqual(L.codeLinks(r.tokens[0]),["G3056","G3057"]);
 assert.deepEqual(L.tokenDetails(r.tokens[0]).morph,["N-NSM","N-ASM"]);
 assert.deepEqual(L.tokenDetails(r.tokens[0]).analyses,[{sourceCode:"G3056",code:"G3056",morph:"N-NSM"},{sourceCode:"G3057",code:"G3057",morph:"N-ASM"}]);
});
test("SN-TO-07.5: Zacarías conserva encabezado editorial separado y no generaliza la excepción",()=>{
 const raw="λόγοςG3056 N-NSM The Vision of the Lord",ed={id:"GRK_OT_PLUS",language:"gr",book:"ZEC"};
 const r=L.project(raw,[],ed);assert.equal(r.aligned,true);assert.equal(r.parts.map(p=>p.text).join(""),"λόγος");assert.equal(r.editorialHeading,"The Vision of the Lord");assert.deepEqual(L.readingIssues(raw,[],ed,r),[]);
 assert.equal(L.project(raw,[],{...ed,book:"GEN"}).aligned,false);
});
test("SN-TO-07.5: residuo RTF solo en la coordenada documentada",()=>{
 const raw="2'ecבקרH1242",ed={id:"HEB_OT_PLUS",language:"he",book:"PSA",chapter:"59",verse:"17"};
 const r=L.project(raw,[],ed);assert.equal(r.aligned,true);assert.equal(r.parts.map(p=>p.text).join(""),"בקר");assert.deepEqual(L.codeLinks(r.tokens[0]),["H1242"]);
 assert.equal(L.project(raw,[],{...ed,verse:"18"}).aligned,false);
});
test("SN-TO-07.5: formas morfológicas de la fuente conservadas literalmente",()=>{
 for(const morph of ["V-ùMI-2P","V] PAPGP","VF FAI3P","RI","GSM","COND"]){
  const r=L.project("λόγοςG3056 "+morph,[],{id:"GRK_OT_PLUS",language:"gr"});
  assert.equal(r.aligned,true);assert.equal(r.tokens[0].morph,morph);
 }
});
