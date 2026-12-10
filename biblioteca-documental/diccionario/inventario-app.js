"use strict";
(function(){
 const $=id=>document.getElementById(id),M=window.SNBDA07Inventory,E=window.SNBDA07Extraction,L=window.SNBDA07Links,P=window.SNBDA07Private,V=window.SNPBibleVault("documentos-locales-v1"),S=window.SNBDASession,C=window.SNBDA07Cache,Q=window.SNBDA07Verify;
 let report=null,busy=false,records=[],matches=[],page=0,selectedFiles=[],stored=false,epoch=0,finalReport=null,indexGroups=null,indexWork=null,indexLetter=null;
 const names={lexham:"Diccionario Bíblico Lexham",thematic:"Índice temático de Strong",unidentified:"Obra no identificada",ambiguous:"Identidad ambigua",error:"No examinado"};
 function reset(){finalReport=null;$("verifyDownload").disabled=true;$("verifyResult").replaceChildren();$("verifyStatus").textContent="";$("sessionIntro").textContent="Preparando el diccionario…";$("download").disabled=true;report=null;selectedFiles=[];records=[];matches=[];page=0;$("lookup").hidden=true;indexGroups=null;indexWork=null;indexLetter=null;$("alphabetIndex").hidden=true;$("alphabetLetters").replaceChildren();$("alphabetCount").textContent="";$("searchStatus").textContent="";$("searchResults").replaceChildren();$("searchPages").hidden=true;$("results").replaceChildren()}
 $("files").onchange=()=>{if(busy)return;reset();$("status").textContent=$("files").files.length+" archivos seleccionados.";syncPrivate()};
 async function prepare(files){
  if(busy)return;reset();if(!files.length){$("status").textContent="Selecciona los HTML originales.";return}
  if(files.length>150){$("status").textContent="Selecciona hasta 150 HTML.";return}
  busy=true;const mark=epoch;syncPrivate();
  try{
   const rows=[],parsed=[],seen=new Set();
   for(const [i,file] of files.entries()){
    if(mark!==epoch)return;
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
   if(mark!==epoch)return;
   report=M.summarize(rows);report.schema="SN-BDA-07-EXTRACCION-1";report.version="097";report.extraction=E.reconcile(parsed);records=E.catalog(parsed);report.reconciliation=E.diagnose(records);report.references=L.audit(records);E.indexTitles(records);renderReport();
   selectedFiles=files.slice();$("download").disabled=false;$("lookup").hidden=!records.length;if(records.length){browse("A");$("manage").open=false;$("sessionIntro").textContent="Diccionarios preparados para esta sesión. Puedes consultar términos y referencias bíblicas."}$("status").textContent="Comprobación local terminada. Puedes consultar los registros de esta sesión y descargar el informe."
  }finally{busy=false;syncPrivate()}
 }
 $("check").onclick=()=>prepare([...$("files").files]).catch(e=>{$("status").textContent="No completado: "+e.message});

 function renderReport(){const out=$("results");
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
 }
 function makeLink(label,href){const a=document.createElement("a");a.textContent=label;a.href=href;a.target="_blank";a.rel="noopener noreferrer";return a}

 function updateAlphabet(){
  const work=$("work").value;
  if(!indexGroups||indexWork!==work){indexGroups=E.alphabetical(records,work);indexWork=work}
  $("alphabetIndex").hidden=!records.length;
  const letters=$("alphabetLetters"),counts=[...indexGroups.values()].reduce((n,v)=>n+v.length,0);
  letters.replaceChildren();
  for(const [letter,rows] of indexGroups){const b=document.createElement("button");b.type="button";b.textContent=letter;b.disabled=!rows.length;b.setAttribute("aria-pressed",String(indexLetter===letter));b.setAttribute("aria-label",(letter==="#"?"Otros títulos":letter)+" · "+rows.length+" registros");b.title=rows.length+" registros";b.onclick=()=>{if(busy)return;$("term").value="";$("mode").value="title";browse(letter)};letters.append(b)}
  $("alphabetCount").textContent=counts.toLocaleString("es-PE")+" registros con título en la selección de obras.";
 }
 function browse(letter=indexLetter){
  page=0;updateAlphabet();
  indexLetter=indexGroups.get(letter)?.length?letter:[...indexGroups].find(([,rows])=>rows.length)?.[0]||null;
  matches=indexLetter?indexGroups.get(indexLetter):[];updateAlphabet();
  $("searchStatus").textContent=indexLetter?(indexLetter==="#"?"Otros títulos":"Letra "+indexLetter)+" · "+matches.length.toLocaleString("es-PE")+" registros.":"No hay títulos disponibles en esta selección.";
  renderSearch()
 }
 function query(){
  page=0;const term=$("term").value,work=$("work").value,mode=$("mode").value;
  if(!term.trim()&&mode!=="fragments"){browse();return}
  indexLetter=null;updateAlphabet();
  if(mode==="fragments"){const fragments=records.filter(r=>r.kind==="fragment"&&(work==="all"||r.work===work)&&r.blocks.some(b=>b.kind!=="separator"&&(b.text.trim()||b.images.length)));matches=term.trim()?E.search(fragments,term,work,"text"):fragments;$("searchStatus").textContent=matches.length+" fragmentos sin título asignado. No constituyen artículos identificados."}
  else{matches=E.search(records,term,work,mode);$("searchStatus").textContent=matches.length+" resultados."+(matches.length===0&&mode==="title"?" Prueba buscar en títulos y contenido o fragmentos sin título.":"")}
  renderSearch()
 }
 function renderSearch(){
  const out=$("searchResults");out.replaceChildren();
  const slice=matches.slice(page*20,page*20+20);
  $("searchPages").hidden=matches.length<=20;$("prev").disabled=page===0;$("next").disabled=(page+1)*20>=matches.length;$("position").textContent=matches.length?(page*20+1)+"–"+Math.min((page+1)*20,matches.length)+" de "+matches.length:"";
  for(const r of slice){
   const card=document.createElement("article"),h=document.createElement("h3"),source=document.createElement("p"),detail=document.createElement("details"),summary=document.createElement("summary");
   h.textContent=r.title||"Fragmento sin título asignado";source.textContent=names[r.work];summary.textContent=r.kind==="fragment"?"Leer fragmento original":"Leer contenido original";detail.append(summary);if(r.kind==="fragment"){const origin=document.createElement("p");origin.textContent="Procedencia: "+[...new Set(r.sources.map(s=>s.file))].join(" · ")+"; no se atribuye a un artículo concreto.";card.append(h,source,origin);const q=E.searchFold($("term").value);if(q){const found=r.blocks.find(b=>E.searchFold(b.text).includes(q));if(found){const preview=document.createElement("p");preview.textContent=found.text;card.append(preview)}}}
   // Build plain text nodes only; never attach original markup, scripts or links.
   detail.addEventListener("toggle",()=>{if(!detail.open||detail.childNodes.length>1)return;for(const b of r.blocks){const p=document.createElement(b.kind==="subsection"?"h4":"p");p.textContent=b.text;p.dir="auto";detail.append(p);if(b.images.length){const note=document.createElement("p");note.textContent="Imagen referenciada en el original (no disponible en esta consulta).";detail.append(note)}}const refs=L.collect(r);if(refs.length){const d=document.createElement("details"),s=document.createElement("summary");s.textContent="Referencias bíblicas";d.append(s);for(const ref of refs){const p=document.createElement("p");if(ref.state==="linked")p.append(makeLink(ref.label,ref.href));else p.textContent=ref.label+" (conservada en el original; enlace local no disponible)";d.append(p)}detail.append(d)}const searches=L.searches(r.title);if(searches.length){const actions=document.createElement("div");actions.className="actions";for(const x of searches)actions.append(makeLink(x.label,x.href));detail.append(actions);const p=document.createElement("p");p.textContent="Estas opciones realizan búsquedas por el término; no establecen equivalencias léxicas.";detail.append(p)}});
   if(r.kind!=="fragment")card.append(h,source);card.append(detail);out.append(card)
  }
 }
 $("lookup").onsubmit=e=>{e.preventDefault();if(!busy)query()};
 $("term").addEventListener("input",()=>{if(busy||!records.length)return;if(!$("term").value.trim()&&$("mode").value!=="fragments"){browse();return}indexLetter=null;updateAlphabet();matches=[];page=0;$("searchStatus").textContent="Pulsa Consultar para buscar el término.";renderSearch()});
 for(const id of ["work","mode"])$(id).addEventListener("change",()=>{if(!busy&&records.length)query()});
 $("prev").onclick=()=>{if(page>0){page--;renderSearch()}};$("next").onclick=()=>{if((page+1)*20<matches.length){page++;renderSearch()}};

 function syncPrivate(){
  const u=V.isUnlocked(),allowed=$("privatePermission").checked,complete=report?.counts.lexham===60&&report?.counts.thematic===4&&report.selected===64&&report.unique===64;
  $("privateAccess").hidden=u;$("privateLock").hidden=!u;
  $("importSetup").hidden=stored;$("privateSave").hidden=stored;$("privateRetrieve").hidden=stored;
  $("inventoryReview").hidden=!report;$("documentReview").hidden=!stored||!u;
  for(const id of ["files","check","privateUnlock","privateLock","privatePass","privateOtherPass","privateRemember","privatePermission","privateToken"])$(id).disabled=busy;
  $("privateSave").disabled=busy||!u||!allowed||!complete||stored;
  $("privatePublish").disabled=busy||!u||!allowed||!stored;
  $("privateRetrieve").disabled=busy||!u||!allowed||stored;
  $("verifyDocuments").disabled=busy||!u||!stored||!report||!records.length;$("verifyDownload").disabled=busy||!u||!finalReport;
 }
 const message=s=>{$("privateStatus").textContent=s;$("privateManageStatus").textContent=s};
 function clearPrivate(){epoch++;V.lock();reset();$("files").value="";$("term").value="";$("privateToken").value="";$("privatePass").value=$("privateOtherPass").value="";$("privateRemember").checked=false;$("privatePermission").checked=false;message("Biblioteca bloqueada. Inicia sesión para consultar la copia guardada.");syncPrivate()}
 async function operation(fn){if(busy)return;busy=true;syncPrivate();try{return await fn()}catch(e){message("No completado: "+e.message);return null}finally{busy=false;$("privateToken").value="";$("privatePass").value=$("privateOtherPass").value="";syncPrivate()}}
 async function loadSaved(bytes){const mark=epoch,pack=await P.unpack(await P.unseal(V.sessionKey(),bytes));if(mark!==epoch||!V.isUnlocked())throw Error("Sesión cerrada.");return pack}
 async function afterUnlock(bytes){
  const mark=epoch;if(bytes===undefined)bytes=await P.read();if(mark!==epoch||!V.isUnlocked())return null;stored=!!bytes;
  if(!bytes){message("No hay diccionarios guardados en este dispositivo. Puedes preparar la colección o recuperar tu copia privada.");$("manage").open=true;return null}
  $("sessionIntro").textContent="Abriendo el diccionario privado…";
  const binding=await P.sha(bytes);
  try{const saved=await P.read("catalogue");if(saved){const cached=await C.decode(V.sessionKey(),binding,saved);if(mark!==epoch||!V.isUnlocked())return null;return {cached,binding,mark}}}catch{/* Derived cache is disposable; originals remain intact. */}
  if(mark!==epoch||!V.isUnlocked())return null;
  message("Preparando el catálogo por primera vez o después de una actualización…");
  const pack=await loadSaved(bytes);return {pack,binding,mark}
 }
 async function cacheCurrent(binding,mark){
  if(mark!==epoch||!V.isUnlocked()||!report||report.counts.error!==0)return;
  const r=report,rows=records;
  try{const cipher=await C.encode(V.sessionKey(),binding,r,rows);if(mark!==epoch||!V.isUnlocked()||report!==r||records!==rows)return;await P.writeCache(cipher)}
  catch{if(mark===epoch&&V.isUnlocked()&&report===r)message("Diccionario disponible. No se pudo guardar el catálogo rápido; se conservaron los originales.")}
 }
 async function activate(result){
  if(!result||!V.isUnlocked()||result.mark!==epoch)return;
  if(result.cached){reset();report=result.cached.report;records=result.cached.records;E.indexTitles(records,result.cached.titles);renderReport();$("download").disabled=false;$("lookup").hidden=!records.length;if(records.length)browse("A");$("status").textContent="Catálogo local comprobado."}
  else{await prepare(result.pack.files);if(result.mark!==epoch||!V.isUnlocked())return}
  stored=true;if(report?.counts.lexham!==60||report?.counts.thematic!==4||report?.counts.error!==0){message("La copia está conservada, pero la preparación requiere revisión.");return}
  selectedFiles=[];$("files").value="";message("");$("sessionIntro").textContent="Diccionario privado disponible.";$("manage").open=false;$("inventoryReview").open=false;$("documentReview").open=false;$("privateManage").open=false;syncPrivate();
  if(!result.cached)await cacheCurrent(result.binding,result.mark)
 }
 $("privatePermission").onchange=syncPrivate;
 $("privateUnlock").onclick=async()=>{const pack=await operation(async()=>{const m=await S.start(V,"documentos-locales-v1",$("privatePass").value,$("privateOtherPass").value,$("privateRemember").checked,"unlock");if(m.mode!=="manual")S.watch(clearPrivate);const p=await afterUnlock();if(m.mode==="manual")message("Acceso manual: este navegador no pudo conservar la sesión.");return p});await activate(pack)};
 $("privateLock").onclick=async()=>{await S?.end();clearPrivate()};
 $("privateSave").onclick=()=>operation(async()=>{
  if(!$("privatePermission").checked||!V.isUnlocked()||stored||!report)throw Error("Confirma los permisos de uso y prepara la colección completa.");
  const mark=epoch,rows=report.files,files=selectedFiles.slice();message("Comprimiendo y cifrando los originales…");const bytes=await P.seal(V.sessionKey(),await P.pack(rows,files));await loadSaved(bytes);
  if(mark!==epoch||!V.isUnlocked())throw Error("Sesión cerrada.");await P.save(bytes);stored=true;selectedFiles=[];$("files").value="";message("Colección guardada y comprobada en este dispositivo. No necesitas volver a importar los originales.");await cacheCurrent(await P.sha(bytes),mark)
 });
 $("privatePublish").onclick=()=>operation(async()=>{
  if(!$("privatePermission").checked||!V.isUnlocked()||!stored)throw Error("Confirma permisos y guarda primero la colección local.");
  if(!confirm("¿Guardar la colección cifrada en tu repositorio privado? No se sustituirá una copia existente."))return;
  const bytes=await P.read();if(!bytes)throw Error("No hay copia local.");await loadSaved(bytes);
  const client=P.remote($("privateToken").value.trim());message("Guardando y verificando la copia cifrada privada…");await client.publish(bytes);message("Copia privada guardada y huella confirmada. Revoca la credencial de escritura cuando termines.")
 });
 $("privateRetrieve").onclick=async()=>{const pack=await operation(async()=>{
  if(!$("privatePermission").checked||!V.isUnlocked()||stored)throw Error("Confirma permisos e inicia sesión. No se sustituirá una copia local.");
  const client=P.remote($("privateToken").value.trim());await client.check();message("Recuperando la copia cifrada…");const mark=epoch,bytes=await client.get(await client.meta()),pack=await loadSaved(bytes);
  if(mark!==epoch||!V.isUnlocked())throw Error("Sesión cerrada.");await P.save(bytes);stored=true;return {pack,binding:await P.sha(bytes),mark}
 });await activate(pack)};
 async function init(){try{const result=await operation(async()=>{const bytes=await P.read();stored=!!bytes;if(stored)$("manage").open=false;const m=await S?.resume(V,"documentos-locales-v1");if(m){S.watch(clearPrivate);return afterUnlock(bytes)}else{$("sessionIntro").textContent=stored?"Inicia sesión para consultar tu diccionario guardado.":"Inicia sesión o prepara los diccionarios para esta consulta temporal.";message(stored?"Copia local disponible.":"La consulta temporal no requiere guardar datos.");return null}});await activate(result)}catch(e){message(e.message)}finally{syncPrivate()}}

 $("verifyDocuments").onclick=()=>operation(async()=>{
  finalReport=null;$("verifyResult").replaceChildren();$("verifyStatus").textContent="Comprobando los originales cifrados…";
  const mark=epoch,active=()=>mark===epoch&&V.isUnlocked(),bytes=await P.read();
  if(!bytes||!active()||!report)throw Error("Primero abre tu diccionario privado.");
  const pack=await loadSaved(bytes),byName=new Map(report.files.map(r=>[r.name,r])),originalsMatch=pack.rows.every(r=>{const v=byName.get(r.name);return v&&v.sha256===r.sha256&&v.bytes===r.bytes&&v.work===r.work});
  if(!originalsMatch)throw Error("La consulta actual no corresponde a los originales guardados. Recarga la página.");
  const assets=Object.create(null);let images=0,otherImages=0,target=null;
  for(const [i,f] of pack.files.entries()){
   if(!active())return;$("verifyStatus").textContent="Examinando referencias y estructura "+(i+1)+" de "+pack.files.length+"…";
   let text=new TextDecoder("utf-8").decode(await f.arrayBuffer());if(text.includes("\ufffd"))text=new TextDecoder("windows-1252").decode(await f.arrayBuffer());
   if(!active())return;
   const template=document.createElement("template");template.innerHTML=text;template.content.querySelectorAll("script,style,iframe,object,embed,link,meta,noscript").forEach(x=>x.remove());
   const isTarget=/^diccionario b[ií]blico lexham60\.html$/i.test(f.name);
   // Scan references in inert markup; only local PNG basenames are exported, not URLs or article text.
   const footers=[...template.content.querySelectorAll("footer,[style]")].filter(e=>e.tagName==="FOOTER"||M.style(e.getAttribute("style"))["mso-element"]==="footer");
   for(const im of template.content.querySelectorAll("img")){if(footers.some(x=>x.contains(im))||im.closest("template,script,style,noscript"))continue;images++;const name=Q.pngName(im.getAttribute("src"));if(!name){otherImages++;continue}if(!assets[name])assets[name]={name,references:0,files:[]};assets[name].references++;if(!assets[name].files.includes(f.name))assets[name].files.push(f.name)}
   if(isTarget)target={name:f.name,sha256:byName.get(f.name).sha256,...Q.profile(template.content,"thematic")};
  }
  if(!active())return;
  finalReport={schema:"SN-BDA-07-VERIFICACION-DOCUMENTAL-1",version:"099",originals:{count:pack.files.length,manifestMatches:originalsMatch,cipherSha256:await P.sha(bytes)},file60:target,images:{references:images,otherReferences:otherImages,distinctPngNames:Object.keys(assets).length,assets:Object.values(assets),pngBinaryStored:0},catalog:Q.catalogSummary(records),extraction:report.extraction,reconciliation:report.reconciliation,references:report.references};
  if(!active()){finalReport=null;return}
  const out=$("verifyResult"),p=s=>{const el=document.createElement("p");el.textContent=s;out.append(el)};
  p("64 originales comprobados mediante sus huellas; coinciden con el catálogo de consulta.");
  p(target?"Archivo 60: "+target.nonemptyParagraphs+" párrafos no vacíos · "+target.paragraphCharacters+" caracteres de párrafos · "+target.articles+" encabezados reconocidos · "+target.fragmentParagraphs+" párrafos sin asignar · "+target.links+" enlaces.":"Archivo 60: nombre esperado no localizado; no se presume su ausencia editorial.");
  p(images+" referencias gráficas en los originales · "+Object.keys(assets).length+" nombres PNG distintos · "+otherImages+" referencias de otro tipo. Los binarios PNG todavía no forman parte de la copia.");
  for(const x of Object.values(assets))p(x.name+" · "+x.references+" referencias en "+x.files.length+" archivos.");
  p("El informe contiene recuentos, estilos, nombres de archivos y huellas; no contiene textos de artículos ni credenciales. No certifica identidad editorial exhaustiva.");
  $("verifyStatus").textContent="Verificación local terminada. Descarga el informe final.";syncPrivate()
 });
 $("verifyDownload").onclick=()=>{if(!finalReport||!V.isUnlocked())return;const url=URL.createObjectURL(new Blob([JSON.stringify(finalReport,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="SN_BDA_07_verificacion_documental.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 syncPrivate();init();
 $("download").onclick=()=>{if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="SN_BDA_07_extraccion_diccionarios.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
})();
