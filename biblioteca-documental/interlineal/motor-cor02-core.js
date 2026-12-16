"use strict";
(function(root){const api=(function factory(){
 const VERSION="COR-02-documental-1",required=["surface","surfaceTranslit","lemma","lemmaTranslit","morph","strong"],text=n=>String(n?.text??"").trim(),lat=n=>n?.role==="linguistic-field-unresolved"&&["en-US","x-tl"].includes(n.lang),plain=n=>lat(n)&&!n.sub?.length&&!n.sup?.length,num=n=>plain(n)&&/^[1-9]\d{0,3}$/.test(text(n)),idx=n=>num(n)&&+text(n)<=9,decimal=n=>plain(n)&&/^\d{1,2}\.\d{1,3}$/.test(text(n)),script=(n,l)=>n?.role==="original-script-candidate"&&(l==="grc"?["grc","el"].includes(n.lang)&&/\p{Script=Greek}/u.test(text(n)):n.lang===l&&/\p{Script=Hebrew}/u.test(text(n))),hm=n=>plain(n)&&/^(?:[ACDIPGT]|PO|CR|N[CP][A-Z-]{2,7}|V[A-Za-z][A-Z0-9-]{2,10}|[RJUA][A-Z0-9-]{1,8})$/.test(text(n)),gm=n=>plain(n)&&/^[A-Z][A-Z0-9-]{0,12}$/.test(text(n)),tr=n=>lat(n)&&!num(n)&&!decimal(n)&&!hm(n)&&!gm(n)&&(/[\p{Script=Latin}ʾʿ]/u.test(text(n))||n.sup?.length),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),match=s=>s==="exact"||s==="normalized";
 const normal=s=>String(s||"").normalize("NFD").replace(/\p{M}/gu,"").trim();
 const article=(m,l,s)=>m==="A"&&normal(l)==="ה"&&normal(s)==="ה";
 const gap=(m,l,s)=>/^(P|C|I)$/.test(m)||article(m,l,s);
 const missing=g=>{const h=new Set(g.fields.map(f=>f.kind));return required.filter(k=>!h.has(k)&&!(k==="morph"&&h.has("morphAdditional"))&&!(k==="strong"&&g.correction?.absence))};
 function splitTrans(nodes,N,articleFirst=false){
  if(!nodes.length||nodes.some(n=>!tr(n)))return null;
  const z=[];for(const n of nodes){if(!z.length||/^\s/u.test(n.text)&&!n.sup?.length)z.push([]);z.at(-1).push(n)}
  if(z.length===N)return z;
  // The article may be joined typographically to the next transliteration.
  // Split only on an original node boundary with an explicit article form.
  if(N===2&&articleFirst&&z.length===1&&nodes.length>1&&/^h(?:[aāǎă]|aʹ)$/iu.test(text(nodes[0]))&&!nodes[0].sup?.length)return [[nodes[0]],nodes.slice(1)];
  return null;
 }
 function parse(nodes,gs,compare){
  const N=gs.length,lang=gs[0].language,isScript=n=>script(n,lang),isMorph=lang==="grc"?gm:hm;
  if(!N||N>12||!nodes.length)return null;
  let i=0;
  function untilScript(){const z=[];while(i<nodes.length&&!isScript(nodes[i])&&!num(nodes[i]))z.push(nodes[i++]);return z}
  function forms(){const z=[];while(i<nodes.length){if(isScript(nodes[i]))z.push(nodes[i++]);else if(idx(nodes[i])&&(isScript(nodes[i+1])||z.length))i++;else break}return z}
  const stRaw=untilScript(),lem=forms(),ltRaw=untilScript(),lex=forms();
  if(lem.length!==N||lex.length<N)return null;
  const xtRaw=[];while(i<nodes.length&&!isMorph(nodes[i]))xtRaw.push(nodes[i++]);
  const morph=[];while(i<nodes.length&&isMorph(nodes[i]))morph.push(nodes[i++]);
  const codes=[];while(i<nodes.length&&num(nodes[i]))codes.push(nodes[i++]);
  const louw=[];while(i<nodes.length&&decimal(nodes[i]))louw.push(nodes[i++]);
  if(i!==nodes.length||codes.length>N||louw.length&&louw.length!==N||codes.some(n=>+text(n)>(lang==="grc"?5624:8674)))return null;
  let mg=[];
  if(lang==="grc"){for(const n of morph){if(/^(XP|XL)$/.test(text(n))&&mg.length&&mg.at(-1).length===1)mg.at(-1).push(n);else mg.push([n])}}else mg=morph.map(n=>[n]);
  if(mg.length!==N)return null;
  const isArt=j=>lang!=="grc"&&article(text(mg[j][0]),text(lem[j]),gs[j].fields.find(f=>f.kind==="surface")?.text);
  const st=splitTrans(stRaw,N,isArt(0)),lt=splitTrans(ltRaw,N,isArt(0)),xt=splitTrans(xtRaw,N,isArt(0));
  const mandatory=gs.map((g,j)=>j).filter(j=>lang==="grc"||!gap(text(mg[j][0]),text(lem[j]),gs[j].fields.find(f=>f.kind==="surface")?.text));
  const pref=lang==="grc"?"G":"H";let positions=null;
  if(codes.length===N)positions=gs.map((_,j)=>j);
  else if(codes.length===mandatory.length)positions=mandatory;
  else if(codes.length>mandatory.length){const sols=[];function walk(j,k,z){if(sols.length>1)return;if(j===N){if(k===codes.length)sols.push(z);return}if(k<codes.length&&match(compare(pref+Number(text(codes[k])),text(lem[j]))))walk(j+1,k+1,[...z,j]);if(!mandatory.includes(j))walk(j+1,k,z)}walk(0,0,[]);if(sols.length===1)positions=sols[0]}
  return {st,lem,lt,lex,xt,mg,codes,louw,positions,pref};
 }
 function propose(p,v,compare){
  const res=new Set(v.reserves.map(n=>n.ordinal)),used=new Set(),fields=[],absences=[],groups=[...v.items].sort((a,b)=>a.markerNode-b.markerNode),done=new Set(),target=g=>missing(g).length>0,eligible=g=>target(g)&&g.fields.length===1&&g.fields[0].kind==="surface";
  function commit(fs,ab=[]){const seen=new Set();for(const f of fs){if(!res.has(f.node)||used.has(f.node)||seen.has(f.node))return false;seen.add(f.node)}for(const f of fs){used.add(f.node);fields.push(f)}for(const a of ab)absences.push(a);return fs.length>0||ab.length>0}
  const add=(g,n,kind,rule,extra={})=>({markerNode:g.markerNode,node:n.ordinal,kind,lang:n.lang,rule,...extra});
  function layer(gs,ns){
   if(!gs.every(eligible))return false;
   const d=parse(ns,gs,compare);if(!d)return false;const fs=[],ab=[],rule="COR02-EXPLICIT-LAYERS";
   for(let j=0;j<gs.length;j++){
    const g=gs[j],list=[["surfaceTranslit",d.st?.[j]||[]],["lemma",[d.lem[j]]],["lemmaTranslit",d.lt?.[j]||[]],["morph",[d.mg[j][0]]],["morphAdditional",d.mg[j].slice(1)],["louw",d.louw[j]?[d.louw[j]]:[]]];
    if(d.lex.length===gs.length&&d.xt)list.push(["lexicalAdditional",[d.lex[j]]],["lexicalTranslit",d.xt[j]]);
    if(gs.length===1&&d.lex.length>1&&d.xt)list.push(["lexicalAdditional",d.lex],["lexicalTranslit",d.xt.flat()]);
    for(const [kind,ns] of list)for(const n of ns)fs.push(add(g,n,kind,rule));
   }
   if(d.positions){
    for(let k=0;k<d.positions.length;k++){const j=d.positions[k],code=d.pref+Number(text(d.codes[k]));fs.push(add(gs[j],d.codes[k],"strong",rule,{code,lexicalState:compare(code,text(d.lem[j]))}))}
    for(let j=0;j<gs.length;j++)if(!d.positions.includes(j)&&!gs[j].correction?.absence)ab.push({markerNode:gs[j].markerNode,kind:"strong",reason:"explicit-source-layer-without-independent-code",rule});
   }
   if(!commit(fs,ab))return false;for(const g of gs)done.add(g.markerNode);return true;
  }
  for(let j=0;j<groups.length;j++){
   const g=groups[j];if(!target(g)||done.has(g.markerNode))continue;
   if(["he","arc"].includes(g.language)&&eligible(g)){
    if(g.cluster.rule==="H-SURFACE-ONLY"){
     const gs=[g];for(let k=j+1;k<groups.length&&gs.length<12;k++){const x=groups[k];if(x.language!==g.language||x.markerNode!==gs.at(-1).markerNode+2||!eligible(x))break;
      if(x.cluster.rule==="H-SURFACE-ONLY"){gs.push(x);continue}
      if(x.cluster.rule==="H-COMPOUND-RESERVED"){gs.push(x);layer(gs,p.nodes.slice(x.markerNode+2,x.cluster.end+1).filter(n=>text(n)))}break;
     }
    }else if(g.cluster.rule==="H-COMPOUND-RESERVED"&&!(groups[j-1]?.cluster.rule==="H-SURFACE-ONLY"&&groups[j-1]?.markerNode===g.markerNode-2))layer([g],p.nodes.slice(g.markerNode+2,g.cluster.end+1).filter(n=>text(n)));
   }
   if(g.language==="grc"&&g.cluster.rule==="G-SURFACE-BEFORE-MARKER"&&eligible(g)){const gs=groups.filter(x=>x.language==="grc"&&x.cluster.start===g.cluster.start&&x.cluster.end===g.cluster.end);if(gs[0]===g&&gs.every(eligible))layer(gs,p.nodes.slice(gs.at(-1).markerNode+1,g.cluster.end+1).filter(n=>text(n)))}
   if(["he","arc"].includes(g.language)&&g.cluster.rule==="H-OPTIONAL-SINGLE"){
    const have=new Set(g.fields.map(f=>f.kind)),lem=g.fields.filter(f=>f.kind==="lemma"),ns=g.cluster.reserved.filter(n=>text(n)),end=p.nodes.slice(g.cluster.start,g.cluster.end+1).filter(n=>text(n)).at(-1),rule="COR02-EXPLICIT-TAIL";
    if(lem.length===1&&!have.has("morph")&&!have.has("strong")&&ns.length===2&&hm(ns[0])&&num(ns[1])&&+text(ns[1])<=8674&&ns[1].ordinal===end?.ordinal){const code="H"+Number(text(ns[1]));commit([add(g,ns[0],"morph",rule),add(g,ns[1],"strong",rule,{code,lexicalState:compare(code,lem[0].text)})])}
    if(lem.length===1&&!have.has("strong")&&!g.correction?.absence&&ns.length===0&&g.fields.some(f=>f.kind==="morph"&&article(f.text.trim(),lem[0].text,g.fields.find(f=>f.kind==="surface")?.text)))commit([],[{markerNode:g.markerNode,kind:"strong",reason:"article-no-independent-code-in-source-group",rule:"COR02-ARTICLE"}]);
   }
  }
  return {paragraph:p.ordinal,fields,absences};
 }
 function apply(p,v,row,compare){
  if(!row)return v;
  const expected=propose(p,v,compare);if(!same(row,expected))throw Error("Corrección residual no coincide con los originales.");
  const nodes=new Map(p.nodes.map(n=>[n.ordinal,n])),used=new Set(row.fields.map(f=>f.node)),by=new Map(),ab=new Map(row.absences.map(f=>[f.markerNode,f]));
  for(const f of row.fields){const z=by.get(f.markerNode)||[];z.push(f);by.set(f.markerNode,z)}
  return {...v,reserves:v.reserves.filter(n=>!used.has(n.ordinal)),items:v.items.map(g=>{
   const additions=by.get(g.markerNode)||[],absence=ab.get(g.markerNode)||g.correction?.absence||null,cluster={...g.cluster,reserved:g.cluster.reserved.filter(n=>!used.has(n.ordinal))};
   if(!additions.length&&!ab.has(g.markerNode))return {...g,cluster};
   const fields=[...g.fields,...additions.map(f=>({...f,text:nodes.get(f.node).text,recovered:true}))],checks=[...g.checks,...additions.filter(f=>f.kind==="strong").map(f=>({node:f.node,code:f.code,state:f.lexicalState}))],have=new Set(fields.map(f=>f.kind)),previous=g.correction?.complements||[],complements=previous.filter(f=>!have.has(f.kind)&&!(f.kind==="strong"&&absence)),superseded=[...(g.correction?.supersededComplements||[]),...previous.filter(f=>!complements.includes(f))],needed=missing({...g,fields,correction:{absence}}),covered=new Set(complements.filter(f=>!f.referenceOnly).map(f=>f.kind)),remaining=needed.filter(k=>!covered.has(k));
   return {...g,fields,checks,cluster,complete:needed.length===0&&!absence,correction:{...g.correction,absence,complements,supersededComplements:superseded,missingDocumentary:needed,reservation:remaining.length?{markerNode:g.markerNode,language:g.language,missing:remaining,reason:"residual-after-COR02"}:null}}
  })};
 }
 const prefix=c=>c.correction.prefix+"|"+VERSION;
 async function open(key,c,T){if(!c.correction)return null;const id=prefix(c)+"|manifest",rec=await T.read(id);if(!rec)return null;const m=await T.unseal(key,id,rec);if(m.schema!=="SN-BDA-09-COR-02-MANIFEST-1"||m.version!==VERSION||m.parent!==c.correction.manifest.sourceHash||m.collection!==c.o.m.id||m.files?.length!==188||!Object.values(m.checks||{}).every(x=>x===true)||m.checks?.target!==true||m.checks?.coverage!==true)throw Error("Manifiesto COR-02 incompatible.");return {prefix:prefix(c),manifest:m}}
 async function fragment(key,c,i,T){if(!c.cor02)return null;const id=c.cor02.prefix+"|"+i,m=c.cor02.manifest.files[i],rec=await T.read(id);if(!rec||m.file!==i||rec.digest!==m.sha256)throw Error("Fragmento COR-02 incompatible.");const d=await T.unseal(key,id,rec);if(d.schema!=="SN-BDA-09-COR-02-FRAGMENT-1"||d.file!==i||d.parent!==c.correction.manifest.files[i].sha256)throw Error("Identidad COR-02 incompatible.");const map=new Map(d.rows.map(x=>[x.paragraph,x]));if(map.size!==d.rows.length)throw Error("Párrafo duplicado.");return map}
 return {VERSION,parse,propose,apply,missing,prefix,open,fragment};
})();if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA_COR02=api})(globalThis);
