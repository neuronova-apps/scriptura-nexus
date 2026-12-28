"use strict";
(function(){
 const main=document.querySelector('body[data-study="SN-007"] main,body[data-study="SN-008"] main,body[data-study="SN-009"] main');
 if(!main||!window.SNResearchBible)return;
 const reader=main.querySelector("#textos-biblicos-estudiados")||main;
 const chapterPage=document.body.hasAttribute("data-sn-chapter-page");
 const verseIndex=new Map(),chapterIndex=new Map();
 function targetFor(hash){try{return document.getElementById(decodeURIComponent(hash.slice(1)))}catch{return null}}
 // The separate chapter reader opens the requested chapter, not all 85 chapters.
 if(chapterPage){
  const target=targetFor(location.hash);
  if(target?.matches(".chapter"))for(const ch of reader.querySelectorAll(".chapter"))ch.open=ch===target;
 }
 // Every endpoint in the three maps is in the examined corpus. Index the public
 // literals before starting the private reader; never copy text from another edition.
 if(!chapterPage)for(const unit of reader.querySelectorAll("[data-bible-chapter-href]")){
  const {bibleBook:book,bibleChapter:chapter,bibleName:name,bibleChapterHref:href}=unit.dataset;
  const key=name+"|"+chapter;
  chapterIndex.set(key,{book,chapter,href});
  for(const p of unit.querySelectorAll("[data-sn-bible-public] .sn-scripture-verse")){
   const n=Number(p.querySelector("strong")?.textContent.trim());
   if(Number.isInteger(n)&&n>0)verseIndex.set(key+"|"+n,p);
  }
 }
 const api=window.SNResearchBible.mount(main);if(!api)return;
 function reveal(hash){
  const target=targetFor(hash);if(!target||!reader.contains(target))return;
  for(let n=target;n&&n!==reader;n=n.parentElement)if(n.tagName==="DETAILS")n.open=true;
  requestAnimationFrame(()=>target.scrollIntoView({block:"start"}));
  api.refresh();
 }
 window.addEventListener("hashchange",()=>reveal(location.hash));
 main.addEventListener("click",e=>{
  const a=e.target.closest("a[href^='#']");
  if(a&&a.hash===location.hash)reveal(a.hash);
 });
 reveal(location.hash);
 if(chapterPage)return;
 let previous=new Set();
 function adaptMap(){
  const cards=new Set(main.querySelectorAll("#mapa-biblico .map-passage"));
  let changed=cards.size!==previous.size||[...cards].some(c=>!previous.has(c));
  for(const card of cards){
   if(card.querySelector("[data-sn-bible-passage]"))continue;
   const title=card.querySelector("strong"),role=card.querySelector(".map-state");
   const m=title?.textContent.trim().match(/^(.+) (\d+):(\d+)(?:-(\d+))?$/);if(!m)continue;
   const key=m[1]+"|"+m[2],chapter=chapterIndex.get(key),first=+m[3],last=+(m[4]||m[3]);
   if(!chapter||first<1||last<first)continue;
   const rows=Array.from({length:last-first+1},(_,j)=>verseIndex.get(key+"|"+(first+j)));
   if(rows.some(p=>!p))continue;
   const block=document.createElement("div"),fallback=document.createElement("div");
   block.dataset.snBiblePassage="";block.dataset.book=chapter.book;block.dataset.chapter=chapter.chapter;
   block.dataset.verses=first===last?String(first):first+"-"+last;
   fallback.className="sn-scripture-text";fallback.dataset.snBiblePublic="";
   for(const p of rows){const copy=p.cloneNode(true);copy.removeAttribute("id");copy.removeAttribute("data-sn007-analyzed");copy.removeAttribute("data-sn008-analyzed");fallback.append(copy)}
   block.append(fallback);
   const local=document.createElement("a");local.href=chapter.href;local.textContent="Leer capítulo completo en la investigación";
   const external=[...card.querySelectorAll("a[href^='https://']")];for(const a of external)a.textContent="Consultar edición pública";
   card.replaceChildren(title,...(role?[role]:[]),block,local,...external);changed=true;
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
