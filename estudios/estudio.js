"use strict";
(function(){
 const id=document.body.dataset.study;
 const projectedReader=id==="SN-003"&&!!window.SN003_READER_VIEW;
 const research=projectedReader?window.SN003_READER_VIEW:window.SN_STUDIES?.[id];
 const published=research?.status==="published";
 const readerMode=projectedReader||(["SN-004","SN-005","SN-006","SN-007","SN-008","SN-009","SN-010"].includes(id)&&published);
 const cards=Array.from(document.querySelectorAll(".analysis-card"));
 const plan=window.SN_RESEARCH_PLAN?.[id];
 const node=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=String(text);return n;};
 const verseTableNode=document.getElementById("textos-tablas-datos");
 const verseTableData=verseTableNode&&["SN-001","SN-002","SN-003"].includes(id)?JSON.parse(verseTableNode.textContent):null;
 function scriptureRow(block,row){
  if(!verseTableData)return null;
  const refs=block.headers.flatMap((h,i)=>/^Pasaje/.test(h)&&verseTableData[row[i]]?[row[i]]:[]);
  if(!refs.length)return null;
  const tr=node("tr");tr.className="sn-table-scripture-row";
  const td=node("td");td.colSpan=block.headers.length;
  const panel=node("div");panel.className="sn-table-scripture";
  for(const ref of [...new Set(refs)])for(const group of verseTableData[ref]){
   const part=node("div");part.className="sn-table-passage";
   const h=node("h4",group.label+" · Reina-Valera 1909");part.append(h);
   if(group.verses.every(v=>!v[2]))part.append(node("p","Pasaje relacionado sin análisis individual registrado en esta investigación."));
   else if(group.verses.some(v=>!v[2]))part.append(node("p","Incluye versículos de contexto sin análisis individual registrado."));
   for(const [n,txt,analyzed] of group.verses){const p=node("p");p.className="sn-table-verse";p.append(node("strong",n+". "),document.createTextNode(txt));if(!analyzed)p.dataset.context="true";part.append(p);}
   const a=node("a",group.local?"Leer capítulo completo":"Leer capítulo completo en la investigación relacionada");a.href=group.href;
   if(group.local)a.addEventListener("click",()=>{const target=document.getElementById(group.href.slice(1));if(target){target.hidden=false;target.open=true;const full=target.querySelector(".sn-full-chapter");if(full)full.open=true;}});
   part.append(a);panel.append(part);
  }
  td.append(panel);tr.append(td);return tr;
 }
 function renderBlock(block,section){
  if(!block||typeof block!=="object")return null;
  const folded=["SN-008","SN-009","SN-010"].includes(id)&&block.collapsed===true;
  const wrap=node(folded?"details":"section");wrap.className="editorial-block";
  if(folded){
   const toggle=node("summary"),label=node("span",block.label||"Consultar contenido"),indicator=node("span","+");
   indicator.setAttribute("aria-hidden","true");toggle.append(indicator,label);wrap.append(toggle);
   wrap.addEventListener("toggle",()=>{indicator.textContent=wrap.open?"−":"+";});
  }else if(block.label)wrap.append(node("h3",block.label));
  if(block.kind==="text"&&typeof block.text==="string"){wrap.append(node("p",block.text));}
  else if(block.kind==="table"&&Array.isArray(block.headers)&&Array.isArray(block.rows)){
   const sc=node("div");sc.className="editorial-table-scroll";sc.tabIndex=0;sc.setAttribute("aria-label",block.label||"Tabla de investigación");
   const t=node("table"),head=node("thead"),tr=node("tr");for(const h of block.headers){const th=node("th",h);th.scope="col";tr.append(th);}head.append(tr);t.append(head);
   const body=node("tbody");for(const row of block.rows){if(!Array.isArray(row)||row.length!==block.headers.length)continue;const r=node("tr");for(const [i,cell] of row.entries()){const td=node("td",cell);if(id==="SN-010"&&i===0&&block.readings?.[cell]){const reading=block.readings[cell];const links=node("p");for(const [label,href] of [["Leer pasaje en NBLA",reading.reader],["Capítulo completo en NBLA",reading.chapter],["Capítulo público (RV1909)",reading.public]]){const a=node("a",label);a.href=href;if(href.startsWith("https://")){a.target="_blank";a.rel="noopener noreferrer";}else{a.dataset.sn010Reading="true";}if(links.childNodes.length)links.append(document.createTextNode(" · "));links.append(a);}td.append(links);const details=node("details"),summary=node("summary","Lectura pública (RV1909)");details.append(summary);for(const verse of reading.text.split("\n"))details.append(node("p",verse));td.append(details);}r.append(td);}body.append(r);if(section==="biblical"){const passage=scriptureRow(block,row);if(passage)body.append(passage);}}t.append(body);sc.append(t);wrap.append(sc);
  }else if(block.kind==="links"&&Array.isArray(block.items)){
   const list=node("ul");for(const item of block.items){if(!item||typeof item.url!=="string"||!(/^(https:\/\/|\.\.\/|#)/i.test(item.url)))continue;const li=node("li"),a=node("a",item.title||item.url);a.href=item.url;if(item.url.startsWith("https://")){a.target="_blank";a.rel="noopener noreferrer";}li.append(a);list.append(li);}wrap.append(list);
  }else return null;
  return wrap;
 }
 // Declaración común visible en todos los subaccesos.
 const norm=node("p","Fundamento normativo: 66 libros del canon protestante. Las fuentes complementarias no poseen autoridad canónica dentro de SN. ");
 norm.className="canon-note";const method=node("a","Consultar metodología");method.href="../../#metodologia";norm.append(method);document.querySelector("#study-status").before(norm);
 const purpose=node("p","Propósito de esta investigación: comprender las enseñanzas bíblicas y favorecer el discernimiento personal. No pretende juzgar la condición espiritual, la salvación o la condenación de las personas. ");
 purpose.className="canon-note";const principleLink=node("a","Consultar fundamentos metodológicos");principleLink.href="../../#metodologia";purpose.append(principleLink);norm.after(purpose);
 // Las lecturas de partida son insumos, no conclusiones ni conexiones analizadas.
 if(plan&&!readerMode&&!published){
  function appendPlan(key,title,lines){const card=cards.find(c=>c.id===key);if(!card||!lines.length)return;const block=node("section");block.className="editorial-block research-plan";block.append(node("h3",title));for(const line of lines)block.append(node("p",line));card.querySelector(".card-content").append(block);}
  if(plan.initialPassages)appendPlan("biblical","Pasajes bíblicos iniciales",[plan.initialPassages,"Puntos de partida para investigar; todavía no constituyen resultados ni referencias cruzadas analizadas."]);
  if(plan.scopeNote)appendPlan("question","Delimitación de la investigación",[plan.scopeNote]);
  if(plan.comparisonPassages?.length)appendPlan("biblical","Pasajes del canon protestante para contrastar", [...plan.comparisonPassages,"Referencias de trabajo pendientes de análisis."]);
  if(plan.complementary?.length)appendPlan("sources","Lecturas complementarias no canónicas para SN",[...plan.complementary,"Se consultan únicamente para comprender antecedentes, preguntas y posturas de otras tradiciones. No pertenecen al canon de SN, no tienen autoridad normativa y no se incorporan a los mapas bíblicos. La respuesta se fundamentará en los 66 libros."]);
 }
 if(research){
  const status=document.getElementById("study-status");
  status.textContent=published?"Investigación publicada.":"Investigación en desarrollo. Las conclusiones pueden cambiar.";
  const dates=[["Publicación",research.publishedAt],["Última revisión",research.revisedAt]].filter(([,date])=>typeof date==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(date));if(dates.length&&!readerMode){const meta=node("p",dates.map(([name,date])=>name+": "+date).join(" · "));meta.className="count";status.after(meta);}
  if(readerMode&&id!=="SN-006"&&id!=="SN-007"&&id!=="SN-008"&&id!=="SN-009"&&id!=="SN-010")status.hidden=true;
  for(const card of cards){
   const value=research.sections?.[card.id];
   if(card.id!=="question"&&typeof value==="string"&&value.trim()){
    card.querySelector("[data-content]").textContent=value;
    card.querySelector("[data-state]").textContent=published?"Contenido disponible":"Contenido preliminar";
   }
   const blocks=research.blocks?.[card.id];if(card.id!=="question"&&Array.isArray(blocks)){const rendered=blocks.map(block=>renderBlock(block,card.id)).filter(Boolean);if(rendered.length){if(!(typeof value==="string"&&value.trim()))card.querySelector("[data-content]").hidden=true;card.querySelector(".card-content").append(...rendered);card.querySelector("[data-state]").textContent=published?"Contenido disponible":"Contenido preliminar";}}
  }
 }

 // La matriz organiza cada matiz de la pregunta principal sin crear tarjetas adicionales.
 const subquestions=window.SN_SUBQUESTIONS?.[id]||[];
 if(subquestions.length){
  const questionCard=cards.find(c=>c.id==="question"), evidenceCard=cards.find(c=>c.id==="evidence");
  const planned=node("section");planned.className="editorial-block research-plan";
  planned.append(node("h3",readerMode||id==="SN-010"?"Preguntas complementarias":"Subcuestiones de investigación"));if(!readerMode&&!published)planned.append(node("p","Preguntas orientadoras que delimitan matices pertinentes. No son conclusiones y podrán precisarse durante el análisis."));
  const list=node("ol");for(const sq of subquestions){const li=node("li",readerMode||id==="SN-010"?sq.question:sq.id+". "+sq.question);list.append(li);}planned.append(list);questionCard.querySelector(".card-content").append(planned);
  const evidence=research?.subquestions||{};
  const table=renderBlock({kind:"table",label:published?"Respuestas a las preguntas complementarias":"Matriz de análisis por subcuestión",headers:[readerMode||id==="SN-010"?"Pregunta":"Código y subcuestión","Fundamentos bíblicos","Evidencias y objeciones","Respuesta y límites",readerMode||id==="SN-010"?"Naturaleza de la evidencia":"Criterio C01–C08","Grado de respaldo"],rows:subquestions.map(sq=>{const row=evidence[sq.id]||{};const field=k=>typeof row[k]==="string"&&row[k].trim()?row[k]:"Pendiente de análisis";return [readerMode||id==="SN-010"?sq.question:sq.id+". "+sq.question,field("passages"),field("evidence"),field("answer"),field("criteria"),Number.isInteger(row.support)&&row.support>=1&&row.support<=5&&typeof row.supportReason==="string"&&row.supportReason.trim()?(readerMode?row.supportReason:row.support+"/5 · "+row.supportReason):"No asignado"];})});
  if(table){if(!readerMode&&!published)table.prepend(node("p","Cada fila se completará con evidencia verificable del canon protestante, contraargumentos pertinentes y una valoración justificada. No se asignan resultados anticipados."));evidenceCard.querySelector(".card-content").append(table);}
 }
 if(readerMode)for(const card of cards){const state=card.querySelector("[data-state]");if(state)state.hidden=true;}
 if(id==="SN-010"){const selector=document.getElementById("sn010-edition");if(selector){selector.addEventListener("change",()=>{for(const link of document.querySelectorAll("[data-sn010-reading]")){link.href=link.getAttribute("href").replace(/edicion=[^&]+/,"edicion="+selector.value);link.textContent=link.textContent.replace(/ en \S+$/," en "+selector.value);}});}}
 document.getElementById("study-actions").hidden=false;
 document.getElementById("expand").addEventListener("click",()=>cards.forEach(card=>card.open=true));
 document.getElementById("collapse").addEventListener("click",()=>cards.forEach(card=>card.open=false));
 function openSection(){const key=location.hash.slice(1);const card=cards.find(c=>c.id===key);if(card){card.open=true;card.scrollIntoView({block:"start"});}}
 window.addEventListener("hashchange",openSection);openSection();
})();

// Componente compartido por los 118 subaccesos, sin duplicar las páginas.
import(document.body.dataset.study==="SN-010"?"./mapa.js?v=sn010-07":document.body.dataset.study==="SN-009"?"./mapa.js?v=sn009-07":document.body.dataset.study==="SN-008"?"./mapa.js?v=sn008-07":document.body.dataset.study==="SN-007"?"./mapa.js?v=sn007-07":document.body.dataset.study==="SN-006"?"./mapa.js?v=sn006-07":document.body.dataset.study==="SN-005"?"./mapa.js?v=sn005-opt01":"./mapa.js").catch(error=>console.error("No se pudo cargar el mapa bíblico",error));
