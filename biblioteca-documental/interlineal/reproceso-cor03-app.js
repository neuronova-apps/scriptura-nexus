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




let busy=false,stop=false,report=null,detail=null;const status=s=>$("status").textContent=s,guard=()=>{if(stop||!V.isUnlocked())throw Error("Operación cancelada o sesión cerrada.")},Z=SNBDA_COR03,B=SNBDA_COR016,D=SNBDA_COR02,enc=new TextEncoder(),dec=new TextDecoder("utf-8",{fatal:true});
async function save(key,id,obj){const hash=await T.hash(enc.encode(JSON.stringify(obj))),old=await T.read(id);if(old){if(old.digest!==hash)throw Error("Fragmento distinto; no se sobrescribe.");await T.unseal(key,id,old);return old}const rec=await T.seal(key,id,obj);await T.add(id,rec,guard);const back=await T.read(id);if(!back||back.digest!==hash)throw Error("Persistencia no confirmada.");await T.unseal(key,id,back);return back}

const inc=(o,k,n=1)=>o[k]=(o[k]||0)+n;
$("cancel").onclick=()=>{stop=true};
$("run").onclick=async()=>{if(busy)return;busy=true;stop=false;report=detail=null;$("run").disabled=true;$("download").disabled=$("detail").disabled=true;$("progress").value=0;
try{
 if(!(await V.inspect()).configured)throw Error("Recupera primero tu biblioteca privada habitual.");
 if(!await S.resume(V,"documentos-locales-v1")){const pass=$("pass").value;if(!pass)throw Error("Introduce la frase documental existente.");await V.unlock(pass,"unlock")}
 $("pass").value="";const c=await load(0);c.correction=await B.open(c.key,c,T);c.cor02=await D.open(c.key,c,T);if(!c.cor02)throw Error("Falta COR-02 en este dispositivo.");
 const parent=await T.read(c.cor02.prefix+"|manifest"),prefix=Z.prefix(c),compare=(code,lemma)=>X.compare(code,lemma,c.dictionary.pack),files=[],byKind={},byLanguage={},byChapter={},byReason={},nodeClasses={},coords=new Set(c.rows.flatMap(r=>r.coords)),seenCoords=new Set(),controls=[],pendingList=[];
 const counts={files:0,markers:0,paragraphs:0,pendingBefore:0,pendingAfter:0,documentaryPendingBefore:0,documentaryPendingAfter:0,actualMissingBefore:0,actualMissingAfter:0,actualUnresolvedBefore:0,fields:0,absences:0,affected:0,assignedBefore:0,assignedAfter:0,reservedBefore:0,reservedAfter:0,unmarkedLinguistic:0,bytes:0};
 for(let i=0;i<188;i++){guard();status("Cotejando documento "+(i+1)+"/188");const mf=c.manifest.files[i],af=c.audit.files[i],raw=await P.original(c.key,c.blob,c.o,i),r=await T.read(c.prefix+"|"+i),a=await T.read(c.outPrefix+"|"+i);
 if(!r||!a||r.digest!==mf.candidateSha256||a.digest!==af.cotejoSha256||mf.originalSha256!==c.o.m.files[i].sha256||mf.originalBytes!==raw.length)throw Error("Original o cotejo distinto: "+i);
 const data=await T.unseal(c.key,c.prefix+"|"+i,r),audit=await T.unseal(c.key,c.outPrefix+"|"+i,a),base=await B.fragment(c.key,c,i,T),delta2=await D.fragment(c.key,c,i,T),parsed=E.capture(dec.decode(raw),document),qm=new Map(data.paragraphs.map(x=>[x.paragraph,x])),am=new Map(audit.results.map(x=>[x.paragraph,x])),rows=[],inventory=[],fc={markers:0,paragraphs:parsed.length,pendingBefore:0,pendingAfter:0,documentaryPendingBefore:0,documentaryPendingAfter:0,actualMissingBefore:0,actualMissingAfter:0,actualUnresolvedBefore:0,fields:0,absences:0,affected:0,assignedBefore:0,assignedAfter:0,reservedBefore:0,reservedAfter:0,unmarkedLinguistic:0};let hydrated=0;
 for(const p of parsed){guard();if(!p.nodes.some(n=>n.role==="ordinal-marker")){const ns=p.nodes.filter(n=>["original-script-candidate","linguistic-field-unresolved"].includes(n.role)&&n.text.trim());fc.unmarkedLinguistic+=ns.length;if(ns.length)inventory.push({paragraph:p.ordinal,coordinates:[],unmarked:ns.map(n=>[n.ordinal,Z.nodeClass(n)])});continue}
  const q=qm.get(p.ordinal),v=D.apply(p,B.apply(p,W.hydrate(p,q,am.get(p.ordinal)),base.get(p.ordinal),compare),delta2.get(p.ordinal),compare);hydrated++;fc.markers+=v.items.length;
  const delta=Z.propose(p,v,compare),out=Z.apply(p,v,delta,compare,false),inv=Z.inventory(p,out,q.coordinates,delta);
  for(const coord of q.coordinates){seenCoords.add(coord)}
  fc.pendingBefore+=v.items.filter(g=>g.correction?.reservation).length;fc.pendingAfter+=out.items.filter(g=>Z.unresolved(g).length).length;
  fc.documentaryPendingBefore+=v.items.filter(g=>D.missing(g).length).length;fc.documentaryPendingAfter+=out.items.filter(g=>Z.missing(g).length).length;
  fc.actualUnresolvedBefore+=v.items.filter(g=>Z.unresolved(g).length).length;fc.actualMissingBefore+=v.items.filter(g=>Z.missing(g).length).length;fc.actualMissingAfter+=inv.pending.length;
  const prev=v.items.reduce((s,g)=>s+g.fields.length,0);fc.assignedBefore+=prev;fc.assignedAfter+=inv.assigned;fc.reservedBefore+=v.reserves.length;fc.reservedAfter+=out.reserves.length;
  if(out.items.length!==v.items.length||out.items.some((g,j)=>g.markerNode!==v.items[j].markerNode||!v.items[j].fields.every((f,k)=>JSON.stringify(f)===JSON.stringify(g.fields[k]))||v.items[j].correction?.absence&&!g.correction?.absence)||inv.assigned-prev!==delta.fields.length||v.reserves.length-out.reserves.length!==delta.fields.length)throw Error("Regresión de datos originales.");
  if(delta.fields.length||delta.absences.length){rows.push(delta);fc.fields+=delta.fields.length;fc.absences+=delta.absences.length;fc.affected+=new Set([...delta.fields,...delta.absences].map(f=>f.markerNode)).size;for(const f of delta.fields){inc(byKind,f.kind);inc(byLanguage,v.items.find(g=>g.markerNode===f.markerNode).language)}}
  if(inv.pending.length||inv.reserves.length)inventory.push(inv);
  for(const [k,n] of Object.entries(inv.counts))inc(nodeClasses,k,n);
  for(const item of inv.pending){inc(byReason,item.reason);pendingList.push([i,p.ordinal,q.coordinates,item.marker,item.markerNode,item.language,item.missing,item.unresolved,item.reason]);}
  const chapterKeys=[...new Set(q.coordinates.map(x=>x.split(".").slice(0,2).join(".")))];if(!chapterKeys.length)chapterKeys.push("SIN_COORDENADA");
  for(const k of chapterKeys){const z=byChapter[k]||(byChapter[k]={markers:0,newFields:0,pending:0,documentaryPending:0});z.markers+=v.items.length;z.newFields+=delta.fields.length;z.pending+=out.items.filter(g=>Z.unresolved(g).length).length;z.documentaryPending+=inv.pending.length}
  for(const coord of ["GEN.2.4","1SA.5.1","HEB.1.1"]){if(!q.coordinates.includes(coord))continue;const wanted=coord==="GEN.2.4"?[10,11,12]:coord==="1SA.5.1"?[6,7]:[5,6,7];for(const g of out.items.filter(x=>wanted.includes(x.marker)))controls.push({coordinate:coord,marker:g.marker,markerNode:g.markerNode,codes:g.fields.filter(f=>f.kind==="strong").map(f=>f.code),absence:Boolean(g.correction?.absence),missing:Z.missing(g)})}
 }
 if(hydrated!==qm.size||hydrated!==am.size||fc.markers!==c.cor02.manifest.files[i].markers||fc.pendingBefore!==c.cor02.manifest.files[i].pendingAfter||fc.assignedAfter-fc.assignedBefore!==fc.fields||fc.reservedBefore-fc.reservedAfter!==fc.fields)throw Error("Conciliación por archivo incompatible.");
 const obj={schema:"SN-BDA-09-COR-03-FRAGMENT-1",file:i,parent:c.cor02.manifest.files[i].sha256,rows,inventory},rec=await save(c.key,prefix+"|"+i,obj);files.push({file:i,sha256:rec.digest,encryptedBytes:rec.blob.size,...fc});for(const [k,n] of Object.entries(fc))counts[k]+=n;counts.files++;counts.bytes+=rec.blob.size;
 $("progress").value=i+1;$("summary").textContent="Archivos: "+counts.files+"/188\nNuevos campos: "+counts.fields+"\nMarcadores aún pendientes: "+counts.pendingAfter+"\nNodos reservados clasificados: "+counts.reservedAfter;await new Promise(ok=>setTimeout(ok,0))
 }
 const ok=(c,m,code)=>controls.some(g=>g.coordinate===c&&g.marker===m&&(code?g.codes.includes(code):g.absence&&!g.codes.length));
 const checks={coverage:counts.files===188&&counts.markers===677840&&counts.paragraphs===119888&&counts.pendingBefore===30366&&counts.documentaryPendingBefore===30595,conservation:counts.assignedAfter-counts.assignedBefore===counts.fields&&counts.reservedBefore-counts.reservedAfter===counts.fields,fieldTotals:counts.fields===Object.values(byKind).reduce((s,n)=>s+n,0),pendingInventory:pendingList.length===counts.actualMissingAfter,classifiedNodes:counts.reservedAfter===Object.values(nodeClasses).reduce((s,n)=>s+n,0),noRegression:counts.pendingAfter<=counts.actualUnresolvedBefore&&counts.actualMissingAfter<=counts.actualMissingBefore,catalogue:coords.size===31005&&[...seenCoords].every(x=>coords.has(x)),gen24:ok("GEN.2.4",10,"H1992")&&ok("GEN.2.4",11,null)&&ok("GEN.2.4",12,"H3117"),samuel:ok("1SA.5.1",6,null)&&ok("1SA.5.1",7,"H430"),hebrews:ok("HEB.1.1",5,"G3588")&&ok("HEB.1.1",6,"G2316")&&ok("HEB.1.1",7,"G2980")};
 const manifest={schema:"SN-BDA-09-COR-03-MANIFEST-1",version:Z.VERSION,parentDigest:parent.digest,collection:c.o.m.id,counts,checks,files,byKind,byLanguage,nodeClasses,byReason,byChapter,catalogue:{coordinates:coords.size,withMarkers:seenCoords.size,withoutMarkers:[...coords].filter(x=>!seenCoords.has(x)),uncataloguedBlocks:c.rows.filter(r=>!r.coords.length).length},controls,limitations:["Los capítulos compartidos por un mismo párrafo pueden contar una aparición en más de un capítulo; los totales globales no se duplican.","Nodos residuales clasificados por forma y rol, no declarados automáticamente ausencias legítimas.","El cotejo de nodos no certifica por sí solo la semántica ni todas las asociaciones previas."]};
 const accepted=Object.values(checks).every(Boolean);if(accepted)await save(c.key,prefix+"|manifest",manifest);report={...manifest,activatedLocally:accepted};detail={schema:"SN-BDA-09-COR-03-PENDING-1",columns:["file","paragraph","coordinates","marker","markerNode","language","missingDocumentary","unresolved","reason"],rows:pendingList};$("download").disabled=$("detail").disabled=false;status(accepted?"COR-03 consolidada. Descarga el informe reducido y abre el lector.":"Controles pendientes. Descarga el informe; COR-02 permanece activa.");
}catch(e){status("No completado: "+e.message)}finally{V.lock();$("pass").value="";busy=false;$("run").disabled=false}};
function dl(data,name){if(!data)return;const url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
$("download").onclick=()=>dl(report,"SN_BDA_09_COR_03_INFORME_RESUMIDO.json");$("detail").onclick=()=>dl(detail,"SN_BDA_09_COR_03_INVENTARIO_PENDIENTES.json");
})();