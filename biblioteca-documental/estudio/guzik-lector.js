"use strict";
(function(){
 const $=id=>document.getElementById(id), M=window.SNBDA08, P=window.SNGuzikPackage, V=window.SNGuzikPrivate, S=window.SNBDA08StudySession;
 let documentBook=null, sourceBytes=null,importEpoch=0,queryEpoch=0,size=2,stored=false,busy=false,sessionSeen=null;
 const add=(p,tag,text)=>{const el=document.createElement(tag);el.textContent=text;p.append(el);return el};
 const option=(p,value,label)=>{const o=add(p,"option",label);o.value=value;return o};
 const navHref=(book,chapter,first,last)=>"../#"+new URLSearchParams({libro:book,capitulo:String(chapter),...(first?{inicio:String(first)}:{}),...(last?{fin:String(last)}:{})});
 function reader(){
  if($("studyEdition").value==="guzik")$("reader").href=documentBook?navHref($("guzikBook").value,$("guzikChapter").value):"../";
  else if($("studyEdition").value==="jfb")$("reader").href=$("book").value&&$("chapter").value?navHref($("book").value,$("chapter").value,$("verse").value):"../";
 }
 function switchEdition(){
  queryEpoch++;
  const guzik=$("studyEdition").value==="guzik";
  $("jfbReader").hidden=$("jfbManagement").hidden=$("studyEdition").value!=="jfb";$("guzikReader").hidden=!guzik;reader();if(guzik&&stored&&!documentBook&&S.isUnlocked()&&!busy)return openLocal();
 }
 function clearQuery(){queryEpoch++;$("guzikOutput").replaceChildren();$("guzikQueryStatus").textContent="";reader()}
 function chapters(){
  $("guzikChapter").replaceChildren();
  const book=documentBook?.books.find(b=>b.usfm===$("guzikBook").value);
  for(const c of book?.capitulos||[])option($("guzikChapter"),String(c.capitulo),String(c.capitulo));
  clearQuery();
 }
 function sync(){
  const allowed=S.isUnlocked(),permission=$("guzikPermission").checked;
  $("guzikFile").disabled=busy||!allowed||stored;
  $("guzikOpen").disabled=busy||!allowed||stored||!$("guzikFile").files.length;
  $("guzikClose").hidden=!documentBook&&!busy;
  $("guzikSave").disabled=busy||!allowed||!permission||stored||!sourceBytes;
  $("guzikPublish").disabled=busy||!allowed||!permission||!stored;
  $("guzikRecover").disabled=busy||!allowed||!permission||stored;
  $("guzikToken").disabled=busy||!allowed;
  $("guzikPermission").disabled=busy||!allowed;
  $("guzikOpenSaved").hidden=!stored||!!documentBook;
  $("guzikOpenSaved").disabled=busy||!allowed;
  $("guzikLocalStatus").textContent=stored?"Copia cifrada disponible en este dispositivo.":allowed?"Todavía no hay una copia guardada.":"Inicia sesión privada para abrir y guardar la obra.";
 }
 function clearDocument(){
  documentBook=null;sourceBytes=null;$("guzikFile").value="";$("guzikLookup").hidden=true;$("guzikImport").open=true;clearQuery();
 }
 function close(){
  importEpoch++;busy=false;clearDocument();$("guzikStatus").textContent="";$("guzikToken").value="";sync();
 }
 function guardFor(mark){return ()=>{if(mark!==importEpoch||!S.isUnlocked())throw Error("Acceso cerrado o selección cancelada.")}}
 async function operation(fn){
  if(busy||!S.isUnlocked())return;
  busy=true;const mark=++importEpoch,guard=guardFor(mark);sync();
  try{await fn(guard)}catch(e){if(mark===importEpoch)$("guzikPrivateStatus").textContent="No completado: "+e.message}
  finally{if(mark===importEpoch){busy=false;$("guzikToken").value="";sync()}}
 }
 async function prepare(bytes,guard){
  guard();$("guzikStatus").textContent="Comprobando el documento…";
  const candidate=await P.open(bytes,M.books,(done,total)=>{guard();$("guzikStatus").textContent="Comprobando el documento ("+done+" de "+total+")…"},guard);
  guard();return candidate;
 }
 function activate(candidate,bytes){
  documentBook=candidate;sourceBytes=bytes;$("guzikBook").replaceChildren();
  for(const b of candidate.books)option($("guzikBook"),b.usfm,b.libro);
  chapters();
  const prior=$("book").value;if(candidate.books.some(b=>b.usfm===prior)){const c=$("chapter").value;$("guzikBook").value=prior;chapters();if([...$("guzikChapter").options].some(o=>o.value===c))$("guzikChapter").value=c}
  $("guzikLookup").hidden=false;$("guzikImport").open=false;$("guzikStatus").textContent="Documento disponible para consulta.";reader();sync();return read()
 }
 async function open(){
  const file=$("guzikFile").files[0];if(!file||stored)return;
  if(file.size>32*1024*1024){$("guzikStatus").textContent="El documento supera el tamaño admitido.";return}
  return operation(async guard=>{
   clearDocument();const bytes=new Uint8Array(await file.arrayBuffer());const candidate=await prepare(bytes,guard);guard();await activate(candidate,bytes);
  });
 }
 async function openLocal(){
  return operation(async guard=>{
   const encrypted=await V.read();guard();if(!encrypted)throw Error("No hay una copia local.");
   stored=true;const bytes=await S.unsealGuzik(encrypted);const candidate=await prepare(bytes,guard);guard();await activate(candidate,null);
  })
 }
 async function sessionChanged(){
  const unlocked=S.isUnlocked();
  if(unlocked===sessionSeen){sync();return}
  sessionSeen=unlocked;close();$("guzikPermission").checked=false;
  if(!unlocked){stored=false;$("guzikPrivateStatus").textContent="";sync();return}
  return operation(async guard=>{
   const encrypted=await V.read();guard();stored=!!encrypted;sync();
   if(stored&&$("studyEdition").value==="guzik"){const bytes=await S.unsealGuzik(encrypted);const candidate=await prepare(bytes,guard);guard();await activate(candidate,null)}
  })
 }
 $("guzikSave").onclick=()=>operation(async guard=>{
  if(!sourceBytes||stored||!$("guzikPermission").checked)throw Error("Abre el documento y confirma los permisos.");
  const bytes=sourceBytes,encrypted=await S.sealGuzik(bytes);
  if(await P.sha(await S.unsealGuzik(encrypted))!==await P.sha(bytes))throw Error("No se pudo comprobar la copia cifrada.");
  guard();await V.save(encrypted);guard();stored=true;sourceBytes=null;$("guzikPrivateStatus").textContent="Documento guardado y comprobado en este dispositivo.";
 });
 $("guzikPublish").onclick=()=>operation(async guard=>{
  if(!stored||!$("guzikPermission").checked)throw Error("Guarda primero el documento y confirma los permisos.");
  const encrypted=await V.read();await S.unsealGuzik(encrypted);guard();
  const remote=V.remote($("guzikToken").value.trim());await remote.publish(encrypted,guard);guard();$("guzikPrivateStatus").textContent="Copia privada de David Guzik guardada y huella comprobada.";
 });
 $("guzikRecover").onclick=()=>operation(async guard=>{
  if(stored||!$("guzikPermission").checked)throw Error("Confirma los permisos. No se sustituye una copia existente.");
  const remote=V.remote($("guzikToken").value.trim());await remote.check();const encrypted=await remote.get(await remote.meta());guard();
  const bytes=await S.unsealGuzik(encrypted);const candidate=await prepare(bytes,guard);guard();await V.save(encrypted);guard();stored=true;await activate(candidate,null);
  $("guzikPrivateStatus").textContent="Copia privada recuperada y comprobada.";
 });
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
   const {item,block}=await source.chapter(book,chapter,()=>{if(mark!==queryEpoch||source!==documentBook||!S.isUnlocked())throw Error("Consulta cancelada.")});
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
 $("guzikFile").onchange=sync;$("guzikPermission").onchange=sync;$("guzikOpenSaved").onclick=openLocal;
 $("guzikBook").onchange=chapters;$("guzikChapter").onchange=clearQuery;$("guzikLookup").onsubmit=e=>{e.preventDefault();return read()};
 $("guzikSmaller").onclick=()=>adjust(-1);$("guzikLarger").onclick=()=>adjust(1);
 window.addEventListener("sn-study-session-change",sessionChanged);
 window.addEventListener("pagehide",close);
 window.addEventListener("pageshow",e=>{if(e.persisted){sessionSeen=null;sessionChanged()}});
 $("guzikOpen").disabled=true;switchEdition();sessionChanged();
})();
