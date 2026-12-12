"use strict";
(function(root){
 const heading=line=>/^(#{1,6})[ \t]+(.+?)\s*#*\s*$/.exec(line);
 function cells(line){let s=line.trim();if(!s.startsWith("|"))return null;s=s.slice(1);if(s.endsWith("|")&&!s.endsWith("\\|"))s=s.slice(0,-1);return s.split(/(?<!\\)\|/).map(x=>x.trim().replace(/\\\|/g,"|"))}
 function separator(line,n){const a=cells(line);return !!a&&a.length===n&&a.every(x=>/^:?-{3,}:?$/.test(x))}
 const fence=line=>/^\s*(\x60{3,}|~{3,})/.exec(line);
 function parse(text){
  const lines=String(text??"").split(/\r?\n/),out=[];let i=0;
  const tableAt=j=>{const h=cells(lines[j]||"");return h&&h.length>1&&separator(lines[j+1]||"",h.length)};
  const listAt=s=>/^\s*(?:([-+*])|(\d+)[.)])\s+(.+)$/.exec(s);
  while(i<lines.length){const line=lines[i];if(!line.trim()){i++;continue}const f=fence(line),h=heading(line);
   if(f){const v=[];i++;while(i<lines.length&&!((fence(lines[i])||[])[1]?.[0]===f[1][0]))v.push(lines[i++]);if(i<lines.length)i++;out.push({type:"code",text:v.join("\n")});continue}
   if(h){out.push({type:"heading",level:h[1].length,title:h[2]});i++;continue}
   if(tableAt(i)){const headers=cells(line),rows=[];i+=2;while(i<lines.length){const row=cells(lines[i]);if(!row||row.length!==headers.length)break;rows.push(row);i++}out.push({type:"table",headers,rows});continue}
   const m=listAt(line);if(m){const ordered=!!m[2],items=[];while(i<lines.length){const z=listAt(lines[i]);if(!z||!!z[2]!==ordered)break;items.push({text:z[3],number:ordered?Number(z[2]):null});i++}out.push({type:"list",ordered,items});continue}
   const p=[line];i++;while(i<lines.length&&lines[i].trim()&&!heading(lines[i])&&!tableAt(i)&&!listAt(lines[i])&&!fence(lines[i]))p.push(lines[i++]);out.push({type:"paragraph",text:p.join("\n")});
  }return out
 }
 function group(blocks){const heads=blocks.filter(b=>b.type==="heading");if(!heads.length)return [{title:"",blocks}];const level=Math.min(...heads.map(b=>b.level)),sections=[];let current={title:"",blocks:[]};for(const b of blocks){if(b.type==="heading"&&b.level===level){if(current.title||current.blocks.length)sections.push(current);current={title:b.title,blocks:[]}}else current.blocks.push(b)}if(current.title||current.blocks.length)sections.push(current);return sections}
 function add(parent,tag,text){const e=parent.ownerDocument.createElement(tag);if(text!==undefined)e.textContent=text;parent.append(e);return e}
 function safeUrl(s){try{const u=new URL(s);return ["https:","http:"].includes(u.protocol)&&!u.username&&!u.password?u.href:null}catch{return null}}
 function inline(parent,text){
  const s=String(text??""),re=/(\x60[^\x60\n]+\x60|\*\*[^*\n]+\*\*|__[^_\n]+__|\*[^*\n]+\*|(?<!\w)_[^_\n]+_(?!\w)|\[[^\]\n]+\]\(https?:\/\/[^)\s]+\)|https?:\/\/[^\s<>]+)/g;let pos=0;
  const literal=v=>parent.append(parent.ownerDocument.createTextNode(v));
  for(const m of s.matchAll(re)){literal(s.slice(pos,m.index));const v=m[0];if(v[0]==="\x60")add(parent,"code",v.slice(1,-1));else if(v.startsWith("**")||v.startsWith("__"))add(parent,"strong",v.slice(2,-2));else if(v[0]==="*"||v[0]==="_")add(parent,"em",v.slice(1,-1));else{const link=/^\[([^\]]+)\]\((.+)\)$/.exec(v),raw=link?link[2]:v.replace(/[.,;:]+$/,""),url=safeUrl(raw);if(url){const a=add(parent,"a",link?link[1]:raw);a.href=url;a.target="_blank";a.rel="noopener noreferrer";if(!link)literal(v.slice(raw.length))}else literal(v)}pos=m.index+v.length}literal(s.slice(pos))
 }
 function table(parent,b){const shell=add(parent,"div");shell.className="hfc-table-block";const ids=b.headers.map((h,i)=>/^ID$/i.test(h)?i:-1).filter(i=>i>=0),hidden=[];let button;if(ids.length){button=add(shell,"button","Mostrar identificadores");button.type="button";button.setAttribute("aria-pressed","false");button.className="hfc-id-toggle"}
  const wrap=add(shell,"div");wrap.className="hfc-table-scroll";wrap.tabIndex=0;wrap.setAttribute("role","region");wrap.setAttribute("aria-label","Tabla de consulta; desplazamiento horizontal si es necesario");
  const t=add(wrap,"table"),head=add(add(t,"thead"),"tr"),body=add(t,"tbody");b.headers.forEach((h,i)=>{const th=add(head,"th");th.scope="col";inline(th,h);if(ids.includes(i)){th.hidden=true;hidden.push(th)}});for(const row of b.rows){const tr=add(body,"tr");row.forEach((v,i)=>{const td=add(tr,"td");inline(td,v);if(ids.includes(i)){td.hidden=true;hidden.push(td)}})}
  if(button)button.onclick=()=>{const show=button.getAttribute("aria-pressed")!=="true";hidden.forEach(e=>e.hidden=!show);button.setAttribute("aria-pressed",String(show));button.textContent=show?"Ocultar identificadores":"Mostrar identificadores"}
 }
 function blocks(parent,items){for(const b of items){if(b.type==="heading"){inline(add(parent,"h"+Math.min(6,Math.max(4,b.level+1))),b.title)}else if(b.type==="table")table(parent,b);else if(b.type==="list"){const list=add(parent,b.ordered?"ol":"ul");for(const item of b.items){const li=add(list,"li");if(b.ordered)li.value=item.number;inline(li,item.text)}}else if(b.type==="code")add(add(parent,"pre"),"code",b.text);else inline(add(parent,"p"),b.text)}}
 function render(parent,text,organize=true){const data=parse(text);if(!organize){blocks(parent,data);return}const sections=group(data);if(sections.length<2){blocks(parent,data);return}const nav=add(parent,"div");nav.className="hfc-section-nav";const label=add(nav,"label","Ir a una sección");const select=add(label,"select");const placeholder=add(select,"option","Seleccionar sección");placeholder.value="";const toggle=add(nav,"button","Expandir todas");toggle.type="button";const panels=[];for(const s of sections){if(!s.title){blocks(parent,s.blocks);continue}const index=panels.length,option=add(select,"option",s.title);option.value=String(index);const box=add(parent,"details");box.className="hfc-study-section";const summary=add(box,"summary");inline(summary,s.title);const content=add(box,"div");content.className="hfc-section-body";blocks(content,s.blocks);panels.push(box)}
  if(!panels.length)return;panels[0].open=true;
  const setAll=()=>{toggle.textContent=panels.every(p=>p.open)?"Contraer todas":"Expandir todas"};panels.forEach(p=>p.addEventListener("toggle",setAll));select.onchange=()=>{if(select.value==="")return;const p=panels[Number(select.value)];if(!p)return;panels.forEach(x=>x.open=x===p);p.scrollIntoView({block:"start"})};toggle.onclick=()=>{const open=!panels.every(p=>p.open);panels.forEach(p=>p.open=open);setAll()};setAll()
 }
 const api={parse,group,cells,safeUrl,render};if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA102Format=api;
})(globalThis);
