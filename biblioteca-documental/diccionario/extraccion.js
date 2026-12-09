"use strict";
(function(root){
 const norm=s=>String(s??"").replace(/\s+/gu," ").trim();
 const fold=s=>norm(s).normalize("NFC").toLocaleLowerCase("es");
 function primary(p,work){
  const M=root.SNBDA07Inventory,s=M.style(p.getAttribute("style"));
  const first=[...p.querySelectorAll("span")].find(x=>{const v=M.style(x.getAttribute("style"));return v["font-weight"]==="bold"&&norm(x.textContent)&&norm(p.textContent).startsWith(norm(x.textContent))&&(work!=="lexham"||v["font-family"]==="open sans"&&v["text-transform"]==="uppercase")});
  if(!first)return "";
  if(work==="lexham")return s["margin-top"]==="24pt"?norm(first.textContent):"";
  if(work==="thematic")return s["margin-top"]==="9pt"&&(!s["margin-left"]||s["margin-left"]==="27pt")&&s["font-size"]==="12pt"&&!s["text-align"]?norm(first.textContent):"";
  return ""
 }
 function blockKind(p,work){
  const s=root.SNBDA07Inventory.style(p.getAttribute("style"));
  if(s["font-variant"]==="small-caps"&&s["text-align"]==="right")return "author";
  if(work==="lexham"&&s["font-weight"]==="bold"&&s["font-family"]==="open sans"&&s["margin-top"]==="9pt")return "subsection";
  if(s["text-align"]==="center"&&(s["border-bottom"]||s["font-size"]==="72pt"||/^[A-ZÑ]$/u.test(norm(p.textContent))))return "separator";
  return "paragraph"
 }
 function parse(doc,work){
  const M=root.SNBDA07Inventory,footers=[...doc.querySelectorAll("footer,[style]")].filter(e=>e.tagName==="FOOTER"||M.style(e.getAttribute("style"))["mso-element"]==="footer");
  const ps=[...doc.querySelectorAll("p")].filter(p=>!footers.some(f=>f.contains(p))&&!p.closest("script,style,noscript,template"));
  const articles=[],fragments=[];let current=null,fragment=[];
  const flush=()=>{if(fragment.length){fragments.push(fragment);fragment=[]}};
  for(const [i,p] of ps.entries()){
   const title=primary(p,work),kind=blockKind(p,work);
   // Preserve original text and source link labels/targets in memory; never render imported HTML.
   const block={kind:title?"heading":kind,ordinal:i,text:p.textContent,links:[...p.querySelectorAll("a[href]")].map(x=>({text:x.textContent,href:x.getAttribute("href")})),images:[...p.querySelectorAll("img")].map(x=>({src:x.getAttribute("src")||"",alt:x.getAttribute("alt")||""}))};
   if(title){flush();current={title,blocks:[],start:i};articles.push(current)}
   if(kind==="separator"&&!title){current=null;fragment.push(block);continue}
   if(current)current.blocks.push(block);else fragment.push(block)
  }
  flush();return {work,articles,fragments,paragraphs:ps.length}
 }
 // Exact repeated content only, including ordered paragraph texts and link/image targets.
 // Title equivalence alone never merges homonyms or overlapping versions.
 function key(article){return JSON.stringify([article.title,article.blocks.map(({kind,text,links,images})=>[kind,text,links,images])])}
 function summarize(parsed){
  const work=parsed.work,counts={articles:parsed.articles.length,subsections:0,authors:0,links:0,images:0,fragmentGroups:parsed.fragments.length,fragmentParagraphs:0,paragraphs:parsed.paragraphs};
  for(const a of parsed.articles)for(const b of a.blocks){if(b.kind==="subsection")counts.subsections++;if(b.kind==="author")counts.authors++;counts.links+=b.links.length;counts.images+=b.images.length}
  for(const g of parsed.fragments)counts.fragmentParagraphs+=g.length;
  return {work,...counts}
 }
 function reconcile(items){
  const totals={};
  for(const w of ["lexham","thematic"]){
   const selected=items.filter(x=>x.work===w),keys=new Set(),titles=new Map(),stats={files:selected.length,occurrences:0,exactRepeated:0,distinctExact:0,distinctTitles:0,sharedTitles:0,subsections:0,unassignedParagraphs:0,filesWithoutHeadings:0};
   for(const p of selected){const s=summarize(p);stats.occurrences+=s.articles;stats.unassignedParagraphs+=s.fragmentParagraphs;if(!s.articles)stats.filesWithoutHeadings++;
    for(const a of p.articles){const k=key(a);if(keys.has(k)){stats.exactRepeated++;continue}keys.add(k);const t=fold(a.title);titles.set(t,(titles.get(t)||0)+1);stats.subsections+=a.blocks.filter(b=>b.kind==="subsection").length}
   }
   stats.distinctExact=keys.size;stats.distinctTitles=titles.size;stats.sharedTitles=[...titles.values()].filter(n=>n>1).length;totals[w]=stats
  }
  return totals
 }
 root.SNBDA07Extraction={primary,blockKind,parse,key,summarize,reconcile};
})(typeof window==="undefined"?globalThis:window);
