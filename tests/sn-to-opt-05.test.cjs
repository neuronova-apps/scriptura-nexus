"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const dir="biblioteca-documental/textos-originales/";
const M=require("../"+dir+"lector.js"),L=require("../"+dir+"linguistica.js"),E=require("../"+dir+"enriquecimiento.js"),C=require("../"+dir+"correspondencia.js"),F=require("../"+dir+"ficha.js");
class Element{
 constructor(tag=""){this.tag=tag;this.value="";this.children=[];this.hidden=false;this.attrs={};this.textContent="";this.parent=null}
 append(...xs){for(const x of xs){if(x instanceof Element)x.parent=this;this.children.push(x)}}
 replaceChildren(...xs){for(const x of this.children)if(x instanceof Element)x.parent=null;this.children=[];this.append(...xs);this.value=xs[0]?.value??""}
 setAttribute(k,v){this.attrs[k]=String(v)}
 after(x){if(this.parent){const p=this.parent;p.children.splice(p.children.indexOf(this)+1,0,x);x.parent=p}}
 remove(){if(this.parent){const p=this.parent;p.children=p.children.filter(x=>x!==this);this.parent=null}}
 focus(){this.focused=true}
}
function walk(x){return [x,...(x.children||[]).flatMap(walk)]}
function words(x){return walk(x).map(v=>v.textContent||v.text||"").filter(Boolean).join(" ")}
function row(book,he,inline,tag){
 const surface=he?"ארץ":"λόγος",code=he?"H776":"G3056",morph=he?"HNcmsa":"N-NSM";
 const donor={surface_form:surface,strong_trad:code,transliteration:he?"erets":"logos",gloss_en:he?"land":"word",...(he?{}:{gloss_es:"palabra"}),morph,morph_system:he?"ETCBC_OSHB":"TAGNT_Tauber_Robinson"};
 const token=tag?donor:{surface_form:surface,strong_trad:code,...(he?{}:{morph})};
 const text=inline?surface+code+(he?"":" "+morph):surface;
 return {book,verse_id:book+".1.1",chapter_orig:"1",verse_orig:"1",text_nfc:text,tokens:[token]}
}
test("integración del lector: cinco ediciones, ficha única, complemento automático y cierre de sesión",async()=>{
 const els=new Map(),get=id=>{if(!els.has(id))els.set(id,new Element(id));return els.get(id)};
 const doc={getElementById:get,createElement:tag=>new Element(tag),createDocumentFragment:()=>new Element("fragment"),createTextNode:text=>({text})};
 let opened=0,closed=0,locked=true,pending,publicReads=0,spanishReads=0,bookReads=[],resumes=0;
 const R={classic:{H776:{lemma:"ארץ",strongs_def:"land"},G3056:{lemma:"λόγος",strongs_def:"word"}},step:{},status:{classic:"available",step:"available",stepMorph:"available"}};
 const spanish={H776:[{lemma:"ארץ",text:"tierra"}],G3056:[{lemma:"λόγος",text:"palabra"}]};
 const catalog={ETCBC_OSHB:{"HNcmsa":{description_es:"Sustantivo"}},TAGNT_Tauber_Robinson:{"N-NSM":{description_es:"Sustantivo nominativo"}},Robinson_WH:{"N-NSM":{description_es:"Sustantivo nominativo"}},Greek_OT_Robinson_like:{"N-NSM":{description_es:"Sustantivo nominativo"}}};
 const pack={list:()=>M.editions.flatMap(ed=>ed.books.map(book=>({path:ed.dir+"/"+book+".json.gz"}))),json:async p=>{if(p.includes("morphology_catalog"))return catalog;const ed=M.editions.find(x=>p.startsWith(x.dir+"/")),book=p.split("/").pop().split(".")[0];bookReads.push(ed.id);return [row(book,ed.language==="he",!["TAHOT","TAGNT"].includes(ed.id),["TAHOT","TAGNT"].includes(ed.id))]},close(){closed++}};
 const vault={lock(){locked=true},isUnlocked:()=>!locked,sessionKey:()=>({})};
 const root={SNTO05:M,SNTO06:L,SNTOOPT02:E,SNTOOPT03:C,SNTOOPT04:F,SNTOOPT01:{publicResources:async()=>{publicReads++;return {...R,status:{...R.status}}},spanishResource:async()=>{spanishReads++;return spanish}},SNStrongES:{validate:x=>x},SNTO04:{openReader:async()=>{opened++;return pack}},SNBDASession:{resume:async()=>{resumes++;if(resumes>1)throw Error("No debe volver a autenticar durante la lectura");locked=false;return {mode:"trusted"}}},SNPBibleVault:()=>vault,fetch(){throw Error("unexpected network")},addEventListener(){}};
 vm.runInNewContext(fs.readFileSync(dir+"lector-app.js","utf8"),{window:root,document:doc,URLSearchParams,Option:class{constructor(text,value){this.text=text;this.value=value}}});
 const view=root.SNTO05View.mount({run:fn=>{pending=fn();return pending},unlocked:()=>true,title:x=>x});
 for(const ed of M.editions){
  get("to05Language").value=ed.language;get("to05Language").onchange();await pending;
  get("to05Edition").value=ed.id;get("to05Edition").onchange();await pending;
  const out=get("to05Output"),b=walk(out).find(x=>x.className==="to06Word");assert.ok(b,ed.id);
  b.onclick();await pending;
  const panels=walk(out).filter(x=>x.className==="to06Analysis");assert.equal(panels.length,1,ed.id+" · "+get("to05Status").textContent);
  const p=panels[0],s=words(p);
  for(const label of ["Palabra y significado en el pasaje","Información léxica de referencia","Análisis gramatical","Definición léxica en español","Fuentes y datos técnicos"])assert.ok(s.includes(label),ed.id+" "+label);
  assert.equal(b.attrs["aria-pressed"],"true");
  assert.equal(s.includes("edición paralela"),["HEB_OT_PLUS","GRK_NT_WH_PLUS"].includes(ed.id),ed.id);
  assert.equal(s.includes("Glosa contextual en español No registrada"),ed.id==="GRK_OT_PLUS",ed.id);
  assert.equal(s.includes("Glosa orientativa en español"),ed.language==="he",ed.id);
  assert.doesNotMatch(s,/Cargando información complementaria/);
  assert.ok(walk(p).some(x=>x.tag==="a"&&x.href?.startsWith("strong/#buscar=")));
  const close=walk(p).find(x=>x.textContent==="Cerrar análisis");assert.ok(close);close.onclick();
  assert.equal(walk(out).filter(x=>x.className==="to06Analysis").length,0);assert.equal(b.attrs["aria-pressed"],"false");
 }
 assert.equal(resumes,1);assert.equal(opened,1);assert.equal(publicReads,1);assert.equal(spanishReads,1);assert.ok(M.editions.every(ed=>bookReads.includes(ed.id)));
 // An ordinary chapter failure must not close the reader or reset the edition.
 const prior=get("to05Output").children.slice(),edition=get("to05Edition").value;
 get("to05Chapter").value="no-existe";get("to05Chapter").onchange();await pending;
 assert.equal(locked,false);assert.equal(closed,0);assert.equal(resumes,1);assert.equal(get("to05Edition").value,edition);
 assert.deepEqual(get("to05Output").children,prior);assert.match(get("to05Status").textContent,/No completado/);
 get("to05Chapter").value="1";get("to05Chapter").onchange();await pending;assert.equal(closed,0);assert.equal(resumes,1);
 view.reset();assert.equal(closed,1);assert.equal(locked,true);assert.equal(get("to05Output").children.length,0);
});
test("cierre: las anotaciones no se convierten en texto ni se transfieren entre corpus no homólogos",()=>{
 const ed=M.edition("GRK_OT_PLUS"),t={surface_form:"λόγος",strong_trad:"G3056",morph:"N-NSM",morph_system:"Greek_OT_Robinson_like",variants:[{reading:"λόγον"}]},before=JSON.stringify(t);
 const f=F.build(t,ed,L,E,{spanish:{G3056:[{lemma:"λόγος",text:"palabra"}]}},{status:"verified",donor:"TAGNT",method:"normalized",fields:{glossEs:"mensaje"}},M.edition("TAGNT"));
 assert.equal(JSON.stringify(t),before);assert.equal(f.parallelNote,"");assert.equal(f.word.find(x=>x.label==="Glosa contextual en español").items[0].value,"No registrada");assert.ok(f.variants.rows.length);
});

test("el lector persistente no mantiene condiciones de caducidad de la sesión anterior",()=>{const a=fs.readFileSync(dir+"lector-app.js","utf8");assert.doesNotMatch(a,/\bexpires\b|Date\.now\(/);assert.match(a,/if\(!docVault\.isUnlocked\(\)\)/)});
