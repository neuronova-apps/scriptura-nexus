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

 // Index separate editorial works; repeated exact records retain every source location.
 function catalog(items){
  const records=[],groups=new Map();
  for(const p of items){
   for(const a of p.articles){
    const k=p.work+"\u0000"+key(a),source={file:p.file||"",ordinal:a.start};
    if(groups.has(k)){groups.get(k).sources.push(source);continue}
    const row={work:p.work,title:a.title,kind:"article",blocks:a.blocks,sources:[source]};groups.set(k,row);records.push(row)
   }
   for(const blocks of p.fragments)if(blocks.some(b=>norm(b.text)||b.images.length))records.push({work:p.work,title:"",kind:"fragment",blocks,sources:[{file:p.file||"",ordinal:blocks[0]?.ordinal}]})
  }
  return records
 }
 const searchFold=s=>norm(s).normalize("NFD").replace(/\p{M}/gu,"").toLowerCase();
 const normalizedTitles=new WeakMap(),normalizedBody=new WeakMap();
 function indexTitles(records,titles=null){for(const [i,r] of records.entries())normalizedTitles.set(r,titles?titles[i]:searchFold(r.title))}
 function search(records,term,work="all",mode="title"){
  const q=searchFold(term);if(!q)return [];
  const out=[];
  for(const r of records){
   if(work!=="all"&&r.work!==work)continue;
   const t=normalizedTitles.get(r)??searchFold(r.title);let rank=t===q?0:t.startsWith(q)?1:t.includes(q)?2:3;
   if(rank===3){if(mode!=="text")continue;let body=normalizedBody.get(r);if(!body){body=r.blocks.map(b=>searchFold(b.text));normalizedBody.set(r,body)}if(!body.some(text=>text.includes(q)))continue}
   out.push({r,rank:r.kind==="fragment"?4:rank})
  }
  return out.sort((a,b)=>a.rank-b.rank||a.r.title.localeCompare(b.r.title,"es")).map(x=>x.r)
 }
 // Whitespace-only equality and strictly matching whole-block prefix are candidates,
 // never grounds to discard content. Do not normalize accents or link destinations.
 function normalizedBlocks(a){return a.blocks.map(b=>JSON.stringify([b.kind,norm(b.text).normalize("NFC"),b.links.map(l=>[norm(l.text).normalize("NFC"),l.href]),b.images]))}
 function diagnose(records){
  const out={};
  for(const work of ["lexham","thematic"]){
   const rows=records.filter(r=>r.work===work),groups=new Map(),stats={sameTitleGroups:0,whitespaceOnlyPairs:0,wholeBlockPrefixPairs:0,otherSameTitlePairs:0,fragments:0,separatorOnlyFragments:0,unassignedContentFragments:0,fragmentParagraphs:0,filesWithUnassignedContent:0};
   const files=new Set();
   for(const r of rows){
    if(r.kind==="fragment"){stats.fragments++;stats.fragmentParagraphs+=r.blocks.length;const content=r.blocks.some(b=>b.kind!=="separator"&&(norm(b.text)||b.images.length));if(content){stats.unassignedContentFragments++;for(const s of r.sources)files.add(s.file)}else stats.separatorOnlyFragments++;continue}
    const title=fold(r.title);if(!groups.has(title))groups.set(title,[]);groups.get(title).push(normalizedBlocks(r))
   }
   for(const g of groups.values())if(g.length>1){stats.sameTitleGroups++;for(let i=0;i<g.length;i++)for(let j=i+1;j<g.length;j++){
    const a=g[i],b=g[j],short=a.length<=b.length?a:b,long=a.length<=b.length?b:a;
    if(a.length===b.length&&a.every((v,k)=>v===b[k]))stats.whitespaceOnlyPairs++;
    else if(short.length>=2&&short.length<long.length&&short.every((v,k)=>v===long[k]))stats.wholeBlockPrefixPairs++;
    else stats.otherSameTitlePairs++
   }}
   stats.filesWithUnassignedContent=files.size;out[work]=stats
  }
  return out
 }

 const alphabet=[..."ABCDEFGHIJKLMNÑOPQRSTUVWXYZ","#"];
 function initial(title){
  const ch=String(title??"").normalize("NFC").match(/[\p{L}\p{N}]/u)?.[0]||"";
  if(ch.toLocaleUpperCase("es")==="Ñ")return "Ñ";
  const folded=ch.normalize("NFD").replace(/\p{M}/gu,"").toLocaleUpperCase("es");
  return /^[A-Z]$/.test(folded)?folded:"#"
 }
 function alphabetical(records,work="all"){
  const groups=new Map(alphabet.map(l=>[l,[]])),collator=new Intl.Collator("es",{sensitivity:"base",numeric:true});
  for(const r of records)if(r.kind==="article"&&r.title.trim()&&(work==="all"||r.work===work))groups.get(initial(r.title)).push(r);
  for(const rows of groups.values())rows.sort((a,b)=>collator.compare(a.title,b.title));
  return groups
 }
 root.SNBDA07Extraction={primary,blockKind,parse,key,summarize,reconcile,catalog,search,diagnose,searchFold,indexTitles,alphabet,initial,alphabetical};
})(typeof window==="undefined"?globalThis:window);
