"use strict";
(function(root){
 const fold=s=>String(s??"").normalize("NFKD").replace(/\p{M}/gu,"").toLocaleLowerCase("es");
 function validate(p){
  if(p?.schema!=="SN-BDA-STRONG-ES-1"||p.edition!=="Nueva concordancia Strong exhaustiva, Editorial Caribe (2002)"||!["partial-review","reviewed"].includes(p.status)||!p.entries||typeof p.entries!=="object"||Array.isArray(p.entries)||!Array.isArray(p.sources))throw Error("Selecciona un paquete de la edición española.");
  const entries=Object.entries(p.entries),counts={H:0,G:0};
  if(!entries.length||entries.length>14194)throw Error("Colección fuera del alcance de esta edición.");
  for(const [k,vs] of entries){if(!/^[HG][1-9]\d{0,3}$/.test(k)||+k.slice(1)>(k[0]==="H"?8674:5624)||!Array.isArray(vs)||!vs.length||vs.length>10||vs.some(v=>typeof v.lemma!=="string"||typeof v.text!=="string"||!v.text.trim()||v.text.length>50000))throw Error("Una entrada del diccionario no es válida.");counts[k[0]]++}
  if(p.counts?.H!==counts.H||p.counts?.G!==counts.G)throw Error("El recuento del diccionario no coincide.");
  if(p.status==="reviewed"&&(counts.H!==8672||counts.G!==5522))throw Error("La colección revisada debe estar completa.");
  return p
 }
 function search(p,term,lang){const q=fold(term.trim()),code=/^([hg])?\s*0*(\d+)$/i.exec(term.trim());if(!q)return [];
 return Object.entries(p.entries).filter(([k,vs])=>(lang==="all"||lang===k[0])&&(code?(!code[1]||k[0]===code[1].toUpperCase())&&+k.slice(1)===+code[2]:vs.some(v=>fold(v.lemma+" "+v.text).includes(q)))).sort((a,b)=>a[0][0].localeCompare(b[0][0])||+a[0].slice(1)-+b[0].slice(1))}
 root.SNStrongES={validate,search};
})(typeof window==="undefined"?globalThis:window);
