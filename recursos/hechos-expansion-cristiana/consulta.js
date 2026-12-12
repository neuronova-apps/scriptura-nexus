/* SN-OPT-03: consulta local del HTML publicado. No modifica ni transmite los datos. */
(() => {
 "use strict";
 const technical=new Set(["seccion-2","seccion-17","seccion-18","seccion-19"]);
 const normalize=value=>String(value??"").normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/\s+/g," ").trim();
 const matches=(record,query,scope,section)=>{
   if(section&&record.section!==section)return false;
   if(scope==="study"&&technical.has(record.section))return false;
   if(scope==="technical"&&!technical.has(record.section))return false;
   return normalize(query).split(" ").filter(Boolean).every(term=>record.normalized.includes(term));
 };
 if(typeof module!=="undefined"&&module.exports){module.exports={normalize,matches};return}
 const byId=id=>document.getElementById(id);
 const sections=Array.from(document.querySelectorAll("#exp-sections > section"));
 const form=byId("exp-search"),results=byId("exp-results"),hits=byId("exp-hits"),status=byId("exp-status");
 const query=byId("exp-query"),scope=byId("exp-scope"),sectionFilter=byId("exp-section"),prev=byId("exp-prev"),next=byId("exp-next");
 if(!sections.length||!form||!results||!hits||!status||!query||!scope||!sectionFilter||!prev||!next)return;
 const nav=document.querySelector(".exp-sidebar"),techNav=nav.querySelector(".exp-technical");
 const navLinks=Array.from(nav.querySelectorAll("a[href^='#']"));
 const index=sections.flatMap(s=>{
   const title=s.querySelector("h2").textContent;
   const records=Array.from(s.querySelectorAll("tbody tr, p, li, h3")).filter(el=>!el.closest("thead")&&!el.parentElement.closest("tbody tr"));
   return [{section:s.id,title,anchor:s.id,text:title},...records.map(el=>{
     const isRow=el.tagName==="TR";
     const text=isRow?Array.from(el.cells).map(cell=>cell.textContent.trim()).join(" · "):el.textContent.trim();
     const table=isRow?el.closest("table"):null;
     const heading=table?Array.from(table.querySelectorAll("thead th")).map(th=>th.textContent).join(" "):"";
     return {section:s.id,title,anchor:el.id||s.id,text,heading};
   })].filter(r=>r.text).map(r=>({...r,normalized:normalize(r.title+" "+r.anchor+" "+(r.heading||"")+" "+r.text)}));
 });
 const pageSize=30;
 let found=[],page=0;
 function decodeHash(){try{return decodeURIComponent(location.hash.slice(1))}catch{return ""}}
 function showSection(id,scroll=false){
   const target=document.getElementById(id),owner=target&&target.closest("#exp-sections > section");
   const all=id==="contenido-completo",active=owner||sections[0];
   for(const s of sections)s.hidden=!all&&s!==active;
   for(const link of navLinks){
     if(link.getAttribute("href")==="#"+(all?"contenido-completo":active.id))link.setAttribute("aria-current","location");
     else link.removeAttribute("aria-current");
   }
   if(!all&&technical.has(active.id))techNav.open=true;
   if(scroll)(all?sections[0]:target&&owner?target:active).scrollIntoView({block:"start"});
 }
 function navigate(id,scroll=true){results.hidden=true;showSection(id,scroll)}
 function render(){
   hits.replaceChildren();
   status.textContent=found.length?found.length+" coincidencias documentales · "+(page*pageSize+1)+"–"+Math.min((page+1)*pageSize,found.length):"No se encontraron coincidencias. Prueba otro término o ámbito.";
   for(const r of found.slice(page*pageSize,(page+1)*pageSize)){
     const item=document.createElement("article");item.className="exp-hit";
     const link=document.createElement("a");link.href="#"+r.anchor;link.textContent=r.anchor===r.section?r.title:r.anchor+" · "+r.title;
     const text=document.createElement("p");text.textContent=r.text.length>420?r.text.slice(0,420)+"…":r.text;
     item.append(link,text);hits.append(item);
   }
   prev.disabled=page===0;next.disabled=(page+1)*pageSize>=found.length;
 }
 function search(){
   found=index.filter(r=>matches(r,query.value,scope.value,sectionFilter.value));page=0;
   results.hidden=false;render();
 }
 function syncSections(){
   const options=Array.from(sectionFilter.options);
   for(const o of options){o.disabled=!!o.value&&(scope.value==="study"&&technical.has(o.value)||scope.value==="technical"&&!technical.has(o.value))}
   if(sectionFilter.selectedOptions[0]?.disabled)sectionFilter.value="";
 }
 form.addEventListener("submit",e=>{e.preventDefault();search()});
 scope.addEventListener("change",syncSections);
 byId("exp-clear").addEventListener("click",()=>{form.reset();syncSections();results.hidden=true;query.focus()});
 prev.addEventListener("click",()=>{if(page>0){page--;render()}});
 next.addEventListener("click",()=>{if((page+1)*pageSize<found.length){page++;render()}});
 for(const parent of [nav,hits])parent.addEventListener("click",event=>{
   const link=event.target.closest("a[href^='#']");if(!link||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return;
   const id=link.getAttribute("href").slice(1);
   event.preventDefault();if(location.hash!=="#"+id)location.hash=id;else navigate(id);
 });
 window.addEventListener("hashchange",()=>navigate(decodeHash()));
 form.hidden=false;nav.querySelector(".exp-all").hidden=false;syncSections();showSection(decodeHash(),!!location.hash);
})();
