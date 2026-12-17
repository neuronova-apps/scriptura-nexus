"use strict";
(function(root){
const F=root.SNBDA_COR0524,N=root.SNBDA_COR0523,J=root.SNBDA_COR0523_ACT,A=root.SNBDA_COR0522;
const ACTIVE="|COR-05.2.4-activation-v1",SCHEMA="SN-BDA-09-COR-05.2.4-ACTIVATION-1",PARENT_SHA=J.ACT_SHA,EVIDENCE_SHA="39b9e701a5321c092c4a26b44903827d541d44d0ee17425c37c57701bb5bac3a",ACT_SHA="12aa447a0629b931514938a82ea22a6e03b377143326b147af7150ce14ced886";
const {ensure,sha,id}=N;
const special=Object.freeze({
 "JOB.9.13":"El testimonio hebreo concuerda con las formas existentes; los números 8 y 9 no están en el documento y se conservan sin reconstruir.",
 "PSA.3.8":"Versículo rotulado y concordante; el encabezado del salmo siguiente no se incorpora.",
 "PSA.11.1":"El encabezado contiene los números 1–5; el cuerpo coincide con Hebrew OT+ tras separar el encabezado. El número 15 no consta y no se reconstruye.",
 "PSA.24.10":"Se conserva el versículo rotulado, incluyendo la indicación documental Selah; el encabezado siguiente permanece separado.",
 "PSA.46.11":"El rótulo y el contexto distinguen la repetición: TAHOT directo y Hebrew OT+ con numeración desplazada.",
 "PSA.67.1":"El encabezado es independiente; el cuerpo coincide con TAHOT 67:1 y Hebrew OT+ 67:2.",
 "PSA.73.1":"Los números 1–3 pertenecen al encabezado; el cuerpo conserva los números 4–11 y coincide con TAHOT y con Hebrew OT+ tras separar el encabezado.",
 "PSA.75.10":"TAHOT directo y Hebrew OT+ con numeración desplazada; el encabezado siguiente no pertenece al versículo.",
 "PSA.85.13":"Rótulo, contexto y testimonios hebreos concuerdan tras considerar la diferencia de versificación; no se incorpora el encabezado siguiente.",
 "PSA.109.31":"Rótulo y secuencia hebrea confirman el versículo; el encabezado siguiente queda separado.",
 "PSA.127.5":"El rótulo y las formas hebreas confirman la coordenada pese a la diferencia en número de la traducción; el encabezado siguiente queda separado.",
 "PSA.129.8":"El rótulo y ambos testimonios hebreos confirman el versículo; el encabezado siguiente queda separado.",
 "ECC.5.9":"Las dos formas pronominales corresponden a las lecturas alternativas documentadas; TAHOT 5:9 y Hebrew OT+ 5:8 confirman la coordenada conservando ambas formas.",
 "EZK.32.32":"Hebrew OT+ confirma la secuencia existente y TAHOT documenta las variantes; los números 6 y 7 ausentes no se reconstruyen.",
 "MIC.2.4":"Los bloques son continuaciones, con marcadores 1–16 y 17–29, y juntos coinciden con ambos testimonios hebreos. Se muestra la línea intermedia española del original sin marcadores.",
 "HEB.2.7":"La secuencia existente coincide con el texto breve de TAGNT; WH documenta la cláusula entre corchetes. La línea española final existe en el documento sin marcadores; se muestra sin glosas inventadas."
});
const picks=Object.freeze({"PSA.11.1":"95:407:408","PSA.67.1":"101:54:56","PSA.73.1":"101:367:368"});
const gaps=Object.freeze({"MIC.2.4":161,"HEB.2.7":414});
const decisions=F.PLAN.residual.map(p=>{
 const ids=p.candidates.map(x=>x.id),chosen=p.coordinate==="MIC.2.4"?ids:[picks[p.coordinate]||ids[0]],excluded=ids.filter(x=>!chosen.includes(x));
 return Object.freeze({coordinate:p.coordinate,category:p.category,chosen,excluded,validation:special[p.coordinate]||(p.category==="possible-duplicate"?"Dos ejemplares documentales idénticos en texto, formas, marcadores y estructura; se activa únicamente el primero en orden documental.":"Rótulo, sentido y testimonio de lengua original concordantes.")});
});
const byId=new Map(F.PLAN.reserves.map(p=>[id(p),p]));
const choices=decisions.flatMap(d=>d.chosen.map((k,i)=>({decision:d,p:byId.get(k),i})));
const exclusions=()=>decisions.flatMap(d=>d.excluded.map(k=>({coordinate:d.coordinate,id:k,markers:byId.get(k).groups,reason:d.category==="possible-duplicate"?"duplicate-documentary-copy":"separate-title"})));
const counts=Object.freeze({coordinates:31103,missingCoordinates:0,reserveBlocks:138,reserveMarkers:1305,totalMarkers:677840,retainedComplements:2038,unlinkedNodes:504,newCoordinates:31,newBlocks:32,newMarkers:519,reviewedCandidates:31,duplicateBlocksPreserved:15,duplicateMarkersPreserved:303,separateTitlesPreserved:11,separateTitleMarkersPreserved:53,unmarkedSpanishParagraphs:2});
function letters(s){return N.letters(s).replace(/ʼ/gu,"")}
const originalSeq=(b,skip=[])=>[...b.source.markers].sort((a,b)=>a.number-b.number).filter(m=>!skip.includes(m.number)).map(m=>letters(m.surface)).join("");
const witnessSeq=w=>(w?.tokens||[]).map(t=>letters(t.surface)).join("");
function getWitness(x,ed,coordinate=x.coordinate){return x.witnesses.find(w=>w.edition===ed&&w.coordinate===coordinate&&w.tokens?.length)}
function prove(x,d,blocks){
 const b=blocks.get(d.chosen[0]),other=d.excluded.length?blocks.get(d.excluded[0]):null,chosenComparison=x.comparisons.find(z=>z.id===d.chosen[0]);
 ensure(b&&chosenComparison&&b.source.label?.verseRaw===x.coordinate.split(".")[2],"Bloque principal sin rótulo confirmado: "+x.coordinate);
 if(d.category==="possible-duplicate"){const q=x.pairs.find(q=>A.equal(q.ids,[...d.chosen,...d.excluded]));ensure(q?.sameNormalizedSpanish&&q.sameMarkerNumbers&&q.sameMarkerContent&&q.sameOriginalForms&&q.sameParagraphStructure&&other,"Duplicación no confirmada: "+x.coordinate)}
 if(other&&d.category==="alternative-blocks")ensure(!other.source.label&&/^\d+:título\b/u.test(other.source.spanish),"Encabezado documental no confirmado: "+x.coordinate);
 if(x.coordinate==="MIC.2.4"){
  const second=blocks.get(d.chosen[1]),seq=originalSeq(b)+originalSeq(second);
  ensure(second&&b.end+2===second.start&&[...b.source.markers,...second.source.markers].map(m=>m.number).sort((a,b)=>a-b).every((n,i)=>n===i+1)&&seq===witnessSeq(getWitness(x,"TAHOT"))&&seq===witnessSeq(getWitness(x,"HEB_OT_PLUS")),"Continuación de Miqueas no confirmada.");
 }else if(x.coordinate==="ECC.5.9"){
  const w=getWitness(x,"TAHOT"),h=getWitness(x,"HEB_OT_PLUS","ECC.5.8");ensure(w?.tokens.some(t=>t.variants?.length)&&originalSeq(b,[7])===witnessSeq(w)&&originalSeq(b,[8])===witnessSeq(h),"Lecturas alternativas de Eclesiastés no conciliadas.");
 }else if(x.coordinate==="HEB.2.7"){
  const w=getWitness(x,"TAGNT"),h=getWitness(x,"GRK_NT_WH_PLUS"),s=originalSeq(b);
  ensure(w&&h&&s===letters(w.text)&&s===h.tokens.slice(0,11).map(t=>letters(t.surface)).join("")&&h.tokens.slice(11).some(t=>/\[/.test(t.surface)),"Variante breve de Hebreos no conciliada.");
 }else if(x.coordinate==="PSA.11.1"||x.coordinate==="PSA.73.1"){
  const w=getWitness(x,"HEB_OT_PLUS");ensure(other&&originalSeq(other)+originalSeq(b)===witnessSeq(w),"Separación de título y cuerpo no conciliada.");
 }else ensure(chosenComparison.witnesses.some(w=>w.direct&&w.exactLetterStream),"Testimonio directo de lengua original no confirma "+x.coordinate);
}
async function build(P,c,prev,report,parentDigest){
 await F.verifyParent(P,c,prev,parentDigest);ensure(await sha(P,report)===EVIDENCE_SHA,"El cotejo no coincide con el archivo revisado.");await F.validate(P,c,prev,report,parentDigest);
 const blocks=new Map(report.blocks.map(x=>[id(x),x])),passages=new Map(report.passages.map(x=>[x.coordinate,x])),entries=[];
 for(const d of decisions)prove(passages.get(d.coordinate),d,blocks);
 for(const {decision:d,p,i} of choices){
  const b=blocks.get(id(p)),extraParagraphs=[];
  if(i===0&&Object.hasOwn(gaps,d.coordinate)){
   const paragraph=gaps[d.coordinate],q=b.context.afterParagraphs.find(t=>t.paragraph===paragraph);
   ensure(q?.spanish&&q.markerNumbers.length===0&&q.rawForms.length===0&&paragraph===b.end+1,"Línea española original sin marcadores no confirmada.");
   extraParagraphs.push({paragraph,sha256:await sha(P,{paragraph,spanish:q.spanish})});
  }
  entries.push({coordinate:d.coordinate,file:p.file,start:p.start,end:p.end,groups:p.groups,originalSha256:p.sourceSha256,markerLocations:b.source.markers.map(m=>[m.paragraph,m.markerNode]),markerNumbers:b.source.markers.map(m=>m.number),markerDiagnostics:b.markerDiagnostics,placement:d.chosen.length>1?(i===0?"primary":"after"):"only",extraParagraphs,validation:d.validation});
 }
 const cert={schema:SCHEMA,collection:N.COLLECTION,parentActivationSha256:PARENT_SHA,evidenceSha256:EVIDENCE_SHA,planSha256:F.PLAN_SHA,entries,excluded:exclusions(),counts};
 await verify(P,c,prev,cert,parentDigest);return cert;
}
async function verify(P,c,prev,cert,parentDigest){
 await F.verifyParent(P,c,prev,parentDigest);
 ensure(await sha(P,cert)===ACT_SHA,"Huella del acta revisada distinta.");
 ensure(cert?.schema===SCHEMA&&cert.collection===N.COLLECTION&&cert.parentActivationSha256===PARENT_SHA&&cert.evidenceSha256===EVIDENCE_SHA&&cert.planSha256===F.PLAN_SHA&&A.equal(cert.counts,counts)&&A.equal(cert.excluded,exclusions())&&cert.entries?.length===choices.length&&choices.length===32,"Acta de recuperación incompatible.");
 const rows=prev.layer.effective,covered=new Set(rows.flatMap(r=>r.coords)),baseCovered=new Set(covered),rowsById=new Map(rows.map(r=>[id(r),r])),added=new Map(),locs=new Set(),extras=new Set();
 for(const [j,e] of cert.entries.entries()){
  const {decision:d,p,i}=choices[j],old=rowsById.get(id(e));
  ensure(e.coordinate===d.coordinate&&id(e)===id(p)&&e.groups===p.groups&&e.originalSha256===p.sourceSha256&&e.validation===d.validation&&e.placement===(d.chosen.length>1?(i===0?"primary":"after"):"only")&&old&&!old.coords.length&&old.groups===e.groups&&!baseCovered.has(d.coordinate)&&!added.has(id(e)),"Asociación residual incorrecta o duplicada: "+d.coordinate);
  ensure(e.markerLocations?.length===p.groups&&e.markerNumbers?.length===p.groups&&await sha(P,{locations:e.markerLocations,numbers:e.markerNumbers})===p.markerSha256&&A.equal(e.markerDiagnostics,F.markerDiagnostics(e.markerNumbers))&&e.markerDiagnostics.complete===p.complete,"Marcadores originales distintos: "+d.coordinate);
  for(const [para,node] of e.markerLocations){const k=[e.file,para,node].join(":");ensure(Number.isInteger(para)&&para>=e.start&&para<=e.end&&Number.isInteger(node)&&node>=0&&!locs.has(k),"Marcador repetido o fuera de bloque.");locs.add(k)}
  const expected=i===0&&Object.hasOwn(gaps,d.coordinate)?[gaps[d.coordinate]]:[];
  ensure(Array.isArray(e.extraParagraphs)&&A.equal(e.extraParagraphs.map(x=>x.paragraph),expected),"Línea documental distinta.");
  for(const x of e.extraParagraphs){const k=e.file+":"+x.paragraph;ensure(x.paragraph===e.end+1&&/^[a-f0-9]{64}$/.test(x.sha256)&&!extras.has(k)&&!rows.some(r=>r.file===e.file&&r.start<=x.paragraph&&x.paragraph<=r.end),"Línea española superpuesta a otro bloque.");extras.add(k)}
  covered.add(e.coordinate);added.set(id(e),e);
 }
 const effective=rows.map(r=>added.has(id(r))?{...r,coords:[added.get(id(r)).coordinate],historicalCoords:r.coords,cor032:added.get(id(r)),state:"cor0524-verified-coordinate"}:r),reserve=effective.filter(r=>!r.coords.length);
 ensure(covered.size===counts.coordinates&&reserve.length===counts.reserveBlocks&&reserve.reduce((s,r)=>s+r.groups,0)===counts.reserveMarkers&&effective.reduce((s,r)=>s+r.groups,0)===counts.totalMarkers&&locs.size===counts.newMarkers&&extras.size===counts.unmarkedSpanishParagraphs&&exclusions().every(x=>reserve.some(r=>id(r)===x.id)),"No se conserva la cobertura ni las reservas documentales.");
 return {effective,reserve,covered};
}
async function readActive(key,c,T,P,C,prior){
 const binding=c.o.m.id+ACTIVE,record=await T.read(binding);if(!record)return null;
 const parent=await T.read(c.o.m.id+J.ACTIVE);ensure(parent?.digest===PARENT_SHA,"Recupera primero COR-05.2.3.");
 const prev=prior||await J.readActive(key,c,T,P,C),cert=await T.unseal(key,binding,record),layer=await verify(P,c,prev,cert,parent.digest);
 return {cert,layer};
}
root.SNBDA_COR0524_ACT={ACTIVE,SCHEMA,PARENT_SHA,EVIDENCE_SHA,ACT_SHA,decisions,counts,exclusions,build,verify,readActive};
})(globalThis);
