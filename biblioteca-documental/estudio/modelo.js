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
 function leading(block){
  const a=block.links[0];if(!a||!/^\d{1,3}[a-z]?(?:(?:\s*[-–—,]\s*|\s*:\s*)\d{1,3}[a-z]?)*$/i.test(norm(a.text)))return null;
  if(!/^(?:vers?\.?\s*)?\s*$/i.test(norm(a.prefix)))return null;
  return coord(a.href)
 }
 function chapterHeading(text){const m=/^cap[ií]tulo\s+(\d{1,3})$/i.exec(norm(text));return m?Number(m[1]):null}
 function extract(blocks,testament,file){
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
 function inspect(doc,file){
  const footers=[...doc.querySelectorAll("footer,[style]")].filter(e=>e.tagName==="FOOTER"||style(e.getAttribute("style"))["mso-element"]==="footer"),testament=classify(footers.map(e=>e.textContent).join(" "));
  if(!["AT","NT"].includes(testament))return {testament,blocks:[],rows:[]};
  const ps=[...doc.querySelectorAll("p")].filter(p=>!footers.some(f=>f.contains(p))&&!p.closest("script,style,noscript,template")),blocks=[];
  for(const [ordinal,p] of ps.entries()){
   const text=p.textContent,images=p.querySelectorAll("img").length;if(!norm(text)&&!images)continue;
   const links=[...p.querySelectorAll("a[href]")].map(a=>{const range=p.ownerDocument.createRange();range.selectNodeContents(p);range.setEndBefore(a);return {text:a.textContent,href:a.getAttribute("href"),prefix:range.toString()}});
   const s=style(p.getAttribute("style")),boundary=s["text-align"]==="center"&&(!!s["border-top"]||/^(?:introducci[oó]n|pr[oó]logo|prefacio|el libro de|el evangelio|la ep[ií]stola|la carta|los hechos)\b/i.test(norm(text)));
   blocks.push({ordinal,text,links,images,boundary})
  }
  return {testament,blocks,rows:extract(blocks,testament,file)}
 }
 function catalog(rows){
  const exact=new Map(),out=[];
  for(const r of rows){const k=JSON.stringify([r.loc,r.reason,r.text,r.links,r.images]);if(exact.has(k)){exact.get(k).sources.push({file:r.file,ordinal:r.ordinal});continue}const v={loc:r.loc,reason:r.reason,text:r.text,links:r.links,images:r.images,sources:[{file:r.file,ordinal:r.ordinal}]};exact.set(k,v);out.push(v)}return out
 }
 function audit(files,rows){
  const byChapter=new Map(),unassigned=rows.filter(r=>!r.loc),direct=rows.filter(r=>r.reason==="referencia-inicial");
  for(const r of direct){const k=r.loc.book+":"+r.loc.chapter;if(!byChapter.has(k))byChapter.set(k,new Set());for(const s of r.sources)byChapter.get(k).add(s.file)}
  const missing=[];for(const b of books)for(let c=1;c<=b.chapters;c++)if(!byChapter.has(b.code+":"+c))missing.push(b.code+":"+c);
  return {schema:"SN-BDA-08-INVENTARIO-1",version:"102",files,counts:{AT:files.filter(f=>f.testament==="AT").length,NT:files.filter(f=>f.testament==="NT").length,unknown:files.filter(f=>!["AT","NT","duplicate"].includes(f.testament)).length,duplicates:files.filter(f=>f.testament==="duplicate").length,chapters:byChapter.size,books:new Set([...byChapter.keys()].map(x=>x.split(":")[0])).size,overlaps:[...byChapter.values()].filter(s=>s.size>1).length,records:rows.length,unassigned:unassigned.length,exactRepeats:rows.reduce((n,r)=>n+r.sources.length-1,0)},missing}
 }
 function query(rows,book,chapter){return rows.filter(r=>r.loc?.book===book&&r.loc.chapter<=chapter&&r.loc.endChapter>=chapter)}
 root.SNBDA08={books,classify,coord,leading,chapterHeading,extract,inspect,catalog,audit,query};
})(typeof window==="undefined"?globalThis:window);
