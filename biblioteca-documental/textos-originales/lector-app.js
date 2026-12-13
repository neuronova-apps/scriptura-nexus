"use strict";
(function(root){
 function mount({run,unlocked,title}){
  const $=id=>document.getElementById(id),M=root.SNTO05,L=root.SNTO06,store=root.SNTO04,S=root.SNBDASession;
  const docVault=root.SNPBibleVault("documentos-locales-v1");
  let reader=null,data=null,contextBook=null,morphCatalog=null,lexicalResources=null,wordPanel=null,selectedButton=null,expires=0,epoch=0;
  const node=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el};
  function opts(id,values,preferred){const el=$(id);el.replaceChildren(...values.map(([v,t])=>new Option(t,v)));if(values.some(([v])=>v===preferred))el.value=preferred}
  function clearSelection(){closeWord();data=null;$("to05Output").replaceChildren();$("to05Status").textContent="";$("to05Recovery").hidden=true;for(const id of ["to05Edition","to05Book","to05Chapter","to05First","to05Last"])$(id).replaceChildren()}
  function clear(){epoch++;resetContext();resetCoverage();resetAudit();clearSelection();reader?.close();reader=null;contextBook=null;morphCatalog=null;lexicalResources=null;expires=0;docVault.lock()}
  function reset(){clear();$("to05Language").value="es";$("to05Spanish").hidden=false;$("to05Original").hidden=true}
  function guard(e){if(e!==epoch||!unlocked()||!docVault.isUnlocked()||Date.now()>=expires)throw Error("La sesión común no está disponible")}
  async function ensure(e){
   if(!unlocked()||e!==epoch)throw Error("La sesión común no está disponible");
   const session=await S?.resume(docVault,"documentos-locales-v1");
   if(!session){clear();$("to05Recovery").hidden=false;throw Error("La sesión documental no está disponible. Utiliza Acceso privado para recuperar la sesión común.")}
   expires=session.expires;guard(e);
   if(!reader){
    $("to05Status").textContent="Comprobando la colección cifrada…";
    reader=await store.openReader(docVault.sessionKey(),()=>guard(e));
    guard(e);
   }
   return reader
  }
  async function resources(e){
   if(lexicalResources)return lexicalResources;
   const A=root.SNTOOPT01,E=root.SNTOOPT02;
   const r=await A.publicResources(root.fetch.bind(root),()=>guard(e));guard(e);
   try{r.spanish=await A.spanishResource(docVault.sessionKey(),root.SNStrongES.validate,()=>guard(e));r.status.spanish="available"}catch{guard(e);r.status.spanish="not_available"}
   try{r.morphology=await reader.json("paquetes/recursos_linguisticos/morphology_catalog.json");r.status.morphology="available"}catch{guard(e);r.status.morphology="not_available"}
   r.enrichment=E;r.decoder=root.SNStrongMorphology;
   guard(e);lexicalResources=r;return r
  }
  function chapterRows(){const rows=data?.chapters.get($("to05Chapter").value);if(!rows)throw Error("Capítulo no disponible");return rows}
  function verses(){const values=M.labels(chapterRows()).map(v=>[v,v]);opts("to05First",[["","Capítulo completo"],...values],"");opts("to05Last",[["","Sin rango"],...values],"")}

  function closeWord(){if(selectedButton)selectedButton.setAttribute("aria-pressed","false");selectedButton=null;wordPanel?.remove();wordPanel=null}
  function wordButton(token,text,item,row,ed,book,ch,index=-1){
   const b=node("button",text);b.type="button";b.className="to06Word";b.setAttribute("aria-pressed","false");
   b.setAttribute("aria-label","Analizar palabra "+text);
   b.onclick=()=>action(async e=>{await ensure(e);await showWord(e,token,b,item,row,ed,book,ch,index)});return b
  }
  async function showWord(e,token,b,item,row,ed,book,ch,index=-1){
   if(selectedButton===b){closeWord();return}
   const d=L.tokenDetails(token);
   if(d.morph.length&&d.system&&morphCatalog===null){
    try{morphCatalog=await reader.json("paquetes/recursos_linguisticos/morphology_catalog.json")}catch{morphCatalog={}}
   }
   guard(e);closeWord();
   const panel=document.createElement("section");panel.className="to06Analysis";panel.setAttribute("aria-label","Análisis de palabra");
   const heading=node("h4","Análisis de palabra · "+title(book)+" "+ch+":"+row.verse);
   const surface=node("p",d.surface);surface.className="to06Surface";surface.dir="auto";surface.lang=ed.language==="he"?"he":"grc";
   const close=node("button","Cerrar análisis");close.type="button";close.onclick=()=>{closeWord();b.focus()};
   panel.append(heading,surface);
   const dl=document.createElement("dl");
   function field(label,value){if(!value)return;dl.append(node("dt",label));const dd=node("dd",value);dd.dir="auto";dl.append(dd)}
   field("Transliteración",d.transliteration||"No registrada en esta fuente");
   field("Significado en español",d.glossEs||"No registrado en esta fuente");
   field("Glosa en inglés",d.glossEn);
   field("Strong tradicional",d.strong.join(" · ")||"No registrado");
   field("Strong extendido (dStrong)",d.extended.join(" · "));
   field("Código Strong de la fuente",d.original.join(" · "));
   field("Morfología",d.morph.join(" · ")||"No registrada en esta fuente");
   field("Sistema morfológico",d.system);
   if(d.analyses.length>1)field("Análisis registrados",d.analyses.map(x=>[x.sourceCode,x.morph].filter(Boolean).join(" · ")).join(" / "));
   for(const code of d.morph){const meanings=L.morphology(morphCatalog,d.system,code);if(meanings.length)field("Descripción de "+code,meanings[0])}
   field("Tipo de palabra registrado",d.wordType);
   panel.append(dl);
   if(d.links.length){
    const links=document.createElement("div");links.className="actions";
    for(const code of d.links){const link=node("a","Consultar "+code+" en Strong");link.href="strong/#"+new URLSearchParams({buscar:code}).toString();links.append(link)}
    panel.append(links)
   }
   const variants=L.variantRows(d.variants);
   if(variants.rows.length){
    const details=document.createElement("details");details.append(node("summary","Variantes textuales registradas"));
    const vd=document.createElement("dl");
    for(const r of variants.rows){vd.append(node("dt",r.label));const dd=node("dd",r.value);dd.dir="auto";vd.append(dd)}
    details.append(vd);
    if(variants.limited)details.append(node("p","La anotación contiene más campos de los que se muestran en esta vista."));
    panel.append(details)
   }else panel.append(node("p","Sin variantes registradas para esta palabra."));
   if(root.SNTOOPT02){
    const section=document.createElement("section"),head=node("h5","Información léxica complementaria"),status=node("p","Consultando recursos de referencia…");section.append(head,status);panel.append(section);
    // Run after mounting the panel. The lexical lookup sends no word, code,
    // verse, credential or private resource to the public static server.
    const update=async()=>{
     try{
      const R=await resources(e);guard(e);if(wordPanel!==panel)return;
      const E=root.SNTOOPT02,r=E.resolve(token,L,R,ed),descriptions=E.descriptions(d,ed,R,L,R.decoder);
      status.textContent="Datos de diccionarios asociados por Strong; no son traducciones contextuales ni anotaciones propias de esta edición.";
      const group=(parent,label,rows)=>{if(!rows.some(x=>x[1]))return;parent.append(node("h5",label));const dl=document.createElement("dl");for(const [k,v] of rows)if(v){dl.append(node("dt",k));const dd=node("dd",v);dd.dir="auto";dl.append(dd)}parent.append(dl)};
      for(const entry of r.sections){
       const block=document.createElement("div");block.append(node("h5",entry.code));
       if(entry.step.length){const label=entry.variantStatus==="explicit_variant"?"STEP · variante explícita":"STEP · lecturas léxicas de referencia";for(const v of entry.step)group(block,label+(v.variant?" · "+v.variant:""),[["Lema",v.lemma],["Transliteración del lema",v.transliteration],["Clasificación léxica (código)",v.classification]])}
       if(entry.classic)group(block,"Strong clásico · Open Scriptures",[["Lema de referencia",entry.classic.lemma],["Transliteración del lema",entry.classic.transliteration],["Definición en inglés",entry.classic.definition]]);
       for(const v of entry.spanish)group(block,"Strong en español · edición privada",[["Lema de referencia",v.lemma],["Definición léxica en español",v.definition]]);
       if(entry.step.length||entry.classic||entry.spanish.length)section.append(block)
      }
      for(const v of descriptions)group(section,v.source+" · "+v.code,v.fields);
      if(!r.stats.classic&&!r.stats.step&&!r.stats.spanish&&!descriptions.length)section.append(node("p","No hay información complementaria verificable para este registro."));
      if(Object.values(R.status).some(s=>s!=="available"))section.append(node("p","Algún recurso no está disponible en esta sesión. No se deducen sus datos."));
     }catch{if(e===epoch&&wordPanel===panel)status.textContent="No fue posible cargar los recursos complementarios."}
    };
    // Called by showWord after the selected panel is mounted.
    section._snLoad=update;
   }
   const C=root.SNTOOPT03;
   if(C&&C.donorId(ed.id)&&index>=0){
    const context=document.createElement("div"),lookup=node("button","Consultar correspondencia en "+M.edition(C.donorId(ed.id)).label),message=node("p","");
    lookup.type="button";context.append(lookup,message);
    lookup.onclick=()=>run(async()=>{
     const mark=epoch;lookup.disabled=true;message.textContent="Comprobando la ocurrencia…";
     try{
      const r=await ensure(mark),did=C.donorId(ed.id),key=did+"|"+book;
      if(!contextBook||contextBook.key!==key){const value=await M.load(r,did,book);guard(mark);contextBook={key,value}}
      const candidates=C.rowsAt(contextBook.value,ch,row.verse),current=C.rowsAt(data,ch,row.verse);
      const result=candidates.length===1&&current.length===1?C.compare(row,candidates[0],ed,M.edition(did),book,L):{status:"reference_ambiguous",matches:[]};
      guard(mark);if(wordPanel!==panel)return;
      const match=result.matches[index];
      if(result.status!=="verified"||match?.status!=="verified"){message.textContent="No hay complemento contextual verificable para esta palabra. Se conserva el análisis de su edición.";return}
      const method={exact:"secuencia exacta",normalized:"secuencia normalizada y posición coincidente",local_context:"contexto local único de tres palabras"}[match.method];
      message.textContent="Correspondencia por "+method+" y Strong en "+M.edition(did).label+". Datos de la edición paralela; no sustituyen el análisis de la fuente seleccionada.";
      const names={transliteration:"Transliteración de la forma",glossEs:"Glosa en español",glossEn:"Glosa en inglés",morph:"Morfología de la edición paralela",system:"Sistema morfológico de la edición paralela",wordType:"Tipo de palabra",extended:"Strong extendido de la edición paralela"};
      const list=document.createElement("dl");for(const [k,v] of Object.entries(match.fields)){list.append(node("dt",names[k]||k));const dd=node("dd",Array.isArray(v)?v.join(" · "):v);dd.dir="auto";list.append(dd)}context.append(list);lookup.hidden=true;
     }catch{if(mark===epoch&&wordPanel===panel)message.textContent="No fue posible consultar la edición paralela."}finally{lookup.disabled=false}
    });panel.append(context)
   }
   panel.append(close);item.after(panel);wordPanel=panel;selectedButton=b;b.setAttribute("aria-pressed","true");for(const child of panel.children)if(child._snLoad)await child._snLoad()
  }
  function render(){
   closeWord();
   const e=M.edition($("to05Edition").value),book=$("to05Book").value,ch=$("to05Chapter").value,rows=M.select(chapterRows(),$("to05First").value,$("to05Last").value);
   const frag=document.createDocumentFragment();frag.append(node("h3",e.label+" · "+title(book)+" "+ch));
   for(const row of rows){
    const item=document.createElement("div");item.className="to05Verse";
    const marker=node("span",row.verse);marker.className="to05VerseLabel";marker.dir="ltr";
    const p=node("p",row.omitted?"":row.text);p.dir=e.language==="he"?"rtl":"ltr";p.lang=e.language==="he"?"he":"grc";
    if(row.omitted||!row.text.trim()){p.textContent=row.omitted?"Omisión editorial registrada.":"Texto no disponible en esta coordenada.";p.lang="es";p.dir="ltr"}
    item.append(marker,p);
    if(!row.omitted&&row.text.trim()){
     const aligned=L.project(row.text,row.tokens,{...e,book,chapter:ch,verse:row.verse});
     if(aligned.aligned){p.replaceChildren(...aligned.parts.map(part=>part.token?wordButton(part.token,part.text,item,row,e,book,ch,aligned.tokens.indexOf(part.token)):document.createTextNode(part.text)))}
     if(aligned.editorialHeading){const heading=node("p",aligned.editorialHeading);heading.lang="en";heading.dir="ltr";item.append(heading)}
     else if(!aligned.aligned&&aligned.tokens.length){
      const words=document.createElement("details");words.className="to06Unaligned";words.append(node("summary","Palabras anotadas del versículo"));
      const group=document.createElement("div");group.className="to06Tokens";group.dir=e.language==="he"?"rtl":"ltr";
      for(const token of aligned.tokens)group.append(wordButton(token,L.surface(token),item,row,e,book,ch));
      words.append(node("p","La fuente contiene anotaciones que no se pueden separar con certeza; se conserva el original."),group);item.append(words)
     }
    }
    frag.append(item)
   }
   $("to05Output").replaceChildren(frag);$("to05Status").textContent=rows.length+" registros · Numeración original de la edición.";
  }
  async function chooseBook(e,preferred){closeWord();data=null;$("to05Output").replaceChildren();const r=await ensure(e);$("to05Status").textContent="Abriendo libro seleccionado…";const d=await M.load(r,$("to05Edition").value,$("to05Book").value);guard(e);data=d;opts("to05Chapter",[...d.chapters.keys()].map(c=>[c,c]),preferred);verses();render()}
  async function chooseEdition(e){const r=await ensure(e);const ed=M.edition($("to05Edition").value);const b=M.books(r,ed);opts("to05Book",b.map(c=>[c,title(c)]),b[0]);await chooseBook(e,"1")}
  function action(fn){return run(async()=>{const e=epoch;try{await fn(e)}catch(err){clear();$("to05Status").textContent="No completado: "+err.message;$("to05Recovery").hidden=false}})}
  $("to05Language").onchange=()=>{const lang=$("to05Language").value;clearSelection();$("to05Spanish").hidden=lang!=="es";$("to05Original").hidden=lang==="es";if(lang==="es")return;const list=M.editions.filter(e=>e.language===lang);opts("to05Edition",list.map(e=>[e.id,e.label]),list[0]?.id);action(e=>chooseEdition(e))};
  $("to05Edition").onchange=()=>action(chooseEdition);
  $("to05Book").onchange=()=>action(e=>chooseBook(e,"1"));
  $("to05Chapter").onchange=()=>action(async e=>{await ensure(e);verses();render()});
  $("to05Read").onclick=()=>action(async e=>{await ensure(e);render()});
  $("to05First").onchange=()=>{$("to05Last").value=""};
  for(const [id,delta] of [["to05Prev",-1],["to05Next",1]])$(id).onclick=()=>action(async e=>{await ensure(e);const el=$("to05Chapter"),n=el.selectedIndex+delta;if(n>=0&&n<el.options.length){el.selectedIndex=n;verses();render()}});
  $("to05Retry").onclick=()=>{$("to05Language").onchange()};

  let auditReport=null;
  function resetAudit(){auditReport=null;$("to07Result").replaceChildren();$("to07Status").textContent="";$("to07Download").hidden=true}
  async function openSample(e,ed,sample){
   clearSelection();$("to05Language").value=ed.language;$("to05Spanish").hidden=true;$("to05Original").hidden=false;
   opts("to05Edition",M.editions.filter(x=>x.language===ed.language).map(x=>[x.id,x.label]),ed.id);
   await chooseEdition(e);$("to05Book").value=sample.book;await chooseBook(e,sample.chapter);
   $("to05Chapter").value=sample.chapter;verses();$("to05First").value=sample.verse;render();
   $("bibleTechnical").open=false;$("reader").scrollIntoView({block:"start"})
  }
  $("to07Verify").onclick=()=>run(async()=>{
   resetAudit();const e=epoch;const out=$("to07Result");
   try{
    const r=await ensure(e);$("to07Status").textContent="Verificando los libros de la colección privada…";
    const report=await root.SNTO07.audit(r,M,L,()=>guard(e),(n,total,id,book)=>{$("to07Status").textContent=n+" de "+total+" libros · "+id+" · "+title(book)});
    guard(e);auditReport=report;
    for(const result of report.editions){
     const ed=M.edition(result.id),section=document.createElement("section");section.append(node("h4",ed.label+" · "+(result.conform?"Conforme en lectura local":"Requiere revisión")));
     section.append(node("p",result.books+"/"+result.expected[0]+" libros · "+result.chapters+"/"+result.expected[1]+" capítulos · "+result.coordinates+"/"+result.expected[2]+" coordenadas"));
     section.append(node("p","Versículos con Strong consultable: "+result.strongVerses+" · con morfología registrada: "+result.morphVerses+" · omisiones: "+result.omissions+(ed.id==="GRK_NT_WH_PLUS"?" / 16 esperadas":"")));
     if(result.segmentedVerses)section.append(node("p","Versículos con segmentación comprobada: "+result.segmentedVerses));
     if(result.errors.length)section.append(node("p","Recursos con incidencia: "+result.errors.map(x=>x.book||x.stage).join(", ")));
     if(result.projectedVerses||result.unresolvedVerses||result.annotationConflicts)section.append(node("p","Versículos con anotación separada del texto: "+result.projectedVerses+" · no alineados: "+result.unresolvedVerses+" · conflictos: "+result.annotationConflicts));
     if(result.readingIncidences.length){const detail=document.createElement("details");detail.append(node("summary","Incidencias por referencia: "+result.readingIncidences.length));for(const item of result.readingIncidences.slice(0,30)){detail.append(node("p",title(item.book)+" "+item.chapter+":"+item.verse+" · "+item.codes.join(", ")))}if(result.readingIncidences.length>30)detail.append(node("p","El informe descargable incluye todas las referencias."));section.append(detail)}
     if(result.missingText)section.append(node("p","Registros sin texto no marcados como omisión: "+result.missingText));
     for(const sample of result.samples){
      const label=title(sample.book)+" "+sample.chapter+":"+sample.verse;
      if(!sample.readable){section.append(node("p",label+" · coordenada no disponible"));continue}
      const b=node("button","Abrir "+label+" · "+(sample.strong?"Strong disponible":"sin Strong consultable"));b.type="button";b.onclick=()=>action(e=>openSample(e,ed,sample));section.append(b)
     }
     out.append(section)
    }
    $("to07Status").textContent=(report.conform?"Verificación local conforme":"Verificación local con incidencias")+" · "+report.totals.books+" libros · "+report.totals.coordinates+" coordenadas. La revisión visual se realiza abriendo los pasajes.";
    $("to07Download").hidden=false;
   }catch(err){if(e!==epoch)return;resetAudit();$("to07Status").textContent="No completado: "+err.message}
  });
  $("to07Download").onclick=()=>{
   if(!auditReport||!unlocked()||Date.now()>=expires)return;
   const url=URL.createObjectURL(new Blob([JSON.stringify(auditReport,null,2)],{type:"application/json"})),a=document.createElement("a");
   a.href=url;a.download="SN_TO_07_VERIFICACION_LOCAL_5_1.json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)
  };
  let coverageReport=null;
  function resetCoverage(){coverageReport=null;$("toOpt01Result").replaceChildren();$("toOpt01Status").textContent="";$("toOpt01Download").hidden=true}
  $("toOpt01Verify").onclick=()=>run(async()=>{
   resetCoverage();const e=epoch;const A=root.SNTOOPT01;
   try{
    $("toOpt01Status").textContent="Abriendo colección privada…";const r=await ensure(e);
    $("toOpt01Status").textContent="Comprobando recursos lingüísticos disponibles…";
    lexicalResources=null;const R=await resources(e);
    const report=await A.audit(r,M,L,R,()=>guard(e),(n,total,id,book)=>{$("toOpt01Status").textContent=n+" de "+total+" libros · "+id+" · "+title(book)});
    guard(e);coverageReport=report;const out=$("toOpt01Result"),fmt=n=>n.toLocaleString("es-PE"),fraction=(n,d)=>fmt(n)+" / "+fmt(d)+(d?" ("+(100*n/d).toFixed(1)+" %)":"");
    const resourceLabels={classic:"Strong clásico",step:"Léxicos STEP",spanish:"Strong español privado",morphology:"Catálogo morfológico privado",stepMorph:"Catálogo STEP en español"};
    out.append(node("p",Object.entries(report.resources).map(([k,v])=>resourceLabels[k]+": "+(v==="available"?"disponible":"no disponible en esta comprobación")).join(" · ")));
    for(const ed of report.editions){
     const section=document.createElement("section");section.append(node("h4",M.edition(ed.id).label));
     section.append(node("p",fmt(ed.books)+" libros · "+fmt(ed.coordinates)+" coordenadas · "+fmt(ed.source.tokens)+" registros de palabra originales · "+fmt(ed.projected.tokens)+" registros de palabra proyectados."));
     const table=document.createElement("table"),thead=document.createElement("thead"),tr=document.createElement("tr"),tbody=document.createElement("tbody");
     for(const label of ["Campo","Fuente","Proyección lingüística"])tr.append(node("th",label));thead.append(tr);table.append(thead,tbody);
     for(const f of report.fields){const row=document.createElement("tr");row.append(node("th",f.label),node("td",fraction(ed.source.fields[f.id],ed.source.tokens)),node("td",fraction(ed.projected.fields[f.id],ed.projected.tokens)));tbody.append(row)}
     section.append(table);
     if(ed.enrichment){const e=ed.enrichment;section.append(node("p",fmt(e.withLexicalData)+" de "+fmt(e.records)+" registros con datos léxicos de referencia · "+fmt(e.morphDescriptions)+" con descripción morfológica disponible."));}
     const candidates=document.createElement("details");candidates.append(node("summary","Posibilidades de complemento léxico"));
     const names={lemma:"Lema candidato",lexicalTransliteration:"Transliteración del lema",lexicalClassification:"Clasificación léxica",lexicalDefinitionEs:"Definición española candidata",lexicalDefinitionEn:"Definición inglesa candidata"};
     for(const [key,label] of Object.entries(names))candidates.append(node("p",label+": "+fmt(ed.missingFieldCandidates[key])));
     candidates.append(node("p","Son coincidencias por Strong, no equivalencias de ocurrencia. No se asignó ningún campo."));
     section.append(candidates);if(ed.errors.length)section.append(node("p","Libros no evaluados: "+ed.errors.map(x=>x.book||x.stage).join(", ")));out.append(section)
    }
    $("toOpt01Status").textContent=(report.complete?"Auditoría completada":"Auditoría parcial")+" · "+fmt(report.totals.books)+" libros · "+fmt(report.totals.coordinates)+" coordenadas. Los datos complementarios se consultan sin modificar las fuentes.";
    $("toOpt01Download").hidden=false
   }catch(err){if(e!==epoch)return;resetCoverage();$("toOpt01Status").textContent="No completado: "+err.message}
  });
  $("toOpt01Download").onclick=()=>{
   if(!coverageReport||!unlocked()||Date.now()>=expires||!docVault.isUnlocked())return;
   const url=URL.createObjectURL(new Blob([JSON.stringify(coverageReport,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download=coverageReport.schema==="SN-TO-OPT-02-LOCAL-1"?"SN_TO_OPT_02_ENRIQUECIMIENTO.json":"SN_TO_OPT_01_COBERTURA_LINGUISTICA.json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)
  };
  let contextReport=null;
  function resetContext(){contextReport=null;$("toOpt03Result").replaceChildren();$("toOpt03Status").textContent="";$("toOpt03Download").hidden=true}
  $("toOpt03Verify").onclick=()=>run(async()=>{
   resetContext();const e=epoch;
   try{
    $("toOpt03Status").textContent="Comprobando corpus paralelos…";const r=await ensure(e);
    const report=await root.SNTOOPT03.inspect(r,M,L,()=>guard(e),(n,total,id,book)=>{$("toOpt03Status").textContent=n+" de "+total+" pares de libros · "+id+" · "+title(book)});
    guard(e);contextReport=report;const out=$("toOpt03Result"),fmt=n=>n.toLocaleString("es-PE");
    for(const ed of report.editions){const section=document.createElement("section");section.append(node("h4",M.edition(ed.id).label+" / "+M.edition(ed.donor).label),node("p",fmt(ed.coordinates)+" coordenadas · "+fmt(ed.matchedVerses)+" con posiciones candidatas · "+fmt(ed.tokens.verified)+" registros con complemento de la edición paralela."));
     section.append(node("p","Complementos por método: exactos "+fmt(ed.methods.exact)+" · normalizados "+fmt(ed.methods.normalized)+" · contexto local "+fmt(ed.methods.local_context)+". Versículos con complemento: "+fmt(ed.complementedVerses)));
     const labels={transliteration:"Transliteración",glossEs:"Glosa española",glossEn:"Glosa inglesa",morph:"Morfología",wordType:"Tipo de palabra",extended:"Strong extendido"};
     for(const [k,label] of Object.entries(labels))section.append(node("p",label+": "+fmt(ed.fields[k])));
     section.append(node("p","No se asignan datos a variantes, omisiones o correspondencias ambiguas. El informe incluye los recuentos por estado."));if(ed.errors.length)section.append(node("p","Libros no evaluados: "+ed.errors.map(x=>x.book).join(", ")));out.append(section)}
    $("toOpt03Status").textContent=report.complete?"Comprobación completada":"Comprobación parcial";$("toOpt03Download").hidden=false;
   }catch(err){if(e!==epoch)return;resetContext();$("toOpt03Status").textContent="No completado: "+err.message}
  });
  $("toOpt03Download").onclick=()=>{
   if(!contextReport||!unlocked()||Date.now()>=expires||!docVault.isUnlocked())return;
   const url=URL.createObjectURL(new Blob([JSON.stringify(contextReport,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="SN_TO_OPT_03_CORRESPONDENCIA_2.json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)
  };
  root.addEventListener("pagehide",reset);
  return {reset}
 }
 root.SNTO05View={mount};
})(window);
