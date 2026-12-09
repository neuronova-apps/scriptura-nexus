"use strict";
(function(){
 const $=id=>document.getElementById(id),M=window.SNBDA08,L=window.SNBDA07Links;
 let rows=[],report=null,busy=false,files=[];
 const add=(parent,tag,text)=>{const e=document.createElement(tag);e.textContent=text;parent.append(e);return e};
 const option=(select,value,label)=>{const e=add(select,"option",label);e.value=value;return e};
 const link=(parent,label,href)=>{const a=add(parent,"a",label);a.href=href;a.target="_blank";a.rel="noopener noreferrer";return a};
 const coordHref=(book,chapter)=>"../#"+new URLSearchParams({libro:book,capitulo:String(chapter)}).toString();
 function sync(){for(const id of ["files","prepare"])$(id).disabled=busy;$("download").disabled=busy||!report}
 function clear(){rows=[];report=null;$("lookup").hidden=true;$("reserved").hidden=true;$("output").replaceChildren();$("fragmentOutput").replaceChildren();$("inventory").replaceChildren();$("queryStatus").textContent="";sync()}
 function chapters(){const b=M.books.find(b=>b.code===$("book").value);$("chapter").replaceChildren();if(!b)return;for(let c=1;c<=b.chapters;c++)option($("chapter"),String(c),String(c));$("reader").href=coordHref(b.code,1)}
 function renderRecord(parent,r){
  const box=add(parent,"article","");if(r.loc&&r.reason==="referencia-inicial")add(box,"h3",L.fullLabel({book:r.loc.book,chapter:String(r.loc.chapter),first:r.loc.first,last:r.loc.endChapter===r.loc.chapter?r.loc.last:""})+(r.loc.endChapter!==r.loc.chapter?" – "+r.loc.endChapter+":"+r.loc.last:""));
  if(r.reason==="continuacion-contextual")add(box,"p","Continuación del comentario, sin versículo propio confirmado.");if(["comentario-capitulo","comentario-contextual-capitulo"].includes(r.reason))add(box,"p","Comentario del capítulo; no se asigna un rango de versículos al párrafo completo.");
  const p=add(box,r.reason==="encabezado-confirmado"?"h3":"p",r.text);p.dir="auto";
  if(r.images)add(box,"p","Recurso gráfico original no incorporado.");
  const refs=L.collect({blocks:[r]});if(refs.length){const d=add(box,"details","");add(d,"summary","Referencias bíblicas");for(const x of refs){const p=add(d,"p","");if(x.state==="linked")link(p,x.label,x.href);else p.textContent=x.label+" (sin enlace local confirmado)"}}
 }
 function read(){const book=$("book").value,c=Number($("chapter").value),found=M.query(rows,book,c),out=$("output");out.replaceChildren();$("reader").href=coordHref(book,c);$("queryStatus").textContent=found.length?found.length+" bloques de comentario conservados.":"No se localizaron comentarios con coordenada confirmada para este capítulo.";for(const r of found)renderRecord(out,r)}
 $("book").onchange=()=>{chapters();$("output").replaceChildren();$("queryStatus").textContent=""};$("chapter").onchange=()=>{$("reader").href=coordHref($("book").value,Number($("chapter").value));$("output").replaceChildren();$("queryStatus").textContent=""};$("lookup").onsubmit=e=>{e.preventDefault();read()};
 $("files").onchange=()=>{if(busy)return;clear();files=[...$("files").files];$("status").textContent=files.length+" archivos seleccionados."};
 $("prepare").onclick=async()=>{
  if(busy)return;clear();if(!files.length||files.length>100){$("status").textContent="Selecciona los HTML de la colección (máximo 100).";return}busy=true;sync();
  try{const inventory=[],parsed=[],seen=new Set();let total=0;
   for(const [i,f] of files.entries()){
    $("status").textContent="Preparando "+(i+1)+" de "+files.length+"…";
    try{total+=f.size;if(total>256*1024*1024||f.size>32*1024*1024||!(/\.html?$/i.test(f.name)))throw Error("Formato o tamaño no admitido");
     const bytes=await f.arrayBuffer(),sha256=[...new Uint8Array(await crypto.subtle.digest("SHA-256",bytes))].map(x=>x.toString(16).padStart(2,"0")).join("");
     if(seen.has(sha256)){inventory.push({name:f.name,bytes:f.size,sha256,testament:"duplicate"});continue}seen.add(sha256);
     const decoded=M.decode(bytes),text=decoded.text;
     const t=document.createElement("template");t.innerHTML=text;t.content.querySelectorAll("script,style,iframe,object,embed,link,meta,noscript").forEach(x=>x.remove());
     const r=M.inspect(t.content,f.name);inventory.push({name:f.name,bytes:f.size,sha256,testament:r.testament,encodingReplacements:decoded.replacements,paragraphs:r.blocks.length,assigned:r.rows.filter(x=>x.loc).length,unassigned:r.rows.filter(x=>!x.loc).length});parsed.push(...r.rows)
    }catch{inventory.push({name:f.name,bytes:f.size,testament:"error"})}
   }
   rows=M.catalog(parsed);report=M.audit(inventory,rows);const c=report.counts,out=$("inventory");add(out,"p",c.AT+" de 26 HTML del AT · "+c.NT+" de 22 del NT · "+c.unknown+" no identificados o no examinados · "+c.duplicates+" duplicados físicos.");add(out,"p",c.books+" de 66 libros · "+c.chapters+" de 1.189 capítulos con comentario reconocido por referencia inicial o marcas editoriales · "+c.overlaps+" capítulos con fuentes solapadas.");add(out,"p",c.records+" bloques conservados · "+c.unassigned+" sin coordenada confirmada · "+c.exactRepeats+" repeticiones exactas.");add(out,"p",c.chapterLevelRecords+" bloques reconocidos mediante marcas editoriales · "+c.encodingReplacements+" caracteres de sustitución detectados al leer UTF-8 (conservados como reserva).");add(out,"p","La cobertura indicada no garantiza que todos los versículos tengan comentario propio.");
   const d=add(out,"details","");add(d,"summary","Capítulos sin comentario reconocido");for(const x of report.missing)add(d,"p",x);
   $("book").replaceChildren();for(const b of M.books)option($("book"),b.code,b.name);chapters();
   const fragments=[...new Set(rows.filter(r=>!r.loc).flatMap(r=>r.sources.map(s=>s.file)))];$("fragmentFile").replaceChildren();for(const f of fragments)option($("fragmentFile"),f,f);
   $("reserved").hidden=!fragments.length;$("lookup").hidden=!rows.some(r=>r.loc);$("intro").textContent=rows.length?"Comentario preparado para esta sesión. Selecciona un libro y capítulo.":"No se reconocieron comentarios de la edición esperada.";$("status").textContent="Preparación local terminada.";if(rows.some(r=>r.loc))$("setup").open=false;
   const q=new URLSearchParams(location.hash.slice(1));if(M.books.some(b=>b.code===q.get("libro"))){$("book").value=q.get("libro");chapters();if([...$("chapter").options].some(o=>o.value===q.get("capitulo")))$("chapter").value=q.get("capitulo");read()}
  }catch(e){$("status").textContent="No completado: "+e.message}finally{busy=false;sync()}
 };
 $("showFragments").onclick=()=>{const out=$("fragmentOutput");out.replaceChildren();for(const r of rows.filter(r=>!r.loc&&r.sources.some(s=>s.file===$("fragmentFile").value)))renderRecord(out,r)};
 $("download").onclick=()=>{if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="SN_BDA_08_inventario_comentarios.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 sync();
})();
