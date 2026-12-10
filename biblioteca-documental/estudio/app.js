"use strict";
(function(){
 const $=id=>document.getElementById(id),M=window.SNBDA08,L=window.SNBDA07Links,P=window.SNBDA08Private,C=window.SNBDA08Cache,V=window.SNPBibleVault("documentos-locales-v1"),S=window.SNBDASession,R=window.SNBDA08Reconcile;
 let rows=[],report=null,busy=false,files=[],stored=false,epoch=0;
 const add=(parent,tag,text)=>{const e=document.createElement(tag);e.textContent=text;parent.append(e);return e};
 const option=(select,value,label)=>{const e=add(select,"option",label);e.value=value;return e};
 const link=(parent,label,href)=>{const a=add(parent,"a",label);a.href=href;a.target="_blank";a.rel="noopener noreferrer";return a};
 const coordHref=(book,chapter,verse="")=>"../#"+new URLSearchParams({libro:book,capitulo:String(chapter),...(verse?{inicio:String(verse)}:{})}).toString();
 function updateReader(){const v=$("verse").value; $("reader").href=coordHref($("book").value,Number($("chapter").value),v);$("reader").textContent=v?"Leer versículo bíblico":"Leer capítulo bíblico"}
 function sync(){
  const unlocked=V.isUnlocked(),allowed=$("permission").checked,complete=report?.files.length===48&&report.counts.AT===26&&report.counts.NT===22&&!report.counts.unknown&&!report.counts.duplicates;
  for(const id of ["files","prepare","unlock","lock","pass","otherPass","remember","permission","token"])$(id).disabled=busy;
  $("download").disabled=busy||!report;$("access").hidden=unlocked;$("lock").hidden=!unlocked;
  $("importFiles").hidden=stored;$("save").hidden=stored;$("recover").hidden=stored;$("setup").hidden=stored&&!report;
  $("save").disabled=busy||!unlocked||!allowed||!complete||stored||files.length!==48;
  $("publish").disabled=busy||!unlocked||!allowed||!stored;
  $("recover").disabled=busy||!unlocked||!allowed||stored;
 }
 function clear(){rows=[];report=null;$("verse").value="";$("lookup").hidden=true;$("reserved").hidden=true;$("output").replaceChildren();$("fragmentOutput").replaceChildren();$("inventory").replaceChildren();$("queryStatus").textContent="";sync()}
 function chapters(){const b=M.books.find(b=>b.code===$("book").value);$("chapter").replaceChildren();$("verse").value="";if(!b)return;for(let c=1;c<=b.chapters;c++)option($("chapter"),String(c),String(c));updateReader()}
 function renderRecord(parent,r){
  const box=add(parent,"article","");if(r.loc&&r.reason==="referencia-inicial")add(box,"h3",L.fullLabel({book:r.loc.book,chapter:String(r.loc.chapter),first:r.loc.first,last:r.loc.endChapter===r.loc.chapter?r.loc.last:""})+(r.loc.endChapter!==r.loc.chapter?" – "+r.loc.endChapter+":"+r.loc.last:""));
  if(r.reason==="continuacion-contextual")add(box,"p","Continuación del comentario, sin versículo propio confirmado.");if(["comentario-capitulo","comentario-contextual-capitulo","comentario-por-encabezado"].includes(r.reason))add(box,"p","Comentario del capítulo; no se asigna un rango de versículos al párrafo completo.");
  if(r.loc?.book==="JOB"&&r.loc.chapter===39&&r.reason==="comentario-por-encabezado")add(box,"p","Reserva de versificación: la numeración impresa y los enlaces originales difieren. Se confirma el capítulo, no la equivalencia de cada versículo.");const p=add(box,r.reason==="encabezado-confirmado"?"h3":"p",r.text);p.dir="auto";
  if(r.images)add(box,"p","Recurso gráfico original no incorporado.");
  const refs=L.collect({blocks:[r]});if(refs.length){const d=add(box,"details","");add(d,"summary","Referencias bíblicas");for(const x of refs){const p=add(d,"p","");if(x.state==="linked")link(p,x.label,x.href);else p.textContent=x.label+" (sin enlace local confirmado)"}}
 }
 function read(){
  const book=$("book").value,c=Number($("chapter").value),verse=$("verse").value,out=$("output");
  if(!$("verse").checkValidity())return;
  const found=verse?M.queryVerse(rows,book,c,Number(verse)):M.query(rows,book,c);
  out.replaceChildren();updateReader();
  $("queryStatus").textContent=verse?(found.length?found.length+" bloques con referencia explícita que incluye el versículo "+verse+". Se conserva el comentario completo de cada rango.":"No se localizaron comentarios con referencia explícita para este versículo. Deja el campo vacío para consultar el capítulo completo."):(found.length?found.length+" bloques de comentario conservados.":"No se localizaron comentarios con coordenada confirmada para este capítulo.");
  for(const r of found)renderRecord(out,r)
 }
 function clearQuery(){$("output").replaceChildren();$("queryStatus").textContent=""}
 $("book").onchange=()=>{chapters();clearQuery()};$("chapter").onchange=()=>{$("verse").value="";updateReader();clearQuery()};$("verse").oninput=()=>{updateReader();clearQuery()};$("lookup").onsubmit=e=>{e.preventDefault();read()};

 $("files").onchange=()=>{if(busy||stored)return;clear();files=[...$("files").files];$("status").textContent=files.length+" archivos seleccionados."};
 async function prepare(source,mark){
  clear();const inventory=[],parsed=[],samples=[],seen=new Set();let total=0;
   for(const [i,f] of source.entries()){
    if(mark!==epoch)throw Error("Sesión cerrada.");$("status").textContent="Preparando "+(i+1)+" de "+source.length+"…";
    try{total+=f.size;if(total>256*1024*1024||f.size>32*1024*1024||!(/\.html?$/i.test(f.name)))throw Error("Formato o tamaño no admitido");
     const bytes=await f.arrayBuffer(),sha256=[...new Uint8Array(await crypto.subtle.digest("SHA-256",bytes))].map(x=>x.toString(16).padStart(2,"0")).join("");
     if(seen.has(sha256)){inventory.push({name:f.name,bytes:f.size,sha256,testament:"duplicate"});continue}seen.add(sha256);
     const decoded=M.decode(bytes),text=decoded.text;
     const t=document.createElement("template");t.innerHTML=text;t.content.querySelectorAll("script,style,iframe,object,embed,link,meta,noscript").forEach(x=>x.remove());
     const r=M.inspect(t.content,f.name);inventory.push({name:f.name,bytes:f.size,sha256,testament:r.testament,encodingReplacements:decoded.replacements,paragraphs:r.blocks.length,assigned:r.rows.filter(x=>x.loc).length,unassigned:r.rows.filter(x=>!x.loc).length});parsed.push(...r.rows);samples.push({file:f.name,testament:r.testament,blocks:r.blocks})
    }catch{inventory.push({name:f.name,bytes:f.size,testament:"error"})}
   }
   if(mark!==epoch)throw Error("Sesión cerrada.");const baseline=M.audit(inventory,M.catalog(parsed)),reconciliation=R.reconcile(samples,parsed,baseline.missing);
   const countsByFile=new Map();for(const r of parsed){if(!countsByFile.has(r.file))countsByFile.set(r.file,{assigned:0,unassigned:0});countsByFile.get(r.file)[r.loc?"assigned":"unassigned"]++}
   for(const f of inventory){if(countsByFile.has(f.name))Object.assign(f,countsByFile.get(f.name))}
   const catalog=M.catalog(parsed),audit=M.audit(inventory,catalog);audit.reconciliation=reconciliation;activate(audit,catalog)
 }
 function readyText(){return report?report.counts.books+" libros · "+report.counts.chapters.toLocaleString("es-PE")+" capítulos reconocidos. Selecciona un libro, capítulo y, si deseas, un versículo.":"Selecciona los originales para consultar esta colección localmente."}
 function activate(audit,catalog){rows=catalog;report=audit;const c=report.counts,out=$("inventory");out.replaceChildren();add(out,"p",c.AT+" de 26 HTML del AT · "+c.NT+" de 22 del NT · "+c.unknown+" no identificados o no examinados · "+c.duplicates+" duplicados físicos.");add(out,"p",c.books+" de 66 libros · "+c.chapters+" de 1.189 capítulos con comentario reconocido por referencias, marcas o encabezados documentales · "+c.overlaps+" capítulos con fuentes solapadas.");add(out,"p",c.records+" bloques conservados · "+c.unassigned+" sin coordenada confirmada · "+c.exactRepeats+" repeticiones exactas.");add(out,"p",c.chapterLevelRecords+" bloques reconocidos mediante marcas editoriales · "+c.encodingReplacements+" caracteres de sustitución detectados al leer UTF-8 (conservados como reserva).");add(out,"p",c.headingRecords+" bloques vinculados por encabezado explícito del libro o salmo, sin asignación de versículos.");add(out,"p","La cobertura indicada no garantiza que todos los versículos tengan comentario propio.");
   const d=add(out,"details","");add(d,"summary","Capítulos sin comentario reconocido ("+report.missing.length+")");for(const x of report.missing)add(d,"p",x);if(report.reconciliation){const review=add(out,"details","");add(review,"summary","Conciliación documental");add(review,"p",new Set(report.reconciliation.recovered.map(x=>x.chapter)).size+" capítulos recuperados por encabezado explícito. El informe incluye correcciones de contexto, candidatos y encabezados breves para resolver las reservas, sin párrafos de comentario.")}
   $("book").replaceChildren();for(const b of M.books)option($("book"),b.code,b.name);chapters();
   const fragments=[...new Set(rows.filter(r=>!r.loc).flatMap(r=>r.sources.map(s=>s.file)))];$("fragmentFile").replaceChildren();for(const f of fragments)option($("fragmentFile"),f,f);
   $("reserved").hidden=!fragments.length;$("lookup").hidden=!rows.some(r=>r.loc);$("intro").textContent=rows.length?readyText():"No se reconocieron comentarios de la edición esperada.";$("status").textContent="Preparación local terminada.";if(rows.some(r=>r.loc)){$("setup").open=false;if(stored){$("manage").open=false;$("privateManage").open=false}else{$("manage").open=true;$("privateManage").open=true}}
   const q=new URLSearchParams(location.hash.slice(1));if(M.books.some(b=>b.code===q.get("libro"))){$("book").value=q.get("libro");chapters();if([...$("chapter").options].some(o=>o.value===q.get("capitulo"))){$("chapter").value=q.get("capitulo");const v=q.get("inicio");if(v&&/^[1-9]\d{0,2}$/.test(v)&&(!q.get("fin")||q.get("fin")===v))$("verse").value=v}read()}
  sync()
 }
 const message=s=>{$("privateStatus").textContent=s;$("manageStatus").textContent=s};
 function locked(){epoch++;V.lock();clear();files=[];$("files").value="";$("pass").value=$("otherPass").value=$("token").value="";$("permission").checked=$("remember").checked=false;$("intro").textContent=stored?"Inicia sesión para consultar tu Biblia de estudio guardada.":"Selecciona los originales para consultar esta colección localmente.";message("Biblioteca bloqueada.");sync()}
 async function operation(fn){if(busy)return;busy=true;sync();const mark=epoch;try{await fn(mark)}catch(e){if(mark===epoch)message("No completado: "+e.message)}finally{busy=false;$("token").value=$("pass").value=$("otherPass").value="";sync()}}
 async function checkOriginal(bytes){return P.unpack(await P.unseal(V.sessionKey(),bytes))}
 async function cache(bytes,mark){try{const binding=await P.sha(bytes),c=await C.encode(V.sessionKey(),binding,report,rows);if(mark===epoch&&V.isUnlocked())await P.writeCache(c)}catch{if(mark===epoch)message("Originales conservados. El catálogo rápido no pudo guardarse; se reconstruirá al ingresar.")}}
 async function openSaved(bytes,mark){
  if(!bytes||!V.isUnlocked()||mark!==epoch)return;
  message("Preparando Biblia de estudio guardada…");const binding=await P.sha(bytes);
  try{const saved=await P.read("catalogue");if(saved){const c=await C.decode(V.sessionKey(),binding,saved);if(mark!==epoch||!V.isUnlocked())return;activate(c.report,c.rows);$("intro").textContent=readyText();message("");return}}catch{}
  const original=await checkOriginal(bytes);if(mark!==epoch||!V.isUnlocked())return;
  await prepare(original.files,mark);if(mark!==epoch||!V.isUnlocked())return;
  const actual=new Map(report.files.map(x=>[x.name,x]));if(!original.rows.every(x=>{const y=actual.get(x.name);return y&&y.sha256===x.sha256&&y.bytes===x.bytes&&y.testament===x.testament})){message("Originales conservados; la extracción requiere revisión.");return}
  $("intro").textContent=readyText();message("");await cache(bytes,mark)
 }
 $("permission").onchange=sync;
 $("prepare").onclick=()=>operation(async mark=>{if(stored||!files.length||files.length>100)throw Error("Selecciona los HTML de la colección (máximo 100).");await prepare(files,mark)});
 $("unlock").onclick=()=>operation(async mark=>{const m=await S.start(V,"documentos-locales-v1",$("pass").value,$("otherPass").value,$("remember").checked,"unlock");if(mark!==epoch){V.lock();return}if(m.mode!=="manual")S.watch(locked);if(stored)await openSaved(await P.read(),mark);else message("Sesión privada iniciada. Puedes guardar los originales preparados.");if(m.mode==="manual")message("Acceso manual: este navegador no pudo conservar la sesión.")});
 $("lock").onclick=async()=>{await S.end();locked()};
 $("save").onclick=()=>operation(async mark=>{
  if(stored||!V.isUnlocked()||!$("permission").checked||!report)throw Error("Inicia sesión, prepara los 48 HTML y confirma los permisos.");
  message("Comprimiendo y cifrando los originales…");const bytes=await P.seal(V.sessionKey(),await P.pack(report.files,files));
  await checkOriginal(bytes);if(mark!==epoch||!V.isUnlocked())throw Error("Sesión cerrada.");
  await P.save(bytes);stored=true;files=[];$("files").value="";$("setup").open=false;$("intro").textContent=readyText();message("Colección guardada y comprobada en este dispositivo.");await cache(bytes,mark)
 });
 $("publish").onclick=()=>operation(async mark=>{
  if(!stored||!V.isUnlocked()||!$("permission").checked)throw Error("Confirma los permisos y guarda primero en este dispositivo.");
  const bytes=await P.read();await checkOriginal(bytes);if(mark!==epoch||!V.isUnlocked())throw Error("Sesión cerrada.");
  message("Guardando copia privada cifrada…");await P.remote($("token").value.trim()).publish(bytes);if(mark===epoch)message("Copia privada guardada y huella confirmada. Revoca la credencial de escritura cuando termines.")
 });
 $("recover").onclick=()=>operation(async mark=>{
  if(stored||!V.isUnlocked()||!$("permission").checked)throw Error("Inicia sesión y confirma los permisos; no se sustituye una copia existente.");
  const client=P.remote($("token").value.trim());await client.check();const bytes=await client.get(await client.meta());await checkOriginal(bytes);if(mark!==epoch||!V.isUnlocked())throw Error("Sesión cerrada.");await P.save(bytes);stored=true;await openSaved(bytes,mark)
 });
 async function init(){await operation(async mark=>{const bytes=await P.read();stored=!!bytes;if(stored){$("setup").open=false;$("manage").open=false;$("privateManage").open=false;}const m=await S.resume(V,"documentos-locales-v1");if(m){S.watch(locked);if(stored)await openSaved(bytes,mark);else {message("Sesión privada iniciada.");$("manage").open=true;}}else if(stored){$("intro").textContent="Inicia sesión para consultar tu Biblia de estudio guardada.";message("Copia local disponible.")}})}

 $("showFragments").onclick=()=>{const out=$("fragmentOutput");out.replaceChildren();for(const r of rows.filter(r=>!r.loc&&r.sources.some(s=>s.file===$("fragmentFile").value)))renderRecord(out,r)};
 $("download").onclick=()=>{if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="SN_BDA_08_inventario_comentarios.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 sync();init();
})();
