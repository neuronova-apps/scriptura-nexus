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



let busy=false,stop=false;const guard=()=>{if(stop||!V.isUnlocked())throw Error("Operación cancelada o sesión cerrada.")},status=s=>$("status").textContent=s,Z=SNBDA_COR016;
const encode=async b=>{const a=new Uint8Array(await b.arrayBuffer());let s="";for(let i=0;i<a.length;i+=32768)s+=String.fromCharCode(...a.subarray(i,i+32768));return btoa(s)};
function decode(s){const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new Blob([a])}
async function run(mode){if(busy)return;busy=true;stop=false;for(const x of ["export","import"])$(x).disabled=true;$("progress").value=0;
try{
 if(!(await V.inspect()).configured)throw Error("Recupera primero tu biblioteca privada habitual.");
 if(!await S.resume(V,"documentos-locales-v1")){const pass=$("pass").value;if(!pass)throw Error("Introduce la frase documental existente.");await V.unlock(pass,"unlock")}
 $("pass").value="";const c=await load(0),id=Z.prefix(c),key=c.key;
 if(mode==="export"){
  c.correction=await Z.open(key,c,T);if(!c.correction)throw Error("La corrección todavía no está consolidada en este dispositivo.");
  const mr=await T.read(id+"|manifest"),pack={schema:"SN-BDA-09-COR-01.6-PORTABLE-1",collection:c.o.m.id,manifest:{digest:mr.digest,rawBytes:mr.rawBytes,cipher:await encode(mr.blob)},files:[]};
  for(let i=0;i<188;i++){guard();const rec=await T.read(id+"|"+i);await Z.fragment(key,c,i,T,rec);pack.files.push({file:i,digest:rec.digest,rawBytes:rec.rawBytes,cipher:await encode(rec.blob)});$("progress").value=i+1;status("Verificando copia: "+(i+1)+"/188")}
  const b=new Blob([JSON.stringify(pack)],{type:"application/json"}),url=URL.createObjectURL(b),a=document.createElement("a");a.href=url;a.download="SN_INTERLINEAL_COR01_COPIA_CIFRADA.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status("Copia cifrada verificada. Conserva el archivo para tus otros dispositivos.")
 }else{
  const f=$("portable").files[0];if(!f||f.size>15000000)throw Error("Selecciona la copia cifrada COR-01 compatible.");
  const pack=JSON.parse(await f.text());if(pack.schema!=="SN-BDA-09-COR-01.6-PORTABLE-1"||pack.collection!==c.o.m.id||pack.manifest.digest!==Z.DIGEST||pack.files.length!==188)throw Error("Copia de otra colección o versión.");
  const rec=x=>({digest:x.digest,rawBytes:x.rawBytes,blob:decode(x.cipher)}),mr=rec(pack.manifest),m=Z.verifyManifest(await T.unseal(key,id+"|manifest",mr),c);c.correction={prefix:id,manifest:m};
  for(let i=0;i<188;i++){guard();if(pack.files[i].file!==i)throw Error("Orden de fragmentos incompatible.");await Z.fragment(key,c,i,T,rec(pack.files[i]));$("progress").value=i+1;status("Autenticando copia: "+(i+1)+"/188")}
  async function put(k,x){guard();const old=await T.read(k);if(old){if(old.digest!==x.digest)throw Error("Existe un fragmento distinto; no se sobrescribe.");await T.unseal(key,k,old)}else await T.add(k,x,guard);const back=await T.read(k);if(!back||back.digest!==x.digest)throw Error("No se confirmó la escritura.");await T.unseal(key,k,back)}
  for(let i=0;i<188;i++){await put(id+"|"+i,rec(pack.files[i]));status("Restaurando: "+(i+1)+"/188")}
  await put(id+"|manifest",mr);await Z.open(key,c,T);status("Corrección recuperada. Abre el interlineal habitual.")
 }
}catch(e){status("No completado: "+e.message)}finally{V.lock();$("pass").value="";busy=false;for(const x of ["export","import"])$(x).disabled=false}}
$("export").onclick=()=>run("export");$("import").onclick=()=>run("import");$("cancel").onclick=()=>{stop=true};
})();