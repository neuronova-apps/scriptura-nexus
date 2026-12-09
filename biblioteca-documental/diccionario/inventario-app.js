"use strict";
(function(){
 const $=id=>document.getElementById(id),M=window.SNBDA07Inventory,E=window.SNBDA07Extraction,L=window.SNBDA07Links;
 let report=null,busy=false,records=[],matches=[],page=0;
 const names={lexham:"Diccionario Bíblico Lexham",thematic:"Índice temático de Strong",unidentified:"Obra no identificada",ambiguous:"Identidad ambigua",error:"No examinado"};
 function reset(){$("sessionIntro").textContent="Selecciona los diccionarios originales para iniciar la consulta de esta sesión.";$("download").disabled=true;report=null;records=[];matches=[];page=0;$("lookup").hidden=true;$("searchStatus").textContent="";$("searchResults").replaceChildren();$("searchPages").hidden=true;$("results").replaceChildren()}
 $("files").onchange=()=>{if(busy)return;reset();$("status").textContent=$("files").files.length+" archivos seleccionados."};
 $("check").onclick=async()=>{
  if(busy)return;reset();const files=[...$("files").files];if(!files.length){$("status").textContent="Selecciona los HTML originales.";return}
  if(files.length>150){$("status").textContent="Selecciona hasta 150 HTML.";return}
  busy=true;$("files").disabled=$("check").disabled=true;
  try{
   const rows=[],parsed=[],seen=new Set();
   for(const [i,file] of files.entries()){
    $("status").textContent="Comprobando archivo "+(i+1)+" de "+files.length+"…";
    try{
     if(!/\.html?$/i.test(file.name)||file.size>32*1024*1024)throw Error("Formato o tamaño no admitido.");
     const bytes=await file.arrayBuffer(),sha256=[...new Uint8Array(await crypto.subtle.digest("SHA-256",bytes))].map(x=>x.toString(16).padStart(2,"0")).join("");
     let text=new TextDecoder("utf-8").decode(bytes);
     if(text.includes("\ufffd"))text=new TextDecoder("windows-1252").decode(bytes);
     // Inert template: never attach imported content to the live document.
     const template=document.createElement("template");template.innerHTML=text;
     template.content.querySelectorAll("script,style,iframe,object,embed,link,meta,noscript").forEach(x=>x.remove());
     const meta=M.inspectDocument(template.content),row={name:file.name,bytes:file.size,sha256,...meta};
     if(["lexham","thematic"].includes(meta.work)&&!seen.has(sha256)){const result=E.parse(template.content,meta.work);row.extraction=E.summarize(result);result.file=file.name;parsed.push(result);seen.add(sha256)}
     rows.push(row)
    }catch{rows.push({name:file.name,bytes:file.size,work:"error"})}
   }
   report=M.summarize(rows);report.schema="SN-BDA-07-EXTRACCION-1";report.version="093";report.extraction=E.reconcile(parsed);records=E.catalog(parsed);report.reconciliation=E.diagnose(records);report.references=L.audit(records);const out=$("results");
   function add(tag,text,parent=out){const e=document.createElement(tag);e.textContent=text;parent.append(e);return e}
   add("h2","Resultado de la comprobación");
   add("p",report.counts.lexham+" de 60 HTML de Lexham · "+report.counts.thematic+" de 4 HTML temáticos (archivos únicos por huella).");
   add("p",report.counts.unidentified+" sin identificar · "+report.counts.ambiguous+" ambiguos · "+report.counts.error+" no examinados · "+report.duplicateFiles.length+" duplicados exactos.");
   add("p","Los encabezados detectados son candidatos estructurales, no artículos editoriales únicos. El informe conserva la clasificación individual.");
   add("h2","Extracción estructural");for(const w of ["lexham","thematic"]){const t=report.extraction[w];add("h3",names[w]);add("p",t.occurrences+" encabezados estructurados · "+t.distinctExact+" registros distintos por contenido exacto · "+t.exactRepeated+" repeticiones exactas de contenido.");add("p",t.distinctTitles+" títulos distintos · "+t.sharedTitles+" títulos compartidos por registros diferentes · "+t.subsections+" subsecciones detectadas en registros distintos.");add("p",t.unassignedParagraphs+" párrafos conservados como fragmentos sin asignación · "+t.filesWithoutHeadings+" archivos sin encabezados reconocidos.")}add("p","No se fusionan artículos por título ni se atribuyen fragmentos a un artículo sin evidencia. Los recuentos de contenido exacto no certifican identidad editorial. Esta comprobación no almacena ni exporta textos.");
   const diagnostic=add("details","");add("summary","Conciliación de registros y fragmentos",diagnostic);for(const w of ["lexham","thematic"]){const d=report.reconciliation[w];add("h3",names[w],diagnostic);add("p",d.sameTitleGroups+" grupos con título compartido · "+d.whitespaceOnlyPairs+" pares equivalentes al normalizar espacios/Unicode · "+d.wholeBlockPrefixPairs+" pares con prefijo completo de bloques · "+d.otherSameTitlePairs+" otros pares; son candidatos, no fusiones.",diagnostic);add("p",d.separatorOnlyFragments+" grupos de separadores · "+d.unassignedContentFragments+" grupos con contenido sin asignar en "+d.filesWithUnassignedContent+" archivos.",diagnostic)}
   const refs=add("details","");add("summary","Correspondencia de referencias bíblicas",refs);const rc=report.references;add("p",rc.linked+" referencias compatibles con el lector · "+rc["outside-canon"]+" de libros no incluidos en el mapa de 66 libros · "+rc["unsupported-range"]+" rangos no convertidos · "+rc.invalid+" referencias no válidas. Recuentos por destino distinto dentro de cada registro; no verifican equivalencia de versificación.",refs);
   const details=add("details","");add("summary","Archivos comprobados",details);
   for(const r of report.files)add("p",r.name+" · "+names[r.work]+(r.primaryCandidates===undefined?"":" · "+r.primaryCandidates+" encabezados candidatos"),details);
   $("download").disabled=false;$("lookup").hidden=!records.length;if(records.length){$("manage").open=false;$("sessionIntro").textContent="Diccionarios preparados para esta sesión. Puedes consultar términos y referencias bíblicas."}$("status").textContent="Comprobación local terminada. Puedes consultar los registros de esta sesión y descargar el informe."
  }finally{busy=false;$("files").disabled=$("check").disabled=false}
 };

 function makeLink(label,href){const a=document.createElement("a");a.textContent=label;a.href=href;a.target="_blank";a.rel="noopener noreferrer";return a}
 function renderSearch(){
  const out=$("searchResults");out.replaceChildren();
  const slice=matches.slice(page*20,page*20+20);
  $("searchPages").hidden=matches.length<=20;$("prev").disabled=page===0;$("next").disabled=(page+1)*20>=matches.length;$("position").textContent=matches.length?(page*20+1)+"–"+Math.min((page+1)*20,matches.length)+" de "+matches.length:"";
  for(const r of slice){
   const card=document.createElement("article"),h=document.createElement("h3"),source=document.createElement("p"),detail=document.createElement("details"),summary=document.createElement("summary");
   h.textContent=r.title||"Fragmento sin título asignado";source.textContent=names[r.work];summary.textContent="Leer contenido original";detail.append(summary);
   // Build plain text nodes only; never attach original markup, scripts or links.
   detail.addEventListener("toggle",()=>{if(!detail.open||detail.childNodes.length>1)return;for(const b of r.blocks){const p=document.createElement(b.kind==="subsection"?"h4":"p");p.textContent=b.text;p.dir="auto";detail.append(p);if(b.images.length){const note=document.createElement("p");note.textContent="Imagen referenciada en el original (no disponible en esta consulta).";detail.append(note)}}const refs=L.collect(r);if(refs.length){const d=document.createElement("details"),s=document.createElement("summary");s.textContent="Referencias bíblicas";d.append(s);for(const ref of refs){const p=document.createElement("p");if(ref.state==="linked")p.append(makeLink(ref.label,ref.href));else p.textContent=ref.label+" (conservada en el original; enlace local no disponible)";d.append(p)}detail.append(d)}const searches=L.searches(r.title);if(searches.length){const actions=document.createElement("div");actions.className="actions";for(const x of searches)actions.append(makeLink(x.label,x.href));detail.append(actions);const p=document.createElement("p");p.textContent="Estas opciones realizan búsquedas por el término; no establecen equivalencias léxicas.";detail.append(p)}});
   card.append(h,source,detail);out.append(card)
  }
 }
 $("lookup").onsubmit=e=>{e.preventDefault();if(busy)return;page=0;matches=E.search(records,$("term").value,$("work").value,$("mode").value);$("searchStatus").textContent=$("term").value.trim()?matches.length+" resultados en la colección de esta sesión.":"Escribe un término para buscar.";renderSearch()};
 for(const id of ["term","work","mode"])$(id).addEventListener(id==="term"?"input":"change",()=>{matches=[];page=0;$("searchStatus").textContent="";renderSearch()});
 $("prev").onclick=()=>{if(page>0){page--;renderSearch()}};$("next").onclick=()=>{if((page+1)*20<matches.length){page++;renderSearch()}};
 $("download").onclick=()=>{if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="SN_BDA_07_extraccion_diccionarios.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
})();
