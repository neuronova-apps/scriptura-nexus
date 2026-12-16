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


let busy=false,stop=false,report=null,donor=null;const status=s=>$("status").textContent=s,guard=()=>{if(stop||!V.isUnlocked())throw Error("Operación cancelada o sesión cerrada.")};
const Z=SNBDA_COR015,enc=new TextEncoder(),dec=new TextDecoder("utf-8",{fatal:true});
async function saved(key,id,obj){
 const old=await T.read(id),digest=await T.hash(enc.encode(JSON.stringify(obj)));
 if(old){const data=await T.unseal(key,id,old);if(old.digest!==digest||JSON.stringify(data)!==JSON.stringify(obj))throw Error("Fragmento previo distinto; no se sobrescribe.");return old}
 const rec=await T.seal(key,id,obj);guard();await T.add(id,rec,guard);
 const back=await T.read(id);if(!back||back.digest!==digest||JSON.stringify(await T.unseal(key,id,back))!==JSON.stringify(obj))throw Error("No se verificó la persistencia del fragmento.");return back
}
$("cancel").onclick=()=>{stop=true;status("Cancelación solicitada.")};
$("run").onclick=async()=>{if(busy)return;busy=true;stop=false;report=null;$("run").disabled=true;$("cancel").disabled=false;$("download").disabled=true;$("progress").value=0;$("summary").textContent="";
try{
 const file=$("approved").files[0];if(!file)throw Error("Selecciona el JSON de cierre COR-01.4-R03 ya descargado.");
 if(file.size!==168946253)throw Error("Tamaño del informe aprobado incompatible.");
 const bytes=await file.arrayBuffer(),sourceHash=await T.hash(bytes);if(sourceHash!==Z.APPROVED)throw Error("La huella no coincide con el informe aprobado.");
 const d=JSON.parse(dec.decode(bytes));
 if(!(await V.inspect()).configured)throw Error("Recupera primero la biblioteca privada en este navegador.");
 if(!await S.resume(V,"documentos-locales-v1")){const pass=$("pass").value;if(!pass)throw Error("Introduce la frase documental existente.");await V.unlock(pass,"unlock")}
 $("pass").value="";guard();const c=await load(0);Z.verifyReport(d,c);
 const prefix=c.prefix+"|"+Z.VERSION+"|"+sourceHash,files=[],counts={files:0,markers:0,paragraphs:0,fields:0,absences:0,complements:0,references:0,reservations:0,reviews:0,bytes:0},controls=[];
 donor=await SNTO04.openReader(c.key,guard);
 const inventory=donor.list(),paths=new Map(inventory.map(x=>[x.path.replace(/\.gz$/,""),x.sha256]));
 for(const x of d.donorInventory)if(paths.get(x.path.replace(/\.gz$/,""))!==x.sha256)throw Error("Edición donante distinta del informe aprobado.");
 const bookCache=new Map(),originalCache=new Map();
 async function donorDetail(s){
  const edition=SNTO05.edition(s.edition),path=edition.dir+"/"+s.book+".json";if(paths.get(path)!==s.sha256)throw Error("Huella de edición donante incompatible: "+s.edition);
  const id=s.edition+"|"+s.book;let b=bookCache.get(id);if(!b){b=await SNTO05.load(donor,s.edition,s.book);bookCache.set(id,b);while(bookCache.size>4)bookCache.delete(bookCache.keys().next().value)}
  const rows=(b.chapters.get(s.chapter)||[]).filter(x=>x.verse===s.verse&&x.id===s.verseId);if(rows.length!==1||rows[0].omitted)throw Error("Referencia donante no disponible.");
  const row=rows[0],proj=SNTO06.project(row.text,row.tokens,{...edition,book:s.book,chapter:s.chapter,verse:s.verse}),token=proj.tokens[s.tokenIndex];if(!proj.aligned||proj.conflicts||!token)throw Error("Ocurrencia donante no verificable.");return SNTO06.tokenDetails(token)
 }
 async function materialize(f){
  if(f.method==="dictionary-headword-reference"){const s=f.sources.find(x=>x.edition==="Strong-ES"),e=c.dictionary.pack.entries[s?.code];if(e?.length!==1||!e[0].lemma.trim())throw Error("Referencia Strong incompatible.");return {...f,value:e[0].lemma}}
  if(f.method==="internal-repeated-anchored-context"){
   const values=[];for(const s of f.sources){if(c.o.m.files[s.file]?.sha256!==s.sha256)throw Error("Donante interno distinto.");let pp=originalCache.get(s.file);if(!pp){pp=E.capture(dec.decode(await P.original(c.key,c.blob,c.o,s.file)),document);originalCache.set(s.file,pp);while(originalCache.size>2)originalCache.delete(originalCache.keys().next().value)}const q=pp.find(x=>x.ordinal===s.paragraph),node=q?.nodes.find(x=>x.ordinal===(f.kind==="morph"?s.morphNode:f.kind==="lemma"?s.lemmaNode:s.node));if(!node?.text.trim())throw Error("Nodo donante interno ausente.");values.push(node.text.trim().normalize("NFC"))}
   if(new Set(values).size!==1)throw Error("Referencias internas discordantes.");return {...f,value:values[0]}
  }
  const values=[];for(const s of f.sources){const t=await donorDetail(s);if(f.kind==="strong"){if(t.links.length!==1||t.links[0]!==f.code)throw Error("Strong donante distinto.");values.push(f.code)}else if(f.kind==="morph"){if(t.system!==f.system||t.morph.length!==1)throw Error("Morfología donante distinta.");values.push(t.morph[0])}else if(f.kind==="surfaceTranslit"){if(!t.transliteration)throw Error("Transliteración donante ausente.");values.push(t.transliteration)}else throw Error("Campo complementario no admitido.")}
  if(!values.length||new Set(values.map(x=>x.normalize("NFC"))).size!==1)throw Error("Complementos discordantes.");return {...f,value:values[0]}
 }
 for(let i=0;i<188;i++){guard();status("Consolidando archivo "+(i+1)+" de 188…");const mf=c.manifest.files[i],af=c.audit.files[i],rf=d.files[i],raw=await P.original(c.key,c.blob,c.o,i),r=await T.read(c.prefix+"|"+i),a=await T.read(c.outPrefix+"|"+i);
 if(!r||!a||rf.file!==i||rf.originalSha256!==mf.originalSha256||rf.candidateSha256!==r.digest||rf.cotejoSha256!==a.digest||r.digest!==mf.candidateSha256||a.digest!==af.cotejoSha256||mf.originalSha256!==c.o.m.files[i].sha256||mf.originalBytes!==raw.length)throw Error("Identidad de archivo incompatible: "+i);
 const data=await T.unseal(c.key,c.prefix+"|"+i,r),audit=await T.unseal(c.key,c.outPrefix+"|"+i,a),parsed=E.capture(dec.decode(raw),document),qm=new Map(data.paragraphs.map(x=>[x.paragraph,x])),am=new Map(audit.results.map(x=>[x.paragraph,x])),rm=new Map(rf.locators.map(x=>[x.paragraph,x])),changes=[],fc={fields:0,absences:0,complements:0,references:0,reservations:0,reviews:0},seen=new Set();let markers=0,hydrated=0;
 if(rm.size!==rf.locators.length||qm.size!==data.paragraphs.length||am.size!==audit.results.length)throw Error("Párrafos duplicados.");
 for(const p of parsed){guard();if(!p.nodes.some(n=>n.role==="ordinal-marker"))continue;const q=qm.get(p.ordinal),aa=am.get(p.ordinal),v=W.hydrate(p,q,aa),loc=rm.get(p.ordinal);hydrated++;markers+=v.items.length;
 if(loc){if(JSON.stringify(loc.coordinates)!==JSON.stringify(q.coordinates))throw Error("Coordenada distinta.");seen.add(p.ordinal)}
 const actual=SNBDA_COR013R03.propose(p,v,(code,lemma)=>X.compare(code,lemma,c.dictionary.pack)),o=Z.reconcile(p,v,loc,actual);
 for(const g of o.changes){const values=[];for(const f of g.complements)values.push(await materialize(f));g.complements=values;
 if(q.coordinates.includes("GEN.2.4")&&[10,11,12].includes(v.items.find(x=>x.markerNode===g.markerNode)?.marker))controls.push({file:i,marker:v.items.find(x=>x.markerNode===g.markerNode).marker,fields:g.additions.map(x=>x.kind),strong:g.additions.find(x=>x.kind==="strong")?.code||null,absence:Boolean(g.absence)})}
 if(o.changes.length||o.reviews.length)changes.push(o);
 for(const [k,n] of Object.entries(o.counts))fc[k]+=n
 }
 if(hydrated!==qm.size||hydrated!==am.size||seen.size!==rm.size||markers!==rf.markers||parsed.length!==rf.paragraphs)throw Error("Conciliación por archivo incompleta.");
 const obj={schema:"SN-BDA-09-COR-01.5-FRAGMENT-1",file:i,sourceHash,originalSha256:rf.originalSha256,candidateSha256:r.digest,cotejoSha256:a.digest,changes,counts:fc},rec=await saved(c.key,prefix+"|"+i,obj);
 files.push({file:i,sha256:rec.digest,rawBytes:rec.rawBytes,encryptedBytes:rec.blob.size,markers,paragraphs:parsed.length,...fc});for(const [k,n] of Object.entries(fc))counts[k]+=n;counts.files++;counts.markers+=markers;counts.paragraphs+=parsed.length;counts.bytes+=rec.blob.size;
 $("progress").value=i+1;$("summary").textContent="Archivos: "+counts.files+"/188\nCampos documentales: "+counts.fields+"\nComplementos: "+counts.complements+"\nBytes cifrados: "+counts.bytes;await new Promise(ok=>setTimeout(ok,0))
 }
 const checks={files:counts.files===188,markers:counts.markers===677840,paragraphs:counts.paragraphs===119888,fields:counts.fields===488983,absences:counts.absences===97119,complements:counts.complements===1472,references:counts.references===344,reservations:counts.reservations===77812,reviews:counts.reviews===54520,gen24:controls.some(x=>x.marker===10&&x.strong==="H1992")&&controls.some(x=>x.marker===11&&x.absence)&&controls.some(x=>x.marker===12&&x.strong==="H3117")};
 if(!Object.values(checks).every(Boolean))throw Error("No se sella el manifiesto: controles incompletos.");
 const manifest={schema:"SN-BDA-09-COR-01.5-MANIFEST-1",version:Z.VERSION,sourceHash,collection:d.collection,manifestSha256:c.manifestHash,auditSha256:c.auditHash,counts,checks,files,controls,acceptedForActivation:false},rec=await saved(c.key,prefix+"|manifest",manifest);
 report={...manifest,manifestDigest:rec.digest,encryptedManifestBytes:rec.blob.size,localCandidatePersisted:true,readerChanged:false,notes:["Colección incremental cifrada; referencias complementarias separadas del original.","No activa el lector ni sincroniza dispositivos."]};
 $("download").disabled=false;status("Consolidación local completada. Descarga el informe resumido; el lector vigente no se ha modificado.");
}catch(e){status("No completado: "+e.message)}finally{donor?.close();donor=null;V.lock();$("pass").value="";busy=false;$("run").disabled=false;$("cancel").disabled=true}};
$("download").onclick=()=>{if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="SN_BDA_09_COR_01_5_INFORME_RESUMIDO.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
})();