"use strict";
(function(root){const api=(function buildEngine(){
 const VERSION="09.6.2-candidate-1";
 const orig=n=>["he","arc","grc","el"].includes(n.lang);
 const greek=n=>["grc","el"].includes(n.lang)&&/\p{Script=Greek}/u.test(n.text);
 const heb=n=>["he","arc"].includes(n.lang)&&/\p{Script=Hebrew}/u.test(n.text);
 const lat=n=>["en-US","x-tl"].includes(n.lang);
 const blank=n=>!n.text.trim();
 const tr=n=>lat(n)&&!n.sub?.length&&!n.sup?.length&&/\p{Script=Latin}/u.test(n.text)&&!/^[A-Z][A-Z0-9-]*$/.test(n.text.trim());
 const morph=n=>lat(n)&&!n.sub?.length&&!n.sup?.length&&/^[A-Z][A-Z0-9-]{0,12}$/.test(n.text.trim());
 const num=(n,max)=>lat(n)&&!n.sub?.length&&!n.sup?.length&&/^\d{1,4}$/.test(n.text.trim())&&+n.text.trim()>0&&+n.text.trim()<=max;
 const louw=n=>lat(n)&&!n.sub?.length&&!n.sup?.length&&/^\d{1,2}\.\d{1,3}$/.test(n.text.trim());
 const mark=n=>n.role==="ordinal-marker"&&n.sub?.length===1&&/^\d+$/.test(n.sub[0].trim())&&n.text.trim()===n.sub[0].trim();
 const token=n=>orig(n)||lat(n);
 const boundary=n=>["spanish-candidate","note-marker","label-candidate","relation-marker"].includes(n.role)||(!token(n)&&!blank(n));
 const slot=(n,kind,code)=>({node:n.ordinal,kind,text:n.text,lang:n.lang,state:"candidate",...(code?{code}:{})});
 function reconstruct(row){
  const nodes=row.nodes, markers=nodes.filter(mark), claimed=new Map(), clusters=[], issues=[];
  const gset=new Map(), greekSurface=new Map();
  for(let i=0;i<nodes.length;i++){if(!mark(nodes[i]))continue;let j=i-1;while(j>=0&&blank(nodes[j]))j--;if(j>=0&&greek(nodes[j])){greekSurface.set(i,j);gset.set(j,i)}}
  const add=(g,n,kind,code)=>{if(claimed.has(n.ordinal)){issues.push({type:"duplicate_claim",node:n.ordinal});return false}claimed.set(n.ordinal,{marker:g.markerNode,kind});g.fields.push(slot(n,kind,code));return true};
  const create=(m,language)=>({markerNode:m.ordinal,marker:Number(m.sub[0]),language,fields:[],state:"reserved"});
  const skip=i=>{while(i<nodes.length&&blank(nodes[i]))i++;return i};
  const reservedTail=(c,tail)=>{c.reservedNodes=tail.map(n=>n.ordinal)};
  for(let i=0;i<nodes.length;){
   if(!mark(nodes[i])){i++;continue}
   if(greekSurface.has(i)){
    const gs=[],ss=[];let k=i;
    for(;;){const m=nodes[k],s=nodes[greekSurface.get(k)],g=create(m,"grc");add(g,s,"surface");gs.push(g);ss.push(s.ordinal);const next=skip(k+1);const nm=gset.get(next);if(nm!==undefined&&nm>k){k=nm;continue}k++;break}
    let end=k;while(end<nodes.length&&!mark(nodes[end])&&!gset.has(end)&&!boundary(nodes[end]))end++;
    const tail=nodes.slice(k,end).filter(n=>!blank(n)),c={language:"grc",groups:gs,start:ss[0],end:end-1,state:"reserved",reservedNodes:[],rule:"G-SURFACE-BEFORE-MARKER"};
    // Layer-major layout: one original form per marker, then field rows across the entire cluster.
    // No shift or zip if a layer is incomplete, has an extra item, or has ambiguous types.
    const N=gs.length, candidates=[];
    for(const includeLouw of [true,false]){const layers=[["surfaceTranslit",tr],["lemma",greek],["lemmaTranslit",tr],["lexicalAdditional",greek],["lexicalTranslit",tr],["morph",morph],["strong",n=>num(n,5624)],...(includeLouw?[["louw",louw]]:[])];if(tail.length===layers.length*N&&layers.every(([,test],j)=>tail.slice(j*N,(j+1)*N).every(test)))candidates.push(layers)}
    if(candidates.length===1){const layers=candidates[0];for(let j=0;j<layers.length;j++){const [kind]=layers[j];for(let q=0;q<N;q++){const n=tail[j*N+q];add(gs[q],n,kind,kind==="strong"?"G"+Number(n.text.trim()):undefined)}}c.state="candidate";c.rule+="|LAYER-MAJOR-"+(layers.length===8?"8":"7");gs.forEach(g=>g.state="candidate")}else{reservedTail(c,tail);issues.push({type:"greek_tail_not_uniquely_classified",markers:gs.map(g=>g.markerNode)})}
    clusters.push(c);i=Math.max(end,i+1);continue;
   }
   const m=nodes[i];let end=i+1;while(end<nodes.length&&!mark(nodes[end])&&!gset.has(end)&&!boundary(nodes[end]))end++;
   const tail=nodes.slice(i+1,end).filter(n=>!blank(n)),first=tail[0],lang=first&&heb(first)?first.lang:"unknown",g=create(m,lang),c={language:lang,groups:[g],start:i,end:end-1,state:"reserved",rule:"UNRESOLVED",reservedNodes:[]};
   // Conservative Hebrew/Aramaic candidate: a strict single-word shape, no extra numeric field
   // and no inferred language from script. Additional lexical form is not called a root.
   if(first&&heb(first)&&tail.length===8&&heb(tail[2])&&heb(tail[4])&&[0,2,4].every(j=>tail[j].lang===lang)&&[1,3,5].every(j=>tr(tail[j]))&&morph(tail[6])&&num(tail[7],8674)){
    const kinds=["surface","surfaceTranslit","lemma","lemmaTranslit","lexicalAdditional","lexicalTranslit","morph","strong"];
    tail.forEach((n,j)=>add(g,n,kinds[j],j===7?"H"+Number(n.text.trim()):undefined));g.state=c.state="candidate";c.rule="H-SINGLE-STRICT-8";
   }else{reservedTail(c,tail);issues.push({type:"hebrew_or_other_tail_reserved",markers:[g.markerNode]})}
   clusters.push(c);i=end;
  }
  const coverage=nodes.map(n=>({node:n.ordinal,role:n.role,disposition:claimed.has(n.ordinal)?"assigned_candidate":mark(n)?"marker":orig(n)||n.role==="linguistic-field-unresolved"?"reserved_linguistic":"context",...(claimed.has(n.ordinal)?claimed.get(n.ordinal):{})}));
  return {version:VERSION,paragraph:row.ordinal,clusters,issues,coverage,markerCount:markers.length,conserved:clusters.reduce((a,c)=>a+c.groups.length,0)===markers.length&&coverage.length===nodes.length&&!issues.some(x=>x.type==="duplicate_claim")};
 }
 function statistics(r){const gs=r.clusters.flatMap(c=>c.groups),kinds=Object.create(null);for(const g of gs)for(const f of g.fields)kinds[f.kind]=(kinds[f.kind]||0)+1;return {markers:r.markerCount,groups:gs.length,candidateGroups:gs.filter(g=>g.state==="candidate").length,reservedGroups:gs.filter(g=>g.state!=="candidate").length,assignedNodes:r.coverage.filter(n=>n.disposition==="assigned_candidate").length,reservedLinguisticNodes:r.coverage.filter(n=>n.disposition==="reserved_linguistic").length,fields:kinds,conserved:r.conserved}}
 function shape(n){return {node:n.ordinal,tag:n.tag,lang:n.lang,style:n.style,role:n.role,subCount:n.sub?.length||0,supCount:n.sup?.length||0,shape:blank(n)?"blank":mark(n)?"marker":greek(n)?"greek":heb(n)?"hebrew":louw(n)?"decimal":/^\d+$/.test(n.text.trim())?"integer":morph(n)?"uppercase":tr(n)?"transliteration-candidate":n.role==="relation-marker"?"relation":"other",...(mark(n)?{marker:Number(n.sub[0])}:{})}}
 return {VERSION,reconstruct,statistics,shape};
})();if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA0962=api})(globalThis);
