"use strict";
(function(root){
 const VERSION="09.3-index-2",norm=s=>String(s??"").normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}\p{M}]/gu,"");
 const clean=s=>String(s??"").replace(/\s+/gu," ").trim();
 const aliases="Gn Ex Lv Nm Dt Jos Jue Rt 1S 2S 1R 2R 1Cr 2Cr Esd Neh Est Job Sal Pr Ec Cnt Is Jer Lm Ez Dn Os Jl Am Abd Jon Mi Nah Hab Sof Hag Zac Mal Mt Mr Lc Jn Hch Ro 1Co 2Co Gá Ef Fil Col 1Ts 2Ts 1Ti 2Ti Tit Flm He Stg 1P 2P 1Jn 2Jn 3Jn Jud Ap".split(" ");
 const codes="GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV".split(" ");
 const alias=new Map(aliases.map((x,i)=>[norm(x),codes[i]]));
 function refIndex(raw){
  if(raw?.version_id!==89||raw.local_abbreviation!=="LBLA"||!Array.isArray(raw.books))throw Error("Se necesita LBLA versión 89.");
  const texts=new Map(),byCoordinate=new Map(),coords=new Set(),books=[],chapters=new Set();let segments=0;
  for(const b of raw.books){books.push({code:b.usfm,name:b.human});for(const c of b.chapters){chapters.add(c.usfm);for(const v of c.items){if(v.type!=="verse")continue;segments++;const labels=v.verse_numbers.map(String),k=norm(v.lines.join(" "));for(const l of labels){const coordinate=c.usfm+"."+l;coords.add(coordinate);const a=byCoordinate.get(coordinate)||[];a.push({key:k,labels});byCoordinate.set(coordinate,a)}if(k){const a=texts.get(k)||[];a.push({book:b.usfm,chapter:c.usfm,labels});texts.set(k,a)}}}}
  if(books.length!==66||chapters.size!==1189||segments!==31115||coords.size!==31103)throw Error("La estructura LBLA difiere de la referencia histórica.");
  return {texts,byCoordinate,coords,books,chapters};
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
 function similarity(a,b){
  if(a===b)return 1;if(!a||!b||Math.max(a.length,b.length)>2000)return 0;
  if(Math.min(a.length,b.length)/Math.max(a.length,b.length)<0.72)return 0;
  let prev=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){const next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));prev=next}
  return 1-prev[b.length]/Math.max(a.length,b.length);
 }
 function anchor(r){
  if(r.state!=="normalized-text-and-label"||r.coords.length!==1)return null;
  const m=/^([A-Z0-9]{3}\.\d+)\.(\d+)$/.exec(r.coords[0]);return m?{chapter:m[1],verse:Number(m[2])}:null
 }
 function reconcile(bs,rs,ref){
  // Retain the exact first pass. Use only two independent, same-chapter, exact anchors.
  for(let left=0;left<rs.length;left++){
   const a=anchor(rs[left]);if(!a)continue;
   let right=left+1;while(right<rs.length&&!rs[right].coords.length&&right-left<=13)right++;
   if(right>=rs.length||right-left<2||right-left>13)continue;
   const z=anchor(rs[right]);if(!z||z.chapter!==a.chapter||z.verse-a.verse!==right-left)continue;
   const recovered=[];let valid=true;
   for(let j=left+1;j<right;j++){
    const x=bs[j],label=x.label,n=a.verse+j-left,c=a.chapter+"."+n;
    // Explicit book and chapter may not contradict the anchor; unknown abbreviations remain unresolved.
    if(!label||! /^\d+$/.test(label.verseRaw)||Number(label.verseRaw)!==n||
     label.chapterRaw&&Number(label.chapterRaw)!==Number(a.chapter.split(".")[1])||
     label.bookRaw&&alias.get(norm(label.bookRaw))!==a.chapter.split(".")[0]){valid=false;break;}
    const key=norm(x.text),refs=(ref.byCoordinate?.get(c)||[]).filter(v=>v.labels.length===1);
    if(!refs.length||key.length<8){valid=false;break;}
    const score=Math.max(...refs.map(v=>similarity(key,v.key)));
    if(score<0.78){valid=false;break;}
    // A different exact global match is a contradiction, even if the printed label differs.
    const contradictory=(ref.texts.get(key)||[]).filter(v=>v.labels.includes(label.verseRaw)).some(v=>v.chapter!==a.chapter);
    if(contradictory&&score<1){valid=false;break;}
    recovered.push({j,c,score:Math.round(score*1000)/1000,left:rs[left].coords[0],right:rs[right].coords[0]});
   }
   if(valid)for(const v of recovered){const r=rs[v.j];r.previousState=r.state;r.state="context-label-text";r.coords=[v.c];r.evidence={left:v.left,right:v.right,similarity:v.score}}
  }
  return rs;
 }
 function scan(rows,ref,file){const bs=blocks(rows),rs=bs.map(b=>({file,start:b.start,end:b.end,groups:b.groups,...match(b,ref)}));return reconcile(bs,rs,ref)}
 function audit(rows,ref,files){
  const covered=new Map(),states={};let groups=0;
  for(const r of rows){states[r.state]=(states[r.state]||0)+1;groups+=r.groups;for(const c of r.coords)covered.set(c,(covered.get(c)||0)+1)}
  const missing=[...ref.coords].filter(c=>!covered.has(c)),overlaps=[...covered].filter(([,n])=>n>1).map(([coordinate,occurrences])=>({coordinate,occurrences}));
  const contextual=rows.filter(r=>r.state==="context-label-text").map(r=>({file:r.file,start:r.start,end:r.end,coordinate:r.coords[0],previousState:r.previousState,evidence:r.evidence}));
  const unresolved=rows.filter(r=>!r.coords.length).map(r=>({file:r.file,start:r.start,end:r.end,groups:r.groups,state:r.state}));
  return {schema:"SN-BDA-09-CATALOG-AUDIT-1",version:VERSION,files,contextual,unresolved,counts:{reference:ref.coords.size,covered:covered.size,books:new Set([...covered.keys()].map(x=>x.split(".")[0])).size,chapters:new Set([...covered.keys()].map(x=>x.split(".").slice(0,2).join("."))).size,blocks:rows.length,groups,missing:missing.length,overlaps:overlaps.length,states},missing,overlaps}
 }
 const api={VERSION,norm,spanish,blocks,match,scan,audit,refIndex,similarity,reconcile};if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA09Catalog=api;
})(globalThis);
