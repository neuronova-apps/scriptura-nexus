"use strict";
(function(){
 const $=id=>document.getElementById(id),P=window.SNExpositorPackage,V=window.SNExpositorPrivate,S=window.SNBDA08StudySession,M=window.SNBDA08;
 let source=null,sourceBytes=null,generation=0,query=0,busy=false,size=2,stored=false,sessionSeen=null;
 const active=()=>$("studyEdition").value==="expositor",unlocked=()=>S.isUnlocked();
 const add=(parent,tag,text)=>{const e=document.createElement(tag);e.textContent=text;parent.append(e);return e};
 const option=(parent,value,label)=>{const e=add(parent,"option",label);e.value=String(value)};
 const book=()=>$("expositorBook").value,chapter=()=>Number($("expositorChapter").value);
 function reader(){
  if(!active())return;
  const aligned=!(book()==="PSA"&&chapter()===47||book()==="3JN"&&chapter()===1);
  $("reader").href=source?"../#"+new URLSearchParams({libro:book(),capitulo:String(chapter()),...(aligned&&$("expositorVerse").value?{inicio:$("expositorVerse").value}:{})}):"../";
 }
 function sync(){
  $("expositorFile").disabled=busy||!unlocked()||stored;
  $("expositorOpen").disabled=busy||!unlocked()||stored||!$("expositorFile").files.length;
  $("expositorClose").hidden=!source&&!busy;
  $("expositorLookup").hidden=!source;
  const permission=$("expositorPermission").checked,allowed=unlocked();
  $("expositorSave").disabled=busy||!allowed||stored||!sourceBytes||!permission;
  $("expositorPublish").disabled=busy||!allowed||!stored||!permission;
  $("expositorRecover").disabled=busy||!allowed||stored||!permission;
  $("expositorPermission").disabled=busy||!allowed;
  $("expositorToken").disabled=busy||!allowed;
  $("expositorOpenSaved").hidden=!stored||!!source;
  $("expositorOpenSaved").disabled=busy||!allowed;
  $("expositorLocalStatus").textContent=stored?"Copia cifrada disponible en este dispositivo.":allowed?"Todavía no hay una copia guardada.":"Inicia sesión privada para abrir y guardar la obra.";
  if(active())reader();
 }
 function reset(){
  generation++;query++;source=null;sourceBytes=null;busy=false;$("expositorToken").value="";
  $("expositorFile").value="";$("expositorBook").replaceChildren();$("expositorChapter").replaceChildren();$("expositorVerse").replaceChildren();
  $("expositorOutput").replaceChildren();$("expositorStatus").textContent="";$("expositorQueryStatus").textContent="";$("expositorImport").open=true;sync();
 }
 function fillVerses(){
  const sel=$("expositorVerse");sel.replaceChildren();option(sel,"","Todo el capítulo");
  for(let i=1;i<=source.verseLimit(book(),chapter());i++)option(sel,i,i)
 }
 function fillChapters(){
  const sel=$("expositorChapter");sel.replaceChildren();
  const b=source.books.find(b=>b.usfm===book());
  for(const c of b.lista_capitulos)option(sel,c.capitulo,c.capitulo);
  fillVerses()
 }
 function pick(code,c,v){
  $("expositorBook").value=code;fillChapters();$("expositorChapter").value=String(c);fillVerses();
  $("expositorVerse").value=v?String(v):"";reader()
 }
 async function read(target=null){
  if(!source||!active()||!unlocked())return;
  const mark=++query,loaded=source,code=book(),c=chapter(),verse=Number($("expositorVerse").value),out=$("expositorOutput"),status=$("expositorQueryStatus");
  const current=()=>mark===query&&source===loaded&&active()&&unlocked();
  out.replaceChildren();status.textContent="";reader();
  try{
   const data=await loaded.chapter(code,c,()=>{if(!current())throw Error("Consulta cancelada.")});
   if(!current())return;
   add(out,"h3",data.libro+" "+c+(verse?":"+verse:""));
   if(code==="PSA"&&c===47||code==="3JN"&&c===1)status.textContent="Esta edición conserva su propia numeración de versículos.";
   for(const v of data.versiculos){
    if(verse&&v.versiculo!==verse)continue;
    const p=add(out,"p","");p.className="expositor-verse";p.id="expositor-v-"+v.versiculo;
    const num=add(p,"span",String(v.versiculo)+" ");num.className="expositor-number";
    let i=0;
    for(const s of v.segmentos){
     if(s.tipo==="referencia_cruzada"){
      const ref=v.referencias_cruzadas[i++],link=add(p,"button",s.texto);link.type="button";link.className="expositor-reference";
      const end=ref.capitulo_final??ref.capitulo,limit=loaded.verseLimit(ref.usfm,ref.capitulo),lastLimit=loaded.verseLimit(ref.usfm,end);
      const difference=ref.versiculo_inicial>limit||ref.versiculo_final>lastLimit;
      link.title=ref.libro+" "+ref.capitulo+":"+ref.versiculo_inicial+(difference?" (numeración distinta en esta edición)":"");
      link.onclick=()=>{
       if(source!==loaded||!active()||!unlocked())return;
       pick(ref.usfm,ref.capitulo,null);return read({verse:ref.versiculo_inicial<=limit?ref.versiculo_inicial:1,difference});
      }
     }else{
      const el=add(p,"span",s.texto);el.className="expositor-"+s.tipo;
     }
    }
   }
   if(target?.difference)status.textContent+=(status.textContent?" ":"")+"La referencia usa una numeración distinta; se muestra el capítulo disponible sin modificar la cita original.";
   if(target) $("expositor-v-"+target.verse)?.scrollIntoView({block:"start"});
  }catch(e){if(current())status.textContent="No se pudo consultar el capítulo."}
 }
 async function operation(fn){
  if(busy||!unlocked())return;
  const mark=++generation,guard=()=>{if(mark!==generation||!unlocked())throw Error("Consulta cancelada.")};
  busy=true;sync();
  try{await fn(guard)}
  catch(e){if(mark===generation)$("expositorPrivateStatus").textContent="No completado: "+e.message}
  finally{if(mark===generation){busy=false;$("expositorToken").value="";sync()}}
 }
 async function prepare(bytes,guard){
  guard();$("expositorStatus").textContent="Comprobando el documento…";
  const candidate=await P.open(bytes,M.books,(done,total)=>{guard();$("expositorStatus").textContent="Comprobando capítulos ("+done+" de "+total+")…"},guard);
  guard();return candidate
 }
 async function activate(candidate,bytes){
  source=candidate;sourceBytes=bytes;$("expositorBook").replaceChildren();for(const b of source.books)option($("expositorBook"),b.usfm,b.libro);
  pick(source.books[0].usfm,1,null);$("expositorLookup").hidden=false;$("expositorImport").open=false;$("expositorStatus").textContent="Documento disponible para consulta.";await read();sync()
 }
 async function open(){
  const file=$("expositorFile").files[0];if(!file||stored)return;
  if(file.size>32*1024*1024){$("expositorStatus").textContent="El documento supera el tamaño admitido.";return}
  return operation(async guard=>{
   try{const bytes=new Uint8Array(await file.arrayBuffer()),candidate=await prepare(bytes,guard);guard();await activate(candidate,bytes)}
   catch(e){guard();$("expositorStatus").textContent="No se pudo abrir el paquete del Expositor. Comprueba que sea el ZIP documental completo."}
  })
 }
 async function openLocal(){
  return operation(async guard=>{
   const encrypted=await V.read();guard();if(!encrypted)throw Error("No hay una copia local.");
   const bytes=await S.unsealExpositor(encrypted),candidate=await prepare(bytes,guard);guard();stored=true;await activate(candidate,null)
  })
 }
 async function sessionChanged(){
  const allowed=unlocked();
  if(allowed===sessionSeen){sync();return}
  sessionSeen=allowed;stored=false;reset();$("expositorPermission").checked=false;$("expositorPrivateStatus").textContent="";sync();
  if(!allowed)return;
  return operation(async guard=>{
   const encrypted=await V.read();guard();stored=!!encrypted;sync();
   if(stored&&active()){const bytes=await S.unsealExpositor(encrypted),candidate=await prepare(bytes,guard);guard();await activate(candidate,null)}
  })
 }
 $("expositorSave").onclick=()=>operation(async guard=>{
  if(!sourceBytes||stored||!$("expositorPermission").checked)throw Error("Abre el documento y confirma los permisos.");
  const bytes=sourceBytes,encrypted=await S.sealExpositor(bytes);
  if(await window.SNGuzikPackage.sha(await S.unsealExpositor(encrypted))!==await window.SNGuzikPackage.sha(bytes))throw Error("No se pudo comprobar la copia cifrada.");
  guard();await V.save(encrypted);guard();stored=true;sourceBytes=null;$("expositorFile").value="";$("expositorPrivateStatus").textContent="Documento guardado y comprobado en este dispositivo."
 });
 $("expositorPublish").onclick=()=>operation(async guard=>{
  if(!stored||!$("expositorPermission").checked)throw Error("Guarda primero el documento y confirma los permisos.");
  const encrypted=await V.read();guard();await S.unsealExpositor(encrypted);guard();
  const remote=V.remote($("expositorToken").value.trim());await remote.publish(encrypted,guard);guard();$("expositorPrivateStatus").textContent="Copia privada del Expositor guardada y huella comprobada."
 });
 $("expositorRecover").onclick=()=>operation(async guard=>{
  if(stored||!$("expositorPermission").checked)throw Error("Confirma los permisos. No se sustituye una copia existente.");
  const remote=V.remote($("expositorToken").value.trim());await remote.check();const encrypted=await remote.get(await remote.meta());guard();
  const bytes=await S.unsealExpositor(encrypted),candidate=await prepare(bytes,guard);guard();await V.save(encrypted);guard();stored=true;await activate(candidate,null);
  $("expositorPrivateStatus").textContent="Copia privada recuperada y comprobada."
 });
 $("expositorOpenSaved").onclick=openLocal;$("expositorPermission").onchange=sync;
 function adjust(delta){
  const out=$("expositorOutput");out.classList.remove("expositor-size-"+size);size=Math.max(0,Math.min(5,size+delta));out.classList.add("expositor-size-"+size);
  $("expositorSmaller").disabled=size===0;$("expositorLarger").disabled=size===5
 }
 $("studyEdition").addEventListener("change",()=>{query++;$("expositorReader").hidden=!active();if(active()){reader();if(source)read();else if(stored&&unlocked()&&!busy)openLocal()}});
 $("expositorFile").onchange=sync;$("expositorOpen").onclick=open;$("expositorClose").onclick=reset;
 $("expositorBook").onchange=()=>{fillChapters();read()};$("expositorChapter").onchange=()=>{fillVerses();read()};$("expositorVerse").onchange=()=>read();
 $("expositorLookup").onsubmit=e=>{e.preventDefault();read()};
 $("expositorSmaller").onclick=()=>adjust(-1);$("expositorLarger").onclick=()=>adjust(1);
 window.addEventListener("sn-study-session-change",sessionChanged);
 window.addEventListener("pagehide",reset);
 window.addEventListener("pageshow",e=>{if(e.persisted){sessionSeen=null;sessionChanged()}});
 $("expositorReader").hidden=!active();sessionChanged()
})();
