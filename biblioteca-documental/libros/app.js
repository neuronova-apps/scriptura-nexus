"use strict";
(()=>{
const $=id=>document.getElementById(id),M=window.SNBDADocs,vault=window.SNPBibleVault("documentos-locales-v1");
let ready=false,busy=false,configured=false,stored=new Map(),current=null;
const text=(id,value)=>{$(id).textContent=value},status=m=>text("docStatus",m);
const el=(tag,t)=>{const e=document.createElement(tag);if(t!==undefined)e.textContent=t;return e};
const opt=(v,t)=>new Option(t,v);
function sync(){const u=vault.isUnlocked();$("docPrivate").hidden=!u;$("docGlobal").hidden=!u;$("docReader").hidden=!u||!current;$("docPass").disabled=!ready||busy||u;$("docCreate").disabled=!ready||busy||u||configured;$("docOpen").disabled=!ready||busy||u||!configured;$("docLock").disabled=!ready||busy||!u;$("docBoot").hidden=ready;$("docPassLabel").hidden=u;$("docCreate").hidden=u||configured;$("docOpen").hidden=u||!configured;$("docLock").hidden=!u;for(const id of ["docImport","docAudit","docGlobalSearch","docSearch","docFull","docFiles","docFolder","docSection"])$(id).disabled=busy||!u;for(const b of $("docCatalog").querySelectorAll("button"))b.disabled=busy||!u||b.dataset.available!=="yes"}
async function run(fn){if(!ready||busy)return;busy=true;sync();try{await fn()}catch(e){status("No completado: "+e.message)}finally{busy=false;sync()}}
async function refresh(){const info=await vault.inspect();stored=new Map(info.entries.map(x=>[x.id,x.bytes]));$("docTechnical").open=M.cat.records.filter(r=>r.source).some(r=>!stored.has(r.identity));renderCatalog()}
function renderCatalog(){
 const g=$("docGroup").value,q=M.fold($("docFilter").value),av=$("docAvailable").value,list=$("docCatalog");list.replaceChildren();
 const u=vault.isUnlocked(),all=M.cat.records;
 const n=kind=>all.filter(x=>x.kind===kind&&stored.has(x.identity)).length;
 text("docCount",u?n("book")+"/66 libros y "+n("block")+"/8 bloques del respaldo importados. Dos bloques tienen tratamiento separado.":"66 libros · 10 bloques catalogados · desbloquea para conocer tus copias.");
 for(const r of all){const has=stored.has(r.identity);if(g&&r.group!==g||q&&!M.fold(r.name+" "+r.identity+" "+(r.readerCode||"")).includes(q)||av==="ready"&&!has||av==="pending"&&has)continue;
 const card=el("article");card.className="doc-card";card.append(el("h3",(r.position?r.position+". ":"")+r.name),el("p",r.kind==="book"?"Libro bíblico":"Documento transversal"));
 if(r.source){card.append(el("p","Versión "+r.source.version+" · "+(u?(has?"Importado":"Pendiente de importación"):"Recurso privado")));const b=el("button","Consultar documento");b.disabled=!u||!has||busy;b.dataset.available=has?"yes":"no";b.onclick=()=>run(()=>openDoc(r.identity));card.append(b)}
 else if(r.publicResource){const a=el("a","Abrir recurso público existente");a.href=r.publicResource;card.append(a)}else card.append(el("p","Sin maestro independiente verificado en RSP-05"));
 list.append(card)}
 // Evita habilitar botones de recursos no importados después de una operación.
 for(const b of list.querySelectorAll("button"))b.disabled=busy||!u||b.dataset.available!=="yes";
}
async function access(mode){await vault.unlock($("docPass").value,mode);configured=true;$("docPass").value="";await refresh();status("Biblioteca de documentos desbloqueada")}
$("docCreate").onclick=()=>run(()=>access("create"));$("docOpen").onclick=()=>run(()=>access("unlock"));
$("docLock").onclick=()=>run(async()=>{vault.lock();stored.clear();current=null;for(const id of ["docText","docImportResult","docAuditResult","docGlobalResult","docTitle","docProvenance","docSection"])$(id).replaceChildren();for(const id of ["docFiles","docFolder","docPass","docQuery","docGlobalQuery"])$(id).value="";renderCatalog();status("Biblioteca bloqueada")});
async function getDoc(id){const size=stored.get(id);if(!size)throw Error("Documento no importado");const b=await vault.get(id,size);if(!b)throw Error("No se pudo descifrar el documento");return M.validate(b,id)}
$("docImport").onclick=()=>run(async()=>{
 const files=[...$("docFiles").files,...$("docFolder").files].filter(f=>/\.(md|markdown)$/i.test(f.name));if(!files.length)throw Error("Selecciona los archivos Markdown");
 if(!confirm("Confirma que puedes conservar estos recursos de uso privado en este navegador."))return;
 const seen=new Set(),out=$("docImportResult");out.replaceChildren();let imported=0,skipped=0,failed=0;const sizes=new Set(M.cat.records.filter(r=>r.source).map(r=>r.source.bytes));
 for(const f of files){if(!sizes.has(f.size)){skipped++;continue}try{const b=new Uint8Array(await f.arrayBuffer()),hash=await M.sha(b),r=M.identify(hash,b.length);if(!r||seen.has(r.identity)){skipped++;continue}seen.add(r.identity);await M.validate(b,r.identity);await vault.put(r.identity,b);const check=await vault.get(r.identity,b.length);if(!check||await M.sha(check)!==hash)throw Error("No se pudo verificar escritura cifrada");imported++;out.append(el("p",r.name+" · versión "+r.source.version+" · conforme"))}catch(e){failed++;out.append(el("p",f.name+" · "+e.message))}}
 await refresh();$("docFiles").value="";$("docFolder").value="";status(imported+" documentos incorporados · "+skipped+" archivos no coincidentes o duplicados · "+failed+" errores");$("docAuditResult").replaceChildren();
});
$("docAudit").onclick=()=>run(async()=>{await refresh();let books=0,blocks=0,errors=0;const out=$("docAuditResult");out.replaceChildren();for(const r of M.cat.records.filter(r=>r.source)){if(!stored.has(r.identity)){out.append(el("p",r.name+" · pendiente"));continue}try{await getDoc(r.identity);if(r.kind==="book")books++;else blocks++;out.append(el("p",r.name+" · SHA-256 conforme"))}catch(e){errors++;out.append(el("p",r.name+" · no conforme: "+e.message))}}out.prepend(el("h3",books+"/66 libros · "+blocks+"/8 bloques · "+errors+" errores"));status("Auditoría documental completada; no equivale a un nuevo cotejo exegético")});
function renderLines(lines,base){const target=$("docText");target.replaceChildren();let buffer=[];const flush=()=>{if(buffer.length){target.append(el("pre",buffer.join("\n")));buffer=[]}};for(const line of lines){const h=/^ {0,3}#{1,6}\s+(.+)$/.exec(line);if(h){flush();target.append(el("h3",h[1]))}else buffer.push(line)}flush();target.prepend(el("p","Líneas "+(base+1)+"–"+(base+lines.length)))}
async function openDoc(id){const v=await getDoc(id),parts=M.sections(v.text);current={...v,...parts};text("docTitle",v.record.name);text("docProvenance",v.record.source.filename+" · SHA-256 "+v.hash+" · RSP-05 · "+parts.lines.length+" líneas");$("docSection").replaceChildren(opt("all","Documento completo"),...parts.sections.map((s,i)=>opt(String(i),s.title+" · línea "+(s.start+1))));renderLines(parts.lines,0);$("docReader").hidden=false;$("docReader").scrollIntoView({block:"start"});status("Documento verificado y abierto")}
$("docSection").onchange=()=>run(async()=>{if(!current)return;const n=$("docSection").value;if(n==="all")renderLines(current.lines,0);else{const s=current.sections[Number(n)];renderLines(current.lines.slice(s.start,s.end),s.start)}});
$("docFull").onclick=()=>run(async()=>{if(current){$("docSection").value="all";renderLines(current.lines,0)}});
$("docSearch").onclick=()=>run(async()=>{if(!current)return;const r=M.search(current.text,$("docQuery").value,60),out=$("docText");out.replaceChildren(el("h3",r.total+" líneas coincidentes (hasta 60)"));for(const hit of r.found){const b=el("div");b.className="doc-search-hit";b.append(el("strong","Línea "+hit.line),el("p",hit.text));out.append(b)}});
$("docGlobalSearch").onclick=()=>run(async()=>{const q=$("docGlobalQuery").value.trim();if(M.fold(q).length<2)throw Error("Escribe al menos dos caracteres");const out=$("docGlobalResult");out.replaceChildren();let total=0,found=0;for(const r of M.cat.records.filter(r=>stored.has(r.identity))){const v=await getDoc(r.identity),result=M.search(v.text,q,3);if(!result.total)continue;total+=result.total;found++;const b=el("article"),button=el("button",r.name+" · "+result.total+" líneas");button.onclick=()=>run(()=>openDoc(r.identity));b.append(button);for(const hit of result.found)b.append(el("p","Línea "+hit.line+": "+hit.text));out.append(b)}out.prepend(el("h3",found+" documentos · "+total+" líneas coincidentes"));status("Búsqueda local completada")});
$("docGroup").replaceChildren(opt("","Todos los grupos"),...M.cat.groups.map(g=>opt(g.id,g.name)));for(const id of ["docGroup","docFilter","docAvailable"])$(id).oninput=renderCatalog;
renderCatalog();sync();vault.inspect().then(info=>{configured=info.configured;ready=true;sync();status(configured?"Escribe tu frase y pulsa Desbloquear.":"Escribe una frase y crea la biblioteca de documentos.")}).catch(e=>{text("docBoot","No se pudo abrir IndexedDB: "+e.message);status("Biblioteca no disponible")});
})();
