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



const inc=Z.inc;
$("cancel").onclick=()=>{stop=true};
$("run").onclick=async()=>{if(busy)return;busy=true;stop=false;report=null;$("run").disabled=$("download").disabled=true;$("progress").value=0;let donorReader=null,aux=null;
try{
 if(!(await V.inspect()).configured)throw Error("Recupera primero tu biblioteca privada habitual.");
 if(!await S.resume(V,"documentos-locales-v1")){const pass=$("pass").value;if(!pass)throw Error("Introduce la frase documental existente.");await V.unlock(pass,"unlock")}
 $("pass").value="";const c=await load(0);c.correction=await B.open(c.key,c,T);c.cor02=await D.open(c.key,c,T);c.cor03=await H.open(c.key,c,T);if(!c.cor03)throw Error("Falta COR-03 consolidada.");
 const parentId=c.cor03.prefix+"|"+F.VERSION,pr=await T.read(parentId+"|manifest");if(!pr)throw Error("Falta el inventario local COR-04.1.");
 const parent=await T.unseal(c.key,parentId+"|manifest",pr);if(parent.schema!=="SN-BDA-09-COR-04.1-MANIFEST-1"||parent.parentDigest!==c.cor03.digest||parent.collection!==c.o.m.id||parent.files.length!==188||!Object.values(parent.checks).every(x=>x===true)||parent.counts.missingFields!==34587)throw Error("Inventario COR-04.1 incompatible.");
 const prefix=parentId+"|"+pr.digest+"|"+Z.VERSION,compare=(code,lemma)=>X.compare(code,lemma,c.dictionary.pack),key=SNBDA_COR014.key,targets=new Set(),index=new Map(),files=[],byKind={},byStatus={},byReason={},byLanguage={},byEdition={},counts={files:0,markers:0,paragraphs:0,fields:0,unresolvedBefore:0,documentary:0,documentaryNodes:0,complement:0,preserved:0,reserved:0,newlyCovered:0,unresolvedAfter:0,donorKeys:0,conflictingKeys:0,bytes:0};
 donorReader=await SNTO04.openReader(c.key,guard);aux=await Z.witnesses(donorReader,SNTO05,SNTO06,SNBDA_COR014R02,key,guard);
 async function eachFile(i,fn){
  guard();const mf=c.manifest.files[i],af=c.audit.files[i],raw=await P.original(c.key,c.blob,c.o,i),r=await T.read(c.prefix+"|"+i),a=await T.read(c.outPrefix+"|"+i);
  if(!r||!a||r.digest!==mf.candidateSha256||a.digest!==af.cotejoSha256||mf.originalSha256!==c.o.m.files[i].sha256||mf.originalBytes!==raw.length)throw Error("Original o cotejo distinto: "+i);
  const data=await T.unseal(c.key,c.prefix+"|"+i,r),audit=await T.unseal(c.key,c.outPrefix+"|"+i,a),b=await B.fragment(c.key,c,i,T),d=await D.fragment(c.key,c,i,T),h=await H.fragment(c.key,c,i,T),parsed=E.capture(dec.decode(raw),document),qm=new Map(data.paragraphs.map(x=>[x.paragraph,x])),am=new Map(audit.results.map(x=>[x.paragraph,x]));let total=0,hydrated=0;
  for(const p of parsed){guard();if(!p.nodes.some(n=>n.role==="ordinal-marker"))continue;const q=qm.get(p.ordinal),v=H.apply(p,D.apply(p,B.apply(p,W.hydrate(p,q,am.get(p.ordinal)),b.get(p.ordinal),compare),d.get(p.ordinal),compare),h.get(p.ordinal),compare);total+=v.items.length;hydrated++;await fn(p,v,q.coordinates)}
  if(hydrated!==qm.size||hydrated!==am.size||total!==c.cor03.manifest.files[i].markers)throw Error("Cobertura incompatible en archivo "+i);
  return {markers:total,paragraphs:parsed.length}
 }

 async function inventory(i){const id=parentId+"|"+i,rec=await T.read(id);if(!rec||rec.digest!==parent.files[i].sha256)throw Error("Fragmento COR-04.1 incompatible: "+i);const m=await T.unseal(c.key,id,rec);if(m.schema!=="SN-BDA-09-COR-04.1-FRAGMENT-1"||m.file!==i||m.parent!==c.cor03.manifest.files[i].sha256)throw Error("Identidad de inventario incompatible.");const rows=new Map(m.rows.map(r=>[r.paragraph,r]));if(rows.size!==m.rows.length)throw Error("Párrafo repetido.");return rows}
 for(let i=0;i<188;i++){status("1/3 · Identificando formas y lemas · "+(i+1)+"/188");await eachFile(i,(p,v,coords)=>{for(const g of v.items)for(const kind of H.missing(g).filter(x=>Z.kinds.includes(x))){const k=Z.anchor(g,kind,key);if(k)targets.add(k)}});$("progress").value=i+1;await new Promise(ok=>setTimeout(ok,0))}
 for(let i=0;i<188;i++){status("2/3 · Cotejo de testimonios internos · "+(i+1)+"/188");await eachFile(i,(p,v,coords)=>{if(coords.length!==1)return;for(const g of v.items)for(const kind of Z.kinds){if(!g.fields.some(f=>f.kind===kind))continue;const k=Z.anchor(g,kind,key);if(targets.has(k))Z.observe(index,k,g,kind,{file:i,paragraph:p.ordinal,coordinates:coords})}});$("progress").value=188+i+1;await new Promise(ok=>setTimeout(ok,0))}
 counts.donorKeys=index.size;counts.conflictingKeys=[...index.values()].filter(x=>x.conflict).length;
 for(let i=0;i<188;i++){status("3/3 · Recuperación y cotejo auxiliar · "+(i+1)+"/188");const iv=await inventory(i),rows=[],fc={fields:0,unresolvedBefore:0,documentary:0,documentaryNodes:0,complement:0,preserved:0,reserved:0,newlyCovered:0,unresolvedAfter:0};let consumed=0;
 const coverage=await eachFile(i,async(p,v,coords)=>{const pending=v.items.flatMap(g=>H.missing(g).filter(k=>Z.kinds.includes(k)).map(kind=>({g,kind}))),r=iv.get(p.ordinal);if(!pending.length)return;
  if(!r||JSON.stringify(r.coordinates)!==JSON.stringify(coords))throw Error("Párrafo pendiente sin inventario conciliado.");
  const wanted=r.fields.filter(f=>Z.kinds.includes(f.kind)),map=new Map(wanted.map(f=>[f.markerNode+"|"+f.kind,f]));if(map.size!==pending.length||wanted.length!==pending.length)throw Error("Campos de transliteración incompatibles.");
  const work=pending.map(({g,kind})=>{const r=map.get(g.markerNode+"|"+kind);if(!r||r.stillUnresolved!==H.unresolved(g).includes(kind))throw Error("Reserva COR-04.1 incompatible.");return {g,r,internal:Z.internal(index,Z.anchor(g,kind,key),coords)}});
  // Inspect the auxiliary editions even when internal evidence is available.
  // Only corroborated, uniquely aligned occurrences can supply a transcription.
  const ws=await aux.evaluate(v,coords),out=work.map(x=>Z.decide(p,v,x.g,x.r,x.internal,Z.external(Z.target(x.g),x.r.kind,ws.get(x.g.markerNode)||[],key,compare)));
  const claims=new Map();for(const x of out.filter(x=>x.status==="documentary"))for(const n of x.nodes)claims.set(n,(claims.get(n)||0)+1);
  for(let j=0;j<out.length;j++){let x=out[j];if(x.status==="documentary"&&x.nodes.some(n=>claims.get(n)>1)){const {nodes,fields,sources,structuralWitnesses,...base}=x;x=out[j]={...base,status:"reserved",reason:"nodo-compartido-en-candidatos"}}
   fc.fields++;if(!x.previouslyCovered)fc.unresolvedBefore++;fc[x.status]++;if(x.status==="documentary")fc.documentaryNodes+=x.nodes.length;if(!x.previouslyCovered&&["documentary","complement"].includes(x.status))fc.newlyCovered++;if(!x.previouslyCovered&&!["documentary","complement"].includes(x.status))fc.unresolvedAfter++;
   inc(byKind,x.kind+"|"+x.status);inc(byStatus,x.status);inc(byReason,x.reason);inc(byLanguage,x.language+"|"+x.status);for(const s of x.sources||[])inc(byEdition,s.edition)
  }
  consumed+=wanted.length;rows.push({paragraph:p.ordinal,coordinates:coords,fields:out})
 });
 const expected=[...iv.values()].reduce((s,r)=>s+r.fields.filter(x=>Z.kinds.includes(x.kind)).length,0);if(consumed!==expected||fc.fields!==expected||fc.unresolvedBefore-fc.newlyCovered!==fc.unresolvedAfter)throw Error("Inventario residual no conciliado.");
 const obj={schema:"SN-BDA-09-COR-04.2-FRAGMENT-1",file:i,parent:parent.files[i].sha256,rows},rec=await save(c.key,prefix+"|"+i,obj);files.push({file:i,sha256:rec.digest,encryptedBytes:rec.blob.size,...coverage,...fc});counts.files++;counts.markers+=coverage.markers;counts.paragraphs+=coverage.paragraphs;counts.bytes+=rec.blob.size;for(const [k,n] of Object.entries(fc))counts[k]+=n;
 $("progress").value=376+i+1;$("summary").textContent="Campos examinados: "+counts.fields+"\nRecuperaciones documentales verificadas: "+counts.documentary+"\nComplementos verificados: "+counts.complement+"\nCampos aún sin resolver: "+counts.unresolvedAfter;await new Promise(ok=>setTimeout(ok,0))
 }
 const checks={coverage:counts.files===188&&counts.markers===677840&&counts.paragraphs===119888,baseline:counts.fields===parent.byKind.surfaceTranslit+parent.byKind.lemmaTranslit&&counts.fields===15320,classification:counts.fields===counts.documentary+counts.complement+counts.preserved+counts.reserved,conservation:counts.unresolvedBefore-counts.newlyCovered===counts.unresolvedAfter,byKind:counts.fields===Object.values(byKind).reduce((s,n)=>s+n,0),parentPreserved:(await T.read(parentId+"|manifest")).digest===pr.digest&&(await T.read(c.cor03.prefix+"|manifest")).digest===c.cor03.digest};
 const m={schema:"SN-BDA-09-COR-04.2-MANIFEST-1",version:Z.VERSION,collection:c.o.m.id,parentDigest:pr.digest,cor03Digest:c.cor03.digest,counts,checks,files,byKind,byStatus,byReason,byLanguage,byEdition,alignmentModes:aux.stats,targetKeys:targets.size,limitations:["Las propuestas documentales y complementos se guardan cifrados; todavía no se aplican al lector.","No se sustituye ninguna transliteración existente ni se altera el texto original.","La LXX no es donante de transliteraciones hebreas/arameas; queda reservada al contraste textual posterior.","Las diferencias entre sistemas de transliteración se conservan; no se exige identidad de convención entre una edición auxiliar y un testimonio interno.","Los campos no corroborados siguen pendientes."]};
 const accepted=Object.values(checks).every(Boolean);if(accepted)await save(c.key,prefix+"|manifest",m);report={...m,consolidated:accepted,readerChanged:false};$("download").disabled=false;status(accepted?"COR-04.2 consolidada como candidata. Descarga el informe.":"Controles pendientes. Descarga el informe.");
}catch(e){status("No completado: "+e.message)}finally{aux?.close();donorReader?.close();V.lock();$("pass").value="";busy=false;$("run").disabled=false}};
$("download").onclick=()=>{if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="SN_BDA_09_COR_04_2_INFORME_TRANSLITERACIONES.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
})();