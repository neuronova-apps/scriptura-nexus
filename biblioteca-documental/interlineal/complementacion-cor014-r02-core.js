"use strict";
(function(root){const factory=(function factory(base){
 const VERSION="COR-01.4-R02-candidate-2",req=["surfaceTranslit","lemma","lemmaTranslit","morph","strong"];
 const norm=(raw,lang)=>{
  let s=String(raw||"").normalize("NFD");
  s=lang==="grc"?s.replace(/[\u0300\u0301\u0304\u0306\u0313\u0314\u0342]/gu,"").toLowerCase().replace(/ς/gu,"σ"):s.replace(/[\u0591-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7]/gu,"");
  s=s.replace(/[\s\u05BE\u05C0\u05C3\u05C6\u05F3\u05F4.,;:!?··'’()[\]{}]/gu,"").normalize("NFC");
  return s&&(lang==="grc"?/^[\p{Script=Greek}\p{M}]+$/u:/^[\u05D0-\u05EA]+$/u).test(s)?s:"";
 };
 const match=s=>s==="exact"||s==="normalized";
 const same=(a,b)=>String(a||"").trim().normalize("NFC")===String(b||"").trim().normalize("NFC");
 function align(target,tokens,lang,L){
  const a=target.map(t=>norm(t.surface,lang)),b=tokens.map(t=>norm(L.surface(t),lang)),details=tokens.map(t=>L.tokenDetails(t));
  const out=new Map(),merged=new Set();
  if(!a.length||!b.length||a.some(x=>!x)||b.some(x=>!x))return {out,merged,mode:"unusable-form"};
  const conflict=(i,j)=>target[i].codes.length>1||target[i].codes.length===1&&details[j].links.length&& !details[j].links.includes(target[i].codes[0]);
  const spans=xs=>{let n=0;return xs.map(x=>{const start=n;n+=x.length;return [start,n]})};
  if(a.join("")===b.join("")){
   const sa=spans(a),sb=spans(b),map=new Map(sb.map((s,j)=>[s.join(":"),j]));
   for(let i=0;i<a.length;i++){const j=map.get(sa[i].join(":"));if(j!==undefined&&!conflict(i,j))out.set(i,{j,method:"normalized-complete-stream",exact:base.key(target[i].surface,lang)===base.key(L.surface(tokens[j]),lang)});else if(j===undefined)merged.add(i)}
   return {out,merged,mode:"complete-stream"};
  }
  // Unique windows of three consecutive forms. Require at least one explicit
  // matching Strong and reject any conflicting code in the window.
  const windows=xs=>{const m=new Map();for(let i=0;i+2<xs.length;i++){const k=JSON.stringify(xs.slice(i,i+3)),z=m.get(k)||[];z.push(i);m.set(k,z)}return m};
  const aw=windows(a),bw=windows(b),forward=new Map(),reverse=new Map();
  for(const [k,is] of aw){const js=bw.get(k);if(is.length!==1||js?.length!==1)continue;const i=is[0],j=js[0];
   if([0,1,2].some(d=>conflict(i+d,j+d)))continue;
   if(![0,1,2].some(d=>target[i+d].codes.length===1&&details[j+d].links.length===1&&target[i+d].codes[0]===details[j+d].links[0]))continue;
   for(let d=0;d<3;d++){const x=forward.get(i+d)||new Set(),y=reverse.get(j+d)||new Set();x.add(j+d);y.add(i+d);forward.set(i+d,x);reverse.set(j+d,y)}
  }
  const candidates=[...forward].filter(([i,z])=>z.size===1&&reverse.get([...z][0])?.size===1).map(([i,z])=>[i,[...z][0]]).sort((x,y)=>x[0]-y[0]);
  if(candidates.some((x,i)=>i&&x[1]<=candidates[i-1][1]))return {out,merged,mode:"crossing-reserved"};
  for(const [i,j] of candidates)out.set(i,{j,method:"unique-context-window",exact:base.key(target[i].surface,lang)===base.key(L.surface(tokens[j]),lang)});
  return {out,merged,mode:out.size?"local-context":"sequence-unverified"};
 }
 function classify(t,w,dict,compare){
  const proposals=[],notes=[],missing=new Set(t.missing);
  const safe=w.filter(x=>!x.variant&&x.details.analyses.length<=1&&x.details.links.length===1);
  const codes=new Set(safe.map(x=>x.details.links[0])),known=t.codes.length===1?t.codes[0]:null;
  const distinct=new Set(safe.map(x=>x.source.edition));
  const conflict=t.codes.length>1||codes.size>1||known&&codes.size&&!codes.has(known);
  if(conflict)return {proposals,notes:["conflicting-strong"]};
  const code=known||(!t.absence&&distinct.size>=2&&codes.size===1?[...codes][0]:null);
  if(!code)return {proposals,notes:["no-verified-code-anchor"]};
  const donors=safe.filter(x=>x.details.links[0]===code),sources=donors.map(x=>x.source);
  const entry=dict.entries?.[code];
  const lemmaOK=t.lemma&&match(compare(code,t.lemma));
  if(t.lemma&&!lemmaOK)notes.push("lemma-discrepancy-kept");
  if(missing.has("strong")&&!t.absence&&!known&&distinct.size>=2&&(!t.lemma||lemmaOK)&&donors.every(x=>x.method==="normalized-complete-stream"||x.exact))proposals.push({kind:"strong",code,sources,method:"two-editions-aligned-occurrence"});
  // A dictionary headword is a lexical reference, never an inferred occurrence lemma.
  if(missing.has("lemma")&&Array.isArray(entry)&&entry.length===1&&entry[0].lemma?.trim()&&(known||proposals.some(x=>x.kind==="strong")))proposals.push({kind:"lemma",sources:[{edition:"Strong-ES",code},...sources],method:"dictionary-headword-reference",referenceOnly:true});
  if(!donors.length)return {proposals,notes:[...notes,"dictionary-only-or-no-donor"]};
  const anchored=known||proposals.some(x=>x.kind==="strong");
  if(!anchored)return {proposals,notes:[...notes,"insufficient-anchor"]};
  function uniqueField(kind,rows,method){
   const vals=new Set(rows.map(x=>x.value.normalize("NFC")));
   if(vals.size===1&&rows.length)proposals.push({kind,sources:rows.map(x=>x.source),method});
   else if(vals.size>1)notes.push(kind+"-conflict");
  }
  if(missing.has("surfaceTranslit"))uniqueField("surfaceTranslit",donors.filter(x=>x.exact&&x.details.transliteration).map(x=>({value:x.details.transliteration,source:x.source})),"exact-form-and-code");
  if(missing.has("lemmaTranslit")&&lemmaOK)uniqueField("lemmaTranslit",donors.filter(x=>x.details.transliteration&&same(x.surface,t.lemma)).map(x=>({value:x.details.transliteration,source:x.source})),"donor-surface-identical-to-lemma");
  if(missing.has("morph")){
   const systems=new Map();for(const d of donors){if(!d.exact||!d.details.system||d.details.morph.length!==1)continue;const z=systems.get(d.details.system)||[];z.push(d);systems.set(d.details.system,z)}
   for(const [system,z] of systems){if(new Set(z.map(x=>x.details.morph[0])).size===1)proposals.push({kind:"morph",system,sources:z.map(x=>x.source),method:"source-system-not-lbla-equivalence"});else notes.push("morph-conflict")}
  }
  return {proposals,notes};
 }
 function review(r,t,w,dict,compare){
  const sameCode=w.filter(x=>!x.variant&&x.details.analyses.length<=1&&x.details.links.length===1&&x.details.links[0]===r.code);
  const other=w.filter(x=>!x.variant&&x.details.analyses.length<=1&&x.details.links.length===1&&x.details.links[0]!==r.code);
  const alternatives=t.lexical.filter(x=>match(compare(r.code,x.text))).map(x=>x.node);
  const count=dict.entries?.[r.code]?.length||0;
  const state=other.length?"donor-code-conflict":alternatives.length?"alternate-lemma-corroborated":sameCode.length?"source-code-corroborated-lemma-unresolved":!count?"dictionary-entry-unavailable":r.state==="multiple"?"homonymy-reserved":"no-independent-corroboration";
  return {markerNode:r.markerNode,node:r.node,code:r.code,prior:r.state,state,alternateNodes:alternatives,sources:[...sameCode,...other].map(x=>({...x.source,code:x.details.links[0]})),resolved:false};
 }
 async function create(reader,M,L,dict,compare,guard){
  const prior=await base.create(reader,M,L,dict,compare,guard),cache=new Map(),inventory=reader.list(),paths=new Map(inventory.map(x=>[x.path.replace(/\.gz$/,""),x.sha256]));
  async function book(ed,b){const k=ed+"|"+b;if(cache.has(k)){const x=cache.get(k);cache.delete(k);cache.set(k,x);return x}guard();const x=await M.load(reader,ed,b);guard();cache.set(k,x);while(cache.size>4)cache.delete(cache.keys().next().value);return x}
  async function evaluate(p,v,coordinates,proposal){
   const previous=await prior.evaluate(p,v,coordinates,proposal),out={proposals:[...previous.proposals],priorFields:previous.proposals.length,statuses:{},targetMarkers:previous.targetMarkers,reviewAnchors:[],alignmentModes:{},remaining:0};
   const inc=(o,k,n=1)=>o[k]=(o[k]||0)+n;
   const groups=[...v.items].sort((a,b)=>a.markerNode-b.markerNode),added=new Map(),nodes=new Map(p.nodes.map(n=>[n.ordinal,n])),abs=new Set(proposal.absences.map(x=>x.markerNode));
   for(const f of proposal.fields){const z=added.get(f.markerNode)||[];z.push({...f,text:nodes.get(f.node)?.text});added.set(f.markerNode,z)}
   const target=groups.map(g=>{const fs=[...g.fields,...(added.get(g.markerNode)||[])],have=new Set(fs.map(f=>f.kind));return {markerNode:g.markerNode,language:g.language,surface:fs.find(f=>f.kind==="surface")?.text,lemma:fs.find(f=>f.kind==="lemma")?.text,lexical:fs.filter(f=>["lemma","lexicalAdditional","lexicalReference","root"].includes(f.kind)),codes:[...new Set(fs.filter(f=>f.kind==="strong"&&f.code).map(f=>f.code))],absence:abs.has(g.markerNode),missing:req.filter(k=>!have.has(k)&&!(k==="morph"&&have.has("morphAdditional"))&&!(k==="strong"&&abs.has(g.markerNode)))}});
   const reviews=proposal.reviews||[];
   if(!target.some(t=>t.missing.length)&&!reviews.length)return out;
   const ref=coordinates.length===1&&/^([1-3]?[A-Z]{2,3})\.([1-9]\d*)\.([1-9]\d*)$/.exec(coordinates[0]);
   const languages=new Set(target.map(t=>t.language)),lang=languages.size===1?target[0].language:[...languages].every(x=>["he","arc"].includes(x))?"he":null;
   const witnesses=new Map(),merged=new Set();
   if(ref&&["he","arc","grc"].includes(lang)){
    const [,b,ch,vs]=ref;
    for(const ed of lang==="grc"?["TAGNT","GRK_NT_WH_PLUS"]:["TAHOT","HEB_OT_PLUS"]){
     const edition=M.edition(ed);if(!edition.books.includes(b))continue;
     const bk=await book(ed,b),rows=(bk.chapters.get(ch)||[]).filter(x=>x.verse===vs);
     if(rows.length!==1||rows[0].omitted){inc(out.alignmentModes,ed+":reference-reserved");continue}
     const row=rows[0],projection=L.project(row.text,row.tokens,{...edition,book:b,chapter:ch,verse:vs});
     if(!projection.aligned||projection.conflicts||!projection.tokens.length){inc(out.alignmentModes,ed+":source-projection-reserved");continue}
     const r=align(target,projection.tokens,lang,L);inc(out.alignmentModes,ed+":"+r.mode);
     for(const i of r.merged)merged.add(target[i].markerNode);
     for(const [i,m] of r.out){const token=projection.tokens[m.j],t=target[i],z=witnesses.get(t.markerNode)||[],variant=L.variantRows(token.variants);
      z.push({details:L.tokenDetails(token),surface:L.surface(token),exact:m.exact,method:m.method,variant:variant.rows.length>0||variant.limited,source:{edition:ed,book:b,chapter:ch,verse:vs,verseId:row.id,tokenIndex:m.j,sha256:paths.get(edition.dir+"/"+b+".json")}});witnesses.set(t.markerNode,z)}
    }
   }
   const byMarker=new Map(target.map(t=>[t.markerNode,t])),seen=new Set(out.proposals.map(f=>JSON.stringify([f.markerNode,f.kind,f.system||""])));
   for(const t of target){if(!t.missing.length)continue;const w=witnesses.get(t.markerNode)||[],r=classify(t,w,dict,compare);
    for(const f of r.proposals){const k=JSON.stringify([t.markerNode,f.kind,f.system||""]);if(seen.has(k))continue;seen.add(k);out.proposals.push({markerNode:t.markerNode,...f})}
    const fs=out.proposals.filter(f=>f.markerNode===t.markerNode);
    // Headword references are not counted as recovered occurrence lemmas.
    const covered=new Set(fs.filter(f=>!f.referenceOnly).map(f=>f.kind)),remaining=t.missing.filter(k=>!covered.has(k));
    if(remaining.length)out.remaining++;
    inc(out.statuses,!remaining.length?"all-missing-fields-proposed":fs.length?"partial-complement":!ref||!lang?"reference-reserved":merged.has(t.markerNode)?"split-merged-reserved":w.length?"no-safe-complement":"sequence-unverified");
    for(const n of r.notes)inc(out.statuses,"note:"+n);
   }
   for(const r of reviews){const t=byMarker.get(r.markerNode);if(!t)throw Error("Referencia léxica sin marcador.");out.reviewAnchors.push(review(r,t,witnesses.get(t.markerNode)||[],dict,compare))}
   return out;
  }
  return {evaluate,inventory:prior.inventory,close:()=>{cache.clear();prior.close()}};
 }
 return {VERSION,norm,align,classify,review,create};
});const api=factory(typeof module==="object"&&module.exports?require("./complementacion-cor014-core.js"):root.SNBDA_COR014);if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA_COR014R02=api})(globalThis);
