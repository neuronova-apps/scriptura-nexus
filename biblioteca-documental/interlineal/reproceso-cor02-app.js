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



let busy=false,stop=false,report=null;const status=s=>$("status").textContent=s,guard=()=>{if(stop||!V.isUnlocked())throw Error("Operación cancelada o sesión cerrada.")},Z=SNBDA_COR02,B=SNBDA_COR016,enc=new TextEncoder(),dec=new TextDecoder("utf-8",{fatal:true});
async function save(key,id,obj){const hash=await T.hash(enc.encode(JSON.stringify(obj))),old=await T.read(id);if(old){if(old.digest!==hash)throw Error("Fragmento distinto; no se sobrescribe.");await T.unseal(key,id,old);return old}const rec=await T.seal(key,id,obj);await T.add(id,rec,guard);const back=await T.read(id);if(!back||back.digest!==hash)throw Error("Persistencia no confirmada.");await T.unseal(key,id,back);return back}
$("cancel").onclick=()=>{stop=true};
$("run").onclick=async()=>{if(busy)return;busy=true;stop=false;report=null;$("run").disabled=true;$("download").disabled=true;$("progress").value=0;
try{
 if(!(await V.inspect()).configured)throw Error("Recupera primero la biblioteca privada habitual.");
 if(!await S.resume(V,"documentos-locales-v1")){const pass=$("pass").value;if(!pass)throw Error("Introduce la frase documental existente.");await V.unlock(pass,"unlock")}
 $("pass").value="";const c=await load(0);c.correction=await B.open(c.key,c,T);if(!c.correction)throw Error("Falta COR-01 en este dispositivo; recupera su copia cifrada.");
 const prefix=Z.prefix(c),files=[],counts={files:0,markers:0,paragraphs:0,pendingBefore:0,pendingAfter:0,documentaryPendingBefore:0,documentaryPendingAfter:0,fields:0,absences:0,affected:0,lexicalDiscrepancies:0,bytes:0},byKind={},byLanguage={},controls=[],compare=(code,lemma)=>X.compare(code,lemma,c.dictionary.pack);
 for(let i=0;i<188;i++){guard();status("Recuperando campos explícitos · archivo "+(i+1)+"/188");const mf=c.manifest.files[i],af=c.audit.files[i],raw=await P.original(c.key,c.blob,c.o,i),r=await T.read(c.prefix+"|"+i),a=await T.read(c.outPrefix+"|"+i);
  if(!r||!a||r.digest!==mf.candidateSha256||a.digest!==af.cotejoSha256||mf.originalSha256!==c.o.m.files[i].sha256||mf.originalBytes!==raw.length)throw Error("Original o cotejo distinto: "+i);
  const data=await T.unseal(c.key,c.prefix+"|"+i,r),audit=await T.unseal(c.key,c.outPrefix+"|"+i,a),base=await B.fragment(c.key,c,i,T),parsed=E.capture(dec.decode(raw),document),qm=new Map(data.paragraphs.map(x=>[x.paragraph,x])),am=new Map(audit.results.map(x=>[x.paragraph,x])),rows=[],fc={markers:0,paragraphs:parsed.length,pendingBefore:0,pendingAfter:0,documentaryPendingBefore:0,documentaryPendingAfter:0,fields:0,absences:0,affected:0,lexicalDiscrepancies:0};
  let hydrated=0;
  for(const p of parsed){guard();if(!p.nodes.some(n=>n.role==="ordinal-marker"))continue;const q=qm.get(p.ordinal),v=B.apply(p,W.hydrate(p,q,am.get(p.ordinal)),base.get(p.ordinal),compare);hydrated++;fc.markers+=v.items.length;
   const delta=Z.propose(p,v,compare),out=Z.apply(p,v,delta,compare);fc.pendingBefore+=v.items.filter(g=>g.correction?.reservation).length;fc.pendingAfter+=out.items.filter(g=>g.correction?.reservation).length;fc.documentaryPendingBefore+=v.items.filter(g=>Z.missing(g).length).length;fc.documentaryPendingAfter+=out.items.filter(g=>Z.missing(g).length).length;
   if(delta.fields.length||delta.absences.length){rows.push(delta);fc.fields+=delta.fields.length;fc.absences+=delta.absences.length;fc.affected+=new Set([...delta.fields,...delta.absences].map(f=>f.markerNode)).size;for(const f of delta.fields){byKind[f.kind]=(byKind[f.kind]||0)+1;const g=v.items.find(g=>g.markerNode===f.markerNode);byLanguage[g.language]=(byLanguage[g.language]||0)+1;if(f.kind==="strong"&&!["exact","normalized"].includes(f.lexicalState))fc.lexicalDiscrepancies++}}
   if(q.coordinates.includes("1SA.5.1")||q.coordinates.includes("GEN.2.4")){const coord=q.coordinates.includes("1SA.5.1")?"1SA.5.1":"GEN.2.4",wanted=coord==="1SA.5.1"?[6,7]:[10,11,12];for(const g of out.items.filter(g=>wanted.includes(g.marker)))controls.push({coordinate:coord,file:i,paragraph:p.ordinal,marker:g.marker,markerNode:g.markerNode,fields:g.fields.map(f=>({kind:f.kind,node:f.node,...(f.code?{code:f.code}:{})})),absence:Boolean(g.correction?.absence),missing:Z.missing(g),...(coord==="1SA.5.1"?{sourceEvidence:p.nodes.slice(g.markerNode,g.cluster.end+1).map(n=>({node:n.ordinal,lang:n.lang,role:n.role,text:n.text,sub:n.sub,sup:n.sup}))}:{})})}
  }
  if(hydrated!==qm.size||hydrated!==am.size||fc.markers!==mf.counts.markers)throw Error("Cobertura por archivo incompatible.");
  const obj={schema:"SN-BDA-09-COR-02-FRAGMENT-1",file:i,parent:c.correction.manifest.files[i].sha256,rows},rec=await save(c.key,prefix+"|"+i,obj);
  files.push({file:i,sha256:rec.digest,encryptedBytes:rec.blob.size,...fc});for(const [k,n] of Object.entries(fc))counts[k]+=n;counts.files++;counts.bytes+=rec.blob.size;$("progress").value=i+1;$("summary").textContent="Archivos: "+counts.files+"/188\nNuevos campos: "+counts.fields+"\nAusencias documentadas adicionales: "+counts.absences+"\nReservas pendientes: "+counts.pendingAfter;await new Promise(ok=>setTimeout(ok,0));
 }
 const ok=(c,m,code)=>controls.some(g=>g.coordinate===c&&g.marker===m&&!g.missing.length&&(code?g.fields.some(f=>f.code===code):g.absence&&!g.fields.some(f=>f.kind==="strong")));
 const checks={coverage:counts.files===188&&counts.markers===677840&&counts.paragraphs===119888&&counts.pendingBefore===77812,target:ok("1SA.5.1",6,null)&&ok("1SA.5.1",7,"H430"),gen24:ok("GEN.2.4",10,"H1992")&&ok("GEN.2.4",11,null)&&ok("GEN.2.4",12,"H3117"),noRegression:counts.pendingAfter<=counts.pendingBefore&&counts.documentaryPendingAfter<=counts.documentaryPendingBefore,fields:counts.fields===Object.values(byKind).reduce((s,n)=>s+n,0)};
 const manifest={schema:"SN-BDA-09-COR-02-MANIFEST-1",version:Z.VERSION,parent:c.correction.manifest.sourceHash,collection:c.o.m.id,counts,checks,files,byKind,byLanguage,controls:controls.map(({sourceEvidence,...g})=>g)};
 const accepted=Object.values(checks).every(Boolean);if(accepted)await save(c.key,prefix+"|manifest",manifest);
 report={...manifest,activatedLocally:accepted,controls:accepted?manifest.controls:controls,notes:["Solo asociaciones de nodos originales y ausencias documentadas; se preserva COR-01. No se inventan campos."]};$("download").disabled=false;status(accepted?"COR-02 consolidada. Abre el interlineal habitual y descarga el informe reducido.":"Validación pendiente: descarga el informe reducido; el lector anterior permanece intacto.");
}catch(e){status("No completado: "+e.message)}finally{V.lock();$("pass").value="";busy=false;$("run").disabled=false}};
$("download").onclick=()=>{if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="SN_BDA_09_COR_02_INFORME_RESUMIDO.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
})();