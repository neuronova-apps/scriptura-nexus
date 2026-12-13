"use strict";
(function(root){
 function mount({run,unlocked,title}){
  const $=id=>document.getElementById(id),M=root.SNTO05,store=root.SNTO04,S=root.SNBDASession;
  const docVault=root.SNPBibleVault("documentos-locales-v1");
  let reader=null,data=null,expires=0,epoch=0;
  const node=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el};
  function opts(id,values,preferred){const el=$(id);el.replaceChildren(...values.map(([v,t])=>new Option(t,v)));if(values.some(([v])=>v===preferred))el.value=preferred}
  function clear(){epoch++;reader?.close();reader=null;data=null;expires=0;docVault.lock();$("to05Output").replaceChildren();$("to05Status").textContent="";$("to05Recovery").hidden=true;for(const id of ["to05Edition","to05Book","to05Chapter","to05First","to05Last"])$(id).replaceChildren()}
  function reset(){clear();$("to05Language").value="es";$("to05Spanish").hidden=false;$("to05Original").hidden=true}
  function guard(e){if(e!==epoch||!unlocked()||!docVault.isUnlocked()||Date.now()>=expires)throw Error("La sesión común no está disponible")}
  async function ensure(e){
   if(!unlocked()||e!==epoch)throw Error("La sesión común no está disponible");
   const session=await S?.resume(docVault,"documentos-locales-v1");
   if(!session){clear();$("to05Recovery").hidden=false;throw Error("La sesión documental no está disponible. Utiliza Acceso privado para recuperar la sesión común.")}
   expires=session.expires;guard(e);
   if(!reader){
    $("to05Status").textContent="Comprobando la colección cifrada…";
    reader=await store.openReader(docVault.sessionKey(),()=>guard(e),(n,total)=>{$("to05Status").textContent="Verificando "+n+" de "+total+" recursos…"});
    guard(e);
   }
   return reader
  }
  function chapterRows(){const rows=data?.chapters.get($("to05Chapter").value);if(!rows)throw Error("Capítulo no disponible");return rows}
  function verses(){const values=M.labels(chapterRows()).map(v=>[v,v]);opts("to05First",[["","Capítulo completo"],...values],"");opts("to05Last",[["","Sin rango"],...values],"")}
  function render(){
   const e=M.edition($("to05Edition").value),book=$("to05Book").value,ch=$("to05Chapter").value,rows=M.select(chapterRows(),$("to05First").value,$("to05Last").value);
   const frag=document.createDocumentFragment();frag.append(node("h3",e.label+" · "+title(book)+" "+ch));
   for(const row of rows){
    const item=document.createElement("div");item.className="to05Verse";
    const marker=node("span",row.verse);marker.className="to05VerseLabel";marker.dir="ltr";
    const p=node("p",row.omitted?"":row.text);p.dir=e.language==="he"?"rtl":"ltr";p.lang=e.language==="he"?"he":"grc";
    if(row.omitted||!row.text.trim()){p.textContent=row.omitted?"Omisión editorial registrada.":"Texto no disponible en esta coordenada.";p.lang="es";p.dir="ltr"}
    item.append(marker,p);frag.append(item)
   }
   $("to05Output").replaceChildren(frag);$("to05Status").textContent=rows.length+" registros · Numeración original de la edición.";
  }
  async function chooseBook(e,preferred){data=null;$("to05Output").replaceChildren();const r=await ensure(e);const d=await M.load(r,$("to05Edition").value,$("to05Book").value);guard(e);data=d;opts("to05Chapter",[...d.chapters.keys()].map(c=>[c,c]),preferred);verses();render()}
  async function chooseEdition(e){const r=await ensure(e);const ed=M.edition($("to05Edition").value);const b=M.books(r,ed);opts("to05Book",b.map(c=>[c,title(c)]),b[0]);await chooseBook(e,"1")}
  function action(fn){return run(async()=>{const e=epoch;try{await fn(e)}catch(err){clear();$("to05Status").textContent="No completado: "+err.message;$("to05Recovery").hidden=false}})}
  $("to05Language").onchange=()=>{const lang=$("to05Language").value;clear();$("to05Spanish").hidden=lang!=="es";$("to05Original").hidden=lang==="es";if(lang==="es")return;const list=M.editions.filter(e=>e.language===lang);opts("to05Edition",list.map(e=>[e.id,e.label]),list[0]?.id);action(e=>chooseEdition(e))};
  $("to05Edition").onchange=()=>action(chooseEdition);
  $("to05Book").onchange=()=>action(e=>chooseBook(e,"1"));
  $("to05Chapter").onchange=()=>action(async e=>{await ensure(e);verses();render()});
  $("to05Read").onclick=()=>action(async e=>{await ensure(e);render()});
  $("to05First").onchange=()=>{$("to05Last").value=""};
  for(const [id,delta] of [["to05Prev",-1],["to05Next",1]])$(id).onclick=()=>action(async e=>{await ensure(e);const el=$("to05Chapter"),n=el.selectedIndex+delta;if(n>=0&&n<el.options.length){el.selectedIndex=n;verses();render()}});
  $("to05Retry").onclick=()=>{$("to05Language").onchange()};
  return {reset}
 }
 root.SNTO05View={mount};
})(window);
