"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const src=fs.readFileSync("biblioteca-documental/textos-originales/lector-app.js","utf8");
class El{constructor(tag){this.tag=tag;this.children=[];this.textContent=""}append(...v){this.children.push(...v)}replaceChildren(...v){this.children=v}}
const node=(tag,text)=>{const x=new El(tag);x.textContent=text;return x};
const render=vm.runInNewContext(src.slice(src.indexOf("  function renderFicha("),src.indexOf("  async function showWord"))+"\nrenderFicha",{node,document:{createElement:t=>new El(t)},URLSearchParams});
const check=vm.runInNewContext(src.slice(src.indexOf("  async function checkCor04("),src.indexOf("  let cor04Report="))+"\ncheckCor04");
const full=e=>[e.textContent,...e.children.map(full)].filter(Boolean).join(" ");
const visible=e=>e.tag==="details"?full(e.children[0]):[e.textContent,...e.children.map(visible)].filter(Boolean).join(" ");
const r=(label,value,source="TAHOT · edición paralela")=>({label,items:[{value,sources:[source]}]});
test("composición explícita: componentes visibles, códigos desplegables, fuente compartida, valores intactos",()=>{
 const f={word:[],links:["H4421"],lexical:[],grammar:[{code:"HTd/Ncfsa",rows:[r("HTd · Categoría","Partícula"),r("HTd · Forma","Artículo definido hebreo"),r("HNcfsa · Categoría","Sustantivo"),r("HNcfsa · Género","Femenino"),r("HNcfsa · Número","Singular")]}],grammarSource:"",technical:[],variants:{rows:[],limited:false},parallelNote:"",resourceNotice:""};
 const before=JSON.stringify(f),el=new El("div");render(el,f);const v=visible(el),all=full(el);
 for(const s of ["Componente 1","Componente 2","Partícula","Artículo definido hebreo","Sustantivo","Femenino","Singular"])assert.ok(v.includes(s),s);
 assert.equal(v.split("TAHOT · edición paralela").length-1,1);assert.ok(!v.includes("HNcfsa"));assert.ok(all.includes("Código: HNcfsa"));assert.equal(JSON.stringify(f),before)
});
test("procedencias distintas y alternativas no se colapsan",()=>{
 const f={word:[r("Glosa contextual en español","a","Uno"),r("Transliteración de la palabra","b","Dos")],links:[],lexical:[],grammar:[{code:"A",rows:[r("Categoría","Verbo")]},{code:"B",rows:[r("Categoría","Sustantivo")]}],grammarSource:"",technical:[],variants:{rows:[],limited:false},parallelNote:"",resourceNotice:""};
 const el=new El("div");render(el,f);assert.ok(visible(el).includes("Uno"));assert.ok(visible(el).includes("Dos"));assert.ok(visible(el).includes("Strong no registrado"));assert.ok(!visible(el).includes("Verbo"));assert.ok(full(el).includes("Sustantivo"))
});
test("comprobación puntual distingue anotación ausente y correspondencia reservada, sin exportar contenido",async()=>{
 const dir="../biblioteca-documental/textos-originales/",M=require(dir+"lector.js"),L=require(dir+"linguistica.js"),C=require(dir+"correspondencia.js");
 const raw=(book,word,code,extra={})=>[{book,verse_id:book+".1.1",chapter_orig:book==="1JN"?"2":"1",verse_orig:"1",text_nfc:word,tokens:[{surface_form:word,...(code?{strong_trad:code}:{}),...extra}]}];
 const data={GRK_OT_PLUS:raw("HAB","λημμα","",{morph:"N-NSN"}),GRK_NT_WH_PLUS:raw("1JN","τεκνια","G5040"),TAGNT:raw("1JN","τεκνία","G5040",{gloss_es:"hijitos",variants:[{reading:"x"}]})};
 const reader={json:async path=>data[M.editions.find(e=>path.startsWith(e.dir+"/")).id]};
 const report=await check(reader,M,L,C);assert.equal(report.complete,true);assert.equal(report.cases[0].strongStatus,"no_strong_in_package_occurrence");assert.equal(report.cases[1].parallel.match,"variant_reserved");
 assert.doesNotMatch(JSON.stringify(report),/λημμα|τεκν|hijitos|G5040/);
 const h=fs.readFileSync("biblioteca-documental/index.html","utf8");assert.match(h,/id="toCor04Verify"/);assert.match(src,/SN_TO_COR_04_VERIFICACION_LOCAL\.json/);
});

test("excepción documentada limitada a una ocurrencia, con coincidencia morfológica y sin variantes",()=>{
 const dir="../biblioteca-documental/textos-originales/",M=require(dir+"lector.js"),L=require(dir+"linguistica.js"),C=require(dir+"correspondencia.js"),F=require(dir+"ficha.js"),G=require(dir+"glosas.js"),E=require(dir+"enriquecimiento.js");
 const ed=M.edition("GRK_NT_WH_PLUS"),donor=M.edition("TAGNT");
 const tokens=Array.from({length:20},(_,i)=>({surface_form:i===0?"τεκνια":i===1?"μου":"λογος",strong_trad:i===0?"G5040":i===1?"G1473":"G3056",morph:i===0?"N-VPN":"N-NSM"}));
 const mk=tokens=>({chapter:"2",verse:"1",text:tokens.map(t=>t.surface_form).join(" "),tokens});
 const a=mk(tokens),z=mk(tokens.map((t,i)=>({...t,...(i===0?{surface_form:"Τεκνία",transliteration:"Teknia",gloss_es:"Hijitos",gloss_en:"Children",dStrong:"G5040G"}:i===1?{surface_form:"σου",strong_trad:"G4675"}:{})})));
 const before=JSON.stringify(a),r=C.compare(a,z,ed,donor,"1JN",L),m=r.matches[0];
 assert.equal(m.method,"documented_occurrence");assert.deepEqual(m.fields,{transliteration:"Teknia",glossEs:"Hijitos"});assert.equal(JSON.stringify(a),before);
 assert.equal(G.resolve(L.tokenDetails(a.tokens[0]),ed,m,donor).status,"parallel");
 const f=F.build(a.tokens[0],ed,L,E,{},m,donor);assert.ok(f.word.some(x=>x.items.some(i=>i.value==="Hijitos")));assert.match(f.parallelNote,/cotejada documentalmente/);
 assert.notEqual(C.compare(a,z,ed,donor,"MAT",L).matches[0]?.method,"documented_occurrence");
 for(const patch of [{morph:"N-NSN"},{strong_trad:"G5041"},{variants:[{reading:"x"}]}]){const wrong=mk(z.tokens.map((t,i)=>i===0?{...t,...patch}:t));assert.notEqual(C.compare(a,wrong,ed,donor,"1JN",L).matches[0]?.method,"documented_occurrence")}
});
test("Habacuc: el sufijo morfológico adherido no constituye Strong perdido",async()=>{
 const dir="../biblioteca-documental/textos-originales/",M=require(dir+"lector.js"),L=require(dir+"linguistica.js"),C=require(dir+"correspondencia.js");
 const h=[{book:"HAB",verse_id:"HAB.1.1",chapter_orig:"1",verse_orig:"1",text_nfc:"τοG3588 T-NSN λημμαN-NSN",tokens:[{surface_form:"το",strong_trad:"G3588",morph:"T-NSN"},{surface_form:"λημμαN-NSN",strong_trad:null,morph:null}]}];
 const reader={json:async path=>{if(path.includes("/HAB."))return h;throw Error("not included")}};
 const report=await check(reader,M,L,C);assert.equal(report.cases[0].packageSurfaceIncludesMorphology,true);assert.equal(report.cases[0].packageOccurrences,1);assert.equal(report.cases[0].strongStatus,"no_strong_in_package_occurrence");assert.equal(report.cases[0].projectedAnnotations[0].morphology,true);
});
