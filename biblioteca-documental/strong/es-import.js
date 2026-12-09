"use strict";
(function(root){
 const M=root.SNStrongES,edition="Nueva concordancia Strong exhaustiva, Editorial Caribe (2002)",schema="SN-BDA-STRONG-ES-1";
 const clean=s=>String(s??"").normalize("NFKC").replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069\u061c]/g,"").replace(/\u00ad/g,"").replace(/\s+/g," ").trim();
 const family=s=>{const h=/[\p{Script=Hebrew}\ufb1d-\ufb4f]/u.test(s),g=/\p{Script=Greek}/u.test(s);return h&&!g?"H":g&&!h?"G":""};
 function hint(name){
  const m=/^Diccionario Strong de Palabras Originales del Antiguo y Nuevo T(?:\s+(\d+))?\.pdf$/i.exec(name);
  if(!m)return "";const n=+(m[1]||1);return n>=1&&n<=22?([7,8,17,18,19,20,21,22].includes(n)?"G":"H"):""
 }
 function validCode(k){const m=/^([HG])([1-9]\d{0,3})$/.exec(k);if(!m)return false;const n=+m[2];return m[1]==="H"?n<=8674&&![3400,4187].includes(n):n<=5624&&![1685,2717].includes(n)&&!(n>=3203&&n<=3302)}
 // Text items are grouped by baseline and separated by page column. Never use
 // the PDF's internal stream order to concatenate both columns.
 function pdfLines(items,width,height,tolerance=2.5){
  const cols=[[],[]];for(const it of items){if(typeof it.str!=="string"||!it.str.trim())continue;const x=it.transform[4],y=height-it.transform[5];if(y<35||y>height-66)continue;cols[x<width/2?0:1].push({x,y,s:it.str,w:it.width||0})}
  const out=[];for(let c=0;c<2;c++){const sorted=cols[c].sort((a,b)=>a.y-b.y||a.x-b.x),rows=[];
   for(const item of sorted){let r=rows[rows.length-1];if(!r||Math.abs(r.y-item.y)>tolerance){r={y:item.y,parts:[]};rows.push(r)}r.parts.push(item)}
   for(const row of rows){row.parts.sort((a,b)=>a.x-b.x);let s="",end=null;for(const p of row.parts){if(s&&p.x-end>1.7&&!/\s$/.test(s)&&!/^\s/.test(p.s))s+=" ";s+=p.s;end=Math.max(end??p.x,p.x+p.w)}
    const x=row.parts[0].x,header=x<width*(c===0?.205:.59);out.push({text:clean(s),header})}
  }return out
 }
 function parseLines(lines,language,name){
  const entries=Object.create(null),warnings=[];let pending=null;
  function finish(){if(!pending)return;const {code,body,page}=pending;pending=null;const full=clean(body.join(" "));if(!full||!validCode(code))return;
   const m=/^([\p{Script=Hebrew}\p{Script=Greek}\p{M}\ufb1d-\ufb4f\u05be\u05f3\u05f4]+(?:\s+[\p{Script=Hebrew}\p{Script=Greek}\p{M}\ufb1d-\ufb4f\u05be\u05f3\u05f4]+)*)/u.exec(full);
   const lemma=m?clean(m[1]):"",text=clean(m?full.slice(m[0].length):full);
   if(!lemma||family(lemma)!==code[0]||!text||text.length>50000){warnings.push(code+": lectura incompleta");return}
   const v={lemma,text,source:name,page:page||null};const vs=entries[code]??(entries[code]=[]);
   if(!vs.some(x=>x.lemma===v.lemma&&x.text===v.text)){if(vs.length<10)vs.push(v);else warnings.push(code+": variantes exceden límite")}
  }
  for(let i=0;i<lines.length;i++){const line=lines[i],s=clean(line.text);if(!s)continue;
   if(/^(?:Strong,\s*J\.|Exportado de Estudio|DICCIONARIO DE|PALABRAS HEBREAS Y|PALABRAS GRIEGAS|ARAMEAS$|GRIEGAS$)/i.test(s))continue;
   if(/^[\p{Script=Hebrew}\p{Script=Greek}\p{M}]{1,3}$/u.test(s)&&!pending)continue;
   const m=/^(?:([HG])\s*)?(\d{1,4})\s*(?:[.:]\s*|\s+|$)(.*)$/i.exec(s);
   if(m&&line.header!==false){
    const rest=clean(m[3]),next=clean(lines[i+1]?.text||""),head=/^[\p{Script=Hebrew}\p{Script=Greek}\p{M}\ufb1d-\ufb4f\s]+/u.exec(rest||next)?.[0]||"",native=family(head);
    const prefix=m[1]?.toUpperCase()||language||native;
    // A number in a running definition is not a new entry; require an
    // original-script headword, or an explicit Strong prefix.
    const starts=/^[\p{Script=Hebrew}\p{Script=Greek}\p{M}\ufb1d-\ufb4f]/u.test(rest)||(!rest&&/^[\p{Script=Hebrew}\p{Script=Greek}\p{M}\ufb1d-\ufb4f]/u.test(clean(next)));
    if((starts||m[1])&&prefix&&(!native||prefix===native)){finish();const code=prefix+Number(m[2]);if(validCode(code))pending={code,body:[rest],page:line.page};else warnings.push(code+": fuera del inventario de esta edición");continue}
   }
   if(pending)pending.body.push(s)
  }finish();return {entries,warnings}
 }
 function htmlLines(text){
  // Parse in an inert template: scripts, links and remote images are never
  // inserted into the visible document.
  const template=document.createElement("template");template.innerHTML=text;
  for(const node of template.content.querySelectorAll("script,style,iframe,object,embed,link,meta,svg,noscript"))node.remove();
  const lines=[];let buf="";const flush=()=>{if(clean(buf))lines.push({text:clean(buf),header:true});buf=""};
  const block=/^(P|DIV|LI|TR|H[1-6]|SECTION|ARTICLE|BLOCKQUOTE|DT|DD|BR|HR)$/;
  function walk(node){if(node.nodeType===3){buf+=node.textContent;return}if(node.nodeType!==1&&node.nodeType!==11)return;const isBlock=block.test(node.tagName||"");if(isBlock)flush();for(const child of node.childNodes)walk(child);if(node.tagName==="TD"||node.tagName==="TH")buf+=" ";if(isBlock)flush()}walk(template.content);flush();return lines
 }
 let pdfModule;
 async function pdf(file,language,progress,repair=false){
  if(!pdfModule)pdfModule=import("./vendor/pdf.min.mjs").catch(e=>{pdfModule=null;throw e});const lib=await pdfModule;lib.GlobalWorkerOptions.workerSrc=new URL("./vendor/pdf.worker.min.mjs",location.href).href;
  const task=lib.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,useWasm:false,disableFontFace:true,useSystemFonts:false,verbosity:0,enableXfa:false});
  try{const doc=await task.promise;if(doc.numPages>400)throw Error("El PDF supera 400 páginas.");let lines=[],alternate=[],n=0;
   for(let i=1;i<=doc.numPages;i++){const p=await doc.getPage(i),v=p.getViewport({scale:1});if(p.rotate!==0)throw Error("PDF girado; requiere revisión antes de importar.");
    const content=await p.getTextContent();n+=content.items.filter(it=>typeof it.str==="string"&&it.str.trim()).length;
    lines.push(...pdfLines(content.items,v.width,v.height).map(row=>({...row,page:i})));if(repair)alternate.push(...pdfLines(content.items,v.width,v.height,1.2).map(row=>({...row,page:i})));p.cleanup();progress(i,doc.numPages)}
   if(!n)throw Error("El PDF no contiene texto seleccionable; no se aplicó OCR.");const result=parseLines(lines,language,file.name);if(repair){const alt=parseLines(alternate,language,file.name);for(const [k,vs] of Object.entries(alt.entries)){if(!result.entries[k]&&vs.length===1)result.entries[k]=vs;else if(!result.entries[k]&&vs.length>1)result.warnings.push(k+": lecturas alternativas en extracción; no incorporadas")}}return result
  }finally{await task.destroy()}
 }
 function build(entries,sources,status="partial-review"){
  const counts={H:0,G:0};for(const k of Object.keys(entries))counts[k[0]]++;
  return M.validate({schema,edition,status,counts,sources,entries})
 }
 function merge(old,next){
  M.validate(next);if(!old)return {pack:next,added:Object.keys(next.entries).length,duplicates:0,variants:0,skipped:0};
  M.validate(old);const entries=Object.create(null);for(const [k,vs] of Object.entries(old.entries))entries[k]=vs.slice();let added=0,duplicates=0,variants=0,skipped=0,changed=false;
  for(const [k,vs] of Object.entries(next.entries)){
   if(!entries[k]){entries[k]=vs.slice();added++;changed=true;continue}
   for(const v of vs){if(entries[k].some(o=>clean(o.lemma)===clean(v.lemma)&&clean(o.text)===clean(v.text))){duplicates++;continue}
    if(old.status==="reviewed"||entries[k].length>=10){skipped++;continue}entries[k].push(v);variants++;changed=true}
  }
  if(old.status==="reviewed"&&changed)throw Error("No se modifica una colección revisada con un lote provisional.");
  const sources=old.sources.slice(),known=new Set(sources.map(s=>s?.sha256||JSON.stringify(s)));for(const s of next.sources){const k=s?.sha256||JSON.stringify(s);if(!known.has(k)){known.add(k);sources.push(s)}}
  return {pack:build(entries,sources,old.status==="reviewed"?"reviewed":"partial-review"),added,duplicates,variants,skipped}
 }
 async function readFile(file,language,progress=()=>{},repair=false){
  if(file.size>32*1024*1024)throw Error("Archivo superior a 32 MB.");
  const name=file.name,ext=name.split(".").pop().toLowerCase();if(ext==="json"){if(file.size>16*1024*1024)throw Error("Paquete demasiado grande.");return {pack:M.validate(JSON.parse(await file.text())),warnings:[]}}
  const inferred=hint(name);if(language!=="auto"&&inferred&&inferred!==language)throw Error("El idioma elegido no coincide con el tramo conocido del archivo.");
  const lang=language==="auto"?inferred:language;
  let res;if(ext==="pdf")res=await pdf(file,lang,progress,repair);else if(["html","htm"].includes(ext))res=parseLines(htmlLines(await file.text()),lang,name);else throw Error("Formato no admitido.");
  if(!Object.keys(res.entries).length)throw Error("No se identificaron entradas Strong con texto original. Revisa el archivo y el idioma.");
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",await file.arrayBuffer())),x=>x.toString(16).padStart(2,"0")).join("");
  return {pack:build(res.entries,[{file:name,sha256:digest,count:Object.keys(res.entries).length}]),warnings:res.warnings}
 }
 function fillMissing(old,next){M.validate(old);M.validate(next);if(old.status==="reviewed")throw Error("La colección revisada no necesita este procedimiento.");const entries=Object.create(null);let skipped=0;for(const [k,vs] of Object.entries(next.entries)){if(Object.hasOwn(old.entries,k)||!validCode(k)){skipped++;continue}entries[k]=vs.slice()}const keys=Object.keys(entries);if(!keys.length)return {pack:old,added:0,duplicates:skipped,variants:0,skipped:0};const merged=merge(old,build(entries,next.sources));return {...merged,duplicates:skipped}}
 root.SNStrongImport={fillMissing,validCode,pdfLines,parseLines,htmlLines,hint,merge,readFile,build};
})(typeof window==="undefined"?globalThis:window);
