"use strict";
(function(root){
const N=root.SNBDA_COR0523,A=root.SNBDA_COR0522;
const ACTIVE="|COR-05.2.3-activation-v1",SCHEMA="SN-BDA-09-COR-05.2.3-ACTIVATION-1",PARENT_SHA="c121fedc506acbaa0b7520655e2e32af15976996aab6177cd183bdf3c6ea3f16",EVIDENCE_SHA="e77517ea9ce7b7f25089ee2cab071f0ec414f0313b0aa45f39ec21fac39d6af3";
const ACT_SHA="ca793d768e56a586c27c5664b164d4e7276e97fb4befd67486972eb7a770d3c9";
const reserved=Object.freeze({
 "JOB.9.13":"Faltan los números 8 y 9; conservar la estructura original.",
 "ECC.5.9":"Doble forma pronominal y diferencia de versificación con el segundo testimonio; requiere conciliación.",
 "EZK.32.32":"Faltan los números 6 y 7; conservar la estructura original.",
 "HEB.2.7":"El documento no contiene la cláusula final de LBLA 89; requiere cotejo de la variante breve y el límite con el siguiente versículo."
});
const notes=Object.freeze({
 "EXO.28.1":"Diferencia de número en traducción; misma coordenada, sin reescritura.",
 "1KI.1.2":"Rótulo y bloque contiguo a 1:1 y 1:3; dos testimonios coincidentes.",
 "1CH.5.26":"Diferencia interpretativa entre las traducciones; conservar el original.",
 "2CH.20.1":"Diferencia en el gentilicio de la traducción; dos testimonios hebreos coinciden.",
 "NEH.4.23":"La divergencia de una letra en TAHOT corresponde a un signo editorial final; rótulo, contexto y texto hebreo sustentan la coordenada.",
 "JOB.36.33":"Traducciones divergentes de la expresión hebrea; ambos testimonios confirman el pasaje.",
 "PSA.55.19":"Dos segmentos de la misma coordenada; TAHOT directo y Hebrew OT+ con numeración desplazada.",
 "PSA.57.3":"Dos segmentos de la misma coordenada; TAHOT directo y Hebrew OT+ con numeración desplazada.",
 "PSA.57.5":"Texto repetido en otros versículos, pero rótulo, posición tras 57:4 y testimonio directo individualizan este bloque.",
 "HAB.3.3":"Los dos segmentos de referencia corresponden al mismo versículo.",
 "HAB.3.9":"Los dos segmentos de referencia corresponden al mismo versículo.",
 "LUK.6.49":"Último versículo del capítulo; rótulo, continuidad de 6:48 y dos testimonios coincidentes.",
 "PHP.1.2":"Saludo repetido; referencia y rótulo entre 1:1 y 1:3 individualizan la coordenada.",
 "2TH.1.2":"Rótulo y contexto entre 1:1 y 1:3; el posesivo ausente figura entre corchetes en el testimonio WH.",
 "PHM.1.25":"Fórmula repetida, individualizada por el rótulo, cierre de la carta y continuidad documental.",
 "HEB.6.18":"Artículo entre corchetes en WH y diferencias de orden de palabras; mismo contenido y contexto.",
 "1PE.5.14":"Coincidencia con WH; no incorporar las variantes de cierre de otros testimonios.",
 "3JN.1.15":"Mismas formas griegas con orden distinto y apóstrofo; rótulo y cierre documental inequívocos."
});
const accepted=Object.freeze(N.PLAN.filter(p=>!Object.hasOwn(reserved,p.coordinate)));
const counts=Object.freeze({coordinates:31072,missingCoordinates:31,reserveBlocks:170,reserveMarkers:1824,totalMarkers:677840,retainedComplements:2038,unlinkedNodes:504,newCoordinates:53,newMarkers:1042,reviewedCandidates:57,reservedCandidates:4,reservedCandidateMarkers:58});
const {ensure,sha,id}=N;
const reasons=()=>N.PLAN.filter(p=>Object.hasOwn(reserved,p.coordinate)).map(p=>({coordinate:p.coordinate,markers:p.groups,reason:reserved[p.coordinate]}));
const note=p=>notes[p.coordinate]||"Correspondencia semántica, documental y en lengua original; conserva las diferencias de redacción.";
async function verifyParent(P,c,prev,parentDigest){
 N.checkPlan(c,prev);ensure(parentDigest===PARENT_SHA&&await sha(P,prev.cert)===PARENT_SHA,"Acta anterior distinta de la revisada.");
 ensure(await sha(P,N.PLAN)===N.PLAN_SHA,"Inventario modificado.");
}
async function build(P,c,prev,report,parentDigest){
 await verifyParent(P,c,prev,parentDigest);
 ensure(await sha(P,report)===EVIDENCE_SHA,"El cotejo no coincide con el archivo revisado. No se activa.");
 await N.validate(P,c,prev,report,parentDigest);
 const entries=report.passages.filter(x=>!Object.hasOwn(reserved,x.coordinate)).map(x=>({coordinate:x.coordinate,file:x.file,start:x.start,end:x.end,groups:x.source.markers.length,originalSha256:x.sourceSha256,markerLocations:x.source.markers.map(m=>[m.paragraph,m.markerNode]),markerNumbers:x.source.markers.map(m=>m.number),validation:note(x)}));
 const cert={schema:SCHEMA,collection:N.COLLECTION,parentActivationSha256:PARENT_SHA,evidenceSha256:EVIDENCE_SHA,planSha256:N.PLAN_SHA,entries,reserved:reasons(),counts};
 await verify(P,c,prev,cert,parentDigest);return cert;
}
async function verify(P,c,prev,cert,parentDigest){
 await verifyParent(P,c,prev,parentDigest);
 ensure(await sha(P,cert)===ACT_SHA,"Huella del acta revisada distinta.");
 ensure(cert?.schema===SCHEMA&&cert.collection===N.COLLECTION&&cert.parentActivationSha256===PARENT_SHA&&cert.evidenceSha256===EVIDENCE_SHA&&cert.planSha256===N.PLAN_SHA&&A.equal(cert.reserved,reasons())&&A.equal(cert.counts,counts)&&cert.entries?.length===accepted.length&&accepted.length===53,"Acta de recuperación incompatible.");
 const rows=prev.layer.effective,covered=new Set(rows.flatMap(r=>r.coords)),rowsById=new Map(rows.map(r=>[id(r),r])),added=new Map(),locs=new Set();
 for(const [i,e] of cert.entries.entries()){
  const p=accepted[i],r=rowsById.get(id(e));
  ensure(e.coordinate===p.coordinate&&id(e)===id(p)&&p.complete&&e.groups===p.groups&&e.originalSha256===p.sourceSha256&&e.validation===note(p)&&r&&!r.coords.length&&r.groups===e.groups&&!covered.has(e.coordinate)&&!added.has(id(e)),"Candidato incorrecto o duplicado: "+p.coordinate);
  ensure(Array.isArray(e.markerLocations)&&Array.isArray(e.markerNumbers)&&e.markerLocations.length===e.groups&&e.markerNumbers.length===e.groups&&[...e.markerNumbers].sort((a,b)=>a-b).every((n,j)=>n===j+1)&&await sha(P,{locations:e.markerLocations,numbers:e.markerNumbers})===p.markerSha256,"Marcadores distintos: "+p.coordinate);
  for(const [para,node] of e.markerLocations){const k=[e.file,para,node].join(":");ensure(Number.isInteger(para)&&para>=e.start&&para<=e.end&&Number.isInteger(node)&&node>=0&&!locs.has(k),"Marcador repetido o fuera del bloque.");locs.add(k)}
  covered.add(e.coordinate);added.set(id(e),e);
 }
 const effective=rows.map(r=>added.has(id(r))?{...r,coords:[added.get(id(r)).coordinate],historicalCoords:r.coords,cor032:added.get(id(r)),state:"cor0523-verified-coordinate"}:r),reserve=effective.filter(r=>!r.coords.length);
 ensure(covered.size===counts.coordinates&&reserve.length===counts.reserveBlocks&&reserve.reduce((s,r)=>s+r.groups,0)===counts.reserveMarkers&&effective.reduce((s,r)=>s+r.groups,0)===counts.totalMarkers&&locs.size===counts.newMarkers,"No se conserva la cobertura acumulativa.");
 return {effective,reserve,covered};
}
async function readActive(key,c,T,P,C,prior){
 const binding=c.o.m.id+ACTIVE,record=await T.read(binding);if(!record)return null;
 const parent=await T.read(c.o.m.id+A.ACTIVE);ensure(parent?.digest===PARENT_SHA,"Recupera primero COR-05.2.2.");
 const prev=prior||await A.readActive(key,c,T,P,C),cert=await T.unseal(key,binding,record),layer=await verify(P,c,prev,cert,parent.digest);
 return {cert,layer};
}
root.SNBDA_COR0523_ACT={ACTIVE,SCHEMA,PARENT_SHA,EVIDENCE_SHA,ACT_SHA,accepted,reserved,notes,counts,reasons,verifyParent,build,verify,readActive};
})(globalThis);
