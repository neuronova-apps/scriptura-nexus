"use strict";
(function(root){
 const fold=s=>String(s??"").normalize("NFD").replace(/\p{M}/gu,"").toLocaleLowerCase("es").replace(/[ʼʻʾʿ‘’']/g,"");
 function search(entries,term,language="all"){
  const raw=term.trim(),q=fold(raw);
  if(!q)return [];
  const code=/^([hg])?\s*0*(\d+)$/i.exec(raw);
  return entries.filter(([key,v])=>{
   if(language!=="all"&&!key.startsWith(language))return false;
   if(code)return (!code[1]||key[0]===code[1].toUpperCase())&&Number(key.slice(1))===Number(code[2]);
   return [v.lemma,v.xlit,v.translit,v.pron,v.strongs_def,v.derivation,v.kjv_def].some(s=>fold(s).includes(q));
  }).sort((a,b)=>a[0][0].localeCompare(b[0][0])||Number(a[0].slice(1))-Number(b[0].slice(1)));
 }
 root.SNBDAStrong={fold,search};
})(typeof window==="undefined"?globalThis:window);
