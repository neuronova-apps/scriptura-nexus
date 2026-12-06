"use strict";
window.mountSNPReview=function(client,config){
 const core=window.SNPReviewCore,$=id=>document.getElementById(id);
 const root=$("markdownReview"),status=$("reviewStatus"),catalog=$("reviewCatalog"),load=$("reviewLoad"),choice=$("reviewDocument"),mode=$("reviewFilter"),query=$("reviewQuery"),output=$("reviewRows"),stats=$("reviewStats"),prev=$("reviewPrev"),next=$("reviewNext"),pageLabel=$("reviewPage"),save=$("reviewExport");
 if(!core||![root,status,catalog,load,choice,mode,query,output,stats,prev,next,pageLabel,save].every(Boolean))throw Error("Módulo de revisión incompleto.");
 const PAGE=20,MAX=8*1024*1024,SOURCE_MAX=2*1024*1024;
 let owner=null,epoch=0,busy=false,docs=[],report=null,page=0,controller=null,transferred=0;
 const node=(tag,t)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;return n};
 function ensure(e){if(e!==epoch||!owner)throw Error("Sesión finalizada.")}
 function lock(){catalog.disabled=!owner||busy;choice.disabled=!owner||busy||!docs.length;load.disabled=!owner||busy||!choice.value;mode.disabled=query.disabled=save.disabled=!owner||busy||!report;const n=report?core.filter(report,mode.value,query.value).length:0;prev.disabled=!owner||busy||!report||page===0;next.disabled=!owner||busy||!report||(page+1)*PAGE>=n}
 function clearReport(){report=null;page=0;output.replaceChildren();stats.textContent="";pageLabel.textContent="";query.value="";mode.value="review";lock()}
 function setUser(user){const id=user?.id||null;if(id===owner)return;epoch++;controller?.abort();controller=null;owner=id;busy=false;docs=[];choice.replaceChildren();clearReport();status.textContent=owner?"Carga la lista de documentos con cotejo registrado.":"Inicia sesión para revisar los informes privados.";lock()}
 async function verify(e){ensure(e);const {data,error}=await client.auth.getUser();ensure(e);if(error||data?.user?.id!==owner)throw Error("No se pudo comprobar la sesión de SNP.")}
 async function run(fn){if(busy||!owner)return;const e=epoch;busy=true;controller=new AbortController();lock();try{await verify(e);await fn(e,controller.signal)}catch(err){if(e===epoch&&owner){status.textContent=err instanceof Error?err.message:"No se pudo completar la revisión.";}}finally{if(e===epoch){busy=false;controller=null;lock()}}}
 async function list(e){
  clearReport();docs=[];choice.replaceChildren();status.textContent="Consultando documentos con cotejo registrado…";
  for(let offset=0;offset<2000;offset+=100){
   const {data,error}=await client.from("snp_documents").select("id,original_name,coordinate_id:metadata->>w33d_artifact_id").eq("owner_id",owner).eq("status","processed").in("document_category",["contexto_libro","contexto_bloque"]).order("id",{ascending:true}).range(offset,offset+99);
   ensure(e);if(error||!Array.isArray(data))throw Error("No se pudo consultar el catálogo privado.");
   docs.push(...data.filter(x=>x.coordinate_id));if(data.length<100)break;if(offset===1900)throw Error("El catálogo supera el límite de consulta.");
  }
  docs.sort((a,b)=>a.original_name.localeCompare(b.original_name,"es"));
  choice.replaceChildren(...docs.map(r=>{const opt=node("option",r.original_name);opt.value=r.id;return opt}));
  status.textContent=docs.length?docs.length+" recursos disponibles. Selecciona uno y abre su informe.":"Todavía no hay documentos con cotejo W3.3D.";
 }
 async function bounded(stream,limit,e,track=false){
  if(!stream)throw Error("El navegador no permite leer el archivo.");
  const reader=stream.getReader(),chunks=[];let size=0;
  try{for(;;){const {done,value}=await reader.read();ensure(e);if(done)break;size+=value.length;if(track)transferred+=value.length;if(size>limit)throw Error("El archivo supera el límite de lectura.");chunks.push(value)}
   const out=new Uint8Array(size);let pos=0;for(const chunk of chunks){out.set(chunk,pos);pos+=chunk.length}return out;
  }finally{await reader.cancel().catch(()=>{});reader.releaseLock()}
 }
 async function download(row,bucket,max,e,signal,session){
  const size=Number(row.size_bytes),parts=String(row.storage_path).split("/");
  if(row.owner_id!==owner||row.storage_bucket!==bucket||parts[0]!==owner||parts.length!==(bucket==="snp-source-documents"?2:3)||parts.some(p=>!p||p==="."||p===".."||/[\\\u0000-\u001f]/.test(p))||!Number.isSafeInteger(size)||size<1||size>max||!/^[0-9a-f]{64}$/.test(row.sha256))throw Error("Registro de archivo privado no válido.");
  ensure(e);
  const res=await fetch(config.url+"/storage/v1/object/authenticated/"+bucket+"/"+parts.map(encodeURIComponent).join("/"),{headers:{apikey:config.key,Authorization:"Bearer "+session.access_token},cache:"no-store",credentials:"omit",redirect:"error",signal});
  ensure(e);if(!res.ok)throw Error("No se pudo recuperar el archivo privado (HTTP "+res.status+").");
  const bytes=await bounded(res.body,size,e,true),digest=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),b=>b.toString(16).padStart(2,"0")).join("");
  ensure(e);if(bytes.length!==size||digest!==row.sha256)throw Error("La huella SHA-256 o el tamaño no coincide.");
  return bytes;
 }
 async function artifact(doc,id,type,e,signal,session){
  const {data,error}=await client.from("snp_artifacts").select("id,owner_id,document_id,artifact_type,storage_bucket,storage_path,size_bytes,sha256,metadata").eq("id",id).eq("owner_id",owner).eq("document_id",doc.id).eq("artifact_type",type).single();
  ensure(e);
  if(error||!data||data.id!==id||data.owner_id!==owner||data.document_id!==doc.id||data.artifact_type!==type||data.metadata?.source_sha256!==doc.sha256||data.metadata?.artifact_sha256!==data.sha256||Number(data.metadata?.artifact_size_bytes)!==Number(data.size_bytes))throw Error("No se pudo verificar el artefacto "+type+".");
  const packed=await download(data,"snp-processed-artifacts",MAX,e,signal,session);
  const expanded=await bounded(new Blob([packed]).stream().pipeThrough(new DecompressionStream("gzip")),MAX,e);
  return {row:data,value:JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(expanded))};
 }
 async function open(e,signal){
  const id=choice.value;if(!docs.some(x=>x.id===id))throw Error("Selecciona un recurso comprobado.");
  clearReport();transferred=0;status.textContent="Verificando el original y los tres índices privados…";
  if(!window.DecompressionStream||!window.crypto?.subtle)throw Error("El navegador no admite la comprobación de archivos comprimidos.");
  const {data,error}=await client.from("snp_documents").select("id,owner_id,original_name,document_category,status,storage_bucket,storage_path,size_bytes,sha256,metadata").eq("id",id).eq("owner_id",owner).single();
  ensure(e);
  if(error||!data||data.owner_id!==owner||data.status!=="processed"||!["contexto_libro","contexto_bloque"].includes(data.document_category)||data.metadata?.w33_reference_validation!=="coordinate_checked")throw Error("No hay un cotejo disponible para este documento.");
  const doc={...data,size_bytes:Number(data.size_bytes)},m=doc.metadata;
  const sess=await client.auth.getSession();ensure(e);
  if(sess.error||sess.data?.session?.user?.id!==owner)throw Error("Sesión no disponible.");
  const session=sess.data.session;
  const raw=await download(doc,"snp-source-documents",SOURCE_MAX,e,signal,session);
  const a=await artifact(doc,m.w33_artifact_id,"markdown_structure_index",e,signal,session);
  const c=await artifact(doc,m.w33c_artifact_id,"markdown_reference_candidates",e,signal,session);
  const d=await artifact(doc,m.w33d_artifact_id,"markdown_coordinate_check",e,signal,session);
  ensure(e);
  const derived=core.derive(doc,raw,a.value,c.value,d.value,{structure:a.row,reference:c.row,coordinate:d.row});
  ensure(e);report=derived;
  const k=report.counts;
  stats.textContent=doc.original_name+" · "+k.mentions+" menciones cotejadas · "+k.review_items+" requieren revisión ("+k.extraction+" con advertencias de extracción; "+k.coordinate+" con discrepancias de cobertura; "+k.mixed+" en ambas categorías) · "+k.observations+" con particularidades editoriales/estructurales ("+k.informational_only+" solo informativas) · "+k.different_status+" con diferencias de estado entre ediciones (dato comparativo, no error por sí mismo) · "+k.clean+" sin alertas de este cotejo. Las categorías pueden superponerse.";
  status.textContent="Informe reclasificado en el navegador. Original y tres índices comprobados por SHA-256. Transferencia de archivos: "+(transferred/1000).toLocaleString("es-PE",{maximumFractionDigits:2})+" KB. Sin Render; sin cambios en los originales ni en Supabase.";
  paint();
 }
 function coordinate(r){
  const c=r.coordinate,b=r.books.join(" / ")||"Libro no determinado";
  const first=String(c.chapter_start)+(c.verse_start===null?"":":"+c.verse_start),end=String(c.chapter_end)+(c.verse_end===null?"":":"+c.verse_end);
  return b+" "+first+(first===end?"":"–"+end);
 }
 function classificationText(r){
  if(r.classification==="extraction")return "Advertencia de extracción: revisar la interpretación de la cita; no es un error confirmado.";
  if(r.classification==="coordinates")return "Discrepancia de cobertura: revisar las coordenadas de las ediciones afectadas; no es un error confirmado.";
  if(r.classification==="mixed")return "Revisión combinada: hay una advertencia de extracción y una discrepancia de cobertura; ninguna constituye por sí sola un error confirmado.";
  return "Observación editorial/estructural: la cobertura está completa. Esta diferencia no requiere corregir el Markdown.";
 }
 function pageDescription(mode){
  if(mode==="review")return "menciones que requieren revisión";
  if(mode==="extraction")return "advertencias de extracción";
  if(mode==="coordinates")return "discrepancias de cobertura";
  if(mode==="observations")return "observaciones editoriales/estructurales";
  if(mode==="different")return "menciones con diferencias de estado";
  return "resultados clasificados";
 }
 function paint(){
  if(!owner||!report)return;
  const rows=core.filter(report,mode.value,query.value),last=Math.max(0,Math.ceil(rows.length/PAGE)-1);page=Math.min(page,last);
  output.replaceChildren();
  for(const r of rows.slice(page*PAGE,(page+1)*PAGE)){
   const article=node("article");article.className="snp-review-row";
   article.append(node("h4","#"+r.id+" · "+r.literal));
   const classification=node("p",classificationText(r));classification.className="snp-review-classification";article.append(classification);
   article.append(node("p","Línea "+r.line+", columna "+r.column_start+" · fragmento "+r.chunk_id+" · "+(r.sections.map(s=>s.title+" (línea "+s.line+")").join(" / ")||"Sin encabezado asociado.")),node("p","Coordenada candidata: "+coordinate(r)));
   if(r.anchor)article.append(node("p","Cita base #"+r.anchor.id+": "+(r.anchor.literal||"No localizada")));
   const ctx=node("p",r.context.text);ctx.className="snp-review-context";article.append(ctx);
   for(const cause of r.causes){const p=node("p");p.append(node("strong",cause.label+(cause.editions.length?" · "+cause.editions.join(", "):"")+": "),document.createTextNode(cause.action+" ["+cause.code+"]"));article.append(p)}
   for(const observation of r.observations){const p=node("p");p.append(node("strong","Observación editorial · "+observation.label+(observation.editions.length?" · "+observation.editions.join(", "):"")+": "),document.createTextNode(observation.action+" ["+observation.code+"]"));article.append(p)}
   if(r.different)article.append(node("p","Comparación entre ediciones: "+(r.different_editions.join(", ")||"hay estados nativos distintos")+". Esta diferencia se presenta como información comparativa, no como una causa de error."));
   const details=node("details");details.append(node("summary","Ver resultado por edición y localizadores nativos"));
   for(const e of core.EDITIONS){const v=r.editions[e];details.append(node("p",e+" · "+core.LABELS[v.status]+(v.reason?" · "+v.reason:"")+(v.flags?.length?" · "+v.flags.join(", "):"")+(v.found_units!==undefined?" · "+v.found_units+" unidades localizadas / "+v.missing_units+" faltantes":"")));if(v.native_selectors_sample?.length){const unique=[...new Set(v.native_selectors_sample)];const repeated=v.native_selectors_sample.length-unique.length;details.append(node("p","Muestra de localizadores nativos únicos: "+unique.join(", ")+(repeated?" · "+repeated+" repeticiones de localizadores compartidos en la muestra":"")))}if(v.missing_sample?.length)details.append(node("p","Muestra de ausencias: "+JSON.stringify(v.missing_sample)))}
   article.append(details,node("p",r.requires_review?"Estado: pendiente de revisión humana. No se aplica ningún cambio al Markdown.":"Estado: observación informativa. No se requiere corregir el Markdown por esta particularidad."));output.append(article);
  }
  if(!rows.length)output.append(node("p","No hay resultados para este filtro."));
  pageLabel.textContent=rows.length?((page*PAGE+1)+"–"+Math.min((page+1)*PAGE,rows.length)+" de "+rows.length+" "+pageDescription(mode.value)):"0 "+pageDescription(mode.value);
  lock();
 }
 async function exportReport(e){
  if(!report)throw Error("Abre un informe primero.");
  ensure(e);const out=new Blob([JSON.stringify(report,null,2)],{type:"application/json"});
  const uri=URL.createObjectURL(out),a=node("a");a.href=uri;a.download=report.document.original_name.replace(/\.(md|markdown)$/i,"")+"-W33E1-revision.json";document.body.append(a);
  try{a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(uri),1000)}
  status.textContent="Exportación local solicitada. El informe contiene datos privados; no lo publiques sin revisar su contenido.";
 }
 catalog.addEventListener("click",()=>run(list));choice.addEventListener("change",()=>{clearReport();status.textContent="Abre el informe del recurso seleccionado."});
 load.addEventListener("click",()=>run(open));mode.addEventListener("change",()=>{page=0;paint()});query.addEventListener("input",()=>{page=0;paint()});
 prev.addEventListener("click",()=>{if(page>0){page--;paint()}});next.addEventListener("click",()=>{page++;paint()});save.addEventListener("click",()=>run(exportReport));
 lock();return {setUser};
};