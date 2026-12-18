"use strict";
(function(root){
const PLAN_SHA="925f2a99aaa3e1121b4c2d19be524cfb599687e6b2b01ef93eb67b4c1073017b";
const ensure=(ok,msg)=>{if(!ok)throw Error(msg)},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const txt=s=>String(s??"").trim().normalize("NFC"),translit=s=>s.length>0&&s.length<=200&&/[\p{Script=Latin}ʾʿ]/u.test(s)&&!/[\p{Script=Hebrew}\p{Script=Greek}\p{N}]/u.test(s);
const id=r=>[r.file,r.start,r.end].join(":"),loc=(f,p,n)=>[f,p,n].join(":");
const targetRow=(p,g,coords,f)=>[p,g.markerNode,g.marker,g.language,coords,f.kind,f.decision.reason];
const nodeRow=(p,n,classification,hash)=>[p,n.ordinal,n.role,n.lang,classification,hash];
const sortTargets=xs=>xs.sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[5].localeCompare(b[5]));
const sortNodes=xs=>xs.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
function target(g,f,Z,key){
 const p=f.proposal;ensure(f.decision.state==="eligible-complement"&&f.stillUnresolved&&f.kind==="surfaceTranslit"&&p?.kind===f.kind&&p.status==="complement"&&p.referenceOnly===false&&translit(txt(p.value))&&p.sources?.length&&!g.fields.some(x=>x.kind===f.kind)&&!(g.correction?.complements||[]).some(x=>x.kind===f.kind&&!x.referenceOnly),"Complemento anterior no elegible.");
 const internal=p.sources.every(x=>x.edition==="LBLA-interlineal"),external=p.sources.every(x=>x.edition!=="LBLA-interlineal");
 ensure(internal!==external&&(!internal||p.sources.length>=3),"Procedencia de candidato incompatible.");
 return {kind:f.kind,value:txt(p.value),sources:p.sources,origin:internal?"internal":"external",anchor:Z.anchor(g,f.kind,key),target:Z.target(g),reason:f.decision.reason};
}
function sourceMatches(saved,actual){
 return actual&&saved.file===actual.file&&saved.paragraph===actual.paragraph&&saved.markerNode===actual.markerNode&&same(saved.coordinates,actual.coordinates)&&same(saved.nodes,actual.nodes);
}
function externalMatches(a,b){return ["edition","book","chapter","verse","verseId","tokenIndex","sha256","alignment"].every(k=>a[k]===b[k]);}
function decide(t,index,donors,Z){
 const internal=Z.internal(index,t.anchor,t.coordinates),verifiedDonors=t.origin==="internal"?t.sources.map(s=>donors.get(loc(s.file,s.paragraph,s.markerNode))||null):[],distinct=new Set(t.sources.flatMap(s=>s.coordinates||[]));
 let proof=false,reason;
 if(internal.status==="conflict"){reason="conflicto-interno-al-reexaminar";}
 else if(t.origin==="internal"){
  proof=Boolean(t.anchor&&distinct.size>=3&&t.sources.every((s,i)=>{const d=verifiedDonors[i];return sourceMatches(s,d)&&d.anchor===t.anchor&&d.value===t.value&&d.coordinates.length===1&&!d.coordinates.some(co=>t.coordinates.includes(co))})&&internal.status==="verified"&&internal.value===t.value);
  reason=proof?"testimonios-documentales-revalidados":"testimonios-internos-no-suficientes-o-distintos";
 }else{
  const e=t.external;
  proof=Boolean(e?.status==="verified"&&e.value===t.value&&t.sources.every(s=>e.sources.some(x=>externalMatches(s,x)))&&(!internal.value||internal.value===t.value));
  reason=proof?"edicion-auxiliar-revalidada":e?.status==="unavailable"?"edicion-auxiliar-no-disponible":"edicion-auxiliar-no-corroborada";
 }
 return {decision:proof?(t.coordinates.length?"verified-active-candidate":"verified-reserve-candidate"):"retained-for-review",reason,verifiedDonors,independentWitnesses:internal.witnesses||internal.sources||[],internalStatus:internal.status,externalStatus:t.external?.status||null};
}
function groupSignature(g){
 return [g.marker,g.language,g.fields.map(f=>[f.kind,f.lang||"",txt(f.text),f.code||""]).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b))),Boolean(g.correction?.absence)];
}
function compareBlocks(a,b,norm){
 const spanish=Boolean(norm(a.spanish)&&norm(a.spanish)===norm(b.spanish)),size=a.markers.length===b.markers.length,
  originalForms=same(a.markers.map(x=>[x[0],x[1],x[2].filter(f=>f[0]==="surface")]),b.markers.map(x=>[x[0],x[1],x[2].filter(f=>f[0]==="surface")])),
  fields=same(a.markers,b.markers);
 return {spanish,size,originalForms,fields,exactCopy:spanish&&size&&originalForms&&fields};
}
function classifyReserve(plan,source,targets,norm,covered){
 if(plan.kind==="psalm-title"){
  const match=/^(\d+):título\b/u.exec(source.spanish);ensure(match&&+match[1]===plan.chapter&&covered.has("PSA."+plan.chapter+".1"),"Encabezado no confirmado.");
  return {classification:"separate-psalm-title",chapter:"PSA."+plan.chapter,comparison:[],action:"retain-separate"};
 }
 const comparisons=targets.map(t=>({id:t.id,coordinates:t.coordinates,...compareBlocks(source,t,norm)}));
 ensure(targets.length>0&&covered.has(plan.coordinate),"Coordenada de cotejo no disponible.");
 if(plan.kind==="prior-duplicate")return {classification:"prior-duplicate-retained",coordinate:plan.coordinate,comparison:comparisons,action:"retain-separate"};
 return {classification:comparisons.some(c=>c.exactCopy)?"boundary-duplicate-confirmed":"boundary-variant-review",coordinate:plan.coordinate,comparison:comparisons,action:"retain-separate"};
}
function matchNode(n,targets){
 // A shared spelling and physical proximity only suggest review, never an assignment.
 if(!n.containing||!translit(txt(n.node.text)))return [];
 return targets.filter(t=>t.decision==="verified-active-candidate"&&t.file===n.file&&t.block===n.containing.id&&Math.abs(t.paragraph-n.paragraph)<=1&&t.value===txt(n.node.text)).map(t=>({file:t.file,paragraph:t.paragraph,markerNode:t.markerNode,marker:t.marker,coordinates:t.coordinates,kind:t.kind,value:t.value}));
}
function nodeEvidence(n,potentials,index,Z){
 if(!n.containing||!translit(txt(n.node.text)))return [];
 const out=[];
 for(const t of potentials){
  if(t.block!==n.containing.id||t.file!==n.file||Math.abs(t.paragraph-n.paragraph)>1||!t.coordinates.length)continue;
  const v=Z.internal(index,t.anchor,t.coordinates);
  if(v.status==="verified"&&v.value===txt(n.node.text))out.push({...t,value:v.value,sources:v.sources,reason:"same-block-adjacent-and-three-independent-witnesses"});
 }
 return out;
}
const api={PLAN_SHA,ensure,same,txt,translit,id,loc,targetRow,nodeRow,sortTargets,sortNodes,target,sourceMatches,externalMatches,decide,groupSignature,compareBlocks,classifyReserve,matchNode,nodeEvidence};
if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA_COR0532=api;
})(globalThis);
