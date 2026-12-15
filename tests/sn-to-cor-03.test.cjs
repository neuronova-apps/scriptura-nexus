"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const src=fs.readFileSync("biblioteca-documental/textos-originales/lector-app.js","utf8");
const body=src.slice(src.indexOf("  function renderFicha("),src.indexOf("  async function showWord"));
class El{
 constructor(tag){this.tag=tag;this.children=[];this.textContent="";this.className=""}
 append(...v){this.children.push(...v)}
 replaceChildren(...v){this.children=v}
}
const node=(tag,t)=>{const x=new El(tag);x.textContent=t;return x};
const render=vm.runInNewContext(body+"\nrenderFicha",{node,document:{createElement:t=>new El(t)},URLSearchParams});
const full=e=>[e.textContent,...e.children.map(full)].filter(Boolean).join(" ");
const visible=e=>e.tag==="details"?full(e.children[0]):[e.textContent,...e.children.map(visible)].filter(Boolean).join(" ");
const find=(e,p)=>p(e)?e:e.children.map(x=>find(x,p)).find(Boolean);
const row=(label,value,source="Fuente")=>({label,items:[{value,sources:[source]}]});
const fixture=(spanish)=>({word:[row("Glosa contextual en inglés","English gloss"),row("Lema registrado","lemma"),row("Transliteración de la palabra","translit"),spanish],links:["H1961"],lexical:[{code:"H1961",rows:[row("Lema de referencia","reference"),row("Transliteración del lema","ref translit"),row("Definición léxica en español","definición extensa ".repeat(12))],extra:[row("Definición léxica en inglés","lexical English")],alternatives:false}],grammar:[{code:"CODE",rows:[row("Categoría gramatical","Verbo"),row("Tiempo","Perfecto"),row("Campo especializado","special grammar")]}],grammarSource:"TAHOT",technical:[row("Código morfológico","CODE")],variants:{rows:[{label:"Lectura",value:"variant data"}],limited:false},parallelNote:"parallel evidence",resourceNotice:"resource warning"});
test("orden español primero en los cinco perfiles y conservación íntegra de datos",()=>{
 const models=[row("Glosa orientativa en español","sea / haya"),row("Glosa orientativa en español","sea / haya","TAHOT · edición paralela"),row("Glosa contextual en español","No registrada",""),row("Glosa contextual en español","engendró"),row("Glosa contextual en español (edición paralela)","engendró","TAGNT")];
 for(const model of models){
  const f=fixture(model),before=JSON.stringify(f),el=new El("div");render(el,f);const all=full(el),v=visible(el);
  assert.ok(v.indexOf(model.label)<v.indexOf("Transliteración de la palabra"));assert.ok(v.indexOf("Transliteración de la palabra")<v.indexOf("Strong"));
  for(const value of ["English gloss","lexical English","special grammar","variant data","parallel evidence","definición extensa ".repeat(12)]){assert.ok(all.includes(value));assert.ok(!v.includes(value))}
  assert.ok(v.includes("Verbo"));assert.ok(v.includes("Perfecto"));assert.ok(v.includes("resource warning"));assert.equal(find(el,x=>x.tag==="a").href,"strong/#buscar=H1961");assert.equal(JSON.stringify(f),before)
 }
});
test("explicación gramatical independiente, definición corta íntegra y alternativas sin selección",()=>{
 const f=fixture(row("Explicación gramatical","Marcador de objeto directo"));
 f.lexical[0].rows[2]=row("Definición léxica en español","ser, existir");
 const el=new El("div");render(el,f);assert.ok(visible(el).includes("Marcador de objeto directo"));assert.ok(visible(el).includes("ser, existir"));assert.ok(!visible(el).includes("Glosa orientativa"));
 f.lexical[0].alternatives=true;f.grammar.push({code:"OTHER",rows:[row("Categoría gramatical","Sustantivo")]});render(el,f);
 assert.ok(!visible(el).includes("ser, existir"));assert.ok(full(el).includes("ser, existir"));assert.ok(!visible(el).includes("Sustantivo"));assert.ok(!visible(el).includes("Verbo"));assert.ok(full(el).includes("Sustantivo"));
});
test("sin información no se fabrican datos; versiones de presentación actualizadas",()=>{
 const f={word:[row("Glosa contextual en español","No registrada","")],links:[],lexical:[],grammar:[],grammarSource:"",technical:[],variants:{rows:[],limited:false},parallelNote:"",resourceNotice:""};
 const el=new El("div");render(el,f);assert.ok(visible(el).includes("No registrada"));assert.ok(visible(el).includes("No hay morfología"));assert.ok(!find(el,x=>x.tag==="details"));assert.ok(!find(el,x=>x.tag==="a"));
 const h=fs.readFileSync("biblioteca-documental/index.html","utf8");assert.match(h,/lector-app\.js\?v=09466-cor01-w/);assert.match(h,/lectura\.css\?v=pilot5/);assert.match(h,/glosas-cor02-3\.js\?v=1/);
});

test("vista de lectura: una sección técnica, sin lemas repetidos y con reservas lingüísticas visibles",()=>{
 const f=fixture(row("Glosa orientativa en español (TAGNT; no cotejada en LXX)","sin forma"));
 f.word.push(row("Lema complementario","ἀκατασκεύαστος","OpenScriptorium"));
 f.lexical[0].rows=[row("Lema de referencia","ἀκατασκεύαστος","TFLSJ"),row("Definición léxica en español","sin preparar","TFLSJ")];
 f.lexical[0].extra.push(row("Clasificación léxica (código)","INTERNAL-CLASS"));
 f.technical.push(row("Sistema morfológico","INTERNAL-SYSTEM"),row("Estado de correspondencia LXX","INTERNAL-MATCH"),row("Observación morfológica","Concordancia femenina en el contexto"));
 f.grammar.push({code:"OTHER",rows:[row("Código registrado (sin descripción)","RAW-CODE")]});
 f.lxxMismatch="G1065";
 const before=JSON.stringify(f),el=new El("div");render(el,f);const v=visible(el),all=full(el);
 for(const s of ["sin forma","no cotejada en LXX","sin preparar","discrepancia con el lema","Concordancia femenina","Fuentes y datos técnicos"])assert.ok(v.includes(s),s);
 assert.equal(v.split("ἀκατασκεύαστος").length-1,1);
 assert.equal(v.split("Fuentes y datos técnicos").length-1,1);
 for(const s of ["INTERNAL-CLASS","INTERNAL-SYSTEM","INTERNAL-MATCH","RAW-CODE","parallel evidence"]) {assert.ok(!v.includes(s),s);assert.ok(all.includes(s),s)}
 assert.ok(!find(el,x=>x.tag==="a"));assert.ok(v.includes("Variantes textuales registradas"));assert.equal(JSON.stringify(f),before)
});
test("definiciones breves inequívocas de varias referencias quedan visibles sin fusionar fuentes",()=>{
 const f=fixture(row("Glosa contextual en español","No registrada",""));
 f.lexical[0].rows=[row("Definición léxica en español","primera acepción","Fuente A")];
 f.lexical.push({code:"H1962",rows:[row("Definición léxica en español","segunda acepción","Fuente B")],extra:[],alternatives:false});
 const el=new El("div");render(el,f);assert.ok(visible(el).includes("primera acepción"));assert.ok(visible(el).includes("segunda acepción"));assert.ok(visible(el).includes("Fuente A"));assert.ok(visible(el).includes("Fuente B"));
 f.lexical[1].alternatives=true;render(el,f);assert.ok(!visible(el).includes("segunda acepción"));assert.ok(full(el).includes("segunda acepción"))
});
