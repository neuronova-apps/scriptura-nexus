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
 function sync(){const u=V.isUnlocked();$("esAccess").hidden=u;$("esActions").hidden=!u;$("esLookup").hidden=!u||!pack;$("esRecoveryShortcut").hidden=!u||!!pack;$("esOpenRecovery").disabled=busy;$("esSetup").hidden=!u;for(const id of ["esUnlock","esFile","esImportLanguage","esImport","esPublish","esRetrieve","esSearch","esTerm","esLanguage","esToken"])$(id).disabled=busy; $("esPublish").disabled=busy||!pack;$("esLock").disabled=busy;$("esCoverage").disabled=busy||!pack;$("esRepair").disabled=busy||!pack;$("esHebrewReview").disabled=busy||!pack;$("esSelectiveReview").disabled=!u;}
 function present(p){if(!V.isUnlocked())throw Error("Sesión cerrada.");pack=p;$("esCoverageResult").replaceChildren();$("esHebrewResult").replaceChildren();$("esSelectiveResult").replaceChildren();clearEvidence();results=[];page=0;render();const h=M.editionCoverage(p,"H"),g=M.editionCoverage(p,"G");$("esEdition").textContent=p?h.present.toLocaleString("es-PE")+" de 8.672 entradas de hebreo/arameo y "+g.present.toLocaleString("es-PE")+" de 5.522 de griego. "+(h.complete&&g.complete?"Cobertura numérica completa de la edición disponible.":"Faltan "+(h.missing.length+g.missing.length).toLocaleString("es-PE")+" entradas de los originales verificados."):"La edición española aún no está disponible en este navegador.";sync()}
 async function load(){const bytes=await read();present(bytes?parse(await unseal(new Uint8Array(bytes))):null);status(bytes?"Diccionario privado disponible.":"Importa tus archivos PDF, HTML o JSON, o recupera la copia privada.");followLink()}
 function clear(){epoch++;$("esSelectiveStatus").textContent="";if($("esRemoteStatus"))$("esRemoteStatus").textContent="";$("esCoverageResult").replaceChildren();$("esHebrewResult").replaceChildren();$("esSelectiveResult").replaceChildren();clearEvidence();$("esImportResult").replaceChildren();V.lock();pack=null;results=[];page=0;render();$("esEdition").textContent="";$("esTerm").value="";$("esFile").value="";$("esToken").value="";sync();status("Biblioteca bloqueada.")}
 async function run(fn,remoteOp=false){if(busy)return;busy=true;remoteBusy=remoteOp;try{sync();if(remoteOp){$("esSetup").open=true;status("Comprobando acceso privado…")}await fn()}catch(e){status("No completado: "+e.message)}finally{busy=false;remoteBusy=false;$("esPass").value="";if(remoteOp)$("esToken").value="";sync()}}
 function link(label,href){const a=el("a",label);a.href=href;return a}
 function concordance(card,code,body,active){
  const C=window.SNStrongConcordance;if(!C)return;
  const section=el("div");section.className="lex-context";section.append(el("h4","Apariciones en los textos originales"));
  const button=el("button","Consultar apariciones"),remoteBtn=el("button","Consultar fuente remota STEP (opcional)"),cancel=el("button","Cancelar"),message=el("p"),out=el("div");button.type=remoteBtn.type=cancel.type="button";remoteBtn.hidden=true;cancel.hidden=true;message.setAttribute("role","status");
  section.append(el("p","Consulta primero tu biblioteca cifrada local (sin conexión). La fuente remota de STEP solo se usa si la solicitas explícitamente."),button,remoteBtn,cancel,message,out);
  body.append(section);let stopped=false;
  cancel.onclick=()=>{stopped=true;message.textContent="Cancelando consulta…";cancel.disabled=true};
  async function runConcordance(forceRemote=false){if(!active())return;stopped=false;button.disabled=true;remoteBtn.disabled=true;remoteBtn.hidden=true;cancel.hidden=false;cancel.disabled=false;out.replaceChildren();
   try{
    const data=await C.query(code,()=>active()&&!stopped,(part,i,total)=>{if(active())message.textContent=(forceRemote?"Consultando corpus remoto ":"Consultando corpus local ")+(i+1)+" de "+total+"…"},{preferLocal:!forceRemote,allowRemoteFallback:forceRemote});
    if(!active()||stopped)return;
    const morph=window.SNStrongMorphology;let morphData=null;
    if(morph){message.textContent="Interpretando los códigos morfológicos en español…";try{morphData=await morph.inventory()}catch{/* Keep the concordance available, with the raw codes. */}}
    if(!active()||stopped)return;const srcLabel=data.source==="local_encrypted_index"?" · Índice cifrado local sin conexión":" · Fuente STEP remota";message.textContent=data.hits.length.toLocaleString("es-PE")+" registros de palabras en "+data.refs.toLocaleString("es-PE")+" referencias de la fuente. Incluye variantes; no equivale a un recuento de una única edición"+srcLabel+".";
    const rows=el("div"),nav=el("div"),prev=el("button","Anterior"),next=el("button","Siguiente"),pos=el("span");prev.type=next.type="button";nav.className="actions";nav.append(prev,pos,next);let p=0;out.append(rows,nav);
    const names=Object.fromEntries((window.SNBDADocsCatalog?.records||[]).filter(r=>r.readerCode).map(r=>[r.readerCode,r.name]));
    const codeMap={Gen:"GEN",Exo:"EXO",Lev:"LEV",Num:"NUM",Deu:"DEU",Jos:"JOS",Jdg:"JDG",Rut:"RUT","1Sa":"1SA","2Sa":"2SA","1Ki":"1KI","2Ki":"2KI","1Ch":"1CH","2Ch":"2CH",Ezr:"EZR",Neh:"NEH",Est:"EST",Job:"JOB",Psa:"PSA",Pro:"PRO",Ecc:"ECC",Sng:"SNG",Isa:"ISA",Jer:"JER",Lam:"LAM",Ezk:"EZK",Dan:"DAN",Hos:"HOS",Jol:"JOL",Amo:"AMO",Oba:"OBA",Jon:"JON",Mic:"MIC",Nam:"NAM",Hab:"HAB",Zep:"ZEP",Hag:"HAG",Zec:"ZEC",Mal:"MAL",Mat:"MAT",Mrk:"MRK",Luk:"LUK",Jhn:"JHN",Act:"ACT",Rom:"ROM","1Co":"1CO","2Co":"2CO",Gal:"GAL",Eph:"EPH",Php:"PHP",Col:"COL","1Th":"1TH","2Th":"2TH","1Ti":"1TI","2Ti":"2TI",Tit:"TIT",Phm:"PHM",Heb:"HEB",Jas:"JAS","1Pe":"1PE","2Pe":"2PE","1Jn":"1JN","2Jn":"2JN","3Jn":"3JN",Jud:"JUD",Rev:"REV"};
    const controls=el("div");controls.className="fields";
    const bookLabel=el("label","Libro"),bookFilter=el("select");const anyBook=el("option","Todos los libros");anyBook.value="";bookFilter.append(anyBook);for(const b of C.files(code[0]).flatMap(x=>x.books)){const o=el("option",names[codeMap[b]]||b);o.value=b;bookFilter.append(o)}bookLabel.append(bookFilter);controls.append(bookLabel);
    let editionFilter=null;if(code[0]==="G"){const label=el("label","Edición griega de referencia");editionFilter=el("select");const all=el("option","Todas las ediciones y variantes");all.value="";editionFilter.append(all);for(const [k,v] of Object.entries(C.editionLabels)){const o=el("option",v);o.value=k;editionFilter.append(o)}label.append(editionFilter);controls.append(label)}
    out.insertBefore(controls,rows);let view=C.filter(data.hits);
    function applyFilters(){view=C.filter(data.hits,{book:bookFilter.value,edition:editionFilter?.value||""});p=0;message.textContent=view.hits.length.toLocaleString("es-PE")+" registros en "+view.refs.toLocaleString("es-PE")+" referencias de STEP"+(editionFilter?.value?" asociados a "+C.editionLabels[editionFilter.value]:"")+". No es un recuento certificado de una traducción bíblica.";paint()}
    bookFilter.onchange=applyFilters;if(editionFilter)editionFilter.onchange=applyFilters;
    function paint(){rows.replaceChildren();for(const r of view.hits.slice(p*50,p*50+50)){const item=el("div");item.className="lex-context";const reference=(names[codeMap[r.book]]||r.book)+" "+r.chapter+":"+r.verse;item.append(el("h5",reference));const form=el("p",r.form);form.dir="auto";item.append(form);if(r.translit)item.append(el("p",r.translit));if(r.morphology){
      const details=el("details");details.className="lex-morphology";details.append(el("summary","Análisis morfológico"));
      const interpreted=morphData?morph.analyze(r.morphology,code[0],morphData,r.segments,r.form):null;
      if(interpreted){for(const [i,group] of interpreted.groups.entries()){if(interpreted.groups.length>1){const h=el("h5",interpreted.aligned?"Segmento "+(i+1)+": "+interpreted.segments[i]:"Grupo morfológico "+(i+1)+(group.strong?" · "+group.strong:""));h.dir="auto";details.append(h)}
       if(group.fields){const dl=el("dl");for(const [key,value] of group.fields)dl.append(el("dt",key),el("dd",value));details.append(dl)}else details.append(el("p","Código sin interpretación verificada: "+group.code));
      }}else details.append(el("p","No se pudo cargar el inventario en español. Se conserva el código de la fuente."));
      const original=el("details");original.append(el("summary","Código original de STEP"),el("p",r.morphology));details.append(original);item.append(details)
     }if(r.segments.length>1){const seg=el("p","Segmentos anotados: "+r.segments.join(" · "));seg.dir="auto";item.append(seg)}if(r.editions){const tags=C.editionTags(r.editions);if(tags.length)item.append(el("p","Ediciones de referencia: "+tags.map(t=>C.editionLabels[t.edition]).join(" · ")));if(tags.some(t=>t.movement))item.append(el("p","La fuente registra diferencias de orden o ubicación en alguna edición."));if(!tags.length)item.append(el("p","Variante sin asociación a una de las ocho ediciones seleccionables."));}else item.append(el("p","Testimonio textual: "+r.witness));if(r.reference!==r.book+"."+r.chapter+"."+r.verse)item.append(el("p","Referencia alternativa registrada en STEP: "+r.reference));item.append(link("Comprobar referencia en mis Biblias","../#"+new URLSearchParams({step:r.reference}).toString()));rows.append(item)}prev.disabled=p===0;next.disabled=(p+1)*50>=view.hits.length;pos.textContent=view.hits.length?(p*50+1)+"–"+Math.min((p+1)*50,view.hits.length):"Sin coincidencias";nav.hidden=view.hits.length<=50;if(!view.hits.length)rows.append(el("p","No se encontraron registros con esta selección. No implica ausencia de formas relacionadas."))}
    prev.onclick=()=>{if(p>0){p--;paint()}};next.onclick=()=>{if((p+1)*50<view.hits.length){p++;paint()}};applyFilters();
    const notes=el("details");notes.append(el("summary","Alcance de la consulta"),el("p","Fuente: STEP Bible, "+(code[0]==="H"?"TAHOT":"TAGNT")+" (CC BY 4.0). Coordenadas de la fuente; no se han equiparado automáticamente con cada traducción española. El filtro griego utiliza las etiquetas de las ocho ediciones explícitas, incluidas las marcas de desplazamiento; no reconstruye el orden ni la ortografía de cada edición. Las variantes sin asociación a una edición seleccionable se incluyen solo en la consulta general. Los campos morfológicos se traducen desde TEHMC y TEGMC (STEP Bible, CC BY 4.0). En hebreo y arameo se separan los segmentos que la fuente identifica; la acción, voz, tiempo y modo orientativos dependen del contexto. Los códigos no identificados se conservan sin inferencias. Los grupos léxicos griegos unidos se explican por separado cuando STEP los distingue; esto no constituye una segmentación de morfemas. Las lecturas Ketiv alternativas sin palabra primaria no se cuentan como apariciones primarias."));
    for(const r of data.reports)notes.append(el("p",r.title+": "+r.rows.toLocaleString("es-PE")+" registros examinados; "+r.untagged.toLocaleString("es-PE")+" sin número clásico admitido; "+r.invalid+" registros con formato insuficiente; "+(r.omitted||0)+" posiciones sin palabra primaria (alternativas Ketiv)."));
    out.append(notes);
   }catch(e){if(active()){if(stopped){message.textContent="Consulta cancelada."}else{message.textContent="No se completó la consulta: "+e.message+". No se presentan recuentos parciales como definitivos.";if(!forceRemote)remoteBtn.hidden=false}}}
   finally{button.disabled=false;remoteBtn.disabled=false;cancel.hidden=true}
  }
  button.onclick=()=>runConcordance(false);
  remoteBtn.onclick=()=>runConcordance(true);
 }
 function study(card,code,vs){
  const detail=el("details"),body=el("div");detail.className="lex-study";detail.append(el("summary","Ampliar estudio de la palabra"),body);card.append(detail);
  let started=false;detail.ontoggle=async()=>{if(!detail.open||started)return;started=true;const mark=epoch,active=()=>mark===epoch&&V.isUnlocked()&&card.isConnected;
   const rel=T.related(code,vs);
   if(rel.length){body.append(el("h4","Origen etimológico y palabras relacionadas"));const links=el("div");links.className="lex-related";for(const k of rel){if(Object.hasOwn(pack.entries,k))links.append(relatedLink(k));else links.append(el("span",k+" (no disponible en esta colección)"))}body.append(links)}
   const gr=el("div");gr.append(el("h4","Lema y clasificación gramatical"),el("p","Consultando STEP Bible…"));body.append(gr);
   let lexical=[];
   try{lexical=await T.step(code);if(!active())return;gr.replaceChildren(el("h4","Lema y clasificación gramatical"));
    if(lexical.length){const seen=new Set();for(const r of lexical){const category=T.lexicalGrammar(r),key=[r.lemma,r.translit,category||r.morph].join("|");if(seen.has(key))continue;seen.add(key);const dl=el("dl");dl.append(el("dt","Lema"),el("dd",r.lemma),el("dt","Transliteración"),el("dd",r.translit||""));if(!r.translit){dl.lastChild.remove();dl.lastChild.remove()}if(category)dl.append(el("dt","Clasificación gramatical"),el("dd",category));gr.append(dl)}gr.append(el("p","Clasificación léxica · STEP Bible"))}
    else gr.replaceChildren()
   }catch{if(!active())return;gr.replaceChildren(el("h4","Lema y clasificación gramatical"),el("p","No se pudo consultar STEP Bible."))}
   const lexicalRefs=T.stepRefs(lexical);if(lexicalRefs.length){gr.append(el("h4","Referencias del léxico STEP"));const box=el("div");box.className="lex-related";for(const ref of lexicalRefs)box.append(link(ref.label,window.SNBDAReferences.href(ref)));gr.append(box,el("p","Referencias seleccionadas, no exhaustivas."))}
   const d=el("div");d.append(el("h4","Referencias y sentido contextual"),el("p","Consultando tus documentos privados…"));body.append(d);
   try{const found=await T.documents(V,code,active);if(!found||!active())return;d.replaceChildren(el("h4","Referencias y sentido contextual"));if(!found.matches.length){d.replaceChildren();if(found.failed)d.append(el("p","Algunos documentos no pudieron consultarse."))}else{d.append(el("p","Referencias seleccionadas de los documentos maestros."));for(const r of found.matches.slice(0,80)){const item=el("div");item.className="lex-context";item.append(el("h5",r.name));if(r.lemma)item.append(el("p",r.lemma+(r.translit?" · "+r.translit:"")));if(r.gloss)item.append(el("p",r.gloss));if(r.reference)item.append(el("p","Referencias: "+r.reference));if(r.candidate)item.append(el("p",r.shared?"Relación compartida con otras entradas; requiere cotejo.":"Relación léxica candidata según el documento."));const refs=el("div");refs.className="lex-related";for(const ref of r.refs)refs.append(link("Leer "+ref.label,window.SNBDAReferences.href(ref)));if(r.book)refs.append(link("Contexto del libro","../libros/#contexto&libro="+encodeURIComponent(r.book)));item.append(refs);d.append(item)}if(found.matches.length>80)d.append(el("p","Se muestran los primeros 80 resultados."));if(found.failed)d.append(el("p","Algunos documentos no pudieron consultarse."))}
   }catch{if(!active())return;d.replaceChildren(el("h4","Referencias y sentido contextual"),el("p","No se pudieron consultar tus documentos privados."))}
   if(!active())return;concordance(card,code,body,active);if(!gr.childNodes.length)gr.remove();if(!d.childNodes.length)d.remove();if(!body.textContent.trim())body.append(el("p","No hay información complementaria disponible para esta palabra."));detail.dataset.state="ready"; 
  }
 }
 function relatedLink(code){
  const a=link(code,"#buscar="+encodeURIComponent(code));a.className="lex-number-link";
  a.onclick=e=>{if(location.hash==="#buscar="+encodeURIComponent(code)){e.preventDefault();followLink();$("esResults").scrollIntoView({block:"start"})}};return a
 }
 function showDefinition(card,code,v){
  const d=T.definition(code,v.text);
  if(d.kind==="plain"){const p=el("p");p.dir="auto";p.className="lex-meaning";p.append(el("strong","Significado: "),document.createTextNode(v.text));card.append(p);return}
  const block=el("div");block.className="lex-definition";
  function field(label,value){if(!value)return;const p=el("p"),b=el("strong",label+": ");p.append(b,document.createTextNode(value));block.append(p)}
  if(d.kind==="structured"){
   field("Transliteración de Strong",d.transliteration);field("Significado",d.meaning);
   if(d.origin){const p=el("p");p.append(el("strong","Origen según Strong: "));for(const t of d.origin.tokens){if(t.code&&t.code!==code&&Object.hasOwn(pack.entries,t.code))p.append(relatedLink(t.code));else p.append(document.createTextNode(t.text))}block.append(p)}
   field("Términos de traducción registrados por Strong",d.translations)
  }else{field("Significado",d.expanded)}
  const original=el("details"),text=el("p",v.text);text.dir="auto";original.className="lex-original";original.append(el("summary","Consultar fuente original (opcional)"),text);block.append(original);card.append(block)
 }
 function render(){const out=$("esResults");out.replaceChildren();for(const [code,vs] of results.slice(page*20,page*20+20)){
  const card=el("article");card.className="lex-card";card.append(el("h3",code));
  const groups=T.presentationGroups(vs);if(groups.length>1)card.append(el("p","Lecturas disponibles en la edición importada (distintas)"));
  const checks=[];
  for(const group of groups){const v=group.reading;
   const state=R.readingState(code,v),reviewed=state==="documented",action=reviewed?v.lemmaReview.action:null,automatic=v.lemmaCorrection?.kind==="step-reversed-consonants";
   const h=el("p",v.lemma?(action==="normalize"||(!reviewed&&automatic)?"Lema según STEP Bible: ":"Lema: ")+v.lemma:"");h.dir="auto";h.className="lex-meta";if(!v.lemma)h.hidden=true;card.append(h);
   const variantNote=el("p");variantNote.className="lex-lemma-variant";variantNote.dir="auto";variantNote.hidden=true;card.append(variantNote);
   const needsCheck=!reviewed&&!automatic&&(state==="unverified"||T.needsLemmaRecovery(code,v));
   if(needsCheck){const note=el("p");note.hidden=true;card.append(note);checks.push({v,state,h,variantNote,note})}
   showDefinition(card,code,v);
  }
  const a=el("a","Buscar este número en mis documentos");a.href="../libros/#buscar="+encodeURIComponent(code);card.append(a);study(card,code,vs);out.append(card);
  if(checks.length){const mark=epoch,snapshot=pack,active=()=>mark===epoch&&pack===snapshot&&V.isUnlocked()&&card.isConnected;
   Promise.all([T.step(code).then(r=>({ok:true,rows:r}),()=>({ok:false,rows:[]})),T.classic(code).then(r=>({ok:true,row:r}),()=>({ok:false,row:null}))]).then(([stepRes,classicRes])=>{
    if(!active())return;
    if(!stepRes.ok&&!classicRes.ok){const first=checks.find(c=>c.state==="unverified")||checks[0];first.note.textContent="No se pudo comprobar la escritura de esta palabra.";first.note.hidden=false;return}
    for(const {v,state,h,variantNote,note} of checks){
     const res=T.resolveLemma(code,v,stepRes.rows,classicRes.row);
     if(res.kind==="recovered"&&res.backed){
      h.textContent="Lema ("+res.source+"): "+res.displayLemma;h.hidden=false;
      const bits=[];for(const vr of res.variants||[])bits.push("Variante en "+vr.source+": "+vr.lemma);if(res.extractedNote)bits.push("Lectura en la edición: "+res.extractedNote);
      if(bits.length){variantNote.textContent=bits.join(" · ");variantNote.hidden=false}
     }else if(res.kind==="matched-classic"){
      const bits=[];for(const vr of res.variants||[])bits.push("Variante en "+vr.source+": "+vr.lemma);
      if(bits.length){variantNote.textContent=bits.join(" · ");variantNote.hidden=false}
     }
     if(!res.clearPendingWarning&&state==="unverified"&&(!stepRes.ok||R.readingState(code,v,{[code]:stepRes.rows})==="pending")){note.textContent="La escritura de esta palabra requiere confirmación.";note.hidden=false}
    }
   })
  }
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
 function protects(old,next){if(old&&Object.entries(old.entries).some(([k,vs])=>vs.some(v=>window.SNStrongHebrewReview.accepted(v)&&!next.entries[k]?.some(n=>n.lemma===v.lemma&&n.text===v.text&&JSON.stringify(n.lemmaReview)===JSON.stringify(v.lemmaReview)))))throw Error("La copia perdería decisiones de cotejo conservadas.");if(old&&Object.keys(old.entries).some(k=>!next.entries[k]))throw Error("La nueva colección eliminaría entradas existentes.");if(old&&Object.entries(old.entries).some(([k,vs])=>vs.some(v=>v.lemmaCorrection?.kind==="step-reversed-consonants"&&!next.entries[k].some(n=>n.lemma===v.lemma&&n.lemmaOriginal===v.lemmaOriginal&&n.text===v.text&&n.lemmaCorrection?.kind===v.lemmaCorrection.kind))))throw Error("La copia perdería correcciones hebreas conservadas. Guarda primero la colección más completa.");if(old?.status==="reviewed"&&next.status!=="reviewed")throw Error("No se reemplaza una colección revisada por una parcial.")}
 $("esUnlock").onclick=()=>run(async()=>{if(!(await V.inspect()).configured){status("Este navegador aún no tiene la biblioteca documental. Pulsa Recuperar biblioteca privada antes de acceder a Strong.");return}const m=await S.startIndependent(V,"documentos-locales-v1",$("esPass").value,"",true,"unlock");if(m.mode!=="manual")S.watch(clear);await load();if(m.mode==="manual")status("No se pudo recordar el acceso en este navegador.")});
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
 $("esOpenRecovery").onclick=()=>{if(busy||!V.isUnlocked()||pack)return;$("esSetup").open=true;$("esToken").scrollIntoView({block:"center"});$("esToken").focus({preventScroll:true})};
 $("esRetrieve").onclick=()=>run(async()=>{const c=remote($("esToken").value.trim());await c.check();const m=await c.meta();if(!m)throw Error("No se encontró la copia del diccionario en el repositorio privado.");status("Descargando la copia privada…");const bytes=await c.get(m);status("Comprobando y abriendo el diccionario…");const p=parse(await unseal(bytes));protects(pack,p);if(!V.isUnlocked())throw Error("Sesión cerrada.");await save(bytes);present(p);if($("esTerm").value.trim())lookup();else followLink();$("esSetup").open=true;status("Diccionario español recuperado. Ya puedes consultarlo.")},true);
 $("esHebrewReview").onclick=()=>run(async()=>{
  const mark=epoch,snapshot=pack,out=$("esHebrewResult");out.replaceChildren();if(!snapshot)return;
  status("Cotejando los lemas hebreos con STEP Bible…");const lexical=await T.stepInventory("H");if(mark!==epoch||!V.isUnlocked()||pack!==snapshot)return;
  const audit=T.reviewHebrew(snapshot,lexical),codes=[...new Set(audit.changes.map(c=>c.code))];
  function show(report,applied){out.replaceChildren(el("p",report.checked.toLocaleString("es-PE")+" números hebreos/arameos examinados."),el("p",report.matched.length.toLocaleString("es-PE")+" coinciden en consonantes con STEP."),el("p",report.already.length+" números con normalización conservada."),el("p",report.pending.length+" números con diferencias que requieren revisión documental."));
   if(report.pending.length){const d=el("details");d.append(el("summary","Diferencias no corregidas"),el("p",report.pending.join(", ")));out.append(d)}
   if(applied?.length){const d=el("details");d.append(el("summary","Lecturas normalizadas en esta operación ("+applied.length+")"));for(const c of applied){const row=el("p",c.code+": "+c.original+" → "+c.lemma);row.dir="auto";d.append(row)}out.append(d)}
  }
  show(audit);
  if(!audit.changes.length){status("Cotejo consonántico completado. No se requieren nuevas correcciones automáticas.");return}
  const d=el("details");d.open=true;d.append(el("summary",codes.length+" números con inversión inequívoca de consonantes"));for(const c of audit.changes.slice(0,20)){const row=el("p",c.code+": "+c.original+" → "+c.lemma);row.dir="auto";d.append(row)}out.append(d);
  if(!confirm("Se detectaron "+audit.changes.length+" lecturas con consonantes invertidas y una única coincidencia en STEP. ¿Normalizar los lemas y conservar intactas las definiciones y lecturas originales?")){status("Revisión realizada sin modificar la biblioteca.");return}
  const result=T.applyHebrew(snapshot,lexical),next=result.pack;protects(snapshot,next);
  for(const [k,vs] of Object.entries(snapshot.entries)){if(vs.length!==next.entries[k].length||vs.some((v,i)=>v.text!==next.entries[k][i].text))throw Error("La revisión alteraría una definición. Se conservó la colección.")}
  const bytes=new TextEncoder().encode(JSON.stringify(next));if(bytes.byteLength>MAX)throw Error("Colección demasiado grande; no se modificaron los datos.");const cipher=await seal(bytes);if(mark!==epoch||!V.isUnlocked()||pack!==snapshot)throw Error("Sesión cerrada.");await save(cipher);present(next);if($("esTerm").value.trim())lookup();show(T.reviewHebrew(next,lexical),result.audit.changes);status("Normalización guardada: "+codes.length+" números corregidos. Se conservaron todas las definiciones y lecturas originales. El cotejo textual sigue pendiente.");
 });
 const R=window.SNStrongHebrewReview;
 async function saveSelective(snapshot,lexical,decisions,classic=null){const mark=epoch;if(!V.isUnlocked()||pack!==snapshot)throw Error("La colección cambió. Abre nuevamente la revisión.");const next=R.apply(snapshot,lexical,decisions,R.scope,classic);protects(snapshot,next);
  for(const [k,vs] of Object.entries(snapshot.entries)){if(vs.length!==next.entries[k]?.length||vs.some((v,i)=>v.text!==next.entries[k][i].text))throw Error("La revisión alteraría una definición.");}
  const bytes=new TextEncoder().encode(JSON.stringify(next));if(bytes.byteLength>MAX)throw Error("Colección demasiado grande; no se modificaron los datos.");const cipher=await seal(bytes);if(mark!==epoch||!V.isUnlocked()||pack!==snapshot)throw Error("Sesión cerrada.");await save(cipher);present(next);if($("esTerm").value.trim())lookup();return next;
 }
 let evidenceTicket=0;
 function clearEvidence(){evidenceTicket++;$("esEvidenceResult").replaceChildren();$("esEvidenceCode").value=""}
 $("esEvidenceCode").addEventListener("input",()=>{evidenceTicket++;$("esEvidenceResult").replaceChildren()});
 $("esEvidenceSearch").onclick=async()=>{
  const out=$("esEvidenceResult"),ticket=++evidenceTicket,mark=epoch,snapshot=pack,active=()=>ticket===evidenceTicket&&mark===epoch&&V.isUnlocked()&&pack===snapshot;
  out.replaceChildren();if(!V.isUnlocked()||!snapshot)return;
  const m=/^([HG])\s*0*([1-9]\d*)$/i.exec($("esEvidenceCode").value.trim()),code=m?m[1].toUpperCase()+m[2]:"",vs=snapshot.entries[code];
  if(!vs){out.append(el("p","Introduce un número Strong disponible, por ejemplo H5622 o G3056."));return}
  out.append(el("h3",code));const notes=[];
  for(const v of vs){
   const card=el("div");card.className="lex-context";const lemma=el("p",v.lemma||"Lema no disponible");lemma.dir="auto";card.append(el("h4","Lectura almacenada"),lemma);
   const state=R.readingState(code,v),label=el("p");notes.push({v,label});card.append(label);
   if(v.lemmaOriginal){const raw=el("p",v.lemmaOriginal);raw.dir="auto";card.append(el("h4","Lectura extraída del original"),raw)}
   if(v.source)card.append(el("p","Original: "+v.source+(v.page!=null?" · página "+v.page:"")));
   if(v.lemmaCorrection?.kind==="step-reversed-consonants")card.append(el("p","Se corrigió la inversión de consonantes mediante cotejo con STEP. La vocalización exacta del original requiere cotejo textual."));
   if(state==="documented")card.append(el("p",v.lemmaReview.evidence));
   out.append(card)
  }
  const labels={documented:"Lectura con decisión documentada",matched:"Lectura con coincidencia consonántica",pending:"Lectura pendiente de cotejo",unassessed:"Fuera del inventario selectivo; sin estado de cotejo atribuido",unverified:"Consultando referencia…"};
  for(const {v,label} of notes)label.textContent=labels[R.readingState(code,v)];
  try{const lexical=await T.step(code);if(!active())return;for(const {v,label} of notes)label.textContent=labels[R.readingState(code,v,{[code]:lexical})];if(lexical.length){out.append(el("h4","Formas de referencia · STEP Bible"));for(const v of new Set(lexical.map(r=>r.lemma).filter(Boolean))){const p=el("p",v);p.dir="auto";out.append(p)}}else out.append(el("p","No se dispone de forma STEP en esta consulta."))}catch{if(!active())return;for(const {v,label} of notes)if(R.readingState(code,v)==="unverified")label.textContent="No se pudo comprobar el estado de cotejo.";out.append(el("p","No se pudo consultar STEP Bible."))}
  if(!active()||code[0]!=="H")return;
  const classic=el("div"),button=el("button","Consultar forma de Strong clásico"),feedback=el("p");button.type="button";feedback.setAttribute("role","status");classic.append(button,feedback);out.append(classic);
button.onclick=async()=>{if(!active())return;button.disabled=true;feedback.textContent="Consultando fuente clásica…";try{const inventory=await R.classicalInventory();if(!active())return;const form=inventory[code]?.lemma;if(!form)throw Error("Forma clásica no disponible.");const val=el("p",form);val.dir="auto";classic.replaceChildren(el("h5","Forma de referencia · Strong clásico"),val,link("Fuente: Open Scriptures","https://github.com/openscriptures/strongs"),el("p","La referencia clásica no certifica la grafía impresa en tu edición española."))}catch(e){if(active()){feedback.textContent="No completado: "+e.message;button.disabled=false}}};
 };
 function selectivePanel(snapshot,lexical,preferred=""){const out=$("esSelectiveResult"),a=R.inspect(snapshot,lexical);out.replaceChildren(el("p",a.total+" números del inventario de cotejo · "+a.pending.length+" pendientes · "+a.resolved.length+" resueltos con decisión documentada · "+a.matched.length+" coincidentes · "+a.absent.length+" no disponibles."));const summary=el("p",a.readings+" lecturas pendientes. No se modifican automáticamente los lemas ambiguos.");out.append(summary);
  const tools=el("div");tools.className="actions";const exportBtn=el("button","Exportar informe de cotejo"),importBtn=el("button","Aplicar decisiones del informe");exportBtn.type=importBtn.type="button";importBtn.id="esApplyReview";const file=el("input");file.type="file";file.id="esReviewFile";file.accept=".json,application/json";file.setAttribute("aria-label","Informe de cotejo con decisiones documentadas");const label=el("label","Seleccionar JSON de decisiones (no los diccionarios originales)");label.htmlFor=file.id;label.append(file);const feedback=el("p","Selecciona aquí el JSON de decisiones preparado para el cotejo.");feedback.id="esReviewFeedback";feedback.setAttribute("role","status");feedback.setAttribute("aria-live","polite");tools.append(exportBtn);out.append(tools,label,feedback,importBtn);
  exportBtn.disabled=!a.pending.length;importBtn.disabled=true;file.disabled=!a.pending.length;let selected=null,version=0;
  file.onchange=async()=>{const ticket=++version;selected=null;importBtn.disabled=true;const f=file.files?.[0];if(!f){feedback.textContent="Selecciona un archivo JSON de decisiones.";return}feedback.textContent="Validando "+f.name+"…";try{if(f.size>8*1024*1024)throw Error("El informe supera 8 MB.");const decisions=R.importDecisions(JSON.parse(await f.text()));if(!decisions.length)throw Error("Este informe no contiene decisiones. Selecciona el JSON de decisiones, no el informe original exportado.");if(ticket!==version||!V.isUnlocked()||pack!==snapshot||!file.isConnected)return;selected={file:f,decisions};feedback.textContent=f.name+" · "+decisions.length+" decisiones listas para comprobar y aplicar.";importBtn.disabled=false}catch(e){if(ticket===version&&file.isConnected)feedback.textContent="No completado: "+e.message}};
  exportBtn.onclick=()=>{if(busy||!V.isUnlocked()||pack!==snapshot)return;const blob=new Blob([JSON.stringify(R.exportReview(snapshot,lexical),null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=el("a");a.href=url;a.download="SN_BDA_06_cotejo_hebreo_privado.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
  importBtn.onclick=()=>run(async()=>{importBtn.disabled=true;file.disabled=true;try{if(pack!==snapshot)throw Error("La colección cambió.");if(!selected||selected.file!==file.files?.[0])throw Error("Selecciona el JSON de decisiones en este apartado.");const decisions=selected.decisions;feedback.textContent="Comprobando "+decisions.length+" decisiones con el inventario local…";const classic=decisions.some(d=>d.action==="restore")?await R.classicalInventory():null;R.apply(snapshot,lexical,decisions,R.scope,classic);if(!confirm("¿Aplicar "+decisions.length+" decisiones documentadas sin modificar las definiciones?")){feedback.textContent="Operación cancelada. El informe continúa seleccionado.";return}feedback.textContent="Guardando las decisiones en la biblioteca privada…";const next=await saveSelective(snapshot,lexical,decisions,classic);selectivePanel(next,lexical);const message="Se aplicaron "+decisions.length+" decisiones. Definiciones conservadas.";const target=$("esReviewFeedback");if(target)target.textContent=message;status(message)}catch(e){feedback.textContent="No completado: "+e.message;throw e}finally{if(file.isConnected){file.disabled=false;importBtn.disabled=!selected}}});
  if(!a.pending.length)return;const filter=el("select"),select=el("select"),prev=el("button","Anterior"),nextBtn=el("button","Siguiente"),position=el("span"),detail=el("div");filter.setAttribute("aria-label","Tipo de diferencia");select.setAttribute("aria-label","Número Strong pendiente");prev.type=nextBtn.type="button";const categories=[...new Set(a.pending.flatMap(p=>p.rows.map(r=>r.category)))].sort();for(const c of ["Todas las diferencias",...categories]){const o=el("option",c);o.value=c;filter.append(o)}
  const nav=el("div");nav.className="actions";nav.append(filter,select,prev,position,nextBtn);out.append(nav,detail);
  let shown=[];function list(){shown=a.pending.filter(p=>filter.selectedIndex===0||p.rows.some(r=>r.category===filter.value));select.replaceChildren();for(const p of shown){const o=el("option",p.code);o.value=p.code;select.append(o)}if(shown.some(p=>p.code===preferred))select.value=preferred;paint()}
  function paint(){detail.replaceChildren();const n=select.selectedIndex,p=shown[n];prev.disabled=n<=0;nextBtn.disabled=n<0||n>=shown.length-1;position.textContent=p?(n+1)+" de "+shown.length:"0 resultados";if(!p)return;preferred=p.code;detail.append(el("h3",p.code));for(const row of p.rows){const card=el("div");card.className="lex-context";card.append(el("h4",row.category));const old=el("p","Lema actual: "+row.lemma);old.dir="auto";card.append(old);if(row.original!==row.lemma){const orig=el("p","Lectura extraída: "+row.original);orig.dir="auto";card.append(orig)}const v=snapshot.entries[row.code][row.index];card.append(el("p",v.text));if(row.source)card.append(el("p","Original: "+row.source+(row.page!==null?" · página "+row.page:"")));
   const candidates=el("select");candidates.setAttribute("aria-label","Forma STEP para "+p.code);const empty=el("option","Selecciona la forma cotejada");empty.value="";candidates.append(empty);for(const c of row.candidates){const option=el("option",[c.lemma,c.translit,c.categories.join(" / ")].filter(Boolean).join(" · "));option.value=c.lemma;option.dir="auto";candidates.append(option)}card.append(candidates);
   const note=el("textarea");note.rows=2;note.maxLength=1000;note.placeholder="Evidencia del cotejo: archivo y página, lectura comprobada o motivo documentado";note.setAttribute("aria-label","Evidencia documental "+p.code);card.append(note);const controls=el("div");controls.className="actions";const retain=el("button","Conservar lectura documentada"),normalize=el("button","Normalizar lema cotejado");retain.type=normalize.type="button";normalize.disabled=!row.candidates.length;controls.append(retain,normalize);card.append(controls);detail.append(card);
   const apply=action=>run(async()=>{const d={code:row.code,index:row.index,original:row.lemma,action,lemma:candidates.value,evidence:note.value};R.apply(snapshot,lexical,[d]);const next=await saveSelective(snapshot,lexical,[d]);selectivePanel(next,lexical,p.code);status("Decisión de "+row.code+" guardada. Definición conservada.");});retain.onclick=()=>apply("retain");normalize.onclick=()=>apply("normalize");
  }}
  filter.onchange=()=>{preferred="";list()};select.onchange=paint;prev.onclick=()=>{if(select.selectedIndex>0){select.selectedIndex--;paint()}};nextBtn.onclick=()=>{if(select.selectedIndex+1<shown.length){select.selectedIndex++;paint()}};list();
 }
 $("esSelectiveReview").onclick=()=>{
  const message=$("esSelectiveStatus");
  if(!V.isUnlocked()){message.textContent="Accede primero con tu frase documental.";return}
  if(busy){message.textContent="Hay una operación en curso. No cierres la página si se están guardando datos; vuelve a pulsar cuando termine.";return}
  return run(async()=>{
   const mark=epoch;message.textContent="Abriendo revisión selectiva…";
   try{
    if(!pack){message.textContent="Comprobando el diccionario guardado en este navegador…";await load()}
    if(mark!==epoch||!V.isUnlocked())return;
    if(!pack)throw Error("No hay diccionario español cargado en este navegador. Comprueba primero el navegador original. No vuelvas a importar ni recuperes una copia anterior si tienes decisiones locales sin respaldar.");
    const snapshot=pack;message.textContent="Consultando las formas hebreas de STEP Bible…";let timer;
    const lexical=await Promise.race([T.stepInventory("H"),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error("No se pudo completar la consulta de STEP. Comprueba tu conexión y vuelve a pulsar Abrir revisión selectiva.")),45000)})]).finally(()=>clearTimeout(timer));
    if(mark!==epoch||!V.isUnlocked()||pack!==snapshot)return;
    selectivePanel(snapshot,lexical);message.textContent="Revisión disponible. No se modificaron las entradas.";status("Revisión selectiva disponible. No se modificaron las entradas.");
   }catch(e){if(mark===epoch&&V.isUnlocked())message.textContent="No completado: "+e.message;throw e}
  })
 };
 $("esCoverage").onclick=()=>run(async()=>{
 const mark=epoch,out=$("esCoverageResult"),snapshot=pack;out.replaceChildren();if(!snapshot)return;
 status("Comprobando el diccionario completo…");
 const editions={}, report={schema:"SN-BDA-06-STRONG-VERIFICACION-1",version:"088",scope:"colección privada local; solo recuentos",editions};
 for(const [p,label] of [["H","Hebreo y arameo"],["G","Griego"]]){
  const lexical=await T.stepInventory(p);if(mark!==epoch||!V.isUnlocked()||pack!==snapshot)return;
  const c=T.coverage(snapshot,p,lexical),edition=M.editionCoverage(snapshot,p),section=el("div");section.append(el("h3",label),el("p",c.present.toLocaleString("es-PE")+" de "+c.expected.toLocaleString("es-PE")+" entradas acreditadas en los originales ("+edition.percent.toLocaleString("es-PE",{minimumFractionDigits:2,maximumFractionDigits:2})+" %)."));
  editions[p]={expected:c.expected,present:c.present,missing:c.missing.length,incomplete:c.incomplete.length,variants:c.variants.length,extra:c.extra.length,noLexical:c.noLexical.length,noGrammar:c.noGrammar.length};
  if(p==="H"){const r=R.inspect(snapshot,lexical);report.hebrewReview={total:r.total,pending:r.pending.length,resolved:r.resolved.length,matched:r.matched.length,absent:r.absent.length,readings:r.readings};}
  for(const [name,keys] of [["Faltan en la edición española importada",c.missing],["Entradas con lema o definición incompletos",c.incomplete],["Lecturas alternativas por cotejar",c.variants],["Fuera del inventario de importación",c.extra],["Sin entrada complementaria en STEP",c.noLexical],["Sin categoría gramatical interpretable",c.noGrammar]]){
   if(!keys.length)continue;const d=el("details");d.append(el("summary",name+" ("+keys.length.toLocaleString("es-PE")+")"),el("p",keys.join(", ")));section.append(d)
  }
  if(c.missing.length)section.append(el("p","Faltan "+c.missing.length+" números. Puedes seleccionar los originales y pulsar Recuperar entradas faltantes."));if(edition.complete)section.append(el("p","100 % de cobertura numérica de la edición disponible. El cotejo textual es independiente."));out.append(section)
 }
 const h=M.editionCoverage(snapshot,"H"),g=M.editionCoverage(snapshot,"G");out.append(el("p","Total: "+(h.present+g.present).toLocaleString("es-PE")+" de 14.194 entradas acreditadas. "+(h.complete&&g.complete?"Inventario numérico completo.":"Pendientes de importar: "+(h.missing.length+g.missing.length)+".")+" Las tres ausencias editoriales documentadas y las numeraciones sin entrada léxica no se cuentan como faltantes."));const audit=T.definitionAudit(snapshot),section=el("div");section.append(el("h3","Presentación de definiciones"),el("p",audit.readings.toLocaleString("es-PE")+" lecturas examinadas en "+audit.entries.toLocaleString("es-PE")+" números Strong."),el("p","Separadas en componentes: "+audit.structured+" · Abreviaturas desarrolladas sin separación: "+audit.expanded+" · Presentación original: "+audit.plain+"."),el("p","Referencias explícitas con destino disponible: "+audit.linksAvailable+" · Sin destino disponible: "+audit.linksUnavailable+". No equivale a una revisión semántica exhaustiva."));const presentation=T.presentationAudit(snapshot);section.append(el("p","Definiciones visibles: "+presentation.visible+" · Lecturas equivalentes agrupadas: "+presentation.duplicates+" · Números con lecturas distintas: "+presentation.codesWithDistinctReadings+". Las lecturas originales se conservan."));out.append(section);report.definitions=audit;report.presentation=presentation;const r=report.hebrewReview;out.append(el("h3","Resumen de revisión hebrea"),el("p",r.total+" números · "+r.resolved+" resueltos con decisión documentada · "+r.pending+" pendientes · "+r.matched+" coincidentes · "+r.absent+" no disponibles · "+r.readings+" lecturas pendientes."));const download=el("button","Descargar informe de verificación Strong");download.type="button";download.onclick=()=>{if(!V.isUnlocked()||pack!==snapshot||mark!==epoch||!download.isConnected)return;const blob=new Blob([JSON.stringify(report,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=el("a");a.href=url;a.download="SN_BDA_06_verificacion_strong.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};out.append(download,el("p","El informe solo contiene recuentos; no incluye definiciones, lemas, textos bíblicos ni credenciales."));status("Revisión de cobertura realizada en tu navegador. No se modificaron las entradas.")
 });
 function lookup(){if(!pack||!V.isUnlocked())return;results=M.search(pack,$("esTerm").value,$("esLanguage").value);page=0;render();const m=/^([HG])\s*0*(\d+)$/i.exec($("esTerm").value.trim());const k=m?m[1].toUpperCase()+Number(m[2]):"",d=M.disposition(k);status(results.length?results.length+" resultados.":k&&d==="edition-absence"?"Número ausente en la edición española original (VER-01 y VER-05).":k&&(d==="unassigned"||d==="editorial-note")?"Número sin entrada léxica asignada en esta edición.":k&&d==="expected"?"Esta entrada figura en el inventario original, pero aún no está importada en esta biblioteca.":"No se encontró en esta colección.")}
 function followLink(){const params=new URLSearchParams(location.hash.slice(1)),q=params.get("buscar"),p=SNBDA09View.coordinate(params.get("pasaje")),back=$("esInterlinealBack");
  back.hidden=!p;if(p){back.href="../interlineal/consulta-0943.html?v=ui9-opt2"+SNBDA09View.hash(p.id);back.textContent="Volver al interlineal · "+p.id}
  if(q){$("esTerm").value=q.slice(0,150);$("esLanguage").value="all"}
  if(!V.isUnlocked())return;
  if(!pack&&p){$("esSetup").open=true;status("Recupera la copia privada de Strong español. El código y el pasaje se conservarán.");return}
  if(q&&pack)lookup()
 }
 window.addEventListener("hashchange",followLink);followLink();$("esLookup").addEventListener("submit",e=>{e.preventDefault();lookup()});
 $("esPrev").onclick=()=>{if(page>0){page--;render()}};$("esNext").onclick=()=>{if((page+1)*20<results.length){page++;render()}};
 for(const id of ["esTerm","esLanguage"])$(id).addEventListener("input",()=>{results=[];page=0;render();status("Pulsa Consultar.")});
 async function init(){try{const m=await S?.resume(V,"documentos-locales-v1");if(m){S.watch(clear);await load()}else status("Inicia sesión con la frase de tu biblioteca documental.")}catch(e){status(e.message)}finally{sync()}}
 sync();init();
})();
