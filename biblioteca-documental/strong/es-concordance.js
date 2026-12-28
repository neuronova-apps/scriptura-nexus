"use strict";
(function(root){
 const revision="02843f07cbb5009e00999a7c0efead6430dbb6e7",base="https://raw.githubusercontent.com/STEPBible/STEPBible-Data/"+revision+"/Translators%20Amalgamated%20OT%2BNT/";
 const groups={H:[["TAHOT Gen-Deu","Gen Exo Lev Num Deu"],["TAHOT Jos-Est","Jos Jdg Rut 1Sa 2Sa 1Ki 2Ki 1Ch 2Ch Ezr Neh Est"],["TAHOT Job-Sng","Job Psa Pro Ecc Sng"],["TAHOT Isa-Mal","Isa Jer Lam Ezk Dan Hos Jol Amo Oba Jon Mic Nam Hab Zep Hag Zec Mal"]],G:[["TAGNT Mat-Jhn","Mat Mrk Luk Jhn"],["TAGNT Act-Rev","Act Rom 1Co 2Co Gal Eph Php Col 1Th 2Th 1Ti 2Ti Tit Phm Heb Jas 1Pe 2Pe 1Jn 2Jn 3Jn Jud Rev"]]};
 const files=prefix=>(groups[prefix]||[]).map(([title,books])=>({title,books:books.split(" "),name:title+(prefix==="H"?" - Translators Amalgamated Hebrew OT - STEPBible.org CC BY.txt":" - Translators Amalgamated Greek NT - STEPBible.org CC-BY.txt")}));
 const editionLabels={NA28:"Nestle-Aland 28",NA27:"Nestle-Aland 27",Tyn:"Tyndale House GNT",SBL:"SBL Greek New Testament",WH:"Westcott y Hort",Treg:"Tregelles",TR:"Textus Receptus (Scrivener 1894)",Byz:"Bizantino (Robinson-Pierpont 2005)"};
 function editionTags(raw){
  const out=[],seen=new Set();
  for(const token of String(raw||"").split("+")){
   const m=/^(NA28|NA27|Tyn|SBL|WH|Treg|TR|Byz)((?:[«»]\d+(?:\.\d+)?)*)$/.exec(token.trim());
   if(!m||seen.has(m[1]))continue;seen.add(m[1]);out.push({edition:m[1],movement:m[2]});
  }return out
 }
 function filter(hits,{book="",edition=""}={}){
  if(edition&&!Object.hasOwn(editionLabels,edition))throw Error("Edición griega no reconocida.");
  const rows=hits.filter(r=>(!book||r.book===book)&&(!edition||editionTags(r.editions).some(t=>t.edition===edition)));
  return {hits:rows,refs:new Set(rows.map(r=>r.reference)).size}
 }
 function tags(value,prefix){return [...new Set([...String(value||"").matchAll(/(?:^|[^A-Za-z0-9])([HG])0*(\d{1,4})(?:[A-Za-z]+)?(?=$|[^A-Za-z0-9])/g)].filter(m=>m[1]===prefix).map(m=>m[1]+Number(m[2])).filter(k=>root.SNStrongES.disposition(k)==="expected"))]}
 function parse(line,prefix){
  const c=line.split("\t"),r=/^([1-3]?[A-Za-z]{2,3})\.(\d+)\.(\d+)([^#\t]*)#([^=\t]+)=(.+)$/.exec(c[0]);if(!r)return null;
  const book=r[1],chapter=+r[2],verse=+r[3],reference=c[0].split("#")[0],position=r[5],witness=r[6];
  // An omitted Qere has no primary word; its Ketiv is retained in variant notes,
  // not counted as a primary occurrence. Other empty/malformed rows remain errors.
  if(prefix==="H"&&c.length>=10&&!c[1]&&c[2].trim()==="[ ]"&&c[3].trim()==="[ ]"&&witness==="Q(K)"&&c[6].startsWith("K=")&&!c[8].trim())return {omitted:true,book,reference,position,witness};
  if(!c[1]||c.length<(prefix==="H"?9:12))return {invalid:true,book};
  // The simple Strong column is the classical mapping; extended tags are retained independently.
  // Never treat affix tags, alternate Strong columns, or substring matches as classical occurrences.
  const simple=prefix==="H"?c[8]:c[11],extended=prefix==="H"?c[4]:c[3].split("=")[0];
  const ids=tags(simple,prefix);
  const morphology=prefix==="H"?c[5]:c[3].split("=").slice(1).join("=");
  return {book,chapter,verse,reference,position,witness,ids,extended,morphology,form:c[1],translit:prefix==="H"?c[2]:"",editions:prefix==="G"?c[5]:"",segments:prefix==="H"?c[1].split("\\")[0].split("/").filter(Boolean):[]};
 }
 function scanLine(line,prefix,code,state){
  const r=parse(line,prefix);if(!r)return;if(r.invalid){state.invalid++;return}
  if(r.omitted){state.omitted=(state.omitted||0)+1;return}
  state.books.add(r.book);state.rows++;if(!r.ids.length)state.untagged++;
  if(r.ids.includes(code))state.hits.push(r);
 }
 let localProvider=null;
 function setLocalProvider(fn){localProvider=typeof fn==="function"?fn:null}
 async function queryLocal(code,active=()=>true,progress=()=>{},opts={}){
  if(root.SNStrongES?.disposition && root.SNStrongES.disposition(code)!=="expected")throw Error("Número fuera de la edición disponible.");
  const src=opts.localSource||localProvider;
  if(!src)throw Error("Biblioteca privada local no disponible para consulta sin conexión.");
  if(!active())throw Error("Consulta cancelada.");
  const res=await src(code,active,progress,opts);
  if(!res)throw Error("Índice local cifrado no disponible.");
  return {
   hits:Array.isArray(res.hits)?res.hits:[],
   reports:Array.isArray(res.reports)?res.reports:[],
   refs:typeof res.refs==="number"?res.refs:new Set((res.hits||[]).map(r=>r.reference)).size,
   countByEdition:res.countByEdition||{},
   complete:res.complete!==false,
   source:"local_encrypted_index",
   revision:res.revision||revision
  };
 }
 async function query(code,active=()=>true,progress=()=>{},opts={}){
  if(root.SNStrongES.disposition(code)!=="expected")throw Error("Número fuera de la edición disponible.");
  const preferLocal=opts.preferLocal!==false;
  const allowRemote=opts.allowRemoteFallback===true;
  if(preferLocal&&(opts.localSource||localProvider)){
   try{return await queryLocal(code,active,progress,opts)}catch(err){
    if(String(err?.message||"").includes("cancelada")||!allowRemote)throw err;
   }
  }
  if(!allowRemote&&opts.requireLocal){
   throw Error("Biblioteca privada local no disponible para consulta sin conexión.");
  }
  const prefix=code[0],parts=files(prefix),hits=[],reports=[];
  for(const part of parts){
   if(!active())throw Error("Consulta cancelada.");
   progress(part.title,reports.length,parts.length);
   const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),180000),state={books:new Set(),rows:0,invalid:0,omitted:0,untagged:0,hits:[]};
   try{
    const res=await fetch(base+encodeURIComponent(part.name),{signal:ctrl.signal,credentials:"omit",referrerPolicy:"no-referrer",redirect:"error",cache:"force-cache"});
    if(!res.ok||!res.body)throw Error("No se pudo leer "+part.title+".");
    const reader=res.body.getReader(),decoder=new TextDecoder("utf-8",{fatal:true});let buffer="",bytes=0;
    try{while(true){if(!active()){ctrl.abort();throw Error("Consulta cancelada.")}const {value,done}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>100*1024*1024)throw Error("La fuente excede el límite de lectura.");buffer+=decoder.decode(value,{stream:true});const lines=buffer.split("\n");buffer=lines.pop();for(const line of lines)scanLine(line.replace(/\r$/,""),prefix,code,state);if(buffer.length>1024*1024)throw Error("Línea de fuente inesperada.");}
    buffer+=decoder.decode();if(buffer)scanLine(buffer.replace(/\r$/,""),prefix,code,state);
    }finally{try{await reader.cancel()}catch{}}
    if(state.invalid||state.rows<1000||part.books.some(k=>!state.books.has(k)))throw Error("Cobertura de libros no verificada en "+part.title+".");
    hits.push(...state.hits);reports.push({title:part.title,rows:state.rows,invalid:state.invalid,omitted:state.omitted,untagged:state.untagged,books:[...state.books]});
   }finally{clearTimeout(timer)}
  }
  return {hits,reports,refs:new Set(hits.map(r=>r.reference)).size,revision,source:"remote_step",complete:true};
 }
 root.SNStrongConcordance={files,tags,parse,scanLine,query,queryLocal,setLocalProvider,revision,editionLabels,editionTags,filter};
})(typeof window==="undefined"?globalThis:window);
