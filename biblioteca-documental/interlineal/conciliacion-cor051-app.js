"use strict";
(function(){
const $=id=>document.getElementById(id),V=SNPBibleVault("documentos-locales-v1"),S=SNBDASession,P=SNBDA09Custody,E=SNBDA09Profile,C=SNBDA09IndexCache,M=SNBDA09Catalog,X=SNBDA09Cross,R=SNBDA0963,T=SNBDA0963Store,Q=SNBDA0964,U=SNBDA09View,W=SNBDA0965;

const bhash="19847fdb64e0c2b2b659802e910a6ba3c8b9c017115d2e94ea4369d2b3e2bef6";
function analyzeItem(item) {
 const kinds=["surface","surfaceTranslit","lemma","lemmaTranslit","morph","strong","louw"], have=new Set(item.fields.map(f=>f.kind));
 let mask=0; for(let j=0;j<kinds.length;j++){if(!have.has(kinds[j])&&!(kinds[j]==="morph"&&have.has("morphAdditional")))mask|=1<<j;}
 const states=item.checks.map(c=>c.state);
 const suspicious=states.some(s=>s!=="exact"&&s!=="normalized");
 return {mask,states,suspicious,incident:!item.complete||Boolean(mask&63)||suspicious};
}
async function load(m){guard(m);const key=V.sessionKey(),blob=await P.read();if(!blob)throw Error("Originales locales no disponibles.");const o=await P.open(key,blob),sealed=await C.read(o.m.id+"|09.3-index-3");if(!sealed)throw Error("Catálogo local no disponible.");const rows=await C.unseal(key,o.m.id+"|09.3-index-3",sealed);guard(m);
const ch=await T.hash(new TextEncoder().encode(JSON.stringify(rows))),prefix=o.m.id+"|"+ch+"|"+R.VERSION,mr=await T.read(prefix+"|manifest");if(!mr)throw Error("Falta la colección 09.6.3 en este navegador. Usa Recuperar interlineal privado; no repitas el procesamiento.");const manifest=await T.unseal(key,prefix+"|manifest",mr);
if(manifest.schema!==R.REPORT||manifest.engine!==R.ENGINE||manifest.catalogHash!==ch||manifest.files.length!==188||!Object.values(manifest.checks).every(Boolean))throw Error("Manifiesto candidato incompatible.");
const dictionary=(await SNBDA110Compat.read(key,prefix,T))||await X.readDictionary(key,SNStrongES.validate,()=>guard(m)),outPrefix=prefix+"|"+Q.VERSION+"|"+mr.digest+"|"+dictionary.identity.sha256+"|"+bhash,qr=await T.read(outPrefix+"|manifest");if(!qr)throw Error("Falta el cotejo 09.6.4 correspondiente al diccionario local.");const audit=await T.unseal(key,outPrefix+"|manifest",qr);guard(m);
if(audit.schema!==Q.REPORT||audit.collection!==o.m.id||audit.catalogHash!==ch||audit.sourceManifestSha256!==mr.digest||audit.dictionary.sha256!==dictionary.identity.sha256||audit.files.length!==188||!Object.values(audit.checks).every(Boolean)||audit.counts.resolutionProposals!==0||audit.counts.coordinateProposedMarkers!==0)throw Error("Cotejo no coincide con la línea aceptada.");
return {key,blob,o,rows,ch,prefix,outPrefix,manifest,audit,dictionary,manifestHash:mr.digest,auditHash:qr.digest};
}






let busy=false,stop=false,report=null;const status=s=>$("status").textContent=s,guard=()=>{if(stop||!V.isUnlocked())throw Error("Operación cancelada o sesión cerrada.")},Z=SNBDA_COR042,F=SNBDA_COR041,B=SNBDA_COR016,D=SNBDA_COR02,H=SNBDA_COR03,enc=new TextEncoder(),dec=new TextDecoder("utf-8",{fatal:true});
async function save(key,id,obj){const hash=await T.hash(enc.encode(JSON.stringify(obj))),old=await T.read(id);if(old){if(old.digest!==hash)throw Error("Fragmento distinto; no se sobrescribe.");await T.unseal(key,id,old);return old}const rec=await T.seal(key,id,obj);await T.add(id,rec,guard);const back=await T.read(id);if(!back||back.digest!==hash)throw Error("Persistencia no confirmada.");await T.unseal(key,id,back);return back}



const L=SNBDA_COR032,same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),inc=(o,k,n=1)=>o[k]=(o[k]||0)+n;
const fieldId=x=>x.markerNode+"|"+x.kind;
function uniqueMap(xs,k){const m=new Map(xs.map(x=>[k(x),x]));if(m.size!==xs.length)throw Error("Identidad duplicada.");return m}
function nonemptyChecks(m){return m.checks&&Object.keys(m.checks).length>0&&Object.values(m.checks).every(x=>x===true)}
function effective(q,r){if(!r)return q;if(r.historicalCoords){if(!same(q,r.historicalCoords))throw Error("Coordenada histórica incompatible.");return r.coords}if(!same(q,r.coords)&&(!r.coords.length||!r.coords.every(c=>q.includes(c))))throw Error("Coordenada histórica incompatible.");return q}
function checkCandidate(x,f,g,p,v,coords,claimed){
 if(x.marker!==g.marker||x.language!==g.language||x.kind!==f.kind||x.classification!==f.status||x.previouslyCovered!==!f.stillUnresolved)throw Error("Identidad de propuesta COR-04.2 incompatible.");
 if(!["documentary","complement","preserved","reserved"].includes(x.status))throw Error("Estado desconocido.");
 if(x.status==="preserved"||x.status==="reserved")return {state:x.status,reason:x.reason};
 if(!Array.isArray(x.sources)||!x.sources.length)return {state:"review",reason:"sin-procedencia"};
 const internal=x.sources.filter(s=>s.edition==="LBLA-interlineal"),external=x.sources.filter(s=>s.edition!=="LBLA-interlineal");
 if(internal.length&&external.length)return {state:"review",reason:"procedencia-mixta"};
 if(internal.length){const seen=new Set(internal.flatMap(s=>s.coordinates||[]));if(internal.length<3||seen.size<3||coords.some(c=>seen.has(c)))return {state:"review",reason:"testimonio-interno-no-independiente"};}
 if(external.length&&(coords.length!==1||external.some(s=>s.book+"."+s.chapter+"."+s.verse!==coords[0]||!s.sha256||!Number.isInteger(s.tokenIndex))))return {state:"review",reason:"testimonio-auxiliar-coordenada-no-conciliada"};
 if(x.status==="documentary"){const rs=new Map(v.reserves.map(n=>[n.ordinal,n]));if(!Array.isArray(x.nodes)||!x.nodes.length||!same(x.nodes,f.candidate)||!Array.isArray(x.fields)||x.fields.length!==x.nodes.length||new Set(x.nodes).size!==x.nodes.length||x.nodes.some(n=>claimed.has(n)||!rs.has(n)))return {state:"review",reason:"nodo-no-disponible-o-compartido"};
 for(let j=0;j<x.nodes.length;j++){const n=rs.get(x.nodes[j]),y=x.fields[j];if(y.node!==n.ordinal||y.kind!==x.kind||y.lang!==n.lang||y.text!==n.text||n.role!=="linguistic-field-unresolved"||!["en-US","x-tl"].includes(n.lang))return {state:"review",reason:"fidelidad-de-nodo-no-confirmada"};}
 const prior=(g.correction?.complements||[]).filter(y=>y.kind===x.kind&&!y.referenceOnly);
 if(prior.length)return {state:"review",reason:"complemento-previo-requiere-conciliacion"};
 return {state:"eligible-documentary",reason:x.reason};
 }
 if(x.previouslyCovered||!f.stillUnresolved||typeof x.value!=="string"||!x.value.trim()||x.referenceOnly!==false||(g.correction?.complements||[]).some(y=>y.kind===x.kind&&!y.referenceOnly))return {state:"review",reason:"complemento-previo-o-valor-incompatible"};
 return {state:"eligible-complement",reason:x.reason};
}
$("cancel").onclick=()=>{stop=true};
$("run").onclick=async()=>{if(busy)return;busy=true;stop=false;report=null;$("run").disabled=$("download").disabled=true;$("progress").value=0;
try{
 if(!(await V.inspect()).configured)throw Error("Recupera primero tu biblioteca privada habitual.");
 if(!await S.resume(V,"documentos-locales-v1")){const pass=$("pass").value;if(!pass)throw Error("Introduce la frase documental existente.");await V.unlock(pass,"unlock")}
 $("pass").value="";const c=await load(0);c.correction=await B.open(c.key,c,T);c.cor02=await D.open(c.key,c,T);c.cor03=await H.open(c.key,c,T);if(!c.correction||!c.cor02||!c.cor03)throw Error("Faltan las capas lingüísticas COR-01/02/03.");
 const layer=await L.open(c.key,c.o,c.rows,P,C),nodeBinding=c.o.m.id+"|COR-03.2.4-node-inventory-v1",nb=await C.read(nodeBinding);if(!nb)throw Error("Falta COR-03.2.4.");
 const ni=await C.unseal(c.key,nodeBinding,nb),niHash=await L.sha(P,ni);if(niHash!=="e131e0adde1ccf4a3e66823f8afcebe265b935e6bd2e4c147306a0adcec08068"||ni.schema!=="SN-BDA-09-COR-03.2.4-NODE-INVENTORY-1"||ni.collection!==c.o.m.id||ni.baseSha256!==layer.baseSha256||!same(ni.layerHashes,layer.hashes)||ni.inventory.length!==504||!nonemptyChecks(ni))throw Error("Inventario de nodos incompatible.");
 const parentId=c.cor03.prefix+"|"+F.VERSION,pr=await T.read(parentId+"|manifest");if(!pr)throw Error("Falta COR-04.1 en este navegador.");
 const parent=await T.unseal(c.key,parentId+"|manifest",pr);if(parent.schema!=="SN-BDA-09-COR-04.1-MANIFEST-1"||parent.version!==F.VERSION||parent.parentDigest!==c.cor03.digest||parent.collection!==c.o.m.id||parent.files.length!==188||!nonemptyChecks(parent)||parent.counts.missingFields!==34587)throw Error("Inventario COR-04.1 incompatible.");
 const prevId=parentId+"|"+pr.digest+"|"+Z.VERSION,rr=await T.read(prevId+"|manifest");if(!rr)throw Error("Falta COR-04.2 en este navegador.");
 const previous=await T.unseal(c.key,prevId+"|manifest",rr);if(previous.schema!=="SN-BDA-09-COR-04.2-MANIFEST-1"||previous.version!==Z.VERSION||previous.parentDigest!==pr.digest||previous.cor03Digest!==c.cor03.digest||previous.collection!==c.o.m.id||previous.files.length!==188||!nonemptyChecks(previous)||previous.counts.fields!==15320)throw Error("Manifiesto COR-04.2 incompatible.");
 const prefix=prevId+"|"+rr.digest+"|COR-05.1-unificacion-1",compare=(code,lemma)=>X.compare(code,lemma,c.dictionary.pack),files=[],byKind={},byState={},byReason={},byBook={},counts={files:0,markers:0,paragraphs:0,documentaryPendingMarkers:0,unresolvedMarkers:0,missingFields:0,unresolvedFields:0,transliterationFields:0,documentary:0,complement:0,preserved:0,reserved:0,eligibleDocumentary:0,eligibleComplement:0,review:0,eligibleNewCoverage:0,eligibleDocumentaryNodes:0,unresolvedAfterIfApplied:0,unresolvedMarkersAfterIfApplied:0,recoveredMarkers:0,unlinkedNodes:0,remappedPendingFields:0};
 const recoveredLocations=new Set(),nodeLocations=new Set(),remappedLocations=new Set();
 const byEffectiveFile=new Map();for(const r of layer.effective){const a=byEffectiveFile.get(r.file)||[];a.push(r);byEffectiveFile.set(r.file,a)}
 const identity={baseSha256:layer.baseSha256,coordinateLayerHashes:layer.hashes,nodeInventorySha256:niHash,cor03Digest:c.cor03.digest,cor041Digest:pr.digest,cor042Digest:rr.digest};
 for(let i=0;i<188;i++){guard();status("Conciliando archivo "+(i+1)+"/188");const mf=c.manifest.files[i],af=c.audit.files[i],raw=await P.original(c.key,c.blob,c.o,i),r=await T.read(c.prefix+"|"+i),a=await T.read(c.outPrefix+"|"+i),p1=await T.read(parentId+"|"+i),p2=await T.read(prevId+"|"+i);
 if(!r||!a||!p1||!p2||r.digest!==mf.candidateSha256||a.digest!==af.cotejoSha256||mf.originalSha256!==c.o.m.files[i].sha256||mf.originalBytes!==raw.length||p1.digest!==parent.files[i].sha256||p2.digest!==previous.files[i].sha256)throw Error("Huella documental incompatible: "+i);
 const data=await T.unseal(c.key,c.prefix+"|"+i,r),audit=await T.unseal(c.key,c.outPrefix+"|"+i,a),iv=await T.unseal(c.key,parentId+"|"+i,p1),tr=await T.unseal(c.key,prevId+"|"+i,p2),b=await B.fragment(c.key,c,i,T),d=await D.fragment(c.key,c,i,T),h=await H.fragment(c.key,c,i,T),parsed=E.capture(dec.decode(raw),document),qm=uniqueMap(data.paragraphs,x=>x.paragraph),am=uniqueMap(audit.results,x=>x.paragraph),im=uniqueMap(iv.rows,x=>x.paragraph),tm=uniqueMap(tr.rows,x=>x.paragraph);
 if(iv.schema!=="SN-BDA-09-COR-04.1-FRAGMENT-1"||tr.schema!=="SN-BDA-09-COR-04.2-FRAGMENT-1"||iv.file!==i||tr.file!==i||iv.parent!==c.cor03.manifest.files[i].sha256||tr.parent!==p1.digest)throw Error("Identidad de fragmento incompatible.");
 const fc={...Object.fromEntries(Object.keys(counts).filter(k=>k!=="files").map(k=>[k,0]))},out=[],blocks=byEffectiveFile.get(i)||[],paragraphBlocks=new Map(),usedI=new Set(),usedT=new Set();
 for(const block of blocks)for(let j=block.start;j<=block.end;j++){if(paragraphBlocks.has(j))throw Error("Bloques superpuestos.");paragraphBlocks.set(j,block)}
 const niMap=new Map(ni.inventory.filter(n=>n.file===i).map(n=>[n.paragraph+":"+n.node,n]));
 for(const p of parsed){guard();fc.paragraphs++;const ordinal=p.nodes.filter(n=>n.role==="ordinal-marker");
 if(!ordinal.length){for(const n of p.nodes.filter(n=>["original-script-candidate","linguistic-field-unresolved"].includes(n.role)&&n.text.trim())){const k=p.ordinal+":"+n.ordinal,rec=niMap.get(k);if(!rec||await L.sha(P,n)!==rec.nodeSha256)throw Error("Nodo sin marcador no conciliado.");nodeLocations.add(i+":"+k);fc.unlinkedNodes++;}continue;}
 const q=qm.get(p.ordinal),qa=am.get(p.ordinal);if(!q||!qa)throw Error("Párrafo sin cotejo.");
 const v=H.apply(p,D.apply(p,B.apply(p,W.hydrate(p,q,qa),b.get(p.ordinal),compare),d.get(p.ordinal),compare),h.get(p.ordinal),compare),block=paragraphBlocks.get(p.ordinal),coords=effective(q.coordinates,block);
 if(v.items.length!==ordinal.length)throw Error("Marcadores no conservados.");fc.markers+=v.items.length;
 if(block?.cor032){const expected=block.cor032.markerLocations.filter(x=>x[0]===p.ordinal);if(!same(expected,v.items.map(g=>[p.ordinal,g.markerNode])))throw Error("Ubicaciones recuperadas distintas.");for(const g of v.items){const k=i+":"+p.ordinal+":"+g.markerNode;if(recoveredLocations.has(k))throw Error("Recuperación duplicada.");recoveredLocations.add(k);fc.recoveredMarkers++;}}
 const missing=v.items.flatMap(g=>H.missing(g).map(kind=>({g,kind}))),pending=im.get(p.ordinal),translations=tm.get(p.ordinal);
 if(!missing.length){if(pending||translations)throw Error("Inventario sobrante.");continue;}
 if(!pending||!same(pending.coordinates,q.coordinates))throw Error("Inventario COR-04.1 sin ancla histórica.");usedI.add(p.ordinal);
 const fields=uniqueMap(pending.fields,fieldId),trFields=uniqueMap(translations?.fields||[],fieldId),trExpected=missing.filter(x=>Z.kinds.includes(x.kind));
 if(fields.size!==missing.length||trFields.size!==trExpected.length||Boolean(translations)!==Boolean(trExpected.length)||translations&&!same(translations.coordinates,q.coordinates))throw Error("Inventario de campos no conciliado.");
 if(translations)usedT.add(p.ordinal);
 const claimed=new Set(v.items.flatMap(g=>g.fields.map(f=>f.node))),proposalClaims=new Map();
 for(const x of trFields.values())if(x.status==="documentary")for(const n of x.nodes||[])proposalClaims.set(n,(proposalClaims.get(n)||0)+1);
 for(const [n,num] of proposalClaims)if(num>1)claimed.add(n);
 const mr=new Set(),ur=new Set(),after=new Set(),res=[];
 for(const {g,kind} of missing){const k=g.markerNode+"|"+kind,f=fields.get(k),unresolved=H.unresolved(g).includes(kind);if(!f||f.marker!==g.marker||f.language!==g.language||f.stillUnresolved!==unresolved)throw Error("Campo base no conciliado.");
 fc.missingFields++;mr.add(g.markerNode);if(unresolved){fc.unresolvedFields++;ur.add(g.markerNode)}if(!same(coords,q.coordinates)){fc.remappedPendingFields++;remappedLocations.add(i+":"+p.ordinal+":"+g.markerNode);}
 const x=trFields.get(k);let decision={state:"residual",reason:f.reason};if(x){fc.transliterationFields++;inc(fc,x.status);decision=checkCandidate(x,f,g,p,v,coords,claimed);if(decision.state==="eligible-documentary"){fc.eligibleDocumentary++;fc.eligibleDocumentaryNodes+=x.nodes.length;for(const n of x.nodes)claimed.add(n);}else if(decision.state==="eligible-complement")fc.eligibleComplement++;else if(decision.state==="review")fc.review++;}
 const eligible=decision.state.startsWith("eligible-");if(unresolved&&eligible)fc.eligibleNewCoverage++;if(unresolved&&!eligible){fc.unresolvedAfterIfApplied++;after.add(g.markerNode);}
 inc(byKind,kind+"|"+decision.state);inc(byState,decision.state);inc(byReason,decision.reason);inc(byBook,(coords.length===1?coords[0].split(".")[0]:coords.length?"MULTIPLE":"SIN_COORDENADA")+"|"+decision.state);
 res.push({markerNode:g.markerNode,marker:g.marker,language:g.language,kind,stillUnresolved:unresolved,base:f,proposal:x||null,decision});
 }
 fc.documentaryPendingMarkers+=mr.size;fc.unresolvedMarkers+=ur.size;fc.unresolvedMarkersAfterIfApplied+=after.size;
 out.push({paragraph:p.ordinal,historicalCoordinates:q.coordinates,coordinates:coords,fields:res});
 }
 if(usedI.size!==im.size||usedT.size!==tm.size||fc.markers!==c.cor03.manifest.files[i].markers||fc.missingFields!==parent.files[i].missingFields||fc.transliterationFields!==previous.files[i].fields||fc.documentaryPendingMarkers!==c.cor03.manifest.files[i].actualMissingAfter||fc.unresolvedMarkers!==c.cor03.manifest.files[i].pendingAfter)throw Error("Cobertura de fragmento no conciliada: "+i);
 const obj={schema:"SN-BDA-09-COR-05.1-FRAGMENT-1",file:i,sourceSha256:mf.originalSha256,parents:[p1.digest,p2.digest],rows:out},rec=await save(c.key,prefix+"|"+i,obj);files.push({file:i,sourceSha256:mf.originalSha256,sha256:rec.digest,...fc});counts.files++;for(const [k,n] of Object.entries(fc))counts[k]+=n;
 $("progress").value=i+1;$("summary").textContent=JSON.stringify(counts,null,2);await new Promise(ok=>setTimeout(ok,0));
 }
 const checks={coverage:counts.files===188&&counts.markers===677840&&counts.paragraphs===119888,baseline:counts.documentaryPendingMarkers===30525&&counts.unresolvedMarkers===30292&&counts.missingFields===34587&&counts.transliterationFields===15320,priorCounts:["documentary","complement","preserved","reserved"].every(k=>counts[k]===previous.counts[k]),classification:counts.transliterationFields===counts.documentary+counts.complement+counts.preserved+counts.reserved,eligibleConservation:counts.documentary+counts.complement===counts.eligibleDocumentary+counts.eligibleComplement+counts.review,unresolvedConservation:counts.unresolvedFields-counts.eligibleNewCoverage===counts.unresolvedAfterIfApplied,coordinates:new Set(layer.effective.flatMap(r=>r.coords)).size===31016&&layer.effective.filter(r=>!r.coords.length).length===226,recoveredMarkers:counts.recoveredMarkers===277&&recoveredLocations.size===277,unlinkedNodes:counts.unlinkedNodes===504&&nodeLocations.size===504,parentPreserved:(await T.read(parentId+"|manifest")).digest===pr.digest&&(await T.read(prevId+"|manifest")).digest===rr.digest&&(await T.read(c.cor03.prefix+"|manifest")).digest===c.cor03.digest,fieldInventory:Object.values(byState).reduce((s,n)=>s+n,0)===counts.missingFields};
 const m={schema:"SN-BDA-09-COR-05.1-MANIFEST-1",collection:c.o.m.id,identity,counts,checks,files,byKind,byState,byReason,byBook,coordinates:{recognized:31016,reference:31103,missing:87,reserveBlocks:226,reserveMarkers:2905,remappedPendingMarkers:remappedLocations.size},limitations:["Conciliación de identidad, reservas y procedencia; no certifica semántica ni reejecuta alineaciones de ediciones auxiliares.","Las propuestas compatibles siguen siendo candidatas, no campos activados; no se sobrescriben complementos previos.","Los 504 nodos sin marcador permanecen en inventario independiente; no se agregan a los 34587 campos como si fueran equivalentes.","El inventario consolidado es local y cifrado. El lector habitual y las capas anteriores permanecen intactos."]};
 const accepted=Object.values(checks).every(Boolean);let manifestSha256=null;if(accepted)manifestSha256=(await save(c.key,prefix+"|manifest",m)).digest;report={...m,manifestSha256,consolidated:accepted,readerChanged:false};$("download").disabled=false;status(accepted?"COR-05.1 conciliada. Descarga el informe unificado.":"Controles pendientes. Descarga el informe.");$("summary").textContent=JSON.stringify({counts,checks,coordinates:m.coordinates,consolidated:accepted},null,2);
 }catch(e){status("No completado: "+e.message)}finally{V.lock();$("pass").value="";busy=false;$("run").disabled=false}};
$("download").onclick=()=>{if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="SN_BDA_09_COR_05_1_INFORME_UNIFICADO.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
})();