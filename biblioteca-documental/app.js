"use strict";
(()=>{
const $=id=>document.getElementById(id), M=window.SNBDA,C=window.SNPBibleCore,vault=window.SNPBibleVault("biblioteca-local");
const S=window.SNBDASession;const sessionMessage=m=>m?.mode==="trusted"?"Acceso conservado en este dispositivo hasta cerrar sesión.":m?.mode==="tab"?"Sesión iniciada: puedes cambiar de módulo sin volver a escribir tus frases.":m?.mode==="manual"?"No se pudo conservar la sesión en este navegador; puedes consultar esta biblioteca.":"";
let localCount=0,rows=[],busy=false,loaded=null,closureReport=null,ready=false,configured=false;
const status=(m)=>{$("status").textContent=m;syncReaderNotice()};
function syncReaderNotice(){const show=vault.isUnlocked()&&rows.length>0,m=$("status").textContent||"";$("bibleTechnicalStatus").textContent=m;const notice=$("readerNotice");notice.textContent=show&&m.startsWith("No completado:")?m:"";notice.hidden=!notice.textContent}
const node=(tag,t)=>{const x=document.createElement(tag);x.textContent=t;return x};
const options=(el,values,preferred)=>{el.replaceChildren(...values.map(([v,t])=>new Option(t,v)));if(values.some(x=>x[0]===preferred))el.value=preferred};
const names={GEN:"Génesis",EXO:"Éxodo",LEV:"Levítico",NUM:"Números",DEU:"Deuteronomio",JOS:"Josué",JDG:"Jueces",RUT:"Rut", "1SA":"1 Samuel","2SA":"2 Samuel","1KI":"1 Reyes","2KI":"2 Reyes","1CH":"1 Crónicas","2CH":"2 Crónicas",EZR:"Esdras",NEH:"Nehemías",EST:"Ester",JOB:"Job",PSA:"Salmos",PRO:"Proverbios",ECC:"Eclesiastés",SNG:"Cantar de los Cantares",ISA:"Isaías",JER:"Jeremías",LAM:"Lamentaciones",EZK:"Ezequiel",DAN:"Daniel",HOS:"Oseas",JOL:"Joel",AMO:"Amós",OBA:"Abdías",JON:"Jonás",MIC:"Miqueas",NAM:"Nahúm",HAB:"Habacuc",ZEP:"Sofonías",HAG:"Hageo",ZEC:"Zacarías",MAL:"Malaquías",MAT:"Mateo",MRK:"Marcos",LUK:"Lucas",JHN:"Juan",ACT:"Hechos",ROM:"Romanos","1CO":"1 Corintios","2CO":"2 Corintios",GAL:"Gálatas",EPH:"Efesios",PHP:"Filipenses",COL:"Colosenses","1TH":"1 Tesalonicenses","2TH":"2 Tesalonicenses","1TI":"1 Timoteo","2TI":"2 Timoteo",TIT:"Tito",PHM:"Filemón",HEB:"Hebreos",JAS:"Santiago","1PE":"1 Pedro","2PE":"2 Pedro","1JN":"1 Juan","2JN":"2 Juan","3JN":"3 Juan",JUD:"Judas",REV:"Apocalipsis",TOB:"Tobías",JDT:"Judit",WIS:"Sabiduría",SIR:"Sirácida",BAR:"Baruc","1MA":"1 Macabeos","2MA":"2 Macabeos"};
const title=c=>names[c]?names[c]+" ("+c+")":c;
function sync(){const unlocked=vault.isUnlocked();$("private").hidden=!unlocked;$("reader").hidden=!unlocked||!rows.length;$("bibleAccess").hidden=unlocked&&rows.length>0;$("preview").hidden=unlocked||!localCount;$("bibleRecovery").hidden=localCount===10;$("bibleLocalInfo").textContent=localCount+"/10 versiones disponibles en este navegador";$("bibleTechnicalLocal").textContent=$("bibleLocalInfo").textContent;$("bibleTechnicalSession").textContent=$("bibleSessionStatus").textContent||"";$("bibleTechnicalRecovery").hidden=localCount===10;syncReaderNotice();$("passLabel").hidden=unlocked;$("bibleSessionFields").hidden=unlocked;for(const e of document.querySelectorAll("button,input,select"))e.disabled=busy||!ready;$("pass").disabled=busy||!ready||unlocked;$("create").disabled=busy||!ready||unlocked||configured;$("open").disabled=busy||!ready||unlocked||!configured;$("lock").disabled=busy||!ready||!unlocked;$("create").hidden=unlocked||configured;$("open").hidden=unlocked||!configured;$("lock").hidden=!unlocked;$("bootError").hidden=ready}
async function run(fn){if(busy||!ready)return;busy=true;sync();try{await fn()}catch(e){status("No completado: "+e.message)}finally{busy=false;sync()}}
async function refresh(){const old=$("edition").value;rows=(await vault.inspect()).entries.filter(r=>M.codes.includes(r.id));localCount=rows.length;options($("edition"),M.codes.filter(c=>rows.some(r=>r.id===c)).map(c=>[c,c]),old||"NBLA");$("count").textContent=rows.length+" de 10 ediciones importadas";const compare=$("compare");compare.replaceChildren();for(const r of rows){const l=node("label",""),i=document.createElement("input");i.type="checkbox";i.value=r.id;i.checked=true;l.append(i,document.createTextNode(" "+r.id));compare.append(l)}}
async function load(code){if(loaded?.code===code)return loaded;const row=rows.find(r=>r.id===code);if(!row)throw Error("Edición no importada");const bytes=await vault.get(code,row.bytes);if(!bytes)throw Error("No se pudo descifrar la edición");const p=M.unpack(bytes);if(p.code!==code)throw Error("Identidad local incorrecta");const v=await M.validate(p.raw,p.bundle,p.origin);loaded={...v,code};return loaded}
function resetClosure(){closureReport=null;$("closureOutput").replaceChildren();$("downloadClosure").hidden=true;for(const id of ["acceptReader","acceptPersistence","acceptOffline"])$(id).checked=false}
function clearOutput(){originalReader?.reset();stepReport=null;$("stepDownload").hidden=true;$("stepCoordinateOutput").replaceChildren();$("stepAuditOutput").replaceChildren();$("stepCoordinatePanel").open=false;$("output").replaceChildren();$("auditOutput").replaceChildren();resetClosure()}
function occurrences(v){const b=v.data.index.books[$("book").value];const pp=b.chapter_lookup[$("chapter").value]||[];options($("occ"),[["","Todas"],...pp.map((_,i)=>[String(i+1),"Aparición "+(i+1)])]);$("occ").value="";$("occField").hidden=pp.length<2;}
function updateLinks(){const book=$("book").value,chapter=$("chapter").value,first=$("first").value.trim();
 const il=$("interlinearLink");if(il){const c=SNBDA09View.coordinate(book+"."+chapter+"."+(first||"1"));il.href="interlineal/consulta-0943.html?v=ui9-opt2"+(c?SNBDA09View.hash(c.id):"");}
 const q=encodeURIComponent($("term").value.trim());$("searchDocs").href="libros/#buscar="+q;$("searchPeople").href="libros/#personajes&buscar="+q;
}
function chapters(v,preferred){const b=v.data.index.books[$("book").value];options($("chapter"),Object.keys(b.chapter_lookup).map(c=>[c,c]),preferred);occurrences(v)}
async function selectEdition(){const v=await load($("edition").value);options($("book"),Object.keys(v.data.index.books).map(c=>[c,title(c)]),$("book").value||"GEN");chapters(v,$("chapter").value);return v}
function render(v,book,ch,first,last,occ){
  const box=document.createElement("section");box.append(node("h3",v.code+" · "+title(book)+" "+ch));
  const groups=C.select(v.data,book,ch,first,last,occ);
  if(!groups.length){box.append(node("p","Coordenada nativa no localizada. No implica omisión editorial."));return box}
  for(const g of groups){box.append(node("small",g.ic.selector));for(const i of g.selected){const item=g.raw.items[i],p=node("p","");if(item.verse_numbers.length){const label=node("strong",item.verse_numbers.join(", ")+" ");p.append(label)}p.append(document.createTextNode(C.textOf(item)));box.append(p)}}return box
}
async function read(){updateLinks();const v=await load($("edition").value);$("output").replaceChildren(render(v,$("book").value,$("chapter").value,$("first").value.trim(),$("last").value.trim(),$("occ").value));status("Consulta local · "+v.code+" · "+(v.origin==="local"?"índice reconstruido":"índice importado"))}
async function access(mode){let m;if(S)m=await S.startIndependent(vault,"biblioteca-local",$("pass").value,$("bibleOtherPass").value,$("bibleRemember").checked,mode);else await vault.unlock($("pass").value,mode);$("pass").value=$("bibleOtherPass").value="";$("bibleSessionStatus").textContent=[sessionMessage(m),m?.warning].filter(Boolean).join(" ");if(m&&m.mode!=="manual")S.watch(()=>{originalReader?.reset();vault.lock();location.reload()});await opened()}

const stepLabels={exacta:"Etiqueta exacta y única",agrupada:"Etiqueta agrupada o fragmentada",multiple:"Varias ubicaciones nativas",ausente:"Etiqueta no localizada",libroAusente:"Libro no disponible"};
async function stepReference(raw){
 const T=window.SNBDAStepCheck,panel=$("stepCoordinatePanel"),out=$("stepCoordinateOutput");
 $("bibleTechnical").open=true;panel.open=true;out.replaceChildren();const ref=T.reference(raw);
 out.append(node("h3",ref.kind==="simple"?(names[ref.book]||ref.book)+" "+ref.chapter+":"+ref.verse:"Referencia de STEP"));
 panel.scrollIntoView({block:"start"});
 if(ref.kind!=="simple"){out.append(node("p",ref.kind==="marked"?"La referencia "+ref.source+" contiene una marca de versificación alternativa. No se asigna automáticamente a una Biblia española.":"La referencia no se reconoce en el inventario verificado de STEP."));status("Consulta sin equivalencia automática");return}
 out.append(node("p","Se comprueba la presencia de la misma etiqueta numérica en las Biblias locales. No certifica equivalencia textual ni de versificación."));
 let checked=0;
 for(const edition of M.codes){
  if(!rows.some(r=>r.id===edition)){out.append(node("p",edition+" · No disponible en este navegador"));continue}
  try{status("Comprobando coordenada en "+edition+"…");const v=await load(edition),r=T.check(v.data.index,ref),item=document.createElement("div");item.append(node("h4",edition),node("p",stepLabels[r.status]));
   if(r.status==="agrupada"||r.status==="multiple")item.append(node("p","Etiquetas nativas: "+r.locations.map(x=>x.labels.join(", ")).join(" / ")+". Requiere cotejo de contenido."));
   if(r.status==="exacta"){
    const b=node("button","Leer etiqueta "+ref.verse+" en "+edition);b.type="button";const textBox=document.createElement("div");b.onclick=()=>run(async()=>{const v=await load(edition);const current=T.check(v.data.index,ref);if(current.status!=="exacta")throw Error("La etiqueta ya no es única.");const location=current.locations[0];textBox.replaceChildren(render(v,ref.book,ref.chapter,String(ref.verse),"",String(location.occurrence)))});item.append(b,textBox)
   }out.append(item);checked++;
  }catch(e){out.append(node("p",edition+" · No se pudo verificar: "+e.message))}
 }
 status(checked+" de 10 ediciones comprobadas localmente.");
}
let stepReport=null;
$("stepAudit").onclick=()=>run(async()=>{
 const T=window.SNBDAStepCheck,d=T.source(),out=$("stepAuditOutput");out.replaceChildren();stepReport=null;$("stepDownload").hidden=true;
 const reports=[];
 for(const edition of M.codes){if(!rows.some(r=>r.id===edition)){reports.push({edition,state:"no disponible"});out.append(node("p",edition+" · No disponible en este navegador"));continue}
  try{status("Revisando referencias en "+edition+"…");const v=await load(edition),result=T.audit(v.data.index,d);reports.push({edition,state:"examinada",historical:window.SNBDAHistoricalCheck(edition,v),...result});const box=document.createElement("section");box.append(node("h4",edition));for(const key of T.statuses)box.append(node("p",stepLabels[key]+": "+result.counts[key].toLocaleString("es-PE")));out.append(box)}
  catch(e){reports.push({edition,state:"no comprobada"});out.append(node("p",edition+" · No se pudo verificar: "+e.message))}
 }
 stepReport={schema:"SN-BDA-06-COORDENADAS-1",revision:T.revision,scope:d.scope,totalSimple:d.total,markedExcluded:d.markedReferences.length,editions:reports};
 $("stepDownload").hidden=false;status(reports.filter(r=>r.state==="examinada").length+" de 10 ediciones examinadas. No se han modificado los textos.")
});
$("stepDownload").onclick=()=>{if(!stepReport)return;const url=URL.createObjectURL(new Blob([JSON.stringify(stepReport,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="SN_BDA_06_verificacion_coordenadas.json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)};

async function opened(){originalReader?.reset();configured=true;$("bibleTechnical").open=false;$("bibleInfo").open=false;$("sessionManagement").open=false;$("searchBox").open=false;$("compareOptions").open=false;$("output").replaceChildren();$("first").value=$("last").value=$("term").value="";await refresh();if(rows.length){const hash=typeof location!=="undefined"?location.hash.slice(1):"";const q=new URLSearchParams(hash);const code=q.get("edicion");if(code&&rows.some(r=>r.id===code))$("edition").value=code;const v=await selectEdition();if(q.has("step")){await stepReference(q.get("step"));return}const book=q.get("libro"),explicitPassage=!!(book&&v.data.index.books[book]);if(explicitPassage){$("book").value=book;chapters(v,q.get("capitulo")||"1");if([...$("occ").options].some(o=>o.value===q.get("aparicion")))$("occ").value=q.get("aparicion");$("first").value=/^\d+[a-z]?(?:[-–]\d+[a-z]?)?$/i.test(q.get("inicio")||"")?q.get("inicio"):"";$("last").value=$("first").value&&/^\d+[a-z]?(?:[-–]\d+[a-z]?)?$/i.test(q.get("fin")||"")?q.get("fin"):""}updateLinks();status("Biblioteca local disponible.");if(hash==="comparar"){$("compareOptions").open=true;await comparePassage()}else if(q.get("buscar")){$("searchBox").open=true;$("term").value=q.get("buscar");updateLinks();await searchBible()}else if(explicitPassage)await read()}else status("Biblioteca vacía. Utiliza Recuperar biblioteca privada.")}
$("open").onclick=()=>run(()=>access("unlock"));$("create").onclick=()=>run(()=>access("create"));
$("lock").onclick=()=>run(async()=>{if(S)await S.end();$("bibleSessionStatus").textContent="";$("bibleRemember").checked=true;vault.lock();loaded=null;rows=[];clearOutput();$("source").value="";$("index").value="";$("batchFiles").value="";$("batchResult").replaceChildren();$("pass").value="";status("Biblioteca bloqueada")});
$("import").onclick=()=>run(async()=>{
  const code=$("importCode").value,f=$("source").files[0],idx=$("index").files[0];if(!f)throw Error("Selecciona el original JSON");
  if(f.size>16*1024*1024||idx?.size>32*1024*1024)throw Error("Archivo fuera del límite admitido");
  if(!idx&&!$("rebuild").checked)throw Error("Selecciona el índice existente o autoriza la reconstrucción local");
  const raw=new Uint8Array(await f.arrayBuffer()),origin=idx?"importado":"local";
  const v=await M.validate(raw,idx?await M.readBundle(new Uint8Array(await idx.arrayBuffer())):null,origin);
  if(!confirm("Confirma que "+f.name+" corresponde a "+code+" y tienes autorización para su uso local. "+(rows.some(r=>r.id===code)?"Se sustituirá la copia local de esta edición.":"")))return;
  for(const r of rows){if(r.id===code)continue;const other=await load(r.id);if(other.hash===v.hash)throw Error("Este original ya está registrado como "+r.id)}
  if(!window.SNBDAHistoricalCheck(code,v)||window.SNBDAIdentify(v.hash,raw.length)!==code)throw Error("El original no coincide con el inventario histórico W3.2H; usa el archivo original exacto.");if(idx&&window.SNBDAIdentify(await M.sha(new Uint8Array(await idx.arrayBuffer())),idx.size,"index")!==code)throw Error("El índice seleccionado no coincide con el producto histórico W3.2H.");const packed=M.pack(raw,v.bundle,origin,code);await vault.put(code,packed);const check=await vault.get(code,packed.length);if(!check||await M.sha(check)!==await M.sha(packed))throw Error("No se pudo confirmar la copia cifrada");
  loaded=null;await refresh();$("edition").value=code;await selectEdition();$("source").value="";$("index").value="";$("rebuild").checked=false;clearOutput();status(code+" importada y verificada estructuralmente · SHA-256: "+v.hash);
});
async function saveHistorical(code,raw,indexBytes,allowRebuild){
 const H=window.SNBDAHistorical[code];
 if(window.SNBDAIdentify(await M.sha(raw),raw.length)!==code)throw Error("Original no coincide con W3.2H");
 if(indexBytes&&window.SNBDAIdentify(await M.sha(indexBytes),indexBytes.length,"index")!==code)throw Error("Índice no coincide con W3.2H");
 if(!indexBytes&&!allowRebuild)throw Error("Índice histórico no seleccionado");
 const origin=indexBytes?"importado":"local";
 const v=await M.validate(raw,indexBytes?await M.readBundle(indexBytes):null,origin);
 if(!window.SNBDAHistoricalCheck(code,v))throw Error("Recuentos históricos inconsistentes");
 const packed=M.pack(raw,v.bundle,origin,code);await vault.put(code,packed);
 const check=await vault.get(code,packed.length);if(!check||await M.sha(check)!==await M.sha(packed))throw Error("No se pudo confirmar copia cifrada");
 loaded=null;return origin;
}
$("batch").onclick=()=>run(async()=>{
 const files=[...$("batchFiles").files],out=$("batchResult");out.replaceChildren();
 if(!files.length)throw Error("Selecciona los originales y los índices");
 if(!confirm("Confirma que tienes autorización de uso local para los archivos. Las ediciones coincidentes podrán sustituir sus copias locales."))return;
 const sources=new Map(),indices=new Map();let ok=0,failed=0;
 for(const f of files){
   if(f.size>16*1024*1024){out.append(node("p",f.name+" · fuera de límite"));continue}
   const bytes=new Uint8Array(await f.arrayBuffer()),hash=await M.sha(bytes);
   const code=window.SNBDAIdentify(hash,bytes.length),idx=window.SNBDAIdentify(hash,bytes.length,"index");
   if(code)sources.set(code,f);else if(idx)indices.set(idx,f);else out.append(node("p",f.name+" · no coincide con el inventario histórico; no importado"));
 }
 for(const code of M.codes){
   const f=sources.get(code);if(!f)continue;status("Verificando "+code+"…");
   try{const idx=indices.get(code),origin=await saveHistorical(code,new Uint8Array(await f.arrayBuffer()),idx?new Uint8Array(await idx.arrayBuffer()):null,$("batchRebuild").checked);ok++;out.append(node("p",code+" · original histórico exacto · "+(origin==="local"?"índice reconstruido":"índice histórico exacto")))}
   catch(e){failed++;out.append(node("p",code+" · no importada: "+e.message))}
 }
 resetClosure();await refresh();if(rows.length){await selectEdition();await read()}$("batchFiles").value="";$("batchRebuild").checked=false;status(ok+" ediciones incorporadas; "+failed+" errores. "+rows.length+"/10 almacenadas. Ejecuta la auditoría.");
});
$("edition").onchange=()=>run(async()=>{await selectEdition();await read()});
$("book").onchange=()=>run(async()=>{chapters(await load($("edition").value));$("first").value=$("last").value="";await read()});
$("chapter").onchange=()=>run(async()=>{occurrences(await load($("edition").value));$("first").value=$("last").value="";await read()});
$("read").onclick=()=>run(read);
for(const [id,delta] of [["prev",-1],["next",1]])$(id).onclick=()=>run(async()=>{const e=$("chapter"),n=e.selectedIndex+delta;if(n<0||n>=e.options.length)return;e.selectedIndex=n;occurrences(await load($("edition").value));$("first").value=$("last").value="";await read()});
async function searchBible(){const v=await load($("edition").value),r=C.search(v.data,$("term").value,$("onlyBook").checked?$("book").value:"",60);$("output").replaceChildren(node("h3",v.code+" · "+r.total+" coincidencias (máximo 60)"));for(const hit of r.found){const p=node("p",hit.text),b=node("button",title(hit.book)+" "+hit.chapter+":"+hit.labels.join(", "));b.type="button";b.onclick=()=>run(async()=>{$("book").value=hit.book;chapters(await load(v.code),hit.chapter);$("occ").value=hit.selector.split("@")[1]||"";$("first").value=$("last").value="";await read()});$("output").append(b,p)}status("Búsqueda local completada")}
$("search").onclick=()=>run(searchBible);$("term").oninput=updateLinks;$("occ").onchange=updateLinks;
async function comparePassage(){updateLinks();const ids=[...$("compare").querySelectorAll("input:checked")].map(x=>x.value);if(!ids.length)throw Error("Selecciona ediciones");const book=$("book").value,ch=$("chapter").value,f=$("first").value.trim(),l=$("last").value.trim();$("output").replaceChildren(node("p","Comparación por coordenadas nativas, no equivalencias editoriales. Se muestran todas las apariciones."));for(const id of ids){$("output").append(render(await load(id),book,ch,f,l,""))}status("Comparación local completada")}
$("compareBtn").onclick=()=>run(comparePassage);$("compareQuick").onclick=()=>{if(!vault.isUnlocked()||!rows.length){status("Desbloquea o recupera tu biblioteca para comparar versiones.");return}$("compareOptions").open=true;$("compareBtn").onclick()};for(const id of ["first","last"])$(id).oninput=updateLinks;
$("audit").onclick=()=>run(async()=>{let items=0,chap=0,physical=0,exact=0;const out=$("auditOutput");out.replaceChildren();for(const code of M.codes){if(!rows.some(r=>r.id===code)){out.append(node("p",code+" · pendiente de importar"));continue}const v=await load(code),s=v.data.stats;const verified=window.SNBDAHistoricalCheck(code,v);if(verified)exact++;items+=s.item_count;chap+=s.distinct_chapter_count;physical+=s.chapter_count;out.append(node("p",code+" · "+(verified?"original histórico conforme":"original histórico no conforme")+" · "+s.book_count+" libros/códigos · "+s.distinct_chapter_count+" capítulos lógicos · "+s.item_count+" segmentos · "+(v.origin==="local"?"índice reconstruido":"índice importado")+" · SHA-256 "+v.hash))}out.prepend(node("h3",rows.length+"/10 · "+items+" segmentos · "+chap+" capítulos lógicos · "+physical+" apariciones físicas"));out.append(node("p",exact===10&&rows.length===10&&items===343093&&chap===12212&&physical===12222?"Los diez originales coinciden con las huellas y recuentos históricos W3.2H. No certifica identidad editorial ni permisos de publicación.":"Colección incompleta o huellas/recuentos distintos de W3.2H (343093 / 12212 / 12222)."));status("Auditoría estructural local completada")});
$("verifyClosure").onclick=()=>run(async()=>{
 closureReport=null;$("downloadClosure").hidden=true;const out=$("closureOutput");out.replaceChildren();
 const manual={reader:$("acceptReader").checked,persistence:$("acceptPersistence").checked,no_remote:$("acceptOffline").checked};
 // Releer cada paquete del almacén cifrado, no usar la última edición en memoria.
 loaded=null;await refresh();
 const report=await window.SNBDAAcceptance.verify(async code=>{loaded=null;return load(code)},rows.map(r=>r.id),manual);
 closureReport=report;out.append(node("h3",report.verdict.replaceAll("_"," ")));
 for(const e of report.editions)out.append(node("p",e.code+" · "+(e.exact&&e.read&&e.john&&e.search&&e.special?"Conforme":e.state||"No conforme")+" · "+(e.index_origin||"sin índice")));
 out.append(node("p","Segmentos: "+report.totals.segments+" / 343093 · capítulos lógicos: "+report.totals.logical_chapters+" / 12212 · físicos: "+report.totals.physical_chapters+" / 12222"));
 out.append(node("p","Pares: "+report.coordinates.pairs+" / 45 · coincidencias: "+report.coordinates.common+" / 1403825 · exclusividades: "+report.coordinates.exclusive+" / 76526 · intersección: "+report.coordinates.intersection+" / 31080"));
 out.append(node("p","Informe sin texto bíblico. Los índices reconstruidos se identifican por separado. No constituye una certificación editorial ni de licencias."));
 $("downloadClosure").hidden=false;status("Verificación local terminada");
});
for(const id of ["acceptReader","acceptPersistence","acceptOffline"])$(id).onchange=()=>{closureReport=null;$("closureOutput").replaceChildren();$("downloadClosure").hidden=true};
$("downloadClosure").onclick=()=>{if(!closureReport)return;const url=URL.createObjectURL(new Blob([JSON.stringify(closureReport,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="SN_BDA_01_2_verificacion.json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)};
$("purge").onclick=()=>run(async()=>{if(!confirm("¿Eliminar todas las copias locales cifradas? Los archivos originales y la gestión anterior no cambiarán."))return;if(S)await S.end();await vault.purge();localCount=0;configured=false;loaded=null;rows=[];clearOutput();$("batchResult").replaceChildren();status("Biblioteca local eliminada. Puedes crear una nueva.")});
const originalReader=window.SNTO05View?.mount({run,unlocked:()=>vault.isUnlocked(),title,loadBible:load});
options($("importCode"),M.codes.map(c=>[c,c]),"NBLA");sync();vault.inspect().then(async v=>{configured=v.configured;localCount=v.entries.filter(r=>M.codes.includes(r.id)).length;const m=configured&&S?await S.resume(vault,"biblioteca-local"):null;if(m){$("bibleSessionStatus").textContent=sessionMessage(m);S.watch(()=>{originalReader?.reset();vault.lock();location.reload()});try{await opened()}catch(e){status("No completado: "+e.message)}}else status(configured?"Escribe tu frase y pulsa Iniciar sesión.":"Escribe una frase de al menos 14 caracteres y pulsa Crear biblioteca.");ready=true;sync()}).catch(e=>{$("bootError").textContent="No se pudo iniciar el almacenamiento local: "+e.message+". Comprueba que el navegador permita IndexedDB en este sitio.";status("Biblioteca no disponible.");});
})();
