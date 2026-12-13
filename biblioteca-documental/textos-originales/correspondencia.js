"use strict";
(function(root){
 const pairs=Object.freeze({HEB_OT_PLUS:"TAHOT",GRK_NT_WH_PLUS:"TAGNT"});
 const states=["verified","no_parallel","reference_unavailable","reference_ambiguous","omitted","unaligned","sequence_difference","strong_difference","variant_reserved","no_donor_data"];
 const simple=s=>/^[1-9]\d*$/.test(String(s));
 // NFC only; allow outer punctuation common to the two Greek transcriptions.
 // Never strip vowels, accents, internal punctuation or Hebrew maqqef.
 const form=s=>String(s||"").normalize("NFC").replace(/^[.,;:!?··]+|[.,;:!?··]+$/gu,"");
 // Comparison keys only. Preserve the original form and all annotation values.
 // Greek iota subscript and diaeresis remain significant. Hebrew vowel and
 // accent differences are explicitly qualified, never treated as identical text.
 function comparisonForm(raw,lang){
  const s=String(raw||"").normalize("NFD");
  if(lang==="he"){
   const n=s.replace(/[\u0591-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7]/gu,"").replace(/[\s/\\\u05BE\u05C0\u05C3\u05C6\u05F3\u05F4.,;:!?··'"’()[\]{}]/gu,"");
   return /^[\u05D0-\u05EA]+$/u.test(n)?n:""
  }
  const n=s.replace(/[\u0300\u0301\u0304\u0306\u0313\u0314\u0342]/gu,"").replace(/[\s.,;:!?··'"’()[\]{}]/gu,"").toLowerCase().replace(/ς/gu,"σ").normalize("NFC");
  return n&&/^[\p{Script=Greek}\p{M}]+$/u.test(n)?n:""
 }
 const hasVariant=(t,L)=>L.variantRows(t?.variants).rows.length>0||L.variantRows(t?.variants).limited;
 function donorId(id){return pairs[id]||null}
 function rowsAt(b,ch,v){return (b.chapters.get(String(ch))||[]).filter(r=>r.verse===String(v))}
 function compare(target,source,ed,donor,book,L){
  const out=(status,matches=[])=>({status,matches});
  if(!donor||donor.id!==donorId(ed.id)||donor.language!==ed.language||!ed.books.includes(book)||!donor.books.includes(book))return out("no_parallel");
  if(!target||!source)return out("reference_unavailable");
  if(!simple(target.chapter)||!simple(target.verse)||target.chapter!==source.chapter||target.verse!==source.verse)return out("reference_unavailable");
  if(target.omitted||source.omitted)return out("omitted");
  const project=(r,e)=>L.project(r.text,r.tokens,{...e,book,chapter:r.chapter,verse:r.verse});
  const a=project(target,ed),b=project(source,donor);
  if(!a.aligned||!b.aligned||a.conflicts||b.conflicts)return out("unaligned");
  if(!a.tokens.length||!b.tokens.length)return out("sequence_difference");
  const xforms=a.tokens.map(t=>form(L.surface(t))),yforms=b.tokens.map(t=>form(L.surface(t)));
  const exact=xforms.length===yforms.length&&xforms.every((s,i)=>s&&s===yforms[i]);
  const ax=a.tokens.map(t=>comparisonForm(L.surface(t),ed.language)),by=b.tokens.map(t=>comparisonForm(L.surface(t),ed.language));
  const allKeys=ax.every(Boolean)&&by.every(Boolean);
  const sameStream=allKeys&&ax.join("")===by.join("");
  const positions=new Map(),methods=new Map();
  if(exact){for(let i=0;i<ax.length;i++){positions.set(i,i);methods.set(i,"exact")}}
  else if(sameStream){
   // Same normalized complete sequence; only one-to-one identical spans.
   // Split/merged tokens remain reserved, even when the letters agree.
   const spans=new Map();let offset=0;
   for(let j=0;j<by.length;j++){const end=offset+by[j].length;spans.set(offset+":"+end,j);offset=end}
   offset=0;
   for(let i=0;i<ax.length;i++){const end=offset+ax[i].length,j=spans.get(offset+":"+end);if(j!==undefined&&ax[i]===by[j]){positions.set(i,j);methods.set(i,"normalized")}offset=end}
  }else{
   // Distinct verse sequences: unique, exact three-occurrence anchors
   // (normalized form + explicit single Strong), no variant or multiple analysis.
   // No fuzzy score, global lemma lookup, or nearest-position guess.
   const keys=(tokens,forms)=>tokens.map((t,i)=>{
    const d=L.tokenDetails(t);
    return forms[i]&&d.links.length===1&&!hasVariant(t,L)&&d.analyses.length<=1?JSON.stringify([forms[i],d.links[0]]):""
   });
   const ak=keys(a.tokens,ax),bk=keys(b.tokens,by);
   const windows=ks=>{const map=new Map();for(let i=0;i+2<ks.length;i++){const w=ks.slice(i,i+3);if(w.some(s=>!s))continue;const k=JSON.stringify(w),p=map.get(k)||[];p.push(i);map.set(k,p)}return map};
   const aw=windows(ak),bw=windows(bk),proposals=new Map(),reverse=new Map();
   for(const [k,is] of aw){const js=bw.get(k);if(is.length!==1||js?.length!==1)continue;for(let d=0;d<3;d++){const i=is[0]+d,j=js[0]+d;const p=proposals.get(i)||new Set(),q=reverse.get(j)||new Set();p.add(j);q.add(i);proposals.set(i,p);reverse.set(j,q)}}
   const candidates=[...proposals].filter(([i,p])=>p.size===1&&reverse.get([...p][0])?.size===1).map(([i,p])=>[i,[...p][0]]).sort((p,q)=>p[0]-q[0]);
   // Crossing anchors imply competing order: discard the entire local mapping.
   if(candidates.every((p,i)=>i===0||p[1]>candidates[i-1][1]))for(const [i,j] of candidates){positions.set(i,j);methods.set(i,"local_context")}
  }
  // COR-04: exclusively the occurrence documented against the DOCX and TAGNT
  // source by the owner in 1 John 2:1. Do not relax the global matching rules.
  if(ed.id==="GRK_NT_WH_PLUS"&&donor.id==="TAGNT"&&book==="1JN"&&target.chapter==="2"&&target.verse==="1"&&a.tokens.length===20&&b.tokens.length===20&&!positions.has(0)&&![...positions.values()].includes(0)&&ax[0]==="τεκνια"&&by[0]==="τεκνια"&&ax.filter(k=>k==="τεκνια").length===1&&by.filter(k=>k==="τεκνια").length===1){
   const x=L.tokenDetails(a.tokens[0]),y=L.tokenDetails(b.tokens[0]);
   if(x.links.length===1&&y.links.length===1&&x.links[0]==="G5040"&&y.links[0]==="G5040"&&x.morph.length===1&&y.morph.length===1&&x.morph[0]==="N-VPN"&&y.morph[0]==="N-VPN"&&x.analyses.length<=1&&y.analyses.length<=1&&!hasVariant(a.tokens[0],L)&&!hasVariant(b.tokens[0],L)){
    positions.set(0,0);methods.set(0,"documented_occurrence")
   }
  }
  const diagnostics={targetTokens:a.tokens.length,donorTokens:b.tokens.length,equalTokenCount:a.tokens.length===b.tokens.length,normalizable:allKeys,normalizedSequence:sameStream,matchedSpans:positions.size};
  const matches=a.tokens.map((t,i)=>{
   const j=positions.get(i);if(j===undefined)return {status:"sequence_difference"};
   const s=b.tokens[j],x=L.tokenDetails(t),y=L.tokenDetails(s);
   if(x.links.length!==1||y.links.length!==1||x.links[0]!==y.links[0])return {status:"strong_difference"};
   if(hasVariant(t,L)||hasVariant(s,L)||x.analyses.length>1||y.analyses.length>1)return {status:"variant_reserved"};
   // Never replace target annotation. A different encoding can coexist but
   // is not a verified equivalence between morphological systems.
   const fields={};
   if(!x.transliteration&&y.transliteration)fields.transliteration=y.transliteration;
   if(!x.glossEs&&y.glossEs)fields.glossEs=y.glossEs;
   if(methods.get(i)==="documented_occurrence")return Object.keys(fields).length?{status:"verified",method:"documented_occurrence",donorIndex:j,fields,donor:donor.id,reference:{book,chapter:source.chapter,verse:source.verse}}:{status:"no_donor_data"};
   if(!x.glossEn&&y.glossEn)fields.glossEn=y.glossEn;
   if(!x.morph.length&&y.morph.length&&y.system){fields.morph=y.morph;fields.system=y.system}
   if(!x.wordType&&y.wordType)fields.wordType=y.wordType;
   if(!x.extended.length&&y.extended.length)fields.extended=y.extended;
   return Object.keys(fields).length?{status:"verified",method:methods.get(i),donorIndex:j,fields,donor:donor.id,reference:{book,chapter:source.chapter,verse:source.verse}}:{status:"no_donor_data"};
  });
  return {status:positions.size?"verified":"sequence_difference",matches,diagnostics}
 }
 async function inspect(reader,M,L,guard=()=>{},progress=()=>{}){
  const editions=[];let done=0;const total=Object.keys(pairs).reduce((n,id)=>n+M.edition(id).books.length,0);
  for(const [id,did] of Object.entries(pairs)){
   const ed=M.edition(id),donor=M.edition(did),r={id,donor:did,books:0,coordinates:0,matchedVerses:0,complementedVerses:0,methods:{exact:0,normalized:0,local_context:0,documented_occurrence:0},diagnostics:{equalTokenCount:0,normalizable:0,normalizedSequence:0,matchedSpans:0},counts:Object.fromEntries(states.map(s=>[s,0])),tokens:Object.fromEntries(states.map(s=>[s,0])),fields:{transliteration:0,glossEs:0,glossEn:0,morph:0,wordType:0,extended:0},errors:[]};
   for(const book of ed.books){
    guard();
    try{
     const a=await M.load(reader,id,book),b=await M.load(reader,did,book);guard();
     for(const rows of a.chapters.values())for(const row of rows){
      guard();r.coordinates++;
      const aa=rowsAt(a,row.chapter,row.verse),bb=rowsAt(b,row.chapter,row.verse);
      const result=aa.length!==1||bb.length>1?{status:"reference_ambiguous",matches:[]}:compare(row,bb[0],ed,donor,book,L);
      r.counts[result.status]++;
      if(result.status==="verified")r.matchedVerses++;
      if(result.diagnostics)for(const k of Object.keys(r.diagnostics))r.diagnostics[k]+=Number(result.diagnostics[k]||0);
      if(result.matches.some(m=>m.status==="verified"))r.complementedVerses++;
      for(const m of result.matches){r.tokens[m.status]++;if(m.fields){r.methods[m.method]++;for(const k of Object.keys(r.fields))if(m.fields[k])r.fields[k]++}}
     }
     r.books++;
    }catch{guard();r.errors.push({book,code:"LECTURA_NO_DISPONIBLE"})}
    progress(++done,total,id,book);
   }
   editions.push(r)
  }
  guard();
  return {schema:"SN-TO-OPT-03-LOCAL-2",generatedAt:new Date().toISOString(),scope:"Correspondencias de consulta por coordenada simple única, Strong explícito y forma: secuencia NFC, flujo normalizado con spans uno a uno o ancla contextual única de tres ocurrencias sin variantes. Incluye únicamente la excepción documental COR-04 de 1JN 2:1, posición 1, para glosa española y transliteración. Las anotaciones pertenecen a la edición paralela, no certifican identidad filológica ni traducción definitiva. No modifica fuentes. Septuaginta e interlineal no son fuentes de transferencia automática.",complete:editions.every(e=>!e.errors.length&&e.books===M.edition(e.id).books.length),editions,noAutomaticDonor:["GRK_OT_PLUS","TAHOT","TAGNT"],interlinear:"consulta independiente; no se ha verificado un alineamiento de ocurrencias ni versificación LBLA"};
 }
 const api={donorId,rowsAt,compare,inspect};
 if(typeof module==="object"&&module.exports)module.exports=api;else root.SNTOOPT03=api
})(globalThis);
