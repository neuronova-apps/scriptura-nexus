"use strict";
(function(root){
 const VERSION="09.5-ui-1",codes=new Set("GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV".split(" "));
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
 const api={VERSION,coordinate,validStrong,hash,readerHref,strongHref,organize,renderGroup};if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA09View=api;
})(globalThis);
