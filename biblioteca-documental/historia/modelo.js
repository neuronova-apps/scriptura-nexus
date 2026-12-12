"use strict";
(function(root){
 const SCHEMA="SN-BDA-10-HFC-1",MAX=32*1024*1024,RAW=64*1024*1024,enc=new TextEncoder(),dec=new TextDecoder("utf-8",{fatal:true}),aad=enc.encode(SCHEMA);
 const sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",b)),v=>v.toString(16).padStart(2,"0")).join("");
 function base64(b){let s="";for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(s)}
 function bytes(s){if(typeof s!=="string"||s.length>RAW*2)throw Error("Contenido fuera del límite.");return Uint8Array.from(atob(s),c=>c.charCodeAt(0))}
 function describe(name,text){
  if(/^SN_HFC_DOC_.+\.md$/i.test(name)){
   const header=/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(text)?.[1]||"";
   const value=k=>{const a=new RegExp("^"+k+":\\s*([^\\r\\n]+)","m").exec(header);return a?a[1].trim().replace(/^["']|["']$/g,""):""};
   const code=value("code"),title=/^#\s+(.+)$/m.exec(text)?.[1]||value("title")||name;
   return {kind:"hfc",code:/^DOC-(?:\d{3}|012A)$/.test(code)?code:null,title,status:value("status")||"sin_estado_explicito",version:value("version")||null}
  }
  const block=/^SN_HFC_BLOQ_(0[1-6])_.+\.md$/i.exec(name);
  if(block)return {kind:"hfc-bloque",code:"HFC-BLOQ-"+block[1],title:/^#\s+(.+)$/m.exec(text)?.[1]||name,status:"fuente_consolidada",version:"v1_consolidado"};
  if(/^Diccionario de la Historia de la Iglesia Lexham\.html?$/i.test(name))return {kind:"lexham-historia",code:null,title:"Diccionario de la Historia de la Iglesia Lexham",status:"fuente_original_perfil_pendiente",version:null};
  throw Error("Archivo ajeno a Historia de la fe cristiana: "+name)
 }
 async function prepare(files,guard=()=>{},progress=()=>{}){
  if(!files.length||files.length>64)throw Error("Selecciona los documentos HFC disponibles y, opcionalmente, el HTML histórico.");
  const seen=new Set(),names=new Set(),rows=[];let total=0;
  for(const f of files){guard();if(!f.name||f.name.length>240||/[\\/\u0000-\u001f]/.test(f.name)||names.has(f.name)||f.size<1||f.size>RAW||total+f.size>RAW)throw Error("Selección inválida o demasiado grande.");names.add(f.name);total+=f.size;const b=new Uint8Array(await f.arrayBuffer()),hash=await sha(b);guard();if(seen.has(hash))throw Error("Original idéntico repetido: "+f.name);seen.add(hash);const meta=describe(f.name,dec.decode(b));rows.push({name:f.name,bytes:b.length,sha256:hash,...meta,data:base64(b)});progress(rows.length,files.length)}
  return {schema:SCHEMA,rows}
 }
 const ACCEPTED_SHA="8e80cb0e804da6f6a53010679c24d6d2a34b0ae7486394b1152d83a56cdef304";
 const expectedIds=[...Array.from({length:30},(_,i)=>"DOC-"+String(i+1).padStart(3,"0")),"DOC-012A",...Array.from({length:6},(_,i)=>"HFC-BLOQ-0"+(i+1))];
 function matchInventory(inv,rows){
  if(inv?.etapa!=="HFC-RD-05"||inv.totales?.total_corpus!==37||inv.totales?.doctrinales!==31||inv.totales?.bloques_historicos!==6||inv.totales?.todos_integros!==true||!Array.isArray(inv.documentos)||inv.documentos.length!==37)throw Error("Inventario definitivo incompatible.");
  if(!Array.isArray(rows)||rows.length!==37)throw Error("Se requieren los 37 Markdown aceptados.");
  const ids=new Set(),names=new Set(),hashes=new Set(),map=new Map(rows.map(r=>[r.name,r]));
  for(const d of inv.documentos){
   const block=/^HFC-BLOQ-0[1-6]$/.test(d.id),name=d.ruta_consolidada?.split("/").pop(),prefix="data/review/antigravity/hfc/HFC-RD-04/corpus_consolidado/"+(block?"bloques_historicos/":"documentos_doctrinales/");
   if(!expectedIds.includes(d.id)||ids.has(d.id)||names.has(name)||hashes.has(d.sha256_consolidado)||d.integridad_verificada!==true||typeof d.titulo!=="string"||!d.titulo.trim()||d.tipo!==(block?"bloque_historico_complementario":"estudio_doctrinal")||d.version!==(block?"v1_consolidado":"v2")||d.ruta_consolidada!==prefix+name||!(block?/^SN_HFC_BLOQ_0[1-6]_.+\.md$/:/^SN_HFC_DOC_.+_v2\.md$/).test(name)||!/^[a-f0-9]{64}$/.test(d.sha256_consolidado))throw Error("Entrada no autorizada en inventario.");
   const r=map.get(name);
   if(!r||r.sha256!==d.sha256_consolidado||r.kind!==(block?"hfc-bloque":"hfc"))throw Error("Falta el archivo aceptado o su huella no coincide: "+name);
   ids.add(d.id);names.add(name);hashes.add(d.sha256_consolidado);
  }
  if(map.size!==37||ids.size!==37)throw Error("Corpus incompleto o duplicado.");
  return inv.documentos;
 }
 async function acceptedRows(p,guard=()=>{}){
  if(typeof p.acceptance!=="string"||p.acceptance.length>262144)throw Error("Falta inventario definitivo HFC-RD-05.");
  const b=bytes(p.acceptance);
  if(await sha(b)!==ACCEPTED_SHA)throw Error("El inventario no coincide con el aceptado el 12/12/2026.");
  guard();return matchInventory(JSON.parse(dec.decode(b)),p.rows);
 }
 async function prepareAccepted(files,inventory,guard=()=>{},progress=()=>{},previous=null){
  if(files.length!==(previous?6:37)||!inventory||inventory.size<1||inventory.size>131072)throw Error(previous?"Selecciona el inventario definitivo y los seis bloques históricos.":"Selecciona el inventario definitivo y los 37 Markdown aceptados.");
  const b=new Uint8Array(await inventory.arrayBuffer());
  if(await sha(b)!==ACCEPTED_SHA)throw Error("El inventario no coincide con el aceptado el 12/12/2026.");
  guard();const p=await prepare(files,guard,progress);if(previous){await validate(previous,guard);if(previous.acceptance!==undefined||previous.rows.length!==31||previous.rows.some(r=>r.kind!=="hfc")||p.rows.some(r=>r.kind!=="hfc-bloque"))throw Error("La colección anterior no es un lote doctrinal de 31 documentos.");p.rows=[...previous.rows.map(r=>({...r,...describe(r.name,dec.decode(bytes(r.data)))})),...p.rows]}p.acceptance=base64(b);await validate(p,guard);return p;
 }
 async function validate(p,guard=()=>{}){
  if(p?.schema!==SCHEMA||!Array.isArray(p.rows)||!p.rows.length||p.rows.length>64)throw Error("Colección incompatible.");
  const names=new Set(),hashes=new Set();let total=0;
  for(const r of p.rows){guard();if(typeof r.name!=="string"||r.name.length>240||/[\\/\u0000-\u001f]/.test(r.name)||names.has(r.name)||hashes.has(r.sha256)||!Number.isSafeInteger(r.bytes)||r.bytes<1||total+r.bytes>RAW)throw Error("Inventario incompatible.");const b=bytes(r.data);if(b.length!==r.bytes||await sha(b)!==r.sha256)throw Error("Huella de original incorrecta.");const m=describe(r.name,dec.decode(b));if(Object.keys(m).some(k=>m[k]!==r[k]&&!(p.acceptance===undefined&&k==="code"&&m.code==="DOC-012A"&&r.code===null)))throw Error("Metadatos no concordantes.");total+=r.bytes;names.add(r.name);hashes.add(r.sha256)}
  if(p.acceptance!==undefined)await acceptedRows(p,guard);
  guard();return p
 }
 function audit(p){const official=p.acceptance?new Map(JSON.parse(dec.decode(bytes(p.acceptance))).documentos.map(d=>[d.ruta_consolidada.split("/").pop(),d])):new Map(),rows=p.rows.map(({data,...r})=>{const d=official.get(r.name);return d?{...r,code:d.id,title:d.titulo,acceptedVersion:d.version,acceptanceStatus:"aceptado_con_reservas_documentadas"}:r}),h=rows.filter(r=>r.kind==="hfc"),ids=new Map();for(const r of h)if(r.code)ids.set(r.code,(ids.get(r.code)||0)+1);return {schema:"SN-BDA-10-INVENTARIO-1",referenceHFC:31,referenceBlocks:6,accepted:p.acceptance!==undefined,files:rows,hfc:h.length,blocks:rows.filter(r=>r.kind==="hfc-bloque").length,dictionary:rows.filter(r=>r.kind==="lexham-historia").length,distinctCodes:ids.size,duplicateCodes:[...ids].filter(([,n])=>n>1).map(([code,count])=>({code,count})),withoutCode:h.filter(r=>!r.code).length,states:h.reduce((a,r)=>(a[r.status]=(a[r.status]||0)+1,a),Object.create(null)),limitations:["Inventario de originales, no revisión histórica o doctrinal","El número de documentos no prueba una historia cronológica completa","El diccionario se consulta como fuente sin artículo acreditado"]}}
 async function seal(key,p){const raw=enc.encode(JSON.stringify(p));if(raw.length>RAW*2)throw Error("Paquete demasiado grande.");const z=await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer();if(z.byteLength>MAX-28)throw Error("Copia comprimida excede 32 MiB.");const iv=crypto.getRandomValues(new Uint8Array(12)),cipher=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:aad},key,z);return new Blob([iv,cipher])}
 async function open(key,b,guard=()=>{}){if(!b||b.size<29||b.size>MAX)throw Error("Copia cifrada incompatible.");const z=await crypto.subtle.decrypt({name:"AES-GCM",iv:await b.slice(0,12).arrayBuffer(),additionalData:aad},key,await b.slice(12).arrayBuffer());guard();const reader=new Blob([z]).stream().pipeThrough(new DecompressionStream("gzip")).getReader(),parts=[];let n=0;try{for(;;){guard();const r=await reader.read();if(r.done)break;n+=r.value.length;if(n>RAW*2)throw Error("Copia descomprimida demasiado grande.");parts.push(r.value)}}finally{await reader.cancel().catch(()=>{})}return validate(JSON.parse(dec.decode(await new Blob(parts).arrayBuffer())),guard)}
 const db=()=>new Promise((ok,no)=>{const r=indexedDB.open("sn-bda-hfc-private-v1",1);r.onupgradeneeded=()=>r.result.createObjectStore("data");r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(Error("Cierra otras pestañas."))});
 async function read(){const d=await db();try{return await new Promise((ok,no)=>{const store=d.transaction("data").objectStore("data"),r=store.get("collection-accepted");r.onsuccess=()=>{if(r.result)return ok(r.result);const old=store.get("collection");old.onsuccess=()=>ok(old.result||null);old.onerror=()=>no(old.error)};r.onerror=()=>no(r.error)})}finally{d.close()}}
 async function save(b,guard,accepted=false){const d=await db();try{guard();await new Promise((ok,no)=>{const tx=d.transaction("data","readwrite");tx.oncomplete=ok;tx.onabort=()=>no(Error("No se guardó: existe una colección o falta espacio."));tx.objectStore("data").add(b,accepted?"collection-accepted":"collection")})}finally{d.close()}}
 const source=r=>dec.decode(bytes(r.data));
 const api={SCHEMA,describe,prepare,prepareAccepted,acceptedRows,matchInventory,validate,audit,seal,open,read,save,source,sha};if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA10=api;
})(globalThis);
