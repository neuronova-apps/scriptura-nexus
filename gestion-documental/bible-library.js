"use strict";
window.mountSNPBible = function mountBible(client,config){
  const core=window.SNPBibleCore, $=id=>document.getElementById(id), root=$("bibleLibrary");
  if(!core||!root)return {setUser(){}};
  const edition=$("bibleEdition"),book=$("bibleBook"),chapter=$("bibleChapter"),occ=$("bibleOccurrence"),start=$("bibleStart"),end=$("bibleEnd"),term=$("bibleTerm"),output=$("bibleOutput"),status=$("bibleStatus"),checks=$("bibleCompareEditions"),auditOutput=$("bibleAuditOutput");
  const controls=Array.from(root.querySelectorAll("button,input,select"));
  const maintenance=$("bibleMaintenance");if(maintenance)controls.push(...maintenance.querySelectorAll("button,input,select"));
  let user=null,epoch=0,busy=false,entries=[],cache=new Map(),font=18;
  let vault=null,transfer=0,saved=0,ramHits=0,networkReads=0;
  let vaultInfo=null;
  const localUI=$("bibleCacheStatus"),vaultSupported=!!(window.SNPBibleVault&&window.indexedDB&&window.crypto?.subtle);
  const newCacheUI=!!$("bibleCacheCreate");
  const fileKey=(row,bucket)=>bucket+"|"+row.sha256+"|"+row.size_bytes;
  const cacheKey=entry=>entry.doc.id+"|"+entry.doc.sha256+"|"+entry.art.sha256;
  const mb=n=>(n/1000000).toLocaleString("es-PE",{maximumFractionDigits:2,minimumFractionDigits:2})+" MB";
  function metrics(){
    if(!localUI)return;
    $("bibleUsage").textContent="Sesión actual · transferencia de archivos: "+mb(transfer)+" ("+networkReads+" solicitudes) · recuperados de caché cifrada: "+mb(saved)+" · reutilizaciones en memoria: "+ramHits+".";
    $("bibleCollectionSize").textContent="Colección bíblica: "+mb(entries.reduce((n,x)=>n+Number(x.doc.size_bytes)+Number(x.art.size_bytes),0))+". No representa la cuota total del proyecto.";
  }
  function cacheStatus(message){
    if(newCacheUI)$("bibleCacheMessage").textContent=message;
    else if(localUI)localUI.textContent=message;
  }
  function paintVault(){
    if(!newCacheUI)return;
    const available=!!(vaultSupported&&vaultInfo), configured=!!vaultInfo?.configured, active=!!(configured&&vault?.isUnlocked());
    const state=available?(active?"active":configured?"locked":"new"):"unavailable";
    const labels={active:"ACTIVA · caché desbloqueada",locked:"BLOQUEADA · caché configurada",new:"SIN CONFIGURAR · caché desactivada",unavailable:"Caché no disponible"};
    $("bibleCacheBadge").textContent=labels[state];$("bibleCacheBadge").dataset.state=state;
    localUI.textContent=available?mb(vaultInfo.bytes)+" guardados · "+vaultInfo.files+" archivos cifrados.": "La lectura normal sigue disponible.";
    $("bibleCacheSetup").hidden=!available||active;
    $("bibleCacheConfirmRow").hidden=configured||!available||active;
    $("bibleCacheCreate").hidden=configured||!available||active;
    $("bibleCacheUnlock").hidden=!configured||active||!available;
    $("bibleCacheLock").hidden=!active;
    $("bibleCacheCheck").hidden=!active;
    $("bibleCachePurge").hidden=!configured||!available;
    $("bibleCacheInstruction").textContent=state==="new"?"Crea una frase local de al menos 14 caracteres y repítela para confirmar.":state==="locked"?"Escribe la misma frase que creaste y pulsa Desbloquear caché. No crees otra frase.":state==="active"?"La caché está activa. Consulta NBLA, LBLA u otra edición: sus archivos se guardarán cifrados. No vuelvas a introducir la frase mientras esté activa.":"Si el navegador permite almacenamiento local, vuelve a abrir la página.";
    for(const id of ["bibleCachePass","bibleCacheConfirm","bibleCacheCreate","bibleCacheUnlock","bibleCacheLock","bibleCacheCheck","bibleCachePurge"]){const el=$(id);el.disabled=busy||!user||!available;}
  }
  async function verifyUser(e){ensure(e);const {data,error}=await client.auth.getUser();ensure(e);if(error||data.user?.id!==user.id)throw Error("No se pudo verificar la sesión autorizada.")}
  async function cacheSize(e){
    try{const info=await vault.inspect();ensure(e);vaultInfo=info;if(!newCacheUI)cacheStatus((info.unlocked?"Caché cifrada desbloqueada":info.configured?"Caché cifrada bloqueada":"Caché sin configurar")+" · "+mb(info.bytes)+" guardados en este navegador.");}
    catch{ensure(e);vaultInfo=null;cacheStatus("Almacenamiento local no disponible. Continúa la lectura desde Supabase.");}
    paintVault();
  }
  const order=["NBLA","LBLA","RVR1960","RVC","RVA2015","NVI","NTV","TLA","DHH94I","DHHS94"];
  const names=Object.fromEntries(("GEN:Génesis|EXO:Éxodo|LEV:Levítico|NUM:Números|DEU:Deuteronomio|JOS:Josué|JDG:Jueces|RUT:Rut|1SA:1 Samuel|2SA:2 Samuel|1KI:1 Reyes|2KI:2 Reyes|1CH:1 Crónicas|2CH:2 Crónicas|EZR:Esdras|NEH:Nehemías|EST:Ester|JOB:Job|PSA:Salmos|PRO:Proverbios|ECC:Eclesiastés|SNG:Cantar de los Cantares|ISA:Isaías|JER:Jeremías|LAM:Lamentaciones|EZK:Ezequiel|DAN:Daniel|HOS:Oseas|JOL:Joel|AMO:Amós|OBA:Abdías|JON:Jonás|MIC:Miqueas|NAM:Nahúm|HAB:Habacuc|ZEP:Sofonías|HAG:Hageo|ZEC:Zacarías|MAL:Malaquías|MAT:Mateo|MRK:Marcos|LUK:Lucas|JHN:Juan|ACT:Hechos|ROM:Romanos|1CO:1 Corintios|2CO:2 Corintios|GAL:Gálatas|EPH:Efesios|PHP:Filipenses|COL:Colosenses|1TH:1 Tesalonicenses|2TH:2 Tesalonicenses|1TI:1 Timoteo|2TI:2 Timoteo|TIT:Tito|PHM:Filemón|HEB:Hebreos|JAS:Santiago|1PE:1 Pedro|2PE:2 Pedro|1JN:1 Juan|2JN:2 Juan|3JN:3 Juan|JUD:Judas|REV:Apocalipsis|TOB:Tobías|JDT:Judit|WIS:Sabiduría|SIR:Eclesiástico|BAR:Baruc|1MA:1 Macabeos|2MA:2 Macabeos|ESG:Ester griego|DAG:Daniel griego").split("|").map(x=>x.split(":")));
  const text=(tag,value,cls)=>{const n=document.createElement(tag);n.textContent=value;if(cls)n.className=cls;return n};
  const option=(val,label)=>{const o=document.createElement("option");o.value=val;o.textContent=label;return o};
  const choose=(el,values,preferred)=>{el.replaceChildren(...values.map(x=>option(x[0],x[1])));if(values.some(x=>x[0]===preferred))el.value=preferred};
  const ensure=e=>{if(e!==epoch||!user)throw Error("Sesión finalizada.")};
  function lock(value){busy=value;for(const el of controls)el.disabled=value||!user;for(const el of checks.querySelectorAll("input"))el.disabled=value||!user;paintVault()}
  function clear(){vault?.lock();vault=null;vaultInfo=null;if(newCacheUI){$("bibleCacheConfirm").value="";$("bibleCacheTestResult").textContent="";}transfer=0;saved=0;ramHits=0;networkReads=0;entries=[];cache.clear();if(localUI){$("bibleCachePass").value="";cacheStatus("");metrics();}edition.replaceChildren();book.replaceChildren();chapter.replaceChildren();occ.replaceChildren();checks.replaceChildren();output.replaceChildren();auditOutput.replaceChildren();start.value="";end.value="";term.value="";status.textContent="";root.hidden=true}
  const getEntry=id=>{const entry=entries.find(x=>x.doc.id===id);if(!entry)throw Error("Edición no disponible.");return entry};
  async function queryCatalog(e){
    ensure(e);
    const [d,a]=await Promise.all([client.from("snp_documents").select("id,owner_id,original_name,storage_bucket,storage_path,size_bytes,sha256,metadata").eq("owner_id",user.id).eq("status","processed").eq("document_category","biblia").eq("extension","json"),client.from("snp_artifacts").select("id,owner_id,document_id,storage_bucket,storage_path,size_bytes,sha256,metadata").eq("owner_id",user.id).eq("artifact_type","bible_reference_index")]);
    ensure(e);if(d.error||a.error)throw Error("No se pudo consultar el catálogo privado.");
    entries=d.data.flatMap(doc=>{const matches=a.data.filter(x=>x.document_id===doc.id&&x.id===doc.metadata?.w32_artifact_id&&x.metadata?.source_sha256===doc.sha256);if(matches.length!==1)return [];const art=matches[0];const code=doc.metadata?.w31_inventory?.version||doc.original_name.split("_vid_")[0];return [{doc,art,code}]});
    const validKeys=new Set(entries.map(cacheKey));for(const key of cache.keys())if(!validKeys.has(key))cache.delete(key);metrics();
    entries.sort((x,y)=>(order.indexOf(x.code)<0?99:order.indexOf(x.code))-(order.indexOf(y.code)<0?99:order.indexOf(y.code))||x.code.localeCompare(y.code));
    const previous=edition.value;choose(edition,entries.map(x=>[x.doc.id,x.code+" · "+x.art.metadata.structure.book_count+" códigos"]),previous);
    checks.replaceChildren();for(const x of entries){const l=document.createElement("label"),input=document.createElement("input");input.type="checkbox";input.value=x.doc.id;input.checked=x.code==="LBLA"||x.code==="NBLA";l.append(input,document.createTextNode(" "+x.code));checks.append(l)}
    $("bibleCount").textContent=entries.length+" ediciones con índice registrado";
    if(!entries.length)throw Error("Todavía no hay Biblias procesadas con índice registrado.");
  }
  async function sha(bytes){const b=await crypto.subtle.digest("SHA-256",bytes);return Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,"0")).join("")}
  async function download(row,bucket,max,e,forceNetwork=false){
    ensure(e);
    if(row.storage_bucket!==bucket||row.owner_id!==user.id||row.storage_path.split("/")[0]!==user.id||!Number.isSafeInteger(Number(row.size_bytes))||row.size_bytes<1||row.size_bytes>max||!/^[a-f0-9]{64}$/.test(row.sha256))throw Error("Registro privado no válido.");
    const {data,error}=await client.auth.getSession();ensure(e);
    if(error||!data.session||data.session.user.id!==user.id)throw Error("Sesión no disponible.");
    const key=fileKey(row,bucket);
    if(!forceNetwork&&vault?.isUnlocked()){
      try{const local=await vault.get(key,Number(row.size_bytes));ensure(e);if(local&&local.length===Number(row.size_bytes)&&await sha(local)===row.sha256){ensure(e);saved+=local.length;metrics();return local}}catch{ensure(e);cacheStatus("No se pudo usar una copia local. Se recuperará el original privado.")}
    }
    const url=config.url+"/storage/v1/object/authenticated/"+bucket+"/"+row.storage_path.split("/").map(encodeURIComponent).join("/");
    networkReads++;metrics();
    const res=await fetch(url,{headers:{apikey:config.key,Authorization:"Bearer "+data.session.access_token},cache:"no-store",credentials:"omit",redirect:"error"});
    ensure(e);
    if(res.status===401||res.status===403)throw Error("No se autorizó el acceso al archivo privado. Verifica tu sesión y el estado de Supabase.");
    if(res.status===429)throw Error("Supabase limitó las solicitudes. Revisa el consumo oficial antes de reintentar.");
    if(res.status===404)throw Error("El objeto privado no está disponible; revisa el registro sin volver a procesarlo automáticamente.");
    if(res.status>=500)throw Error("Supabase no está disponible temporalmente. No se realizarán reintentos automáticos.");
    if(!res.ok)throw Error("No se pudo recuperar el archivo privado (HTTP "+res.status+").");
    const bytes=await boundedRead(res.body,Number(row.size_bytes),n=>{if(e===epoch&&user){transfer+=n;metrics()}});ensure(e);
    if(bytes.length!==Number(row.size_bytes)||await sha(bytes)!==row.sha256)throw Error("La huella SHA-256 o el tamaño no coincide.");
    ensure(e);if(vault?.isUnlocked()){try{await vault.put(key,bytes)}catch{ensure(e);cacheStatus("No se pudo guardar la copia cifrada; la lectura sigue disponible.")}}ensure(e);return bytes;
  }
  async function boundedRead(stream,max,onBytes=()=>{}){if(!stream)throw Error("Lectura de archivo no disponible.");const reader=stream.getReader(),chunks=[];let size=0;try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;onBytes(value.length);if(size>max)throw Error("El archivo supera el límite de lectura.");chunks.push(value)}const out=new Uint8Array(size);let offset=0;for(const c of chunks){out.set(c,offset);offset+=c.length}return out}finally{await reader.cancel().catch(()=>{});reader.releaseLock()}}
  async function load(id,e,force=false,forceNetwork=false){
    ensure(e);const entry=getEntry(id);
    const key=cacheKey(entry);
    if(!force&&!forceNetwork&&cache.has(key)){const v=cache.get(key);cache.delete(key);cache.set(key,v);ramHits++;metrics();return v}
    if(!window.DecompressionStream||!crypto.subtle)throw Error("Este navegador no admite la verificación de índices comprimidos.");
    status.textContent="Verificando "+entry.code+"…";
    const packed=await download(entry.art,"snp-processed-artifacts",16*1024*1024,e,forceNetwork);
    const expanded=await boundedRead(new Blob([packed]).stream().pipeThrough(new DecompressionStream("gzip")),32*1024*1024);
    const bytes=await download(entry.doc,"snp-source-documents",16*1024*1024,e,forceNetwork);
    const decoder=new TextDecoder("utf-8",{fatal:true});const v=core.validate(JSON.parse(decoder.decode(bytes)),JSON.parse(decoder.decode(expanded)),entry.doc,entry.art);ensure(e);
    cache.set(key,v);while(cache.size>2)cache.delete(cache.keys().next().value);
    if(vault?.isUnlocked())await cacheSize(e);ensure(e);return v;
  }
  function fillChapters(v,preferred="1"){const b=v.index.books[book.value];choose(chapter,Object.keys(b.chapter_lookup).map(c=>[c,c]),preferred);fillOccurrences(v)}
  function fillOccurrences(v){const b=v.index.books[book.value],p=b.chapter_lookup[chapter.value]||[];choose(occ,[["","Todas las apariciones"],...p.map((_,i)=>[String(i+1),"Aparición "+(i+1)])],"")}
  async function selectEdition(e,preferredBook="GEN",preferredChapter="1"){const v=await load(edition.value,e);choose(book,Object.keys(v.index.books).map(c=>[c,(names[c]||c)+" ("+c+")"]),preferredBook);fillChapters(v,preferredChapter);return v}
  function addSegments(target,groups,code){
    for(const g of groups){target.append(text("h4",(names[code]||code)+" · "+g.ic.selector));for(const p of g.selected){const item=g.raw.items[p],section=document.createElement("div");section.className="bible-segment "+(item.type.startsWith("heading")?"bible-heading":"");const label=item.verse_numbers.map(String).join(", ");if(label)section.append(text("sup",label,"bible-label"));const content=text("span",core.textOf(item),"bible-text");section.append(content);if(item.rlw_lines.length||["note","notes","footnote","footnotes","endnotes"].some(k=>item[k])){const details=document.createElement("details");details.append(text("summary","Marcas y notas del original"));if(item.rlw_lines.length){const pre=text("pre",JSON.stringify(item.rlw_lines,null,2));details.append(pre)}for(const k of ["note","notes","footnote","footnotes","endnotes"]){if(item[k])details.append(text("pre",k+": "+JSON.stringify(item[k],null,2)))}section.append(details)}target.append(section)}}
  }
  const ref=()=>({code:book.value,ch:chapter.value,first:start.value.trim(),last:end.value.trim(),occ:occ.value});
  function present(v,r){output.replaceChildren(text("h3",getEntry(edition.value).code));const groups=core.select(v,r.code,r.ch,r.first,r.last,r.occ);if(!groups.length)output.append(text("p","Referencia o rango no localizado en las coordenadas nativas de esta edición."));else addSegments(output,groups,r.code);status.textContent="Consulta de "+getEntry(edition.value).code+" · fuente e índice verificados."}
  async function run(action){if(busy||!user)return;const e=epoch;lock(true);try{await action(e)}catch(err){if(e===epoch&&user)status.textContent=err instanceof Error?err.message:"No se pudo completar la operación."}finally{if(e===epoch)lock(false)}}
  $("bibleReload").addEventListener("click",()=>run(async e=>{output.replaceChildren();auditOutput.replaceChildren();await queryCatalog(e);const v=await selectEdition(e,book.value,chapter.value);present(v,ref())}));
  if(localUI&&vaultSupported){
    async function accessVault(mode){
      return run(async e=>{
        const pass=$("bibleCachePass").value,confirmation=newCacheUI?$("bibleCacheConfirm").value:"";
        $("bibleCachePass").value="";if(newCacheUI)$("bibleCacheConfirm").value="";
        cacheStatus("Comprobando frase local…");
        try{
          if(mode==="create"&&pass!==confirmation)throw Error("Las dos frases no coinciden. Vuelve a escribirlas.");
          await verifyUser(e);if(!vault)vault=window.SNPBibleVault(user.id);
          await vault.unlock(pass,mode);ensure(e);await cacheSize(e);
          // Clear decoded RAM data so the next explicit read populates or uses the encrypted vault.
          cache.clear();
          if(newCacheUI)$("bibleCacheTestResult").textContent="";
          cacheStatus(mode==="create"?"Caché creada y activada. Consulta una Biblia para guardar sus archivos.":"Frase correcta. Caché activa; consulta una Biblia para reutilizar o guardar sus archivos.");
          if(!newCacheUI){const v=await selectEdition(e,book.value,chapter.value);present(v,ref());}
        }catch(err){ensure(e);await cacheSize(e);cacheStatus(err instanceof Error?err.message:"No se pudo activar la caché.");}
      });
    }
    $("bibleCacheUnlock").addEventListener("click",()=>accessVault(newCacheUI?"unlock":"auto"));
    if(newCacheUI){
      $("bibleCacheCreate").addEventListener("click",()=>accessVault("create"));
      $("bibleCacheCheck").addEventListener("click",()=>run(async e=>{
        const result=$("bibleCacheTestResult");result.textContent="Comprobando copias cifradas locales, sin descargar Biblias…";
        try{
          await verifyUser(e);
          if(!vault?.isUnlocked())throw Error("Desbloquea la caché primero.");
          let complete=0,bytes=0;const ok=[],missing=[];
          for(const entry of entries){
            ensure(e);let valid=true,total=0;
            for(const [row,bucket] of [[entry.doc,"snp-source-documents"],[entry.art,"snp-processed-artifacts"]]){
              const local=await vault.get(fileKey(row,bucket),Number(row.size_bytes));ensure(e);
              if(!local||local.length!==Number(row.size_bytes)||await sha(local)!==row.sha256){valid=false;break}
              total+=local.length;
            }
            if(valid){complete++;bytes+=total;ok.push(entry.code)}else missing.push(entry.code);
          }
          ensure(e);result.textContent=complete+" de "+entries.length+" ediciones completas verificadas localmente · "+mb(bytes)+" comprobados · 0 descargas de Biblias. "+(ok.length?"Disponibles: "+ok.join(", ")+". ":"")+(missing.length?"Aún no verificadas localmente: "+missing.join(", ")+".":"");await cacheSize(e);
        }catch(err){ensure(e);result.textContent=err instanceof Error?err.message:"No se pudo verificar la caché."}
      }));
    }
    $("bibleCacheLock").addEventListener("click",()=>run(async e=>{
      vault?.lock();cache.clear();output.replaceChildren();auditOutput.replaceChildren();start.value="";end.value="";term.value="";
      if(newCacheUI)$("bibleCacheTestResult").textContent="";
      await cacheSize(e);cacheStatus("Caché bloqueada. Las copias cifradas se conservan. Desbloquea con tu frase para reutilizarlas.");
      status.textContent="Memoria de lectura liberada.";
    }));
    $("bibleCachePurge").addEventListener("click",()=>{
      if(!window.confirm("¿Eliminar DEFINITIVAMENTE las copias cifradas y la frase de caché de este navegador? Para usar la caché otra vez deberás crearla y recuperar las Biblias de Supabase. Los originales de Supabase se conservarán."))return;
      run(async e=>{
        try{await verifyUser(e);if(!vault)vault=window.SNPBibleVault(user.id);await vault.purge();ensure(e);cache.clear();output.replaceChildren();auditOutput.replaceChildren();if(newCacheUI)$("bibleCacheTestResult").textContent="";await cacheSize(e);cacheStatus("Caché eliminada. Para volver a usarla, crea una nueva frase.");status.textContent="Pulsa Consultar para continuar."}
        catch(err){ensure(e);await cacheSize(e);cacheStatus(err instanceof Error?err.message:"No se pudo eliminar la caché.")}
      });
    });
  }
  edition.addEventListener("change",()=>run(async e=>{const v=await selectEdition(e,book.value,chapter.value);present(v,ref())}));
  book.addEventListener("change",()=>run(async e=>{const v=await load(edition.value,e);fillChapters(v);start.value="";end.value="";present(v,ref())}));
  chapter.addEventListener("change",()=>run(async e=>{const v=await load(edition.value,e);fillOccurrences(v);start.value="";end.value="";present(v,ref())}));
  $("bibleRead").addEventListener("click",()=>run(async e=>{const v=book.value?await load(edition.value,e):await selectEdition(e);present(v,ref())}));
  $("biblePrev").addEventListener("click",()=>run(async e=>{const v=book.value?await load(edition.value,e):await selectEdition(e);const i=chapter.selectedIndex;if(i>0){chapter.selectedIndex=i-1;fillOccurrences(v);start.value="";end.value="";present(v,ref())}else status.textContent="Primer capítulo de este libro."}));
  $("bibleNext").addEventListener("click",()=>run(async e=>{const v=book.value?await load(edition.value,e):await selectEdition(e);const i=chapter.selectedIndex;if(i+1<chapter.options.length){chapter.selectedIndex=i+1;fillOccurrences(v);start.value="";end.value="";present(v,ref())}else status.textContent="Último capítulo de este libro."}));
  $("bibleCompare").addEventListener("click",()=>run(async e=>{
    if(!book.value)await selectEdition(e);const ids=Array.from(checks.querySelectorAll("input:checked"),el=>el.value),r=ref();
    if(ids.length<2)throw Error("Selecciona al menos dos ediciones.");if(!r.first)throw Error("Indica una etiqueta inicial para comparar; puedes añadir una final.");
    output.replaceChildren(text("h3","Comparación por coordenada nativa"),text("p","La coincidencia de numeración no certifica equivalencia textual. Se incluyen todas las apariciones de la referencia en cada edición."));
    let done=0;
    for(const id of ids){ensure(e);const panel=document.createElement("article");panel.className="bible-result";panel.append(text("h3",getEntry(id).code));try{const v=await load(id,e);const groups=core.select(v,r.code,r.ch,r.first,r.last,"");if(groups.length){addSegments(panel,groups,r.code);done++}else panel.append(text("p","Referencia no localizada en esta edición; no se sustituye automáticamente."))}catch(error){ensure(e);panel.append(text("p","No se pudo verificar esta edición: "+error.message))}ensure(e);output.append(panel)}
    status.textContent=done+" de "+ids.length+" ediciones devolvieron la referencia.";
  }));
  $("bibleSearch").addEventListener("click",()=>run(async e=>{
    const v=book.value?await load(edition.value,e):await selectEdition(e),q=term.value.trim(),r=core.search(v,q,$("bibleSearchBook").checked?book.value:"",60);
    output.replaceChildren(text("h3","Búsqueda en "+getEntry(edition.value).code),text("p",r.total+" segmentos coincidentes; se muestran hasta 60."));
    for(const hit of r.found){const row=document.createElement("article");row.className="bible-result";const link=text("button",(names[hit.book]||hit.book)+" "+hit.selector.split(".")[1]+":"+hit.labels.join(", ")+" · segmento "+hit.position,"signout-button");link.type="button";link.addEventListener("click",()=>run(async e=>{const d=await load(edition.value,e);book.value=hit.book;fillChapters(d,hit.chapter);const n=hit.selector.split("@")[1];occ.value=n||"";start.value="";end.value="";present(d,ref())}));row.append(link,text("p",hit.text,"bible-text"));output.append(row)}
    status.textContent="Búsqueda literal sin distinguir mayúsculas ni tildes; incluye encabezados y otros segmentos.";
  }));
  $("bibleSmaller").addEventListener("click",()=>{font=Math.max(14,font-2);output.style.fontSize=font+"px"});
  $("bibleLarger").addEventListener("click",()=>{font=Math.min(32,font+2);output.style.fontSize=font+"px"});
  $("bibleAudit").addEventListener("click",()=>run(async e=>{
    auditOutput.replaceChildren();cache.clear();let passed=0;let segments=0;
    const forceNetwork=!!$("bibleAuditCloud")?.checked;
    if((forceNetwork||!vault?.isUnlocked())&&!window.confirm("Esta auditoría puede transferir toda la colección desde Supabase ("+mb(entries.reduce((n,x)=>n+Number(x.doc.size_bytes)+Number(x.art.size_bytes),0))+"). ¿Continuar?"))return;
    for(const entry of entries){ensure(e);try{const v=await load(entry.doc.id,e,true,forceNetwork);const s=v.stats;segments+=s.item_count;passed++;auditOutput.append(text("p",entry.code+" · SHA-256 de original e índice comprobados · "+s.item_count.toLocaleString("es-PE")+" segmentos · "+v.repeats+" apariciones adicionales de capítulos · "+(v.report.repeated_verse_labels||[]).length+" etiquetas repetidas dentro de apariciones · "+(v.report.internal_numeric_verse_gaps||[]).length+" capítulos con discontinuidades numéricas."))}catch(error){ensure(e);auditOutput.append(text("p",entry.code+" · Revisión pendiente: "+error.message))}cache.clear()}
    status.textContent="Auditoría de lectura: "+passed+"/"+entries.length+" aprobadas; "+segments.toLocaleString("es-PE")+" segmentos comprobados. No equivale a cotejo editorial externo.";
  }));
  return {async openBook(code){
    if(busy||!user||!edition.value||!Object.hasOwn(names,code))return false;
    let opened=false;
    await run(async e=>{const v=await load(edition.value,e);ensure(e);
      if(!Object.hasOwn(v.index.books,code))throw Error("El libro no está disponible en la edición seleccionada.");
      choose(book,Object.keys(v.index.books).map(c=>[c,(names[c]||c)+" ("+c+")"]),code);
      fillChapters(v,"1");start.value="";end.value="";present(v,ref());opened=true;
    });return opened;
  },setUser(next){
    if(next?.id===user?.id)return;epoch++;clear();user=next||null;lock(false);if(!user)return;
    root.hidden=false;run(async e=>{await queryCatalog(e);if(localUI){if(vaultSupported){vault=window.SNPBibleVault(user.id);await cacheSize(e)}else cacheStatus("Este navegador no admite caché cifrada. La lectura desde Supabase sigue disponible.");status.textContent="Selecciona una edición y pulsa Consultar. Si deseas ahorrar transferencia entre sesiones, configura o desbloquea la caché privada.";metrics();paintVault()}else{const v=await selectEdition(e);present(v,ref())}});
  }};
};
