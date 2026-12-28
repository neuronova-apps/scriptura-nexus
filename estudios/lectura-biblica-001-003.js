"use strict";
(function(){
 const main=document.querySelector('body[data-study="SN-001"] main,body[data-study="SN-002"] main,body[data-study="SN-003"] main');
 if(!main||!window.SNResearchBible)return;
 const codes=["GEN","EXO","LEV","NUM","DEU","JOS","JDG","RUT","1SA","2SA","1KI","2KI","1CH","2CH","EZR","NEH","EST","JOB","PSA","PRO","ECC","SNG","ISA","JER","LAM","EZK","DAN","HOS","JOL","AMO","OBA","JON","MIC","NAM","HAB","ZEP","HAG","ZEC","MAL","MAT","MRK","LUK","JHN","ACT","ROM","1CO","2CO","GAL","EPH","PHP","COL","1TH","2TH","1TI","2TI","TIT","PHM","HEB","JAS","1PE","2PE","1JN","2JN","3JN","JUD","REV"];
 const coord=href=>{const m=String(href||"").match(/#texto-biblico-(\d+)-(\d+)$/);return m&&codes[+m[1]-1]?{book:codes[+m[1]-1],chapter:m[2]}:null};
 function wrap(container,fallback,coordinates,verses,context=[]){
  if(!coordinates||!verses.length||!fallback||container.querySelector("[data-sn-bible-passage]"))return false;
  const block=document.createElement("div");
  block.dataset.snBiblePassage="";block.dataset.book=coordinates.book;block.dataset.chapter=coordinates.chapter;
  block.dataset.verses=verses.join(",");if(context.length)block.dataset.contextVerses=context.join(",");
  fallback.dataset.snBiblePublic="";fallback.before(block);block.append(fallback);
  return true;
 }
 // The editorial tables are rendered synchronously by estudio.js before this script.
 for(const part of main.querySelectorAll(".sn-table-passage")){
  const h=part.querySelector("h4"),a=part.querySelector("a[href*='#texto-biblico-']");
  const rows=[...part.querySelectorAll(".sn-table-verse")],nums=rows.map(p=>Number(p.querySelector("strong")?.textContent.match(/^\d+/)?.[0]));
  if(!h||!a||!rows.length||nums.some(n=>!Number.isInteger(n)||n<1))continue;
  const coordinates=coord(a.getAttribute("href"));if(!coordinates)continue;
  const fallback=document.createElement("div");rows[0].before(fallback);fallback.append(...rows);
  if(wrap(part,fallback,coordinates,nums,rows.flatMap((p,i)=>p.dataset.context==="true"?[nums[i]]:[])))h.textContent=h.textContent.replace(/ · Reina-Valera 1909$/,"");
 }
 const api=window.SNResearchBible.mount(main);if(!api)return;
 const filter=main.querySelector("[data-scripture-filter]");
 const chapters=[...main.querySelectorAll("[data-scripture-book]")];
 const groups=[...main.querySelectorAll("[data-pertinence-group]")];
 function applyFilter(){
  for(const ch of chapters)ch.hidden=!!filter?.value&&ch.dataset.scriptureBook!==filter.value;
  for(const g of groups)g.hidden=![...g.querySelectorAll("[data-scripture-book]")].some(ch=>!ch.hidden);
  api.refresh();
 }
 filter?.addEventListener("change",applyFilter);
 function reveal(){
  const hash=location.hash.slice(1);
  if(!hash.startsWith("texto-biblico-"))return;
  const ch=document.getElementById(hash);if(!ch)return;
  if(filter)filter.value="";
  applyFilter();ch.open=true;ch.querySelector(".sn-full-chapter")?.setAttribute("open","");
 }
 window.addEventListener("hashchange",reveal);
 main.addEventListener("click",e=>{const link=e.target.closest?.("a[href^=\'#texto-biblico-\']");if(link&&link.hash===location.hash)reveal()});
 reveal();
 // Map cards are created on demand by the existing map, without changing its connections.
 let previous=new Set();
 function adaptMap(){
  const cards=new Set(main.querySelectorAll("#mapa-biblico .map-passage"));
  let changed=cards.size!==previous.size||[...cards].some(c=>!previous.has(c));
  for(const card of cards){
   if(card.querySelector("[data-sn-bible-passage]"))continue;
   const fallback=card.querySelector(".sn-scripture-text"),a=card.querySelector("a[href^='#texto-biblico-']");
   if(!fallback||!a)continue;
   const nums=[...fallback.querySelectorAll(".sn-scripture-verse strong")].map(n=>Number(n.textContent.trim()));
   if(!nums.length||nums.some(n=>!Number.isInteger(n)||n<1))continue;
   const label=fallback.nextElementSibling;
   if(wrap(card,fallback,coord(a.getAttribute("href")),nums)){
    if(label?.classList.contains("map-state")&&label.textContent==="Reina-Valera 1909")label.remove();
    changed=true;
   }
  }
  previous=cards;if(changed)api.refresh();
 }
 const observer=new MutationObserver(records=>{
  if(records.some(r=>r.target.closest?.("#mapa-biblico")||[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.id==="mapa-biblico"||n.querySelector?.("#mapa-biblico")))))adaptMap();
 });
 observer.observe(main,{childList:true,subtree:true});
 main.addEventListener("change",e=>{if(e.target.closest("#mapa-biblico")){adaptMap();api.refresh()}});
 adaptMap();
})();
