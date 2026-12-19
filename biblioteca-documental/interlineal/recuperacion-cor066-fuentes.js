"use strict";
(function(root){
const S=typeof module==="object"&&module.exports?require("./segmentacion-cor05332-core.js"):root.SNBDA_COR05332;
const HB_REF="db6c5c9b46b8f39346f10915ddb1a70dcd429901",GNT_REF="a2afca0e96e367fb2ca113395bae978115942dfb";
const HB_CODES="GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL".split(" ");
const HB_FILES="Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal".split(" ");
const NT_CODES="MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV".split(" ");
const NT_FILES="Mt Mk Lk Jn Ac Ro 1Co 2Co Ga Eph Php Col 1Th 2Th 1Ti 2Ti Tit Phm Heb Jas 1Pe 2Pe 1Jn 2Jn 3Jn Jud Re".split(" ");
const norm=x=>String(x??"").trim().normalize("NFC"),hex=x=>/^[a-f0-9]{64}$/.test(x||"");
function path(book){let i=HB_CODES.indexOf(book);if(i>=0)return {edition:"OSHB",revision:HB_REF,book:HB_FILES[i],url:"https://raw.githubusercontent.com/openscriptures/morphhb/"+HB_REF+"/wlc/"+HB_FILES[i]+".xml"};
 i=NT_CODES.indexOf(book);return i<0?null:{edition:"MorphGNT",revision:GNT_REF,book:String(61+i),url:"https://raw.githubusercontent.com/morphgnt/sblgnt/"+GNT_REF+"/"+(61+i)+"-"+NT_FILES[i]+"-morphgnt.txt"}}
function hbWord(surface,lemma,morph,id){
 const ss=norm(surface).split("/"),ls=norm(lemma).split("/"),ms=norm(morph).split("/"),lang=ms[0]?.[0]==="H"?"he":ms[0]?.[0]==="A"?"arc":null;
 if(!lang||ss.length!==ls.length||ss.length!==ms.length||!id)return null;
 const out=[];
 for(let i=0;i<ss.length;i++){
  const raw=ls[i].trim(),m=i===0?ms[i]:(lang==="he"?"H":"A")+ms[i],num=/^([1-9][0-9]{0,3})(?: [a-z])?$/.exec(raw),symbol=/^[bcdklm]$/.test(raw)?raw:null;
  if(!ss[i]||!/^[HA][A-Za-z0-9]+$/.test(m))return null;
  // Symbolic OSHB prefixes are kept symbolic, never mapped to invented Strong numbers.
  if(num&&+num[1]>8674)return null;
  const code=num?"H"+num[1]:null;
  out.push({surface:ss[i],lemma:"",code,symbol,rawLemma:raw,morph:m,language:lang,wordId:id,segment:i,segments:ss.length,system:"OSHM"});
 }
 return out;
}
function parseHB(text,name){
 if(/<!DOCTYPE|<!ENTITY/i.test(text))throw Error("XML externo no permitido.");
 const doc=new DOMParser().parseFromString(text,"application/xml"),out=new Map();
 if(doc.getElementsByTagName("parsererror").length)throw Error("XML OSHB inválido.");
 for(const v of doc.getElementsByTagNameNS("*","verse")){
  const ref=v.getAttribute("osisID"),m=new RegExp("^"+name+"\\.(\\d+)\\.(\\d+)$").exec(ref||"");if(!m)continue;
  const words=[];let ok=true;
  for(const child of v.children){
   if(child.localName!=="w"){if(child.getElementsByTagNameNS("*","w").length)ok=false;continue}
   const p=hbWord(child.textContent,child.getAttribute("lemma"),child.getAttribute("morph"),child.getAttribute("id"));
   if(!p){ok=false;break}words.push(...p);
  }
  const key=Number(m[1])+"."+Number(m[2]);if(out.has(key)){out.set(key,null);continue}out.set(key,ok&&words.length?words:null);
 }return out;
}
function parseGreek(text,book){
 const out=new Map();let prev=null,rows=[];
 const flush=()=>{if(prev){if(out.has(prev))out.set(prev,null);else out.set(prev,rows.length?rows:null)}};
 for(const line of text.split(/\r?\n/)){
  if(!line.trim())continue;const p=line.trim().split(/\s+/);if(p.length!==7||!/^\d{6}$/.test(p[0])||+p[0].slice(0,2)!==+book-60||!/^[A-Z-]{2}$/.test(p[1])||!/^[A-Z1-3-]{8}$/.test(p[2]))throw Error("Formato MorphGNT inválido.");
  const key=Number(p[0].slice(2,4))+"."+Number(p[0].slice(4,6));if(key!==prev){flush();prev=key;rows=[]}
  rows.push({surface:p[4],lemma:p[6],code:null,symbol:null,morph:p[1]+"/"+p[2],language:"grc",wordId:p[0]+":"+rows.length,segment:0,segments:1,system:"MorphGNT-CCAT"});
 }flush();return out;
}
async function open(fetcher=fetch){
 const cache=new Map(),stats={};
 async function get(b){
  if(cache.has(b)){const x=cache.get(b);cache.delete(b);cache.set(b,x);return x}
  const p=path(b);if(!p)return null;
  let result=null;const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),20000);
  try{
   const r=await fetcher(p.url,{credentials:"omit",referrerPolicy:"no-referrer",signal:ctrl.signal});if(!r.ok)throw Error("HTTP "+r.status);
   const bytes=await r.arrayBuffer();if(!bytes.byteLength||bytes.byteLength>12*1024*1024)throw Error("Fuente externa de tamaño inválido.");
   const sha256=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),x=>x.toString(16).padStart(2,"0")).join(""),text=new TextDecoder("utf-8",{fatal:true}).decode(bytes);
   const rows=p.edition==="OSHB"?parseHB(text,p.book):parseGreek(text,p.book);if(!rows.size)throw Error("Sin versículos verificables.");result={...p,sha256,rows};stats[p.edition+":books"]=(stats[p.edition+":books"]||0)+1;
  }catch(e){stats[p.edition+":unavailable"]=(stats[p.edition+":unavailable"]||0)+1;}finally{clearTimeout(timer)}
  cache.set(b,result);while(cache.size>4)cache.delete(cache.keys().next().value);return result;
 }
 async function evaluate(b,ch,vs,groups,wanted){
  const f=await get(b),out=new Map();if(!f)return out;const row=f.rows.get(Number(ch)+"."+Number(vs));if(!row)return out;
  const gs=groups.filter(g=>!g.skip),ls=new Set(gs.map(x=>x.language)),l=ls.size===1?gs[0]?.language:null;if(!l||!["he","arc","grc"].includes(l))return out;
  // Reject mismatched languages or unaligned written segments. Vowel-only documented
  // article fragments are not used to shift the consonantal stream.
  if(row.some(x=>x.language!==l))return out;
  const ts=row.filter(x=>S.letters(x.surface,l));if(!ts.length)return out;
  const forms=gs.map(g=>S.letters(g.surface,l)),aux=ts.map(t=>S.letters(t.surface,l));if(forms.some(x=>!x))return out;const orderOK=gs.every(g=>Number.isInteger(g.marker))&&new Set(gs.map(g=>g.marker)).size===gs.length,sorted=orderOK?[...gs].sort((a,b)=>a.marker-b.marker).map(g=>S.letters(g.surface,l)).join(""):"";if(forms.join("")!==aux.join("")&&sorted!==aux.join(""))return out;
  const matches=S.align(gs.map(g=>({...g,codes:g.codes||[]})),ts.map(t=>({...t,codes:t.code?[t.code]:[]})),l);
  for(const [id,m] of matches){if(!wanted.has(id)||!m.whole||m.mode!=="whole-stream")continue;const t=ts[m.j];
   const g=gs.find(x=>x.id===id),exact=S.strict(g.surface,l)===S.strict(t.surface,l);
   out.set(id,{...t,exact,source:{edition:f.edition,revision:f.revision,sha256:f.sha256,book:b,chapter:String(ch),verse:String(vs),wordId:t.wordId,segment:t.segment,segments:t.segments,rawLemma:t.rawLemma||null,system:t.system,morph:t.morph,alignment:"explicit-segment-full-stream",exact,code:t.code||null,symbol:t.symbol||null}});
   stats[f.edition+":aligned"]=(stats[f.edition+":aligned"]||0)+1;
  }return out;
 }
 return {evaluate,stats,close:()=>cache.clear()}
}
const api={HB_REF,GNT_REF,path,hbWord,parseGreek,parseHB,open};if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA_COR066_SOURCES=api;
})(globalThis);
