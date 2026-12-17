"use strict";
(function(){
const $=id=>document.getElementById(id),V=SNPBibleVault("documentos-locales-v1"),S=SNBDASession,P=SNBDA09Custody,E=SNBDA09Profile,C=SNBDA09IndexCache,M=SNBDA09Catalog,X=SNBDA09Cross,R=SNBDA0963,T=SNBDA0963Store,Q=SNBDA0964,U=SNBDA09View,W=SNBDA0965;

const bhash="19847fdb64e0c2b2b659802e910a6ba3c8b9c017115d2e94ea4369d2b3e2bef6";
async function load(m){guard(m);const key=V.sessionKey(),blob=await P.read();if(!blob)throw Error("Originales locales no disponibles.");const o=await P.open(key,blob),sealed=await C.read(o.m.id+"|09.3-index-3");if(!sealed)throw Error("Catálogo local no disponible.");const rows=await C.unseal(key,o.m.id+"|09.3-index-3",sealed);guard(m);
const ch=await T.hash(new TextEncoder().encode(JSON.stringify(rows))),prefix=o.m.id+"|"+ch+"|"+R.VERSION,mr=await T.read(prefix+"|manifest");if(!mr)throw Error("Falta la colección 09.6.3 en este navegador. Usa Recuperar interlineal privado; no repitas el procesamiento.");const manifest=await T.unseal(key,prefix+"|manifest",mr);
if(manifest.schema!==R.REPORT||manifest.engine!==R.ENGINE||manifest.catalogHash!==ch||manifest.files.length!==188||!Object.values(manifest.checks).every(Boolean))throw Error("Manifiesto candidato incompatible.");
const dictionary=(await SNBDA110Compat.read(key,prefix,T))||await X.readDictionary(key,SNStrongES.validate,()=>guard(m)),outPrefix=prefix+"|"+Q.VERSION+"|"+mr.digest+"|"+dictionary.identity.sha256+"|"+bhash,qr=await T.read(outPrefix+"|manifest");if(!qr)throw Error("Falta el cotejo 09.6.4 correspondiente al diccionario local.");const audit=await T.unseal(key,outPrefix+"|manifest",qr);guard(m);
if(audit.schema!==Q.REPORT||audit.collection!==o.m.id||audit.catalogHash!==ch||audit.sourceManifestSha256!==mr.digest||audit.dictionary.sha256!==dictionary.identity.sha256||audit.files.length!==188||!Object.values(audit.checks).every(Boolean)||audit.counts.resolutionProposals!==0||audit.counts.coordinateProposedMarkers!==0)throw Error("Cotejo no coincide con la línea aceptada.");
return {key,blob,o,rows,ch,prefix,outPrefix,manifest,audit,dictionary,manifestHash:mr.digest,auditHash:qr.digest};
}






const A=SNBDA_COR0522,L=SNBDA_COR032,K=SNBDA_COR0521,B=SNBDA_COR016,D=SNBDA_COR02,H=SNBDA_COR03,Z=SNBDA_COR042;
const BIBLE=SNPBibleVault("biblioteca-local"),enc=new TextEncoder(),dec=new TextDecoder("utf-8",{fatal:true});
let busy=false,stop=false,review=null,report=null;
const status=s=>$("status").textContent=s,guard=()=>{if(stop||!V.isUnlocked())throw Error("Operación cancelada o sesión cerrada.")};
const add=(p,t,s)=>{const e=document.createElement(t);e.textContent=s;p.append(e);return e};
function unpackReference(data){
 const bytes=data instanceof Uint8Array?data:data instanceof ArrayBuffer?new Uint8Array(data):ArrayBuffer.isView(data)?new Uint8Array(data.buffer,data.byteOffset,data.byteLength):null;
 if(!bytes||bytes.length<5)throw Error("Paquete LBLA incompleto.");
 const n=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength).getUint32(0);
 if(n<1||n>=bytes.length-4)throw Error("Cabecera LBLA inválida.");
 const header=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes.subarray(4,4+n)));
 if(header?.code!=="LBLA")throw Error("El paquete no corresponde a LBLA.");
 return {code:header.code,raw:bytes.subarray(4+n)};
}

async function reference(pass){try{
 if(!BIBLE.isUnlocked()&&!await S.resume(BIBLE,"biblioteca-local")){if(!pass)throw Error("Se necesita acceso a LBLA 89.");await BIBLE.unlock(pass,"unlock")}
 guard();const entry=(await BIBLE.inspect()).entries.find(x=>x.id==="LBLA");if(!entry)throw Error("LBLA no disponible.");
 const pack=unpackReference(await BIBLE.get("LBLA",entry.bytes));A.ensure(await P.sha(pack.raw)===A.REFERENCE,"Referencia LBLA 89 distinta.");
 const raw=JSON.parse(dec.decode(pack.raw));return {raw,ref:M.refIndex(raw)}
}finally{BIBLE.lock()}}
function spanishRef(raw,coordinate){for(const b of raw.books)for(const c of b.chapters)for(const v of c.items){if(v.type==="verse"&&v.verse_numbers.length===1&&c.usfm+"."+String(v.verse_numbers[0])===coordinate)return v.lines.join(" ")}throw Error("Versículo de referencia no individual.")}
async function context(pass){if(!(await V.inspect()).configured)throw Error("Recupera primero el interlineal privado.");
 if(!await S.resume(V,"documentos-locales-v1")){if(!pass)throw Error("Introduce la frase documental existente.");await V.unlock(pass,"unlock")}
 const c=await load(0);c.correction=await B.open(c.key,c,T);c.cor02=await D.open(c.key,c,T);c.cor03=await H.open(c.key,c,T);
 return {c,b:await A.baseline(c.key,c,T,P,C)}
}
async function stage(c,b){
 const binding=c.o.m.id+A.STAGE,blob=await C.read(binding);if(!blob)throw Error("Falta COR-05.2.1 en este navegador. Aplica esa intervención primero.");
 const o=await C.unseal(c.key,binding,blob);await A.apply(P,c,b,o);return o
}
async function original(c,b,e){
 guard();const i=e.file,mf=c.manifest.files[i],af=c.audit.files[i],raw=await P.original(c.key,c.blob,c.o,i);
 A.ensure(await P.sha(raw)===e.originalSha256&&mf.originalSha256===e.originalSha256&&b.unified.files[i].sourceSha256===e.originalSha256,"Fuente original distinta.");
 const ur=await T.read(b.unifiedId+"|"+i);A.ensure(ur?.digest===b.unified.files[i].sha256,"Fragmento unificado ausente o distinto.");await T.unseal(c.key,b.unifiedId+"|"+i,ur);
 const rr=await T.read(c.prefix+"|"+i),ar=await T.read(c.outPrefix+"|"+i);
 A.ensure(rr?.digest===mf.candidateSha256&&ar?.digest===af.cotejoSha256,"Candidato o cotejo anterior distinto.");
 const data=await T.unseal(c.key,c.prefix+"|"+i,rr),audit=await T.unseal(c.key,c.outPrefix+"|"+i,ar);
 const parsed=E.capture(dec.decode(raw),document),ps=parsed.slice(e.start,e.end+1),q=new Map(data.paragraphs.map(x=>[x.paragraph,x])),a=new Map(audit.results.map(x=>[x.paragraph,x]));
 const bb=await B.fragment(c.key,c,i,T),dd=await D.fragment(c.key,c,i,T),hh=await H.fragment(c.key,c,i,T),compare=(code,lemma)=>X.compare(code,lemma,c.dictionary.pack),items=[];
 const rawLoc=ps.flatMap(p=>p.markers.filter(z=>z.role==="ordinal-marker").map(z=>[p.ordinal,z.ordinal]));
 A.ensure(A.equal(rawLoc,e.markerLocations),"Marcadores originales distintos.");
 for(const p of ps){if(!p.markers.some(z=>z.role==="ordinal-marker"))continue;
  A.ensure(q.has(p.ordinal)&&a.has(p.ordinal)&&q.get(p.ordinal).coordinates.length===0,"Párrafo no está en reserva original.");
  const v=H.apply(p,D.apply(p,B.apply(p,W.hydrate(p,q.get(p.ordinal),a.get(p.ordinal)),bb.get(p.ordinal),compare),dd.get(p.ordinal),compare),hh.get(p.ordinal),compare);
  for(const g of v.items)items.push({paragraph:p.ordinal,number:g.marker,...Z.target(g),fields:g.fields.map(f=>({kind:f.kind,text:f.text,code:f.code||""}))})
 }
 A.ensure(items.length===e.groups&&A.equal(items.map(g=>[g.paragraph,g.markerNode]),e.markerLocations)&&A.equal(items.map(g=>g.number),e.markerNumbers),"Grupos reconstruidos distintos.");
 const block=M.blocks(parsed).find(r=>r.start===e.start&&r.end===e.end);
 const text=block?block.text:ps.map(p=>p.nodes.map(M.spanish).join("")).join(" ");
 const rawForms=ps.flatMap(p=>p.nodes.filter(n=>n.role==="original-script-candidate").map(n=>n.text));
 return {items,text,rawForms}
}
async function witnesses(reader,e,o){
 const [book,ch,vs]=e.coordinate.split("."),eds=book==="SNG"?["TAHOT","HEB_OT_PLUS","GRK_OT_PLUS"]:["TAGNT","GRK_NT_WH_PLUS"],paths=new Map(reader.list().map(x=>[x.path.replace(/\.gz$/,""),x.sha256]));
 const result=[];for(const ed of eds){guard();const edition=SNTO05.edition(ed),prior=e.evidence.witnesses.find(x=>x.edition===ed&&x.coordinate===e.coordinate),hash=paths.get(edition.dir+"/"+book+".json");
  A.ensure(prior&&hash&&hash===prior.sha256,"Testimonio original distinto: "+ed);
  const b=await SNTO05.load(reader,ed,book),rs=(b.chapters.get(ch)||[]).filter(x=>x.verse===vs);A.ensure(rs.length===1&&!rs[0].omitted,"Testimonio no disponible: "+ed);
  const row=rs[0],projection=SNTO06.project(row.text,row.tokens,{...edition,book,chapter:ch,verse:vs});
  let check={state:"manual-review"};
  if(book!=="SNG"){A.ensure(projection.aligned&&!projection.conflicts,"Proyección griega no verificable.");
   check=K.streamCheck([...o.items].sort((a,b)=>a.number-b.number),projection.tokens,"grc",SNTO06,SNBDA_COR014R02);
   A.ensure(check.state==="complete-anchored"&&check.aligned===e.groups&&check.strongMatches===e.groups,"Correspondencia griega o Strong incompleta: "+ed);
  }
  result.push({edition:ed,text:typeof row.text==="string"?row.text:row.tokens.map(t=>SNTO06.surface(t)).join(" "),check})
 }return result
}
function render(entry,source,ref,ws){
 const panel=add($("review"),"section",""),heading=add(panel,"h2",entry.coordinate+" · "+entry.groups+" marcadores");heading.id="coord-"+entry.coordinate;
 add(panel,"h3","Interlineal original (español)");add(panel,"p",source.text);
 add(panel,"h3","LBLA 89 (referencia)");add(panel,"p",ref);
 add(panel,"h3","Formas originales del documento");const raw=add(panel,"p",source.rawForms.join(" · "));raw.dir="auto";
 const list=add(panel,"ol","");for(const x of [...source.items].sort((a,b)=>a.number-b.number)){const li=add(list,"li","Marcador "+x.number+" · "+(x.surface||"forma no clasificada")+" · "+(x.lemma||"lema no clasificado")+" · "+x.codes.join(", "));li.dir="auto"}
 for(const w of ws){add(panel,"h3",w.edition+(w.check.state==="complete-anchored"?" · secuencia original y Strong coinciden":" · cotejo manual"));const p=add(panel,"p",w.text);p.dir="auto"}
 if(entry.coordinate==="SNG.3.1")add(panel,"p","Coincidencia española normalizada; los dos testimonios hebreos no aportaron una alineación automática concluyente. No confundir la comprobación de coordenada con una certificación palabra por palabra.");
 else add(panel,"p","Los dos testimonios griegos conservan la secuencia y los códigos Strong. El español no coincide literalmente: verifica que el sentido sea el mismo.");
}
const confirmationNames={"SNG.3.1":"Cantares 3:1","MAT.24.11":"Mateo 24:11","HEB.3.14":"Hebreos 3:14"};
function allApproved(){return !!review&&review.items.length===3&&review.items.every(x=>x.approved===true)}
function refreshConfirmations(){
 const panel=$("confirmations"),group=$("confirmButtons");
 group.replaceChildren();panel.hidden=!review;
 if(review){
  const count=review.items.filter(x=>x.approved===true).length;
  $("confirmCount").textContent=count+" de 3 versículos confirmados"+(count===3?". Ya puedes guardar y activar.":". Confirma los que faltan.");
  for(const item of review.items){
   const name=confirmationNames[item.coordinate]||item.coordinate;
   const button=add(group,"button",(item.approved?"Confirmado: ":"Confirmar ")+name);button.type="button";button.disabled=busy;
   button.setAttribute("aria-pressed",String(item.approved));button.onclick=()=>{if(busy||!review||!review.items.includes(item))return;item.approved=!item.approved;refreshConfirmations()};
  }
 }
 $("activate").disabled=busy||!allApproved();
}
async function reviewAll(c,b,overlay,pass){
 const {raw,ref}=await reference(pass);const reader=await SNTO04.openReader(c.key,guard),items=[],evidence=[];
 try{for(const e of overlay.entries){
  status("Validando "+e.coordinate+"…");guard();const o=await original(c,b,e),referenceText=spanishRef(raw,e.coordinate),key=M.norm(o.text),refs=ref.byCoordinate.get(e.coordinate)||[],exact=key===M.norm(referenceText);
  A.ensure(refs.length===1&&refs[0].labels.length===1&&exact===e.evidence.exact,"Evidencia española distinta.");
  if(e.coordinate==="SNG.3.1"){const matches=ref.texts.get(key)||[],coords=[...new Set(matches.flatMap(x=>x.labels.map(v=>x.chapter+"."+v)))];A.ensure(exact&&A.equal(coords,[e.coordinate]),"Coincidencia española no exclusiva.");}
  const ws=await witnesses(reader,e,o);render(e,o,referenceText,ws);
  items.push({approved:false,coordinate:e.coordinate,markers:e.groups,documentary:true,exactSpanish:exact,automatedWitnesses:ws.filter(x=>x.check.state==="complete-anchored").length});
  evidence.push({coordinate:e.coordinate,source: {spanish:o.text,rawForms:o.rawForms,markers:o.items},reference:referenceText,witnesses:ws})
 }}finally{reader.close()}
 guard();return {overlay,items,evidence}
}
function transport(url,opts){if(stop)throw Error("Operación cancelada.");return fetch(url,opts)}
function client(token,revision){return SNBDA_COR_SYNC_REMOTE.client(token,transport,undefined,revision)}
async function checkBase(token,c,b){
 const remote=client(token,"cor-05-1"),a=await remote.availability();A.ensure(a.active,"Primero guarda el respaldo acumulado COR-05.1.");
 const blob=await remote.download((n,m)=>status("Comprobando copia base "+n+"/"+m),a.commit),pack=JSON.parse(await blob.text());guard();
 A.ensure(pack.schema==="SN-BDA-09-COR-05.1-PORTABLE-1"&&pack.collection===c.o.m.id&&pack.baseSha256===c.ch&&pack.unifiedDigest===A.PARENT&&pack.layers?.length===6&&pack.catalog?.length===5,"Respaldo previo distinto.");
 const rec=unwire(pack.layers[5].manifest);A.ensure(rec.digest===A.PARENT&&A.equal(await T.unseal(c.key,b.unifiedId+"|manifest",rec),b.unified),"Manifiesto remoto COR-05.1 distinto.");
 return a.commit
}
function unwire(x){A.ensure(x&&/^[a-f0-9]{64}$/.test(x.digest)&&Number.isSafeInteger(x.rawBytes)&&x.rawBytes>0&&typeof x.cipher==="string","Registro cifrado inválido.");return {digest:x.digest,rawBytes:x.rawBytes,blob:new Blob([SNBDA_COR_SYNC_REMOTE.un64(x.cipher)])}}
async function wire(rec){return {digest:rec.digest,rawBytes:rec.rawBytes,cipher:SNBDA_COR_SYNC_REMOTE.b64(new Uint8Array(await rec.blob.arrayBuffer()))}}
async function install(c,b,cert,record){
 const binding=c.o.m.id+A.ACTIVE,stageId=c.o.m.id+A.STAGE;
 await A.verify(P,c,b,cert);guard();
 const old=await T.read(binding),staged=await C.read(stageId);
 if(old)A.ensure(A.equal(await T.unseal(c.key,binding,old),cert),"Ya existe otra acta local; no se sobrescribe.");
 if(staged)A.ensure(await A.sha(P,await C.unseal(c.key,stageId,staged))===A.OVERLAY,"Capa local diferente.");
 else await C.write(stageId,await C.seal(c.key,stageId,cert.overlay),guard);
 A.ensure(await A.sha(P,await C.unseal(c.key,stageId,await C.read(stageId)))===A.OVERLAY,"Capa local no confirmada.");
 if(!old)await T.add(binding,record,guard);
 const active=await A.readActive(c.key,c,T,P,C);A.ensure(active&&A.equal(active.cert,cert),"Activación no confirmada.");
 return active
}
async function download(remote,c,b,commit){
 const blob=await remote.download((n,m)=>status("Verificando copia privada "+n+"/"+m),commit),pack=JSON.parse(await blob.text());guard();
 A.ensure(pack.schema==="SN-BDA-09-COR-05.2.2-PORTABLE-1"&&pack.collection===c.o.m.id&&pack.parentDigest===A.PARENT,"Respaldo distinto.");
 const rec=unwire(pack.record),cert=await T.unseal(c.key,c.o.m.id+A.ACTIVE,rec);await A.verify(P,c,b,cert);
 return {rec,cert,sha256:await T.hash(await blob.arrayBuffer())}
}
function output(cert,baseCommit,commit,remoteSha){report={schema:"SN-BDA-09-COR-05.2.2-REPORT-1",collection:cert.collection,parentDigest:A.PARENT,overlaySha256:A.OVERLAY,validation:cert.validation,counts:{coordinates:31019,missingCoordinates:84,reserveBlocks:223,reserveMarkers:2866,totalMarkers:677840,retainedComplements:2038,unlinkedNodes:504},privateBackup:{verified:true,baseCommit,commit,sha256:remoteSha},activatedInLocalReader:true,limitations:["Revisión semántica y lingüística confirmada por el usuario en este navegador; no certifica alineación individual de todas las glosas.", "COR-04 conserva sus capas; los complementos candidatos no se activan.", "La recuperación física en otro dispositivo debe comprobarse."]};$("summary").textContent=JSON.stringify(report,null,2);$("download").disabled=false;$("reader").hidden=false}
async function run(mode){
 if(busy)return;
 if(mode==="activate"&&!allApproved())return;
 busy=true;stop=false;for(const id of ["reviewBtn","activate","restore","evidence"])$(id).disabled=true;refreshConfirmations();
 const pass=$("pass").value,bpass=$("bpass").value||pass,token=$("token").value.trim();$("pass").value=$("bpass").value=$("token").value="";
 try{
  if(mode==="review"){review=null;refreshConfirmations();report=null;$("review").replaceChildren();$("summary").textContent="";$("download").disabled=true;$("reader").hidden=true;}
  const {c,b}=await context(pass);
  if(mode==="review"){
   const overlay=await stage(c,b);review=await reviewAll(c,b,overlay,bpass);status("Cotejo local terminado. Revisa los tres pasajes y pulsa los tres botones de confirmación de la sección final. Introduce después la credencial de escritura para guardar y activar.");return;
  }
  const baseCommit=await checkBase(token,c,b),remote=client(token,"cor-05-2-2");let a=await remote.availability();
  if(mode==="activate"){
   const overlay=await stage(c,b);A.ensure(A.equal(review.overlay,overlay),"La capa local cambió; vuelve a validar.");
   const validation=review.items.map(({approved,...x})=>({...x,semanticReview:approved,linguisticReview:approved})),cert=A.receipt(c,overlay,validation);
   await A.verify(P,c,b,cert);guard();
   if(!a.active){const record=await T.seal(c.key,c.o.m.id+A.ACTIVE,cert),pack={schema:"SN-BDA-09-COR-05.2.2-PORTABLE-1",collection:c.o.m.id,parentDigest:A.PARENT,record:await wire(record)};
    const published=await remote.publish(new Blob([JSON.stringify(pack)],{type:"application/json"}),(n,m)=>status("Guardando avance cifrado "+n+"/"+m),status);a={active:true,commit:published.commit}
   }
   const saved=await download(remote,c,b,a.commit);A.ensure(A.equal(saved.cert,cert),"Existe una activación remota distinta; no se sobrescribe.");
   await install(c,b,saved.cert,saved.rec);output(saved.cert,baseCommit,a.commit,saved.sha256);
  }else{
   A.ensure(a.active,"Aún no existe el respaldo COR-05.2.2; guárdalo desde el equipo de origen.");
   const saved=await download(remote,c,b,a.commit);await install(c,b,saved.cert,saved.rec);output(saved.cert,baseCommit,a.commit,saved.sha256);
  }
  review=null;$("review").replaceChildren();status("COR-05.2.2 guardada, recuperada y activada localmente. 31.019 coordenadas; 84 pendientes. Abre el lector y verifica los tres pasajes.");
 }catch(e){if(mode==="review"){review=null;$("review").replaceChildren();}status("No completado: "+e.message)}finally{V.lock();busy=false;$("reviewBtn").disabled=$("restore").disabled=false;$("evidence").disabled=!review;refreshConfirmations();}
}
$("reviewBtn").onclick=()=>run("review");$("activate").onclick=()=>run("activate");$("restore").onclick=()=>run("restore");$("cancel").onclick=()=>{stop=true;review=null;$("review").replaceChildren();$("evidence").disabled=true;refreshConfirmations();status("Operación cancelada.")};
$("evidence").onclick=()=>{
 if(!review||busy)return;
 if(!window.confirm("El cotejo contiene texto descifrado de tus recursos privados. Descárgalo y compártelo únicamente si tienes autorización."))return;
 const data={schema:"SN-BDA-09-COR-05.2.2-EVIDENCE-1",overlaySha256:A.OVERLAY,passages:review.evidence},url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="SN_BDA_09_COR_05_2_2_COTEJO_SEMANTICO_PRIVADO.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
};
window.addEventListener("pagehide",()=>{stop=true;review=null;$("review").replaceChildren();refreshConfirmations();V.lock()});
$("download").onclick=()=>{if(!report)return;const u=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=u;a.download="SN_BDA_09_COR_05_2_2_INFORME_ACTIVACION.json";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
})();
