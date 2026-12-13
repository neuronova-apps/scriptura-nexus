"use strict";
(function(root){
 const MAX=96*1024*1024, RAW=64*1024*1024, enc=new TextEncoder(),dec=new TextDecoder("utf-8",{fatal:true}),hex=/^[a-f0-9]{64}$/;
 const AAD=enc.encode("SN-TO-04-PRIVATE-1");
 const sets=Object.freeze({"paquetes/tahot":39,"paquetes/tagnt":27,"paquetes_restringidos/hebrew_ot_plus":39,"paquetes_restringidos/greek_ot_plus":39,"paquetes_restringidos/greek_nt_wh_plus":27});
 const expected=Object.freeze({"TAHOT":[39,929,23261],"TAGNT":[27,260,7958],"Hebrew OT+":[39,928,23191],"Greek OT+":[39,928,22905],"Greek NT WH+":[27,260,7957]});
 const pins=Object.freeze({
 "SN_TO_03_MANIFIESTO_SHA256.txt":"ee557f42f683544894084beaff30e8e9b4e98c6251b882ec82e3ec4fdc90e875",
 "SN_TO_03_CATALOGO_DEFINITIVO.json":"51979858cca5652b217d7d28c4c6fe60fedb8b1b2df682ccc8866e85c9ad9013",
 "SN_TO_03_INVENTARIO_PAQUETES.json":"3b56a3f1f999d8c4cbc2e020b14640f0f73b0faa3965fddf2d4e9ff05104f18c",
 "paquetes/tahot/_index.json.gz":"cb29e5aa2fa509aece685c114196928862c82edb25ac2d795b00e48ad76fca20",
 "paquetes/tagnt/_index.json.gz":"cf69163f2953cc8532cbf37ce657d748f200ae5446d25920d87c014262199dbf",
 "paquetes_restringidos/greek_ot_plus/_index.json.gz":"03d9e6da685309736ea00da73343a1775f21a9c22ff81dc3c947b26005bb7912"});
 const manifestName="SN_TO_03_MANIFIESTO_SHA256.txt";
 const docs=new Set([manifestName,"SN_TO_03_CATALOGO_DEFINITIVO.json","SN_TO_03_INVENTARIO_PAQUETES.json","SN_TO_03_LICENCIAS_ATRIBUCIONES.json","SN_TO_03_ESQUEMA_IMPORTACION.json","SN_TO_03_CONTRATO_INTEGRACION_WEB.md","SN_TO_03_REGISTRO_RESERVAS.json","SN_TO_03_VALIDACION_REORDENAMIENTO_TAGNT.json","SN_TO_03_MATRIZ_INTEGRIDAD_FINAL.json","SN_TO_03_INFORME_VALIDACION_FINAL.md","SN_TO_03_RESULTADOS_PRUEBAS.json","SN_TO_03_INFORME_CONTINUIDAD_GITHUB.md"]);
 const requiredDocs=[manifestName,"SN_TO_03_CATALOGO_DEFINITIVO.json","SN_TO_03_INVENTARIO_PAQUETES.json","SN_TO_03_LICENCIAS_ATRIBUCIONES.json","SN_TO_03_ESQUEMA_IMPORTACION.json","SN_TO_03_CONTRATO_INTEGRACION_WEB.md","SN_TO_03_REGISTRO_RESERVAS.json"];
 function need(v,m){if(!v)throw Error(m)}
 async function sha(b){return [...new Uint8Array(await crypto.subtle.digest("SHA-256",b))].map(x=>x.toString(16).padStart(2,"0")).join("")}
 function canonical(value){
  const p=String(value).replace(/\\/g,"/").replace(/^\.\//,"");
  if(p.split("/").some(s=>s===".."||s==="."||/[\u0000-\u001f]/.test(s)))return null;
  const tail=p.split("/").pop();if(docs.has(tail))return tail;
  const m=p.match(/(?:^|\/)((?:paquetes|paquetes_restringidos)\/[^/]+\/.+)$/);if(!m)return null;
  const path=m[1],dir=path.slice(0,path.lastIndexOf("/")),name=path.split("/").pop();
  if(Object.hasOwn(sets,dir)&&/^(?:[A-Z0-9]{3}|_index)\.json(?:\.gz)?$/.test(name))return path;
  if(path.startsWith("paquetes/recursos_linguisticos/")&&/^[A-Za-z0-9_.\/-]+\.json(?:\.gz)?$/.test(path))return path;
  return null
 }
 function parseManifest(s){
  const map=new Map();let scope=0,number=0;
  for(const line of s.replace(/^\uFEFF/,"").split(/\r?\n/)){
   number++;const value=line.trim();
   if(!value)continue;
   if(/^##\s+AMBITO\s+1:\s+ORIGINALES EN resources\/$/i.test(value)){scope=1;continue}
   if(/^##\s+AMBITO\s+2:\s+ENTREGABLES Y PAQUETES EN SN-TO-03\/$/i.test(value)){scope=2;continue}
   if(value.startsWith("#"))continue;
   if(scope===1&&/^(?:AUSENTE_EN_RESOURCES\s+resources\/.+|[a-fA-F0-9]{64}\s+\[(?:INTACTO=(?:True|False)|NUEVO_DOCX)\]\s+resources\/.+)$/.test(value))continue;
   const m=line.match(/^\s*([a-fA-F0-9]{64})\s+\*?(.+?)\s*$/);
   need(m,"Formato de manifiesto SHA-256 no reconocido en la línea "+number+". No se importaron archivos.");
   if(scope===1){need(m[2].startsWith("resources/"),"Registro inesperado en ámbito de originales, línea "+number);continue}
   const path=canonical(m[2]);if(!path)continue;
   const h=m[1].toLowerCase();need(!map.has(path)||map.get(path)===h,"Huella duplicada y conflictiva: "+path);map.set(path,h)
  }return map
 }
 function plan(map){
  for(const [p,h] of Object.entries(pins))if(p!==manifestName&&map.has(p))need(map.get(p)===h,"La revisión del manifiesto no coincide: "+p);
  const chosen=new Map();
  for(const [p,h] of map){if(p===manifestName)continue;const key=p.replace(/\.json\.gz$/,".json");if(!chosen.has(key)||p.endsWith(".gz"))chosen.set(key,{path:p,sha256:h})}
  for(const [p,h] of Object.entries(pins))if(p!==manifestName){
   const key=p.replace(/\.json\.gz$/,".json"),row=chosen.get(key);
   need(row?.path===p&&row.sha256===h,"Falta archivo definitivo: "+p)
  }
  for(const d of requiredDocs)if(d!==manifestName)need(chosen.has(d),"Falta documento técnico: "+d);
  for(const [dir,n] of Object.entries(sets)){
   const rows=[...chosen.values()].filter(r=>r.path.startsWith(dir+"/"));
   need(rows.length===n+1&&rows.some(r=>/_index\.json(?:\.gz)?$/.test(r.path)),"Inventario incompleto: "+dir)
  }
  need([...chosen.values()].some(r=>r.path.startsWith("paquetes/recursos_linguisticos/")),"Faltan recursos lingüísticos");
  need([...chosen.values()].some(r=>/\/versification_diffs\.json(?:\.gz)?$/.test(r.path)),"Faltan correspondencias de versificación");
  return [{path:manifestName,sha256:pins[manifestName]},...[...chosen.values()].sort((a,b)=>a.path.localeCompare(b.path))]
 }
 async function decodeJSON(bytes,gzip){
  let data=bytes;
  if(gzip){need(typeof DecompressionStream==="function","El navegador no admite gzip");const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip")).getReader(),parts=[];let n=0;try{while(true){const r=await reader.read();if(r.done)break;n+=r.value.length;need(n<=RAW,"JSON descomprimido demasiado grande");parts.push(r.value)}}finally{await reader.cancel().catch(()=>{})}data=new Uint8Array(await new Blob(parts).arrayBuffer())}
  need(data.length<=RAW,"JSON demasiado grande");return JSON.parse(dec.decode(data))
 }
 async function verifyFile(row,b){
  need(b.length>0&&b.length<=RAW,"Tamaño inválido: "+row.path);
  need(await sha(b)===row.sha256,"Huella SHA-256 incorrecta: "+row.path);
  if(/\.json(?:\.gz)?$/.test(row.path)){const j=await decodeJSON(b,row.path.endsWith(".gz"));need(j!==null&&typeof j==="object","JSON no estructurado: "+row.path);return j}
 }
 async function collect(files,guard=()=>{},progress=()=>{}){
  const selected=new Map();for(const f of files){const p=canonical(f.webkitRelativePath||f.name);if(!p)continue;need(!selected.has(p),"Archivo seleccionado dos veces: "+p);selected.set(p,f)}
  const mf=selected.get(manifestName);need(mf&&mf.size<4*1024*1024,"Selecciona la carpeta SN-TO-03 con su manifiesto definitivo");
  const mb=new Uint8Array(await mf.arrayBuffer());need(await sha(mb)===pins[manifestName],"El manifiesto no es el definitivo del informe");
  const rows=plan(parseManifest(dec.decode(mb))),parts=[];let total=0;
  for(let i=0;i<rows.length;i++){guard();const row=rows[i],f=selected.get(row.path);need(f,"Falta seleccionar: "+row.path);need(f.size>0&&f.size<=RAW&&total+f.size<=MAX-2*1024*1024,"Tamaño fuera del límite");const b=new Uint8Array(await f.arrayBuffer());await verifyFile(row,b);parts.push(b);total+=b.length;row.bytes=b.length;progress(i+1,rows.length)}
  guard();const h=enc.encode(JSON.stringify({schema:"SN-TO-04-PACK-1",rows})),p=new Uint8Array(4);new DataView(p.buffer).setUint32(0,h.length);return new Uint8Array(await new Blob([p,h,...parts]).arrayBuffer())
 }
 async function inspectLayout(bytes,guard=()=>{}){
  guard();
  need(bytes.length>4&&bytes.length<=MAX,"Paquete inválido");
  const len=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength).getUint32(0);need(len>0&&len<=1024*1024&&4+len<bytes.length,"Cabecera inválida");
  const h=JSON.parse(dec.decode(bytes.subarray(4,4+len)));need(h.schema==="SN-TO-04-PACK-1"&&Array.isArray(h.rows)&&h.rows.length<=1000,"Inventario inválido");
  const first=h.rows[0];need(first?.path===manifestName&&first.sha256===pins[manifestName]&&Number.isSafeInteger(first.bytes)&&first.bytes>0&&4+len+first.bytes<=bytes.length,"Manifiesto inválido");
  const mb=bytes.subarray(4+len,4+len+first.bytes);need(await sha(mb)===pins[manifestName],"Manifiesto alterado");
  const want=plan(parseManifest(dec.decode(mb)));need(want.length===h.rows.length,"Inventario no coincide");
  const locations=new Map();let offset=4+len;
  for(let i=0;i<want.length;i++){guard();const r=h.rows[i],w=want[i];need(r.path===w.path&&r.sha256===w.sha256&&hex.test(r.sha256)&&Number.isSafeInteger(r.bytes)&&r.bytes>0&&r.bytes<=RAW&&offset+r.bytes<=bytes.length,"Registro no conforme");locations.set(r.path,{row:r,offset});offset+=r.bytes}
  need(offset===bytes.length,"Bytes sobrantes");guard();return locations
 }
 async function inspect(bytes,guard=()=>{},progress=()=>{}){
  const locations=await inspectLayout(bytes,guard);let i=0;
  for(const {row,offset} of locations.values()){guard();await verifyFile(row,bytes.subarray(offset,offset+row.bytes));guard();progress(++i,locations.size)}
  return {files:locations.size,books:171,bytes:bytes.length}
 }
 async function seal(key,bytes){need(bytes.length<=MAX,"Paquete demasiado grande");const iv=crypto.getRandomValues(new Uint8Array(12)),cipher=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:AAD},key,bytes);return new Uint8Array(await new Blob([iv,cipher]).arrayBuffer())}
 async function unseal(key,b){need(b.length>=29&&b.length<=MAX+28,"Copia cifrada inválida");return new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv:b.subarray(0,12),additionalData:AAD},key,b.subarray(12)))}
 function open(){return new Promise((ok,no)=>{const r=indexedDB.open("sn-to-04-originales-v1",1);r.onupgradeneeded=()=>r.result.createObjectStore("data");r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(Error("Cierra otras pestañas de la biblioteca."))})}
 async function read(){const d=await open();try{return await new Promise((ok,no)=>{const r=d.transaction("data").objectStore("data").get("collection");r.onsuccess=()=>ok(r.result?new Uint8Array(r.result):null);r.onerror=()=>no(r.error)})}finally{d.close()}}
 async function save(b){const d=await open();try{await new Promise((ok,no)=>{const t=d.transaction("data","readwrite");t.oncomplete=ok;t.onabort=()=>no(Error("No se guardó: ya existe una copia o falta espacio."));t.objectStore("data").add(b,"collection")})}finally{d.close()}}
 async function verifyLocal(key,guard=()=>{},progress=()=>{}){const b=await read();need(b,"No hay textos originales importados");return inspect(await unseal(key,b),guard,progress)}

 // Read-only, authenticated view of the already imported collection.
 // No plaintext persistence, no network, no second vault or phrase.
 async function openReader(key,guard=()=>{}){
  guard();const encrypted=await read();guard();need(encrypted,"No hay textos originales importados. Recupera la biblioteca privada.");
  let bytes=null;
  try{
   bytes=await unseal(key,encrypted);guard();
   // AES-GCM autentica todo el paquete; el manifiesto fija las huellas y el inventario.
   // Cada JSON solicitado se comprueba y descomprime antes de mostrarlo.
   const locations=await inspectLayout(bytes,guard);guard();
   let closed=false;
   function close(){if(closed)return;closed=true;bytes?.fill(0);bytes=null;locations.clear()}
   function check(){need(!closed,"Consulta de textos originales cerrada");try{guard()}catch(e){close();throw e}}
   function list(){check();return [...locations.values()].map(({row})=>({path:row.path,bytes:row.bytes,sha256:row.sha256}))}
   async function json(path){
    check();const item=locations.get(path)||locations.get(path+".gz");
    need(item&&/\.json(?:\.gz)?$/.test(item.row.path),"Recurso JSON no disponible");
    const {row,offset}=item,part=bytes.slice(offset,offset+row.bytes);
    try{const value=await verifyFile(row,part);check();return value}
    finally{part.fill(0)}
   }
   return Object.freeze({list,json,close})
  }catch(e){bytes?.fill(0);throw e}
 }
 const api={canonical,parseManifest,plan,collect,inspect,seal,unseal,read,save,verifyLocal,openReader,sha,decodeJSON,pins,sets,expected};
 if(typeof module==="object"&&module.exports)module.exports=api;else root.SNTO04=api
})(globalThis);
