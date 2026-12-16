"use strict";
(function(root){const factory=(function factory(base){
 const VERSION="COR-01.3-R03-candidate-3",text=n=>String(n?.text??"").trim(),lat=n=>n?.role==="linguistic-field-unresolved"&&["en-US","x-tl"].includes(n.lang),plain=n=>lat(n)&&!n.sub?.length&&!n.sup?.length,integer=n=>plain(n)&&/^[1-9]\d{0,3}$/.test(text(n)),small=n=>integer(n)&&+text(n)<=9,decimal=n=>plain(n)&&/^\d{1,2}\.\d{1,3}$/.test(text(n)),script=(n,l)=>n?.role==="original-script-candidate"&&(l==="grc"?["grc","el"].includes(n.lang)&&/\p{Script=Greek}/u.test(text(n)):n.lang===l&&/\p{Script=Hebrew}/u.test(text(n))),tr=n=>lat(n)&&!integer(n)&&!decimal(n)&&(/\p{Script=Latin}|[ʾʿ]/u.test(text(n))||n.sup?.length),hm=n=>plain(n)&&/^(?:[ACDIPGT]|PO|CR|N[CP][A-Z-]{2,7}|V[A-Za-z][A-Z0-9-]{2,10}|[RJUA][A-Z0-9-]{1,8})$/.test(text(n)),gm=n=>plain(n)&&/^[A-Z][A-Z0-9-]{0,12}$/.test(text(n)),matched=s=>s==="exact"||s==="normalized";
 function parse(nodes,N,lang,compare){
  let i=0;const isScript=n=>script(n,lang),isMorph=lang==="grc"?gm:hm;
  function trans(stop){const groups=[];while(i<nodes.length&&!stop(nodes[i])){const n=nodes[i++];if(!tr(n))return null;if(!groups.length||/^\s/u.test(n.text)&&!n.sup?.length)groups.push([]);groups.at(-1).push(n)}return groups}
  function forms(){const f=[];while(i<nodes.length){if(isScript(nodes[i]))f.push(nodes[i++]);else if(small(nodes[i])&&isScript(nodes[i+1]))i++;else break}return f}
  const stop=n=>isScript(n)||integer(n),st=trans(stop);if(!st||st.length!==N)return null;
  const lemma=forms();if(lemma.length!==N)return null;
  const lt=trans(stop);if(!lt||lt.length!==N)return null;
  const lex=forms();if(lex.length<N)return null;
  const xt=trans(isMorph);if(!xt?.length)return null;
  const morph=[];while(i<nodes.length&&isMorph(nodes[i]))morph.push(nodes[i++]);
  const codes=[];while(i<nodes.length&&integer(nodes[i]))codes.push(nodes[i++]);
  const louw=[];while(i<nodes.length&&decimal(nodes[i]))louw.push(nodes[i++]);
  if(i!==nodes.length||!morph.length||codes.length>N||louw.length&&louw.length!==N||codes.some(n=>+text(n)>(lang==="grc"?5624:8674)))return null;
  const morphUnique=morph.length===N;
  if(lang!=="grc"&&!morphUnique)return null;
  // Even if morphology is ambiguous, Greek lexical layers can be aligned independently.
  const solutions=[],pref=lang==="grc"?"G":"H";
  function walk(j,k,out){if(solutions.length>1)return;if(j===N){if(k===codes.length)solutions.push(out);return}
   if(k<codes.length){const code=pref+Number(text(codes[k])),state=compare(code,text(lemma[j]));if(matched(state))walk(j+1,k+1,[...out,{j,k,code,state}])}
   if(lang!=="grc"&&morphUnique&&/^(P|C|I)$/.test(text(morph[j])))walk(j+1,k,out);
  }
  if(N>12)return null;walk(0,0,[]);if(solutions.length!==1)return null;
  return {st,lemma,lt,lex,xt,morph,morphUnique,codes,louw,slots:solutions[0],lexUnique:lex.length===N&&xt.length===N||N===1};
 }
 const required=["surface","surfaceTranslit","lemma","lemmaTranslit","morph","strong"];
 function propose(p,v,compare){
  const previous=base.propose(p,v,compare),fields=[...previous.fields],absences=[...previous.absences],reviews=[...previous.reviews],residualNotes=[...previous.residualNotes],pending=new Set(previous.unresolved.map(x=>x.markerNode)),used=new Set([...v.items.flatMap(g=>g.fields.map(f=>f.node)),...fields.map(f=>f.node)]),res=new Set(v.reserves.map(n=>n.ordinal)),groups=[...v.items].sort((x,y)=>x.markerNode-y.markerNode),done=new Set(),newNodes=new Set(),mapped=new Map();
  for(const f of fields){const l=mapped.get(f.markerNode)||[];l.push(f);mapped.set(f.markerNode,l)}
  function add(g,n,kind,rule,extra={}){return {markerNode:g.markerNode,node:n.ordinal,kind,lang:n.lang,rule,...extra}}
  function commit(fs){const seen=new Set();if(!fs.length)return false;for(const f of fs){if(used.has(f.node)||!res.has(f.node)||seen.has(f.node))return false;seen.add(f.node)}
   for(const f of fs){fields.push(f);used.add(f.node);newNodes.add(f.node);const l=mapped.get(f.markerNode)||[];l.push(f);mapped.set(f.markerNode,l)}return true}
  function layer(gs,nodes,rule){
   const d=parse(nodes,gs.length,gs[0].language,compare);if(!d)return false;const fs=[];
   for(let j=0;j<gs.length;j++){const g=gs[j],list=[["surfaceTranslit",d.st[j]],["lemma",[d.lemma[j]]],["lemmaTranslit",d.lt[j]],["morph",d.morphUnique?[d.morph[j]]:[]],["louw",d.louw[j]?[d.louw[j]]:[]]];
    if(d.lexUnique)list.push(["lexicalAdditional",gs.length===1?d.lex:[d.lex[j]]],["lexicalTranslit",gs.length===1?d.xt.flat():d.xt[j]]);
    for(const [kind,ns] of list){if(ns.length&&[...g.fields,...(mapped.get(g.markerNode)||[])].some(x=>x.kind===kind))return false;for(const n of ns)fs.push(add(g,n,kind,rule))}
   }
   for(const s of d.slots)fs.push(add(gs[s.j],d.codes[s.k],"strong",rule,{code:s.code,lexicalState:s.state}));
   if(!commit(fs))return false;
   for(let j=0;j<gs.length;j++){const g=gs[j];done.add(g.markerNode);if(!d.slots.some(s=>s.j===j))absences.push({markerNode:g.markerNode,kind:"strong",reason:"source-layer-no-independent-code",rule});if(!d.morphUnique)residualNotes.push({markerNode:g.markerNode,kind:"morph",reason:"multiple-morphology-slots-kept-in-reserve"});if(!d.lexUnique)residualNotes.push({markerNode:g.markerNode,kind:"lexicalAdditional",reason:"multiple-source-roots-kept-in-reserve"})}
   return true;
  }
  for(let j=0;j<groups.length;j++){const g=groups[j];if(!pending.has(g.markerNode)||done.has(g.markerNode))continue;
   if(["he","arc"].includes(g.language)&&g.fields.length===1){
    if(g.cluster.rule==="H-SURFACE-ONLY"){
     const gs=[g];for(let k=j+1;k<groups.length&&gs.length<12;k++){const x=groups[k];if(x.language!==g.language||x.markerNode!==gs.at(-1).markerNode+2||!pending.has(x.markerNode)||x.fields.length!==1)break;
      if(x.cluster.rule==="H-SURFACE-ONLY"){gs.push(x);continue}if(x.cluster.rule==="H-COMPOUND-RESERVED"){gs.push(x);layer(gs,p.nodes.slice(x.markerNode+2,x.cluster.end+1).filter(n=>text(n)),"COR-R03-H-INDEXED");}break}
    }else if(g.cluster.rule==="H-COMPOUND-RESERVED"&&!(groups[j-1]?.cluster.rule==="H-SURFACE-ONLY"&&groups[j-1]?.markerNode===g.markerNode-2))layer([g],p.nodes.slice(g.markerNode+2,g.cluster.end+1).filter(n=>text(n)),"COR-R03-H-SINGLE-ROOTS");
   }
   if(g.language==="grc"&&g.cluster.rule==="G-SURFACE-BEFORE-MARKER"){const gs=groups.filter(x=>x.language==="grc"&&x.cluster.start===g.cluster.start&&x.cluster.end===g.cluster.end);
    if(gs[0]===g&&gs.every(x=>pending.has(x.markerNode)&&x.fields.length===1))layer(gs,p.nodes.slice(gs.at(-1).markerNode+1,g.cluster.end+1).filter(n=>text(n)),"COR-R03-G-LEXICAL");
   }
  }
  // Assess completeness from actual field coverage, not merely whether a rule ran.
  const absenceMap=new Map(absences.map(x=>[x.markerNode,x])),assessment=[],unresolved=[],markerCounts={},missingCounts={},nodeCounts={};
  const inc=(o,k)=>o[k]=(o[k]||0)+1;
  const reviewSet=new Set(reviews.map(x=>x.markerNode));
  for(const g of groups){const added=mapped.get(g.markerNode)||[],all=[...g.fields,...added],have=new Set(all.map(x=>x.kind)),missing=required.filter(k=>!have.has(k)&&!(k==="morph"&&have.has("morphAdditional")));
   if(missing.length===1&&missing[0]==="strong"&&!absenceMap.has(g.markerNode)&&["he","arc"].includes(g.language)&&g.cluster.rule==="H-OPTIONAL-SINGLE"&&!g.cluster.reserved.length&&g.fields.some(x=>x.kind==="morph"&&/^(P|C|I)$/.test(x.text.trim()))){const ab={markerNode:g.markerNode,kind:"strong",reason:"source-local-group-has-no-code",rule:"COR-R03-ABSENCE"};absences.push(ab);absenceMap.set(g.markerNode,ab)}
   const hasAbsence=absenceMap.has(g.markerNode),needed=missing.filter(k=>!(k==="strong"&&hasAbsence)),state=needed.length?"pending-fields":reviewSet.has(g.markerNode)?"lexical-review":hasAbsence&&missing.includes("strong")?"source-no-code":"fields-present";
   inc(markerCounts,state);for(const k of needed)inc(missingCounts,g.language+":"+k);
   if(needed.length)unresolved.push({markerNode:g.markerNode,rule:g.cluster.rule,missing:needed});
   if(needed.length||hasAbsence||reviewSet.has(g.markerNode)||added.length)assessment.push({markerNode:g.markerNode,language:g.language,state,missing:needed,sourceNoCode:hasAbsence,lexicalReview:reviewSet.has(g.markerNode)});
  }
  for(const n of v.reserves){let k=used.has(n.ordinal)?"proposed-association":integer(n)?"numeric-unresolved":decimal(n)?"decimal-unresolved":script(n,n.lang==="el"?"grc":n.lang)?"script-unresolved":!text(n)?"blank-reserve":"other-unresolved";inc(nodeCounts,k)}
  return {version:VERSION,fields,absences,unresolved,reviews,residualNotes,assessment,markerCounts,missingCounts,nodeCounts,baselineFields:previous.baselineFields,baselineAbsences:previous.baselineAbsences,baselineUnresolved:previous.baselineUnresolved,r02Fields:previous.fields.length,r02Absences:previous.absences.length,r02Unresolved:previous.unresolved.length,r03Fields:newNodes.size};
 }
 return {VERSION,parse,propose};
});const api=factory(typeof module==="object"&&module.exports?require("./motor-cor013-r02-core.js"):root.SNBDA_COR013R02);if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA_COR013R03=api})(globalThis);
