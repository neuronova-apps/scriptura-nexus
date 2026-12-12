"use strict";
(function(root){
 const pause=()=>new Promise(resolve=>setTimeout(resolve,0));
 async function dictionary(files,progress=()=>{},guard=()=>{},D=root){
  const M=D.SNBDA07Inventory,E=D.SNBDA07Extraction,L=D.SNBDA07Links;
  const step=async s=>{guard();progress(s);await pause();guard()};
   const rows=[],parsed=[],seen=new Set();
   for(const [i,file] of files.entries()){
    guard();
    await step("Diccionario: archivo "+(i+1)+" de "+files.length);
    try{
     if(!/\.html?$/i.test(file.name)||file.size>32*1024*1024)throw Error("Formato o tamaño no admitido.");
     const bytes=await file.arrayBuffer(),sha256=[...new Uint8Array(await crypto.subtle.digest("SHA-256",bytes))].map(x=>x.toString(16).padStart(2,"0")).join("");
     let text=new TextDecoder("utf-8").decode(bytes);
     if(text.includes("\ufffd"))text=new TextDecoder("windows-1252").decode(bytes);
     // Inert template: never attach imported content to the live document.
     const template=document.createElement("template");template.innerHTML=text;
     template.content.querySelectorAll("script,style,iframe,object,embed,link,meta,noscript").forEach(x=>x.remove());
     const meta=M.inspectDocument(template.content),row={name:file.name,bytes:file.size,sha256,...meta};
     if(["lexham","thematic"].includes(meta.work)&&!seen.has(sha256)){const result=E.parse(template.content,meta.work);row.extraction=E.summarize(result);result.file=file.name;parsed.push(result);seen.add(sha256)}
     rows.push(row)
    }catch{rows.push({name:file.name,bytes:file.size,work:"error"})}
   }
   guard();await step("Diccionario: organizando artículos y referencias…");
   const report=M.summarize(rows);report.schema="SN-BDA-07-EXTRACCION-1";report.version="097";report.extraction=E.reconcile(parsed);const records=E.catalog(parsed);report.reconciliation=E.diagnose(records);report.references=L.audit(records);guard();return {report,records};

 }
 async function study(source,progress=()=>{},guard=()=>{},D=root){
  const M=D.SNBDA08,R=D.SNBDA08Reconcile;
  const step=async s=>{guard();progress(s);await pause();guard()};
  const inventory=[],parsed=[],samples=[],seen=new Set();let total=0;
   for(const [i,f] of source.entries()){
    guard();await step("Biblia de estudio: archivo "+(i+1)+" de "+source.length);
    try{total+=f.size;if(total>256*1024*1024||f.size>32*1024*1024||!(/\.html?$/i.test(f.name)))throw Error("Formato o tamaño no admitido");
     const bytes=await f.arrayBuffer(),sha256=[...new Uint8Array(await crypto.subtle.digest("SHA-256",bytes))].map(x=>x.toString(16).padStart(2,"0")).join("");
     if(seen.has(sha256)){inventory.push({name:f.name,bytes:f.size,sha256,testament:"duplicate"});continue}seen.add(sha256);
     const decoded=M.decode(bytes),text=decoded.text;
     const t=document.createElement("template");t.innerHTML=text;t.content.querySelectorAll("script,style,iframe,object,embed,link,meta,noscript").forEach(x=>x.remove());
     const r=M.inspect(t.content,f.name);inventory.push({name:f.name,bytes:f.size,sha256,testament:r.testament,encodingReplacements:decoded.replacements,paragraphs:r.blocks.length,assigned:r.rows.filter(x=>x.loc).length,unassigned:r.rows.filter(x=>!x.loc).length});parsed.push(...r.rows);samples.push({file:f.name,testament:r.testament,blocks:r.blocks})
    }catch{inventory.push({name:f.name,bytes:f.size,testament:"error"})}
   }
   guard();await step("Biblia de estudio: conciliando capítulos y referencias…");const baseline=M.audit(inventory,M.catalog(parsed)),reconciliation=R.reconcile(samples,parsed,baseline.missing);
   const countsByFile=new Map();for(const r of parsed){if(!countsByFile.has(r.file))countsByFile.set(r.file,{assigned:0,unassigned:0});countsByFile.get(r.file)[r.loc?"assigned":"unassigned"]++}
   for(const f of inventory){if(countsByFile.has(f.name))Object.assign(f,countsByFile.get(f.name))}
   const catalog=M.catalog(parsed),audit=M.audit(inventory,catalog);audit.reconciliation=reconciliation;guard();return {report:audit,rows:catalog}
 }
 function checkOriginals(original,report,kind){const actual=new Map(report.files.map(x=>[x.name,x])),field=kind==="dictionary"?"work":"testament";if(actual.size!==original.rows.length||!original.rows.every(x=>{const y=actual.get(x.name);return y&&y.sha256===x.sha256&&y.bytes===x.bytes&&y[field]===x[field]}))throw Error("Los originales se conservaron, pero la extracción no coincide con el inventario.");}
 async function ensure(kind,key,bytes,progress=()=>{},guard=()=>{},D=root){
  if(!["dictionary","study"].includes(kind))throw Error("Colección desconocida");
  const P=kind==="dictionary"?D.SNBDA07Private:D.SNBDA08Private,C=kind==="dictionary"?D.SNBDA07Cache:D.SNBDA08Cache,binding=await P.sha(bytes);guard();
  const saved=await P.read("catalogue");
  if(saved){let cached;try{cached=await C.decode(key,binding,saved)}catch{}guard();if(cached)return cached}
  progress("Autenticando originales de "+(kind==="dictionary"?"Diccionario bíblico":"Biblia de estudio")+"…");await pause();guard();
  const original=await P.unpack(await P.unseal(key,bytes));guard();
  const result=await (kind==="dictionary"?dictionary:study)(original.files,progress,guard,D);checkOriginals(original,result.report,kind);guard();
  progress("Guardando catálogo cifrado de consulta…");await pause();guard();
  const encoded=await C.encode(key,binding,result.report,kind==="dictionary"?result.records:result.rows);guard();await P.writeCache(encoded);guard();
  progress("Comprobando reapertura del catálogo…");await pause();guard();
  const back=await C.decode(key,binding,await P.read("catalogue"));guard();return back
 }
 const api={dictionary,study,checkOriginals,ensure};if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDACatalogBuild=api;
})(globalThis);
