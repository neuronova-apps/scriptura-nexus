"use strict";
(function(root){const api=(function factory(){
 const VERSION="COR-01.4-candidate-1";
 const req=["surfaceTranslit","lemma","lemmaTranslit","morph","strong"];
 const pairs={he:["TAHOT","HEB_OT_PLUS"],arc:["TAHOT","HEB_OT_PLUS"],grc:["TAGNT","GRK_NT_WH_PLUS"]};
 const key=(s,lang)=>{let t=String(s||"").normalize("NFD").replace(/[\u0591-\u05AF]/gu,"").replace(/^[\s.,;:!?··׃]+|[\s.,;:!?··׃]+$/gu,"").normalize("NFC");return t&& (lang==="grc"?/^[\p{Script=Greek}\p{M}]+$/u:/^[\u05D0-\u05EA\p{M}]+$/u).test(t)?t:""};
 // Complete verse sequence, exact canonical token boundaries; no fuzzy or global word match.
 function align(target,tokens,lang,L){
  const a=target.map(t=>key(t.surface,lang)),b=tokens.map(t=>key(L.surface(t),lang));
  if(!a.length||a.length!==b.length||a.some((s,i)=>!s||s!==b[i]))return null;
  return tokens.map((t,i)=>({index:i,details:L.tokenDetails(t),variant:L.variantRows(t.variants).rows.length>0||L.variantRows(t.variants).limited}));
 }
 function classify(target,witnesses,dict,compare){
  const proposals=[],notes=[],missing=new Set(target.missing),safe=witnesses.filter(w=>!w.variant&&w.details.analyses.length<=1&&w.details.links.length===1);
  if(target.absence)missing.delete("strong");
  const codes=new Set(safe.map(w=>w.details.links[0])),known=target.codes.length===1?target.codes[0]:null;
  if(target.codes.length>1||codes.size>1||known&&codes.size&& !codes.has(known))return {proposals,notes:["conflicting-strong"]};
  const code=known|| (safe.length>=2&&codes.size===1?[...codes][0]:null);
  const corroborated=safe.filter(w=>w.details.links[0]===code);
  if(!code||!corroborated.length)return {proposals,notes:["no-verified-code-anchor"]};
  const sources=corroborated.map(w=>w.source);
  // Never replace or fill a documented source absence. Dictionary lemma is explicitly supplementary.
  if(missing.has("strong")&&!target.absence&&!known&&safe.length>=2)proposals.push({kind:"strong",value:code,sources,method:"two-editions-exact-sequence"});
  if(missing.has("lemma")&&dict.entries?.[code]?.length===1){const lemma=dict.entries[code][0].lemma;if(typeof lemma==="string"&&lemma.trim())proposals.push({kind:"lemma",value:lemma,sources:[...sources,{edition:"Strong-ES",code}],method:"unique-dictionary-headword"});}
  if(target.lemma&& !["exact","normalized"].includes(compare(code,target.lemma)))notes.push("lemma-discrepancy-kept");
  for(const w of corroborated){const d=w.details;
   if(missing.has("surfaceTranslit")&&d.transliteration)proposals.push({kind:"surfaceTranslit",value:d.transliteration,sources:[w.source],method:"exact-form-and-strong"});
   if(missing.has("morph")&&d.system&&d.morph.length===1)proposals.push({kind:"morph",value:d.morph[0],system:d.system,sources:[w.source],method:"source-system-not-lbla-equivalence"});
  }
  return {proposals,notes};
 }
 async function create(reader,M,L,dict,compare,guard){
  const cache=new Map(),inventory=reader.list(),paths=new Map(inventory.map(x=>[x.path.replace(/\.gz$/,""),x.sha256]));
  async function book(ed,b){const k=ed+"|"+b;if(cache.has(k)){const x=cache.get(k);cache.delete(k);cache.set(k,x);return x}guard();const x=await M.load(reader,ed,b);guard();cache.set(k,x);while(cache.size>6)cache.delete(cache.keys().next().value);return x}
  async function evaluate(p,v,coordinates,proposal){
   const groups=[...v.items].sort((a,b)=>a.markerNode-b.markerNode),added=new Map(),byNode=new Map(p.nodes.map(n=>[n.ordinal,n])),abs=new Set(proposal.absences.map(x=>x.markerNode));
   for(const f of proposal.fields){const a=added.get(f.markerNode)||[];a.push({...f,text:byNode.get(f.node)?.text});added.set(f.markerNode,a)}
   const target=groups.map(g=>{const fs=[...g.fields,...(added.get(g.markerNode)||[])],have=new Set(fs.map(f=>f.kind));return {markerNode:g.markerNode,language:g.language,surface:fs.find(f=>f.kind==="surface")?.text,lemma:fs.find(f=>f.kind==="lemma")?.text,codes:[...new Set(fs.filter(f=>f.kind==="strong"&&f.code).map(f=>f.code))],absence:abs.has(g.markerNode),missing:req.filter(k=>!have.has(k)&&!(k==="morph"&&have.has("morphAdditional"))&&!(k==="strong"&&abs.has(g.markerNode)))}});
   const relevant=target.filter(t=>t.missing.length),out={proposals:[],statuses:{},targetMarkers:relevant.length,reviewAnchors:[]};if(!relevant.length)return out;
   const inc=(k,n=1)=>out.statuses[k]=(out.statuses[k]||0)+n;
   const coord=coordinates.length===1&&/^([1-3]?[A-Z]{2,3})\.([1-9]\d*)\.([1-9]\d*)$/.exec(coordinates[0]);
   const langs=new Set(target.map(t=>t.language)),lang=langs.size===1?target[0].language:null;
   if(!coord||!pairs[lang]){inc("coordinate-or-mixed-language-reserved",relevant.length);return out}
   const [,b,ch,vs]=coord,aligned=[];
   for(const ed of pairs[lang]){const edition=M.edition(ed);if(!edition.books.includes(b))continue;
    const bk=await book(ed,b),rows=(bk.chapters.get(ch)||[]).filter(x=>x.verse===vs);if(rows.length!==1||rows[0].omitted)continue;
    const row=rows[0],projection=L.project(row.text,row.tokens,{...edition,book:b,chapter:ch,verse:vs});if(!projection.aligned||projection.conflicts||!projection.tokens.length)continue;
    const match=align(target,projection.tokens,lang,L);if(!match)continue;
    aligned.push({ed,match,source:{edition:ed,book:b,chapter:ch,verse:vs,verseId:row.id,sha256:paths.get(edition.dir+"/"+b+".json")}});
   }
   for(let i=0;i<target.length;i++){const t=target[i];if(!t.missing.length)continue;
    if(!aligned.length){inc("sequence-unverified");continue}
    const w=aligned.map(a=>({...a.match[i],source:{...a.source,tokenIndex:a.match[i].index}}));
    const r=classify(t,w,dict,compare);
    // Export only source locators and field types, not private values; stage 05 recomputes them.
    for(const f of r.proposals)out.proposals.push({markerNode:t.markerNode,kind:f.kind,method:f.method,sources:f.sources,...(f.kind==="strong"?{code:f.value}:{}),...(f.system?{system:f.system}:{})});
    inc(r.proposals.length?"candidate-available":"no-safe-complement");for(const n of r.notes)inc(n);
   }
   return out;
  }
  return {evaluate,inventory:inventory.filter(x=>/\/_index\.json/.test(x.path)),close:()=>cache.clear()};
 }
 return {VERSION,key,align,classify,create};
})();if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA_COR014=api})(globalThis);
