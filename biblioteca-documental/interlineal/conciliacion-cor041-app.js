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





let busy=false,stop=false,report=null;const status=s=>$("status").textContent=s,guard=()=>{if(stop||!V.isUnlocked())throw Error("Operación cancelada o sesión cerrada.")},Z=SNBDA_COR041,B=SNBDA_COR016,D=SNBDA_COR02,H=SNBDA_COR03,enc=new TextEncoder(),dec=new TextDecoder("utf-8",{fatal:true});
async function save(key,id,obj){const hash=await T.hash(enc.encode(JSON.stringify(obj))),old=await T.read(id);if(old){if(old.digest!==hash)throw Error("Fragmento distinto; no se sobrescribe.");await T.unseal(key,id,old);return old}const rec=await T.seal(key,id,obj);await T.add(id,rec,guard);const back=await T.read(id);if(!back||back.digest!==hash)throw Error("Persistencia no confirmada.");await T.unseal(key,id,back);return back}


const inc=Z.inc;
$("cancel").onclick=()=>{stop=true};
$("run").onclick=async()=>{if(busy)return;busy=true;stop=false;report=null;$("run").disabled=$("download").disabled=true;$("progress").value=0;
try{
 if(!(await V.inspect()).configured)throw Error("Recupera primero tu biblioteca privada habitual.");
 if(!await S.resume(V,"documentos-locales-v1")){const pass=$("pass").value;if(!pass)throw Error("Introduce la frase documental existente.");await V.unlock(pass,"unlock")}
 $("pass").value="";const c=await load(0);c.correction=await B.open(c.key,c,T);c.cor02=await D.open(c.key,c,T);c.cor03=await H.open(c.key,c,T);if(!c.cor03)throw Error("Falta COR-03 consolidada en este dispositivo.");
 const prefix=c.cor03.prefix+"|"+Z.VERSION,compare=(code,lemma)=>X.compare(code,lemma,c.dictionary.pack),targets=new Set(),index=new Map(),files=[],byKind={},byStatus={},byReason={},byLanguage={},byBook={},counts={files:0,markers:0,paragraphs:0,documentaryPending:0,pending:0,missingFields:0,unresolvedFields:0,candidates:0,candidateNodes:0,ambiguous:0,noLocalCandidate:0,unclassified:0,donorPatterns:0,conflictingPatterns:0,bytes:0},coordinates=new Set();
 async function eachFile(i,fn){
  guard();const mf=c.manifest.files[i],af=c.audit.files[i],raw=await P.original(c.key,c.blob,c.o,i),r=await T.read(c.prefix+"|"+i),a=await T.read(c.outPrefix+"|"+i);
  if(!r||!a||r.digest!==mf.candidateSha256||a.digest!==af.cotejoSha256||mf.originalSha256!==c.o.m.files[i].sha256||mf.originalBytes!==raw.length)throw Error("Original o cotejo distinto: "+i);
  const data=await T.unseal(c.key,c.prefix+"|"+i,r),audit=await T.unseal(c.key,c.outPrefix+"|"+i,a),b=await B.fragment(c.key,c,i,T),d=await D.fragment(c.key,c,i,T),h=await H.fragment(c.key,c,i,T),parsed=E.capture(dec.decode(raw),document),qm=new Map(data.paragraphs.map(x=>[x.paragraph,x])),am=new Map(audit.results.map(x=>[x.paragraph,x]));let total=0,hydrated=0;
  for(const p of parsed){guard();if(!p.nodes.some(n=>n.role==="ordinal-marker"))continue;const q=qm.get(p.ordinal),v=H.apply(p,D.apply(p,B.apply(p,W.hydrate(p,q,am.get(p.ordinal)),b.get(p.ordinal),compare),d.get(p.ordinal),compare),h.get(p.ordinal),compare);total+=v.items.length;hydrated++;fn(p,v,q.coordinates)}
  if(hydrated!==qm.size||hydrated!==am.size||total!==c.cor03.manifest.files[i].markers)throw Error("Cobertura incompatible en archivo "+i);
  return {markers:total,paragraphs:parsed.length}
 }
 // First pass: identify exactly the structural patterns needed by the residual inventory.
 for(let i=0;i<188;i++){status("1/3 · Identificando estructuras pendientes · "+(i+1)+"/188");await eachFile(i,(p,v,coords)=>{const res=new Set(v.reserves.map(n=>n.ordinal));for(const g of Z.groups(v)){if(!g.items.some(x=>H.missing(x).length))continue;const d=Z.describe(p,g,res,coords,i,H);if(d)targets.add(d.key)}});$("progress").value=i+1;await new Promise(ok=>setTimeout(ok,0))}
 // Second pass: collect complete documentary witnesses with identical node shape.
 for(let i=0;i<188;i++){status("2/3 · Conciliando patrones documentales · "+(i+1)+"/188");await eachFile(i,(p,v,coords)=>{const res=new Set(v.reserves.map(n=>n.ordinal));for(const g of Z.groups(v)){if(!g.items.every(x=>!H.missing(x).length))continue;const d=Z.describe(p,g,res,coords,i,H);if(d&&targets.has(d.key))Z.donor(index,d)}});$("progress").value=188+i+1;await new Promise(ok=>setTimeout(ok,0))}
 counts.donorPatterns=index.size;counts.conflictingPatterns=[...index.values()].filter(x=>x.conflict).length;
 // Third pass: classify each pending field, including the cases with no local candidate.
 for(let i=0;i<188;i++){status("3/3 · Inventario por pasaje · "+(i+1)+"/188");const rows=[],fc={documentaryPending:0,pending:0,missingFields:0,unresolvedFields:0,candidates:0,candidateNodes:0,ambiguous:0,noLocalCandidate:0,unclassified:0};
 const coverage=await eachFile(i,(p,v,coords)=>{const res=new Set(v.reserves.map(n=>n.ordinal));const pending=v.items.filter(g=>H.missing(g).length);if(!pending.length)return;const all=[];
  for(const g of Z.groups(v)){if(!g.items.some(x=>H.missing(x).length))continue;const d=Z.describe(p,g,res,coords,i,H);const rs=d?Z.classify(d,index,compare):g.items.flatMap(x=>Z.fallback({marker:x.marker,markerNode:x.markerNode,language:x.language,missing:H.missing(x),unresolved:H.unresolved(x)}));all.push(...rs)}
  const expected=pending.flatMap(g=>H.missing(g).map(k=>g.markerNode+"|"+k)).sort(),actual=all.map(x=>x.markerNode+"|"+x.kind).sort();if(JSON.stringify(expected)!==JSON.stringify(actual)||new Set(actual).size!==actual.length)throw Error("Inventario de campos no conciliado.");
  fc.documentaryPending+=pending.length;fc.pending+=pending.filter(g=>H.unresolved(g).length).length;fc.missingFields+=all.length;fc.unresolvedFields+=all.filter(x=>x.stillUnresolved).length;for(const coord of coords)coordinates.add(coord);
  const books=[...new Set(coords.map(x=>x.split(".")[0]))];if(!books.length)books.push("SIN_COORDENADA");
  for(const x of all){inc(byKind,x.kind);inc(byStatus,x.status);inc(byReason,x.reason);inc(byLanguage,x.language);for(const b of books)inc(byBook,b+"|"+x.status);if(x.status==="candidate"){fc.candidates++;fc.candidateNodes+=x.candidate.length}else if(x.status==="ambiguous")fc.ambiguous++;else if(x.status==="no-local-compatible-node")fc.noLocalCandidate++;else fc.unclassified++}
  rows.push({paragraph:p.ordinal,coordinates:coords,fields:all})
 });
 if(fc.documentaryPending!==c.cor03.manifest.files[i].actualMissingAfter||fc.pending!==c.cor03.manifest.files[i].pendingAfter)throw Error("Reservas diferentes de COR-03 en archivo "+i);
 const rec=await save(c.key,prefix+"|"+i,{schema:"SN-BDA-09-COR-04.1-FRAGMENT-1",file:i,parent:c.cor03.manifest.files[i].sha256,rows});files.push({file:i,sha256:rec.digest,encryptedBytes:rec.blob.size,...coverage,...fc});counts.files++;counts.markers+=coverage.markers;counts.paragraphs+=coverage.paragraphs;counts.bytes+=rec.blob.size;for(const [k,n] of Object.entries(fc))counts[k]+=n;
 $("progress").value=376+i+1;$("summary").textContent="Marcadores documentales: "+counts.documentaryPending+"\nCampos clasificados: "+counts.missingFields+"\nCandidatos documentales: "+counts.candidates+"\nSin nodo compatible local: "+counts.noLocalCandidate;await new Promise(ok=>setTimeout(ok,0))
 }
 const checks={coverage:counts.files===188&&counts.markers===677840&&counts.paragraphs===119888,baseline:counts.documentaryPending===30525&&counts.pending===30292,fieldInventory:counts.missingFields===counts.candidates+counts.ambiguous+counts.noLocalCandidate+counts.unclassified,byKind:counts.missingFields===Object.values(byKind).reduce((s,n)=>s+n,0),byStatus:counts.missingFields===Object.values(byStatus).reduce((s,n)=>s+n,0),parentPreserved:(await T.read(c.cor03.prefix+"|manifest")).digest===c.cor03.digest};
 const m={schema:"SN-BDA-09-COR-04.1-MANIFEST-1",version:Z.VERSION,collection:c.o.m.id,parentDigest:c.cor03.digest,counts,checks,files,byKind,byStatus,byReason,byLanguage,byBook,coordinateCount:coordinates.size,targetPatterns:targets.size,limitations:["Candidatos por patrón documental, no nuevas asociaciones activadas.","Sin nodo compatible en el grupo no demuestra ausencia en el documento completo.","No se modifica la fuente, COR-01/02/03 ni el lector. Las ediciones externas se cotejarán en las etapas siguientes.","Los recuentos por libro pueden incluir párrafos con coordenadas compartidas."]};
 const accepted=Object.values(checks).every(Boolean);if(accepted)await save(c.key,prefix+"|manifest",m);report={...m,consolidated:accepted,readerChanged:false};$("download").disabled=false;status(accepted?"COR-04.1 conciliada. Descarga el informe resumido.":"Controles pendientes. Descarga el informe; no se modificó el lector.");
}catch(e){status("No completado: "+e.message)}finally{V.lock();$("pass").value="";busy=false;$("run").disabled=false}};
$("download").onclick=()=>{if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="SN_BDA_09_COR_04_1_INFORME_CONCILIACION.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
})();