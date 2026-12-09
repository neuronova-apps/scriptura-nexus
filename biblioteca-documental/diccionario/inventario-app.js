"use strict";
(function(){
 const $=id=>document.getElementById(id),M=window.SNBDA07Inventory,E=window.SNBDA07Extraction;
 let report=null,busy=false;
 const names={lexham:"Diccionario Bíblico Lexham",thematic:"Índice temático de Strong",unidentified:"Obra no identificada",ambiguous:"Identidad ambigua",error:"No examinado"};
 function reset(){$("download").disabled=true;report=null;$("results").replaceChildren()}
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
     if(["lexham","thematic"].includes(meta.work)&&!seen.has(sha256)){const result=E.parse(template.content,meta.work);row.extraction=E.summarize(result);parsed.push(result);seen.add(sha256)}
     rows.push(row)
    }catch{rows.push({name:file.name,bytes:file.size,work:"error"})}
   }
   report=M.summarize(rows);report.schema="SN-BDA-07-EXTRACCION-1";report.version="091";report.extraction=E.reconcile(parsed);const out=$("results");
   function add(tag,text,parent=out){const e=document.createElement(tag);e.textContent=text;parent.append(e);return e}
   add("h2","Resultado de la comprobación");
   add("p",report.counts.lexham+" de 60 HTML de Lexham · "+report.counts.thematic+" de 4 HTML temáticos (archivos únicos por huella).");
   add("p",report.counts.unidentified+" sin identificar · "+report.counts.ambiguous+" ambiguos · "+report.counts.error+" no examinados · "+report.duplicateFiles.length+" duplicados exactos.");
   add("p","Los encabezados detectados son candidatos estructurales, no artículos editoriales únicos. El informe conserva la clasificación individual.");
   add("h2","Extracción estructural");for(const w of ["lexham","thematic"]){const t=report.extraction[w];add("h3",names[w]);add("p",t.occurrences+" encabezados estructurados · "+t.distinctExact+" registros distintos por contenido exacto · "+t.exactRepeated+" repeticiones exactas de contenido.");add("p",t.distinctTitles+" títulos distintos · "+t.sharedTitles+" títulos compartidos por registros diferentes · "+t.subsections+" subsecciones detectadas en registros distintos.");add("p",t.unassignedParagraphs+" párrafos conservados como fragmentos sin asignación · "+t.filesWithoutHeadings+" archivos sin encabezados reconocidos.")}add("p","No se fusionan artículos por título ni se atribuyen fragmentos a un artículo sin evidencia. Los recuentos de contenido exacto no certifican identidad editorial. Esta comprobación no almacena ni exporta textos.");
   const details=add("details","");add("summary","Archivos comprobados",details);
   for(const r of report.files)add("p",r.name+" · "+names[r.work]+(r.primaryCandidates===undefined?"":" · "+r.primaryCandidates+" encabezados candidatos"),details);
   $("download").disabled=false;$("status").textContent="Comprobación local terminada. Descarga el informe."
  }finally{busy=false;$("files").disabled=$("check").disabled=false}
 };
 $("download").onclick=()=>{if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="SN_BDA_07_extraccion_diccionarios.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
})();
