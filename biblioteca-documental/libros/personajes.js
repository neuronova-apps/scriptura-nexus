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
 root.SNBDACharacters={select,match};
})(window);
