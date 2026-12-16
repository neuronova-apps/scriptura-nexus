"use strict";
(function(root){const api=(function factory(){
 const VERSION="COR-04.1-conciliacion-1",kinds=["surface","surfaceTranslit","lemma","lemmaTranslit","morph","strong"],tx=n=>String(n?.text??"").trim(),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),valid=s=>s==="exact"||s==="normalized",plain=n=>!n.sub?.length&&!n.sup?.length,lat=n=>n?.role==="linguistic-field-unresolved"&&["en-US","x-tl"].includes(n.lang),num=n=>lat(n)&&plain(n)&&/^[1-9]\d{0,3}$/.test(tx(n)),hm=n=>lat(n)&&plain(n)&&/^(?:[ACDIPGT]|PO|CR|N[CP][A-Z-]{2,7}|V[A-Za-z][A-Za-z0-9-]{2,10}|[RJUA][A-Z0-9-]{1,8})$/.test(tx(n)),gm=n=>lat(n)&&plain(n)&&/^[A-Z][A-Z0-9-]{0,12}$/.test(tx(n)),script=(n,l)=>n?.role==="original-script-candidate"&&(l==="grc"?["grc","el"].includes(n.lang)&&/\p{Script=Greek}/u.test(tx(n)):n.lang===l&&/\p{Script=Hebrew}/u.test(tx(n))),morph=(n,l)=>l==="grc"?gm(n):hm(n),trans=(n,l)=>lat(n)&&!num(n)&&!morph(n,l)&&(/[\p{Script=Latin}ʾʿ]/u.test(tx(n))||n.sup?.length),inc=(o,k,n=1)=>o[k]=(o[k]||0)+n;
 const shape=(n,l)=>[n.role,n.lang,n.tag||"",n.dir||"",n.style||"",Boolean(n.href),n.sub?.length||0,n.sup?.length||0,/^\s/u.test(n.text),!tx(n)?"empty":script(n,l)?"script":num(n)?(+tx(n)<=9?"small-number":"number"):morph(n,l)?"morph":trans(n,l)?"translit":/^\d{1,2}\.\d{1,3}$/.test(tx(n))?"decimal":"other"];
 function groups(v){
  const all=[...v.items].sort((a,b)=>a.markerNode-b.markerNode),out=[];
  for(let i=0;i<all.length;i++){
   const g=all[i],last=out.at(-1),prev=all[i-1];
   if(last&&prev&&g.language===prev.language&&(g.cluster.start<=last.end&&g.cluster.end>=last.start||prev.cluster.rule==="H-SURFACE-ONLY"&&g.markerNode===prev.markerNode+2&&["H-SURFACE-ONLY","H-COMPOUND-RESERVED"].includes(g.cluster.rule))){last.items.push(g);last.start=Math.min(last.start,g.cluster.start);last.end=Math.max(last.end,g.cluster.end)}
   else out.push({start:g.cluster.start,end:g.cluster.end,items:[g]})
  }
  return out
 }
 function describe(p,group,reserved,coords,file,H){
  const gs=group.items,l=gs[0].language,ns=p.nodes.slice(group.start,group.end+1),offset=group.start;
  if(!ns.length||ns.length>256||gs.length>12||gs.some(g=>g.language!==l))return null;
  const map=new Map(ns.map(n=>[n.ordinal,n])),positions=gs.map(g=>g.markerNode-offset),fields=gs.map(g=>g.fields.map(f=>[f.kind,f.node-offset]));
  if(gs.some(g=>g.markerNode<offset||g.markerNode>group.end||g.fields.some(f=>!map.has(f.node))))return null;
  const key=JSON.stringify([l,gs.map(g=>g.cluster.rule),positions,ns.map(n=>shape(n,l))]);
  const complete=gs.every(g=>H.missing(g).length===0);
  return {key,file,paragraph:p.ordinal,coords,offset,positions,language:l,fields,complete,groups:gs.map(g=>({marker:g.marker,markerNode:g.markerNode,missing:H.missing(g),unresolved:H.unresolved(g),absence:Boolean(g.correction?.absence),lemma:g.fields.filter(f=>f.kind==="lemma").map(f=>f.text),strong:g.fields.filter(f=>f.kind==="strong").map(f=>f.code)})),nodes:ns.map(n=>({node:n.ordinal,kind:shape(n,l).at(-1),reserved:reserved.has(n.ordinal),text:n.text,lang:n.lang,role:n.role})),rawNodes:ns}
 }
 function donor(index,d){
  if(!d.complete||!d.coords.length)return;
  const layout=JSON.stringify(d.fields),x=index.get(d.key);
  if(!x){index.set(d.key,{layout,conflict:false,count:1,witnesses:[{file:d.file,paragraph:d.paragraph,coordinates:d.coords}]});return}
  if(x.layout!==layout)x.conflict=true;
  x.count++;
  if(x.witnesses.length<3&&!x.witnesses.some(w=>w.coordinates.some(c=>d.coords.includes(c))))x.witnesses.push({file:d.file,paragraph:d.paragraph,coordinates:d.coords})
 }
 function classify(d,index,compare){
  const model=index.get(d.key),byNode=new Map(d.nodes.map(n=>[n.node,n])),rows=[];
  const layout=model&&!model.conflict&&model.witnesses.length>=3?JSON.parse(model.layout):null;
  // A structural match is a candidate only; every existing field must be
  // anchored at the same source slot. No prior association is rewritten.
  const anchored=layout&&d.fields.every((fs,j)=>fs.every(f=>layout[j].some(x=>same(f,x))));
  for(let j=0;j<d.groups.length;j++){const g=d.groups[j];for(const kind of g.missing){
   const possible=d.nodes.filter(n=>n.reserved&&(kind==="strong"?(n.kind==="number"||n.kind==="small-number"):kind==="lemma"?n.kind==="script":kind==="morph"?n.kind==="morph":kind==="surface"?n.kind==="script":n.kind==="translit")).map(n=>n.node);
   const slots=anchored?layout[j].filter(f=>f[0]===kind).map(f=>f[1]+d.offset):[];
   let candidate=slots.length&&slots.every(n=>possible.includes(n))?slots:[];
   let reason=candidate.length?"patron-documental-con-tres-testigos":!possible.length?"sin-nodo-compatible-en-grupo":model?.conflict?"patrones-documentales-en-conflicto":layout&&!anchored?"anclas-previas-no-coinciden":"asociacion-no-univoca";
   if(kind==="strong"&&candidate.length){const n=byNode.get(candidate[0]),code=(d.language==="grc"?"G":"H")+Number(tx(n));if(candidate.length!==1||!g.lemma.length||!valid(compare(code,g.lemma[0]))||+code.slice(1)>(d.language==="grc"?5624:8674)){candidate=[];reason="codigo-sin-corroboracion-lexica"}}
   rows.push({marker:g.marker,markerNode:g.markerNode,language:d.language,kind,stillUnresolved:g.unresolved.includes(kind),status:candidate.length?"candidate":possible.length?"ambiguous":"no-local-compatible-node",reason,candidate,possible,witnesses:candidate.length?model.witnesses:[]});
  }}
  // Never claim a shared node for more than one missing field.
  const claims=new Map();for(const r of rows)for(const n of r.candidate)incMap(claims,n);
  for(const r of rows)if(r.candidate.some(n=>claims.get(n)>1)){r.candidate=[];r.witnesses=[];r.status="ambiguous";r.reason="nodo-compartido-entre-campos"}
  return rows
 }
 function incMap(m,k){m.set(k,(m.get(k)||0)+1)}
 function fallback(g){return g.missing.map(kind=>({marker:g.marker,markerNode:g.markerNode,language:g.language,kind,stillUnresolved:g.unresolved.includes(kind),status:"unclassified-structure",reason:"estructura-fuera-de-regla",candidate:[],possible:[],witnesses:[]}))}
 return {VERSION,groups,describe,donor,classify,fallback,inc}
})();if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA_COR041=api})(globalThis);
