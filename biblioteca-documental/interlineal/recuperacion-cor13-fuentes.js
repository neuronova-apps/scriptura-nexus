"use strict";
(function(root){
const S=typeof module==="object"&&module.exports?require("./segmentacion-cor05332-core.js"):root.SNBDA_COR05332;
const HB_REF="db6c5c9b46b8f39346f10915ddb1a70dcd429901",GNT_REF="a2afca0e96e367fb2ca113395bae978115942dfb";
const STEP_REF="5de0a47f35f0fc13dfe1430d104e5db8a4285f9c";
const STEP_PATH="Lexicons/TBESH - Translators Brief lexicon of Extended Strongs for Hebrew - STEPBible.org CC BY.txt";
const TIS_REF="795f2f4f9fe7cb98bf8736b0c5cb59c43aa9c32e";
const TIS_FILES="MT MR LU JOH AC RO 1CO 2CO GA EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JO 2JO 3JO JUDE RE".split(" ");
const HB_CODES="GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL".split(" ");
const HB_FILES="Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal".split(" ");
const NT_CODES="MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV".split(" ");
const NT_FILES="Mt Mk Lk Jn Ac Ro 1Co 2Co Ga Eph Php Col 1Th 2Th 1Ti 2Ti Tit Phm Heb Jas 1Pe 2Pe 1Jn 2Jn 3Jn Jud Re".split(" ");
const norm=x=>String(x??"").trim().normalize("NFC"),hex=x=>/^[a-f0-9]{64}$/.test(x||"");
function path(book,extra=false){let i=HB_CODES.indexOf(book);if(i>=0)return {edition:"OSHB",revision:HB_REF,book:HB_FILES[i],url:"https://raw.githubusercontent.com/openscriptures/morphhb/"+HB_REF+"/wlc/"+HB_FILES[i]+".xml"};
 i=NT_CODES.indexOf(book);if(extra&&i>=0)return {edition:"Tischendorf-2.8",revision:TIS_REF,book:TIS_FILES[i],url:"https://raw.githubusercontent.com/morphgnt/tischendorf-data/"+TIS_REF+"/word-per-line/2.8/Unicode/"+TIS_FILES[i]+".txt"};return i<0?null:{edition:"MorphGNT",revision:GNT_REF,book:String(61+i),url:"https://raw.githubusercontent.com/morphgnt/sblgnt/"+GNT_REF+"/"+(61+i)+"-"+NT_FILES[i]+"-morphgnt.txt"}}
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
  const words=[];
  for(const child of v.children){
   if(child.localName!=="w"){if(child.getElementsByTagNameNS("*","w").length)words.push({surface:"",blocked:true});continue}
   const p=hbWord(child.textContent,child.getAttribute("lemma"),child.getAttribute("morph"),child.getAttribute("id"));
   if(!p){words.push({surface:"",blocked:true});continue}words.push(...p);
  }
  const key=Number(m[1])+"."+Number(m[2]);if(out.has(key)){out.set(key,null);continue}out.set(key,words.length?words:null);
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
// A local match requires a unique exact token window in both witnesses, spanning
// the target on both sides. No matching across uncertain words or variant barriers.
function localAlign(forms,aux){
 const out=new Map(),conflicts=new Set();
 const windows=(xs,n)=>{const m=new Map();for(let i=0;i+n<=xs.length;i++){const z=xs.slice(i,i+n);if(z.some(x=>!x))continue;const k=JSON.stringify(z),p=m.get(k)||[];p.push(i);m.set(k,p)}return m};
 for(const n of [5,4,3]){
  const A=windows(forms,n),B=windows(aux,n);
  for(const [k,aa] of A){const bb=B.get(k);if(aa.length!==1||bb?.length!==1)continue;
   for(let j=0;j<n;j++){if(j===0&&!(aa[0]===0&&bb[0]===0)||j===n-1&&!(aa[0]+n===forms.length&&bb[0]+n===aux.length))continue;const i=aa[0]+j,h=bb[0]+j;if(out.has(i)&&out.get(i).j!==h)conflicts.add(i);else if(!out.has(i))out.set(i,{j:h,window:n,offset:j,anchor:k})}
  }
 }
 for(const i of conflicts)out.delete(i);
 // Prevent crossing/reordered occurrences and multiple targets sharing a source.
 const rows=[...out].sort((a,b)=>a[0]-b[0]),bad=new Set();for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++)if(rows[i][1].j>=rows[j][1].j){bad.add(rows[i][0]);bad.add(rows[j][0])}for(const i of bad)out.delete(i);
 return out;
}
function parseTisch(text,book){
 const out=new Map();let last=null,ordinal=0;
 for(const line of text.split(/\r?\n/)){
  if(!line.trim())continue;const p=line.trim().split(/\s+/),ref=/^(\d+):(\d+)\.(\d+)$/.exec(p[1]||"");
  if(p[0]!==book||!ref)throw Error("Referencia Tischendorf inválida.");
  const key=Number(ref[1])+"."+Number(ref[2]);if(key!==last){if(out.has(key))throw Error("Versículo repetido.");out.set(key,[]);last=key;ordinal=0}
  const row=out.get(key),clean=x=>String(x||"").replace(/^[,.;··:!?]+|[,.;··:!?]+$/gu,"");if(+ref[3]!==++ordinal){row.push({surface:"",blocked:true});ordinal=+ref[3]}
  // Grammar describes the Qere; do not project onto a discrepant Kethiv.
  if(p.length!==10||p[8]!=="!"||!/^\d{1,4}$/.test(p[6])||+p[6]<1||+p[6]>5523||!/^[-A-Z0-9]+$/.test(p[5])||!S.strict(clean(p[4]),"grc")||S.strict(clean(p[3]),"grc")!==S.strict(clean(p[4]),"grc")||!S.strict(p[7],"grc")){row.push({surface:"",blocked:true});continue}
  row.push({surface:clean(p[4]),lemma:p[7],code:"G"+Number(p[6]),morph:p[5],language:"grc",wordId:p[1],segment:0,segments:1,system:"Robinson"});
 }return out;
}
// Match the same complete written segment even when its surrounding words
// have different segmentation. Use unique bilateral character anchors; never
// cross a barrier, or match a substring inside a source segment.
function charAlign(forms,aux){
 const spans=xs=>{let text="",start=[];for(const x of xs){start.push(text.length);text+=x||"|"}return {text,start}};
 const A=spans(forms),B=spans(aux),out=new Map(),used=new Map(),bad=new Set();
 for(let i=0;i<forms.length;i++){
  if(!forms[i])continue;const a=A.start[i],z=a+forms[i].length;
  for(const width of [12,9,6,4]){
   const left=A.text.slice(Math.max(0,a-width),a),right=A.text.slice(z,z+width);
   if(left.includes("|")||right.includes("|")||left.length<4||right.length<4)continue;
   const key=left+forms[i]+right,first=A.text.indexOf(key),j=B.text.indexOf(key);
   if(first!==a-left.length||A.text.lastIndexOf(key)!==first||j<0||B.text.lastIndexOf(key)!==j)continue;
   const k=B.start.indexOf(j+left.length);if(k<0||aux[k]!==forms[i])continue;
   if(used.has(k)){bad.add(i);bad.add(used.get(k))}else used.set(k,i);
   out.set(i,{j:k,window:width,anchor:key});break;
  }
 }
 const rows=[...out];for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++)if(rows[i][1].j>=rows[j][1].j){bad.add(rows[i][0]);bad.add(rows[j][0])}for(const i of bad)out.delete(i);return out;
}
const formKey=(surface,language)=>JSON.stringify([language,S.strict(surface,language)]);
function addConcordance(index,wanted,f,b){
 for(const [ref,row] of f.rows){if(!row)continue;const [chapter,verse]=ref.split(".");
  for(const t of row){if(t.blocked||!t.language||!S.strict(t.surface,t.language))continue;const k=formKey(t.surface,t.language);if(!wanted.has(k))continue;
   let m=index.get(k);if(!m){m=new Map();index.set(k,m)}
   const sig=JSON.stringify([f.edition,t.code,t.lemma,t.symbol,t.morph,t.system,t.segment<t.segments-1]),a=m.get(sig)||[];
   if(a.length<4&&!a.some(w=>w.source.book===b&&w.source.chapter===chapter&&w.source.verse===verse)){
    a.push({...t,exact:true,source:{edition:f.edition,revision:f.revision,sha256:f.sha256,book:b,chapter,verse,wordId:t.wordId,segment:t.segment,segments:t.segments,rawLemma:t.rawLemma||null,system:t.system,morph:t.morph,alignment:"concordance-exact-form",sourceForm:t.surface,lemma:t.lemma||null,exact:true,code:t.code||null,symbol:t.symbol||null}});
   }m.set(sig,a);
  }
 }
}
function parseSTEP(text,sha256){
 const out=new Map();let line=0;
 for(const row of text.split(/\r?\n/)){line++;const p=row.split("\t"),m=/^H(\d{4,5})([a-zA-Z]?)$/.exec(p[0]||"");if(!m||p.length<7)continue;
  const lemma=norm(p[3]),tag=norm(p[5]),language=tag.startsWith("A:")?"arc":tag.startsWith("H:")||tag.startsWith("N:")?"he":null;if(!language||!S.strict(lemma,language))continue;
  const k=formKey(lemma,language),a=out.get(k)||[];a.push({code:"H"+Number(m[1]),rawCode:p[0],conventional:m[1].length===4&&!m[2]&&+m[1]>=1&&+m[1]<=8674,lemma,source:{edition:"STEP-TBESH",revision:STEP_REF,sha256,alignment:"lexicon-exact-lemma",wordId:String(line),code:"H"+Number(m[1]),rawCode:p[0],lemma,system:"STEP-eStrong",morph:tag}});out.set(k,a)
 }return out;
}
const STEP_BOOKS="GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL".split(" ");
const STEP_SECTIONS=[["Gen-Deu",0,5],["Jos-Est",5,17],["Job-Sng",17,22],["Isa-Mal",22,39]];
const TAHOT_PATH=s=>"Translators Amalgamated OT+NT/TAHOT "+s+" - Translators Amalgamated Hebrew OT - STEPBible.org CC BY.txt";
function stepWord(p,ref){
 if(p.length<12)return null;
 const surface=p[1].split("\\")[0].split("/"),tags=p[4].split("\\")[0].split("/"),morph=p[5].split("/"),expanded=p[11].split("\\")[0].split("/");
 if(surface.length!==tags.length||surface.length!==morph.length||surface.length!==expanded.length||!tags.some(x=>/^\{H\d{4}[A-Za-z]?\}$/.test(x)))return null;
 const lang=morph[0]?.startsWith("H")?"he":morph[0]?.startsWith("A")?"arc":null;if(!lang)return null;
 const out=[];
 for(let i=0;i<surface.length;i++){
  const raw=tags[i],m=/^\{?(H(\d{4})([A-Za-z]?))\}?$/.exec(raw),grammar=i===0?morph[i]:(lang==="he"?"H":"A")+morph[i];
  if(!m||!surface[i]||!/^([HA])[A-Za-z0-9]+$/.test(grammar))return null;
  const ext=expanded[i].replace(/^\{/,""),x=ext.split("=");if(x[0]!==m[1])return null;
  const root=raw.startsWith("{")&&raw.endsWith("}"),n=Number(m[2]),lemma=x[1]||"",code=root&&n>=1&&n<=8674?"H"+n:null;
  // Only explicit non-root tags paired with bound-affix grammar are classified.
  const affix=!root&&n>=9000&&n<=9999&&surface.length>1&&(i<surface.length-1&&/^[HA](?:[Cc]|R[d]?|Td)$/.test(grammar)||i>0&&/^[HA]S[pdh][A-Za-z0-9]*$/.test(grammar));
  out.push({surface:surface[i],lemma,code,rawCode:m[1],affix,root,morph:grammar,language:lang,wordId:ref,segment:i,segments:surface.length,system:"STEP-TAHOT-ETCBC"});
 }return out;
}
function parseTAHOT(text,wanted,onVerse=null){
 const out=new Map(),last=new Map();let start=0,current=null,stream=[];
 const flush=()=>{if(current!==null){if(wanted.has(current))out.set(current,stream);if(onVerse)onVerse(current,stream)}};

 while(start<text.length){
  let end=text.indexOf("\n",start);if(end<0)end=text.length;const line=text.slice(start,end).replace(/\r$/,"");start=end+1;
  if(!/^[1-3]?[A-Za-z]{3}\.\d+\.\d+#/.test(line))continue;
  const p=line.split("\t"),m=/^([1-3]?[A-Za-z]{3})\.(\d+)\.(\d+)#(\d+)=([A-Za-z]+)(?:\(([a-z+]+)\))?$/.exec(p[0]||"");
  if(!m)continue;const key=m[1].toUpperCase()+"."+Number(m[2])+"."+Number(m[3]);if(!onVerse&&!wanted.has(key))continue;
  if(onVerse&&current!==key){flush();current=key;stream=[];last.clear()}
  const row=onVerse?stream:out.get(key)||[];if(!onVerse)out.set(key,row);const n=+m[4],prev=last.get(key)||0;
  if(n<=prev){row.push({surface:"",blocked:true});continue}if(n!==prev+1)row.push({surface:"",blocked:true});last.set(key,n);
  // Reject materially variant readings; preserve an alignment barrier.
  const xs=m[5]==="L"?stepWord(p,p[0]):null;row.push(...(xs||[{surface:"",blocked:true}]));
 }if(onVerse)flush();return out;
}
function spanAlign(forms,aux){
 const spans=xs=>{let text="",start=[],end=[];for(const x of xs){start.push(text.length);text+=x||"|";end.push(text.length)}return {text,start,end}};
 const A=spans(forms),B=spans(aux),out=new Map(),bad=new Set();
 for(let i=0;i<forms.length;i++){if(!forms[i])continue;const a=A.start[i],z=A.end[i];let j=-1;
  if(!A.text.includes("|")&&A.text===B.text)j=a;
  else for(const width of [12,8,4]){const left=A.text.slice(Math.max(0,a-width),a),right=A.text.slice(z,z+width);if(left.includes("|")||right.includes("|")||left.length<4||right.length<4)continue;const k=left+forms[i]+right,at=B.text.indexOf(k);if(A.text.indexOf(k)===a-left.length&&A.text.lastIndexOf(k)===a-left.length&&at>=0&&B.text.lastIndexOf(k)===at){j=at+left.length;break}}
  if(j<0)continue;const first=B.start.indexOf(j),last=B.end.indexOf(j+forms[i].length);
  if(first<0||last<first||last-first>3||aux.slice(first,last+1).some(x=>!x)||aux.slice(first,last+1).join("")!==forms[i])continue;
  out.set(i,{first,last});
 }
 const ys=[...out];for(let i=0;i<ys.length;i++)for(let j=i+1;j<ys.length;j++)if(ys[i][1].last>=ys[j][1].first){bad.add(ys[i][0]);bad.add(ys[j][0])}for(const k of bad)out.delete(k);return out;
}
// Allow bounded orthographic variation in the two flanks, while the
// candidate itself must match precisely, be unique and retain its boundaries.
function fuzzySpanAlign(forms,aux){
 const build=xs=>{let text="",start=[],end=[];for(const x of xs){start.push(text.length);text+=x||"|";end.push(text.length)}return {text,start,end}};
 const A=build(forms),B=build(aux),out=new Map(),bad=new Set();
 const dist=(x,y)=>{let v=Array.from({length:y.length+1},(_,i)=>i);for(let i=0;i<x.length;i++){let z=[i+1];for(let j=0;j<y.length;j++)z.push(Math.min(z[j]+1,v[j+1]+1,v[j]+Number(x[i]!==y[j])));v=z}return v[y.length]};
 for(let i=0;i<forms.length;i++){const f=forms[i];if(!f)continue;const a=A.start[i],z=A.end[i],hits=[];
  for(let j=0;j<aux.length;j++){if(!aux[j])continue;let q=j,word=aux[j];while(word.length<f.length&&q+1<aux.length&&q-j<3&&aux[q+1])word+=aux[++q];if(word!==f)continue;
   const b=B.start[j],c=B.end[q],left=A.text.slice(Math.max(0,a-12),a),right=A.text.slice(z,z+12),L=B.text.slice(Math.max(0,b-12),b),R=B.text.slice(c,c+12);
   if([left,right,L,R].some(x=>x.includes("|")))continue;
   const side=(x,y)=>x.length>=5&&y.length>=5&&dist(x,y)<=Math.min(3,Math.floor(Math.min(x.length,y.length)/4));
   if((side(left,L)||a===0&&b===0)&&(side(right,R)||z===A.text.length&&c===B.text.length)&&(left.length+right.length>=6))hits.push({first:j,last:q});
  }
  if(hits.length===1)out.set(i,hits[0]);
 }
 const ys=[...out];for(let i=0;i<ys.length;i++)for(let j=i+1;j<ys.length;j++)if(ys[i][1].last>=ys[j][1].first){bad.add(ys[i][0]);bad.add(ys[j][0])}for(const k of bad)out.delete(k);
 return out;
}
const shape=(s,l)=>String(s||"").trim().split(/[\s־׀]+/u).map(x=>S.strict(x,l)).join("");
const accentShape=(s,l)=>shape(s,l).normalize("NFD").replace(/[ּֿ]/gu,"").normalize("NFC");
// Compact family index, retaining the actual source segments and distinct verses.
// Only exact bound tags and lexically interpretable contiguous spans are donors.
function familyIndex(rows,wanted=null,map=new Map()){
 const add=(k,ref,parts,sha256)=>{if(wanted&&!wanted.has(k))return;let bucket=map.get(k);if(!bucket){bucket=new Map();map.set(k,bucket)}const sig=JSON.stringify(parts.map(w=>[w.rawCode,w.morph,w.lemma]));const xs=bucket.get(sig)||[];if(xs.length<4&&!xs.some(x=>x.ref===ref))xs.push({ref,parts,source:{edition:"STEP-TAHOT-RAW",revision:STEP_REF,sha256,alignment:"familia-gramatical-documentada",wordId:parts.map(w=>w.wordId).join("|"),reference:ref,components:parts.map(w=>({surface:w.surface,lemma:w.lemma,code:w.code,rawCode:w.rawCode,affix:w.affix,root:w.root,morph:w.morph,segment:w.segment,segments:w.segments,wordId:w.wordId})),system:"STEP-TAHOT-ETCBC"}});bucket.set(sig,xs)};
 for(const [ref,f] of rows){const row=f.row;for(let i=0;i<row.length;i++){const w=row[i];if(w.blocked||!["he","arc"].includes(w.language))continue;
  if(w.language==="arc"){if(w.affix){const k=S.letters(w.surface,"arc");if(k)add("affix11:arc:"+k,ref,[w],f.sha256)}continue;}
  if(w.affix){const k=S.letters(w.surface,"he");if(k)add("affix11:he:"+k,ref,[w],f.sha256);const l=S.letters(w.lemma,"he");if(l){add("affix:"+l,ref,[w],f.sha256);add("affix10:"+S.letters(w.surface,"he"),ref,[w],f.sha256);if(w.morph==="HRd"||w.morph==="HTd")add("article10",ref,[w],f.sha256);}}
  if(w.root&&w.code&&w.lemma){const k=accentShape(w.surface,"he");if(k)add("root10:"+k,ref,[w],f.sha256);const l=accentShape(w.lemma,"he");if(l&&/^[HA](?:T[A-Za-z]+|[Cc]|R)$/.test(w.morph))add("particle10:"+l,ref,[w],f.sha256);}
  if(w.root&&w.code&&/^[HA]T[a-zA-Z]*$/.test(w.morph)&&S.letters(w.lemma,"he"))add("particle:"+S.letters(w.lemma,"he"),ref,[w],f.sha256);
  for(let n=2;n<=3&&i+n<=row.length;n++){const ps=row.slice(i,i+n);if(ps.some(x=>x.blocked||x.language!=="he"||!x.root||!x.code||!x.lemma))break;const k=ps.map(x=>shape(x.surface,"he")).join("");if(k){add("compound:"+k,ref,ps,f.sha256);add("compound10:"+ps.map(x=>accentShape(x.surface,"he")).join(""),ref,ps,f.sha256)}}
 }}
 return map;
}
// Exact bounded gaps between two already established nonoverlapping anchors.
function anchorGapAlign(forms,aux,aligned){
 const out=new Map(aligned),anchors=[...aligned].sort((a,b)=>a[0]-b[0]);
 for(let n=1;n<anchors.length;n++){
  const [i,a]=anchors[n-1],[j,b]=anchors[n],left=forms.slice(i+1,j),right=aux.slice(a.last+1,b.first);
  if(!left.length||left.length>6||!right.length||right.length>12||left.some(x=>!x)||right.some(x=>!x)||left.join("")!==right.join(""))continue;
  const hits=spanAlign(left,right);for(const [k,m] of hits)out.set(i+1+k,{first:a.last+1+m.first,last:a.last+1+m.last});
 }
 return out;
}
function tahotEvidence(row,groups,wanted,sha256){
 const out=new Map(),gs=groups.filter(g=>!g.skip),l=gs[0]?.language;if(!l||!["he","arc"].includes(l)||gs.some(g=>g.language!==l))return out;
 const forms=gs.map(g=>S.letters(g.surface,l)),aux=row.map(w=>w.blocked||w.language!==l?"":S.letters(w.surface,l));
 const aligned=spanAlign(forms,aux);for(const [i,m] of fuzzySpanAlign(forms,aux))if(!aligned.has(i)&&![...aligned.entries()].some(([j,v])=>(v.first<=m.last&&m.first<=v.last)||(j<i&&v.last>=m.first)||(j>i&&v.first<=m.last)))aligned.set(i,m);
 for(const [i,m] of anchorGapAlign(forms,aux,aligned)){const g=gs[i];if(!wanted.has(g.id))continue;const parts=row.slice(m.first,m.last+1),joined=parts.map(w=>S.strict(w.surface,l)).join(""),target=String(g.surface||"").trim().split(/[\s־]+/u).map(x=>S.strict(x,l)).join("");
  // Do not equate a missing vowel with an actual written segment for morphology.
  const exact=Boolean(target&&joined&&target===joined);
  out.set(g.id,{parts,exact,source:{edition:"STEP-TAHOT-RAW",revision:STEP_REF,sha256,alignment:"explicit-segment-span",wordId:parts.map(w=>w.wordId).join("|"),surface:g.surface,components:parts.map(w=>({surface:w.surface,lemma:w.lemma,code:w.code,rawCode:w.rawCode,affix:w.affix,root:w.root,morph:w.morph,segment:w.segment,segments:w.segments,wordId:w.wordId})),system:"STEP-TAHOT-ETCBC",exact}});
 }return out;
}
// Direct occurrence lookup: prefer the fully written form, then vocalized
// normalization. Repeated occurrences are usable only when their annotations agree.
function directHits(row,surface,lang){
 const target=norm(surface),strict=S.strict(target,lang);if(!strict)return [];
 const all=row.filter(w=>!w.blocked&&w.language===lang&&S.strict(w.surface,lang)===strict);
 const exact=all.filter(w=>norm(w.surface)===target),hits=exact.length?exact:all;
 const sig=w=>JSON.stringify([w.code||null,w.lemma||null,w.morph||null,w.symbol||null,Boolean(w.affix),Boolean(w.root),w.segment<w.segments-1]);
 return hits.length&&new Set(hits.map(sig)).size===1?hits:[];
}
async function openTAHOT(fetcher=fetch,refs=new Set(),guard=()=>{},progress=()=>{},wantedFamilies=null){
 const rows=new Map(),stats={},families=new Map();
 for(const [section,a,b] of STEP_SECTIONS){guard();const books=new Set(STEP_BOOKS.slice(a,b)),wanted=new Set([...refs].filter(r=>books.has(r.split(".")[0])));if(!wanted.size&&!wantedFamilies?.size)continue;progress(section);
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),90000);
  try{const p=TAHOT_PATH(section),r=await fetcher("https://raw.githubusercontent.com/STEPBible/STEPBible-Data/"+STEP_REF+"/"+p.split("/").map(encodeURIComponent).join("/"),{credentials:"omit",referrerPolicy:"no-referrer",signal:ctrl.signal});if(!r.ok)throw Error("HTTP "+r.status);
   const bytes=await r.arrayBuffer();if(!bytes.byteLength||bytes.byteLength>100*1024*1024)throw Error("Tamaño TAHOT no válido.");const sha256=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),x=>x.toString(16).padStart(2,"0")).join("");
   const parsed=parseTAHOT(new TextDecoder("utf-8",{fatal:true}).decode(bytes),wanted,wantedFamilies?.size?(ref,row)=>{familyIndex([[ref,{row,sha256}]],wantedFamilies,families);stats["STEP-TAHOT-RAW:familyVerses"]=(stats["STEP-TAHOT-RAW:familyVerses"]||0)+1}:null);for(const [k,row] of parsed)rows.set(k,{row,sha256});stats["STEP-TAHOT-RAW:sections"]=(stats["STEP-TAHOT-RAW:sections"]||0)+1;stats["STEP-TAHOT-RAW:verses"]=(stats["STEP-TAHOT-RAW:verses"]||0)+parsed.size;
  }catch(e){stats["STEP-TAHOT-RAW:unavailable"]=(stats["STEP-TAHOT-RAW:unavailable"]||0)+1}finally{clearTimeout(timer)}
 }stats["STEP-TAHOT-RAW:families"]=families.size;return {stats,families,evaluate(ref,groups,wanted){const f=rows.get(ref);const hits=f?tahotEvidence(f.row,groups,wanted,f.sha256):new Map();for(const w of hits.values()){stats["STEP-TAHOT-RAW:aligned"]=(stats["STEP-TAHOT-RAW:aligned"]||0)+1;const k=w.parts.length>1?"compound":w.parts[0].affix?"affix":"root";stats["STEP-TAHOT-RAW:"+k]=(stats["STEP-TAHOT-RAW:"+k]||0)+1}return hits},direct(ref,surface,lang){const f=rows.get(ref);if(!f)return [];return directHits(f.row,surface,lang).slice(0,4).map(w=>({edition:"STEP-TAHOT-RAW",revision:STEP_REF,sha256:f.sha256,reference:ref,alignment:"direct-residual-exact",sourceForm:w.surface,lemma:w.lemma,code:w.code||null,morph:w.morph,system:"STEP-TAHOT-ETCBC",wordId:w.wordId,rawCode:w.rawCode,affix:w.affix,root:w.root,segment:w.segment,segments:w.segments}));},close:()=>rows.clear()};
}
async function open(fetcher=fetch,wanted=new Set()){
 const cache=new Map(),stats={},concordance=new Map(),indexed=new Set(),lexicon=new Map();
 async function get(b,extra=false){
  const key=b+"|"+extra;
  if(cache.has(key)){const x=cache.get(key);cache.delete(key);cache.set(key,x);return x}
  const p=path(b,extra);if(!p)return null;
  let result=null;const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),20000);
  try{
   const r=await fetcher(p.url,{credentials:"omit",referrerPolicy:"no-referrer",signal:ctrl.signal});if(!r.ok)throw Error("HTTP "+r.status);
   const bytes=await r.arrayBuffer();if(!bytes.byteLength||bytes.byteLength>12*1024*1024)throw Error("Fuente externa de tamaño inválido.");
   const sha256=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),x=>x.toString(16).padStart(2,"0")).join(""),text=new TextDecoder("utf-8",{fatal:true}).decode(bytes);
   const rows=p.edition==="OSHB"?parseHB(text,p.book):p.edition==="Tischendorf-2.8"?parseTisch(text,p.book):parseGreek(text,p.book);if(!rows.size)throw Error("Sin versículos verificables.");result={...p,sha256,rows};stats[p.edition+":books"]=(stats[p.edition+":books"]||0)+1;
  }catch(e){stats[p.edition+":unavailable"]=(stats[p.edition+":unavailable"]||0)+1;}finally{clearTimeout(timer)}
  if(result&&!indexed.has(key)){addConcordance(concordance,wanted,result,b);indexed.add(key)}
  cache.set(key,result);while(cache.size>6)cache.delete(cache.keys().next().value);return result;
 }
 async function evaluate(b,ch,vs,groups,wanted){
  const out=new Map(),files=await Promise.all([get(b),...(NT_CODES.includes(b)?[get(b,true)]:[])]);
  const gs=groups.filter(g=>!g.skip),ls=new Set(gs.map(x=>x.language)),l=ls.size===1?gs[0]?.language:null;if(!l||!["he","arc","grc"].includes(l))return out;
  for(const f of files){if(!f)continue;const row=f.rows.get(Number(ch)+"."+Number(vs));if(!row)continue;
   if(row.some(x=>!x.blocked&&x.language!==l))continue;
   const ts=row,forms=gs.map(g=>S.letters(g.surface,l)),aux=ts.map(t=>t.blocked?"":S.letters(t.surface,l)),matches=new Map();
   if(forms.every(Boolean)&&aux.every(Boolean)&&forms.join("")===aux.join("")){
    for(const [id,m] of S.align(gs.map(g=>({...g,codes:g.codes||[]})),ts.map(t=>({...t,codes:t.code?[t.code]:[]})),l))if(m.whole&&m.mode==="whole-stream")matches.set(id,{j:m.j,alignment:"explicit-segment-full-stream"});
   }
   for(const [i,m] of localAlign(forms,aux))if(!matches.has(gs[i].id))matches.set(gs[i].id,{...m,alignment:"explicit-segment-local-window"});
   for(const [i,m] of charAlign(forms,aux))if(!matches.has(gs[i].id))matches.set(gs[i].id,{...m,alignment:"explicit-segment-character-window"});
   for(const [id,m] of matches){if(!wanted.has(id))continue;const t=ts[m.j],g=gs.find(x=>x.id===id);if(!t||t.blocked)continue;
    const exact=S.strict(g.surface,l)===S.strict(t.surface,l),w={...t,exact,source:{edition:f.edition,revision:f.revision,sha256:f.sha256,book:b,chapter:String(ch),verse:String(vs),wordId:t.wordId,segment:t.segment,segments:t.segments,rawLemma:t.rawLemma||null,system:t.system,morph:t.morph,alignment:m.alignment,window:m.window||null,anchor:m.anchor||null,exact,code:t.code||null,symbol:t.symbol||null}};
    const xs=out.get(id)||[];xs.push(w);out.set(id,xs);stats[f.edition+":aligned"]=(stats[f.edition+":aligned"]||0)+1;stats[f.edition+":"+m.alignment]=(stats[f.edition+":"+m.alignment]||0)+1;
   }
  }return out;
 }
 async function complete(guard=()=>{},progress=()=>{}){
  const jobs=[...HB_CODES.map(b=>[b,false]),...NT_CODES.flatMap(b=>[[b,false],[b,true]])];let n=0;
  for(const [b,extra] of jobs){guard();if(!indexed.has(b+"|"+extra)){const k=b+"|"+extra;if(cache.has(k)&&!cache.get(k))cache.delete(k);await get(b,extra);}progress(++n,jobs.length)}
  guard();progress(jobs.length,jobs.length);
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),30000);
  try{const r=await fetcher("https://raw.githubusercontent.com/STEPBible/STEPBible-Data/"+STEP_REF+"/"+STEP_PATH.split("/").map(encodeURIComponent).join("/"),{credentials:"omit",referrerPolicy:"no-referrer",signal:ctrl.signal});if(!r.ok)throw Error("HTTP "+r.status);const bytes=await r.arrayBuffer();if(!bytes.byteLength||bytes.byteLength>24*1024*1024)throw Error("Lexicón de tamaño inválido.");
   const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),x=>x.toString(16).padStart(2,"0")).join("");
   for(const [k,v] of parseSTEP(new TextDecoder("utf-8",{fatal:true}).decode(bytes),hash))lexicon.set(k,v);stats["STEP-TBESH:lemmas"]=lexicon.size;
  }catch(e){stats["STEP-TBESH:unavailable"]=1}finally{clearTimeout(timer)}
  stats["concordance:forms"]=concordance.size;stats["concordance:indexed-books"]=indexed.size;
 }
 async function direct(b,ch,vs,surface,lang){
  const files=await Promise.all([get(b),...(NT_CODES.includes(b)?[get(b,true)]:[])]),out=[];
  for(const f of files){const row=f?.rows.get(Number(ch)+"."+Number(vs));if(!row)continue;for(const w of directHits(row,surface,lang).slice(0,4))out.push({edition:f.edition,revision:f.revision,sha256:f.sha256,reference:[b,ch,vs].join("."),alignment:"direct-residual-exact",sourceForm:w.surface,lemma:w.lemma||null,code:w.code||null,morph:w.morph,system:w.system,wordId:w.wordId,segment:w.segment,segments:w.segments,symbol:w.symbol||null});}
  return out;
 }
 async function locate(books,groups){
  const gs=groups.filter(g=>!g.skip),l=gs[0]?.language;if(!l||gs.some(g=>g.language!==l))return [];
  const stream=gs.map(g=>S.letters(g.surface,l)).join("");if(stream.length<12)return [];
  const hits=[];for(const b of books){const f=await get(b);if(!f)continue;for(const [ref,row] of f.rows){if(row.some(x=>x.blocked||x.language!==l))continue;const a=row.map(x=>S.letters(x.surface,l)).join("");if(a===stream)hits.push({reference:b+"."+ref,edition:f.edition,revision:f.revision,sha256:f.sha256});}}
  return hits;
 }
 return {evaluate,direct,locate,stats,complete,concordance,lexicon,close:()=>{cache.clear();concordance.clear();lexicon.clear()}}
}
const api={HB_REF,GNT_REF,TIS_REF,STEP_REF,shape,accentShape,familyIndex,directHits,anchorGapAlign,fuzzySpanAlign,stepWord,parseTAHOT,spanAlign,tahotEvidence,openTAHOT,parseSTEP,charAlign,formKey,addConcordance,localAlign,parseTisch,path,hbWord,parseGreek,parseHB,open};if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA_COR13_SOURCES=api;
})(globalThis);
