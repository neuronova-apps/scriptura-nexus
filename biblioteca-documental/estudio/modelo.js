"use strict";
(function(root){
 const L=root.SNBDA07Links;
 const aliases="Ge Ex Le Nu Dt Jos Jdg Ru 1Sa 2Sa 1Ki 2Ki 1Ch 2Ch Ezr Ne Es Job Ps Pr Ec So Is Je La Eze Da Ho Joe Am Ob Jon Mic Na Hab Zep Hag Zec Mal Mt Mk Lk Jn Ac Ro 1Co 2Co Ga Eph Php Col 1Th 2Th 1Ti 2Ti Tt Phm Heb Jas 1Pe 2Pe 1Jn 2Jn 3Jn Jud Re".split(" ");
 const sizes=[50,40,27,36,34,24,21,4,31,24,22,25,29,36,10,13,10,42,150,31,12,8,66,52,5,48,12,14,3,9,1,4,7,3,3,3,2,14,4,28,16,24,21,28,16,16,13,6,6,4,4,5,3,6,4,3,1,13,5,5,3,5,1,1,1,22];
 const books=aliases.map((alias,i)=>{const r=L.reference("https://ref.ly/"+alias+"1.1");return {code:r.book,alias,name:L.fullLabel({...r,chapter:"",first:"",last:""}).trim(),chapters:sizes[i],testament:i<39?"AT":"NT"}});
 const byCode=new Map(books.map(b=>[b.code,b])),byAlias=new Map(books.map(b=>[b.alias,b]));
 const norm=s=>String(s??"").replace(/\s+/gu," ").trim(),fold=s=>norm(s).normalize("NFD").replace(/\p{M}/gu,"").toLowerCase();
 const style=s=>Object.fromEntries(String(s||"").split(";").map(x=>x.split(":").map(y=>y.trim().toLowerCase())).filter(x=>x.length===2));
 function classify(footer){const s=fold(footer);if(!/jamieson/.test(s)||!/fausset/.test(s)||!/\bbrown\b/.test(s)||!/comentario exegetico y explicativo de la biblia/.test(s)||!/casa bautista de publicaciones/.test(s))return "unknown";const at=/tomo\s*1\b/.test(s)&&/\b2003\b/.test(s)&&/antiguo testamento/.test(s),nt=/tomo\s*2\b/.test(s)&&/\b2002\b/.test(s)&&/nuevo testamento/.test(s);return at&&nt?"ambiguous":at?"AT":nt?"NT":"unknown"}
 function coord(href){
  const x=L.reference(href);if(x?.state==="linked"&&x.first){const b=byCode.get(x.book),c=Number(x.chapter);if(b&&c>=1&&c<=b.chapters)return {book:x.book,chapter:c,first:x.first,last:x.last,endChapter:c}}
  const cross=/^https?:\/\/ref\.ly\/([1-3]?[A-Za-z]+)(\d{1,3})\.(\d{1,3}[a-z]?)-(\d{1,3})\.(\d{1,3}[a-z]?)$/.exec(String(href||""));
  if(cross){const b=byAlias.get(cross[1]),c=Number(cross[2]),end=Number(cross[4]);if(b&&c>=1&&end>c&&end<=b.chapters&&parseInt(cross[3])>=1&&parseInt(cross[5])>=1)return {book:b.code,chapter:c,first:cross[3],last:cross[5],endChapter:end}}
  return null
 }
 function decode(bytes){
  const utf=new TextDecoder("utf-8").decode(bytes),replacements=(utf.match(/\uFFFD/g)||[]).length;
  // Do not reinterpret the entire UTF-8 source as a legacy codepage because of isolated damaged bytes.
  return {text:utf,encoding:"UTF-8",replacements}
 }
 function leading(block){
  const a=block.links[0];if(!a||!/^\d{1,3}[a-z]?(?:(?:\s*[-–—,]\s*|\s*:\s*)\d{1,3}[a-z]?)*\.?$/i.test(norm(a.text)))return null;
  if(!/^(?:(?:vers?|vv|v|vers[ií]culos?)\.?\s*)?\s*$/i.test(norm(a.prefix)))return null;
  return coord(a.href)
 }
 function chapterHeading(text){const m=/^cap[ií]tulo\s+(\d{1,3})$/i.exec(norm(text));return m?Number(m[1]):null}
 function extractLegacy(blocks,testament,file){
  const out=[];let current=null,heading=null,headingBlock=null;
  const emit=(block,reason,loc=null)=>out.push({file,ordinal:block.ordinal,text:block.text,links:block.links.map(({text,href})=>({text,href})),images:block.images,reason,loc});
  for(const block of blocks){
   const h=chapterHeading(block.text);
   if(h!==null){if(headingBlock)emit(headingBlock,"encabezado-sin-coordenada");heading=h;headingBlock=block;current=null;continue}
   if(block.boundary){if(headingBlock)emit(headingBlock,"encabezado-sin-coordenada");headingBlock=null;heading=null;current=null;emit(block,"introduccion-o-limite");continue}
   const lead=leading(block),valid=lead&&byCode.get(lead.book)?.testament===testament&&(!heading||heading===lead.chapter);
   if(lead&&!valid){if(headingBlock){emit(headingBlock,"encabezado-sin-coordenada");headingBlock=null}current=null;emit(block,"coordenada-incompatible");continue}
   if(valid){if(headingBlock){emit(headingBlock,"encabezado-confirmado",{book:lead.book,chapter:lead.chapter,endChapter:lead.chapter,first:"",last:""});headingBlock=null}current=lead;emit(block,"referencia-inicial",lead)}
   else if(current){emit(block,"continuacion-contextual",{book:current.book,chapter:current.chapter,endChapter:current.chapter,first:"",last:""})}
   else emit(block,"sin-coordenada-confirmada");
  }
  if(headingBlock)emit(headingBlock,"encabezado-sin-coordenada");
  return out
 }

 function verseMarker(l){
  if(!l.bold)return null;
  const label=norm(l.text).replace(/\.$/,""),r=coord(l.href);
  if(!r||r.chapter!==r.endChapter||!/^\d{1,3}[a-z]?(?:\s*[-–—,]\s*\d{1,3}[a-z]?)?$/i.test(label))return null;
  const nums=label.split(/\s*[-–—,]\s*/);
  if(nums[0]!==r.first||((nums[1]||"")!==(r.last||"")))return null;
  return r
 }
 function bookHeading(block){
  if(!block.bookBoundary)return null;
  const t=fold(block.text).replace(/[.!:]+$/,"");
  // Longest names first; never confuse a numbered epistle with the unnumbered book.
  const plain=books.filter(b=>t===fold(b.name));
  if(plain.length===1)return plain[0].code;
  const single=books.filter(b=>!/^\d/.test(b.name)&&t.endsWith(" "+fold(b.name))&&/^(?:el libro|libro|el evangelio|evangelio|la epistola|epistola|la carta|carta|los hechos|hechos|el apocalipsis|apocalipsis|cantar)/.test(t));
  if(single.length===1&&!/\b(?:primera|segunda|tercera|primer|segundo|tercer|i|ii|iii|1|2|3)\b/.test(t))return single[0].code;
  return null
 }
 function extract(blocks,testament,file){
  const out=[];let segment=[],header=null,chapter=null,declared=null;
  const emit=(block,reason,loc=null)=>out.push({file,ordinal:block.ordinal,text:block.text,links:block.links.map(({text,href})=>({text,href})),images:block.images,reason,loc});
  function flush(){
   if(!header){out.push(...extractLegacy(segment,testament,file));segment=[];return}
   const candidates=new Set();
   const allowed=(r,c)=>r&&byCode.get(r.book)?.testament===testament&&r.chapter===c&&(!declared||declared===r.book);
   const c=chapter===0?1:chapter;
   for(const b of segment){
    if(b.center)continue;
    for(const r of [leading(b),...b.links.map(verseMarker)])if(allowed(r,c)&&(chapter!==0||byCode.get(r.book).chapters===1))candidates.add(r.book)
   }
   if(candidates.size!==1){
    // An unresolved group is retained, never assigned to the book named by the filename.
    emit(header,"encabezado-sin-coordenada");
    for(const b of segment)emit(b,"sin-coordenada-confirmada");
   }else{
    const book=[...candidates][0],loc={book,chapter:c,endChapter:c,first:"",last:""};emit(header,"encabezado-confirmado",loc);
    let haveDirect=false;
    for(const b of segment){
     const direct=leading(b);
     if(direct&&!(direct.book===book&&direct.chapter===c)){emit(b,"coordenada-incompatible");continue}
     if(direct&&direct.book===book&&direct.chapter===c){emit(b,"referencia-inicial",direct);haveDirect=true;continue}
     if(b.center){emit(b,"subtitulo-capitulo",loc);continue}
     const marks=b.links.map(verseMarker).filter(r=>r&&r.book===book&&r.chapter===c);
     // Chapter-level placement, not a synthetic verse range.
     emit(b,marks.length?"comentario-capitulo":haveDirect?"continuacion-contextual":"comentario-contextual-capitulo",loc)
    }
   }
   segment=[];header=null;chapter=null
  }
  for(const b of blocks){
   const h=chapterHeading(b.text),bare=/^cap[ií]tulo$/i.test(norm(b.text));
   if(h!==null||bare){flush();header=b;chapter=bare?0:h;continue}
   if(b.boundary){flush();if(b.bookBoundary)declared=bookHeading(b);emit(b,"introduccion-o-limite");continue}
   segment.push(b)
  }
  flush();return out
 }
 function inspect(doc,file){
  const footers=[...doc.querySelectorAll("footer,[style]")].filter(e=>e.tagName==="FOOTER"||style(e.getAttribute("style"))["mso-element"]==="footer"),testament=classify(footers.map(e=>e.textContent).join(" "));
  if(!["AT","NT"].includes(testament))return {testament,blocks:[],rows:[]};
  const ps=[...doc.querySelectorAll("p")].filter(p=>!footers.some(f=>f.contains(p))&&!p.closest("script,style,noscript,template")),blocks=[];
  for(const [ordinal,p] of ps.entries()){
   const text=p.textContent,images=p.querySelectorAll("img").length;if(!norm(text)&&!images)continue;
   const links=[...p.querySelectorAll("a[href]")].map((a,i)=>{
    let prefix="";if(i===0){const range=p.ownerDocument.createRange();range.selectNodeContents(p);range.setEndBefore(a);prefix=range.toString()}
    const weights=[];for(let e=a.firstElementChild||a;e;e=e.parentElement){const w=style(e.getAttribute("style"))["font-weight"];if(w)weights.push(w);if(e===p)break}
    const bold=weights.length?weights[0]==="bold"||/^[6-9]00$/.test(weights[0]):false;
    return {text:a.textContent,href:a.getAttribute("href"),prefix,bold}
   });
   const s=style(p.getAttribute("style")),boundary=s["text-align"]==="center"&&(!!s["border-top"]||/^(?:introducci[oó]n|pr[oó]logo|prefacio|el libro de|el evangelio|la ep[ií]stola|la carta|los hechos)\b/i.test(norm(text)));
   blocks.push({ordinal,text,links,images,boundary,center:s["text-align"]==="center",bookBoundary:s["text-align"]==="center"&&!!s["border-top"]})
  }
  return {testament,blocks,rows:extract(blocks,testament,file)}
 }
 function catalog(rows){
  const exact=new Map(),out=[];
  for(const r of rows){const k=JSON.stringify([r.loc,r.reason,r.text,r.links,r.images]);if(exact.has(k)){exact.get(k).sources.push({file:r.file,ordinal:r.ordinal});continue}const v={loc:r.loc,reason:r.reason,text:r.text,links:r.links,images:r.images,sources:[{file:r.file,ordinal:r.ordinal}]};exact.set(k,v);out.push(v)}return out
 }
 function audit(files,rows){
  const byChapter=new Map(),unassigned=rows.filter(r=>!r.loc),direct=rows.filter(r=>r.reason==="referencia-inicial"||r.reason==="comentario-capitulo"||r.reason==="comentario-por-encabezado");
  for(const r of direct){const k=r.loc.book+":"+r.loc.chapter;if(!byChapter.has(k))byChapter.set(k,new Set());for(const s of r.sources)byChapter.get(k).add(s.file)}
  const missing=[];for(const b of books)for(let c=1;c<=b.chapters;c++)if(!byChapter.has(b.code+":"+c))missing.push(b.code+":"+c);
  return {schema:"SN-BDA-08-INVENTARIO-1",version:"107",files,counts:{AT:files.filter(f=>f.testament==="AT").length,NT:files.filter(f=>f.testament==="NT").length,unknown:files.filter(f=>!["AT","NT","duplicate"].includes(f.testament)).length,duplicates:files.filter(f=>f.testament==="duplicate").length,chapters:byChapter.size,books:new Set([...byChapter.keys()].map(x=>x.split(":")[0])).size,overlaps:[...byChapter.values()].filter(s=>s.size>1).length,chapterLevelRecords:rows.filter(r=>r.reason==="comentario-capitulo").length,headingRecords:rows.filter(r=>r.reason==="comentario-por-encabezado").length,encodingReplacements:files.reduce((n,f)=>n+(f.encodingReplacements||0),0),records:rows.length,unassigned:unassigned.length,exactRepeats:rows.reduce((n,r)=>n+r.sources.length-1,0)},missing}
 }
 function query(rows,book,chapter){return rows.filter(r=>r.loc?.book===book&&r.loc.chapter<=chapter&&r.loc.endChapter>=chapter)}
 // Optional verse filter: use only explicit, already accepted source coordinates.
 function queryVerse(rows,book,chapter,verse){
  const v=Number(verse);if(!Number.isSafeInteger(v)||v<1||v>999)return [];
  return query(rows,book,chapter).filter(r=>{
   const l=r.loc;
   if(r.reason!=="referencia-inicial"||!/^([1-9]\d{0,2})[a-z]?$/i.test(l.first))return false;
   if(l.last&&!/^([1-9]\d{0,2})[a-z]?$/i.test(l.last))return false;
   if(l.endChapter!==l.chapter&&!l.last)return false;
   const first=parseInt(l.first,10),last=l.last?parseInt(l.last,10):first;
   if(l.chapter===l.endChapter&&last<first)return false;
   return (chapter>l.chapter||v>=first)&&(chapter<l.endChapter||v<=last)
  })
 }
 root.SNBDA08={books,classify,decode,coord,leading,verseMarker,chapterHeading,extract,inspect,catalog,audit,query,queryVerse};
})(typeof window==="undefined"?globalThis:window);
