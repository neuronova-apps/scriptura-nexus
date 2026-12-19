"use strict";
(function(root){const api=(function viewFactory(){
 const VERSION="09.6.5-reader-cor01-1",labels={surface:"Forma original",surfaceTranslit:"Transliteración de la forma",lemma:"Lema",lemmaTranslit:"Transliteración del lema",lexicalAdditional:"Campo léxico adicional",lexicalTranslit:"Transliteración adicional",lexicalReference:"Referencia léxica",numericIndex:"Índice numérico (candidato)",translitSuperscript:"Superíndice",morph:"Morfología",morphAdditional:"Morfología adicional",strong:"Strong",louw:"Louw-Nida",root:"Raíz (clasificación histórica)",translit:"Transliteración histórica"};
 const states={exact:"Código y lema coinciden",normalized:"Coinciden sin diacríticos",multiple:"Varias entradas compatibles",different:"Lema discrepante",missing:"Código ausente del diccionario","no-lemma":"Sin lema comparable"};
 const languages={he:"Hebreo",arc:"Arameo",grc:"Griego",unknown:"Sin identificar"};
 const validCode=s=>/^[HG][1-9]\d{0,3}$/.test(s||"")&&+s.slice(1)<=(s[0]==="H"?8674:5624);
 function hydrate(p,q,a){
  if(!q||!a||q.paragraph!==p.ordinal||a.paragraph!==p.ordinal||q.nodeCount!==p.nodes.length)throw Error("Párrafo candidato incompatible");
  const nodes=new Map(p.nodes.map(n=>[n.ordinal,n])),lookup=i=>{const n=nodes.get(i);if(!n)throw Error("Referencia de nodo ausente");return n},checks=new Map(a.strongChecks.map(g=>[g.markerNode,g.states])),seen=new Set(),assigned=new Set(),reserved=new Set(q.reservedLinguisticNodes),items=[];
  if(a.proposals.length)throw Error("Este lector requiere el cotejo aceptado sin propuestas adicionales; no aplica cambios silenciosos.");
  for(const c of q.clusters)for(const g of c.groups){
   const n=lookup(g.markerNode);if(seen.has(g.markerNode)||n.role!=="ordinal-marker"||Number(n.sub[0])!==g.marker||!checks.has(g.markerNode))throw Error("Marcador o cotejo incompatible");seen.add(g.markerNode);
   const fields=g.fields.map(f=>{const n=lookup(f.node);if(assigned.has(f.node)||reserved.has(f.node)||n.lang!==f.lang||n.role==="ordinal-marker")throw Error("Referencia lingüística incompatible");assigned.add(f.node);if(f.kind==="strong"&&(!validCode(f.code)||Number(f.code.slice(1))!==Number(n.text.trim())))throw Error("Código Strong no coincide con su nodo");return {...f,text:n.text}});
   const state=checks.get(g.markerNode);if(state.length!==fields.filter(f=>f.kind==="strong").length||state.some(s=>!fields.some(f=>f.kind==="strong"&&f.node===s.node)||!Object.hasOwn(states,s.state)))throw Error("Cotejo Strong incompleto");
   const legacy=g.legacyCandidates.map(f=>({...f,text:lookup(f.node).text}));
   items.push({...g,fields,legacy,checks:state,cluster:{start:c.start,end:c.end,rule:c.rule,markers:c.groups.map(x=>x.marker),reserved:c.reservedNodes.map(lookup)}});
  }
  if(seen.size!==p.nodes.filter(n=>n.role==="ordinal-marker").length||checks.size!==seen.size)throw Error("Marcadores no conciliados");
  return {items,reserves:[...reserved].map(lookup),nodes:p.nodes,issues:q.issues};
 }
 function order(items,mode){return [...items].sort((a,b)=>mode==="numeric"?a.marker-b.marker||a.markerNode-b.markerNode:a.markerNode-b.markerNode)}
 function sourceSequence(p,spanish){return p.nodes.flatMap(n=>{if(n.role==="ordinal-marker")return [{kind:"marker",node:n.ordinal,text:n.text.trim()}];if(n.role==="relation-marker")return [{kind:"relation",node:n.ordinal,text:n.text.trim()}];if(n.role==="label-candidate"||n.role==="note-marker")return [];const s=spanish(n);return s?[{kind:"spanish",node:n.ordinal,text:s}]:[]})}
 const el=(d,p,t,s,cls)=>{const n=d.createElement(t);if(s!==undefined)n.textContent=s;if(cls)n.className=cls;if(p)p.append(n);return n};
 const value=(d,p,s,lang,cls="il-value")=>{const n=el(d,p,"span",s,cls);n.dir=["he","arc"].includes(lang)?"rtl":"auto";return n};
 function link(d,p,s,url){const a=el(d,p,"a",s,"il-code");a.href=url;return a}
 function showRaw(d,parent,nodes,title){const more=el(d,parent,"details",undefined,"il-raw");el(d,more,"summary",title+" ("+nodes.length+")");more.addEventListener("toggle",()=>{if(!more.open||more.querySelector("ol"))return;const list=el(d,more,"ol");for(const n of nodes){const li=el(d,list,"li");el(d,li,"small","#"+n.ordinal+" · "+(n.lang||"sin etiqueta")+" · "+n.role+" ");value(d,li,n.text,n.lang)}});return more}
 function render(d,parent,p,view,mode,coord,pack,U,M){
  const section=el(d,parent,"section",undefined,"il-aligned"),seq=el(d,section,"div",undefined,"il965-sequence");
  el(d,seq,"p","Español y marcadores en el orden del HTML (contexto, no alineación individual certificada).","il-note");
  const line=el(d,seq,"div",undefined,"il965-spanish");
  for(const n of sourceSequence(p,M.spanish)){if(n.kind==="spanish")line.append(d.createTextNode(n.text.replace(/\s+/gu," ")));else el(d,line,"span",n.kind==="marker"?" ["+n.text+"] ": " "+n.text+" ",n.kind==="marker"?"il965-number":"il965-relation")}
  const items=order(view.items,mode);if(!items.length)return section;
  el(d,section,"p",mode==="numeric"?"Orden numérico de los marcadores; no equivale a una edición crítica en orden original.":"Orden documental de los marcadores, tal como aparecen en el HTML.","il-note");
  const wrap=el(d,section,"div",undefined,"il-scroll");wrap.tabIndex=0;const table=el(d,wrap,"table",undefined,"il-matrix");table.dir="ltr";const body=el(d,table,"tbody"),detail=el(d,section,"div",undefined,"il-selection"),buttons=[];
  function select(item){for(const b of buttons)b.el.setAttribute("aria-pressed",String(b.item===item));detail.replaceChildren();el(d,detail,"h3","Marcador "+item.marker+" · "+(languages[item.language]||item.language));const box=el(d,detail,"section",undefined,"il-group");el(d,box,"p",item.correction?.absence&&!item.correction.missingDocumentary.length?"Campos presentes; Strong no consignado":item.complete?"Campos principales presentes":"Clasificación parcial","il-note");const grid=el(d,box,"dl",undefined,"il-fields");
   for(const kind of [...new Set(item.fields.map(f=>f.kind))]){el(d,grid,"dt",labels[kind]||kind);const dd=el(d,grid,"dd");for(const f of item.fields.filter(x=>x.kind===kind)){if(kind==="strong"){link(d,dd,f.code,U.strongHref(coord,f.code));el(d,dd,"small",states[item.checks.find(x=>x.node===f.node)?.state]||"Sin cotejo","il-state")}else value(d,dd,f.text,f.lang);el(d,dd,"small","#"+f.node,"il-muted")}}
   if(!item.fields.some(f=>f.kind==="strong"))el(d,box,"p",item.correction?.absence?"La fuente no consigna un Strong independiente para este marcador.":"Sin Strong identificado; evidencia insuficiente.","il-note");if(item.correction?.complements.length){const sup=el(d,box,"details");el(d,sup,"summary","Información lingüística complementaria");for(const f of item.correction.complements){const a=el(d,sup,"p");el(d,a,"strong",(labels[f.kind]||f.kind)+": ");if(f.kind==="strong")link(d,a,f.code,U.strongHref(coord,f.code));else value(d,a,f.value,undefined);el(d,a,"small"," · "+(f.referenceOnly?"Referencia comparativa":f.origin==="derived"?"Romanización grafemática generada (no documental)":["COR-05.3.2","COR-05.3.3.1"].includes(f.provenance)&&f.origin==="internal"?"Complemento cotejado en el interlineal":"Complemento de otra edición")+" · "+[...new Set(f.sources.map(s=>s.edition))].join(", ")+(f.system?" · "+f.system:""),"il-state");if(f.note)el(d,sup,"p",f.note,"il-note")}}
   for(const f of item.fields.filter(f=>f.kind==="strong")){const entries=pack?.entries?.[f.code];if(entries?.length){const more=el(d,box,"details",undefined,"il-definition");el(d,more,"summary","Definiciones "+f.code+" · "+entries.length+" entrada(s)");more.addEventListener("toggle",()=>{if(!more.open||more.querySelector("article"))return;for(const e of entries){const a=el(d,more,"article",undefined,"il-entry");value(d,a,e.lemma,item.language);el(d,a,"p",e.text)}el(d,more,"small","Strong español, Editorial Caribe (2002). No determina el sentido contextual.")})}}
   el(d,box,"p","Grupo documental: marcadores "+item.cluster.markers.join(", ")+" · regla "+item.cluster.rule,"il-note");
   showRaw(d,box,item.cluster.reserved,"Campos del grupo en reserva (no asignados individualmente)");
   const old=el(d,box,"details");el(d,old,"summary","Comparar clasificación histórica");if(!item.legacy.length)el(d,old,"p","Sin campos principales históricos.");else{const l=el(d,old,"ul");for(const f of item.legacy){const li=el(d,l,"li");el(d,li,"small",(labels[f.kind]||f.kind)+" · #"+f.node+" ");value(d,li,f.code||f.text,undefined)}}el(d,old,"p","La clasificación histórica no es una referencia de verdad.","il-note");
  }
  for(const [kind,label] of [["marker","Marcador"],["surface","Forma original"],["surfaceTranslit","Transliteración"],["lemma","Lema"],["lemmaTranslit","Translit. del lema"],["morph","Morfología"],["strong","Strong"],["louw","Louw-Nida"],["state","Estado"]]){
   const tr=el(d,body,"tr",undefined,"il-row-"+kind);const th=el(d,tr,"th",label);th.scope="row";
   for(const item of items){const td=el(d,tr,"td");if(kind==="marker"||kind==="surface"){const b=el(d,td,"button",undefined,kind==="surface"?"il-word":"il-cell-button");b.type="button";b.setAttribute("aria-pressed","false");b.onclick=()=>select(item);buttons.push({el:b,item});if(kind==="marker")b.textContent=String(item.marker);else{const fs=item.fields.filter(f=>f.kind==="surface");if(!fs.length)b.textContent="—";for(const f of fs)value(d,b,f.text,f.lang)}continue}
    if(kind==="state"){el(d,td,"small",item.correction?.absence&&!item.correction.missingDocumentary.length?"Strong no consignado":item.complete?"Completo":"Parcial","il-state");if(item.cluster.markers.length>1)el(d,td,"small","Grupo "+item.cluster.markers.join(" / "),"il-relation");continue}
    const fs=item.fields.filter(f=>f.kind===kind||(kind==="morph"&&f.kind==="morphAdditional"));if(!fs.length){const cs=(item.correction?.complements||[]).filter(f=>f.kind===kind&&!f.referenceOnly);if(cs.length){for(const f of cs){if(kind==="strong")link(d,td,f.code,U.strongHref(coord,f.code));else value(d,td,f.value,undefined);el(d,td,"small",(f.origin==="derived"?"Romanización grafemática generada · ":"Complemento · ")+[...new Set(f.sources.map(s=>s.edition))].join(", "),"il-relation")}}else el(d,td,"span",kind==="strong"&&item.correction?.absence?"No consignado":"—","il-empty");continue}for(const f of fs){if(kind==="strong"){link(d,td,f.code,U.strongHref(coord,f.code));el(d,td,"small",states[item.checks.find(s=>s.node===f.node)?.state]||"Sin cotejo","il-relation")}else value(d,td,f.text,f.lang)}
   }
  }
  section.append(detail);el(d,detail,"p","Selecciona una forma original o su marcador para consultar todos los atributos y las definiciones.","il-note");
  showRaw(d,section,view.reserves,"Reservas lingüísticas del párrafo");showRaw(d,section,view.nodes,"Secuencia original íntegra de nodos");return section;
 }
 return {VERSION,hydrate,order,sourceSequence,render,states,labels};
})();if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA0965=api})(globalThis);


