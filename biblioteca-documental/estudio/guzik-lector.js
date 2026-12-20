"use strict";
(function(){
 const $=id=>document.getElementById(id), M=window.SNBDA08, P=window.SNGuzikPackage;
 let documentBook=null,importEpoch=0,queryEpoch=0,size=2;
 const add=(p,tag,text)=>{const el=document.createElement(tag);el.textContent=text;p.append(el);return el};
 const option=(p,value,label)=>{const o=add(p,"option",label);o.value=value;return o};
 const navHref=(book,chapter,first,last)=>"../#"+new URLSearchParams({libro:book,capitulo:String(chapter),...(first?{inicio:String(first)}:{}),...(last?{fin:String(last)}:{})});
 function reader(){
  if($("studyEdition").value==="guzik")$("reader").href=documentBook?navHref($("guzikBook").value,$("guzikChapter").value):"../";
  else $("reader").href=$("book").value&&$("chapter").value?navHref($("book").value,$("chapter").value,$("verse").value):"../";
 }
 function switchEdition(){
  queryEpoch++;
  const guzik=$("studyEdition").value==="guzik";
  $("jfbReader").hidden=$("jfbManagement").hidden=guzik;$("guzikReader").hidden=!guzik;reader();
 }
 function clearQuery(){queryEpoch++;$("guzikOutput").replaceChildren();$("guzikQueryStatus").textContent="";reader()}
 function chapters(){
  $("guzikChapter").replaceChildren();
  const book=documentBook?.books.find(b=>b.usfm===$("guzikBook").value);
  for(const c of book?.capitulos||[])option($("guzikChapter"),String(c.capitulo),String(c.capitulo));
  clearQuery();
 }
 function close(){
  importEpoch++;documentBook=null;$("guzikFile").value="";$("guzikLookup").hidden=true;$("guzikClose").hidden=true;
  $("guzikOpen").disabled=false;$("guzikFile").disabled=false;$("guzikStatus").textContent="";$("guzikImport").open=true;clearQuery();
 }
 async function open(){
  const file=$("guzikFile").files[0];if(!file)return;if(file.size>32*1024*1024){$("guzikStatus").textContent="El documento supera el tamaño admitido.";return}
  closeForNew();const mark=++importEpoch; const guard=()=>{if(mark!==importEpoch)throw Error("Selección cancelada.")};
  try{
   $("guzikStatus").textContent="Comprobando el documento…";
   const candidate=await P.open(new Uint8Array(await file.arrayBuffer()),M.books,(done,total)=>{guard();$("guzikStatus").textContent="Comprobando el documento ("+done+" de "+total+")…"},guard);
   guard();documentBook=candidate;$("guzikBook").replaceChildren();
   for(const b of candidate.books)option($("guzikBook"),b.usfm,b.libro);
   chapters();
   const prior=$("book").value; if(candidate.books.some(b=>b.usfm===prior)){const c=$("chapter").value;$("guzikBook").value=prior;chapters();if([...$("guzikChapter").options].some(o=>o.value===c))$("guzikChapter").value=c}
   $("guzikLookup").hidden=false;$("guzikImport").open=false;$("guzikStatus").textContent="Documento disponible para consulta local.";reader();await read();
  }catch(e){if(mark===importEpoch)$("guzikStatus").textContent="No se pudo abrir el documento. "+e.message}
  finally{if(mark===importEpoch){$("guzikOpen").disabled=false;$("guzikFile").disabled=false;$("guzikClose").hidden=!documentBook}}
 }
 function closeForNew(){documentBook=null;$("guzikLookup").hidden=true;$("guzikClose").hidden=false;$("guzikFile").disabled=true;$("guzikOpen").disabled=true;clearQuery()}
 function adjust(delta){
  const out=$("guzikOutput");out.classList.remove("guzik-size-"+size);size=Math.max(0,Math.min(5,size+delta));out.classList.add("guzik-size-"+size);
  $("guzikSmaller").disabled=size===0;$("guzikLarger").disabled=size===5;
 }
 const norm=s=>String(s||"").normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().trim();
 function showReferences(box,refs){
  const valid=refs.filter(r=>r.estado_referencia==="canonica_valida"||r.estado_referencia==="extracanonica_documental");
  if(!valid.length)return;
  const d=add(box,"details","");add(d,"summary","Referencias bíblicas");
  for(const r of valid){
   const line=add(d,"p",""),b=documentBook.books.find(x=>norm(x.libro)===norm(r.libro));
   if(r.estado_referencia==="canonica_valida"&&b&&Number.isInteger(r.capitulo)&&r.capitulo>=1&&r.capitulo<=b.capitulos_canonicos){
    const label=b.libro+" "+r.capitulo+(r.versiculo_inicial?":"+r.versiculo_inicial:"")+(r.capitulo_final&&r.capitulo_final!==r.capitulo?"–"+r.capitulo_final+(r.versiculo_final?":"+r.versiculo_final:""):r.versiculo_final&&r.versiculo_final!==r.versiculo_inicial?"–"+r.versiculo_final:"");const a=add(line,"a",label);a.href=navHref(b.usfm,r.capitulo,r.versiculo_inicial,r.capitulo_final&&r.capitulo_final!==r.capitulo?null:r.versiculo_final);a.target="_blank";a.rel="noopener noreferrer";
   }else line.textContent=r.raw;
  }
 }
 async function read(){
  if(!documentBook)return;
  clearQuery();const mark=queryEpoch,source=documentBook,book=$("guzikBook").value,chapter=Number($("guzikChapter").value),out=$("guzikOutput");
  try{
   const {item,block}=await source.chapter(book,chapter);
   if(mark!==queryEpoch||source!==documentBook||$("studyEdition").value!=="guzik")return;
   if(!block){$("guzikQueryStatus").textContent="No se dispone del comentario de este capítulo en la edición incorporada.";return}
   const groups=block.capitulo_inicial!==block.capitulo_final, nodes=new Map();
   add(out,"h3",block.encabezado);
   if(groups){$("guzikQueryStatus").textContent="Comentario conjunto de los capítulos "+block.capitulo_inicial+"–"+block.capitulo_final+"."}
   for(const r of block.registros){
    if(r.tipo==="marcador_rango"||r.tipo==="titulo_capitulo")continue;
    const box=add(out,"article","");box.classList.add("guzik-level-"+Math.min(r.nivel,5));nodes.set(r.id,box);
    add(box,r.encabezado?"h4":"p",r.comentario||r.encabezado);
    showReferences(box,r.referencias);
   }
   if(groups&&item.secciones?.length){
    const target=nodes.get(item.secciones[0].registro_id);
    if(target){const button=add($("guzikQueryStatus"),"button","Ir al comentario del capítulo "+chapter);button.type="button";button.onclick=()=>target.scrollIntoView({block:"start"});}
   }
  }catch(e){if(mark===queryEpoch)$("guzikQueryStatus").textContent="No se pudo consultar el comentario. "+e.message}
 }
 $("studyEdition").onchange=switchEdition;$("guzikOpen").onclick=open;$("guzikClose").onclick=close;
 $("guzikFile").onchange=()=>{$("guzikOpen").disabled=!$("guzikFile").files.length};
 $("guzikBook").onchange=chapters;$("guzikChapter").onchange=clearQuery;$("guzikLookup").onsubmit=e=>{e.preventDefault();return read()};
 $("guzikSmaller").onclick=()=>adjust(-1);$("guzikLarger").onclick=()=>adjust(1);
 $("lock").addEventListener("click",close);
 window.addEventListener("pagehide",close);
 $("guzikOpen").disabled=true;switchEdition();
})();
