"use strict";
(function(root){
 const VERSION="SN-BDA-09-PORTABLE-1",CAT="09.3-index-3",LING="09.4-ling-1",CROSS="09.4-cotejo-1";
 const binding=id=>id+"|"+VERSION;
 const sum=x=>Object.values(x||{}).reduce((a,b)=>a+b,0);
 function check(p,id,model,ref,validate){
  if(p?.schema!==VERSION||p.collection!==id||p.catalogVersion!==CAT||!Array.isArray(p.rows))throw Error("La copia no corresponde a estos originales.");
  validate(p.rows);const a=model.audit(p.rows,ref,188),c=a.counts,l=p.linguistic,x=p.cross;
  if(c.reference!==31103||c.covered!==31005||c.missing!==98||c.blocks!==34411||c.groups!==677840||c.books!==66||c.chapters!==1189||c.overlaps!==3162)throw Error("El catálogo no coincide con la línea aceptada.");
  const same=q=>q&&Object.keys(c).filter(k=>k!=="states").every(k=>q[k]===c[k])&&Object.keys(c.states).every(k=>q.states?.[k]===c.states[k])&&Object.keys(q.states||{}).length===Object.keys(c.states).length;
  if(l?.schema!=="SN-BDA-09-LINGUISTIC-AUDIT-1"||l.version!==LING||l.catalogVersion!==CAT||l.files!==188||!same(l.catalogCounts)||l.counts?.groups!==c.groups||l.counts.completeCandidate!==365082||l.counts.partialCandidate!==190140||l.counts.unassigned!==122618)throw Error("Informe lingüístico incompatible.");
  if(x?.schema!=="SN-BDA-09-STRONG-AUDIT-1"||x.version!==CROSS||x.catalogVersion!==CAT||x.linguisticVersion!==LING||x.files!==188||!same(x.catalogCounts)||x.counts?.groups!==c.groups||x.counts.occurrences!==365082||x.counts.withStrongCandidate!==365082||x.counts.withoutStrongCandidate!==312758||sum(x.counts.states)!==x.counts.occurrences||! /^[a-f0-9]{64}$/.test(x.dictionary?.sha256||""))throw Error("Informe Strong incompatible.");
  return p
 }
 const api={VERSION,CAT,LING,CROSS,binding,check};if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA09Portable=api;
})(globalThis);
