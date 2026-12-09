"use strict";
(function(root){
 const M=root.SNBDADocs;
 // Selección de subárboles de encabezados reales; no extracción de entidades ni inferencia de parentescos.
 function select(text,kind){
  const parts=M.sections(text),heads=parts.sections.map(s=>({...s,level:/^ {0,3}(#{1,6})\s+/.exec(parts.lines[s.start])?.[1].length||0})).filter(s=>s.level>=2),out=[];
  for(let i=0;i<heads.length;i++){
   const h=heads[i],t=M.fold(h.title);
   const family=/\bgenealog|\bparentesco|\brelaciones familiares\b|\blinajes?\b|\bdescendencia\b/.test(t);
   const people=/\bpersonajes?\b|\bpersonas\b|\bentidades biblicas\b|\bcolaboradores\b/.test(t);
   const continuity=kind==="block"&&/\bcontinuidad\b/.test(t)&&/\b(familiar|dinastica|genealogica|narrativa)\b/.test(t);
   if(!family&&!people&&!continuity)continue;
   if(out.some(s=>h.start>=s.start&&h.start<s.end))continue;
   let end=parts.lines.length;for(let j=i+1;j<heads.length;j++){if(heads[j].level<=h.level){end=heads[j].start;break}}
   // Terminar también ante un nuevo encabezado de nivel 1.
   for(const s of parts.sections){if(s.start>h.start&&s.start<end&&/^ {0,3}#\s+/.test(parts.lines[s.start])){end=s.start;break}}
   out.push({title:h.title,start:h.start,end,category:family&&people?"mixto":family?"genealogias":people?"personajes":"continuidad",lines:parts.lines.slice(h.start,end)});
  }
  return out;
 }
 function match(section,q){if(!q.trim())return {total:0,found:[]};const r=M.search(section.lines.join("\n"),q,3);return {total:r.total,found:r.found.map(x=>({...x,line:x.line+section.start}))}}

 function fichas(section,q=""){
  const MD=root.SNBDAMarkdown,lines=section.lines,out=[],term=M.fold(q.trim());let heading=section.title;
  if(!MD)return out;
  for(let i=0;i<lines.length;i++){
   const h=/^ {0,3}#{1,6}\s+(.+)$/.exec(lines[i]);if(h){heading=h[1];continue}
   if(!MD.isTable(lines[i],lines[i+1]))continue;
   const headers=MD.cells(lines[i]),keys=headers.map(x=>M.fold(x)),idx=keys.findIndex(x=>/^(?:nombre|personaje|persona historica|persona|entidad)(?:\b|$)/.test(x));if(idx<0)continue;
   let j=i+2;for(;j<lines.length&&lines[j].trim()&&lines[j].includes("|");j++){const values=MD.cells(lines[j]);if(values.length!==headers.length)break;const name=values[idx];if(!name||term&&!M.fold(name).includes(term))continue;
    const context=M.fold(heading+" "+section.title+" "+headers.join(" ")+" "+values.join(" "));
    const classification=/hipotes|candidatos?|no (?:confirmad|identificad)|anonim[oa]|inciert|discutid|posible|tradicion/.test(context)?"Identificación o relación con reserva; consulta el texto original":"Registro documental (sin dictamen automático)";
    const references=values.filter((_,k)=>/referenc|pasaje|texto biblico|base biblica/.test(keys[k])).flatMap(v=>root.SNBDAReferences?.refs(v)||[]);
    out.push({name,fields:headers.map((label,k)=>({label,value:values[k]})),classification,heading,line:section.start+j+1,references});
   }i=j-1;
  }return out
 }
 root.SNBDACharacters={select,match,fichas};
})(window);
