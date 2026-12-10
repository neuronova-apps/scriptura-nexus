"use strict";
(function(root){
 const VERSION="09.5-ui-3",codes=new Set("GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV".split(" "));
 function coordinate(c){const m=/^([A-Z0-9]{3})\.([1-9]\d{0,2})\.([1-9]\d{0,2}[a-z]?)$/.exec(String(c||""));return m&&codes.has(m[1])?{book:m[1],chapter:m[2],verse:m[3],id:m[0]}:null}
 function validStrong(c){const m=/^([HG])([1-9]\d{0,3})$/.exec(String(c||""));return !!m&&Number(m[2])<=(m[1]==="H"?8674:5624)}
 function hash(c){const p=coordinate(c);return p?"#"+new URLSearchParams({pasaje:p.id}).toString():""}
 function readerHref(c){const p=coordinate(c);return p?"../#"+new URLSearchParams({edicion:"LBLA",libro:p.book,capitulo:p.chapter,inicio:p.verse,fin:p.verse}):"../"}
 function strongHref(c,code){const p=coordinate(c),q=new URLSearchParams();if(validStrong(code))q.set("buscar",code);if(p)q.set("pasaje",p.id);return "../strong/"+(q.size?"#"+q:"")}
 const primary=["surface","lemma","translit","morph","strong","louw"],labels={surface:"Forma",lemma:"Lema",translit:"Transliteración",morph:"Morfología",strong:"Strong",louw:"Louw-Nida"};
 function organize(a){
  const fields=a.fields.map((f,index)=>({...f,index})),buckets=primary.map(kind=>({kind,fields:fields.filter(f=>f.kind===kind)})).filter(x=>x.fields.length);
  return {fields,buckets,auxiliary:fields.filter(f=>!primary.includes(f.kind)),unassigned:fields.filter(f=>f.kind==="script"),script:a.script}
 }
 const states={exact:"Coincidencia exacta",normalized:"Coincidencia sin diacríticos",multiple:"Varias entradas",different:"Lema diferente o no comparable",missing:"Código no disponible en Strong español","no-dictionary":"Strong español no recuperado","no-lemma":"Lema no comparable"};
 function node(doc,p,t,s,cls){const n=doc.createElement(t);if(s!==undefined)n.textContent=s;if(cls)n.className=cls;if(p)p.append(n);return n}
 function textField(doc,p,f){const s=node(doc,p,"span",f.text,"il-value");s.dir=f.lang==="he"||f.lang==="arc"?"rtl":"auto";return s}
 function link(doc,p,label,href){const a=node(doc,p,"a",label);a.href=href;return a}
 function renderGroup(doc,parent,marker,classified,matches,pack,coord,fullLabels){
  const view=organize(classified),card=node(doc,parent,"section",undefined,"il-group"),header=node(doc,card,"div",undefined,"il-group-head");
  node(doc,header,"span","Marcador "+(marker||"sin número"),"il-marker");
  const original=view.buckets.find(x=>x.kind==="surface");
  const headline=node(doc,header,"div",undefined,"il-original");
  if(original)for(const f of original.fields)textField(doc,headline,f);
  else if(view.unassigned.length){node(doc,headline,"small","Escritura sin función asignada");for(const f of view.unassigned)textField(doc,headline,f)}
  else node(doc,headline,"small","Forma no identificada");
  const grid=node(doc,card,"dl",undefined,"il-fields");
  for(const b of view.buckets){if(b.kind==="surface"||b.kind==="strong")continue;
   node(doc,grid,"dt",labels[b.kind]);const dd=node(doc,grid,"dd");
   // Display identical repeated values once in the compact view; preserve every occurrence in original order below.
   const seen=new Set();for(const f of b.fields){const key=f.lang+"|"+f.text;if(!seen.has(key)){textField(doc,dd,f);seen.add(key)}}
  }
  const strong=view.buckets.find(x=>x.kind==="strong");
  if(strong)for(const f of strong.fields){
   const panel=node(doc,card,"div",undefined,"il-strong"),line=node(doc,panel,"div",undefined,"il-strong-line");
   if(!validStrong(f.code)){node(doc,line,"span","Código sin asignar: "+f.text);continue}
   link(doc,line,f.code,strongHref(coord,f.code)).className="il-code";
   const match=matches.find(m=>m.ordinal===f.ordinal);
   node(doc,line,"span",states[match?.state]||"Cotejo no disponible","il-state");
   const entries=pack&&Object.hasOwn(pack.entries,f.code)?pack.entries[f.code]:null;
   if(entries?.length){const more=node(doc,panel,"details",undefined,"il-definition");node(doc,more,"summary","Definición en español ("+entries.length+(entries.length===1?" entrada)":" entradas)"));const body=node(doc,more,"div");
    // Populate only when opened, using textContent. Multiple dictionary entries are not merged.
    more.addEventListener("toggle",()=>{if(!more.open||body.childNodes.length)return;for(const v of entries){const entry=node(doc,body,"div",undefined,"il-entry");const lemma=node(doc,entry,"strong",v.lemma||"Lema no consignado");lemma.dir="auto";node(doc,entry,"p",v.text)}node(doc,body,"small","Fuente: Strong español, Editorial Caribe (2002). Consulta por código candidato; no determina por sí sola el sentido contextual.")});
    link(doc,panel,"Abrir ficha completa de Strong",strongHref(coord,f.code));
   }else if(!pack)link(doc,panel,"Recuperar Strong español",strongHref(coord,f.code));
   else link(doc,panel,"Consultar ficha de referencia",strongHref(coord,f.code));
  }else node(doc,card,"p","Sin código Strong identificado. No implica ausencia de significado.","il-muted");
  const raw=node(doc,card,"details",undefined,"il-raw");node(doc,raw,"summary","Campos originales y reservas ("+view.fields.length+")");const list=node(doc,raw,"ol");
  for(const f of view.fields){const li=node(doc,list,"li");node(doc,li,"small",(fullLabels[f.kind]||"Campo sin asignar")+": ");textField(doc,li,f)}
  if(!view.fields.length)node(doc,raw,"p","Marcador sin campos asociados en el perfil actual.");
  return card
 }

 // Presentation only: the source order and candidate classifications remain unchanged.
 function nearby(row,groups,spanish){
  function gap(i){
   const g=groups[i],previous=groups[i-1],from=previous?Math.max(previous.marker,...previous.sourceOrdinals)+1:0;
   const nodes=row.nodes.slice(from,g.marker),relations=nodes.filter(n=>n.role==="relation-marker").map(n=>n.text.trim());
   // Keep Spanish source text visible, retaining directional markers in their source position.
   // A relationship marker or an adjacent unglossed group is uncertainty, not missing text.
   const clean=n=>n.role==="relation-marker"||n.role==="ordinal-marker"||n.role==="label-candidate"||n.role==="note-marker"||n.sup?.length?"":spanish(n);
   const compact=s=>s.replace(/\s+/g," ").trim();
   const text=compact(nodes.map(clean).join(""));
   const display=compact(nodes.map(n=>n.role==="relation-marker"?" "+n.text.trim()+" ":clean(n)).join(""));
   return {text:/\p{L}/u.test(text)?text:"",display,relations}
  }
  const gaps=groups.map((_,i)=>gap(i));
  return gaps.map((g,i)=>{
   const next=gaps[i+1],shared=!!next&&!next.text&&!next.relations.length;
   return {text:g.text,nearby:g.text,display:g.text?g.display:"",relations:g.relations,shared,qualified:!!g.relations.length||shared}
  })
 }
 const lines=[["surface","Forma original"],["translit","Transliteración"],["spanish","Español próximo"],["lemma","Lema"],["morph","Morfología"],["strong","Strong"],["louw","Louw-Nida"]];
 function renderInterlinear(doc,parent,row,groups,spanish,classify,evaluate,pack,coord,fullLabels){
  const refs=nearby(row,groups,spanish),items=groups.map((g,i)=>{const a=classify(g),marker=row.nodes[g.marker]?.text.trim()||String(i+1);return {g,a,marker,view:organize(a),matches:evaluate(a,pack),near:refs[i]}});
  if(!items.length)return null;
  const section=node(doc,parent,"section",undefined,"il-aligned");
  node(doc,section,"p","Orden de la fuente · Desliza horizontalmente. Selecciona una forma o un marcador para ampliar.","il-note");
  const wrap=node(doc,section,"div",undefined,"il-scroll");wrap.tabIndex=0;wrap.setAttribute("aria-label","Interlineal por columnas; desplazamiento horizontal");
  const table=node(doc,wrap,"table",undefined,"il-matrix");table.dir="ltr";
  const body=node(doc,table,"tbody"),details=node(doc,section,"div",undefined,"il-selection"),buttons=[];
  function choose(i){for(const b of buttons)b.button.setAttribute("aria-pressed",String(b.index===i));details.replaceChildren();const x=items[i];node(doc,details,"h3","Detalle del marcador "+x.marker);renderGroup(doc,details,x.marker,x.a,x.matches,pack,coord,fullLabels);if(x.near.text)node(doc,details,"p","Español próximo en la fuente: "+x.near.display,"il-note");if(x.near.relations.length)node(doc,details,"p","La fuente conserva una relación gráfica; su alcance lingüístico no está certificado.","il-note");if(x.near.shared)node(doc,details,"p","El marcador siguiente no tiene segmento español propio antes de su forma; el texto próximo se conserva sin afirmar equivalencia individual.","il-note");if(!x.near.text)node(doc,details,"p","No hay segmento español independiente antes de este marcador. No se agrega una traducción inferida.","il-note")}
  for(const [kind,label] of [["marker","Marcador"],...lines]){
   if(kind==="louw"&&!items.some(x=>x.view.buckets.some(b=>b.kind==="louw")))continue;
   const tr=node(doc,body,"tr",undefined,"il-row-"+kind),th=node(doc,tr,"th",label);th.scope="row";
   for(let i=0;i<items.length;i++){const x=items[i],td=node(doc,tr,"td"),bucket=x.view.buckets.find(b=>b.kind===kind);
    if(kind==="marker"){const b=node(doc,td,"button",x.marker,"il-cell-button");b.type="button";b.setAttribute("aria-pressed","false");b.onclick=()=>choose(i);buttons.push({button:b,index:i});continue}
    if(kind==="spanish"){if(x.near.text){node(doc,td,"span",x.near.display,"il-spanish");if(x.near.qualified)node(doc,td,"small",x.near.relations.length?"Relación en fuente":"Vínculo no individualizado","il-relation")}else{node(doc,td,"span","—","il-empty");if(x.near.relations.length)node(doc,td,"small",x.near.relations.join(" "),"il-relation")}continue}
    if(kind==="surface"){const b=node(doc,td,"button",undefined,"il-word");b.type="button";b.setAttribute("aria-pressed","false");b.onclick=()=>choose(i);buttons.push({button:b,index:i});if(bucket){for(const field of bucket.fields)textField(doc,b,field)}else if(x.view.unassigned.length){for(const field of x.view.unassigned)textField(doc,b,field);node(doc,b,"small","Sin asignar","il-empty")}else node(doc,b,"span","—","il-empty");continue}
    if(!bucket){node(doc,td,"span","—","il-empty");continue}
    const seen=new Set();
    for(const field of bucket.fields){
     const k=field.lang+"|"+field.text;if(seen.has(k))continue;seen.add(k);
     if(kind==="strong"&&validStrong(field.code)){const a=link(doc,td,field.code,strongHref(coord,field.code));a.className="il-code";const match=x.matches.find(m=>m.ordinal===field.ordinal);a.title=states[match?.state]||"Cotejo no disponible"}
     else textField(doc,td,field)
    }
   }
  }
  // Move the detail below the full table rather than inserting expandable columns.
  section.append(details);node(doc,details,"p","Selecciona una palabra original o su número para ver definición, cotejo y campos completos.","il-note");
  return section
 }
 const api={VERSION,coordinate,validStrong,hash,readerHref,strongHref,organize,renderGroup,nearby,renderInterlinear};if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA09View=api;
})(globalThis);
