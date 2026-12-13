"use strict";
(function(root){
 const pairs=Object.freeze({HEB_OT_PLUS:"TAHOT",GRK_NT_WH_PLUS:"TAGNT"});
 const states=["verified","no_parallel","reference_unavailable","reference_ambiguous","omitted","unaligned","sequence_difference","strong_difference","variant_reserved","no_donor_data"];
 const simple=s=>/^[1-9]\d*$/.test(String(s));
 // NFC only; allow outer punctuation common to the two Greek transcriptions.
 // Never strip vowels, accents, internal punctuation or Hebrew maqqef.
 const form=s=>String(s||"").normalize("NFC").replace(/^[.,;:!?··]+|[.,;:!?··]+$/gu,"");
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
  if(!a.tokens.length||a.tokens.length!==b.tokens.length||a.tokens.some((t,i)=>!form(L.surface(t))||form(L.surface(t))!==form(L.surface(b.tokens[i]))))return out("sequence_difference");
  const matches=a.tokens.map((t,i)=>{
   const s=b.tokens[i],x=L.tokenDetails(t),y=L.tokenDetails(s);
   if(x.links.length!==1||y.links.length!==1||x.links[0]!==y.links[0])return {status:"strong_difference"};
   if(hasVariant(t,L)||hasVariant(s,L)||x.analyses.length>1||y.analyses.length>1)return {status:"variant_reserved"};
   // Never replace target annotation. A different encoding can coexist but
   // is not a verified equivalence between morphological systems.
   const fields={};
   if(!x.transliteration&&y.transliteration)fields.transliteration=y.transliteration;
   if(!x.glossEs&&y.glossEs)fields.glossEs=y.glossEs;
   if(!x.glossEn&&y.glossEn)fields.glossEn=y.glossEn;
   if(!x.morph.length&&y.morph.length&&y.system){fields.morph=y.morph;fields.system=y.system}
   if(!x.wordType&&y.wordType)fields.wordType=y.wordType;
   if(!x.extended.length&&y.extended.length)fields.extended=y.extended;
   return Object.keys(fields).length?{status:"verified",fields,donor:donor.id,reference:{book,chapter:source.chapter,verse:source.verse}}:{status:"no_donor_data"};
  });
  return out("verified",matches)
 }
 async function inspect(reader,M,L,guard=()=>{},progress=()=>{}){
  const editions=[];let done=0;const total=Object.keys(pairs).reduce((n,id)=>n+M.edition(id).books.length,0);
  for(const [id,did] of Object.entries(pairs)){
   const ed=M.edition(id),donor=M.edition(did),r={id,donor:did,books:0,coordinates:0,matchedVerses:0,counts:Object.fromEntries(states.map(s=>[s,0])),tokens:Object.fromEntries(states.map(s=>[s,0])),fields:{transliteration:0,glossEs:0,glossEn:0,morph:0,wordType:0,extended:0},errors:[]};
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
      for(const m of result.matches){r.tokens[m.status]++;if(m.fields)for(const k of Object.keys(r.fields))if(m.fields[k])r.fields[k]++}
     }
     r.books++;
    }catch{guard();r.errors.push({book,code:"LECTURA_NO_DISPONIBLE"})}
    progress(++done,total,id,book);
   }
   editions.push(r)
  }
  guard();
  return {schema:"SN-TO-OPT-03-LOCAL-1",generatedAt:new Date().toISOString(),scope:"Coincidencias conservadoras por coordenada simple única, secuencia completa NFC y Strong único explícito por ocurrencia; no equivalencia crítica de ediciones ni traducción definitiva. No modifica fuentes. Septuaginta e interlineal no son fuentes de transferencia automática.",complete:editions.every(e=>!e.errors.length&&e.books===M.edition(e.id).books.length),editions,noAutomaticDonor:["GRK_OT_PLUS","TAHOT","TAGNT"],interlinear:"consulta independiente; no se ha verificado un alineamiento de ocurrencias ni versificación LBLA"};
 }
 const api={donorId,rowsAt,compare,inspect};
 if(typeof module==="object"&&module.exports)module.exports=api;else root.SNTOOPT03=api
})(globalThis);
