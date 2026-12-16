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
const engines=[{name:"COR-01",prop:"correction",api:Z},{name:"COR-02",prop:"cor02",api:D},{name:"COR-03",prop:"cor03",api:H}];
async function run(mode){if(busy)return;busy=true;stop=false;for(const x of ["export","import"])$(x).disabled=true;$("progress").value=0;
try{
 if(!(await V.inspect()).configured)throw Error("Recupera primero tu biblioteca privada habitual.");
 if(!await S.resume(V,"documentos-locales-v1")){const pass=$("pass").value;if(!pass)throw Error("Introduce la frase documental existente.");await V.unlock(pass,"unlock")}
 $("pass").value="";const c=await load(0),key=c.key;
 if(mode==="export"){
  const layers=[];for(const e of engines){c[e.prop]=await e.api.open(key,c,T);if(!c[e.prop])break;const id=c[e.prop].prefix,manifest=await wire(await T.read(id+"|manifest")),files=[];
   for(let i=0;i<188;i++){guard();await e.api.fragment(key,c,i,T);files.push({file:i,...await wire(await T.read(id+"|"+i))});$("progress").value=layers.length*188+i+1;status("Verificando "+e.name+" · "+(i+1)+"/188")}
   layers.push({name:e.name,manifest,files})
  }
  if(!layers.length)throw Error("No hay corrección consolidada en este dispositivo.");
  const pack={schema:"SN-BDA-09-COR-PORTABLE-2",collection:c.o.m.id,layers},b=new Blob([JSON.stringify(pack)],{type:"application/json"}),url=URL.createObjectURL(b),a=document.createElement("a");a.href=url;a.download="SN_INTERLINEAL_"+layers.at(-1).name.replace("-","")+"_COPIA_CIFRADA.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status("Copia cifrada verificada: "+layers.map(x=>x.name).join(", ")+".")
 }else{
  const f=$("portable").files[0];if(!f||f.size>64000000)throw Error("Selecciona una copia cifrada compatible de hasta 64 MB.");
  const pack=JSON.parse(await f.text());if(pack.collection!==c.o.m.id)throw Error("Copia de otra colección.");
  const layers=pack.schema==="SN-BDA-09-COR-01.6-PORTABLE-1"?[{name:"COR-01",manifest:pack.manifest,files:pack.files}]:pack.schema==="SN-BDA-09-COR-PORTABLE-2"?pack.layers:null;
  if(!Array.isArray(layers)||layers.length<1||layers.length>3)throw Error("Versión de copia incompatible.");
  const staged=new Map(),sequence=[],adapter={read:async id=>staged.get(id)||null,unseal:(...args)=>T.unseal(...args)};
  for(let j=0;j<layers.length;j++){const e=engines[j],layer=layers[j];if(layer.name!==e.name||layer.files?.length!==188)throw Error("Cadena de correcciones incompleta.");
   const id=e.api.prefix(c),mr=unwire(layer.manifest);staged.set(id+"|manifest",mr);
   for(let i=0;i<188;i++){if(layer.files[i].file!==i)throw Error("Orden de fragmentos incompatible.");const k=id+"|"+i;staged.set(k,unwire(layer.files[i]));sequence.push(k)}
   c[e.prop]=await e.api.open(key,c,adapter);if(!c[e.prop])throw Error("Manifiesto de copia incompatible.");
   for(let i=0;i<188;i++){guard();await e.api.fragment(key,c,i,adapter);$("progress").value=j*188+i+1;status("Autenticando "+e.name+" · "+(i+1)+"/188")}
   sequence.push(id+"|manifest")
  }
  // Authenticate existing records and reject conflicting updates before writes.
  for(const id of sequence){guard();const old=await T.read(id);if(old){if(old.digest!==staged.get(id).digest)throw Error("Existe un fragmento distinto; no se sobrescribe.");await T.unseal(key,id,old)}}
  for(const id of sequence){guard();const old=await T.read(id),record=staged.get(id);if(!old)await T.add(id,record,guard);const back=await T.read(id);if(!back||back.digest!==record.digest)throw Error("Persistencia no confirmada.");await T.unseal(key,id,back)}
  status("Corrección recuperada hasta "+layers.at(-1).name+". Abre el interlineal habitual.")
 }
}catch(e){status("No completado: "+e.message)}finally{V.lock();$("pass").value="";busy=false;for(const x of ["export","import"])$(x).disabled=false}}
$("export").onclick=()=>run("export");$("import").onclick=()=>run("import");$("cancel").onclick=()=>{stop=true};
})();