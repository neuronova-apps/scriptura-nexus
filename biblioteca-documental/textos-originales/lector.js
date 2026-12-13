"use strict";
(function(root){
 const OT="GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL".split(" ");
 const NT="MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV".split(" ");
 const editions=Object.freeze([
 {id:"TAHOT",label:"TAHOT · texto hebreo amalgamado",language:"he",dir:"paquetes/tahot",books:OT},
 {id:"HEB_OT_PLUS",label:"Hebrew OT+",language:"he",dir:"paquetes_restringidos/hebrew_ot_plus",books:OT},
 {id:"GRK_OT_PLUS",label:"Greek OT+ · Septuaginta",language:"gr",dir:"paquetes_restringidos/greek_ot_plus",books:OT},
 {id:"TAGNT",label:"TAGNT · texto griego amalgamado",language:"gr",dir:"paquetes/tagnt",books:NT},
 {id:"GRK_NT_WH_PLUS",label:"Greek NT WH+",language:"gr",dir:"paquetes_restringidos/greek_nt_wh_plus",books:NT}
 ].map(e=>Object.freeze({...e,books:Object.freeze([...e.books])})));
 function need(v,msg){if(!v)throw Error(msg)}
 const label=x=>typeof x==="string"||typeof x==="number"?String(x).trim():"";
 function edition(id){const e=editions.find(x=>x.id===id);need(e,"Edición original no reconocida");return e}
 function books(reader,e){const paths=new Set(reader.list().map(r=>r.path.replace(/\.gz$/,"")));const found=e.books.filter(b=>paths.has(e.dir+"/"+b+".json"));need(found.length===e.books.length,"Inventario de libros no conforme: "+e.id);return found}
 // Una marca literal de omisión no es texto bíblico. No deducir una
 // omisión solo por carecer de tokens, ni por una coordenada conocida.
 function omissionMarker(value){
  const s=label(value);return /^(?:OMIT|OMITTED|OMISSION|OMISION|OMISIÓN|OMITIDO|OMIT_MARKER|EDITORIAL_OMISSION|VERSE_OMITTED)$/i.test(s.replace(/^(?:\[|\(|<)\s*|\s*(?:\]|\)|>)$/g,""))
 }
 function normalizeBook(data,book){
  need(OT.includes(book)||NT.includes(book),"Libro no reconocido");
  const chapters=new Map(),ids=new Set();let count=0;
  // El esquema 1.0.0 identifica los registros por los campos de coordenada.
  // Se admiten contenedores por libro, capítulo o versículo, sin deducir etiquetas de claves.
  const pending=[data];
  while(pending.length){
   const x=pending.pop();if(!x||typeof x!=="object")continue;
   if(Object.hasOwn(x,"chapter_orig")&&Object.hasOwn(x,"verse_orig")&&Object.hasOwn(x,"verse_id")){
    const id=label(x.verse_id),ch=label(x.chapter_orig),v=label(x.verse_orig),b=label(x.book);
    need(id&&ch&&v&&b.toUpperCase()===book,"Coordenada original no conforme en "+book);
    need(!ids.has(id),"Identificador repetido en "+book);ids.add(id);
    need(Array.isArray(x.tokens),"Registro sin tokens en "+book);
    const state=label(x.status);
    let text=typeof x.text_nfc==="string"&&x.text_nfc.trim()?x.text_nfc:typeof x.text_original==="string"?x.text_original:"";
    const omitted=omissionMarker(state)||(omissionMarker(text)&&!x.tokens.some(t=>/[\p{Script=Greek}\p{Script=Hebrew}]/u.test(label(t?.surface_nfc)||label(t?.surface_form))));
    // No reconstruir texto a partir de tokens ni convertir variantes en texto principal.
    need(typeof x.text_nfc==="string"||typeof x.text_original==="string"||omitted,"Campo de texto no reconocido en "+book);
    const row=Object.freeze({id,chapter:ch,verse:v,text,status:state,omitted,tokens:x.tokens});
    if(!chapters.has(ch))chapters.set(ch,[]);chapters.get(ch).push(row);count++;continue;
   }
   const children=Array.isArray(x)?x:Object.values(x);
   for(let i=children.length-1;i>=0;i--)if(children[i]&&typeof children[i]==="object")pending.push(children[i]);
  }
  need(count>0,"No se localizaron versículos con el esquema 1.0.0 en "+book);
  return {book,chapters,count}
 }
 async function load(reader,id,book){const e=edition(id);need(e.books.includes(book),"Libro fuera del alcance de esta edición");return normalizeBook(await reader.json(e.dir+"/"+book+".json"),book)}
 function labels(rows){return [...new Set(rows.map(r=>r.verse))]}
 function select(rows,first="",last=""){
  need(Array.isArray(rows),"Capítulo no disponible");if(!first&&!last)return rows;
  need(first,"Selecciona primero el versículo inicial");
  const i=rows.findIndex(r=>r.verse===first);need(i>=0,"Versículo inicial no disponible");
  if(!last)return rows.filter(r=>r.verse===first);
  let j=-1;for(let k=i;k<rows.length;k++)if(rows[k].verse===last)j=k;
  need(j>=i,"El versículo final debe pertenecer al rango posterior");return rows.slice(i,j+1)
 }
 const api={editions,edition,books,normalizeBook,load,labels,select,omissionMarker};
 if(typeof module==="object"&&module.exports)module.exports=api;else root.SNTO05=api
})(globalThis);
