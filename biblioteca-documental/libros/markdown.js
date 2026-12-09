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
 function render(target,lines){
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
 root.SNBDAMarkdown={render,cells,isTable};
})(window);
