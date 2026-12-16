"use strict";
(function(root){const factory=(function buildR02(base){
 const VERSION="COR-01.3-R02-candidate-2",tx=n=>String(n?.text??"").trim(),lat=n=>n?.role==="linguistic-field-unresolved"&&["en-US","x-tl"].includes(n.lang),script=(n,l)=>n?.role==="original-script-candidate"&&(l==="grc"?["grc","el"].includes(n.lang)&&/\p{Script=Greek}/u.test(tx(n)):n.lang===l&&/\p{Script=Hebrew}/u.test(tx(n))),plain=n=>lat(n)&&!n.sub?.length&&!n.sup?.length;
 const integer=n=>plain(n)&&/^[1-9]\d{0,3}$/.test(tx(n)),index=n=>integer(n)&&+tx(n)<=9,decimal=n=>plain(n)&&/^\d{1,2}\.\d{1,3}$/.test(tx(n)),hm=n=>plain(n)&&/^(?:[ACDIPGT]|PO|CR|N[CP][A-Z-]{2,7}|V[A-Za-z][A-Z0-9-]{2,10}|[RJUA][A-Z0-9-]{1,8})$/.test(tx(n)),gm=n=>plain(n)&&/^[A-Z][A-Z0-9-]{0,12}$/.test(tx(n)),tr=n=>lat(n)&&!integer(n)&&!decimal(n)&&(/\p{Script=Latin}|[ʾʿ]/u.test(tx(n))||n.sup?.length);
 const match=s=>s==="exact"||s==="normalized",particle=n=>/^(P|C)$/.test(tx(n));
 function parse(nodes,N,lang){
  const isScript=n=>script(n,lang),isMorph=lang==="grc"?gm:hm;let i=0;
  function translit(stop){const groups=[];while(i<nodes.length&&!stop(nodes[i])){const n=nodes[i];if(!tr(n))return null;if(!groups.length||/^\s/u.test(n.text)&&!n.sup?.length)groups.push([]);groups.at(-1).push(n);i++}return groups.length===N?groups:null}
  function scripts(){const forms=[];while(i<nodes.length){if(isScript(nodes[i]))forms.push(nodes[i++]);else if(index(nodes[i])&&(isScript(nodes[i+1])||forms.length))i++;else break}return forms}
  const st=translit(n=>isScript(n)||integer(n));if(!st)return null;
  const lem=scripts();if(lem.length!==N)return null;
  const lt=translit(n=>isScript(n)||integer(n));if(!lt)return null;
  const lex=scripts();if(lex.length<N)return null;
  // Additional lexical layer can contain several roots per marker; keep it in reserve if ambiguous.
  const xtStart=i;while(i<nodes.length&&!isMorph(nodes[i])){if(!tr(nodes[i]))return null;i++}
  const xtRaw=nodes.slice(xtStart,i),xt=[];for(const n of xtRaw){if(!xt.length||/^\s/u.test(n.text)&&!n.sup?.length)xt.push([]);xt.at(-1).push(n)}
  if(!xtRaw.length)return null;
  const m=[];while(i<nodes.length&&isMorph(nodes[i]))m.push(nodes[i++]);
  const codes=[];while(i<nodes.length&&integer(nodes[i]))codes.push(nodes[i++]);
  const louw=[];while(i<nodes.length&&decimal(nodes[i]))louw.push(nodes[i++]);
  if(i!==nodes.length||codes.length>N||louw.length&&louw.length!==N)return null;
  let morph=[];
  if(lang!=="grc"){if(m.length!==N)return null;morph=m.map(n=>[n])}
  else if(N===1&&m.length>=1&&m.length<=3)morph=[m];
  else {for(let j=0;j<m.length;j++){const n=m[j],prev=morph.at(-1);if(/^(XP|XL)$/.test(tx(n))){if(!prev||prev.length>1)return null;prev.push(n)}else if(prev?.length===1&&/^B[N E]$/.test(tx(prev[0]))&&tx(n)==="T"+tx(prev[0]).slice(1)){prev.push(n)}else morph.push([n])}if(morph.length!==N)return null}
  if(codes.some(n=>+tx(n)>(lang==="grc"?5624:8674)))return null;
  return {st,lem,lt,lex,xt,morph,codes,louw,lexResolved:lex.length===N&&xt.length===N};
 }
 // Enumerate monotone code alignments. Only unique dictionary-corroborated alignment; gaps only P/C.
 function align(d,lang,compare){
  const pref=lang==="grc"?"G":"H",N=d.lem.length,solutions=[];
  function walk(j,k,slots){
   if(solutions.length>1)return;
   if(j===N){if(k===d.codes.length)solutions.push(slots);return}
   if(k<d.codes.length){const code=pref+Number(tx(d.codes[k]));const state=compare(code,tx(d.lem[j]));if(match(state))walk(j+1,k+1,[...slots,{j,k,code,state}])}
   if(lang!=="grc"&&particle(d.morph[j][0]))walk(j+1,k,slots);
  }
  if(N>12)return null;walk(0,0,[]);return solutions.length===1?solutions[0]:null;
 }
 function propose(p,v,compare){
  const first=base.propose(p,v,compare),fields=[...first.fields],absences=[...first.absences],unresolved0=new Set(first.unresolved.map(x=>x.markerNode)),byNode=new Map(p.nodes.map(n=>[n.ordinal,n])),used=new Set([...v.items.flatMap(g=>g.fields.map(f=>f.node)),...fields.map(f=>f.node)]),reserved=new Set(v.reserves.map(n=>n.ordinal)),groups=[...v.items].sort((a,b)=>a.markerNode-b.markerNode),resolved=new Set(),reviews=[],residualNotes=[];
  function add(g,n,kind,rule,extra={}){return {markerNode:g.markerNode,node:n.ordinal,kind,lang:n.lang,rule,...extra}}
  function commit(fs){const seen=new Set();if(!fs.length)return false;for(const f of fs){if(!reserved.has(f.node)||used.has(f.node)||seen.has(f.node)||!byNode.has(f.node))return false;seen.add(f.node)}for(const f of fs){fields.push(f);used.add(f.node)}return true}
  function layer(gs,nodes,rule){
   const lang=gs[0].language,d=parse(nodes,gs.length,lang);if(!d)return false;const slots=align(d,lang,compare);if(!slots)return false;
   const fs=[];for(let j=0;j<gs.length;j++){const g=gs[j],list=[["surfaceTranslit",d.st[j]],["lemma",[d.lem[j]]],["lemmaTranslit",d.lt[j]],["morph",[d.morph[j][0]]],["morphAdditional",d.morph[j].slice(1)],["louw",d.louw[j]?[d.louw[j]]:[]]];
    if(d.lexResolved)list.push(["lexicalAdditional",[d.lex[j]]],["lexicalTranslit",d.xt[j]]);
    for(const [kind,ns] of list){if(g.fields.some(f=>f.kind===kind)&&ns.length)return false;for(const n of ns)fs.push(add(g,n,kind,rule))}
   }
   for(const s of slots)fs.push(add(gs[s.j],d.codes[s.k],"strong",rule,{code:s.code,lexicalState:s.state}));
   if(!commit(fs))return false;
   for(let j=0;j<gs.length;j++){resolved.add(gs[j].markerNode);if(!slots.some(s=>s.j===j))absences.push({markerNode:gs[j].markerNode,kind:"strong",reason:"source-layer-no-independent-code",rule});if(!d.lexResolved)residualNotes.push({markerNode:gs[j].markerNode,kind:"lexicalAdditional",reason:"multiple-source-roots-kept-in-reserve"})}
   return true;
  }
  for(let j=0;j<groups.length;j++){
   const g=groups[j];if(!unresolved0.has(g.markerNode)||resolved.has(g.markerNode))continue;
   if(["he","arc"].includes(g.language)&&g.cluster.rule==="H-SURFACE-ONLY"){
    const gs=[g];let k=j+1;while(k<groups.length&&gs.length<12){const next=groups[k],last=gs.at(-1);if(next.language!==g.language||next.markerNode!==last.markerNode+2||!unresolved0.has(next.markerNode)||next.fields.length!==1)break;
     if(next.cluster.rule==="H-SURFACE-ONLY"){gs.push(next);k++;continue}
     if(next.cluster.rule==="H-COMPOUND-RESERVED"){gs.push(next);const tail=p.nodes.slice(next.markerNode+2,next.cluster.end+1).filter(n=>tx(n));layer(gs,tail,"COR-R02-H-MULTI");break}break;
    }
   }
   if(g.language==="grc"&&g.cluster.rule==="G-SURFACE-BEFORE-MARKER"){
    const gs=groups.filter(x=>x.cluster.start===g.cluster.start&&x.cluster.end===g.cluster.end&&x.language==="grc");
    if(gs[0]===g&&gs.every(x=>unresolved0.has(x.markerNode)&&x.fields.length===1)){const tail=p.nodes.slice(gs.at(-1).markerNode+1,g.cluster.end+1).filter(n=>tx(n));layer(gs,tail,"COR-R02-G-MORPH")}
   }
   if(["he","arc"].includes(g.language)&&g.cluster.rule==="H-OPTIONAL-SINGLE"&&!g.fields.some(f=>f.kind==="strong"||f.kind==="morph")&&g.fields.filter(f=>f.kind==="lemma").length===1){
    const ns=g.cluster.reserved.filter(n=>tx(n)),end=p.nodes.slice(g.cluster.start,g.cluster.end+1).filter(n=>tx(n)).at(-1);
    if(ns.length===2&&hm(ns[0])&&integer(ns[1])&&+tx(ns[1])<=8674&&ns[1].ordinal===end?.ordinal){const code="H"+Number(tx(ns[1])),state=compare(code,g.fields.find(f=>f.kind==="lemma").text);
     if(match(state)&&commit([add(g,ns[0],"morph","COR-R02-H-RESIDUAL"),add(g,ns[1],"strong","COR-R02-H-RESIDUAL",{code,lexicalState:state})]))resolved.add(g.markerNode);
    }
   }
  }
  // Review both old and proposed Strong. Alternate lexical matches are evidence, not replacements.
  const proposedByMarker=new Map();for(const f of fields){const l=proposedByMarker.get(f.markerNode)||[];l.push(f);proposedByMarker.set(f.markerNode,l)}
  for(const g of groups){const added=proposedByMarker.get(g.markerNode)||[],all=[...g.fields,...added.map(f=>({...f,text:byNode.get(f.node)?.text}))];const codes=all.filter(f=>f.kind==="strong");
   for(const c of codes){const prior=c.lexicalState||g.checks.find(s=>s.node===c.node)?.state||"no-lemma";if(match(prior))continue;
    const alt=all.filter(f=>["lexicalAdditional","lexicalReference","root"].includes(f.kind)&&match(compare(c.code,f.text))).map(f=>f.node);
    const morph=all.find(f=>f.kind==="morph")?.text?.trim()||"";
    reviews.push({markerNode:g.markerNode,node:c.node,code:c.code,origin:c.rule?"proposal":"baseline",state:prior,category:alt.length?"alternate-lexical-match":/^(P|C)$/.test(morph)?"particle-with-source-code":prior==="multiple"?"multiple-entries":prior==="missing"?"dictionary-missing":"unresolved-lemma",alternateNodes:alt});
   }
  }
  return {version:VERSION,fields,absences,unresolved:first.unresolved.filter(x=>!resolved.has(x.markerNode)),reviews,residualNotes,baselineFields:first.fields.length,baselineAbsences:first.absences.length,baselineUnresolved:first.unresolved.length};
 }
 return {VERSION,parse,align,propose};
});const api=factory(typeof module==="object"&&module.exports?require("./motor-cor013-core.js"):root.SNBDA_COR013);if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA_COR013R02=api})(globalThis);
