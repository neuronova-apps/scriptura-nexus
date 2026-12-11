"use strict";
(function(root){const api=(function coreFactory(){
 const VERSION="09.6.4-cotejo-1",SCHEMA="SN-BDA-09.6.4-FILE-1",REPORT="SN-BDA-09.6.4-REPORT-1",N=188;
 const hist=()=>Object.create(null),inc=(o,k,v=1)=>{o[k]=(o[k]||0)+v},orig=n=>["he","arc","grc","el"].includes(n?.lang)||(/\p{Script=Greek}|\p{Script=Hebrew}/u.test(n?.text||"")&&["original-script-candidate","linguistic-field-unresolved"].includes(n?.role));
 const clean=n=>["en-US","x-tl"].includes(n?.lang)&&!n.sub?.length&&!n.sup?.length,txt=n=>n?.text?.trim()||"";
 const morphH=n=>clean(n)&&/^(?:[ACIPG]|P[O]?|N[CP][A-Za-z0-9-]{1,6}|V[a-z][A-Za-z0-9-]{1,8}|A[A-Z-]{1,6}|R[A-Z-]{1,6})$/.test(txt(n));
 const integer=n=>clean(n)&&/^\d{1,4}$/.test(txt(n))&&Number(txt(n))>=1&&Number(txt(n))<=8674;
 const isMatch=s=>["exact","normalized"].includes(s);
 function tally(){return {counts:{files:0,paragraphs:0,linguisticParagraphs:0,markers:0,groups:0,complete:0,partial:0,noFields:0,fields:0,originalNodes:0,originalReserved:0,linguisticReserved:0,existingStrong:0,strongGroups:0,noStrongGroups:0,morphFields:0,morphSyntaxRecognized:0,morphSyntaxOther:0,lemmaFields:0,lemmaScriptCompatible:0,lemmaScriptOther:0,surfaceFields:0,surfaceScriptCompatible:0,surfaceScriptOther:0,originalGroupsWithCompoundReserve:0,resolutionProposals:0,resolvedStrong:0,resolvedMorph:0,resolvedOriginal:0,resolvedLinguistic:0,uncataloguedMarkers:0,coordinateProposedMarkers:0,coordinateRemainingMarkers:0,coordinateProposedBlocks:0,coordinateBlocksReviewed:0,coordinateExact:0,coordinateTextDiffers:0,coordinateNoReference:0,coordinateNoAssignment:0,spanishContextGroups:0,spanishIndividualCertified:0,sourceChecks:0},states:hist(),proposedStates:hist(),languages:hist(),examples:hist(),reserveKinds:hist(),coordinateStates:hist()}}
 function example(t,k,x){const a=t.examples[k]||(t.examples[k]=[]);if(a.length<20)a.push(x)}
 function merge(a,b){for(const [k,v] of Object.entries(b.counts))inc(a.counts,k,v);for(const k of ["states","proposedStates","reserveKinds","coordinateStates"])for(const [x,v] of Object.entries(b[k]))inc(a[k],x,v);for(const [k,v] of Object.entries(b.languages)){const d=a.languages[k]||(a.languages[k]=hist());for(const [x,n] of Object.entries(v))inc(d,x,n)}for(const [k,vs] of Object.entries(b.examples))for(const v of vs)example(a,k,v);return a}
 function scriptOK(n,language){return language==="grc"?/\p{Script=Greek}/u.test(txt(n))&&!/\p{Script=Hebrew}/u.test(txt(n)):["he","arc"].includes(language)?/\p{Script=Hebrew}/u.test(txt(n))&&!/\p{Script=Greek}/u.test(txt(n)):false}
 // Resolve only an entire residual pair after a single established lemma in a non-compound Hebrew group.
 // Do not treat a matching numeric value alone as evidence of a Strong assignment.
 function propose(c,g,nodes,reserved,X,pack){
  if(!["he","arc"].includes(g.language)||c.groups.length!==1||c.rule!=="H-OPTIONAL-SINGLE"||g.fields.some(f=>f.kind==="strong"||f.kind==="morph")||g.fields.filter(f=>f.kind==="lemma").length!==1||g.fields.filter(f=>f.kind==="surface").length!==1)return null;
  const ns=c.reservedNodes.filter(i=>reserved.has(i)).map(i=>nodes.get(i));
  if(ns.length!==2||!morphH(ns[0])||!integer(ns[1])||ns[0].ordinal>=ns[1].ordinal)return null;
  const lexical=g.fields.filter(f=>["surface","lemma","lexicalAdditional","lexicalReference"].includes(f.kind));
  if(lexical.some(f=>f.node>=ns[0].ordinal))return null;
  const code="H"+Number(txt(ns[1])),lemma=nodes.get(g.fields.find(f=>f.kind==="lemma").node),state=X.compare(code,lemma.text,pack);
  if(!isMatch(state))return null;
  return {markerNode:g.markerNode,rule:"H-RESIDUAL-PAIR-LEXICON",state,fields:[{node:ns[0].ordinal,kind:"morph",lang:ns[0].lang},{node:ns[1].ordinal,kind:"strong",lang:ns[1].lang,code}]}
 }
 function verifyRow(p,q,coords,X,pack,t,file){
  const n=t.counts,loc={file,paragraph:p.ordinal,coordinates:coords},nodes=new Map(p.nodes.map(x=>[x.ordinal,x])),markers=p.nodes.filter(x=>x.role==="ordinal-marker"),seenMarkers=new Set(),assigned=new Set(),reserved=new Set(q?.reservedLinguisticNodes||[]),overlays=[],results=[];
  n.paragraphs++;for(const x of p.nodes)if(orig(x))n.originalNodes++;
  if(!markers.length){if(q)throw Error("Párrafo candidato inesperado "+file+":"+p.ordinal);for(const x of p.nodes)if(orig(x))n.originalReserved++;return null}
  if(!q||q.paragraph!==p.ordinal||q.nodeCount!==p.nodes.length||JSON.stringify(q.coordinates)!==JSON.stringify(coords))throw Error("Párrafo o coordenadas incompatibles "+file+":"+p.ordinal);
  n.linguisticParagraphs++;n.markers+=markers.length;if(!coords.length)n.uncataloguedMarkers+=markers.length;
  for(const c of q.clusters)for(const g of c.groups){
   const at={...loc,marker:g.marker,markerNode:g.markerNode},m=nodes.get(g.markerNode);
   if(!m||m.role!=="ordinal-marker"||seenMarkers.has(g.markerNode)||m.sub.length!==1||Number(m.sub[0])!==g.marker)throw Error("Marcador incompatible "+file+":"+p.ordinal);
   seenMarkers.add(g.markerNode);n.groups++;n[g.complete?"complete":g.fields.length?"partial":"noFields"]++;
   const ll=t.languages[g.language]||(t.languages[g.language]=hist());inc(ll,"groups");inc(ll,g.complete?"complete":g.fields.length?"partial":"noFields");
   const lemmas=g.fields.filter(f=>f.kind==="lemma"),strongs=g.fields.filter(f=>f.kind==="strong");
   for(const f of g.fields){const x=nodes.get(f.node);if(!x||assigned.has(f.node)||reserved.has(f.node)||x.role==="ordinal-marker"||x.lang!==f.lang)throw Error("Campo incompatible "+file+":"+p.ordinal);assigned.add(f.node);n.fields++;n.sourceChecks++;
    if(f.kind==="surface"||f.kind==="lemma"){const k=f.kind;n[k+"Fields"]++;n[k+(scriptOK(x,g.language)?"ScriptCompatible":"ScriptOther")]++}
    if(f.kind==="morph"||f.kind==="morphAdditional"){n.morphFields++;const ok=g.language==="grc"?clean(x)&&/^[A-Z][A-Z0-9-]{0,12}$/.test(txt(x)):morphH(x);n[ok?"morphSyntaxRecognized":"morphSyntaxOther"]++;if(!ok)example(t,"morphSyntaxOther",at)}
    if(f.kind==="strong"&&(!/^[HG][1-9]\d{0,3}$/.test(f.code)||Number(f.code.slice(1))!==Number(txt(x))||!/^\d{1,4}$/.test(txt(x))||f.code[0]!== (g.language==="grc"?"G":"H")))throw Error("Código no fiel al nodo "+file+":"+p.ordinal);
   }
   if(strongs.length)n.strongGroups++;else n.noStrongGroups++;
   const states=strongs.map(f=>{const s=lemmas.length===1?X.compare(f.code,nodes.get(lemmas[0].node).text,pack):"no-lemma";inc(t.states,s);inc(ll,s);n.existingStrong++;if(!isMatch(s))example(t,"strong_"+s,at);return {node:f.node,state:s}});
   if(c.rule==="H-COMPOUND-RESERVED")n.originalGroupsWithCompoundReserve++;
   // Nearby Spanish is contextual only. No automatic certification of a word-to-word alignment.
   const lo=Math.max(0,c.start-1);if(p.nodes.slice(lo,c.end+1).some(x=>x.role==="spanish-candidate")||p.nodes.slice(Math.max(0,c.start-5),c.start).some(x=>x.role==="spanish-candidate"&&txt(x)))n.spanishContextGroups++;
   const candidate=propose(c,g,nodes,reserved,X,pack);if(candidate){n.resolutionProposals++;n.resolvedStrong++;n.resolvedMorph++;n.resolvedLinguistic+=candidate.fields.length;inc(t.proposedStates,candidate.state);overlays.push(candidate)}
   results.push({markerNode:g.markerNode,states});
  }
  if(seenMarkers.size!==markers.length||markers.some(x=>!seenMarkers.has(x.ordinal)))throw Error("Pérdida de marcadores "+file+":"+p.ordinal);
  for(const i of reserved){const x=nodes.get(i);if(!x||assigned.has(i))throw Error("Reserva inválida "+file+":"+p.ordinal);n.linguisticReserved++;inc(t.reserveKinds,orig(x)?"original":x.sup?.length?"superscript":/^\d+$/.test(txt(x))?"integer":/^[A-Z][A-Z0-9-]*$/.test(txt(x))?"uppercase":/^\d+\.\d+$/.test(txt(x))?"decimal":"other")}
  for(const x of p.nodes)if(orig(x)&&!assigned.has(x.ordinal)){n.originalReserved++;example(t,"originalReserved",{...loc,node:x.ordinal})}
  return {paragraph:p.ordinal,strongChecks:results,proposals:overlays};
 }
 function coordinateAudit(parsed,rows,ref,M,t,file){
  const n=t.counts,blocks=M.blocks(parsed),byStart=new Map(rows.map(r=>[r.start,r])),proposals=[],unresolved=[];
  for(const b of blocks){n.coordinateBlocksReviewed++;const r=byStart.get(b.start),coords=r?.coords||[],loc={file,start:b.start,end:b.end,groups:b.groups};if(r&&r.end!==b.end)throw Error("Límites de catálogo incompatibles "+file+":"+b.start);
   if(coords.length){const k=M.norm(b.text),matches=coords.flatMap(c=>ref.byCoordinate.get(c)||[]);const state=!matches.length?"no-reference":matches.some(x=>x.key===k)?"exact":"text-differs";n[state==="exact"?"coordinateExact":state==="no-reference"?"coordinateNoReference":"coordinateTextDiffers"]++;inc(t.coordinateStates,state);if(state!=="exact")example(t,"coordinate_"+state,{...loc,coordinates:coords});continue}
   n.coordinateNoAssignment++;
   // Only new exact text+explicit printed label with a unique reference; no inferred sequential numbering.
   const x=M.match(b,ref);
   if(x.state==="normalized-text-and-label"&&x.coords.length===1){n.coordinateProposedBlocks++;n.coordinateProposedMarkers+=b.groups;proposals.push({...loc,coordinates:x.coords,method:x.state})}
   else{unresolved.push({...loc,state:x.state});example(t,"coordinateUnresolved",{...loc,state:x.state})}
  }
  return {proposals,unresolved};
 }
 return {VERSION,SCHEMA,REPORT,N,tally,merge,verifyRow,coordinateAudit};
})();if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA0964=api})(globalThis);
