"use strict";
(function(root){
 const VERSION="107",SCHEMA="SN-BDA-08-CATALOGO-1",LIMIT=128*1024*1024,COMPRESSED=64*1024*1024,enc=new TextEncoder(),dec=new TextDecoder("utf-8",{fatal:true});
 function aad(binding){if(!/^[a-f0-9]{64}$/.test(binding))throw Error("Huella de origen inválida.");return enc.encode(SCHEMA+"|"+VERSION+"|"+binding)}
 function validate(p){
  const M=root.SNBDA08,P=root.SNBDA08Private;
  if(p?.schema!==SCHEMA||p.version!==VERSION||!Array.isArray(p.rows)||!p.rows.length||p.rows.length>30000||p.report?.version!==VERSION||p.report?.schema!=="SN-BDA-08-INVENTARIO-1")throw Error("Catálogo incompatible.");
  P.manifest(p.report.files);const books=new Map(M.books.map(b=>[b.code,b])),files=new Map(p.report.files.map(f=>[f.name,f]));
  const reasons=new Set(["referencia-inicial","encabezado-confirmado","encabezado-sin-coordenada","introduccion-o-limite","continuacion-contextual","coordenada-incompatible","sin-coordenada-confirmada","comentario-capitulo","comentario-contextual-capitulo","subtitulo-capitulo","comentario-por-encabezado"]);
  for(const r of p.rows){
   if(!r||typeof r.text!=="string"||!reasons.has(r.reason)||!Array.isArray(r.links)||!Array.isArray(r.sources)||!r.sources.length||!Number.isSafeInteger(r.images)||r.images<0)throw Error("Registro inválido.");
   if(r.loc){const l=r.loc,b=books.get(l.book);if(!b||!Number.isSafeInteger(l.chapter)||!Number.isSafeInteger(l.endChapter)||l.chapter<1||l.endChapter<l.chapter||l.endChapter>b.chapters||typeof l.first!=="string"||typeof l.last!=="string")throw Error("Coordenada inválida.")}
   for(const s of r.sources){const f=files.get(s.file);if(!f||!Number.isSafeInteger(s.ordinal)||s.ordinal<0||r.loc&&f.testament!==books.get(r.loc.book).testament)throw Error("Procedencia inválida.")}
   for(const l of r.links)if(typeof l.text!=="string"||typeof l.href!=="string")throw Error("Referencia inválida.")
  }
  const audit=M.audit(p.report.files,p.rows);if(JSON.stringify(audit.counts)!==JSON.stringify(p.report.counts)||JSON.stringify(audit.missing)!==JSON.stringify(p.report.missing))throw Error("Recuento de catálogo inconsistente.");
  return p
 }
 async function encode(key,binding,report,rows){
  const raw=enc.encode(JSON.stringify(validate({schema:SCHEMA,version:VERSION,report,rows})));if(raw.length>LIMIT)throw Error("Catálogo demasiado grande.");
  const compressed=await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer();if(compressed.byteLength>COMPRESSED)throw Error("Catálogo comprimido demasiado grande.");
  const iv=crypto.getRandomValues(new Uint8Array(12)),cipher=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:aad(binding)},key,compressed);return new Uint8Array(await new Blob([iv,cipher]).arrayBuffer())
 }
 async function decode(key,binding,bytes){
  if(!bytes||bytes.length<29||bytes.length>COMPRESSED+28)throw Error("Catálogo cifrado inválido.");
  const raw=await crypto.subtle.decrypt({name:"AES-GCM",iv:bytes.slice(0,12),additionalData:aad(binding)},key,bytes.slice(12)),reader=new Blob([raw]).stream().pipeThrough(new DecompressionStream("gzip")).getReader(),parts=[];let size=0;
  try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>LIMIT)throw Error("Catálogo descomprimido demasiado grande.");parts.push(value)}}finally{await reader.cancel().catch(()=>{})}
  return validate(JSON.parse(dec.decode(await new Blob(parts).arrayBuffer())))
 }
 root.SNBDA08Cache={encode,decode,validate,VERSION};
})(typeof window==="undefined"?globalThis:window);
