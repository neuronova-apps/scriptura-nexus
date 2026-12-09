"use strict";
(function(root){
 const fold=s=>String(s??"").normalize("NFKD").replace(/\p{M}/gu,"").toLocaleLowerCase("es");
 // Inventario acreditado VER-01 / VER-05, no catálogo de STEP.
 const absences=Object.freeze(["H3400","H4187","G1685"]);
 function disposition(code){const m=/^([HG])([1-9]\d{0,3})$/.exec(code);if(!m||+m[2]>(m[1]==="H"?8674:5624))return "outside";if(absences.includes(code))return "edition-absence";if(m[1]==="G"&&+m[2]===2717)return "editorial-note";if(m[1]==="G"&&+m[2]>=3203&&+m[2]<=3302)return "unassigned";return "expected"}
 function expectedCodes(prefix){if(!["H","G"].includes(prefix))return [];return Array.from({length:prefix==="H"?8674:5624},(_,i)=>prefix+(i+1)).filter(k=>disposition(k)==="expected")}
 function editionCoverage(pack,prefix){const expected=expectedCodes(prefix),entries=pack?.entries||{},present=expected.filter(k=>Object.hasOwn(entries,k)),missing=expected.filter(k=>!Object.hasOwn(entries,k)),extra=Object.keys(entries).filter(k=>k[0]===prefix&&disposition(k)!=="expected");return {expected:expected.length,present:present.length,missing,extra,percent:expected.length?present.length*100/expected.length:0,complete:expected.length>0&&!missing.length&&!extra.length}}
 function validate(p){
  if(p?.schema!=="SN-BDA-STRONG-ES-1"||p.edition!=="Nueva concordancia Strong exhaustiva, Editorial Caribe (2002)"||!["partial-review","reviewed"].includes(p.status)||!p.entries||typeof p.entries!=="object"||Array.isArray(p.entries)||!Array.isArray(p.sources))throw Error("Selecciona un paquete de la edición española.");
  const entries=Object.entries(p.entries),counts={H:0,G:0};
  if(!entries.length||entries.length>14194)throw Error("Colección fuera del alcance de esta edición.");
  for(const [k,vs] of entries){if(!/^[HG][1-9]\d{0,3}$/.test(k)||+k.slice(1)>(k[0]==="H"?8674:5624)||!Array.isArray(vs)||!vs.length||vs.length>10||vs.some(v=>typeof v.lemma!=="string"||typeof v.text!=="string"||!v.text.trim()||v.text.length>50000))throw Error("Una entrada del diccionario no es válida.");counts[k[0]]++}
  if(p.counts?.H!==counts.H||p.counts?.G!==counts.G)throw Error("El recuento del diccionario no coincide.");
  if(p.status==="reviewed"&&(!editionCoverage(p,"H").complete||!editionCoverage(p,"G").complete))throw Error("La colección revisada debe estar completa.");
  return p
 }
 function search(p,term,lang){const q=fold(term.trim()),code=/^([hg])?\s*0*(\d+)$/i.exec(term.trim());if(!q)return [];
 return Object.entries(p.entries).filter(([k,vs])=>(lang==="all"||lang===k[0])&&(code?(!code[1]||k[0]===code[1].toUpperCase())&&+k.slice(1)===+code[2]:vs.some(v=>fold(v.lemma+" "+v.text).includes(q)))).sort((a,b)=>a[0][0].localeCompare(b[0][0])||+a[0].slice(1)-+b[0].slice(1))}
 root.SNStrongES={validate,search,disposition,expectedCodes,editionCoverage,absences};
})(typeof window==="undefined"?globalThis:window);
