"use strict";
(function(root){const api=(function makeEngine(){
 const VERSION="COR-01.3-candidate-1",tx=n=>String(n?.text??"").trim(),lat=n=>n?.role==="linguistic-field-unresolved"&&["en-US","x-tl"].includes(n.lang),he=n=>n?.role==="original-script-candidate"&&["he","arc"].includes(n.lang)&&/\p{Script=Hebrew}/u.test(tx(n)),gr=n=>n?.role==="original-script-candidate"&&["grc","el"].includes(n.lang)&&/\p{Script=Greek}/u.test(tx(n)),num=n=>lat(n)&&!n.sub?.length&&!n.sup?.length&&/^[1-9]\d{0,3}$/.test(tx(n)),ln=n=>lat(n)&&!n.sub?.length&&!n.sup?.length&&/^\d{1,2}\.\d{1,3}$/.test(tx(n));
 const hm=n=>lat(n)&&!n.sub?.length&&!n.sup?.length&&/^(?:[ACDIPGT]|PO|CR|N[CP][A-Z-]{2,6}|V[a-z][A-Za-z0-9-]{2,9}|[RJUA][A-Z0-9-]{1,7})$/.test(tx(n));
 const gm=n=>lat(n)&&!n.sub?.length&&!n.sup?.length&&/^[A-Z][A-Z0-9-]{0,12}$/.test(tx(n)),part=n=>/^(?:P|C)$/.test(tx(n)),trans=n=>lat(n)&&tx(n)&&!num(n)&&!ln(n)&&(/\p{Script=Latin}|[ʾʿ]/u.test(tx(n))||n.sup?.length);
 const compatible=s=>s==="exact"||s==="normalized",leading=n=>/^\s/u.test(n.text);
 // Only a unique, fully consumed layer shape is admitted. Numeric indices remain in reserve.
 function parseLayers(nodes,N,isScript,language){
  let i=0;const readTrans=(stop,checkMorph=false)=>{const groups=[];while(i<nodes.length&&!stop(nodes[i])){const n=nodes[i];if(!trans(n)||checkMorph&&(language==="grc"?gm(n):hm(n)))break;if(!groups.length||leading(n))groups.push([]);groups.at(-1).push(n);i++}return groups.length===N?groups:null};
  const readScript=()=>{const g=[];while(i<nodes.length){if(isScript(nodes[i])){g.push(nodes[i++]);continue}if(num(nodes[i])&&((isScript(nodes[i+1])&&+tx(nodes[i])<=9)||(g.length===N&&+tx(nodes[i])<=9))){i++;continue}break}return g.length===N?g:null};
  const st=readTrans(n=>isScript(n)||num(n));if(!st)return null;
  const lemma=readScript();if(!lemma)return null;
  const lt=readTrans(n=>isScript(n)||num(n));if(!lt)return null;
  const lex=readScript();if(!lex)return null;
  const xt=readTrans(n=>language==="grc"?gm(n):hm(n),true);if(!xt)return null;
  const morph=[];while(i<nodes.length&&(language==="grc"?gm(nodes[i]):hm(nodes[i])))morph.push(nodes[i++]);
  const codes=[];while(i<nodes.length&&num(nodes[i]))codes.push(nodes[i++]);
  const louw=[];while(i<nodes.length&&ln(nodes[i]))louw.push(nodes[i++]);
  if(i!==nodes.length||codes.length>N||louw.length&&louw.length!==N)return null;
  // Greek XP is a secondary morphological code; other non-unique extra layers remain unresolved.
  const morphGroups=[];for(const n of morph){if(language==="grc"&&tx(n)==="XP"){if(!morphGroups.length||morphGroups.at(-1).length>1)return null;morphGroups.at(-1).push(n)}else morphGroups.push([n])}
  if(morphGroups.length!==N)return null;
  return {st,lemma,lt,lex,xt,morphGroups,codes,louw};
 }
 function propose(p,v,compare){
  const byNode=new Map(p.nodes.map(n=>[n.ordinal,n])),claimed=new Set(v.items.flatMap(g=>g.fields.map(f=>f.node))),res=new Set(v.reserves.map(n=>n.ordinal)),out=[],absences=[],unresolved=[],handled=new Set();
  const groups=[...v.items].sort((a,b)=>a.markerNode-b.markerNode);
  const add=(g,n,kind,rule,code)=>({markerNode:g.markerNode,node:n.ordinal,kind,lang:n.lang,rule,...(code?{code,lexicalState:compare(code,kind==="strong"?(g.fields.find(f=>f.kind==="lemma")?.text||""):"")}:{})});
  function commit(fs){if(!fs.length)return false;const seen=new Set();for(const f of fs){if(!res.has(f.node)||claimed.has(f.node)||seen.has(f.node)||!byNode.has(f.node))return false;seen.add(f.node)}for(const f of fs){claimed.add(f.node);out.push(f)}return true}
  function layers(gs,nodes,language,rule){
   const d=parseLayers(nodes,gs.length,language==="grc"?gr:he,language);if(!d)return false;
   const pref=language==="grc"?"G":"H",max=language==="grc"?5624:8674;
   if(d.codes.some(n=>+tx(n)>max))return false;
   // When codes are fewer than markers, only explicit P/C slots may lack a code.
   const target=d.codes.length===gs.length?gs.map((_,j)=>j):gs.map((_,j)=>j).filter(j=>!part(d.morphGroups[j][0]));
   if(target.length!==d.codes.length)return false;
   const fields=[];for(let j=0;j<gs.length;j++){
    const g=gs[j];for(const [kind,ns] of [["surfaceTranslit",d.st[j]],["lemma",[d.lemma[j]]],["lemmaTranslit",d.lt[j]],["lexicalAdditional",[d.lex[j]]],["lexicalTranslit",d.xt[j]],["morph",[d.morphGroups[j][0]]],["morphAdditional",d.morphGroups[j].slice(1)],["louw",d.louw[j]?[d.louw[j]]:[]]]){
      if(g.fields.some(f=>f.kind===kind))return false;
      for(const n of ns)fields.push(add(g,n,kind,rule));
    }
   }
   for(let k=0;k<target.length;k++){const j=target[k],code=pref+Number(tx(d.codes[k])),state=compare(code,tx(d.lemma[j]));
    // Sparse positional alignment is only accepted with unique lexical corroboration.
    if(d.codes.length!==gs.length&&!compatible(state))return false;
    fields.push({...add(gs[j],d.codes[k],"strong",rule,code),lexicalState:state});
   }
   if(!commit(fields))return false;
   for(let j=0;j<gs.length;j++){handled.add(gs[j].markerNode);if(!target.includes(j))absences.push({markerNode:gs[j].markerNode,kind:"strong",reason:"source-layer-no-independent-code",rule})}
   return true;
  }
  for(let j=0;j<groups.length;j++){
   const g=groups[j],next=groups[j+1];
   if(g.cluster.rule==="H-SURFACE-ONLY"&&next?.cluster.rule==="H-COMPOUND-RESERVED"&&next.markerNode===g.markerNode+2&&next.language===g.language&&g.fields.length===1&&next.fields.length===1){
    const tail=p.nodes.slice(next.markerNode+2,next.cluster.end+1).filter(n=>tx(n));
    if(layers([g,next],tail,g.language,"COR-H-LAYER-2")){j++;continue}
   }
   if(g.language==="grc"&&g.cluster.rule==="G-SURFACE-BEFORE-MARKER"&&!handled.has(g.markerNode)){
    const gs=groups.filter(x=>x.cluster.start===g.cluster.start&&x.cluster.end===g.cluster.end&&x.language==="grc");
    if(gs[0]===g&&gs.every(x=>x.fields.length===1)){
     const tail=p.nodes.slice(gs.at(-1).markerNode+1,g.cluster.end+1).filter(n=>tx(n));
     layers(gs,tail,"grc","COR-G-LAYER");
    }
   }
   if(["he","arc"].includes(g.language)&&g.cluster.rule==="H-OPTIONAL-SINGLE"&&!g.fields.some(f=>f.kind==="morph"||f.kind==="strong")&&g.fields.filter(f=>f.kind==="lemma").length===1){
    const ns=g.cluster.reserved.filter(n=>tx(n));if(ns.length===2&&hm(ns[0])&&num(ns[1])&&+tx(ns[1])<=8674&&ns[1].ordinal===g.cluster.end&&ns[0].ordinal<ns[1].ordinal){
     if(commit([add(g,ns[0],"morph","COR-H-RESIDUAL"),add(g,ns[1],"strong","COR-H-RESIDUAL","H"+Number(tx(ns[1])))]))handled.add(g.markerNode);
    }
   }
   if(["he","arc"].includes(g.language)&&!g.fields.some(f=>f.kind==="strong")&&!g.cluster.reserved.length&&g.fields.some(f=>f.kind==="morph"&&/^(?:P|C)$/.test(f.text.trim()))&&!handled.has(g.markerNode))absences.push({markerNode:g.markerNode,kind:"strong",reason:"no-code-in-local-source-group",rule:"COR-H-NO-CODE"});
  }
  for(const g of groups){if(!g.complete&&!handled.has(g.markerNode)&&!absences.some(a=>a.markerNode===g.markerNode))unresolved.push({markerNode:g.markerNode,rule:g.cluster.rule});}
  return {version:VERSION,fields:out,absences,unresolved};
 }
 return {VERSION,parseLayers,propose};
})();if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA_COR013=api})(globalThis);
