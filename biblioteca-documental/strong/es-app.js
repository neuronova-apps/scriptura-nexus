"use strict";
(()=>{
 const $=id=>document.getElementById(id), M=window.SNStrongES,I=window.SNStrongImport,T=window.SNStrongStudy,V=window.SNPBibleVault("documentos-locales-v1"),S=window.SNBDASession;
 const MAX=16*1024*1024,AAD=new TextEncoder().encode("SN-BDA-STRONG-ES-1|Editorial Caribe 2002"),dec=new TextDecoder("utf-8",{fatal:true});
 let pack=null,results=[],page=0,busy=false,epoch=0,remoteBusy=false;
 const status=s=>{$("esStatus").textContent=s;if(remoteBusy&&$("esRemoteStatus"))$("esRemoteStatus").textContent=s};
 const el=(tag,t)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;return n};
 const req=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(Error("No se pudo acceder al diccionario local."))});
 const db=()=>new Promise((ok,no)=>{const r=indexedDB.open("sn-bda-strong-es-private-v1",1);r.onupgradeneeded=()=>r.result.createObjectStore("data");r.onsuccess=()=>ok(r.result);r.onerror=()=>no(Error("No se pudo abrir el almacenamiento."))});
 async function read(){const d=await db();try{return await req(d.transaction("data").objectStore("data").get("edition"))}finally{d.close()}}
 async function save(bytes){const d=await db();try{await new Promise((ok,no)=>{const t=d.transaction("data","readwrite");t.oncomplete=ok;t.onabort=()=>no(Error("No se guardó el diccionario."));t.objectStore("data").put(bytes,"edition")})}finally{d.close()}}
 function parse(b){if(b.byteLength>MAX)throw Error("Paquete demasiado grande.");return M.validate(JSON.parse(dec.decode(b)))}
 async function seal(bytes){const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:AAD},V.sessionKey(),bytes));const out=new Uint8Array(12+c.length);out.set(iv);out.set(c,12);return out}
 async function unseal(bytes){if(bytes.byteLength<28||bytes.byteLength>MAX+28)throw Error("Copia cifrada no válida.");try{return new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv:bytes.slice(0,12),additionalData:AAD},V.sessionKey(),bytes.slice(12)))}catch{throw Error("La copia no corresponde a la clave de tu biblioteca documental.")}}
 function sync(){const u=V.isUnlocked();$("esAccess").hidden=u;$("esActions").hidden=!u;$("esLookup").hidden=!u||!pack;$("esSetup").hidden=!u;for(const id of ["esUnlock","esFile","esImportLanguage","esImport","esPublish","esRetrieve","esSearch","esTerm","esLanguage","esToken"])$(id).disabled=busy; $("esPublish").disabled=busy||!pack;$("esLock").disabled=busy;$("esCoverage").disabled=busy||!pack;$("esRepair").disabled=busy||!pack;}
 function present(p){if(!V.isUnlocked())throw Error("Sesión cerrada.");pack=p;$("esCoverageResult").replaceChildren();results=[];page=0;render();$("esEdition").textContent=p?p.counts.H.toLocaleString("es-PE")+" entradas de hebreo/arameo y "+p.counts.G.toLocaleString("es-PE")+" de griego. "+(p.status==="partial-review"?"Colección parcial: transcripción de los originales pendiente de revisión, especialmente las formas hebreas.":"Colección revisada según el paquete importado."):"La edición española aún no está disponible en este navegador.";sync()}
 async function load(){const bytes=await read();present(bytes?parse(await unseal(new Uint8Array(bytes))):null);status(bytes?"Diccionario privado disponible.":"Importa tus archivos PDF, HTML o JSON, o recupera la copia privada.");if(pack)followLink()}
 function clear(){epoch++;if($("esRemoteStatus"))$("esRemoteStatus").textContent="";$("esCoverageResult").replaceChildren();$("esImportResult").replaceChildren();V.lock();pack=null;results=[];page=0;render();$("esEdition").textContent="";$("esTerm").value="";$("esFile").value="";$("esToken").value="";sync();status("Biblioteca bloqueada.")}
 async function run(fn,remoteOp=false){if(busy)return;busy=true;remoteBusy=remoteOp;try{sync();if(remoteOp){$("esSetup").open=true;status("Comprobando acceso privado…")}await fn()}catch(e){status("No completado: "+e.message)}finally{busy=false;remoteBusy=false;$("esPass").value="";if(remoteOp)$("esToken").value="";sync()}}
 function link(label,href){const a=el("a",label);a.href=href;return a}
 function study(card,code,vs){
  const detail=el("details"),body=el("div");detail.className="lex-study";detail.append(el("summary","Ampliar estudio de la palabra"),body);card.append(detail);
  let started=false;detail.ontoggle=async()=>{if(!detail.open||started)return;started=true;const mark=epoch,active=()=>mark===epoch&&V.isUnlocked()&&card.isConnected;
   const rel=T.related(code,vs);
   if(rel.length){body.append(el("h4","Origen etimológico y palabras relacionadas"));const links=el("div");links.className="lex-related";for(const k of rel){const b=el("button",k);b.type="button";b.onclick=()=>{if(!V.isUnlocked()||!pack)return;$("esTerm").value=k;$("esLanguage").value=k[0];results=M.search(pack,k,k[0]);page=0;render();status(results.length?"Entrada relacionada.":"Esta entrada aún no está en tu diccionario.");$("esResults").scrollIntoView({block:"start"})};links.append(b)}body.append(links)}
   const gr=el("div");gr.append(el("h4","Lema y clasificación gramatical"),el("p","Consultando STEP Bible…"));body.append(gr);
   let lexical=[];
   try{lexical=await T.step(code);if(!active())return;gr.replaceChildren(el("h4","Lema y clasificación gramatical"));
    if(lexical.length){const seen=new Set();for(const r of lexical){const category=T.grammar(r.morph),key=[r.lemma,r.translit,category||r.morph].join("|");if(seen.has(key))continue;seen.add(key);const dl=el("dl");dl.append(el("dt","Lema"),el("dd",r.lemma),el("dt","Transliteración"),el("dd",r.translit||""));if(!r.translit){dl.lastChild.remove();dl.lastChild.remove()}if(category)dl.append(el("dt","Clasificación gramatical"),el("dd",category));gr.append(dl)}gr.append(el("p","Clasificación léxica · STEP Bible"))}
    else gr.replaceChildren()
   }catch{if(!active())return;gr.replaceChildren(el("h4","Lema y clasificación gramatical"),el("p","No se pudo consultar STEP Bible."))}
   const lexicalRefs=T.stepRefs(lexical);if(lexicalRefs.length){gr.append(el("h4","Referencias del léxico STEP"));const box=el("div");box.className="lex-related";for(const ref of lexicalRefs)box.append(link(ref.label,window.SNBDAReferences.href(ref)));gr.append(box,el("p","Referencias seleccionadas, no exhaustivas."))}
   const d=el("div");d.append(el("h4","Referencias y sentido contextual"),el("p","Consultando tus documentos privados…"));body.append(d);
   try{const found=await T.documents(V,code,active);if(!found||!active())return;d.replaceChildren(el("h4","Referencias y sentido contextual"));if(!found.matches.length){d.replaceChildren();if(found.failed)d.append(el("p","Algunos documentos no pudieron consultarse."))}else{d.append(el("p","Referencias seleccionadas de los documentos maestros."));for(const r of found.matches.slice(0,80)){const item=el("div");item.className="lex-context";item.append(el("h5",r.name));if(r.lemma)item.append(el("p",r.lemma+(r.translit?" · "+r.translit:"")));if(r.gloss)item.append(el("p",r.gloss));if(r.reference)item.append(el("p","Referencias: "+r.reference));if(r.candidate)item.append(el("p",r.shared?"Relación compartida con otras entradas; requiere cotejo.":"Relación léxica candidata según el documento."));const refs=el("div");refs.className="lex-related";for(const ref of r.refs)refs.append(link("Leer "+ref.label,window.SNBDAReferences.href(ref)));if(r.book)refs.append(link("Contexto del libro","../libros/#contexto&libro="+encodeURIComponent(r.book)));item.append(refs);d.append(item)}if(found.matches.length>80)d.append(el("p","Se muestran los primeros 80 resultados."));if(found.failed)d.append(el("p","Algunos documentos no pudieron consultarse."))}
   }catch{if(!active())return;d.replaceChildren(el("h4","Referencias y sentido contextual"),el("p","No se pudieron consultar tus documentos privados."))}
   if(!active())return;if(!gr.childNodes.length)gr.remove();if(!d.childNodes.length)d.remove();if(!body.textContent.trim())body.append(el("p","No hay información complementaria disponible para esta palabra."));detail.dataset.state="ready"; 
  }
 }
 function render(){const out=$("esResults");out.replaceChildren();for(const [code,vs] of results.slice(page*20,page*20+20)){
  const card=el("article");card.className="lex-card";card.append(el("h3",code));
  for(const v of vs){if(vs.length>1)card.append(el("p","Lectura pendiente de cotejo"));if(v.lemma){const h=el("p","Lema: "+v.lemma);h.dir="auto";h.className="lex-meta";card.append(h)}const t=el("p",v.text);t.dir="auto";card.append(t)}
  const a=el("a","Buscar este número en mis documentos");a.href="../libros/#buscar="+encodeURIComponent(code);card.append(a);study(card,code,vs);out.append(card)
 }$("esPages").hidden=results.length<=20;$("esPrev").disabled=page===0;$("esNext").disabled=(page+1)*20>=results.length;$("esPosition").textContent=results.length?(page*20+1)+"–"+Math.min((page+1)*20,results.length)+" de "+results.length:""}
 function b64(bytes){let s="";for(let i=0;i<bytes.length;i+=32768)s+=String.fromCharCode(...bytes.subarray(i,i+32768));return btoa(s)}
 function un64(s){if(typeof s!=="string"||s.length>MAX*2)throw Error("Copia remota inválida.");const raw=atob(s.replace(/\s/g,"")),bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);return bytes}
 const repo="neuronova-apps/scriptura-nexus-biblioteca-privada",path="/contents/strong-es/coleccion.bin",api="https://api.github.com/repos/"+repo;
 function remote(token){
  if(!/^github_pat_[A-Za-z0-9_]+$/.test(token))throw Error("Usa una credencial limitada a tu repositorio privado.");
  async function call(p,method="GET",body,missing=false){let r;const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),90000);try{r=await fetch(api+p,{method,headers:{Authorization:"Bearer "+token,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28",...(body?{"Content-Type":"application/json"}:{})},body:body?JSON.stringify(body):undefined,cache:"no-store",credentials:"omit",redirect:"error",referrerPolicy:"no-referrer",signal:controller.signal}); }catch(e){throw Error(controller.signal.aborted?"La conexión tardó demasiado. Intenta nuevamente.":"No se pudo conectar con GitHub. Comprueba tu conexión.")}finally{clearTimeout(timer)}if(r.status===404&&missing)return null;if(r.status===401)throw Error("Credencial inválida o vencida.");if(r.status===403)throw Error("Acceso denegado. Comprueba los permisos de la credencial.");if(r.status===404)throw Error("No se puede acceder al repositorio privado con esta credencial.");if(!r.ok)throw Error("GitHub respondió "+r.status+".");return r.json()}
  async function check(){const r=await call("");if(r.full_name?.toLowerCase()!==repo||r.private!==true||r.visibility!=="private"||r.default_branch!=="main")throw Error("No se guardarán datos fuera del repositorio privado.")}
  async function meta(){return call(path+"?ref=main","GET",undefined,true)}
  async function get(m){if(!m||!/^[a-f0-9]{40}$/.test(m.sha)||m.size>MAX+28)throw Error("No hay una copia española válida.");const b=await call("/git/blobs/"+m.sha);if(b.sha!==m.sha||b.encoding!=="base64")throw Error("Copia remota inválida.");const bytes=un64(b.content);if(bytes.length!==m.size)throw Error("Tamaño de copia incoherente.");return bytes}
  return {check,meta,get,put:(bytes,old)=>call(path,"PUT",{message:"Guardar diccionario español cifrado",content:b64(bytes),branch:"main",...(old?{sha:old.sha}:{})})}
 }
 function protects(old,next){if(old&&Object.keys(old.entries).some(k=>!next.entries[k]))throw Error("La nueva colección eliminaría entradas existentes.");if(old?.status==="reviewed"&&next.status!=="reviewed")throw Error("No se reemplaza una colección revisada por una parcial.")}
 $("esUnlock").onclick=()=>run(async()=>{await V.unlock($("esPass").value,"unlock");await load()});
 $("esLock").onclick=()=>run(async()=>{await S?.end();clear()});
 function importSelected(repair=false){return run(async()=>{
 const files=Array.from($("esFile").files),lang=$("esImportLanguage").value,out=$("esImportResult");out.replaceChildren();
 if(!files.length)throw Error("Selecciona uno o varios PDF, HTML o JSON.");if(files.length>30)throw Error("Selecciona hasta 30 archivos a la vez.");
 if(repair&&!pack)throw Error("Primero recupera tu diccionario.");if(!confirm(repair?"¿Revisar los originales seleccionados y añadir únicamente las entradas que faltan? No se sustituirán las existentes.":"Confirma que estos archivos corresponden a tu edición española de Editorial Caribe y que puedes conservarlos para consulta privada."))return;
 const mark=epoch;let next=pack,ok=0,failed=0,added=0,duplicates=0,variants=0,skipped=0,alerts=0;
 for(let i=0;i<files.length;i++){const file=files[i];if(mark!==epoch||!V.isUnlocked())throw Error("Sesión cerrada.");status("Procesando archivo "+(i+1)+" de "+files.length+"…");
  try{const r=await I.readFile(file,lang,(n,total)=>status("Archivo "+(i+1)+" de "+files.length+": página "+n+" de "+total),repair);if(mark!==epoch)throw Error("Sesión cerrada.");
   if(!repair&&r.pack.sources.length===1&&r.pack.sources[0].sha256&&next?.sources.some(x=>x.sha256===r.pack.sources[0].sha256)){duplicates+=Object.keys(r.pack.entries).length;ok++;out.append(el("p",file.name+": ya incorporado."));continue}
   const m=repair?I.fillMissing(next,r.pack):I.merge(next,r.pack);next=m.pack;ok++;added+=m.added;duplicates+=m.duplicates;variants+=m.variants;skipped+=m.skipped;alerts+=r.warnings.length;
   const p=el("p",file.name+": "+m.added+" entradas nuevas"+(r.warnings.length?" · "+r.warnings.length+" advertencias de lectura":"")+".");out.append(p);
  }catch(e){if(mark!==epoch)throw Error("Sesión cerrada.");failed++;out.append(el("p",file.name+": "+e.message))}
 }
 if(!ok||!next)throw Error("No se importaron archivos. Se conservó la colección anterior.");
 if(repair&&!added){status("No se encontraron entradas nuevas en los originales seleccionados. Se conservó el diccionario actual.");return}protects(pack,next);const bytes=new TextEncoder().encode(JSON.stringify(next));if(bytes.byteLength>MAX)throw Error("Colección demasiado grande; no se modificaron los datos.");
 const cipher=await seal(bytes);if(mark!==epoch||!V.isUnlocked())throw Error("Sesión cerrada.");await save(cipher);present(next);$("esFile").value="";
 status(ok+" archivos procesados · "+added+" entradas nuevas · "+duplicates+" duplicados · "+variants+" lecturas por cotejar"+(skipped?" · "+skipped+" variantes no incorporadas":"")+(alerts?" · "+alerts+" alertas de extracción":"")+(failed?" · "+failed+" archivos no importados":"")+". Colección guardada.");
 });}
 $("esImport").onclick=()=>importSelected(false);$("esRepair").onclick=()=>importSelected(true);
 $("esPublish").onclick=()=>run(async()=>{if(!pack)throw Error("Importa la colección primero.");if(!confirm("¿Guardar una copia cifrada de tu diccionario en el repositorio privado autorizado?")){status("Guardado cancelado.");return}const c=remote($("esToken").value.trim());await c.check();status("Comprobando la copia privada existente…");const old=await c.meta();if(old){const existing=parse(await unseal(await c.get(old)));protects(existing,pack)}const bytes=await read();if(!bytes)throw Error("No hay colección local.");await c.check();if(!V.isUnlocked())throw Error("Sesión cerrada.");status("Guardando la copia cifrada…");await c.put(new Uint8Array(bytes),old);const confirmed=await c.meta();if(!confirmed||confirmed.size!==bytes.byteLength)throw Error("No se pudo confirmar la copia.");status("Copia española cifrada guardada. Revoca el permiso de escritura cuando termines.")},true);
 $("esRetrieve").onclick=()=>run(async()=>{const c=remote($("esToken").value.trim());await c.check();const m=await c.meta();if(!m)throw Error("No se encontró la copia del diccionario en el repositorio privado.");status("Descargando la copia privada…");const bytes=await c.get(m);status("Comprobando y abriendo el diccionario…");const p=parse(await unseal(bytes));protects(pack,p);if(!V.isUnlocked())throw Error("Sesión cerrada.");await save(bytes);present(p);if($("esTerm").value.trim())lookup();$("esSetup").open=true;status("Diccionario español recuperado. Ya puedes consultarlo.")},true);
 $("esCoverage").onclick=()=>run(async()=>{
 const mark=epoch,out=$("esCoverageResult"),snapshot=pack;out.replaceChildren();if(!snapshot)return;
 status("Comprobando el diccionario completo…");
 for(const [p,label] of [["H","Hebreo y arameo"],["G","Griego"]]){
  const lexical=await T.stepInventory(p);if(mark!==epoch||!V.isUnlocked()||pack!==snapshot)return;
  const c=T.coverage(snapshot,p,lexical),section=el("div");section.append(el("h3",label),el("p",c.present.toLocaleString("es-PE")+" de "+c.expected.toLocaleString("es-PE")+" números esperados en la edición española."));
  for(const [name,keys] of [["Faltan en la edición española importada",c.missing],["Entradas con lema o definición incompletos",c.incomplete],["Lecturas alternativas por cotejar",c.variants],["Fuera del inventario de importación",c.extra],["Sin entrada complementaria en STEP",c.noLexical],["Sin categoría gramatical interpretable",c.noGrammar]]){
   if(!keys.length)continue;const d=el("details");d.append(el("summary",name+" ("+keys.length.toLocaleString("es-PE")+")"),el("p",keys.join(", ")));section.append(d)
  }
  if(c.missing.length)section.append(el("p","Faltan "+c.missing.length+" números. Puedes seleccionar los originales y pulsar Recuperar entradas faltantes."));if(!c.missing.length&&!c.incomplete.length&&!c.extra.length)section.append(el("p","Cobertura numérica completa según el inventario de importación."));out.append(section)
 }
 status("Revisión de cobertura realizada en tu navegador. No se modificaron las entradas.")
 });
 function lookup(){if(!pack||!V.isUnlocked())return;results=M.search(pack,$("esTerm").value,$("esLanguage").value);page=0;render();status(results.length?results.length+" resultados.":"No se encontró en esta colección. Puede faltar en el lote parcial.")}
 function followLink(){const q=new URLSearchParams(location.hash.slice(1)).get("buscar");if(!q||!pack||!V.isUnlocked())return;$("esTerm").value=q.slice(0,150);$("esLanguage").value="all";lookup()}
 window.addEventListener("hashchange",followLink);$("esLookup").addEventListener("submit",e=>{e.preventDefault();lookup()});
 $("esPrev").onclick=()=>{if(page>0){page--;render()}};$("esNext").onclick=()=>{if((page+1)*20<results.length){page++;render()}};
 for(const id of ["esTerm","esLanguage"])$(id).addEventListener("input",()=>{results=[];page=0;render();status("Pulsa Consultar.")});
 async function init(){try{const m=await S?.resume(V,"documentos-locales-v1");if(m){S.watch(clear);await load()}else status("Inicia sesión con la frase de tu biblioteca documental.")}catch(e){status(e.message)}finally{sync()}}
 sync();init();
})();
