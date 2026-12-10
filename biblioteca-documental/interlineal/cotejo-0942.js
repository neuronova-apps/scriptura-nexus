"use strict";
(function(root){
 const VERSION="09.4-cotejo-1",enc=new TextEncoder(),dec=new TextDecoder("utf-8",{fatal:true}),MAX=16*1024*1024;
 const AAD=enc.encode("SN-BDA-STRONG-ES-1|Editorial Caribe 2002");
 const labels={"exact":"Código y lema coinciden (NFC)","normalized":"Código y lema coinciden sin marcas diacríticas","multiple":"Varias entradas coincidentes; homonimia pendiente","different":"Código presente; lema diferente o no comparable","missing":"Código no disponible en la edición local","no-dictionary":"Diccionario privado no disponible","no-lemma":"Lema candidato no disponible"};
 function key(s,prefix){
  const text=String(s??"").normalize("NFD").replace(/\p{M}/gu,"").replace(/[\p{P}\p{Z}\s]/gu,"");
  const script=prefix==="H"?/^\p{Script=Hebrew}+$/u:/^\p{Script=Greek}+$/u;
  return script.test(text)?text.toLowerCase().replace(/ς/g,"σ"):null
 }
 function compare(code,lemma,pack){
  if(!pack)return "no-dictionary";
  if(!/^[HG][1-9]\d{0,3}$/.test(code)||!Object.hasOwn(pack.entries,code))return "missing";
  const k=key(lemma,code[0]);if(!k)return "no-lemma";
  const same=pack.entries[code].filter(v=>key(v.lemma,code[0])===k);
  if(same.length>1)return "multiple";
  if(!same.length)return "different";
  return String(lemma).trim().normalize("NFC")===same[0].lemma.trim().normalize("NFC")?"exact":"normalized"
 }
 function evaluate(a,pack){
  const lemmas=a.fields.filter(f=>f.kind==="lemma"),codes=a.fields.filter(f=>f.kind==="strong"&&f.code);
  return codes.map(f=>({ordinal:f.ordinal,code:f.code,state:lemmas.length!==1?"no-lemma":compare(f.code,lemmas[0].text,pack)}))
 }
 function count(){return {groups:0,withStrongCandidate:0,withoutStrongCandidate:0,occurrences:0,states:{},byScript:{},distinctCodes:new Set()}}
 function tally(acc,a,pack){
  const matches=evaluate(a,pack);acc.groups++;acc[matches.length?"withStrongCandidate":"withoutStrongCandidate"]++;
  for(const m of matches){acc.occurrences++;acc.distinctCodes.add(m.code);acc.states[m.state]=(acc.states[m.state]||0)+1;const s=acc.byScript[a.script]??={};s[m.state]=(s[m.state]||0)+1}
  return matches
 }
 function report(acc,catalog,dictionary){
  const {distinctCodes,...counts}=acc;
  return {schema:"SN-BDA-09-STRONG-AUDIT-1",version:VERSION,catalogVersion:catalog.version,catalogCounts:catalog.counts,linguisticVersion:"09.4-ling-1",files:188,dictionary,counts:{...counts,distinctCodes:distinctCodes.size},limitations:["Cotejo de candidatos existentes; no valida morfología, alineación ni todos los lemas","Igualdad sin diacríticos no resuelve homonimia","Los grupos sin código pueden contener partículas, fragmentos o estructuras complejas","Sin texto protegido ni códigos individuales"]}
 }
 async function readDictionary(sessionKey,validate,guard=()=>{}){
  // Open the exact existing encrypted store, never create or write it.
  const d=await new Promise((ok,no)=>{const r=indexedDB.open("sn-bda-strong-es-private-v1");r.onupgradeneeded=()=>{r.transaction.abort()};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(Error("Diccionario Strong privado no disponible en este navegador."));r.onblocked=()=>no(Error("Cierra otras pestañas del diccionario."))});
  let raw;try{if(!d.objectStoreNames.contains("data"))throw Error("Diccionario privado no disponible.");raw=await new Promise((ok,no)=>{const r=d.transaction("data").objectStore("data").get("edition");r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}finally{d.close()}
  guard();if(!raw)throw Error("Recupera el diccionario Strong español desde su copia privada.");const bytes=new Uint8Array(raw);
  if(bytes.byteLength<29||bytes.byteLength>MAX+28)throw Error("Paquete Strong incompatible.");
  const plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:bytes.slice(0,12),additionalData:AAD},sessionKey,bytes.slice(12));
  guard();const pack=validate(JSON.parse(dec.decode(plain))),hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",plain)),b=>b.toString(16).padStart(2,"0")).join("");
  guard();return {pack,identity:{sha256:hash,status:pack.status,counts:pack.counts}}
 }
 const api={VERSION,labels,key,compare,evaluate,count,tally,report,readDictionary};if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA09Cross=api;
})(globalThis);
