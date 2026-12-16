"use strict";
(function(root){const api=(function makeCore(){
 const VERSION="COR-01.5-candidate-1",APPROVED="5d93dcfcd53bf19f1cf0e3eb185e1ec9eedcd8e23f7ee321754df97fc9ec44dd",required=["surface","surfaceTranslit","lemma","lemmaTranslit","morph","strong"];
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const inc=(o,k,n=1)=>o[k]=(o[k]||0)+n;
 function verifyReport(d,c){
  if(d.schema!=="SN-BDA-09-COR-01.4-R03-PILOT-1"||d.collection!==c.o.m.id||d.manifestSha256!==c.manifestHash||d.auditSha256!==c.auditHash||d.noCorpusWrites!==true||d.acceptedForActivation!==false||Object.keys(d.checks).length!==24||!Object.values(d.checks).every(x=>x===true)||d.files.length!==188)throw Error("Informe de cierre COR-01.4 incompatible.");
  const s=d.supplementary,n=d.candidateCounts;if(n.proposedFields!==488983||n.absences!==97119||n.reviews!==54520||s.fields!==1472||s.referenceOnly!==344||s.remaining!==77812||s.distinctFields!==1122)throw Error("Cifras de cierre no coinciden.");
 }
 function reconcile(p,v,approved,actual){
  const row=approved||{fields:[],absences:[],reviews:[],supplementary:{proposals:[],reservations:[],reviewAnchors:[]}};
  for(const k of ["fields","absences","reviews"])if(!same(row[k],actual[k]))throw Error("Propuestas distintas del informe aprobado en párrafo "+p.ordinal+": "+k);
  const nodes=new Map(p.nodes.map(n=>[n.ordinal,n])),reserved=new Set(v.reserves.map(n=>n.ordinal)),groups=new Map(v.items.map(g=>[g.markerNode,g])),assigned=new Set(v.items.flatMap(g=>g.fields.map(f=>f.node))),added=new Map(),ab=new Map(row.absences.map(x=>[x.markerNode,x]));
  for(const f of row.fields){const n=nodes.get(f.node);if(!n||n.lang!==f.lang||!reserved.has(f.node)||assigned.has(f.node)||!groups.has(f.markerNode)||n.role==="ordinal-marker"||(f.kind==="strong"&&Number(f.code.slice(1))!==Number(n.text.trim())))throw Error("Asociación documental incompatible");assigned.add(f.node);reserved.delete(f.node);const z=added.get(f.markerNode)||[];z.push(f);added.set(f.markerNode,z)}
  const rs=new Map((row.supplementary.reservations||[]).map(x=>[x.markerNode,x]));
  const sup=new Map();for(const f of row.supplementary.proposals||[]){if(!groups.has(f.markerNode)||!f.sources.length)throw Error("Complemento sin procedencia");const z=sup.get(f.markerNode)||[];z.push(f);sup.set(f.markerNode,z)}
  const changes=[];
  for(const g of v.items){const a=added.get(g.markerNode)||[],s=sup.get(g.markerNode)||[],fields=[...g.fields,...a],have=new Set(fields.map(f=>f.kind)),absence=ab.get(g.markerNode);
   if(absence&&have.has("strong"))throw Error("Ausencia contradicha por fuente");
   for(const f of s)if(have.has(f.kind)||f.kind==="strong"&&absence)throw Error("Complemento sobre campo original");
   const missing=required.filter(k=>!have.has(k)&&!(k==="morph"&&have.has("morphAdditional"))&&!(k==="strong"&&absence));
   const covered=new Set(s.filter(f=>!f.referenceOnly).map(f=>f.kind)),remaining=missing.filter(k=>!covered.has(k));
   const r=rs.get(g.markerNode);if(remaining.length&&(!r||!same(remaining,r.missing))||!remaining.length&&r)throw Error("Reserva no conciliada: "+p.ordinal+":"+g.markerNode);
   if(a.length||s.length||absence||r)changes.push({markerNode:g.markerNode,additions:a.map(({markerNode,...f})=>f),absence:absence||null,complements:s,reservation:r||null});
  }
  return {paragraph:p.ordinal,coordinates:row.coordinates||[],changes,reviews:row.reviews,reviewAnchors:row.supplementary.reviewAnchors||[],reservedCount:reserved.size,counts:{fields:row.fields.length,absences:row.absences.length,complements:[...sup.values()].reduce((n,z)=>n+z.length,0),references:(row.supplementary.proposals||[]).filter(f=>f.referenceOnly).length,reservations:rs.size,reviews:row.reviews.length}};
 }
 return {VERSION,APPROVED,verifyReport,reconcile,inc};
})();if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA_COR015=api})(globalThis);
