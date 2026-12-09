"use strict";
(function(root){
 const fold=s=>String(s??"").normalize("NFKD").replace(/\p{M}/gu,"").toLowerCase().replace(/\s+/g," ").trim();
 const expected={lexham:60,thematic:4};
 function classify(footer){
  const s=fold(footer);
  const lex=/\bdiccionario biblico lexham\b/.test(s)&&/\blexham press\b/.test(s)&&/\b2014\b/.test(s)&&/\bbarry\b/.test(s)&&/\bwentz\b/.test(s);
  const theme=/\bindice tematico completo de la biblia\b/.test(s)&&/\beditorial caribe\b/.test(s)&&/\b2002\b/.test(s)&&/\bstrong\b/.test(s);
  return lex&&theme?"ambiguous":lex?"lexham":theme?"thematic":"unidentified"
 }
 function style(value){return Object.fromEntries(String(value||"").split(";").map(s=>s.split(":").map(x=>x.trim().toLowerCase())).filter(x=>x.length===2))}
 function inspectDocument(doc){
  const footers=[...doc.querySelectorAll("footer,[style]")].filter(e=>e.tagName==="FOOTER"||style(e.getAttribute("style"))["mso-element"]==="footer");
  const work=classify(footers.map(e=>e.textContent).join(" "));
  const paragraphs=[...doc.querySelectorAll("p")].filter(p=>!footers.some(f=>f.contains(p))&&!p.closest("script,style,noscript,template"));
  const count=paragraphs.filter(p=>p.textContent.trim()).length;
  const primaryCandidates=work==="lexham"?paragraphs.filter(p=>style(p.getAttribute("style"))["margin-top"]==="24pt"&&p.textContent.trim()).length:work==="thematic"?paragraphs.filter(p=>{const s=style(p.getAttribute("style"));return s["margin-top"]==="9pt"&&(!s["margin-left"]||s["margin-left"]==="27pt")&&[...p.querySelectorAll("span")].some(x=>style(x.getAttribute("style"))["font-weight"]==="bold"&&x.textContent.trim())}).length:0;
  return {work,paragraphs:count,primaryCandidates,biblicalLinks:[...doc.querySelectorAll("a[href]")].filter(a=>!footers.some(f=>f.contains(a))&&/^https?:\/\/ref\.ly\/[^\s]+$/i.test(a.getAttribute("href"))).length,images:[...doc.querySelectorAll("img")].filter(i=>!footers.some(f=>f.contains(i))).length}
 }
 function summarize(rows){
  const counts={lexham:0,thematic:0,unidentified:0,ambiguous:0,error:0},seen=new Set(),duplicates=[];
  for(const r of rows){if(r.sha256&&seen.has(r.sha256)){duplicates.push(r.name);continue}if(r.sha256)seen.add(r.sha256);counts[Object.hasOwn(counts,r.work)?r.work:"error"]++}
  return {schema:"SN-BDA-07-INVENTARIO-1",scope:"local; metadata y recuentos",expected:{...expected},selected:rows.length,unique:rows.length-duplicates.length,counts,duplicateFiles:duplicates,files:rows}
 }
 root.SNBDA07Inventory={classify,style,inspectDocument,summarize,expected};
})(typeof window==="undefined"?globalThis:window);
