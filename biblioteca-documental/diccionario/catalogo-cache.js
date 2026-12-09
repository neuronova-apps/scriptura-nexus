"use strict";
(function(root){
 const VERSION="097",SCHEMA="SN-BDA-07-CATALOGO-1",LIMIT=128*1024*1024,COMPRESSED=64*1024*1024,enc=new TextEncoder(),dec=new TextDecoder("utf-8",{fatal:true});
 function aad(binding){if(!/^[a-f0-9]{64}$/.test(binding))throw Error("Huella de origen inválida.");return enc.encode(SCHEMA+"|"+VERSION+"|"+binding)}
 function validate(p){
  if(p?.schema!==SCHEMA||p.version!==VERSION||!Array.isArray(p.records)||p.records.length<1||p.records.length>30000||!Array.isArray(p.titles)||p.titles.length!==p.records.length)throw Error("Catálogo incompatible.");
  const report=p.report;if(report?.schema!=="SN-BDA-07-EXTRACCION-1"||report.version!==VERSION||report.selected!==64||report.unique!==64||report.counts?.lexham!==60||report.counts?.thematic!==4||report.counts.error!==0||report.counts.unidentified!==0||report.counts.ambiguous!==0)throw Error("Informe incompleto.");
  root.SNBDA07Private.manifest(report.files);
  const works=new Map(report.files.map(f=>[f.name,f.work])),counts={lexham:0,thematic:0};
  for(const [i,r] of p.records.entries()){
   if(!r||!Object.hasOwn(counts,r.work)||!["article","fragment"].includes(r.kind)||typeof r.title!=="string"||!Array.isArray(r.blocks)||!r.blocks.length||!Array.isArray(r.sources)||!r.sources.length||p.titles[i]!==root.SNBDA07Extraction.searchFold(r.title))throw Error("Registro de catálogo inválido.");
   if(r.kind==="article")counts[r.work]++;
   for(const s of r.sources)if(works.get(s.file)!==r.work||!Number.isSafeInteger(s.ordinal)||s.ordinal<0)throw Error("Procedencia inválida.");
   for(const b of r.blocks){if(!b||!["heading","subsection","author","separator","paragraph"].includes(b.kind)||typeof b.text!=="string"||!Number.isSafeInteger(b.ordinal)||b.ordinal<0||!Array.isArray(b.links)||!Array.isArray(b.images))throw Error("Bloque inválido.");for(const l of b.links)if(typeof l.text!=="string"||typeof l.href!=="string")throw Error("Referencia inválida.");for(const im of b.images)if(typeof im.src!=="string"||typeof im.alt!=="string")throw Error("Imagen inválida.")}
  }
  for(const work of Object.keys(counts))if(report.extraction?.[work]?.distinctExact!==counts[work]||!report.reconciliation?.[work])throw Error("Recuento de catálogo inconsistente.");
  if(!report.references||!["linked","outside-canon","unsupported-range","invalid"].every(k=>Number.isSafeInteger(report.references[k])&&report.references[k]>=0))throw Error("Informe de referencias incompleto.");
  return p
 }
 async function encode(key,binding,report,records){
  const p=validate({schema:SCHEMA,version:VERSION,report,records,titles:records.map(r=>root.SNBDA07Extraction.searchFold(r.title))}),raw=enc.encode(JSON.stringify(p));
  if(raw.length>LIMIT)throw Error("Catálogo demasiado grande.");
  const compressed=await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer();
  if(compressed.byteLength>COMPRESSED)throw Error("Catálogo comprimido demasiado grande.");
  const iv=crypto.getRandomValues(new Uint8Array(12)),cipher=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:aad(binding)},key,compressed);
  return new Uint8Array(await new Blob([iv,cipher]).arrayBuffer())
 }
 async function decode(key,binding,bytes){
  if(!bytes||bytes.length<29||bytes.length>COMPRESSED+28)throw Error("Catálogo cifrado no válido.");
  const raw=await crypto.subtle.decrypt({name:"AES-GCM",iv:bytes.slice(0,12),additionalData:aad(binding)},key,bytes.slice(12)),reader=new Blob([raw]).stream().pipeThrough(new DecompressionStream("gzip")).getReader(),parts=[];let size=0;
  try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>LIMIT)throw Error("Catálogo descomprimido demasiado grande.");parts.push(value)}}finally{await reader.cancel().catch(()=>{})}
  return validate(JSON.parse(dec.decode(await new Blob(parts).arrayBuffer())))
 }
 root.SNBDA07Cache={encode,decode,validate,VERSION};
})(typeof window==="undefined"?globalThis:window);
