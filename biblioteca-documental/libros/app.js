"use strict";
(()=>{
const $=id=>document.getElementById(id),M=window.SNBDADocs,vault=window.SNPBibleVault("documentos-locales-v1");
const S=window.SNBDASession;const sessionMessage=m=>m?.mode==="trusted"?"Sesión recordada en este dispositivo durante 30 días como máximo.":m?.mode==="tab"?"Sesión iniciada: puedes cambiar de módulo sin volver a escribir tus frases.":m?.mode==="manual"?"No se pudo conservar la sesión en este navegador; puedes consultar esta biblioteca.":"";
let localCount=0,ready=false,busy=false,configured=false,stored=new Map(),current=null,personMode=false,historyMode=false,contextMode=false;const P=window.SNBDACharacters,H=window.SNBDAHistory,X=window.SNBDAContext;
const text=(id,value)=>{$(id).textContent=value},status=m=>{text("docStatus",m);syncAccessInfo()};
function syncAccessInfo(){const u=vault.isUnlocked(),m=$("docStatus").textContent||"";text("docTechnicalLocal",$("docsLocalInfo").textContent);text("docTechnicalSession",$("docsSessionStatus").textContent);text("docTechnicalStatus",m);$("docsLocalInfo").hidden=u&&localCount===74;$("docsSessionStatus").hidden=u;$("docStatus").hidden=u&&/^(?:Biblioteca de documentos desbloqueada|Documento verificado y abierto|Búsqueda local completada)$/.test(m)}
const el=(tag,t)=>{const e=document.createElement(tag);if(t!==undefined)e.textContent=t;return e};
const opt=(v,t)=>new Option(t,v);
function sync(){const u=vault.isUnlocked();$("docsRecovery").hidden=localCount===74;$("docsLocalInfo").textContent=localCount+"/74 documentos disponibles en este navegador";$("workspaceTitle").textContent=contextMode?"Contexto bíblico":historyMode?"Cronología y geografía":personMode?"Personajes y genealogías":"Biblioteca documental";$("docPrivate").hidden=!u||personMode||historyMode||contextMode;$("docGlobal").hidden=!u||personMode||historyMode||contextMode;$("docReader").hidden=!u||!current||personMode||historyMode||contextMode;$("docCatalogSection").hidden=personMode||historyMode||contextMode;$("personajes").hidden=!u||!personMode;$("cronologia").hidden=!u||!historyMode;$("contexto").hidden=!u||!contextMode;$("contextSearch").disabled=busy||!u||!stored.size;for(const id of ["contextBook","contextType","contextQuery"])$(id).disabled=busy||!u;$("contextBack").disabled=busy;for(const [id,on] of [["contextNav",contextMode],["historyNav",historyMode],["personNav",personMode],["documentsNav",!contextMode&&!historyMode&&!personMode]]){if(on)$(id).setAttribute("aria-current","page");else $(id).removeAttribute("aria-current")}$("historySearch").disabled=busy||!u||!stored.size;for(const id of ["historyBook","historyType","historyQuery"])$(id).disabled=busy||!u;$("historyBack").disabled=busy;$("personSearch").disabled=busy||!u||!stored.size;$("globalPeople").disabled=busy||!u;$("personBack").disabled=busy;$("docPass").disabled=!ready||busy||u;$("docCreate").disabled=!ready||busy||u||configured;$("docOpen").disabled=!ready||busy||u||!configured;$("docLock").disabled=!ready||busy||!u;$("docBoot").hidden=ready;$("docPassLabel").hidden=u;$("docsSessionFields").hidden=u;$("docsRemember").disabled=busy||!ready||u;$("docsOtherPass").disabled=busy||!ready||u;$("docCreate").hidden=u||configured;$("docOpen").hidden=u||!configured;$("docLock").hidden=!u;for(const id of ["docImport","docAudit","docSearch","docFull","docFiles","docFolder","docSection"])$(id).disabled=busy||!u;for(const b of $("docCatalog").querySelectorAll("button"))b.disabled=busy||!u||b.dataset.available!=="yes";for(const id of ["docGlobalQuery","docGlobalSearch","docClear","docGroup","docAvailable"])$(id).disabled=busy||!ready;for(const n of document.querySelectorAll('input[name="docScope"]'))n.disabled=busy||!ready;syncAccessInfo()}
async function run(fn){if(!ready||busy)return;busy=true;sync();try{await fn()}catch(e){status("No completado: "+e.message)}finally{busy=false;sync()}}
async function refresh(){const info=await vault.inspect();stored=new Map(info.entries.map(x=>[x.id,x.bytes]));localCount=stored.size;const prev=$("personBook").value;$("personBook").replaceChildren(opt("","Todos los documentos"),...M.cat.records.filter(r=>stored.has(r.identity)).map(r=>opt(r.identity,r.name)));if([...$("personBook").options].some(o=>o.value===prev))$("personBook").value=prev;const hprev=$("historyBook").value;$("historyBook").replaceChildren(opt("","Todos los documentos"),...M.cat.records.filter(r=>stored.has(r.identity)).map(r=>opt(r.identity,r.name)));if([...$("historyBook").options].some(o=>o.value===hprev))$("historyBook").value=hprev;const cp=$("contextBook").value;$("contextBook").replaceChildren(opt("","Todos los documentos"),...M.cat.records.filter(r=>stored.has(r.identity)).map(r=>opt(r.identity,r.name)));if([...$("contextBook").options].some(o=>o.value===cp))$("contextBook").value=cp;$("docTechnical").open=false;renderCatalog()}
function scope(){return document.querySelector('input[name="docScope"]:checked')?.value||"all"}
function filterRecords(records,stored,group,availability,query,fold){return records.filter(r=>{const has=stored.has(r.identity);return !(group&&r.group!==group||query&&!fold(r.name+" "+r.identity+" "+(r.readerCode||"")).includes(query)||availability==="ready"&&!has||availability==="pending"&&has)})}
function renderCatalog(){
 const g=$("docGroup").value,raw=$("docGlobalQuery").value,q=M.fold(raw),list=$("docCatalog");list.replaceChildren();const contentOnly=scope()==="content"&&!!q;$("docTitleResults").hidden=contentOnly;text("docCatalogTitle",q&&!contentOnly?"Títulos coincidentes":"Catálogo de documentos");
 const u=vault.isUnlocked(),all=M.cat.records;
 const n=kind=>all.filter(x=>x.kind===kind&&stored.has(x.identity)).length;
 text("docCount",u?n("book")+"/66 libros y "+n("block")+"/8 bloques del respaldo importados. Dos bloques tienen tratamiento separado.":"66 libros · 10 bloques catalogados · desbloquea para conocer tus copias.");
 renderAvailability();if(contentOnly)return;const matches=filterRecords(all,stored,g,"all",q,M.fold);
 for(const group of M.cat.groups){const items=matches.filter(r=>r.group===group.id);if(!items.length)continue;const details=el("details");details.className="doc-group";details.open=!!g||!!q;details.append(el("summary",group.name+" · "+items.length+" recursos"));const grid=el("div");grid.className="doc-grid";details.append(grid);list.append(details);
 for(const r of items){const has=stored.has(r.identity);
 const card=el("article");card.className="doc-card";card.append(el("h3",(r.position?r.position+". ":"")+r.name),el("p",r.kind==="book"?"Libro bíblico":"Documento transversal"));
 if(r.source){card.append(el("p",u?(has?"Disponible":"Pendiente de importación"):"Recurso privado"));const b=el("button","Consultar documento");b.disabled=!u||!has||busy;b.dataset.available=has?"yes":"no";b.onclick=()=>run(()=>openDoc(r.identity));card.append(b)}
 else if(r.publicResource){const a=el("a","Abrir recurso público existente");a.href=r.publicResource;card.append(a)}else card.append(el("p","Documento independiente no disponible"));
 grid.append(card)}}if(!matches.length){list.append(el("p","No hay títulos que coincidan con la búsqueda y los filtros. Puedes buscar en el contenido."));if(u&&q){const b=el("button","Buscar «"+$("docGlobalQuery").value+"» en personajes");b.dataset.available="yes";b.onclick=()=>goPeople($("docGlobalQuery").value);list.append(b)}}
 // Evita habilitar botones de recursos no importados después de una operación.
 for(const b of list.querySelectorAll("button"))b.disabled=busy||!u||b.dataset.available!=="yes";
}
function availabilityRecords(records,stored,mode){return records.filter(r=>mode==="ready"?stored.has(r.identity):mode==="pending"?!!r.source&&!stored.has(r.identity):true)}
function renderAvailability(){const list=$("docAvailabilityList");list.replaceChildren();if(!vault.isUnlocked()){text("docAvailabilityCount","Inicia sesión para consultar el inventario local.");return}const records=availabilityRecords(M.cat.records,stored,$("docAvailable").value);text("docAvailabilityCount",records.length+" recursos");for(const r of records){const state=stored.has(r.identity)?"Importado":r.source?"Pendiente de importación":"Tratamiento separado";list.append(el("li",r.name+" · "+state))}}
async function access(mode){let m;if(S)m=await S.start(vault,"documentos-locales-v1",$("docPass").value,$("docsOtherPass").value,$("docsRemember").checked,mode);else await vault.unlock($("docPass").value,mode);$("docPass").value=$("docsOtherPass").value="";$("docsSessionStatus").textContent=sessionMessage(m);if(m&&m.mode!=="manual")S.watch(()=>{vault.lock();location.reload()});await opened()}
function requestedBook(records,code){return typeof code==="string"&&code.trim()?records.find(r=>r.kind==="book"&&r.readerCode===code)||null:null}
function selectMode(mode){personMode=mode==="personajes";historyMode=mode==="cronologia";contextMode=mode==="contexto";current=null}
function resetTopic(prefix){
 $(""+prefix+"Book").value="";$(""+prefix+"Type").value="all";$(""+prefix+"Query").value="";$(""+prefix+"Bible").href="../";
 $(""+prefix+"Results").replaceChildren();if(prefix==="person")$("personCards").replaceChildren();
 text(prefix+"Status",stored.size?"Selecciona un libro o consulta todos los documentos.":"Recupera los documentos privados para realizar la consulta.");
}
function clearConsultation(){ $("docGroup").value="";$("docGlobalQuery").value="";document.querySelector('input[name="docScope"][value="all"]').checked=true;$("docGlobalResult").replaceChildren();notice("");updateSearchLink();renderCatalog() }
function showCatalog(){if(busy)return;selectMode("");history.replaceState(null,"",location.pathname+location.search);clearConsultation();sync();$("docCatalogSection").scrollIntoView({block:"start"})}
function enterTopic(mode,prefix){if(busy)return;selectMode(mode);resetTopic(prefix);history.replaceState(null,"",location.pathname+location.search+"#"+mode);sync();$(mode).scrollIntoView({block:"start"})}
async function opened(){
 configured=true;selectMode("");$("docInfo").open=false;$("docAvailability").open=false;$("docAvailable").value="all";await refresh();
 const hash=location.hash.slice(1),q=new URLSearchParams(hash.replace(/^(?:personajes|cronologia|contexto)&?/,"")),code=q.get("libro"),record=requestedBook(M.cat.records,code),available=record&&stored.has(record.identity);
 let mode="",prefix="",search=null;
 if(hash.startsWith("contexto")){mode="contexto";prefix="context";search=searchContext}
 else if(hash.startsWith("cronologia")){mode="cronologia";prefix="history";search=searchHistory}
 else if(hash.startsWith("personajes")){mode="personajes";prefix="person";search=searchPeople}
 if(mode){
  selectMode(mode);resetTopic(prefix);
  if(available){$(prefix+"Book").value=record.identity;$(prefix+"Bible").href=bibleLink(record)}
  $(prefix+"Query").value=q.get("buscar")||"";sync();
  if(code&&!available){text(prefix+"Status","El libro solicitado no está disponible en este navegador. Selecciona otro libro o consulta todos los documentos.")}
  else if(available||q.get("buscar"))await search();
 }else if(available)await openDoc(record.identity);
 else if(code) {sync();status("El libro solicitado no está disponible. Selecciona un documento del catálogo.");return}
 else if(q.get("buscar")){$("docGlobalQuery").value=q.get("buscar");updateSearchLink();renderCatalog();await searchDocs()}
 status(stored.size?"Biblioteca de documentos desbloqueada":"Biblioteca vacía. Pulsa Recuperar biblioteca privada.");
}
$("docCreate").onclick=()=>run(()=>access("create"));$("docOpen").onclick=()=>run(()=>access("unlock"));
$("docLock").onclick=()=>run(async()=>{if(S)await S.end();$("docsSessionStatus").textContent="";$("docsRemember").checked=false;vault.lock();stored.clear();current=null;personMode=false;historyMode=false;contextMode=false;$("contextResults").replaceChildren();$("contextQuery").value="";$("contextStatus").textContent="";$("historyResults").replaceChildren();$("historyQuery").value="";$("historyStatus").textContent="";$("personResults").replaceChildren();$("personCards").replaceChildren();$("personStatus").textContent="";$("personQuery").value="";$("docAuditSummary").textContent="";for(const id of ["docText","docImportResult","docAuditResult","docGlobalResult","docTitle","docProvenance","docSection"])$(id).replaceChildren();for(const id of ["docFiles","docFolder","docPass","docQuery","docGlobalQuery"])$(id).value="";$("docAvailable").value="all";$("docAvailability").open=false;clearConsultation();status("Biblioteca bloqueada")});
async function getDoc(id){const size=stored.get(id);if(!size)throw Error("Documento no importado");const b=await vault.get(id,size);if(!b)throw Error("No se pudo descifrar el documento");return M.validate(b,id)}
$("docImport").onclick=()=>run(async()=>{
 const files=[...$("docFiles").files,...$("docFolder").files].filter(f=>/\.(md|markdown)$/i.test(f.name));if(!files.length)throw Error("Selecciona los archivos Markdown");
 if(!confirm("Confirma que puedes conservar estos recursos de uso privado en este navegador."))return;
 const seen=new Set(),out=$("docImportResult");out.replaceChildren();let imported=0,skipped=0,failed=0;const sizes=new Set(M.cat.records.filter(r=>r.source).map(r=>r.source.bytes));
 for(const f of files){if(!sizes.has(f.size)){skipped++;continue}try{const b=new Uint8Array(await f.arrayBuffer()),hash=await M.sha(b),r=M.identify(hash,b.length);if(!r||seen.has(r.identity)){skipped++;continue}seen.add(r.identity);await M.validate(b,r.identity);await vault.put(r.identity,b);const check=await vault.get(r.identity,b.length);if(!check||await M.sha(check)!==hash)throw Error("No se pudo verificar escritura cifrada");imported++;out.append(el("p",r.name+" · versión "+r.source.version+" · conforme"))}catch(e){failed++;out.append(el("p",f.name+" · "+e.message))}}
 await refresh();$("docFiles").value="";$("docFolder").value="";status(imported+" documentos incorporados · "+skipped+" archivos no coincidentes o duplicados · "+failed+" errores");$("docAuditResult").replaceChildren();
});
$("docAudit").onclick=()=>run(async()=>{await refresh();let books=0,blocks=0,errors=0;const out=$("docAuditResult");out.replaceChildren();for(const r of M.cat.records.filter(r=>r.source)){if(!stored.has(r.identity)){out.append(el("p",r.name+" · pendiente"));continue}try{await getDoc(r.identity);if(r.kind==="book")books++;else blocks++;out.append(el("p",r.name+" · SHA-256 conforme"))}catch(e){errors++;out.append(el("p",r.name+" · no conforme: "+e.message))}}const summary=books+"/66 libros · "+blocks+"/8 bloques · "+errors+" errores";out.prepend(el("h3",summary));text("docAuditSummary","Última auditoría local: "+summary);$("docTechnical").open=errors>0||books!==66||blocks!==8;status("Auditoría documental completada: "+summary)});
function renderLines(lines,base){const target=$("docText");target.replaceChildren();window.SNBDAMarkdown.render(target,lines)}
function bibleLink(record){if(!record?.readerCode)return "../";const q=new URLSearchParams(location.hash.slice(1).replace(/^(?:personajes|cronologia|contexto)&?/,""));if(q.get("libro")!==record.readerCode){q.delete("capitulo");q.delete("inicio");q.delete("fin");q.delete("aparicion")}q.delete("buscar");q.set("libro",record.readerCode);return "../#"+q.toString()}
async function openDoc(id){personMode=false;historyMode=false;contextMode=false;const v=await getDoc(id),rawParts=M.sections(v.text),parts={...rawParts,sections:window.SNBDAMarkdown.readerSections(rawParts)};current={...v,...parts};text("docTitle",v.record.name);$("docBible").href=bibleLink(v.record);$("docSection").replaceChildren(opt("all","Documento completo"),...parts.sections.map((s,i)=>opt(String(i),s.title)));renderLines(parts.lines,0);$("docReader").hidden=false;$("docReader").scrollIntoView({block:"start"});status("Documento verificado y abierto")}
$("docSection").onchange=()=>run(async()=>{if(!current)return;const n=$("docSection").value;if(n==="all")renderLines(current.lines,0);else{const s=current.sections[Number(n)];renderLines(current.lines.slice(s.start,s.end),s.start)}});
$("docFull").onclick=()=>run(async()=>{if(current){$("docSection").value="all";renderLines(current.lines,0)}});
$("docSearch").onclick=()=>run(async()=>{if(!current)return;const r=M.search(window.SNBDAMarkdown.readableLines(current.lines).join("\n"),$("docQuery").value,60),out=$("docText");out.replaceChildren(el("h3",r.total+" líneas coincidentes (hasta 60)"));for(const hit of r.found){const b=el("div");b.className="doc-search-hit";b.append(el("p",hit.text));out.append(b)}});
async function searchDocs(){if(!stored.size){$("docGlobalResult").replaceChildren(el("p","Recupera la biblioteca antes de buscar. No se consultó ningún documento."));return}const q=$("docGlobalQuery").value.trim();if(M.fold(q).length<2){notice("Escribe al menos dos caracteres para buscar en el contenido.");return}const out=$("docGlobalResult");out.replaceChildren(el("h3","Coincidencias en el contenido"));let total=0,found=0;for(const r of filterRecords(M.cat.records,stored,$("docGroup").value,"all","",M.fold).filter(r=>stored.has(r.identity))){const v=await getDoc(r.identity),result=M.search(window.SNBDAMarkdown.readableLines(M.sections(v.text).lines).join("\n"),q,3);if(!result.total)continue;total+=result.total;found++;const b=el("article"),button=el("button",r.name+" · "+result.total+" líneas");button.onclick=()=>run(()=>openDoc(r.identity));b.append(button);for(const hit of result.found)b.append(el("p",hit.text));out.append(b)}out.insertBefore(el("p",found+" documentos · "+total+" líneas coincidentes"),out.children[1]||null);if(!found)out.append(el("p","No se encontraron coincidencias en los documentos disponibles con estos filtros."));status("Búsqueda local completada")}
function notice(s){text("docSearchNotice",s);$("docSearchNotice").hidden=!s}
function updateSearchLink(){const q=$("docGlobalQuery").value.trim();$("globalBible").href=q?"../#buscar="+encodeURIComponent(q):"../"}
function changeConsultation(){ $("docGlobalResult").replaceChildren();notice("");updateSearchLink();renderCatalog();if($("docGlobalQuery").value.trim()&&scope()!=="title")notice("Pulsa Buscar para consultar el contenido.") }
async function unifiedSearch(){current=null;$("docReader").hidden=true;$("docGlobalResult").replaceChildren();notice("");updateSearchLink();renderCatalog();const q=$("docGlobalQuery").value.trim();if(!q||scope()==="title")return;if(!vault.isUnlocked()){notice("Inicia sesión para buscar dentro de los documentos privados.");return}await searchDocs()}
$("docGlobalSearch").onclick=()=>run(unifiedSearch);$("docGlobalQuery").oninput=changeConsultation;$("docGlobalQuery").onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();run(unifiedSearch)}};$("docClear").onclick=()=>{if(busy)return;current=null;clearConsultation();sync()};for(const n of document.querySelectorAll('input[name="docScope"]'))n.onchange=changeConsultation;
function goPeople(q=""){if(!vault.isUnlocked()){status("Desbloquea la biblioteca de documentos.");return}if(busy)return;enterTopic("personajes","person");$("personQuery").value=q;if(q.trim().length>=2)run(searchPeople)}
$("globalPeople").onclick=()=>goPeople($("docGlobalQuery").value);
$("personNav").onclick=e=>{e.preventDefault();if(!vault.isUnlocked()){location.hash="personajes";status("Desbloquea la biblioteca de documentos para consultar personajes.");$("docPass").focus();return}enterTopic("personajes","person")};
$("personBack").onclick=showCatalog;
async function searchPeople(){
 if(!stored.size){text("personStatus","No hay documentos recuperados en este navegador. La búsqueda no se ejecutó.");$("personResults").replaceChildren();$("docsRecovery").hidden=false;return}
 const id=$("personBook").value; $("personBible").href=bibleLink(M.byId.get(id));const type=$("personType").value,q=$("personQuery").value.trim(),out=$("personResults");if(q&&M.fold(q).length<2)throw Error("Escribe al menos dos caracteres");out.replaceChildren();const cards=$("personCards");cards.replaceChildren();let examined=0,selected=0,matched=0,failed=0,cardCount=0;
 const candidates=M.cat.records.filter(r=>stored.has(r.identity)&&(!id||r.identity===id));
 for(const r of candidates){try{const v=await getDoc(r.identity);examined++;const all=P.select(v.text,r.kind),sections=all.filter(s=>type==="all"||s.category===type||s.category==="mixto"&&["personajes","genealogias"].includes(type));selected+=sections.length;const hits=sections.map(s=>({s,result:P.match(s,q)})).filter(x=>!q||x.result.total);if(!hits.length)continue;
 const group=el("details");group.className="doc-group";group.open=!!id||!!q;group.append(el("summary",r.name+" · "+hits.length+" apartados"));
 for(const {s,result} of hits){matched++;if(q||id){for(const f of P.fichas(s,q)){if(cardCount>=40)break;cardCount++;const card=el("article");card.className="doc-card";card.append(el("h3",f.name),el("p",r.name+" · "+f.classification));const dl=el("dl");for(const field of f.fields){if(!window.SNBDAMarkdown.technicalField(field.label))dl.append(el("dt",field.label),el("dd",field.value))}card.append(dl);for(const ref of f.references){const a=el("a","Leer "+ref.label);a.href=window.SNBDAReferences.href(ref);card.append(a,el("span"," · "))}cards.append(card)}}
 const item=el("details");item.className="person-section";item.append(el("summary",s.title));item.open=!!id&&hits.length<=3;const body=el("div");body.className="doc-text";window.SNBDAMarkdown.render(body,s.lines);item.append(body);if(/hipotes|candidatos?|no personajes identificados/.test(M.fold(s.title)))item.prepend(el("p","Hipótesis histórica: no constituye identificación bíblica confirmada."));if(r.readerCode){const a=el("a","Consultar texto bíblico de "+r.name);a.href=bibleLink(r);item.append(a)}group.append(item)}
 out.append(group);
 }catch(e){failed++;out.append(el("p",r.name+" · no disponible: "+e.message))}}
 text("personStatus",examined+"/"+candidates.length+" documentos comprobados · "+selected+" apartados según filtro · "+matched+" resultados · "+failed+" errores.");if(!matched)out.append(el("p","No se localizaron apartados con esos criterios. No implica ausencia de personajes o genealogías en la Escritura."));if(cardCount)cards.prepend(el("h3","Fichas documentales por fuente (hasta 40; no se fusionan homónimos)"));if(q&&!cardCount)cards.append(el("p","No se identificó una fila nominal exacta o parcial en las tablas; abajo se muestran menciones en los apartados, si existen."));status("Consulta temática completada")
}
$("personSearch").onclick=()=>run(searchPeople);

function historySection(v,r,s,q,id){
 const item=el("details");item.className="person-section";item.append(el("summary",s.title));item.open=!!q;
 const result=H.rows(s,r,q,40);if(result.total)item.append(el("p",result.total+" filas documentales"+(result.total>40?" · se muestran las primeras 40 fichas":"")));
 const cards=el("div");cards.className="history-cards";
 for(const row of result.rows){const card=el("article");card.className="doc-card";const fields=row.fields.filter(f=>!window.SNBDAMarkdown.technicalField(f.label));const segment=fields.find(f=>/^segmento$/i.test(f.label));card.append(el("h3",segment?.value||row.title||row.heading));const dl=el("dl");for(const f of fields)if(f!==segment)dl.append(el("dt",f.label),el("dd",f.value));card.append(dl);
  for(const ref of row.refs){const a=el("a","Leer "+ref.label);const params=new URLSearchParams(location.hash.slice(1).replace(/^(?:personajes|cronologia|contexto)&?/,""));const edition=params.get("edicion");a.href=window.SNBDAReferences.href(ref)+(edition?"&edicion="+encodeURIComponent(edition):"");card.append(a,el("span"," · "))}
  cards.append(card)
 }
 if(result.rows.length){const brief=el("details");brief.append(el("summary","Consultar fichas de la tabla"),cards);brief.open=!!q;item.append(brief)}
 if(q){const hits=M.search(window.SNBDAMarkdown.readableLines(s.lines).join("\n"),q,8);for(const hit of hits.found)item.append(el("p",hit.text))}
 const original=el("details");original.append(el("summary","Leer apartado original completo"));let rendered=false;original.ontoggle=()=>{if(original.open&&!rendered){const body=el("div");body.className="doc-text";window.SNBDAMarkdown.render(body,s.lines);original.append(body);rendered=true}};item.append(original);
 return item
}
async function searchHistory(){
 if(!stored.size){text("historyStatus","No hay documentos recuperados en este navegador. La búsqueda no se ejecutó.");$("historyResults").replaceChildren();$("docsRecovery").hidden=false;return}
 const id=$("historyBook").value,type=$("historyType").value,q=$("historyQuery").value.trim(),out=$("historyResults");if(q&&M.fold(q).length<2)throw Error("Escribe al menos dos caracteres");
 $("historyBible").href=bibleLink(M.byId.get(id));out.replaceChildren();let checked=0,found=0,failed=0;const candidates=M.cat.records.filter(r=>stored.has(r.identity)&&(!id||r.identity===id));
 for(const r of candidates){try{const v=await getDoc(r.identity);checked++;const sections=H.select(v.text,r.kind).filter(s=>(type==="all"||s.categories.includes(type))&&(!q||H.query(s,q).total));if(!sections.length)continue;found+=sections.length;
 const group=el("details");group.className="doc-group";group.open=!!id||!!q;group.append(el("summary",r.name+" · "+sections.length+" apartados"));let built=false;function build(){if(built)return;built=true;for(const s of sections)group.append(historySection(v,r,s,q,id))}group.ontoggle=()=>{if(group.open)build()};if(group.open)build();out.append(group);
 }catch(e){failed++;out.append(el("p",r.name+" · "+e.message))}}
 text("historyStatus",checked+"/"+candidates.length+" documentos consultados · "+found+" apartados · "+failed+" errores.");if(!found)out.append(el("p","No se encontraron apartados para esos criterios. No significa que el acontecimiento o lugar no exista en la Biblia."));status("Consulta histórica y geográfica completada")
}
$("historyNav").onclick=e=>{e.preventDefault();if(!vault.isUnlocked()){location.hash="cronologia";status("Desbloquea la biblioteca para consultar cronología.");$("docPass").focus();return}enterTopic("cronologia","history")};
$("historyBack").onclick=showCatalog;
$("historySearch").onclick=()=>run(searchHistory);for(const id of ["historyBook","historyType","historyQuery"])$(id).addEventListener("input",()=>{$("historyResults").replaceChildren();text("historyStatus","Pulsa Consultar para ver los resultados de esta selección.")});
async function searchContext(){
 const out=$("contextResults"),id=$("contextBook").value,type=$("contextType").value,q=$("contextQuery").value.trim();
 out.replaceChildren();if(!stored.size){text("contextStatus","Recupera tu biblioteca privada para realizar la consulta.");return}
 if(q&&M.fold(q).length<2)throw Error("Escribe al menos dos caracteres");
 $("contextBible").href=bibleLink(M.byId.get(id));text("contextStatus","Consultando…");let count=0,failed=0,docs=0;
 for(const r of M.cat.records.filter(r=>stored.has(r.identity)&&(!id||r.identity===id))){
  try{const v=await getDoc(r.identity),sections=X.select(v.text).filter(s=>(type==="all"||s.categories.includes(type))&&X.matches(s,q));if(!sections.length)continue;
   docs++;count+=sections.length;const group=el("details");group.className="doc-group";group.open=!!id;group.append(el("summary",r.name+" · "+sections.length+" temas"));
   for(const s of sections){const item=el("details");item.className="person-section";item.append(el("summary",s.title));let rendered=false;
    item.ontoggle=()=>{if(item.open&&!rendered){const body=el("div");body.className="doc-text";window.SNBDAMarkdown.render(body,s.lines);item.append(body);rendered=true}};group.append(item)}
   if(r.readerCode){const a=el("a","Leer "+r.name+" en la Biblia");a.href=bibleLink(r);group.append(a)}out.append(group);
  }catch{failed++}
 }
 text("contextStatus",count?count+" temas en "+docs+(docs===1?" documento.":" documentos."): "No se encontraron temas para esta selección.");
 if(failed)out.append(el("p","Algunos documentos no pudieron consultarse. Puedes volver a intentarlo."));
}
$("contextNav").onclick=e=>{e.preventDefault();if(!vault.isUnlocked()){location.hash="contexto";status("Inicia sesión para consultar el contexto bíblico.");$("docPass").focus();return}enterTopic("contexto","context")};
$("contextBack").onclick=showCatalog;
$("contextSearch").onclick=()=>run(searchContext);
for(const id of ["contextBook","contextType","contextQuery"])$(id).addEventListener("input",()=>{$("contextResults").replaceChildren();text("contextStatus","Pulsa Consultar para ver los resultados.")});
$("documentsNav").onclick=e=>{e.preventDefault();showCatalog()};
$("docGroup").replaceChildren(opt("","Todos los grupos"),...M.cat.groups.map(g=>opt(g.id,g.name)));$("docGroup").oninput=changeConsultation;$("docAvailable").onchange=renderAvailability;
renderCatalog();sync();vault.inspect().then(async info=>{configured=info.configured;localCount=info.entries.length;const m=configured&&S?await S.resume(vault,"documentos-locales-v1"):null;ready=true;sync();if(m){$("docsSessionStatus").textContent=sessionMessage(m);S.watch(()=>{vault.lock();location.reload()});await run(opened)}else status(configured?"Escribe tu frase y pulsa Iniciar sesión.":"Escribe una frase y crea la biblioteca de documentos.")}).catch(e=>{text("docBoot","No se pudo abrir IndexedDB: "+e.message);status("Biblioteca no disponible")});
})();
