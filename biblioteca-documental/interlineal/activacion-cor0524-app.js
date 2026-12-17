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






const A=SNBDA_COR0522,N=SNBDA_COR0523,J=SNBDA_COR0523_ACT,F=SNBDA_COR0524,L=SNBDA_COR0524_ACT,B=SNBDA_COR016,D=SNBDA_COR02,H=SNBDA_COR03;
let busy=false,stop=false,report=null;
const status=s=>$("status").textContent=s,guard=()=>{if(stop||!V.isUnlocked())throw Error("Operación cancelada o sesión cerrada.")};
async function context(pass){if(!(await V.inspect()).configured)throw Error("Recupera primero el interlineal privado.");
 if(!await S.resume(V,"documentos-locales-v1")){if(!pass)throw Error("Introduce la frase documental existente.");await V.unlock(pass,"unlock")}
 const c=await load(0);c.correction=await B.open(c.key,c,T);c.cor02=await D.open(c.key,c,T);c.cor03=await H.open(c.key,c,T);
 return {c}
}
const REM=SNBDA_COR_SYNC_REMOTE,PORT="SN-BDA-09-COR-05.2.4-PORTABLE-1";
function client(token,revision){return REM.client(token,(url,opts)=>{guard();return fetch(url,opts)},undefined,revision)}
function unwire(x){N.ensure(x&&/^[a-f0-9]{64}$/.test(x.digest)&&Number.isSafeInteger(x.rawBytes)&&x.rawBytes>0&&typeof x.cipher==="string","Registro cifrado inválido.");return {digest:x.digest,rawBytes:x.rawBytes,blob:new Blob([REM.un64(x.cipher)])}}
async function wire(rec){return {digest:rec.digest,rawBytes:rec.rawBytes,cipher:REM.b64(new Uint8Array(await rec.blob.arrayBuffer()))}}
async function parentBackup(token,c,prev){
 const remote=client(token,"cor-05-2-3"),a=await remote.availability();N.ensure(a.active,"Guarda o recupera primero COR-05.2.3.");
 const blob=await remote.download((n,m)=>status("Verificando respaldo anterior "+n+"/"+m),a.commit);
 const pack=JSON.parse(await blob.text());guard();
 N.ensure(pack.schema==="SN-BDA-09-COR-05.2.3-PORTABLE-1"&&pack.collection===N.COLLECTION&&pack.parentActivationSha256===J.PARENT_SHA,"Respaldo anterior incompatible.");
 const rec=unwire(pack.record);
 N.ensure(rec.digest===L.PARENT_SHA&&A.equal(await T.unseal(c.key,c.o.m.id+J.ACTIVE,rec),prev.cert),"El respaldo anterior no coincide con el acta local.");
 return a.commit;
}
async function retrieve(remote,c,prev,commit){
 const blob=await remote.download((n,m)=>status("Comprobando respaldo privado "+n+"/"+m),commit),pack=JSON.parse(await blob.text());guard();
 N.ensure(pack.schema===PORT&&pack.collection===N.COLLECTION&&pack.parentActivationSha256===L.PARENT_SHA,"Respaldo incompatible.");
 const record=unwire(pack.record),cert=await T.unseal(c.key,c.o.m.id+L.ACTIVE,record);await L.verify(P,c,prev,cert,L.PARENT_SHA);
 return {record,cert,sha256:await T.hash(await blob.arrayBuffer())};
}
async function install(c,prev,saved){
 const binding=c.o.m.id+L.ACTIVE,old=await T.read(binding);guard();
 if(old)N.ensure(A.equal(await T.unseal(c.key,binding,old),saved.cert),"Existe otra activación local; no se sobrescribe.");
 else await T.add(binding,saved.record,guard);
 const active=await L.readActive(c.key,c,T,P,C,prev);N.ensure(active&&A.equal(active.cert,saved.cert),"La activación local no se confirmó.");
 return active;
}
function output(cert,baseCommit,commit,sha256){
 report={schema:"SN-BDA-09-COR-05.2.4-REPORT-1",collection:N.COLLECTION,parentActivationSha256:L.PARENT_SHA,evidenceSha256:L.EVIDENCE_SHA,planSha256:F.PLAN_SHA,activationSha256:L.ACT_SHA,counts:cert.counts,activatedCoordinates:L.decisions.map(d=>({coordinate:d.coordinate,blocks:cert.entries.filter(e=>e.coordinate===d.coordinate).map(e=>({file:e.file,start:e.start,end:e.end,markers:e.groups,markerDiagnostics:e.markerDiagnostics,unmarkedParagraphs:e.extraParagraphs.map(x=>x.paragraph)})),validation:d.validation})),excluded:cert.excluded,privateBackup:{verified:true,baseCommit,commit,sha256},activatedInLocalReader:true,limitations:["Cobertura de coordenadas del canon de referencia, no certificación individual de glosas o de cada variante.","Las 138 reservas documentales conservan 1.305 marcadores; los duplicados y títulos no se eliminan.","Las líneas españolas sin marcadores se muestran sin fabricar glosas ni atribuirles números de Strong.","La recuperación en otro dispositivo requiere comprobación local."]};
 $("summary").textContent=JSON.stringify(report,null,2);$("download").disabled=false;$("reader").hidden=false;
}
async function run(mode){
 if(busy)return;
 const token=$("token").value.trim(),pass=$("pass").value;if(!token){status("Introduce la credencial privada de GitHub.");return}
 if(mode==="activate"&&!window.confirm("Guardar el respaldo privado y activar las 31 últimas coordenadas. Se conservan 138 bloques en reserva y no se rellenan glosas ausentes. ¿Continuar?"))return;
 busy=true;stop=false;report=null;$("download").disabled=true;$("reader").hidden=true;$("summary").textContent="";$("activate").disabled=$("restore").disabled=true;$("pass").value=$("token").value="";
 try{
  status("Comprobando la colección y las correcciones anteriores…");
  const {c}=await context(pass),parent=await T.read(c.o.m.id+J.ACTIVE),prev=await J.readActive(c.key,c,T,P,C);
  await F.verifyParent(P,c,prev,parent?.digest);
  let cert=null;
  if(mode==="activate"){
   const binding=c.o.m.id+F.STAGE,record=await T.read(binding);
   N.ensure(record?.digest===L.EVIDENCE_SHA,"Falta el cotejo exacto revisado en este equipo. Usa el equipo de origen o recupera el avance privado.");
   cert=await L.build(P,c,prev,await T.unseal(c.key,binding,record),parent.digest);
  }
  const baseCommit=await parentBackup(token,c,prev),remote=client(token,"cor-05-2-4");let a=await remote.availability();
  if(mode==="activate"&&!a.active){
   const record=await T.seal(c.key,c.o.m.id+L.ACTIVE,cert),pack={schema:PORT,collection:N.COLLECTION,parentActivationSha256:L.PARENT_SHA,record:await wire(record)};
   const published=await remote.publish(new Blob([JSON.stringify(pack)],{type:"application/json"}),(n,m)=>status("Guardando respaldo cifrado "+n+"/"+m),status);a={active:true,commit:published.commit}
  }
  N.ensure(a.active,"Aún no existe el respaldo COR-05.2.4; guárdalo desde el equipo de origen.");
  const saved=await retrieve(remote,c,prev,a.commit);if(cert)N.ensure(A.equal(cert,saved.cert),"Existe un respaldo distinto; no se sobrescribe.");
  await install(c,prev,saved);output(saved.cert,baseCommit,a.commit,saved.sha256);
  status("COR-05.2.4 guardada, verificada y activada localmente: 31.103 de 31.103 coordenadas. Comprueba el lector; las reservas lingüísticas se mantienen.");
 }catch(e){status("No completado: "+e.message)}finally{V.lock();busy=false;$("activate").disabled=$("restore").disabled=false;}
}
$("activate").onclick=()=>run("activate");$("restore").onclick=()=>run("restore");$("cancel").onclick=()=>{stop=true;status("Operación cancelada.")};
$("download").onclick=()=>{if(!report)return;const u=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=u;a.download="SN_BDA_09_COR_05_2_4_INFORME_ACTIVACION.json";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
$("accepted").textContent=L.decisions.map(x=>x.coordinate).join(" · ");
window.addEventListener("pagehide",()=>{stop=true;V.lock()});
})();
