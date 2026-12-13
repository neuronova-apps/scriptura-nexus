"use strict";
(function(root){
 const BOOKS="GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL".split(" ");
 const TYPES=["glosa_contextual_comprobada","glosa_orientativa_es","definicion_espanola_referencia","definicion_inglesa_tflsj_tbesg","lema_lxx_sin_glosa","reserva_documental_pendiente"];
 const EXPECTED=[382268,5,320,71905,19531,785],TOTAL=474814,MAX=96*1024*1024,RAW=64*1024*1024;
 const enc=new TextEncoder(),dec=new TextDecoder("utf-8",{fatal:true}),aad=enc.encode("SN-TO-COR04-LXX-V3-PRIVATE-1"),sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",b)),x=>x.toString(16).padStart(2,"0")).join("");
 const need=(v,m)=>{if(!v)throw Error(m)};
 const form=s=>typeof s==="string"?s.normalize("NFD").replace(/\p{M}/gu,"").replace(/[\s··.,;:!?’'᾽᾿῾()[\]⟧【】]/gu,"").toLowerCase().replace(/ς/g,"σ"):"";
 const textFields=["form","form_poly","lemma","translit_form","translit_lemma","translit_sys","gloss_es","strong_orig","lex_ref","lex_sys","lex_meaning_en","morph_orig","morph_lxx","lxx_match","morph_note"];
 function indexBook(value,book){
  need(BOOKS.includes(book),"Libro LXX no reconocido");
  const ids=new Set(),verses=new Map(),counts=TYPES.map(()=>0),stack=[value];let n=0;
  while(stack.length){const x=stack.pop();if(!x||typeof x!=="object")continue;
   if(Object.hasOwn(x,"id")&&Object.hasOwn(x,"coord")&&Object.hasOwn(x,"pos")){
    need(typeof x.coord==="string"&&x.coord.startsWith(book+".")&&x.coord.length<80&&Number.isSafeInteger(x.pos)&&x.pos>0&&x.id==="GRK_OT_PLUS:"+x.coord+"#"+x.pos&&!ids.has(x.id),"Identificador LXX inválido o repetido en "+book);
    const type=TYPES.indexOf(x.gloss_type);need(type>=0&&typeof x.form==="string"&&x.form.length>0&&x.form.length<512&&typeof x.strong_lemma_mismatch==="boolean","Registro LXX V3 incompatible en "+book);
    for(const k of textFields)need(x[k]==null||typeof x[k]==="string"&&x[k].length<=16000,"Campo LXX no conforme: "+k);
    if(type<=2)need(typeof x.gloss_es==="string"&&x.gloss_es.trim(),"Falta equivalencia española en "+book);
    ids.add(x.id);counts[type]++;n++;need(n<=TOTAL,"Inventario LXX excedido");
    if(!verses.has(x.coord))verses.set(x.coord,[]);verses.get(x.coord).push(x);continue
   }
   for(const v of Array.isArray(x)?x:Object.values(x))if(v&&typeof v==="object")stack.push(v)
  }
  need(n>0,"Libro complementario vacío: "+book);
  for(const v of verses.values())v.sort((a,b)=>a.pos-b.pos);
  return {verses,counts,n}
 }
 function bind(index,row,projection,book){
  if(!projection.aligned||projection.conflicts||!projection.tokens.length)return null;
  const records=index.verses.get(book+"."+row.chapter+"."+row.verse);
  if(!records||records.length!==projection.tokens.length)return null;
  // Check the full ordered verse and original ordinal whenever retained.
  const key=s=>form(s),tokens=projection.tokens;
  if(!records.every((r,i)=>{const f=key(r.form),t=tokens[i],k=key(t.surface_nfc||t.surface_form);
   return f&&/^\p{Script=Greek}+$/u.test(f)&&f===k&&(t.pos==null||Number(t.pos)===r.pos)}))return null;
  return records
 }
 function enrich(f,r){
  if(!r)return f;
  const source="Complemento LXX V3",item=(label,value,s=source)=>({label,items:[{value:String(value),sources:[s]}]});
  const add=(rows,label,value,s)=>{if(typeof value==="string"&&value.trim())rows.push(item(label,value,s))};
  const word=f.word.filter(x=>!(x.label==="Glosa contextual en español"&&x.items.every(i=>i.value==="No registrada")&&r.gloss_es&&TYPES.slice(0,3).includes(r.gloss_type))&&!(x.label.startsWith("Transliteración de la palabra")&&r.translit_form));
  // An identical form, lemma and morphology in TAGNT does not prove LXX context.
  if(r.gloss_type===TYPES[0])add(word,"Glosa orientativa en español (TAGNT; no cotejada en LXX)",r.gloss_es,"TAGNT · STEPBible CC BY 4.0");
  if(r.gloss_type===TYPES[1])add(word,"Glosa orientativa en español",r.gloss_es,source+" · propuesta documental");
  add(word,"Transliteración de la palabra",r.translit_form,source+" · sistema "+(r.translit_sys||"documentado"));
  add(word,"Lema complementario",r.lemma,"OpenScriptorium / STEPBible · CC BY 4.0");
  const rows=[],extra=[];
  add(rows,"Lema de referencia",r.lemma,source);add(rows,"Transliteración del lema",r.translit_lemma,source);
  if(r.gloss_type===TYPES[2])add(rows,"Definición léxica en español",r.gloss_es,"TAGNT · referencia por lema");
  add(rows,"Referencia léxica externa",r.lex_ref&&[r.lex_sys,r.lex_ref].filter(Boolean).join(" "),source);
  add(extra,"Definición léxica en inglés",r.lex_meaning_en,"STEPBible TFLSJ / TBESG · CC BY 4.0");
  const technical=[...f.technical];add(technical,"Morfología complementaria",r.morph_lxx,"OpenScriptorium · CC BY 4.0");add(technical,"Observación morfológica",r.morph_note,source);add(technical,"Estado de correspondencia LXX",r.lxx_match,source);
  if(r.strong_lemma_mismatch)add(technical,"Strong original (discrepancia con el lema)",r.strong_orig,source);
  const lexical=r.strong_lemma_mismatch?[]:[...f.lexical];
  if(rows.length||extra.length)lexical.unshift({code:"Complemento LXX",rows,extra,alternatives:false});
  return {...f,word,lexical,technical,lxxMismatch:r.strong_lemma_mismatch?String(r.strong_orig||"Código original"):"",resourceNotice:[f.resourceNotice,r.gloss_type===TYPES[5]?"Correspondencia léxica pendiente de revisión.":""].filter(Boolean).join(" ")}
 }
 async function layout(bytes,guard=()=>{}){
  need(bytes.length>4&&bytes.length<=MAX,"Paquete LXX inválido");const n=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength).getUint32(0);need(n>0&&n<100000&&n+4<bytes.length,"Cabecera LXX inválida");
  const h=JSON.parse(dec.decode(bytes.subarray(4,4+n)));need(h.schema==="SN-TO-COR04-LXX-V3"&&Array.isArray(h.books)&&h.books.length===39,"Inventario LXX no conforme");
  let off=4+n;const map=new Map();
  for(let i=0;i<BOOKS.length;i++){guard();const r=h.books[i];need(r.book===BOOKS[i]&&Number.isSafeInteger(r.bytes)&&r.bytes>0&&r.bytes<=RAW&&off+r.bytes<=bytes.length&&/^[a-f0-9]{64}$/.test(r.sha256),"Fragmento LXX inválido");map.set(r.book,{...r,off});off+=r.bytes}
  need(off===bytes.length,"Bytes LXX sobrantes");return map
 }
 async function decodeBook(bytes,entry,T,guard){guard();const b=bytes.subarray(entry.off,entry.off+entry.bytes);need(await sha(b)===entry.sha256,"Huella LXX incorrecta");const value=await T.decodeJSON(b,true);guard();return indexBook(value,entry.book)}
 async function inspect(bytes,T,guard=()=>{},progress=()=>{}){
  const map=await layout(bytes,guard),counts=TYPES.map(()=>0);let total=0,i=0;
  for(const entry of map.values()){const idx=await decodeBook(bytes,entry,T,guard);total+=idx.n;idx.counts.forEach((v,j)=>counts[j]+=v);progress(++i,39)}
  need(total===TOTAL&&counts.every((v,i)=>v===EXPECTED[i]),"Inventario o clasificación distinta del expediente V3");return {books:39,total,counts}
 }
 async function collect(files,T,guard=()=>{},progress=()=>{}){
  const selected=new Map();for(const f of files){const m=/^([A-Z0-9]{3})\.json\.gz$/.exec(f.name);if(!m||!BOOKS.includes(m[1]))continue;need(!selected.has(m[1]),"Libro LXX duplicado: "+m[1]);selected.set(m[1],f)}
  need(selected.size===39,"Selecciona los 39 archivos .json.gz de recurso_modular_lxx");
  const books=[],parts=[];let size=0;
  for(const book of BOOKS){guard();const f=selected.get(book);need(f.size>0&&f.size<=RAW&&size+f.size<MAX-100000,"Tamaño LXX fuera del límite");const b=new Uint8Array(await f.arrayBuffer());books.push({book,bytes:b.length,sha256:await sha(b)});parts.push(b);size+=b.length}
  const h=enc.encode(JSON.stringify({schema:"SN-TO-COR04-LXX-V3",books})),p=new Uint8Array(4);new DataView(p.buffer).setUint32(0,h.length);
  const bytes=new Uint8Array(await new Blob([p,h,...parts]).arrayBuffer());await inspect(bytes,T,guard,progress);return bytes
 }
 async function seal(key,b){need(b.length<=MAX,"Paquete LXX demasiado grande");const iv=crypto.getRandomValues(new Uint8Array(12)),cipher=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:aad},key,b);return new Uint8Array(await new Blob([iv,cipher]).arrayBuffer())}
 async function unseal(key,b){need(b.length>=29&&b.length<=MAX+28,"Copia LXX inválida");return new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv:b.subarray(0,12),additionalData:aad},key,b.subarray(12)))}
 function db(){return new Promise((ok,no)=>{const r=indexedDB.open("sn-to-cor04-lxx-private-v3",1);r.onupgradeneeded=()=>r.result.createObjectStore("data");r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(Error("Almacenamiento LXX ocupado"))})}
 async function read(){const d=await db();try{return await new Promise((ok,no)=>{const r=d.transaction("data").objectStore("data").get("collection");r.onsuccess=()=>ok(r.result?new Uint8Array(r.result):null);r.onerror=()=>no(r.error)})}finally{d.close()}}
 async function save(b){const d=await db();try{await new Promise((ok,no)=>{const t=d.transaction("data","readwrite");t.oncomplete=ok;t.onabort=()=>no(Error("No se guardó: ya existe una copia LXX o falta espacio"));t.objectStore("data").add(b,"collection")})}finally{d.close()}}
 async function openReader(key,T,guard=()=>{}){guard();const b=await read();guard();if(!b)return null;let bytes=await unseal(key,b),map;try{map=await layout(bytes,guard)}catch(e){bytes.fill(0);throw e}
  return {async book(book){guard();need(bytes&&map.has(book),"Consulta LXX cerrada");return decodeBook(bytes,map.get(book),T,guard)},close(){bytes?.fill(0);bytes=null;map.clear()}}
 }
 async function audit(bytes,T,M,L,original,guard=()=>{},progress=()=>{}){
  const map=await layout(bytes,guard);let matched=0,unmatched=0,i=0;const books=[];
  for(const entry of map.values()){const idx=await decodeBook(bytes,entry,T,guard),d=await M.load(original,"GRK_OT_PLUS",entry.book),ed=M.edition("GRK_OT_PLUS");let n=0;
   for(const rows of d.chapters.values()){const seen=new Map();for(const row of rows)seen.set(row.verse,(seen.get(row.verse)||0)+1);for(const row of rows){guard();if(seen.get(row.verse)!==1||row.omitted)continue;const p=L.project(row.text,row.tokens,{...ed,book:entry.book,chapter:row.chapter,verse:row.verse}),m=bind(idx,row,p,entry.book);if(m)n+=m.length}}
   need(n>0,"No hay correspondencias verificables en "+entry.book);matched+=n;unmatched+=idx.n-n;books.push({book:entry.book,matched:n,unmatched:idx.n-n});progress(++i,39)}
  return {matched,unmatched,books}
 }
 async function verify(key,T,M,L,guard=()=>{},progress=()=>{},candidate=null){const b=candidate||await read();need(b,"No hay complemento LXX local");const bytes=await unseal(key,b);let original=null;try{await inspect(bytes,T,guard);original=await T.openReader(key,guard);return await audit(bytes,T,M,L,original,guard,progress)}finally{bytes.fill(0);original?.close()}}
 async function restore(key,token,guard,status,D=root){let b=await read(),fresh=false;const T=D.SNTO04;if(!b){if(!token)return {active:false};const c=D.SNTO04Remote.lxxClient(token),a=await c.availability();if(!a.active)return {active:false};b=new Uint8Array(await (await c.download((n,m)=>{guard();status("LXX: fragmento "+n+" / "+m)},a.commit)).arrayBuffer());fresh=true}
  const result=await verify(key,T,D.SNTO05,D.SNTO06,guard,(n,m)=>status("LXX: verificando "+n+" / "+m),b);guard();if(fresh)await save(b);return {active:true,...result}
 }
 const api={indexBook,bind,enrich,collect,inspect,seal,unseal,read,save,openReader,audit,verify,restore,sha};
 if(typeof module==="object"&&module.exports)module.exports=api;else root.SNTOCOR04LXX=api
})(globalThis);
