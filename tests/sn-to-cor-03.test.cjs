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
 const h=fs.readFileSync("biblioteca-documental/index.html","utf8");assert.match(h,/lector-app\.js\?v=20/);assert.match(h,/lectura\.css\?v=4/);assert.match(h,/glosas-cor02-3\.js\?v=1/);
});
