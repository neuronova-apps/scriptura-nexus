"use strict";
(function(root){
 const cat=root.SNBDADocsCatalog, enc=new TextEncoder(),dec=new TextDecoder("utf-8",{fatal:true});
 const sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",b)),x=>x.toString(16).padStart(2,"0")).join("");
 const byId=new Map(cat.records.map(r=>[r.identity,r])),byHash=new Map(cat.records.filter(r=>r.source).map(r=>[r.source.sha256,r]));
 function identify(hash,size){const r=byHash.get(hash);return r&&r.source.bytes===size?r:null}
 async function validate(bytes,identity){const hash=await sha(bytes),r=identify(hash,bytes.length);if(!r||r.identity!==identity)throw Error("Documento distinto del respaldo sellado RSP-05");const text=dec.decode(bytes);if(!text.trim())throw Error("Documento vacío");return {record:r,text,hash}}
 const fold=s=>s.normalize("NFD").replace(/\p{M}/gu,"").toLocaleLowerCase("es");
 function sections(text){
  const lines=text.split(/\r?\n/),out=[];let start=0,title="Inicio y metadatos",fence=null;
  for(let i=0;i<lines.length;i++){
   const line=lines[i],f=/^\s{0,3}(`{3,}|~{3,})/.exec(line);
   if(f){const mark=f[1];if(!fence)fence=mark;else if(mark[0]===fence[0]&&mark.length>=fence.length)fence=null;continue}
   const h=!fence&&/^ {0,3}(#{1,6})\s+(.+)$/.exec(line);
   if(h){if(i>start)out.push({title,start,end:i});start=i;title=h[2].trim()}
  }
  if(start<lines.length)out.push({title,start,end:lines.length});
  return {lines,sections:out};
 }
 function search(text,q,limit=30){const query=fold(q.trim());if(query.length<2)throw Error("Escribe al menos dos caracteres");let total=0;const found=[];text.split(/\r?\n/).forEach((line,i)=>{if(fold(line).includes(query)){total++;if(found.length<limit)found.push({line:i+1,text:line})}});return {total,found}}
 root.SNBDADocs={cat,byId,identify,validate,sha,sections,search,fold};
})(window);
