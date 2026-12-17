"use strict";
(function(root){
const PARENT="c5f0a3c2220aac24db2799a4a0ef37ff7c6d3a9b771c8f77daa966ae7cc8756c",OVERLAY="730441923a5668a0e51da56a95f93f7507bcc0ca3191c4ccb1383d8b3d78ec3e",BASE="685c19f64eaf1409de61fdcd9d427a41a309993d259ac57026d83943a62e1e28",REFERENCE="19847fdb64e0c2b2b659802e910a6ba3c8b9c017115d2e94ea4369d2b3e2bef6";
const STAGE="|COR-05.2.1-coordinate-overlay-v1",ACTIVE="|COR-05.2.2-activation-v1",SCHEMA="SN-BDA-09-COR-05.2.2-ACTIVATION-1";
const expected=[["SNG.3.1",116,3,5,18],["MAT.24.11",159,312,312,7],["HEB.3.14",181,21,21,14]];
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b),sha=(P,o)=>P.sha(new TextEncoder().encode(JSON.stringify(o))),id=r=>[r.file,r.start,r.end].join(":");
const ensure=(ok,msg)=>{if(!ok)throw Error(msg)};
async function baseline(key,c,T,P,C){
 const L=root.SNBDA_COR032,F=root.SNBDA_COR041,J=root.SNBDA_COR042;
 ensure(c.correction&&c.cor02&&c.cor03,"Recupera primero COR-05.1 completo.");
 const layer=await L.open(key,c.o,c.rows,P,C);
 const p1=c.cor03.prefix+"|"+F.VERSION,pr=await T.read(p1+"|manifest");ensure(pr,"Falta COR-04.1.");
 const m1=await T.unseal(key,p1+"|manifest",pr),p2=p1+"|"+pr.digest+"|"+J.VERSION,sr=await T.read(p2+"|manifest");ensure(sr,"Falta COR-04.2.");
 const m2=await T.unseal(key,p2+"|manifest",sr),unifiedId=p2+"|"+sr.digest+"|COR-05.1-unificacion-1",u=await T.read(unifiedId+"|manifest");ensure(u?.digest===PARENT,"Falta línea base COR-05.1 aceptada.");
 const m=await T.unseal(key,unifiedId+"|manifest",u);
 ensure(m.schema==="SN-BDA-09-COR-05.1-MANIFEST-1"&&m.collection===c.o.m.id&&m.identity.baseSha256===BASE&&m.identity.cor03Digest===c.cor03.digest&&m.identity.cor041Digest===pr.digest&&m.identity.cor042Digest===sr.digest&&equal(m.identity.coordinateLayerHashes,layer.hashes)&&m.counts.eligibleComplement===2038&&m.files.length===188&&Object.values(m.checks).every(x=>x===true)&&m1.files.length===188&&m2.files.length===188,"Línea base no conciliada.");
 const nb=c.o.m.id+"|COR-03.2.4-node-inventory-v1",n=await C.read(nb);ensure(n,"Falta inventario de nodos.");
 const nodes=await C.unseal(key,nb,n);ensure(nodes.inventory.length===504&&await sha(P,nodes)===m.identity.nodeInventorySha256,"Inventario de nodos distinto.");
 return {layer,unifiedId,unified:m};
}
async function apply(P,c,b,overlay){
 ensure(await sha(P,overlay)===OVERLAY&&overlay.schema==="SN-BDA-09-COR-05.2.1-COORDINATE-OVERLAY-1"&&overlay.collection===c.o.m.id&&overlay.parentDigest===PARENT&&overlay.baseSha256===BASE&&overlay.referenceSha256===REFERENCE&&equal(overlay.layerHashes,b.layer.hashes)&&overlay.entries.length===3,"Capa COR-05.2.1 distinta del informe aceptado.");
 const rows=b.layer.effective,map=new Map(rows.map(r=>[id(r),r])),covered=new Set(rows.flatMap(r=>r.coords)),added=new Map(),locs=new Set();
 for(const [i,e] of overlay.entries.entries()){
  const v=expected[i],r=map.get(id(e));ensure(e.coordinate===v[0]&&e.file===v[1]&&e.start===v[2]&&e.end===v[3]&&e.groups===v[4]&&r&&!r.coords.length&&r.groups===e.groups&&e.originalSha256===c.o.m.files[e.file]?.sha256&&!covered.has(e.coordinate)&&!added.has(id(e))&&!e.previousCoordinates.length,"Asociación distinta o duplicada.");
  ensure(e.markerLocations.length===e.groups&&e.markerNumbers.length===e.groups&&[...e.markerNumbers].sort((a,b)=>a-b).every((n,j)=>n===j+1),"Marcadores incompletos.");
  for(const [p,n] of e.markerLocations){const k=[e.file,p,n].join(":");ensure(Number.isInteger(p)&&p>=e.start&&p<=e.end&&Number.isInteger(n)&&n>=0&&!locs.has(k),"Marcador repetido o fuera de bloque.");locs.add(k)}
  covered.add(e.coordinate);added.set(id(e),e)
 }
 const effective=rows.map(r=>added.has(id(r))?{...r,coords:[added.get(id(r)).coordinate],historicalCoords:r.coords,cor032:added.get(id(r)),state:"cor0522-verified-coordinate"}:r),reserve=effective.filter(r=>!r.coords.length);
 ensure(covered.size===31019&&reserve.length===223&&reserve.reduce((s,r)=>s+r.groups,0)===2866&&effective.reduce((s,r)=>s+r.groups,0)===677840&&locs.size===39,"Cobertura o conservación incorrecta.");
 return {effective,covered,reserve};
}
function receipt(c,overlay,validation){return {schema:SCHEMA,collection:c.o.m.id,parentDigest:PARENT,overlaySha256:OVERLAY,overlay,validation}}
async function verify(P,c,b,cert){
 ensure(cert?.schema===SCHEMA&&cert.collection===c.o.m.id&&cert.parentDigest===PARENT&&cert.overlaySha256===OVERLAY,"Acta de activación incompatible.");
 const v=cert.validation;ensure(Array.isArray(v)&&v.length===3&&v.every((r,i)=>r.coordinate===expected[i][0]&&r.markers===expected[i][4]&&r.documentary===true&&r.semanticReview===true&&r.linguisticReview===true&&r.automatedWitnesses===(i===0?0:2)&&r.exactSpanish===(i===0)),"Validación incompleta.");
 return apply(P,c,b,cert.overlay);
}
async function readActive(key,c,T,P,C){
 const binding=c.o.m.id+ACTIVE,record=await T.read(binding);if(!record)return null;
 const cert=await T.unseal(key,binding,record),b=await baseline(key,c,T,P,C),layer=await verify(P,c,b,cert);
 return {cert,layer};
}
root.SNBDA_COR0522={PARENT,OVERLAY,BASE,REFERENCE,STAGE,ACTIVE,SCHEMA,expected,equal,sha,id,ensure,baseline,apply,receipt,verify,readActive};
})(globalThis);
