"use strict";
(function(root){
 function mount({run,unlocked,title,loadBible}){
  const $=id=>document.getElementById(id),M=root.SNTO05,L=root.SNTO06,store=root.SNTO04,S=root.SNBDASession;
  const docVault=root.SNPBibleVault("documentos-locales-v1");
  let lxxReader=null,lxxBook=null;
  let reader=null,data=null,contextBook=null,morphCatalog=null,lexicalResources=null,wordPanel=null,selectedButton=null,epoch=0;
  const node=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el};
  function opts(id,values,preferred){const el=$(id);el.replaceChildren(...values.map(([v,t])=>new Option(t,v)));if(values.some(([v])=>v===preferred))el.value=preferred}
  const pilot=root.SNTO08Pilot?.createView({run,getKey:()=>docVault.sessionKey(),guard:()=>guard(epoch),loadBible,renderOriginal,closeWord,navigateCoord:(edition,coord)=>action(e=>{const [book,chapter,verse]=coord.split('.');return openSample(e,M.edition(edition),{book,chapter,verse})}),loadOriginal:async(ed,book)=>{const e=epoch,r=await ensure(e);const data=await M.load(r,ed,book);guard(e);return data}});
  function clearSelection(){pilot?.clearContext();closeWord();data=null;$("to05Output").replaceChildren();$("to05Status").textContent="";$("to05Recovery").hidden=true;for(const id of ["to05Edition","to05Book","to05Chapter","to05First","to05Last"])$(id).replaceChildren()}
  function clear(){epoch++;pilot?.clear();resetCor04();resetGloss();resetTagnt();resetContext();resetCoverage();resetAudit();clearSelection();reader?.close();reader=null;lxxReader?.close();lxxReader=null;lxxBook=null;contextBook=null;morphCatalog=null;lexicalResources=null;docVault.lock()}
  function reset(){clear();$("to05Language").value="es";$("to05Spanish").hidden=false;$("to05Original").hidden=true}
  function guard(e){if(e!==epoch||!unlocked()||!docVault.isUnlocked())throw Error("La sesión común no está disponible")}
  async function ensure(e){
   if(!unlocked()||e!==epoch)throw Error("La sesión común no está disponible");
   // The persistent device authorization has no expiry. Once authenticated,
   // reuse the document vault and reader until explicit logout or actual lock.
   if(!docVault.isUnlocked()){
    const session=await S?.resume(docVault,"documentos-locales-v1");
    if(!session)throw Error("No se pudo abrir el acceso documental local. Reintenta la lectura; si continúa, utiliza Acceso privado.");
   }
   guard(e);
   if(!reader){
    $("to05Status").textContent="Abriendo la colección local…";
    const opened=await store.openReader(docVault.sessionKey(),()=>guard(e));
    try{guard(e);reader=opened}catch(err){opened.close();throw err}
   }
   $("to05Recovery").hidden=true;
   return reader
  }
  async function resources(e){
   if(lexicalResources)return lexicalResources;
   const A=root.SNTOOPT01,E=root.SNTOOPT02;
   const r=await A.publicResources(root.fetch.bind(root),()=>guard(e));guard(e);
   try{r.spanish=await A.spanishResource(docVault.sessionKey(),root.SNStrongES.validate,()=>guard(e));r.status.spanish="available"}catch{guard(e);r.status.spanish="not_available"}
   try{r.morphology=morphCatalog||await reader.json("paquetes/recursos_linguisticos/morphology_catalog.json");morphCatalog=r.morphology;r.status.morphology="available"}catch{guard(e);r.status.morphology="not_available"}
   r.enrichment=E;r.decoder=root.SNStrongMorphology;
   guard(e);lexicalResources=r;return r
  }
  function chapterRows(){const rows=data?.chapters.get($("to05Chapter").value);if(!rows)throw Error("Capítulo no disponible");return rows}
  function verses(){const values=M.labels(chapterRows()).map(v=>[v,v]);opts("to05First",[["","Capítulo completo"],...values],"");opts("to05Last",[["","Sin rango"],...values],"")}

  function closeWord(){if(selectedButton)selectedButton.setAttribute("aria-pressed","false");selectedButton=null;wordPanel?.remove();wordPanel=null}
  function wordButton(token,text,item,row,ed,book,ch,index=-1,sourceData=data){
   const b=node("button",text);b.type="button";b.className="to06Word";b.setAttribute("aria-pressed","false");
   b.setAttribute("aria-label","Analizar palabra "+text);
   b.onclick=()=>action(async e=>{await ensure(e);await showWord(e,token,b,item,row,ed,book,ch,index,sourceData)});return b
  }
  async function parallelWord(e,row,ed,book,ch,index,sourceData=data){
   const C=root.SNTOOPT03,did=C?.donorId(ed.id);
   if(!did||index<0)return {match:null,donor:null};
   const donor=M.edition(did),key=did+"|"+book;
   if(!contextBook||contextBook.key!==key){const value=await M.load(reader,did,book);guard(e);contextBook={key,value}}
   const candidates=C.rowsAt(contextBook.value,ch,row.verse),current=C.rowsAt(sourceData,ch,row.verse);
   if(candidates.length!==1||current.length!==1)return {match:null,donor};
   const result=C.compare(row,candidates[0],ed,donor,book,L);
   return {match:result.status==="verified"?result.matches[index]||null:null,donor}
  }
  function renderFicha(container,f){
   container.replaceChildren();
   const commonSource=values=>{
    const items=values.flatMap(r=>r.items);
    return items.length>1&&items[0].sources.length&&items.every(i=>JSON.stringify(i.sources)===JSON.stringify(items[0].sources))?items[0].sources.join(" · "):""
   };
   const sourceLine=(parent,text)=>{if(!text)return;const source=node("small",text);source.className="to04Source";parent.append(source)};
   const rows=(parent,values,inherited="")=>{
    if(!values.length)return;
    const shared=inherited||commonSource(values);
    const dl=document.createElement("dl");
    for(const row of values){
     dl.append(node("dt",row.label));const dd=document.createElement("dd");
     for(const i of row.items){const line=document.createElement("div");line.className="to04Value";const value=node("span",i.value);value.dir="auto";line.append(value);if(i.sources.length&&!shared)sourceLine(line,i.sources.join(" · "));dd.append(line)}
     dl.append(dd)
    }parent.append(dl);if(shared&&!inherited)sourceLine(parent,shared)
   };
   const heading=(label)=>{const s=document.createElement("section");s.className="to04Group";s.append(node("h5",label));container.append(s);return s};
   const details=(parent,label)=>{const d=document.createElement("details");d.className="to04Details";d.append(node("summary",label));parent.append(d);return d};
   const notice=(parent,message)=>{const p=node("p",message);p.className="to04Notice";parent.append(p)};
   // Presentation only: preserve the model and put raw codes in one folded area.
   const technicalGroups=[];
   const keepTechnical=(label,values)=>{if(values.length)technicalGroups.push({label,values})};
   const clean=s=>String(s).normalize("NFC").trim();
   const rowValues=r=>r.items.map(i=>clean(i.value));
   const codeRow=r=>/^(?:Código registrado \(sin descripción\)|Código morfológico|Sistema morfológico|Clasificación léxica \(código\)|Tipo de palabra \(código registrado\)|Tipo de palabra \(código de la edición paralela\))$/.test(r.label);
   // Presentation only: partition existing rows, without rewriting any values.
   const primary=f.word.filter(r=>r.label.startsWith("Glosa contextual en español")||r.label.startsWith("Glosa orientativa en español")||r.label==="Explicación gramatical");
   const translit=f.word.filter(r=>r.label.startsWith("Transliteración de la palabra"));
   const registeredLemma=f.word.filter(r=>r.label==="Lema registrado"||r.label==="Lema complementario");
   const remaining=f.word.filter(r=>!primary.includes(r)&&!translit.includes(r)&&!registeredLemma.includes(r));
   const word=heading("Palabra y significado en el pasaje");
   rows(word,[...primary,...translit]);
   if(f.lxxMismatch)notice(word,"Strong original: "+f.lxxMismatch+" · discrepancia con el lema recuperado; no se muestra su definición como significado de esta palabra.");
   else if(f.links.length){const line=document.createElement("div");line.className="to04Strong";line.append(node("span","Strong"));for(const code of f.links){const link=node("a",code);link.href="strong/#"+new URLSearchParams({buscar:code}).toString();line.append(link)}word.append(line)}else notice(word,"Strong no registrado en la anotación disponible.");
   rows(word,registeredLemma);
   const lex=heading("Información léxica de referencia");
   if(!f.lexical.length)notice(lex,"No hay una entrada léxica disponible para esta palabra.");
   else for(const [groupIndex,group] of f.lexical.entries()){
    const block=document.createElement("div");block.className="to04Lexical";
    if(f.lexical.length>1)block.append(node("h6",group.code));
    const visibleLemmas=new Set(registeredLemma.flatMap(rowValues));
    const redundantLemma=r=>r.label==="Lema de referencia"&&!group.alternatives&&r.items.length===1&&visibleLemmas.has(clean(r.items[0].value));
    const mainRows=group.rows.filter(r=>(r.label==="Lema de referencia"||r.label==="Transliteración del lema"||r.label==="Referencia léxica externa")&&!redundantLemma(r));
    // Show an entire short definition if unambiguous; never truncate or invent a summary.
    const shortDef=group.rows.filter(r=>r.label==="Definición léxica en español"&&!group.alternatives&&r.items.length===1&&r.items[0].value.length<=120);
    rows(block,mainRows);rows(block,shortDef);
    if(group.alternatives)notice(block,"Se conservan las lecturas alternativas de las fuentes; no se elige una traducción contextual.");
    const full=group.rows.filter(r=>!mainRows.includes(r)&&!shortDef.includes(r)&&!codeRow(r));
    const supplementary=group.extra.filter(r=>!codeRow(r));
    keepTechnical("Referencia léxica "+(groupIndex+1)+" · "+group.code,[...group.rows,...group.extra].filter(codeRow));
    if(full.length||supplementary.length){
     const d=details(block,"Más información léxica");
     rows(d,full);rows(d,supplementary)
    }
    lex.append(block)
   }
   const grammar=heading("Análisis gramatical");
   if(f.grammarSource)notice(grammar,"Análisis de "+f.grammarSource+".");
   if(!f.grammar.length)notice(grammar,"No hay morfología disponible para esta ocurrencia.");
   else if(f.grammar.every(g=>g.rows.every(codeRow)))notice(grammar,"La fuente contiene códigos morfológicos, pero no hay una descripción disponible.");
   // A documented linguistic discrepancy is useful for interpretation, not administrative metadata.
   const observations=f.technical.filter(r=>r.label==="Observación morfológica");
   rows(grammar,observations);
   // A single available analysis may show essential fields; never select
   // a preferred analysis from several alternatives.
   const essential=new Set(["Descripción","Categoría","Categoría gramatical","Clase de palabra","Tipo de palabra","Parte del discurso","Patrón verbal","Raíz verbal","Conjugación","Tiempo","Voz","Modo","Persona","Género","Número","Caso","Estado","Aspecto","Forma verbal","Tipo de verbo","Forma","Acción orientativa","Voz orientativa","Tiempo orientativo","Modo orientativo","Tipo de nombre","Numeral"]);
   const more=[];
   const isEssential=r=>essential.has(r.label)&&r.items.every(i=>i.value.length<=140);
   const grammarShared=commonSource(f.grammar.flatMap(g=>g.rows));
   for(const g of f.grammar){
    // STEP descriptions prefix fields of each decoded constituent with its code.
    // Group only explicit composite records; independent alternative analyses stay folded.
    const parts=new Map();let composite=f.grammar.length===1&&/\/|\s\+\s/.test(g.code)&&g.rows.length>0;
    if(composite)for(const r of g.rows){
     const sep=r.label.indexOf(" · ");if(sep<=0){composite=false;break}
     const code=r.label.slice(0,sep),label=r.label.slice(sep+3);
     if(!parts.has(code))parts.set(code,[]);
     const group=parts.get(code);if(group.some(x=>x.label===label)){composite=false;break}
     group.push({...r,label})
    }
    if(composite&&parts.size>1&&[...parts.values()].every(rs=>rs.some(isEssential))){
     let n=0;
     for(const [code,rs] of parts){
      const block=document.createElement("div");block.className="to04Component";block.append(node("h6","Componente "+(++n)));
      rows(block,rs.filter(isEssential),grammarShared);
      const extra=rs.filter(r=>!isEssential(r)&&!codeRow(r));
      if(extra.length)rows(details(block,"Más información del componente"),extra,grammarShared);
      keepTechnical("Componente "+n+" · Código: "+code,rs.filter(codeRow).concat([{label:"Código del componente",items:[{value:code,sources:[]}]}]));
      grammar.append(block)
     }
    }else{
     const main=f.grammar.length===1?g.rows.filter(isEssential):[];rows(grammar,main,grammarShared);
     const number=f.grammar.indexOf(g)+1,raw=g.rows.filter(codeRow);
     if(raw.length||f.grammar.length>1)keepTechnical("Análisis "+number,[{label:"Código del análisis",items:[{value:g.code,sources:[]}]},...raw]);
     const rest=g.rows.filter(r=>!main.includes(r)&&!codeRow(r));if(rest.length)more.push({number,rows:rest})
    }
   }
   if(f.grammar.length>1)notice(grammar,"Se conservan varios análisis registrados, sin seleccionar uno como definitivo.");
   if(more.length){
    const d=details(grammar,"Análisis gramatical detallado");
    for(const g of more){const block=document.createElement("div");if(f.grammar.length>1)block.append(node("h6","Análisis "+g.number));rows(block,g.rows,grammarShared);d.append(block)}
   }
   if(grammarShared)sourceLine(grammar,grammarShared);
   if(remaining.length)rows(details(container,"Glosa en inglés"),remaining);
   if(f.variants.rows.length||f.variants.limited){
    const d=details(container,"Variantes textuales registradas"),dl=document.createElement("dl");
    for(const r of f.variants.rows){dl.append(node("dt",r.label));const dd=node("dd",r.value);dd.dir="auto";dl.append(dd)}
    d.append(dl);if(f.variants.limited)d.append(node("p","La anotación contiene más campos de los que se muestran en esta vista."))
   }
   if(f.resourceNotice)notice(container,f.resourceNotice);
   const otherTechnical=f.technical.filter(r=>!observations.includes(r));
   if(otherTechnical.length||technicalGroups.length||f.parallelNote){
    const d=details(container,"Fuentes y datos técnicos");
    rows(d,otherTechnical);
    for(const g of technicalGroups){const section=document.createElement("div");section.append(node("h6",g.label));rows(section,g.values);d.append(section)}
    if(f.parallelNote)notice(d,f.parallelNote)
   }
  }
  async function showWord(e,token,b,item,row,ed,book,ch,index=-1,sourceData=data){
   if(selectedButton===b){closeWord();return}
   guard(e);closeWord();
   const panel=document.createElement("section");panel.className="to06Analysis";panel.setAttribute("aria-label","Análisis de palabra");
   const heading=node("h4","Análisis de palabra · "+title(book)+" "+ch+":"+row.verse);
   const edition=node("p",ed.label);edition.className="to03Edition";
   const surface=node("p",L.surface(token));surface.className="to06Surface";surface.dir="auto";surface.lang=ed.language==="he"?"he":"grc";
   const content=document.createElement("div");content.className="to04Ficha";
   const status=node("p","Cargando información complementaria…");status.className="to04Notice";status.setAttribute("role","status");
   const close=node("button","Cerrar análisis");close.type="button";close.onclick=()=>{closeWord();b.focus()};
   panel.append(heading,edition,surface,status,content,close);item.after(panel);wordPanel=panel;selectedButton=b;b.setAttribute("aria-pressed","true");
   const F=root.SNTOOPT04,E=root.SNTOOPT02;
   const base=lexicalResources||{morphology:morphCatalog};
   renderFicha(content,F.build(token,ed,L,E,base));
   let R=base,match=null,donor=null,failures=[];
   try{R=await resources(e)}catch{guard(e);failures.push("recursos léxicos")}
   guard(e);if(wordPanel!==panel)return;
   try{({match,donor}=await parallelWord(e,row,ed,book,ch,index,sourceData))}catch{guard(e);failures.push("edición paralela")}
   guard(e);if(wordPanel!==panel)return;
   let f=F.build(token,ed,L,E,R,match,donor);
   if(ed.id==="GRK_OT_PLUS"&&index>=0&&root.SNTOCOR04LXX){
    try{
     const X=root.SNTOCOR04LXX;
     if(!lxxReader)lxxReader=await X.openReader(docVault.sessionKey(),store,()=>guard(e));
     guard(e);
     if(lxxReader){
      if(!lxxBook||lxxBook.book!==book)lxxBook={book,value:await lxxReader.book(book)};
      const p=L.project(row.text,row.tokens,{...ed,book,chapter:ch,verse:row.verse});
      const records=(sourceData.chapters.get(ch)||[]).filter(x=>x.verse===row.verse).length===1?X.bind(lxxBook.value,row,p,book):null;
      if(records?.[index])f=X.enrich(f,records[index])
     }
    }catch{guard(e);failures.push("complemento LXX")}
   }
   guard(e);if(wordPanel!==panel)return;
   renderFicha(content,f);
   status.textContent=failures.length?"No se pudo consultar: "+failures.join(", ")+". Se conserva la información disponible.":"";
   status.hidden=!failures.length
  }
  function renderOriginal(container,item,row,e,book,ch,sourceData){
    const p=node("p",row.omitted?"":row.text);p.dir=e.language==="he"?"rtl":"ltr";p.lang=e.language==="he"?"he":"grc";
    if(row.omitted||!row.text.trim()){p.textContent=row.omitted?"Omisión editorial registrada.":"Texto no disponible en esta coordenada.";p.lang="es";p.dir="ltr"}
    container.append(p);
    if(!row.omitted&&row.text.trim()){
     const aligned=L.project(row.text,row.tokens,{...e,book,chapter:ch,verse:row.verse});
     const recovered=root.SNTOCOR01?.presentation(row.text,row.tokens,e,L,aligned);
     if(aligned.aligned){p.replaceChildren(...aligned.parts.map(part=>part.token?wordButton(part.token,part.text,item,row,e,book,ch,aligned.tokens.indexOf(part.token),sourceData):document.createTextNode(part.text)))}
     else if(recovered?.linked){p.replaceChildren(...recovered.parts.map(part=>part.token?wordButton(part.token,part.text,item,row,e,book,ch,-1,sourceData):document.createTextNode(part.text)))}
     if(aligned.editorialHeading){const heading=node("p",aligned.editorialHeading);heading.lang="en";heading.dir="ltr";container.append(heading)}
     else if(!aligned.aligned&&(recovered?recovered.unmatched.length:aligned.tokens.length)){
      const words=document.createElement("details");words.className="to06Unaligned";words.append(node("summary",recovered?"Anotaciones adicionales o no vinculadas":"Palabras anotadas del versículo"));
      const group=document.createElement("div");group.className="to06Tokens";group.dir=e.language==="he"?"rtl":"ltr";
      for(const token of (recovered?recovered.unmatched:aligned.tokens))group.append(wordButton(token,L.surface(token),item,row,e,book,ch,-1,sourceData));
      words.append(node("p",recovered?"Registros de TAGNT sin vínculo único con las palabras del texto conservado. No se incorporan como texto principal.":"La fuente contiene anotaciones que no se pueden separar con certeza; se conserva el original."),group);container.append(words)
     }
    }
  }
  async function render(){
   closeWord();
   const e=M.edition($("to05Edition").value),book=$("to05Book").value,ch=$("to05Chapter").value,rows=M.select(chapterRows(),$("to05First").value,$("to05Last").value);
   const frag=document.createDocumentFragment(),items=[];frag.append(node("h3",e.label+" · "+title(book)+" "+ch));
   for(const row of rows){
    const item=document.createElement("div");item.className="to05Verse";
    const marker=node("span",row.verse);marker.className="to05VerseLabel";marker.dir="ltr";
    item.append(marker);renderOriginal(item,item,row,e,book,ch,data);
    items.push(item);frag.append(item)
   }
   $("to05Output").replaceChildren(frag);$("to05Status").textContent=rows.length+" registros · Numeración original de la edición.";await pilot?.show({edition:e.id,book,data,rows,items});
  }
  async function chooseBook(e,preferred){closeWord();data=null;$("to05Output").replaceChildren();const r=await ensure(e);$("to05Status").textContent="Abriendo libro seleccionado…";const d=await M.load(r,$("to05Edition").value,$("to05Book").value);guard(e);data=d;opts("to05Chapter",[...d.chapters.keys()].map(c=>[c,c]),preferred);verses();await render()}
  async function chooseEdition(e){const r=await ensure(e);const ed=M.edition($("to05Edition").value);const b=M.books(r,ed);opts("to05Book",b.map(c=>[c,title(c)]),b[0]);await chooseBook(e,"1")}
  function action(fn){return run(async()=>{const e=epoch;try{await fn(e)}catch(err){
   if(e!==epoch)return;
   // A failed resource or passage is not an explicit logout. Keep the active
   // authorization, decrypted reader and current selection whenever still open.
   if(!unlocked()||!docVault.isUnlocked())clear();
   $("to05Status").textContent="No completado: "+err.message;
   $("to05Recovery").hidden=false
  }})}
  $("to05Language").onchange=()=>{const lang=$("to05Language").value;clearSelection();$("to05Spanish").hidden=lang!=="es";$("to05Original").hidden=lang==="es";if(lang==="es")return;const list=M.editions.filter(e=>e.language===lang);opts("to05Edition",list.map(e=>[e.id,e.label]),list[0]?.id);action(e=>chooseEdition(e))};
  $("to05Edition").onchange=()=>action(chooseEdition);
  $("to05Book").onchange=()=>action(e=>chooseBook(e,"1"));
  $("to05Chapter").onchange=()=>action(async e=>{await ensure(e);verses();await render()});
  $("to05Read").onclick=()=>action(async e=>{await ensure(e);await render()});
  $("to05First").onchange=()=>{$("to05Last").value=""};
  for(const [id,delta] of [["to05Prev",-1],["to05Next",1]])$(id).onclick=()=>action(async e=>{await ensure(e);const el=$("to05Chapter"),n=el.selectedIndex+delta;if(n>=0&&n<el.options.length){el.selectedIndex=n;verses();await render()}});
  $("to05Retry").onclick=()=>{if($("to05Edition").value&&$("to05Book").value){action(e=>chooseBook(e,$("to05Chapter").value||"1"))}else $("to05Language").onchange()};

  let auditReport=null;
  function resetAudit(){auditReport=null;$("to07Result").replaceChildren();$("to07Status").textContent="";$("to07Download").hidden=true}
  async function openSample(e,ed,sample){
   clearSelection();$("to05Language").value=ed.language;$("to05Spanish").hidden=true;$("to05Original").hidden=false;
   opts("to05Edition",M.editions.filter(x=>x.language===ed.language).map(x=>[x.id,x.label]),ed.id);
   await chooseEdition(e);$("to05Book").value=sample.book;await chooseBook(e,sample.chapter);
   $("to05Chapter").value=sample.chapter;verses();$("to05First").value=sample.verse;await render();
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
   if(!auditReport||!unlocked())return;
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
   if(!coverageReport||!unlocked()||!docVault.isUnlocked())return;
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
     section.append(node("p","Complementos por método: exactos "+fmt(ed.methods.exact)+" · normalizados "+fmt(ed.methods.normalized)+" · contexto local "+fmt(ed.methods.local_context)+" · cotejo documental "+fmt(ed.methods.documented_occurrence||0)+". Versículos con complemento: "+fmt(ed.complementedVerses)));
     const labels={transliteration:"Transliteración",glossEs:"Glosa española",glossEn:"Glosa inglesa",morph:"Morfología",wordType:"Tipo de palabra",extended:"Strong extendido"};
     for(const [k,label] of Object.entries(labels))section.append(node("p",label+": "+fmt(ed.fields[k])));
     section.append(node("p","No se asignan datos a variantes, omisiones o correspondencias ambiguas. El informe incluye los recuentos por estado."));if(ed.errors.length)section.append(node("p","Libros no evaluados: "+ed.errors.map(x=>x.book).join(", ")));out.append(section)}
    $("toOpt03Status").textContent=report.complete?"Comprobación completada":"Comprobación parcial";$("toOpt03Download").hidden=false;
   }catch(err){if(e!==epoch)return;resetContext();$("toOpt03Status").textContent="No completado: "+err.message}
  });
  $("toOpt03Download").onclick=()=>{
   if(!contextReport||!unlocked()||!docVault.isUnlocked())return;
   const url=URL.createObjectURL(new Blob([JSON.stringify(contextReport,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="SN_TO_OPT_03_CORRESPONDENCIA_2.json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)
  };
  let tagntReport=null;
  function resetTagnt(){tagntReport=null;$("toCor01Result").replaceChildren();$("toCor01Status").textContent="";$("toCor01Download").hidden=true}
  $("toCor01Verify").onclick=()=>run(async()=>{
   resetTagnt();const e=epoch;
   try{const r=await ensure(e);$("toCor01Status").textContent="Comprobando los 27 libros de TAGNT…";
    const report=await root.SNTOCOR01.audit(r,M,L,()=>guard(e),(n,total,book)=>{$("toCor01Status").textContent=n+" de "+total+" libros · "+title(book)});
    guard(e);tagntReport=report;const out=$("toCor01Result"),fmt=n=>n.toLocaleString("es-PE");
    for(const [k,label] of [["coordinates","Coordenadas examinadas"],["originalUnaligned","Versículos anteriormente no alineados"],["fullyLinkedAfter","Versículos con todas sus palabras vinculadas"],["partiallyLinkedAfter","Versículos con recuperación parcial"],["unlinkedAfter","Versículos aún sin vínculo seguro"],["recoveredLinks","Palabras recuperadas para selección"],["unlinkedWords","Palabras sin vínculo"],["reservedAnnotations","Anotaciones adicionales o no vinculadas"],["changedText","Cambios en el texto presentado"]])out.append(node("p",label+": "+fmt(report[k])));
    $("toCor01Status").textContent=report.complete?"Comprobación local completada":"Comprobación incompleta o con incidencias";$("toCor01Download").hidden=false
   }catch(err){if(e!==epoch)return;resetTagnt();$("toCor01Status").textContent="No completado: "+err.message}
  });
  $("toCor01Download").onclick=()=>{
   if(!tagntReport||!unlocked()||!docVault.isUnlocked())return;
   const url=URL.createObjectURL(new Blob([JSON.stringify(tagntReport,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="SN_TO_COR_01_TAGNT.json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)
  };
  // Targeted local check of the two reported occurrences, without exporting text or glosses.
  async function checkCor04(reader,M,L,C,guard=()=>{}){
   const cases=[{id:"GRK_OT_PLUS",book:"HAB",chapter:"1",verse:"1",word:"λημμα"},{id:"GRK_NT_WH_PLUS",book:"1JN",chapter:"2",verse:"1",word:"τεκνια"}];
   const key=s=>String(s||"").normalize("NFD").replace(/[\u0300\u0301\u0304\u0306\u0313\u0314\u0342]/gu,"").replace(/^[.,;:!?··]+|[.,;:!?··]+$/gu,"").toLowerCase().replace(/ς/gu,"σ").normalize("NFC");
   const flags=t=>{const d=L.tokenDetails(t);return {strongRegistered:d.strong.length>0,strongSource:d.original.length>0,strongLinked:d.links.length>0,extended:d.extended.length>0,transliteration:!!d.transliteration,glossEs:!!d.glossEs,glossEn:!!d.glossEn,morphology:d.morph.length>0,analyses:d.analyses.length,variants:L.variantRows(d.variants).rows.length>0}};
   const out=[];
   for(const c of cases){
    guard();const ed=M.edition(c.id),record={edition:c.id,book:c.book,chapter:c.chapter,verse:c.verse,complete:false};
    try{
     const b=await M.load(reader,c.id,c.book);guard();const rs=C.rowsAt(b,c.chapter,c.verse);record.coordinates=rs.length;
     if(rs.length!==1){record.status="reference_ambiguous_or_unavailable";out.push(record);continue}
     const row=rs[0],p=L.project(row.text,row.tokens,{...ed,book:c.book,chapter:c.chapter,verse:c.verse});
     const indices=p.tokens.map((t,i)=>key(L.surface(t))===key(c.word)?i:-1).filter(i=>i>=0);
     let raw=row.tokens.filter(t=>key(L.surface(t))===key(c.word));
     // The inspected HAB token preserves the explicit morphology attached to its
     // spelling in the package; confirm the exact structured ordinal, not a fuzzy match.
     if(c.id==="GRK_OT_PLUS"&&!raw.length&&p.structured===true&&indices.length===1&&indices[0]===1&&row.tokens.length===p.tokens.length&&L.surface(row.tokens[1])==="λημμαN-NSN"){
      raw=[row.tokens[1]];record.packageSurfaceIncludesMorphology=true
     }
     record.packageOccurrences=raw.length;record.packageAnnotations=raw.map(flags);
     record.projectedOccurrences=indices.length;record.projectedAnnotations=indices.map(i=>flags(p.tokens[i]));
     record.projection={aligned:!!p.aligned,mode:p.mode,structured:p.structured??null,conflicts:p.conflicts||0};
     if(indices.length!==1){record.status="projected_occurrence_not_unique";out.push(record);continue}
     const d=record.projectedAnnotations[0];
     record.strongStatus=d.strongLinked?"available":d.strongSource||d.strongRegistered||d.extended?"code_present_not_linked":raw.length===1&&record.packageAnnotations[0].strongLinked?"package_link_not_projected":raw.length===1?"no_strong_in_package_occurrence":"package_occurrence_not_unique";
     const did=C.donorId(c.id);
     if(did){
      const donor=M.edition(did),db=await M.load(reader,did,c.book);guard();const ds=C.rowsAt(db,c.chapter,c.verse);
      record.parallel={edition:did,coordinates:ds.length};
      if(ds.length===1){
       const z=ds[0],q=L.project(z.text,z.tokens,{...donor,book:c.book,chapter:c.chapter,verse:c.verse});
       const candidates=q.tokens.filter(t=>key(L.surface(t))===key(c.word));
       record.parallel.candidates=candidates.length;record.parallel.annotations=candidates.map(flags);
       record.parallel.aligned=!!q.aligned;record.parallel.projectionMode=q.mode;record.parallel.conflicts=q.conflicts||0;
       const result=C.compare(row,z,ed,donor,c.book,L),m=result.matches[indices[0]];
       record.parallel.comparison=result.status;record.parallel.match=m?.status||"not_matched";
       record.parallel.method=m?.method||null;record.parallel.fields=Object.keys(m?.fields||{});
       record.parallel.diagnostics=result.diagnostics||null
      }else record.parallel.comparison="reference_ambiguous_or_unavailable"
     }
     record.status="inspected";record.complete=true
    }catch{guard();record.status="read_error"}
    out.push(record)
   }
   guard();return {schema:"SN-TO-COR-04-LOCAL-2",generatedAt:new Date().toISOString(),scope:"Dos ocurrencias informadas. Compara anotaciones del paquete cifrado y proyección, y el resultado de la correspondencia vigente. Sin exportar palabras, textos, códigos, glosas ni credenciales. No coteja DOCX externo ni asigna datos.",complete:out.every(r=>r.complete),cases:out}
  }
  let cor04Report=null;
  function resetCor04(){cor04Report=null;$("toCor04Status").textContent="";$("toCor04Download").hidden=true}
  $("toCor04Verify").onclick=()=>run(async()=>{
   resetCor04();const e=epoch;
   try{
    const r=await ensure(e);$("toCor04Status").textContent="Comprobando Habacuc 1:1 y 1 Juan 2:1…";
    const report=await checkCor04(r,M,L,root.SNTOOPT03,()=>guard(e));
    guard(e);cor04Report=report;$("toCor04Status").textContent=(report.complete?"Comprobación local completada":"Comprobación parcial")+" · "+report.cases.filter(x=>x.complete).length+" de 2 casos examinados.";
    $("toCor04Download").hidden=false
   }catch(err){if(e!==epoch)return;resetCor04();$("toCor04Status").textContent="No completado: "+err.message}
  });
  $("toCor04Download").onclick=()=>{
   if(!cor04Report||!unlocked()||!docVault.isUnlocked())return;
   const url=URL.createObjectURL(new Blob([JSON.stringify(cor04Report,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="SN_TO_COR_04_VERIFICACION_LOCAL.json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)
  };
  let glossReport=null;
  function resetGloss(){glossReport=null;$("toCor02Result").replaceChildren();$("toCor02Status").textContent="";$("toCor02Download").hidden=true;$("toCor021Download").hidden=true}
  function verifyGloss(inventory=false){return run(async()=>{
   resetGloss();const e=epoch;
   try{
    const r=await ensure(e);$("toCor02Status").textContent=inventory?"Inventariando expresiones inglesas pendientes…":"Comprobando cobertura de glosas orientativas…";
    const report=await root.SNTOCOR02.audit(r,M,L,root.SNTOOPT03,()=>guard(e),(n,total,id,book)=>{$("toCor02Status").textContent=n+" de "+total+" libros · "+id+" · "+title(book)},{inventory});
    guard(e);glossReport=report;const out=$("toCor02Result"),fmt=n=>n.toLocaleString("es-PE");
    for(const r of report.editions){
     const s=document.createElement("section");s.append(node("h4",M.edition(r.id).label),node("p","Registros anotados: "+fmt(r.records)));
     for(const [k,label] of [["original","Glosa española propia"],["parallel","Glosa española de edición paralela"],["oriented_original","Traducción orientativa de glosa inglesa propia"],["oriented_parallel","Traducción orientativa de glosa inglesa paralela"],["grammatical_original","Explicación gramatical propia"],["grammatical_parallel","Explicación gramatical de edición paralela"],["no_english","Sin glosa inglesa o española"],["unmapped","Glosa inglesa fuera del repertorio"],["reserved","Variantes o análisis múltiples reservados"]])s.append(node("p",label+": "+fmt(r.counts[k])));
     out.append(s)
    }
    $("toCor02Status").textContent=(report.complete?"Comprobación local completada":"Comprobación parcial")+" · "+fmt(report.catalogEntries)+" equivalencias en el repertorio · "+fmt(report.grammaticalEntries)+" notas gramaticales."+(report.catalogReady?"":" Repertorio ampliado no disponible.");
    if(inventory){
     const i=report.inventory;
     out.append(node("h4","Inventario de glosas pendientes"),node("p",fmt(i.uniqueExpressions)+" expresiones distintas · "+fmt(i.totalPending)+" registros pendientes · "+fmt(i.eligible)+" candidatos · "+fmt(i.reserved)+" registros reservados."));
     const list=document.createElement("ol");
     for(const x of i.expressions.slice(0,20))list.append(node("li",x.english+" · "+fmt(x.eligible)+" candidatos / "+fmt(x.total)+" registros"));
     out.append(node("p","Primeras 20 expresiones por frecuencia aprovechable. El archivo contiene el inventario completo."),list);
     $("toCor021Download").hidden=false
    }else $("toCor02Download").hidden=false
   }catch(err){if(e!==epoch)return;resetGloss();$("toCor02Status").textContent="No completado: "+err.message}
  })}
  $("toCor02Verify").onclick=()=>verifyGloss(false);
  $("toCor021Verify").onclick=()=>verifyGloss(true);
  function downloadGloss(inventory){
   if(!glossReport||!unlocked()||!docVault.isUnlocked())return;
   if(!!glossReport.inventory!==inventory)return;
   const url=URL.createObjectURL(new Blob([JSON.stringify(glossReport,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download=inventory?"SN_TO_COR_02_1_INVENTARIO_GLOSAS.json":"SN_TO_COR_02_GLOSAS_ES.json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)
  }
  $("toCor02Download").onclick=()=>downloadGloss(false);
  $("toCor021Download").onclick=()=>downloadGloss(true);
  root.addEventListener("pagehide",reset);
  return {reset}
 }
 root.SNTO05View={mount};
})(window);
