"use strict";
(function(root){const api=(function factory(B){
 const VERSION="COR-03-documental-1",same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),tx=n=>String(n?.text??"").trim(),lat=n=>n?.role==="linguistic-field-unresolved"&&["en-US","x-tl"].includes(n.lang),plain=n=>lat(n)&&!n.sub?.length&&!n.sup?.length,num=n=>plain(n)&&/^[1-9]\d{0,3}$/.test(tx(n)),small=n=>num(n)&&+tx(n)<=9,dec=n=>plain(n)&&/^\d{1,2}\.\d{1,3}$/.test(tx(n)),script=(n,l)=>n?.role==="original-script-candidate"&&(l==="grc"?["grc","el"].includes(n.lang):n.lang===l)&& (l==="grc"?/\p{Script=Greek}/u:/\p{Script=Hebrew}/u).test(tx(n)),hm=n=>plain(n)&&/^(?:[ACDIPGT]|PO|CR|N[CP][A-Z-]{2,7}|V[A-Za-z][A-Z0-9-]{2,10}|[RJUA][A-Z0-9-]{1,8})$/.test(tx(n)),gm=n=>plain(n)&&/^[A-Z][A-Z0-9-]{0,12}$/.test(tx(n)),norm=s=>String(s||"").normalize("NFD").replace(/\p{M}/gu,"").trim(),match=s=>s==="exact"||s==="normalized";
 const morph=(n,l)=>l==="grc"?gm(n):hm(n),tr=(n,l)=>lat(n)&&!num(n)&&!dec(n)&&!morph(n,l)&&(/[\p{Script=Latin}ʾʿ]/u.test(tx(n))||n.sup?.length),gap=(g,l,m)=>/^(P|C|I)$/.test(m)||m==="A"&&norm(l)==="ה"&&norm(g.fields.find(f=>f.kind==="surface")?.text)==="ה";
 const primary=["surface","surfaceTranslit","lemma","lemmaTranslit","morph","strong"],missing=g=>{const h=new Set(g.fields.map(f=>f.kind));return primary.filter(k=>!h.has(k)&&!(k==="strong"&&g.correction?.absence))};
 const unresolved=g=>{const cover=new Set((g.correction?.complements||[]).filter(f=>!f.referenceOnly).map(f=>f.kind));return missing(g).filter(k=>!cover.has(k))};
 function split(ns,N,lang,gs,kind){
  if(!ns.length||ns.some(n=>!tr(n,lang)))return null;
  if(N===1)return [ns];
  const z=[];for(const n of ns){if(!z.length||/^\s/u.test(n.text)&&!n.sup?.length)z.push([]);z.at(-1).push(n)}
  if(z.length===N)return z;
  // Existing assignments and original node boundaries can uniquely partition
  // a layer, without inventing a transliteration or splitting a source node.
  let steps=0,exhausted=false;const solutions=[];function walk(j,k,out){if(++steps>20000){exhausted=true;return}if(solutions.length>1||exhausted)return;if(j===N){if(k===ns.length)solutions.push(out);return}
   const known=gs[j].fields.filter(f=>f.kind===kind).map(f=>f.node);
   for(let e=k+1;e<=ns.length-(N-j-1);e++){if(e<ns.length&& !/^\s/u.test(ns[e].text)&&!gs[j+1]?.fields.some(f=>f.kind===kind&&f.node===ns[e].ordinal))continue;const part=ns.slice(k,e);if(known.length&&!same(known,part.map(n=>n.ordinal)))continue;walk(j+1,e,[...out,part])}
  }
  if(ns.length<=40&&N<=12&&gs.some(g=>g.fields.some(f=>f.kind===kind)))walk(0,0,[]);
  return !exhausted&&solutions.length===1?solutions[0]:null
 }
 function parse(ns,gs,compare){
  const N=gs.length,l=gs[0].language;if(!N||N>12||!ns.length)return null;
  let i=0;const is=n=>script(n,l),take=()=>{const a=[];while(i<ns.length&&!is(ns[i])&&!num(ns[i]))a.push(ns[i++]);return a},forms=()=>{const a=[];while(i<ns.length){if(is(ns[i]))a.push(ns[i++]);else if(small(ns[i])&&(is(ns[i+1])||a.length))i++;else break}return a};
  const st=take(),lem=forms(),lt=take(),lex=forms();if(lem.length!==N||lex.length<N)return null;
  const xt=[];while(i<ns.length&&!morph(ns[i],l))xt.push(ns[i++]);
  const ms=[];while(i<ns.length&&morph(ns[i],l))ms.push(ns[i++]);
  const codes=[];while(i<ns.length&&num(ns[i]))codes.push(ns[i++]);
  const lw=[];while(i<ns.length&&dec(ns[i]))lw.push(ns[i++]);
  if(i!==ns.length||!ms.length||codes.length>N||codes.some(n=>+tx(n)>(l==="grc"?5624:8674)))return null;
  let mg=[];
  if(l==="grc"){for(const n of ms){const prev=mg.at(-1);if(prev?.length===1&&(/^(XP|XL)$/.test(tx(n))||/^(BN|BE)$/.test(tx(prev[0]))&&tx(n)==="T"+tx(prev[0]).slice(1)))prev.push(n);else mg.push([n])}}else mg=ms.map(n=>[n]);
  if(mg.length!==N)mg=null;
  const pre=l==="grc"?"G":"H",solutions=[];
  function walk(j,k,z){if(solutions.length>1)return;if(j===N){if(k===codes.length)solutions.push(z);return}
   const known=gs[j].fields.filter(f=>f.kind==="strong"),abs=gs[j].correction?.absence;
   if(k<codes.length&&!abs&&(!known.length||known.length===1&&known[0].node===codes[k].ordinal)){
    const c=pre+Number(tx(codes[k]));if(codes.length===N||known.length||match(compare(c,tx(lem[j]))))walk(j+1,k+1,[...z,j])
   }
   if(!known.length&&l!=="grc"&&mg&&gap(gs[j],tx(lem[j]),tx(mg[j][0])))walk(j+1,k,z);
  }
  let slots=null;
  // Full explicit positional layer, or one unique sparse arrangement with
  // existing code anchors / lexical corroboration. Do not force sparse codes.
  walk(0,0,[]);if(solutions.length===1)slots=solutions[0];
  const result={layers:[],absences:[]};
  const S=split(st,N,l,gs,"surfaceTranslit"),L=split(lt,N,l,gs,"lemmaTranslit"),X=split(xt,N,l,gs,"lexicalTranslit");
  for(let j=0;j<N;j++){
   const layer={lemma:[lem[j]],surfaceTranslit:S?.[j]||[],lemmaTranslit:L?.[j]||[],morph:mg?[mg[j][0]]:[],morphAdditional:mg?mg[j].slice(1):[],louw:lw.length===N?[lw[j]]:[],lexicalAdditional:lex.length===N?[lex[j]]:N===1?lex:[],lexicalTranslit:lex.length===N&&X?X[j]:N===1&&xt.every(n=>tr(n,l))?xt:[]};
   if(slots){const k=slots.indexOf(j);layer.strong=k>=0?[codes[k]]:[];if(k<0&&!gs[j].correction?.absence)result.absences.push(j)}
   result.layers.push(layer)
  }
  return result;
 }
 function propose(p,v,compare){
  const groups=[...v.items].sort((a,b)=>a.markerNode-b.markerNode),reserve=new Set(v.reserves.map(n=>n.ordinal)),used=new Set(),fields=[],absences=[],byMarker=new Map(),abset=new Set(),reasons=new Map();
  const setReason=(gs,r)=>{for(const g of gs)if(missing(g).length&&!reasons.has(g.markerNode))reasons.set(g.markerNode,r)};
  function commit(gs,parsed,rule){
   if(!parsed){setReason(gs,"estructura-no-reconocida");return}
   // Existing fields are anchors; reject an inconsistent reconstruction
   // rather than overwriting a previously accepted association.
   for(let j=0;j<gs.length;j++){const g=gs[j],layer=parsed.layers[j];for(const [kind,ns] of Object.entries(layer)){const old=g.fields.filter(f=>f.kind===kind);if(ns.length&&old.length&&!old.every(f=>ns.some(n=>n.ordinal===f.node))){setReason(gs,"conflicto-con-asociacion-previa");return}}}
   const fs=[],ab=[];
   for(let j=0;j<gs.length;j++){const g=gs[j],layer=parsed.layers[j];for(const [kind,ns] of Object.entries(layer)){
     const old=g.fields.filter(f=>f.kind===kind);if(!ns.length||old.length||kind==="strong"&&g.correction?.absence)continue;
     if(ns.some(n=>!reserve.has(n.ordinal)||used.has(n.ordinal)))continue;
     for(const n of ns){const code=kind==="strong"?(g.language==="grc"?"G":"H")+Number(tx(n)):null,lemma=layer.lemma?.[0]&&tx(layer.lemma[0])||g.fields.find(f=>f.kind==="lemma")?.text||"";fs.push({markerNode:g.markerNode,node:n.ordinal,kind,lang:n.lang,rule,...(code?{code,lexicalState:compare(code,lemma)}:{})})}
    }
    if(parsed.absences.includes(j)&&!g.fields.some(f=>f.kind==="strong")&&!g.correction?.absence&&!abset.has(g.markerNode))ab.push({markerNode:g.markerNode,kind:"strong",reason:"unique-explicit-layer-without-independent-code",rule});
   }
   if(new Set(fs.map(f=>f.node)).size!==fs.length){setReason(gs,"nodo-compartido-ambiguo");return}
   for(const f of fs){used.add(f.node);fields.push(f);const z=byMarker.get(f.markerNode)||[];z.push(f);byMarker.set(f.markerNode,z)}
   for(const x of ab){abset.add(x.markerNode);absences.push(x)}
   setReason(gs,fs.length||ab.length?"recuperacion-parcial-o-completa":"capas-sin-nueva-asignacion");
  }
  for(let j=0;j<groups.length;j++){
   const g=groups[j];if(!["he","arc","grc"].includes(g.language))continue;
   if(g.language!=="grc"&&g.cluster.rule==="H-SURFACE-ONLY"){if(groups[j-1]?.cluster.rule==="H-SURFACE-ONLY"&&groups[j-1].language===g.language&&groups[j-1].markerNode===g.markerNode-2)continue;const gs=[g];for(let k=j+1;k<groups.length&&gs.length<12;k++){const x=groups[k];if(x.language!==g.language||x.markerNode!==gs.at(-1).markerNode+2)break;if(x.cluster.rule==="H-SURFACE-ONLY"){gs.push(x);continue}if(x.cluster.rule==="H-COMPOUND-RESERVED"){gs.push(x);if(gs.some(t=>missing(t).length||t.cluster.reserved.length))commit(gs,parse(p.nodes.slice(x.markerNode+2,x.cluster.end+1).filter(n=>tx(n)),gs,compare),"COR03-ANCHORED-LAYERS");}break}continue}
   if(g.language!=="grc"&&["H-COMPOUND-RESERVED","H-OPTIONAL-SINGLE"].includes(g.cluster.rule)&&!(groups[j-1]?.cluster.rule==="H-SURFACE-ONLY"&&groups[j-1].markerNode===g.markerNode-2)){
    if(missing(g).length||g.cluster.reserved.length)commit([g],parse(p.nodes.slice(g.markerNode+2,g.cluster.end+1).filter(n=>tx(n)),[g],compare),"COR03-SINGLE-LAYERS");
    // Explicit final morphology/Strong in an isolated source group.
    const ns=p.nodes.slice(g.cluster.start,g.cluster.end+1).filter(n=>tx(n)),end=ns.at(-1),prev=ns.at(-2),lem=g.fields.filter(f=>f.kind==="lemma");
    if(g.cluster.rule==="H-OPTIONAL-SINGLE"&&lem.length===1&&end&&prev&&hm(prev)&&num(end)&&+tx(end)<=8674&&match(compare("H"+Number(tx(end)),lem[0].text))){
      const available=[...g.fields,...(byMarker.get(g.markerNode)||[])],m=available.find(f=>f.kind==="morph");
      if((!m||m.node===prev.ordinal)&&!available.some(f=>f.kind==="strong")&&!g.correction?.absence&&!abset.has(g.markerNode)&&reserve.has(end.ordinal)&&!used.has(end.ordinal)&& (m||reserve.has(prev.ordinal)&&!used.has(prev.ordinal))){
       const fs=[...(!m?[{markerNode:g.markerNode,node:prev.ordinal,kind:"morph",lang:prev.lang,rule:"COR03-ANCHORED-TAIL"}]:[]),{markerNode:g.markerNode,node:end.ordinal,kind:"strong",lang:end.lang,rule:"COR03-ANCHORED-TAIL",code:"H"+Number(tx(end)),lexicalState:compare("H"+Number(tx(end)),lem[0].text)}];for(const f of fs){fields.push(f);used.add(f.node)}
      }
    }
   }
   if(g.language==="grc"&&g.cluster.rule==="G-SURFACE-BEFORE-MARKER"){const gs=groups.filter(x=>x.language==="grc"&&x.cluster.start===g.cluster.start&&x.cluster.end===g.cluster.end);if(gs[0]===g&&gs.some(t=>missing(t).length||t.cluster.reserved.length))commit(gs,parse(p.nodes.slice(gs.at(-1).markerNode+1,g.cluster.end+1).filter(n=>tx(n)),gs,compare),"COR03-GREEK-LAYERS")}
  }
  return {paragraph:p.ordinal,fields,absences,reasons:[...reasons]};
 }
 function apply(p,v,row,compare,verify=true){
  if(!row)return v;if(verify&&!same(row,propose(p,v,compare)))throw Error("Delta COR-03 incompatible con fuente.");
  const nodes=new Map(p.nodes.map(n=>[n.ordinal,n])),reserve=new Set(v.reserves.map(n=>n.ordinal)),by=new Map(),ab=new Map(row.absences.map(x=>[x.markerNode,x])),seen=new Set();
  for(const f of row.fields){const n=nodes.get(f.node);if(!n||!reserve.has(f.node)||seen.has(f.node)||n.lang!==f.lang||n.role==="ordinal-marker"||f.kind==="strong"&&Number(f.code.slice(1))!==Number(tx(n)))throw Error("Nodo COR-03 incompatible.");seen.add(f.node);const z=by.get(f.markerNode)||[];z.push({...f,text:n.text,recovered:true});by.set(f.markerNode,z)}
  const items=v.items.map(g=>{const additions=by.get(g.markerNode)||[],absence=ab.get(g.markerNode)||g.correction?.absence||null,cluster={...g.cluster,reserved:g.cluster.reserved.filter(n=>!seen.has(n.ordinal))};if(!additions.length&&!ab.has(g.markerNode))return {...g,cluster};
   if(additions.some(f=>g.fields.some(x=>x.kind===f.kind))||absence&&[...g.fields,...additions].some(f=>f.kind==="strong"))throw Error("Sobrescritura o ausencia contradictoria.");
   const fields=[...g.fields,...additions],checks=[...g.checks,...additions.filter(f=>f.kind==="strong").map(f=>({node:f.node,code:f.code,state:f.lexicalState}))],have=new Set(fields.map(f=>f.kind)),old=g.correction?.complements||[],complements=old.filter(f=>!have.has(f.kind)&&!(f.kind==="strong"&&absence)),superseded=[...(g.correction?.supersededComplements||[]),...old.filter(f=>!complements.includes(f))],x={...g,fields,checks,cluster,correction:{...g.correction,absence,complements,supersededComplements:superseded}},needed=missing(x),remaining=unresolved(x);
   return {...x,complete:needed.length===0&&!absence,correction:{...x.correction,missingDocumentary:needed,reservation:remaining.length?{markerNode:g.markerNode,language:g.language,missing:remaining,reason:"residual-after-COR03"}:null}}
  });
  if(items.reduce((n,g,i)=>n+g.fields.length-v.items[i].fields.length,0)!==row.fields.length)throw Error("Marcador de destino inexistente.");
  return {...v,items,reserves:v.reserves.filter(n=>!seen.has(n.ordinal))}
 }
 function nodeClass(n){return !tx(n)?"blank":num(n)?"numeric-unresolved":dec(n)?"decimal-unresolved":n.role==="original-script-candidate"?"script-unresolved":hm(n)||gm(n)?"morphology-like-unresolved":lat(n)?"linguistic-unresolved":"other-unresolved"}
 function inventory(p,v,coordinates,delta){
  const reasons=new Map(delta.reasons),pending=[],counts={},assigned=new Set(),nodeMap=new Map(p.nodes.map(n=>[n.ordinal,n]));
  for(const g of v.items){for(const f of g.fields){const n=nodeMap.get(f.node);if(!n||n.text!==f.text||n.lang!==f.lang||assigned.has(f.node)||n.role==="ordinal-marker"||f.kind==="strong"&&Number(f.code.slice(1))!==Number(tx(n)))throw Error("Fidelidad de nodo incumplida.");assigned.add(f.node)}
   const m=missing(g),u=unresolved(g);if(m.length)pending.push({marker:g.marker,markerNode:g.markerNode,language:g.language,missing:m,unresolved:u,reason:reasons.get(g.markerNode)||"sin-regla-univoca",cluster:[g.cluster.start,g.cluster.end],reserved:g.cluster.reserved.map(n=>n.ordinal)})
  }
  const reserves=v.reserves.map(n=>{if(assigned.has(n.ordinal))throw Error("Nodo asignado y reservado simultáneamente.");const c=nodeClass(n);counts[c]=(counts[c]||0)+1;return [n.ordinal,c]});
  return {paragraph:p.ordinal,coordinates,pending,reserves,counts,assigned:assigned.size}
 }
 const prefix=c=>c.cor02.prefix+"|"+VERSION;
 async function open(key,c,T){if(!c.cor02)return null;const id=prefix(c)+"|manifest",rec=await T.read(id);if(!rec)return null;const m=await T.unseal(key,id,rec),parent=await T.read(c.cor02.prefix+"|manifest");if(m.schema!=="SN-BDA-09-COR-03-MANIFEST-1"||m.version!==VERSION||m.parentDigest!==parent?.digest||m.collection!==c.o.m.id||m.files?.length!==188||!Object.values(m.checks||{}).every(x=>x===true)||m.checks?.coverage!==true||m.checks?.conservation!==true)throw Error("Manifiesto COR-03 incompatible.");return {prefix:prefix(c),manifest:m,digest:rec.digest}}
 async function fragment(key,c,i,T){if(!c.cor03)return null;const id=c.cor03.prefix+"|"+i,m=c.cor03.manifest.files[i],rec=await T.read(id);if(!rec||m.file!==i||m.sha256!==rec.digest)throw Error("Fragmento COR-03 incompatible.");const z=await T.unseal(key,id,rec);if(z.schema!=="SN-BDA-09-COR-03-FRAGMENT-1"||z.file!==i||z.parent!==c.cor02.manifest.files[i].sha256)throw Error("Identidad COR-03 incompatible.");const map=new Map(z.rows.map(r=>[r.paragraph,r]));if(map.size!==z.rows.length)throw Error("Párrafo duplicado COR-03.");return map}
 return {VERSION,parse,propose,apply,inventory,missing,unresolved,nodeClass,prefix,open,fragment}
})(typeof module==="object"&&module.exports?require("./motor-cor02-core.js"):root.SNBDA_COR02);if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA_COR03=api})(globalThis);
