"use strict";
(function(){
 const main=document.querySelector('body[data-study="SN-004"] main,body[data-study="SN-005"] main,body[data-study="SN-006"] main');
 if(!main||!window.SNResearchBible)return;
 const reader=main.querySelector("#textos-biblicos-estudiados");if(!reader)return;
 const chapters=[...reader.querySelectorAll("[data-bible-book][data-bible-chapter]")];
 const chapterIndex=new Map(chapters.map(c=>[c.dataset.bibleName+"|"+c.dataset.bibleChapter,c]));
 const api=window.SNResearchBible.mount(main);if(!api)return;
 const filter=reader.querySelector("[data-scripture-filter]");
 const groups=[...reader.querySelectorAll("[data-scripture-group]")];
 function applyFilter(){
  if(!filter)return;
  for(const ch of chapters)ch.hidden=!!filter.value&&ch.dataset.scriptureBook!==filter.value;
  for(const g of groups)g.hidden=![...g.querySelectorAll("[data-scripture-book]")].some(ch=>!ch.hidden);
 }
 filter?.addEventListener("change",()=>{applyFilter();api.refresh()});
 function scrollToTarget(id){
  const current=document.getElementById(id);
  if(current&&reader.contains(current))current.scrollIntoView({block:"start"});
 }
 function reveal(hash){
  const id=hash.slice(1),target=document.getElementById(id);
  if(!id||!target||!reader.contains(target))return;
  if(filter){filter.value="";applyFilter()}
  let p=target;
  while(p&&p!==reader){if(p.tagName==="DETAILS")p.open=true;p=p.parentElement}
  // A chapter anchor from the existing map means the complete chapter;
  // a verse anchor or a category link does not open extra material.
  if(target.matches("[data-bible-book]")&&document.body.dataset.study!=="SN-006")target.querySelector(".sn-full-chapter")?.setAttribute("open","");
  requestAnimationFrame(()=>scrollToTarget(id));
  const original=target;
  Promise.resolve(api.refresh()).then(()=>{
   if(location.hash===hash&&document.getElementById(id)!==original)requestAnimationFrame(()=>scrollToTarget(id));
  });
 }
 window.addEventListener("hashchange",()=>reveal(location.hash));
 main.addEventListener("click",e=>{
  const link=e.target.closest("a[href]");if(!link||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  const href=link.getAttribute("href");
  if(document.body.dataset.study==="SN-006"){
   const legacy=href.match(/^(?:\.\.\/sn-006\/|\.\/)?capitulos\.html#(.+)$/);
   if(legacy){const target=document.getElementById(legacy[1]);if(target&&reader.contains(target)){e.preventDefault();const hash="#"+legacy[1];if(location.hash===hash)reveal(hash);else location.hash=hash;return}}
  }
  if(href.startsWith("#")&&link.hash===location.hash)reveal(link.hash);
 });
 reveal(location.hash);
 // Use the complete, public chapter already present here as the fallback for map passages.
 // The map's reasons, limits and relationship type remain in its existing evidence cards.
 let previous=new Set();
 function adaptMap(){
  const cards=new Set(main.querySelectorAll("#mapa-biblico .map-passage"));
  let changed=cards.size!==previous.size||[...cards].some(c=>!previous.has(c));
  for(const card of cards){
   if(card.querySelector("[data-sn-bible-passage]"))continue;
   const title=card.querySelector("strong"),role=card.querySelector(".map-state");
   const m=title?.textContent.trim().match(/^(.+) (\d+):(\d+)(?:-(\d+))?$/);if(!m)continue;
   const chapter=chapterIndex.get(m[1]+"|"+m[2]);if(!chapter)continue;
   const first=+m[3],last=+(m[4]||m[3]),source=chapter.querySelector(".sn-full-chapter [data-sn-bible-public]");
   if(!source||first<1||last<first)continue;
   const rows=[...source.querySelectorAll(".sn-scripture-verse")].filter(p=>{
    const n=Number(p.querySelector("strong")?.textContent.trim());return n>=first&&n<=last;
   });
   if(rows.length!==last-first+1)continue;
   const block=document.createElement("div"),fallback=document.createElement("div");
   block.dataset.snBiblePassage="";block.dataset.book=chapter.dataset.bibleBook;block.dataset.chapter=chapter.dataset.bibleChapter;
   block.dataset.verses=first===last?String(first):first+"-"+last;
   fallback.className="sn-scripture-text";fallback.dataset.snBiblePublic="";
   for(const p of rows){const copy=p.cloneNode(true);copy.removeAttribute("id");copy.removeAttribute("data-context-kind");copy.removeAttribute("data-sn006-analyzed");copy.className="sn-scripture-verse";fallback.append(copy)}
   block.append(fallback);
   const local=document.createElement("a");local.href="#"+chapter.querySelector(".sn-full-chapter").id;local.textContent="Leer capítulo completo en la investigación";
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
