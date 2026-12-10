"use strict";
(function(root){
 const version="SN-BDA-09.1-draft-1";
 const labelRE=/^(?:([\p{L}\p{N}.]+(?:\s+[\p{L}.]+)*)\s+)?(?:(\d{1,3}):)?(\d{1,3}[a-z]?)$/u;
 function css(s){return Object.fromEntries(String(s||"").split(";").map(x=>x.split(":").map(y=>y.trim())).filter(x=>x.length===2))}
 function role(s){
  if(s.tag!=="span")return "other";
  if(s.lang==="en-US"&&s.sub.length&&s.sub.every(x=>/^\d+$/.test(x.trim())))return "ordinal-marker";
  if(s.lang==="en-US"&&["→","←","•"].includes(s.text.trim()))return "relation-marker";
  if(["he","arc","grc","el"].includes(s.lang))return "original-script-candidate";
  if(s.lang==="en-US"||s.lang==="x-tl")return "linguistic-field-unresolved";
  if(!s.lang&&css(s.style)["font-size"]==="12pt")return s.sup.length?"note-marker":"spanish-candidate";
  return "unclassified";
 }
 function classify(p){
  const spans=p.nodes.filter(x=>x.tag==="span"), first=spans[0], style=css(p.style), indent=style["margin-left"], hasOrdinal=spans.some(s=>role(s)==="ordinal-marker");
  const candidate=first&&["45pt","54pt"].includes(indent)&&css(first.style)["font-size"]==="10pt"&&!first.sub.length&&!first.sup.length&&hasOrdinal?labelRE.exec(first.text.trim()):null;
  const label=candidate?{raw:first.text,bookRaw:candidate[1]||null,chapterRaw:candidate[2]||null,verseRaw:candidate[3]}:null;
  const marked=p.nodes.map((n,i)=>({...n,ordinal:i,role:n===first&&label?"label-candidate":role(n)}));
  const markers=marked.filter(n=>["ordinal-marker","relation-marker"].includes(n.role)).map(n=>({ordinal:n.ordinal,role:n.role,text:n.text}));
  return {ordinal:p.ordinal,lang:p.lang,style:p.style,kind:label?"verse-label-candidate":hasOrdinal?"unresolved-linguistic-paragraph":"other-paragraph",label,coordinate:null,nodes:marked,markers};
 }
 function descriptor(n){
  if(n.nodeType===3)return {tag:"#text",text:n.nodeValue,lang:null,style:"",sub:[],sup:[],children:[]};
  if(n.nodeType!==1)return {tag:"#other",text:n.nodeValue||"",lang:null,style:"",sub:[],sup:[],children:[]};
  return {tag:n.localName,text:n.textContent,lang:n.getAttribute("lang"),style:n.getAttribute("style")||"",dir:n.getAttribute("dir"),href:n.localName==="a"?n.getAttribute("href"):null,sub:Array.from(n.querySelectorAll("sub"),x=>x.textContent),sup:Array.from(n.querySelectorAll("sup"),x=>x.textContent),children:Array.from(n.childNodes,descriptor)};
 }
 function capture(html,doc){
  // Detached template: no source markup is inserted into the live document.
  const t=doc.createElement("template");t.innerHTML=html;
  return Array.from(t.content.querySelectorAll("p"),(p,ordinal)=>classify({ordinal,lang:p.getAttribute("lang"),style:p.getAttribute("style")||"",nodes:Array.from(p.childNodes,descriptor)}));
 }
 function referenceInventory(json){
  if(json?.version_id!==89||json?.local_abbreviation!=="LBLA"||!Array.isArray(json.books))throw Error("Referencia LBLA 89 incompatible");
  const coords=new Set();let chapters=0,segments=0;
  for(const b of json.books)for(const c of b.chapters){chapters++;for(const i of c.items)if(i.type==="verse"){segments++;for(const v of i.verse_numbers)coords.add(c.usfm+"."+String(v))}}
  return {books:json.books.length,chapters,segments,uniqueCoordinates:coords.size};
 }
 const api={version,role,classify,capture,referenceInventory};
 if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA09Profile=api;
})(globalThis);
