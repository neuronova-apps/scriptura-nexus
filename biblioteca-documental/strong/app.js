"use strict";
(()=>{
 const $=id=>document.getElementById(id), M=window.SNBDAStrong;
 let manifest=null,cache=new Map(),results=[],page=0,busy=false;
 const make=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e};
 const status=t=>$("status").textContent=t;
 async function json(path){const r=await fetch(path);if(!r.ok)throw Error("No se pudo cargar el diccionario.");return r.json()}
 async function load(lang){
  if(!manifest)manifest=await json("datos/manifest.json");
  const wanted=lang==="all"?["H","G"]:[lang];
  for(const p of wanted)if(!cache.has(p)){
   const files=manifest.files.filter(f=>f.prefix===p);
   const chunks=await Promise.all(files.map(f=>json("datos/"+f.file)));
   const entries=chunks.flatMap(x=>Object.entries(x));
   if(entries.length!==manifest.counts[p]||new Set(entries.map(x=>x[0])).size!==entries.length||entries.some(([k,v])=>!k.startsWith(p)||!v.lemma))throw Error("No se pudo comprobar el diccionario.");
   cache.set(p,entries)
  }
  return wanted.flatMap(p=>cache.get(p));
 }
 function render(){
  const out=$("results");out.replaceChildren();const start=page*20;
  for(const [code,v] of results.slice(start,start+20)){
   const card=make("article");card.className="lex-card";
   const heading=make("h3",v.lemma);heading.dir="auto";heading.lang=code[0]==="G"?"grc":"he";card.append(heading);
   const meta=make("p",code+" · "+(code[0]==="G"?"Griego":"Hebreo/arameo"));meta.className="lex-meta";card.append(meta);
   const dl=make("dl");
   for(const [label,value] of [["Transliteración",v.xlit||v.translit],["Pronunciación (según la edición)",v.pron],["Significado (inglés)",v.strongs_def],["Origen de la palabra (inglés)",v.derivation],["Traducciones en la KJV (inglés)",v.kjv_def]])if(value&&String(value).trim()){dl.append(make("dt",label),make("dd",String(value).trim()))}
   if(!v.strongs_def||!v.strongs_def.trim())dl.append(make("dt","Significado"),make("dd","No disponible en esta entrada de la edición."));
   card.append(dl);const a=make("a","Buscar este número en mis documentos");a.href="../libros/#buscar="+encodeURIComponent(code);card.append(a);out.append(card);
  }
  $("pages").hidden=results.length<=20;$("prev").disabled=page===0;$("next").disabled=start+20>=results.length;$("position").textContent=results.length?(start+1)+"–"+Math.min(start+20,results.length)+" de "+results.length:"";
 }
 async function run(){
  if(busy)return;const term=$("term").value.trim(),lang=$("language").value;
  if(!term){results=[];page=0;render();status("Escribe un número Strong, una palabra original o una transliteración.");return}
  busy=true;$("search").disabled=true;$("term").disabled=true;$("language").disabled=true;results=[];page=0;render();status("Consultando…");
  try{const entries=await load(lang);results=M.search(entries,term,lang);render();status(results.length?results.length+(results.length===1?" entrada encontrada.":" entradas encontradas."):"No se encontró una entrada en esta edición clásica. Comprueba el número o el idioma.")}
  catch{status("No se pudo cargar el diccionario. Vuelve a pulsar Consultar.")}
  finally{busy=false;$("search").disabled=false;$("term").disabled=false;$("language").disabled=false}
 }
 $("lookup").addEventListener("submit",e=>{e.preventDefault();run()});
 $("prev").onclick=()=>{if(page>0){page--;render();$("results").scrollIntoView({block:"start"})}};
 $("next").onclick=()=>{if((page+1)*20<results.length){page++;render();$("results").scrollIntoView({block:"start"})}};
 for(const id of ["term","language"])$(id).addEventListener("input",()=>{results=[];page=0;render();status("Pulsa Consultar para buscar.")});
 const q=new URLSearchParams(location.hash.slice(1)).get("buscarIngles");if(q){$("englishEdition").open=true;$("term").value=q;run()}
})();
