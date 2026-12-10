"use strict";
(function(root){
 const VERSION="09.2-index-1",norm=s=>String(s??"").normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}\p{M}]/gu,"");
 const clean=s=>String(s??"").replace(/\s+/gu," ").trim();
 const aliases="Gn Ex Lv Nm Dt Jos Jue Rt 1S 2S 1R 2R 1Cr 2Cr Esd Neh Est Job Sal Pr Ec Cnt Is Jer Lm Ez Dn Os Jl Am Abd Jon Mi Nah Hab Sof Hag Zac Mal Mt Mr Lc Jn Hch Ro 1Co 2Co Gá Ef Fil Col 1Ts 2Ts 1Ti 2Ti Tit Flm He Stg 1P 2P 1Jn 2Jn 3Jn Jud Ap".split(" ");
 const codes="GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV".split(" ");
 const alias=new Map(aliases.map((x,i)=>[norm(x),codes[i]]));
 function refIndex(raw){
  if(raw?.version_id!==89||raw.local_abbreviation!=="LBLA"||!Array.isArray(raw.books))throw Error("Se necesita LBLA versión 89.");
  const texts=new Map(),coords=new Set(),books=[],chapters=new Set();let segments=0;
  for(const b of raw.books){books.push({code:b.usfm,name:b.human});for(const c of b.chapters){chapters.add(c.usfm);for(const v of c.items){if(v.type!=="verse")continue;segments++;const labels=v.verse_numbers.map(String),k=norm(v.lines.join(" "));for(const l of labels)coords.add(c.usfm+"."+l);if(k){const a=texts.get(k)||[];a.push({book:b.usfm,chapter:c.usfm,labels});texts.set(k,a)}}}}
  if(books.length!==66||chapters.size!==1189||segments!==31115||coords.size!==31103)throw Error("La estructura LBLA difiere de la referencia histórica.");
  return {texts,coords,books,chapters};
 }
 function spanish(n){
  if(n.role==="label-candidate"||n.lang&&n.lang!=="es"||["sup","sub","a","script","style","#other"].includes(n.tag))return "";
  if(n.tag==="#text")return n.text;
  return n.children?.length?n.children.map(spanish).join(""):n.text;
 }
 function labelOf(row){
  const l=row.label;if(!l)return null;const first=row.nodes.find(n=>n.role==="label-candidate");
  return first&&!first.lang?l:null;
 }
 function blocks(rows){
  const out=[];let active=null;
  for(const r of rows){
   const linguistic=r.markers.some(m=>m.role==="ordinal-marker"),label=labelOf(r);
   if(!linguistic){if(clean(r.nodes.map(spanish).join("")))active=null;continue}
   if(label||!active){active={start:r.ordinal,end:r.ordinal,label,text:"",groups:0};out.push(active)}
   active.end=r.ordinal;active.text+=" "+r.nodes.map(spanish).join("");active.groups+=r.markers.filter(m=>m.role==="ordinal-marker").length;
  }return out;
 }
 function match(b,ref){
  const k=norm(b.text);if(!b.label||k.length<8)return {state:"no-label-or-short",coords:[]};
  let candidates=(ref.texts.get(k)||[]).filter(x=>x.labels.includes(b.label.verseRaw));
  if(b.label.chapterRaw)candidates=candidates.filter(x=>x.chapter.endsWith("."+String(Number(b.label.chapterRaw))));
  if(b.label.bookRaw){const c=alias.get(norm(b.label.bookRaw));if(!c)return {state:"unknown-book-label",coords:[]};candidates=candidates.filter(x=>x.book===c)}
  const unique=new Map(candidates.map(x=>[x.chapter+"."+x.labels.join(","),x]));
  if(unique.size!==1)return {state:unique.size?"ambiguous":"no-exact-match",coords:[]};
  const x=[...unique.values()][0];return {state:"normalized-text-and-label",coords:x.labels.map(l=>x.chapter+"."+l)};
 }
 function scan(rows,ref,file){return blocks(rows).map(b=>({file,start:b.start,end:b.end,groups:b.groups,...match(b,ref)}))}
 function audit(rows,ref,files){
  const covered=new Map(),states={};let groups=0;
  for(const r of rows){states[r.state]=(states[r.state]||0)+1;groups+=r.groups;for(const c of r.coords)covered.set(c,(covered.get(c)||0)+1)}
  const missing=[...ref.coords].filter(c=>!covered.has(c)),overlaps=[...covered].filter(([,n])=>n>1).map(([coordinate,occurrences])=>({coordinate,occurrences}));
  return {schema:"SN-BDA-09-CATALOG-AUDIT-1",version:VERSION,files,counts:{reference:ref.coords.size,covered:covered.size,books:new Set([...covered.keys()].map(x=>x.split(".")[0])).size,chapters:new Set([...covered.keys()].map(x=>x.split(".").slice(0,2).join("."))).size,blocks:rows.length,groups,missing:missing.length,overlaps:overlaps.length,states},missing,overlaps}
 }
 const api={VERSION,norm,spanish,blocks,match,scan,audit,refIndex};if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA09Catalog=api;
})(globalThis);
