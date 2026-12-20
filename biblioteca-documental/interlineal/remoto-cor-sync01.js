"use strict";
(function(root){
 const REPO="neuronova-apps/scriptura-nexus-biblioteca-privada",API="https://api.github.com/repos/"+REPO,CHUNK=4*1024*1024,MAX=256*1024*1024;
 const hex=/^[a-f0-9]{64}$/,git=/^[a-f0-9]{40}$/;
 const sha=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),x=>x.toString(16).padStart(2,"0")).join("");
 function b64(bytes){let text="";for(let i=0;i<bytes.length;i+=32768)text+=String.fromCharCode(...bytes.subarray(i,i+32768));return btoa(text)}
 function un64(text){if(typeof text!=="string"||text.length>8*1024*1024)throw Error("Contenido remoto no válido");const s=atob(text.replace(/\s/g,""));return Uint8Array.from(s,c=>c.charCodeAt(0))}
 function manifest(m){
  if(m?.schema!=="SN-BDA-09-COR-SYNC-01-REMOTE-1"||!Number.isSafeInteger(m.bytes)||m.bytes<5||m.bytes>MAX||!Array.isArray(m.parts)||m.parts.length!==Math.ceil(m.bytes/CHUNK)||m.parts.length>128||m.originals!==188)throw Error("Inventario central incompatible");
  let sum=0;for(let i=0;i<m.parts.length;i++){const p=m.parts[i],n=Math.min(CHUNK,m.bytes-sum);if(p.index!==i||p.bytes!==n||!git.test(p.blob)||!hex.test(p.sha256))throw Error("Fragmento remoto no válido");sum+=p.bytes}if(sum!==m.bytes)throw Error("Tamaño remoto inconsistente");return m;
 }
 function client(token,transport=fetch,wait=ms=>new Promise(ok=>setTimeout(ok,ms)),revision="cor-05-1"){
  if(!["cor-05-1","cor-05-2-2","cor-05-2-3","cor-05-2-4","cor-05-3-2","cor-05-3-3-1","cor-05-3-3-2","cor-06-1","cor-06-2","cor-06-3","cor-06-4","cor-06-5","cor-06-6","cor-06-7","cor-07","cor-08","cor-09","cor-10","cor-11","cor-12","cor-13","cor-13-r01","cor-13-r02","cor-13-r03","cor-13-r04","cor-13-r05","cor-13-r06"].includes(revision))throw Error("Revisión de respaldo no permitida.");
  const folder="interlineal/correcciones/"+revision,PATH=folder+"/manifest.json",label=revision==="cor-05-1"?"COR-05.1":revision==="cor-05-2-2"?"COR-05.2.2":revision==="cor-05-2-3"?"COR-05.2.3":revision==="cor-05-2-4"?"COR-05.2.4":revision==="cor-05-3-2"?"COR-05.3.2":revision==="cor-05-3-3-1"?"COR-05.3.3.1":revision==="cor-05-3-3-2"?"COR-05.3.3.2":revision==="cor-06-1"?"COR-06.1":revision==="cor-06-2"?"COR-06.2":revision==="cor-06-3"?"COR-06.3":revision==="cor-06-4"?"COR-06.4":revision==="cor-06-5"?"COR-06.5":revision==="cor-06-6"?"COR-06.6":revision==="cor-06-7"?"COR-06.7":revision==="cor-07"?"COR-07":revision==="cor-08"?"COR-08":revision==="cor-09"?"COR-09":revision==="cor-10"?"COR-10":revision==="cor-11"?"COR-11":revision==="cor-12"?"COR-12":revision==="cor-13"?"COR-13":revision==="cor-13-r01"?"COR-13-R01":revision==="cor-13-r02"?"COR-13-R02":revision==="cor-13-r03"?"COR-13-R03":revision==="cor-13-r04"?"COR-13-R04":revision==="cor-13-r05"?"COR-13-R05":"COR-13-R06";
  if(typeof token!=="string"||!/^github_pat_[A-Za-z0-9_]+$/.test(token))throw Error("Usa una credencial fine-grained de GitHub, limitada al repositorio privado.");
  async function req(path,method="GET",body,allowMissing=false){
   const op=path===""?"verificar repositorio":path.startsWith("/git/refs/")?"actualizar rama main":path.startsWith("/git/ref/")?"leer rama main":path.startsWith("/contents/")?"consultar manifiesto":path==="/git/blobs"?"guardar fragmento o manifiesto cifrado":path==="/git/trees"?"crear árbol":path==="/git/commits"?"crear commit":path.startsWith("/git/blobs/")?"recuperar fragmento":path.startsWith("/git/commits/")?"leer commit":"operación de GitHub";
   const opts={method,headers:{Accept:"application/vnd.github+json",Authorization:"Bearer "+token,"X-GitHub-Api-Version":"2022-11-28",...(body?{"Content-Type":"application/json"}:{})},body:body?JSON.stringify(body):undefined,cache:"no-store",credentials:"omit",redirect:"error",referrerPolicy:"no-referrer"};
   let r;
   for(let attempt=0;attempt<3;attempt++){
    try{r=await transport(API+path,opts)}catch(e){
     if(e?.name!=="TypeError"&&!/failed to fetch|networkerror|load failed/i.test(String(e?.message)))throw e;
     const err=Error("Conexión interrumpida al "+op+" ("+method+"). El paquete local sigue guardado; vuelve a pulsar Guardar.");
     err.network=true;if(method==="PATCH"||attempt===2)throw err;await wait(500*(attempt+1));continue
    }
    if([500,502,503,504].includes(r.status)&&method!=="PATCH"&&attempt<2){await wait(500*(attempt+1));continue}
    break
   }
   if(r.status===404&&allowMissing)return null;
   if(!r.ok){
    let msg="";try{const data=await r.json();msg=typeof data?.message==="string"?data.message.toLowerCase():""}catch{}
    const header=name=>r.headers?.get?.(name)||"";
    let reason="Comprueba que el token esté vigente y limitado al repositorio correcto.";
    if(r.status===401)reason="Credencial inválida, revocada o caducada.";
    else if(r.status===403||r.status===429){
      if(/rate limit|secondary rate|abuse detection/.test(msg)||header("x-ratelimit-remaining")==="0"||r.status===429){reason="Límite de solicitudes de GitHub. No repitas la operación inmediatamente.";const retry=header("retry-after");if(/^\d{1,6}$/.test(retry))reason+=" GitHub indica esperar "+retry+" segundos."}
      else if(/resource not accessible|permission|forbidden/.test(msg))reason="Permiso insuficiente. Selecciona este repositorio privado y Contents: "+(method==="GET"?"Read":"Read and write")+".";
      else reason="Acceso denegado. Revisa repositorio seleccionado y Contents: "+(method==="GET"?"Read":"Read and write")+".";
    }else if(r.status===404)reason="Repositorio o recurso no accesible con esta credencial.";
    else if(r.status===422)reason="GitHub rechazó la estructura de la operación; no amplíes los permisos.";
    throw Error("GitHub respondió "+r.status+" al "+op+" ("+method+"). "+reason);
   }
   return r.json()
  }
  async function check(){const r=await req("");if(r.full_name?.toLowerCase()!==REPO||r.private!==true||r.visibility!=="private"||r.default_branch!=="main")throw Error("Se requiere el repositorio dedicado privado con rama main. No se enviarán datos.");return r}
  async function head(){const r=await req("/git/ref/heads/main");if(!git.test(r.object?.sha))throw Error("Rama main inválida; inicializa el repositorio con README.");return r.object.sha}
  async function readManifest(commit,missing=false){const r=await req("/contents/"+PATH+"?ref="+commit,"GET",undefined,missing);if(!r)return null;if(r.encoding!=="base64"||r.size>131072)throw Error("Manifiesto remoto inválido");return manifest(JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(un64(r.content))))}
  async function blob(bytes){const r=await req("/git/blobs","POST",{content:b64(bytes),encoding:"base64"});if(!git.test(r.sha))throw Error("Blob Git inválido");return r.sha}
  async function publish(file,progress=()=>{},stage=()=>{}){
   stage("Comprobando repositorio y rama privada…");await check();const parent=await head();if(await readManifest(parent,true))throw Error("Ya existe una copia privada "+label+". No se sobrescribirá.");
   if(file.size<5||file.size>MAX)throw Error("Tamaño de biblioteca fuera del límite");
   const c=await req("/git/commits/"+parent);if(!git.test(c.tree?.sha))throw Error("Árbol Git inválido");
   const m={schema:"SN-BDA-09-COR-SYNC-01-REMOTE-1",bytes:file.size,originals:188,parts:[]},tree=[];
   for(let i=0,offset=0;offset<file.size;i++,offset+=CHUNK){const bytes=new Uint8Array(await file.slice(offset,offset+CHUNK).arrayBuffer()),hash=await sha(bytes),id=await blob(bytes);m.parts.push({index:i,bytes:bytes.length,sha256:hash,blob:id});tree.push({path:folder+"/parte-"+String(i).padStart(3,"0")+".bin",mode:"100644",type:"blob",sha:id});progress(i+1,Math.ceil(file.size/CHUNK))}
   stage("Guardando manifiesto cifrado…");manifest(m);tree.push({path:PATH,mode:"100644",type:"blob",sha:await blob(new TextEncoder().encode(JSON.stringify(m)))});
   stage("Comprobando que la rama no cambió…");await check();if(await head()!==parent)throw Error("La rama cambió durante el proceso. No se publicará el manifiesto.");
   stage("Creando árbol privado…");const t=await req("/git/trees","POST",{base_tree:c.tree.sha,tree});if(!git.test(t.sha))throw Error("Árbol Git inválido");
   stage("Creando commit privado…");const n=await req("/git/commits","POST",{message:"Guardar correcciones acumuladas cifradas SN-BDA-09-"+label,tree:t.sha,parents:[parent]});if(!git.test(n.sha))throw Error("Commit inválido");
   // The update is non-forced; never overwrite a concurrent update.
   stage("Confirmando publicación privada…");
   try{await req("/git/refs/heads/main","PATCH",{sha:n.sha,force:false})}catch(e){
    // A lost response is not evidence that the branch update failed. Reconcile before any retry.
    if(!e.network)throw e;const observed=await head();
    if(observed===parent)await req("/git/refs/heads/main","PATCH",{sha:n.sha,force:false});
    else if(observed!==n.sha)throw Error("La rama cambió; no se sobrescribirá.")
   }
   const actual=await head();if(actual!==n.sha)throw Error("No se pudo confirmar la publicación");const saved=await readManifest(actual);if(JSON.stringify(saved)!==JSON.stringify(m))throw Error("Manifiesto publicado distinto");
   return {commit:actual,bytes:m.bytes,parts:m.parts.length};
  }
  async function availability(){await check();const commit=await head(),m=await readManifest(commit,true);return m?{active:true,originals:m.originals,bytes:m.bytes,commit}:{active:false};}
  async function download(progress=()=>{},pinned=null){
   await check();if(pinned!==null&&!git.test(pinned))throw Error("Commit inválido.");const commit=pinned||await head(),m=await readManifest(commit,true),parts=[];if(!m)throw Error("Todavía no existe respaldo remoto de "+label+". Debes guardarlo desde el navegador de origen.");
   for(const p of m.parts){const r=await req("/git/blobs/"+p.blob);if(r.sha!==p.blob||r.encoding!=="base64"||r.size!==p.bytes)throw Error("Fragmento remoto incoherente");const bytes=un64(r.content);if(bytes.length!==p.bytes||await sha(bytes)!==p.sha256)throw Error("Fragmento remoto alterado");parts.push(bytes);progress(parts.length,m.parts.length)}
   return new Blob(parts,{type:"application/octet-stream"});
  }
  return {check,publish,download,availability};
 }
 root.SNBDA_COR_SYNC_REMOTE={REPO,client,manifest,CHUNK,sha,b64,un64};
})(typeof window==="undefined"?globalThis:window);




