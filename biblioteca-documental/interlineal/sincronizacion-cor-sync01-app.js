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




let busy=false,stop=false;const guard=()=>{if(stop||!V.isUnlocked())throw Error("Operación cancelada o sesión cerrada.")},status=s=>$("status").textContent=s,Z=SNBDA_COR016,D=SNBDA_COR02,H=SNBDA_COR03;
const encode=async b=>{const a=new Uint8Array(await b.arrayBuffer());let s="";for(let i=0;i<a.length;i+=32768)s+=String.fromCharCode(...a.subarray(i,i+32768));return btoa(s)};
function decode(s){if(typeof s!=="string")throw Error("Copia cifrada inválida.");const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new Blob([a])}
async function wire(rec){if(!rec)throw Error("Fragmento ausente.");return {digest:rec.digest,rawBytes:rec.rawBytes,cipher:await encode(rec.blob)}}
function unwire(x){if(!x||!/^[a-f0-9]{64}$/.test(x.digest)||!Number.isSafeInteger(x.rawBytes)||x.rawBytes<1)throw Error("Registro cifrado incompatible.");return {digest:x.digest,rawBytes:x.rawBytes,blob:decode(x.cipher)}}

const F=SNBDA_COR041,J=SNBDA_COR042,L=SNBDA_COR032,expected="c5f0a3c2220aac24db2799a4a0ef37ff7c6d3a9b771c8f77daa966ae7cc8756c",nodeHash="e131e0adde1ccf4a3e66823f8afcebe265b935e6bd2e4c147306a0adcec08068",suffixes=["COR-03.2.1-coordinate-overlay-v1","COR-03.2.2-coordinate-overlay-v1","COR-03.2.3-coordinate-overlay-v1","COR-03.2.3-R01-coordinate-overlay-v1","COR-03.2.4-node-inventory-v1"],names=["COR-01","COR-02","COR-03","COR-04.1","COR-04.2","COR-05.1"],same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),good=m=>m.checks&&Object.keys(m.checks).length&&Object.values(m.checks).every(x=>x===true);
async function run(mode){if(busy)return;busy=true;stop=false;$("export").disabled=$("import").disabled=$("check").disabled=true;$("progress").value=0;let client=null,remoteCommit=null,remoteHash=null;
try{
 const token=$("token").value.trim();$("token").value="";client=SNBDA_COR_SYNC_REMOTE.client(token,async(url,opts)=>{if(stop)throw Error("Operación cancelada.");return fetch(url,opts)});if(mode==="check"){const a=await client.availability();status(a.active?"Respaldo remoto COR-05.1 disponible. Puedes recuperarlo.":"Todavía no existe respaldo remoto COR-05.1. Debes guardarlo una vez desde la computadora de origen.");return;}
 if(!(await V.inspect()).configured)throw Error("Recupera primero tu biblioteca privada habitual mediante el acceso de recuperación del interlineal 09.6.6.");
 if(!await S.resume(V,"documentos-locales-v1")){const pass=$("pass").value;if(!pass)throw Error("Introduce la frase documental existente.");await V.unlock(pass,"unlock")}
 $("pass").value="";const c=await load(0),key=c.key,collection=c.o.m.id,staged=new Map(),cacheStaged=new Map(),sequence=[],layers=[];
 let pack=null,step=0;
 if(mode==="import"){status("Consultando respaldo cifrado COR-05.1…");const a=await client.availability();if(!a.active)throw Error("Todavía no existe respaldo remoto COR-05.1. Guarda primero desde la computadora donde completaste COR-05.1.");remoteCommit=a.commit;const f=await client.download((n,m)=>{guard();status("Descargando fragmentos cifrados "+n+"/"+m);},remoteCommit);guard();if(f.size>268435456)throw Error("Copia demasiado grande.");remoteHash=await T.hash(await f.arrayBuffer());pack=JSON.parse(await f.text());if(pack.schema!=="SN-BDA-09-COR-05.1-PORTABLE-1"||pack.collection!==collection||pack.baseSha256!==c.ch||pack.unifiedDigest!==expected||!Array.isArray(pack.layers)||pack.layers.length!==6||!Array.isArray(pack.catalog)||pack.catalog.length!==5)throw Error("Copia distinta de la línea base aceptada.");}
 const adapter={read:async id=>mode==="export"?T.read(id):staged.get(id)||null,unseal:(...args)=>T.unseal(...args)};
 const ca={read:async id=>mode==="export"?C.read(id):cacheStaged.get(id)||null,unseal:(...args)=>C.unseal(...args)};
 async function record(id,x){guard();const rec=mode==="export"?await T.read(id):unwire(x);if(!rec)throw Error("Falta un fragmento: "+id.split("|").slice(-2).join(" / "));if(mode==="import")staged.set(id,rec);return rec}
 async function group(j,id,verifyManifest,verifyFragment){guard();if(mode==="export"&&!await T.read(id+"|manifest"))throw Error("Falta "+names[j]+" en este navegador. Usa el perfil original donde completaste COR-05.1 o recupera una copia remota ya existente.");const source=pack?.layers[j];if(source&&(source.name!==names[j]||source.files?.length!==188))throw Error("Cadena incompleta: "+names[j]);
 const mr=await record(id+"|manifest",source?.manifest),m=await T.unseal(key,id+"|manifest",mr);await verifyManifest(m,mr);
 const fs=[];for(let i=0;i<188;i++){guard();if(source&&source.files[i]?.file!==i)throw Error("Orden de archivos incompatible.");const k=id+"|"+i,rec=await record(k,source?.files[i]);await verifyFragment(i,rec,m);sequence.push(k);if(mode==="export")fs.push({file:i,...await wire(rec)});$("progress").value=++step;status("Autenticando "+names[j]+" · "+(i+1)+"/188")}
 sequence.push(id+"|manifest");if(mode==="export")layers.push({name:names[j],manifest:await wire(mr),files:fs});return {m,mr,id}
 }
 for(const [j,e] of [{prop:"correction",api:Z},{prop:"cor02",api:D},{prop:"cor03",api:H}].entries()){
 const id=e.api.prefix(c);await group(j,id,async()=>{c[e.prop]=await e.api.open(key,c,adapter);if(!c[e.prop])throw Error("Falta "+names[j]+" consolidada.");},async i=>{await e.api.fragment(key,c,i,adapter)});
 }
 const parentId=c.cor03.prefix+"|"+F.VERSION;
 const p1=await group(3,parentId,async(m)=>{if(m.schema!=="SN-BDA-09-COR-04.1-MANIFEST-1"||m.version!==F.VERSION||m.collection!==collection||m.parentDigest!==c.cor03.digest||!good(m)||m.counts.missingFields!==34587||m.files.length!==188)throw Error("COR-04.1 incompatible.");},async(i,rec,m)=>{const x=await T.unseal(key,parentId+"|"+i,rec);if(m.files[i].file!==i||m.files[i].sha256!==rec.digest||x.schema!=="SN-BDA-09-COR-04.1-FRAGMENT-1"||x.file!==i||x.parent!==c.cor03.manifest.files[i].sha256)throw Error("Fragmento COR-04.1 incompatible.");});
 const prevId=parentId+"|"+p1.mr.digest+"|"+J.VERSION;
 const p2=await group(4,prevId,async(m)=>{if(m.schema!=="SN-BDA-09-COR-04.2-MANIFEST-1"||m.version!==J.VERSION||m.collection!==collection||m.parentDigest!==p1.mr.digest||m.cor03Digest!==c.cor03.digest||!good(m)||m.counts.fields!==15320||m.files.length!==188)throw Error("COR-04.2 incompatible.");},async(i,rec,m)=>{const x=await T.unseal(key,prevId+"|"+i,rec);if(m.files[i].file!==i||m.files[i].sha256!==rec.digest||x.schema!=="SN-BDA-09-COR-04.2-FRAGMENT-1"||x.file!==i||x.parent!==p1.m.files[i].sha256)throw Error("Fragmento COR-04.2 incompatible.");});
 const unifiedId=prevId+"|"+p2.mr.digest+"|COR-05.1-unificacion-1";
 const u=await group(5,unifiedId,async(m,mr)=>{if(mr.digest!==expected||m.schema!=="SN-BDA-09-COR-05.1-MANIFEST-1"||m.collection!==collection||m.identity.baseSha256!==c.ch||m.identity.cor03Digest!==c.cor03.digest||m.identity.cor041Digest!==p1.mr.digest||m.identity.cor042Digest!==p2.mr.digest||!good(m)||m.files.length!==188||m.counts.eligibleComplement!==2038)throw Error("COR-05.1 no coincide con la línea aceptada.");},async(i,rec,m)=>{const x=await T.unseal(key,unifiedId+"|"+i,rec);if(m.files[i].file!==i||m.files[i].sha256!==rec.digest||x.schema!=="SN-BDA-09-COR-05.1-FRAGMENT-1"||x.file!==i||x.sourceSha256!==c.manifest.files[i].originalSha256||!same(x.parents,[p1.m.files[i].sha256,p2.m.files[i].sha256]))throw Error("Fragmento unificado incompatible.");});
 const catalog=[];for(const [j,suffix] of suffixes.entries()){guard();const id=collection+"|"+suffix,entry=pack?.catalog[j];if(entry&&entry.suffix!==suffix)throw Error("Capa de coordenadas distinta.");const blob=mode==="export"?await C.read(id):decode(entry.cipher);if(!blob)throw Error("Falta "+suffix);if(mode==="import")cacheStaged.set(id,blob);else catalog.push({suffix,cipher:await encode(blob)});$("progress").value=++step;}
 const layer=await L.open(key,c.o,c.rows,P,ca),nodeBinding=collection+"|"+suffixes[4],ni=await ca.unseal(key,nodeBinding,await ca.read(nodeBinding));if(await L.sha(P,ni)!==nodeHash||ni.collection!==collection||ni.inventory.length!==504||!same(layer.hashes,u.m.identity.coordinateLayerHashes)||u.m.identity.nodeInventorySha256!==nodeHash)throw Error("Capas de coordenadas o nodos incompatibles.");
 if(mode==="export"){const out={schema:"SN-BDA-09-COR-05.1-PORTABLE-1",collection,baseSha256:c.ch,unifiedDigest:expected,layers,catalog},b=new Blob([JSON.stringify(out)],{type:"application/json"});if(b.size>268435456)throw Error("La copia excede el límite remoto.");const hash=await T.hash(await b.arrayBuffer());guard();status("Consultando repositorio privado…");const a=await client.availability();const pr=(n,m)=>{guard();status("Fragmentos cifrados "+n+"/"+m);};remoteCommit=a.active?a.commit:(await client.publish(b,pr,t=>{guard();status(t)})).commit;const saved=await client.download(pr,remoteCommit);guard();remoteHash=await T.hash(await saved.arrayBuffer());if(remoteHash!==hash)throw Error("Ya existe un respaldo con bytes diferentes. No se sobrescribe. Recupera la copia remota para comprobarla.");status("Respaldo remoto COR-05.1 guardado y verificado. Puedes recuperarlo desde otra computadora. Revoca la credencial de escritura cuando termines.");}

 else {
 // Preflight all existing entries before making any writes.
 for(const id of sequence){guard();const old=await T.read(id);if(old){if(old.digest!==staged.get(id).digest)throw Error("Existe un fragmento distinto; no se sobrescribe.");await T.unseal(key,id,old)}}
 for(const [id,b] of cacheStaged){guard();const old=await C.read(id);if(old&&await L.sha(P,await C.unseal(key,id,old))!==await L.sha(P,await C.unseal(key,id,b)))throw Error("Existe una capa de catálogo distinta; no se sobrescribe.");}
 let done=0;for(const id of sequence){guard();const rec=staged.get(id),old=await T.read(id);if(old&&old.digest!==rec.digest)throw Error("El fragmento cambió durante la recuperación.");if(!old)await T.add(id,rec,guard);const back=await T.read(id);if(!back||back.digest!==rec.digest)throw Error("Persistencia no confirmada.");await T.unseal(key,id,back);status("Recuperando registros cifrados: "+(++done)+"/"+sequence.length);}
 for(const [id,b] of cacheStaged){guard();const old=await C.read(id),digest=await L.sha(P,await C.unseal(key,id,b));if(old&&await L.sha(P,await C.unseal(key,id,old))!==digest)throw Error("La capa cambió durante la recuperación.");if(!old)await C.write(id,b,guard);if(await L.sha(P,await C.unseal(key,id,await C.read(id)))!==digest)throw Error("Persistencia del catálogo no confirmada.");}
 if((await T.read(unifiedId+"|manifest")).digest!==expected)throw Error("Línea base no recuperada.");await L.open(key,c.o,c.rows,P,C);status("Recuperación integral hasta COR-05.1 confirmada. Continúa en COR-05.2.1; no repitas etapas.");
 }
 if(remoteCommit&&remoteHash)$("summary").textContent="Respaldo remoto verificado · COR-05.1\nCommit: "+remoteCommit+"\nSHA-256: "+remoteHash+"\n11 capas conservadas. El lector habitual no se modifica.";
}catch(e){status("No completado: "+e.message)}finally{V.lock();$("pass").value=$("token").value="";busy=false;$("export").disabled=$("import").disabled=$("check").disabled=false}}
$("export").onclick=()=>run("export");$("import").onclick=()=>run("import");$("cancel").onclick=()=>{stop=true};$("check").onclick=()=>run("check");
})();