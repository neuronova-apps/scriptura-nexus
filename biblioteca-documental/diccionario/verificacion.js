"use strict";
(function(root){
 const M=root.SNBDA07Inventory,E=root.SNBDA07Extraction;
 const norm=s=>String(s??"").replace(/\s+/gu," ").trim();
 function pngName(src){
  const s=String(src??"").trim();
  if(!s||/^(?:[a-z][a-z0-9+.-]*:|\/\/|\/|\\)/i.test(s)||/[?#]/.test(s))return null;
  let name=s.split(/[\\/]/).pop();try{name=decodeURIComponent(name)}catch{return null}
  return /^[^/\\:\u0000-\u001f]{1,240}\.png$/i.test(name)?name:null
 }
 function profile(doc,work){
  const footers=[...doc.querySelectorAll("footer,[style]")].filter(e=>e.tagName==="FOOTER"||M.style(e.getAttribute("style"))["mso-element"]==="footer");
  const allowed=e=>!footers.some(f=>f.contains(e))&&!e.closest("script,style,noscript,template");
  const ps=[...doc.querySelectorAll("p")].filter(allowed),nonempty=ps.filter(p=>norm(p.textContent)),hist=new Map();
  for(const p of nonempty){
   const s=M.style(p.getAttribute("style")),span=[...p.querySelectorAll("span")].find(x=>norm(x.textContent)&&norm(p.textContent).startsWith(norm(x.textContent))),bold=span?M.style(span.getAttribute("style"))["font-weight"]==="bold":false;
   const styles=["margin-top","margin-left","font-size","font-weight","text-align"].map(k=>/^(?:-?\d+(?:\.\d+)?(?:pt|px|em|%)?|normal|bold|left|right|center|justify)$/.test(s[k]||"")?s[k]:"");
   const key=JSON.stringify([...styles,bold]);hist.set(key,(hist.get(key)||0)+1)
  }
  const parsed=E.parse(doc,work),images=[...doc.querySelectorAll("img")].filter(allowed),assets=Object.create(null);
  for(const im of images){const name=pngName(im.getAttribute("src"));if(name)assets[name]=(assets[name]||0)+1}
  return {paragraphs:ps.length,nonemptyParagraphs:nonempty.length,paragraphCharacters:nonempty.reduce((n,p)=>n+norm(p.textContent).length,0),documentCharacters:norm(doc.textContent).length,articles:parsed.articles.length,fragmentParagraphs:parsed.fragments.reduce((n,g)=>n+g.length,0),links:[...doc.querySelectorAll("a[href]")].filter(allowed).length,tables:[...doc.querySelectorAll("table")].filter(allowed).length,lists:[...doc.querySelectorAll("li")].filter(allowed).length,images:images.length,pngReferences:assets,otherImageReferences:images.length-Object.values(assets).reduce((a,b)=>a+b,0),styles:[...hist].sort((a,b)=>b[1]-a[1]).slice(0,30).map(([k,count])=>({profile:JSON.parse(k),count}))}
 }
 function catalogSummary(records){
  const groups=Object.create(null);
  for(const work of ["lexham","thematic"]){const rows=records.filter(r=>r.work===work),fragments=rows.filter(r=>r.kind==="fragment"),named=rows.filter(r=>r.kind==="article"),sources=new Set(rows.flatMap(r=>r.sources.map(s=>s.file)));
   groups[work]={articles:named.length,fragments:fragments.length,fragmentParagraphs:fragments.reduce((n,r)=>n+r.blocks.length,0),fragmentWithContent:fragments.filter(r=>r.blocks.some(b=>b.kind!=="separator"&&(norm(b.text)||b.images.length))).length,sourceFiles:sources.size,articleImages:named.reduce((n,r)=>n+r.blocks.reduce((m,b)=>m+b.images.length,0),0),references:root.SNBDA07Links.audit(rows)}
  }
  return groups
 }
 root.SNBDA07Verify={pngName,profile,catalogSummary};
})(typeof window==="undefined"?globalThis:window);
