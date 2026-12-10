"use strict";
(function(root){
 const make=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e};
 function cells(line){const v=line.trim().replace(/^\|/,"").replace(/\|$/,"");return v.split(/(?<!\\)\|/).map(x=>x.trim().replace(/\\\|/g,"|"))}
 function isTable(line,next){return line.includes("|")&&next&&next.includes("|")&&cells(next).every(x=>/^:?-{3,}:?$/.test(x))&&cells(line).length===cells(next).length}
 function inline(el,source){
  // No HTML, URLs activas ni atributos provenientes del documento.
  const re=/(\x60[^\x60]+\x60|\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g;let at=0;
  for(const m of source.matchAll(re)){el.append(document.createTextNode(source.slice(at,m.index)));const s=m[0],n=s.startsWith("**")?2:1;el.append(make(s[0]==="\x60"?"code":n===2?"strong":"em",s.slice(n,-n)));at=m.index+s.length}
  el.append(document.createTextNode(source.slice(at)));return el;
 }
 function technicalField(label){const key=String(label).normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[*`]/g,"").trim().toLowerCase();return /^(?:ids?(?:\b|_)|identificadores?\b|codigo interno\b|codigo de registro\b|sha[- ]?256\b|huella (?:digital|sha)\b|trazabilidad\b|lineas? (?:de origen|originales|del archivo)\b|archivo (?:original|fuente)\b)/.test(key)}
 // Only recognize a delimited initial metadata header, never an ordinary body section.
 function metadataRange(lines){
  const first=lines.findIndex(s=>s.replace(/^\uFEFF/,"").trim()!=="");
  if(first<0||lines[first].replace(/^\uFEFF/,"").trim()!=="---")return null;
  const known=new Set(["resource_id","collection_id","resource_type","document_id","book_id","book_code","canonical_book","canonical_members","version","origin_version","base_version","review_stage","language","primary_edition_reference","status","scope","prepared","updated"]);
  const keys=new Set();let identity=false;
  for(let i=first+1;i<lines.length;i++){
   const line=lines[i];if(/^(?:---|\.\.\.)\s*$/.test(line))return identity&&keys.size>=2?{start:first,end:i+1}:null;
   if(!line.trim()||/^\s*#(?:\s|$)/.test(line)&&!/^#{1,6}\s+\S/.test(line))continue;
   const m=/^([A-Za-z][A-Za-z0-9_-]*):(?:\s|$)/.exec(line);
   if(m){const k=m[1].toLowerCase();if(known.has(k))keys.add(k);if(["resource_id","collection_id","resource_type","document_id","book_id","book_code","canonical_book","review_stage"].includes(k))identity=true;continue}
   if(/^\s+(?:\S|$)/.test(line)||/^-\s+\S/.test(line))continue;
   // A title, ordinary prose or malformed header is not metadata.
   return null;
  }
  return null
 }
 function readerSections(parts){
  const meta=metadataRange(parts.lines);
  return parts.sections.flatMap(s=>{
   if(s.title!=="Inicio y metadatos")return [s];
   const start=meta?Math.max(s.start,meta.end):s.start;
   if(start>=s.end||!parts.lines.slice(start,s.end).some(line=>line.trim()))return [];
   return [{...s,title:"Inicio",start}];
  })
 }
 function readableLines(lines){
  const out=lines.slice(),meta=metadataRange(lines);
  if(meta)out.fill("",meta.start,meta.end);
  const join=values=>"| "+values.map(v=>v.replace(/\|/g,"\\|")).join(" | ")+" |";
  let fence=null;
  for(let i=meta?meta.end:0;i<lines.length;i++){
   const mark=/^ {0,3}(\x60{3,}|~{3,})/.exec(lines[i]);if(mark){if(!fence)fence=mark[1];else if(mark[1][0]===fence[0]&&mark[1].length>=fence.length)fence=null;continue}
   if(fence||!isTable(lines[i],lines[i+1]))continue;
   const head=cells(lines[i]),keep=head.map((v,k)=>technicalField(v)?-1:k).filter(k=>k>=0);
   if(keep.length===head.length)continue;
   const pick=line=>keep.length?join(keep.map(k=>cells(line)[k])):"";
   out[i]=pick(lines[i]);out[i+1]=pick(lines[i+1]);
   let j=i+2;for(;j<lines.length&&lines[j].trim()&&lines[j].includes("|")&&cells(lines[j]).length===head.length;j++)out[j]=pick(lines[j]);i=j-1;
  }return out
 }
 function render(target,lines){
  lines=readableLines(lines);
  let i=0;while(i<lines.length){
   const line=lines[i];if(!line.trim()){i++;continue}
   const fence=/^ {0,3}(\x60{3,}|~{3,})/.exec(line);
   if(fence){let j=i+1;while(j<lines.length&&!lines[j].trim().startsWith(fence[1]))j++;target.append(make("pre",lines.slice(i,j<lines.length?j+1:j).join("\n")));i=j<lines.length?j+1:j;continue}
   if(isTable(line,lines[i+1])){
    const wrap=make("div"),table=make("table"),thead=make("thead"),tbody=make("tbody"),tr=make("tr");wrap.className="doc-table";
    for(const c of cells(line))tr.append(inline(make("th"),c));thead.append(tr);table.append(thead,tbody);wrap.append(table);target.append(wrap);
    const count=cells(line).length;i+=2;
    while(i<lines.length&&lines[i].trim()&&lines[i].includes("|")&&cells(lines[i]).length===count){const row=make("tr");for(const c of cells(lines[i]))row.append(inline(make("td"),c));tbody.append(row);i++}continue
   }
   const h=/^ {0,3}(#{1,6})\s+(.+)$/.exec(line);if(h){target.append(inline(make("h"+Math.min(6,h[1].length+1)),h[2]));i++;continue}
   if(/^\s*(?:---+|\*\*\*+)\s*$/.test(line)){target.append(make("hr"));i++;continue}
   const list=/^\s*([-+*]|\d+[.)])\s+(.+)$/.exec(line);
   if(list){const ordered=/^\d/.test(list[1]),group=make(ordered?"ol":"ul");while(i<lines.length){const m=/^\s*([-+*]|\d+[.)])\s+(.+)$/.exec(lines[i]);if(!m||/^\d/.test(m[1])!==ordered)break;group.append(inline(make("li"),m[2]));i++}target.append(group);continue}
   if(/^>\s?/.test(line)){const quote=make("blockquote");while(i<lines.length&&/^>\s?/.test(lines[i]))quote.append(inline(make("p"),lines[i++].replace(/^>\s?/,"")));target.append(quote);continue}
   target.append(inline(make("p"),line));i++;
  }
 }
 root.SNBDAMarkdown={render,cells,isTable,technicalField,readableLines,metadataRange,readerSections};
})(window);
