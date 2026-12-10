"use strict";
(function(){
 const $=id=>document.getElementById(id);let report=null,job=0;
 const say=s=>$("status").textContent=s;
 function reset(){report=null;$("download").disabled=true;$("result").replaceChildren();$("examples").replaceChildren();$("preview").hidden=true;$("preview").open=false;}
 function add(parent,tag,text){const n=document.createElement(tag);n.textContent=text;parent.append(n);return n;}
 $("sample").addEventListener("change",()=>{job++;reset();$("analyze").disabled=false;say("Archivo seleccionado. Pulsa Analizar muestra.")});
 $("clear").addEventListener("click",()=>{job++;reset();$("sample").value="";$("analyze").disabled=false;say("Selecciona un archivo.")});
 $("analyze").addEventListener("click",async()=>{
  const f=$("sample").files[0];if(!f){say("Selecciona un HTML original.");return;}if(!/\.html?$/i.test(f.name)||f.size>20*1024*1024){say("Selecciona un HTML de hasta 20 MiB.");return;}
  const id=++job;reset();$("analyze").disabled=true;say("Analizando la muestra localmente…");
  try{const bytes=await f.arrayBuffer();if(id!==job)return;const sha=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),x=>x.toString(16).padStart(2,"0")).join("");if(id!==job)return;
   const html=new TextDecoder("utf-8").decode(bytes),rows=SNBDA09Profile.capture(html,document),r=SNBDA09Diagnostic.summarize(rows);if(id!==job)return;
   if(!r.report.counts.markers)throw Error("Sin marcadores interlineales reconocibles. Comprueba el archivo original.");
   report={...r.report,profile:SNBDA09Profile.version,bytes:f.size,sha256:sha,replacements:(html.match(/\uFFFD/g)||[]).length};
   const c=report.counts;add($("result"),"h2","Resultado estructural");const ul=document.createElement("ul");$("result").append(ul);
   for(const [k,v] of [["Párrafos",c.paragraphs],["Etiquetas candidatas",c.labels],["Marcadores numéricos",c.markers],["Grupos con escritura griega",c.groupsWithGreek],["Grupos con escritura hebrea",c.groupsWithHebrew]])add(ul,"li",k+": "+v.toLocaleString("es"));
   for(const g of r.examples){const p=add($("examples"),"p",g.fields.map(x=>x.text).join(" · "));p.dir="auto";}
   $("preview").hidden=!r.examples.length;$("download").disabled=false;say(c.groupsWithGreek?"Muestra con escritura griega reconocida. Descarga el informe JSON.":"No se reconoció escritura griega en los grupos. Revisa si es una muestra del Nuevo Testamento.");
  }catch(e){if(id===job){reset();say(e.message||"No se pudo analizar la muestra.");}}finally{if(id===job)$("analyze").disabled=false;}
 });
 $("download").addEventListener("click",()=>{if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="SN_BDA_09_1_diagnostico.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
})();
