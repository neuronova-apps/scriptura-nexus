"use strict";
(()=>{
 const $=id=>document.getElementById(id),P=window.SNBDAPortable,M=window.SNBDA,D=window.SNBDADocs,G=window.SNBDAcentral;
 const stores=P.owners.map((owner,i)=>({owner,v:window.SNPBibleVault(owner),label:i?"Documentos":"Biblias",pass:i?"docsPass":"biblePass",count:i?74:10}));
 let ready=false,busy=false,fullLocal=false,failed=false;const destination=new URLSearchParams(location.search).get("destino");$("continueStudy").href=destination==="buscador"?"../../buscador/":destination==="documentos"?"../../libros/":destination==="cronologia"?"../../libros/#cronologia":destination==="interlineal"?"../../interlineal/consulta-0965.html?v=ui9-opt2":destination==="strong"?"../../strong/":destination==="historia"?"../../historia/":"../../";
 function status(s){$("status").textContent=s}
 function sync(){for(const id of ["retrieve","activate","checkRemote","token","biblePass","docsPass","permission","rememberRecovery","localOpen"])$(id).disabled=!ready||busy;$("activate").disabled=!ready||busy||!fullLocal||!$("permission").checked;$("localOpen").disabled=!ready||busy||!fullLocal;$("recoverHistory").disabled=!ready||busy;toSync()}
 async function refresh(){const out=[],counts=[];for(const s of stores){const info=await s.v.inspect();counts.push(info.files===s.count);out.push(s.label+": "+info.files+"/"+s.count)}fullLocal=counts.every(Boolean);$("inventory").textContent=out.join(" | ");$("activationBox").hidden=!fullLocal;$("retrieve").hidden=false;$("readyLinks").hidden=!fullLocal;$("accessForm").open=true;$("operationTitle").textContent=fullLocal?"Acceso y verificación de toda la biblioteca":"Recuperar biblioteca en este dispositivo";$("operationHint").textContent=fullLocal?"Las Biblias y documentos base están presentes. Inicia sesión local para leer; utiliza la recuperación completa solo para incorporar o reparar recursos.":"Recupera todos los módulos con una sola credencial de lectura y las frases originales. Se conservan los archivos locales válidos.";sync()}
 async function validate(s,id,bytes){if(s.owner===P.owners[0]){const p=M.unpack(bytes);if(p.code!==id||!M.codes.includes(id))throw Error("Edición no reconocida");const v=await M.validate(p.raw,p.bundle,p.origin);if(!window.SNBDAHistoricalCheck(id,v)||window.SNBDAIdentify(v.hash,p.raw.length)!==id)throw Error("Original bíblico no conforme")}else await D.validate(bytes,id)}
 function complete(snaps){if(snaps.length!==2||stores.some(s=>snaps.find(x=>x.owner===s.owner)?.entries.length!==s.count))throw Error("La biblioteca central requiere las 10 Biblias y 74 documentos completos.")}
 async function run(fn){if(busy||!ready)return;busy=true;failed=false;sync();$("links").hidden=true;status("Comprobando...");try{await fn()}catch(e){failed=true;status("No completado: "+e.message)}finally{for(const s of stores){s.v.lock();$(s.pass).value=""}$("token").value="";$("pilotToken").value="";busy=false;sync();try{await refresh()}catch{}}}

 // SN-TO-04: use the existing session and the document vault key; never ask for a new phrase.
 const T=window.SNTO04,TR=window.SNTO04Recovery,TV=window.SNTO04Remote;
 function toStatus(s){$("to04Status").textContent=s}
 function toSync(){for(const id of ["to04Folder","to04Permission","to04Import","to04Save","to04Recover","lxxFolder","lxxPermission","lxxImport","lxxSave","lxxRecover","pilotFile","pilotPermission","pilotToken","pilotImport","pilotSave","pilotRecover","pilotCheck"])$(id).disabled=!ready||busy}
 async function toSession(){const v=stores.find(s=>s.owner==="documentos-locales-v1").v;
   if(!await window.SNBDASession.resume(v,"documentos-locales-v1"))throw Error("Inicia tu sesión común de la biblioteca; no necesitas una frase adicional.");
   window.SNBDASession.watch(()=>v.lock());const guard=()=>{if(!v.isUnlocked())throw Error("Sesión cerrada.")};return {key:v.sessionKey(),guard}
 }
 function toRun(fn){return run(async()=>{toSync();try{const s=await toSession();await fn(s);status("Operación de textos originales finalizada.")}catch(e){toStatus("No completado: "+e.message);throw e}}).finally(()=>toSync())}
 $("to04Import").onclick=()=>toRun(async({key,guard})=>{
   if(!$("to04Permission").checked)throw Error("Confirma autorización de uso y almacenamiento privado.");
   if(await T.read())throw Error("Ya hay una copia local; no se sustituirá.");
   const bytes=await T.collect([...$("to04Folder").files],guard,(n,m)=>toStatus("Verificando archivos "+n+" / "+m));
   await T.inspect(bytes,guard);const sealed=await T.seal(key,bytes);guard();await T.save(sealed);
   const r=await T.verifyLocal(key,guard);$("to04Folder").value="";toStatus("Paquetes importados y cifrados: "+r.files+" archivos; 171 libros según inventario. Lectura pendiente de integración.")
 });
 $("to04Save").onclick=()=>toRun(async({key,guard})=>{
   if(!$("to04Permission").checked)throw Error("Confirma autorización de almacenamiento privado.");
   await T.verifyLocal(key,guard);const b=await T.read(),client=TV.client($("token").value.trim());
   guard();await client.publish(new Blob([b]),(n,m)=>{guard();toStatus("Guardando fragmentos cifrados "+n+" / "+m)},s=>{guard();toStatus(s)});
   const a=await client.availability(),remote=new Uint8Array(await (await client.download(()=>guard(),a.commit)).arrayBuffer());
   if(await T.sha(remote)!==await T.sha(b))throw Error("La huella remota no coincide.");
   await T.inspect(await T.unseal(key,remote),guard);toStatus("Copia privada guardada y huella confirmada. Revoca la credencial de escritura cuando termines.")
 });
 $("to04Recover").onclick=()=>toRun(async({key,guard})=>{
   const r=await TR.restore(key,$("token").value.trim(),guard,toStatus);if(!r.active)throw Error("No existe una copia privada disponible.");
   toStatus("Textos originales recuperados y verificados con la sesión común.")
 });
 const X=window.SNTOCOR04LXX;
 const ls=s=>$("lxxStatus").textContent=s;
 const lrun=fn=>run(async()=>{try{await fn(await toSession());status("Operación del complemento LXX finalizada.")}catch(e){ls("No completado: "+e.message);throw e}});
 const report=r=>"39 libros · "+r.matched+" ocurrencias vinculables · "+r.unmatched+" reservadas por falta de vínculo inequívoco.";
 const verifyLxx=(key,guard,b)=>X.verify(key,T,window.SNTO05,window.SNTO06,guard,(n,m)=>ls("Contrastando libro "+n+" / "+m),b);
 $("lxxImport").onclick=()=>lrun(async({key,guard})=>{
  if(!$("lxxPermission").checked)throw Error("Confirma el uso privado.");
  if(await X.read())throw Error("Ya existe un complemento LXX local. No se sustituirá.");
  const bytes=await X.collect([...$("lxxFolder").files],T,guard,(n,m)=>ls("Validando libro "+n+" / "+m));
  try{const sealed=await X.seal(key,bytes);const result=await verifyLxx(key,guard,sealed);guard();await X.save(sealed);$("lxxFolder").value="";ls("Complemento LXX importado y cifrado. "+report(result))}finally{bytes.fill(0)}
 });
 $("lxxSave").onclick=()=>lrun(async({key,guard})=>{
  if(!$("lxxPermission").checked)throw Error("Confirma el uso privado.");
  const result=await verifyLxx(key,guard),b=await X.read(),client=TV.lxxClient($("token").value.trim());guard();
  await client.publish(new Blob([b]),(n,m)=>{guard();ls("Guardando fragmentos LXX cifrados "+n+" / "+m)},s=>{guard();ls(s)});
  const a=await client.availability(),remote=new Uint8Array(await (await client.download(()=>guard(),a.commit)).arrayBuffer());
  if(await X.sha(remote)!==await X.sha(b))throw Error("La huella remota LXX no coincide.");
  guard();ls("Copia privada LXX guardada y huella confirmada. "+report(result)+" Revoca la credencial de escritura cuando termines.")
 });
 $("lxxRecover").onclick=()=>lrun(async({key,guard})=>{const r=await X.restore(key,$("token").value.trim(),guard,ls);if(!r.active)throw Error("No existe copia privada LXX.");ls("Complemento LXX recuperado. "+report(r))});
 const Y=window.SNTO08Pilot,ps=s=>$("pilotStatus").textContent=s;
 const pilotToken=()=>$("pilotToken").value.trim()||$("token").value.trim();
 function requestPilotStorage(){try{navigator.storage?.persist?.().catch(()=>{})}catch{}}
 function pilotCredentials(t){if(!/^github_pat_[A-Za-z0-9_]+$/.test(t))throw Error("Introduce la credencial GitHub de este complemento. Se necesita permiso Contents: Read and write para guardar; Read para recuperar.");return t}
 function showPilotLocal(r){$("pilotOpen").hidden=!r.active;$("pilotLocalStatus").textContent=r.active?"En este navegador: "+r.translated+" de "+r.total+" traducciones, copia cifrada comprobada.":"En este navegador no se encontró el complemento español."}
 function showPilotRemote(r){$("pilotRemoteStatus").textContent=r===null?"Copia remota no consultada (sin credencial).":r.active?"Copia remota localizada en GitHub.":"No existe una copia remota de traducciones en GitHub."}
 const prun=fn=>run(async()=>{try{const session=await toSession(),result=await fn(session);const local=await Y.inspectLocal(session.key,session.guard);showPilotLocal(local);if(!result.active){ps("No existe una copia privada de traducciones.");showPilotRemote({active:false});return}ps("Traducciones disponibles: "+result.translated+" de "+result.total+" registros."+(result.commit?" Copia privada cifrada confirmada.":""));if(result.commit)showPilotRemote({active:true});status("Operación de traducciones finalizada.")}catch(e){ps("No completado: "+e.message);throw e}});
 $("pilotCheck").onclick=()=>run(async()=>{try{const {key,guard}=await toSession();const local=await Y.inspectLocal(key,guard);showPilotLocal(local);ps(local.active?"Copia local abierta y validada.":"No se encontró una copia local.");const token=pilotToken();if(token){try{showPilotRemote((await Y.inspectCopies(key,token,guard)).remote)}catch(e){$("pilotRemoteStatus").textContent="No se pudo comprobar GitHub: "+e.message}}else showPilotRemote(null);status("Comprobación de traducciones finalizada.")}catch(e){$("pilotOpen").hidden=true;ps("No se pudo comprobar la copia local: "+e.message);throw e}});
 $("pilotImport").onclick=()=>{const file=$("pilotFile").files[0],allowed=$("pilotPermission").checked;requestPilotStorage();return prun(async({key,guard})=>{if(!allowed)throw Error("Confirma el uso privado.");showPilotRemote(null);ps("Iniciando importación local…");const r=await Y.importFile(file,key,guard,window,ps);$("pilotFile").value="";return r})};
 $("pilotSave").onclick=()=>{const file=$("pilotFile").files[0],token=pilotToken(),allowed=$("pilotPermission").checked;requestPilotStorage();return prun(async({key,guard})=>{
  if(!allowed)throw Error("Confirma el uso privado.");pilotCredentials(token);
  try{
   let local=await Y.inspectLocal(key,guard);showPilotLocal(local);
   if(file){ps("Importando y comprobando el archivo antes de sincronizar…");await Y.importFile(file,key,guard,window,ps);$("pilotFile").value="";local=await Y.inspectLocal(key,guard);showPilotLocal(local)}
   if(!local.active)throw Error("No hay copia local. Selecciona el JSON en esta sección y pulsa Guardar y sincronizar.");
   $("pilotRemoteStatus").textContent="Copia local confirmada. Guardado remoto en curso; todavía no confirmado.";
   return await Y.publish(key,token,guard,ps)
  }catch(e){$("pilotRemoteStatus").textContent="Sincronización no confirmada: "+e.message;throw e}
 })};
 $("pilotRecover").onclick=()=>{const token=pilotToken();requestPilotStorage();return prun(({key,guard})=>{pilotCredentials(token);$("pilotRemoteStatus").textContent="Consultando la copia privada…";return Y.recoverLatest(key,token,guard,ps)})};
 $("permission").onchange=sync;
 function recoverAll(){let persistence;try{persistence=navigator.storage?.persist?.()}catch{}return run(async()=>{const result=await window.SNBDAAllRecovery.restore({stores,token:$("token").value.trim(),biblePass:$("biblePass").value,docsPass:$("docsPass").value,remember:$("rememberRecovery").checked,validate,status});try{await persistence}catch{}let durable=false;try{durable=!!await navigator.storage?.persisted?.()}catch{}const out=$("moduleResults");out.replaceChildren();for(const x of result.results){const p=document.createElement("p");p.textContent=x.name+": "+(x.ok?"Verificado":x.error);out.append(p)}failed=!result.complete;$("links").hidden=!result.complete;status((result.complete?"Biblioteca completa: todas las colecciones del inventario privado están verificadas y la sesión se reabrió correctamente.":"Recuperación parcial: se conservaron las colecciones verificadas. Revisa los resultados.")+(durable?" Almacenamiento persistente concedido.":" El navegador no confirmó almacenamiento persistente.")+(!result.sessionVerified?" No se pudo conservar una sesión común: revisa la opción de recordar acceso.":""));})}
 $("recoverHistory").onclick=recoverAll;
 $("localOpen").onclick=()=>run(async()=>{
  await window.SNBDAAllRecovery.openLocal({stores,biblePass:$("biblePass").value,docsPass:$("docsPass").value,remember:$("rememberRecovery").checked});
  $("moduleResults").replaceChildren();$("links").hidden=false;status("Acceso local confirmado. Puedes continuar estudiando sin recuperar ni volver a verificar toda la biblioteca.");
 });
 $("checkRemote").onclick=()=>run(async()=>{
  status("Comprobando el repositorio privado...");
  const r=await G.client($("token").value.trim()).availability();
  status(r.active?"Biblioteca central disponible: "+r.bibles+" Biblias y "+r.documents+" documentos. "+(fullLocal?"Este navegador contiene la biblioteca base; usa Recuperar biblioteca completa para comprobar todos los demás recursos.":"Introduce tus credenciales y pulsa Conectar y recuperar biblioteca."):"Repositorio privado accesible, pero biblioteca central aún no activada. "+(fullLocal?"Introduce tus credenciales y pulsa Activar biblioteca privada.":"No hay recursos que recuperar; activa la biblioteca desde el navegador de origen."));
 });
 $("activate").onclick=()=>run(async()=>{
  if(!$("permission").checked)throw Error("Confirma la autorización de almacenamiento privado.");
  status("Comprobando acceso al repositorio privado de GitHub...");const client=G.client($("token").value.trim());await client.check();const remote=await client.availability();if(remote.active)throw Error("La biblioteca central ya está activada. No se sobrescribirá.");
  const snaps=[];for(const s of stores){status("Verificando "+s.label+" locales...");await s.v.unlock(($(s.pass).value|| (s.owner===P.owners[1]?$("biblePass").value:"")),"unlock");snaps.push(await s.v.snapshot((id,b)=>validate(s,id,b)))}complete(snaps);
  const file=P.encode(snaps);const result=await client.publish(file,(n,total)=>status("Subiendo fragmentos cifrados "+n+"/"+total+"..."));
  status("Biblioteca privada activada: 10 Biblias y 74 documentos; "+(result.bytes/1024/1024).toFixed(1)+" MiB cifrados. Revoca la credencial de escritura y usa una de lectura para otros dispositivos.");$("links").hidden=false;
 });
 $("retrieve").onclick=recoverAll;
 refresh().then(()=>{ready=true;sync();status(fullLocal?"Biblioteca base disponible. Inicia sesión local para leer o recupera recursos únicamente si faltan.":"Biblioteca local incompleta o ausente. Introduce tus datos para recuperar los recursos faltantes.")}).catch(e=>{status("No se pudo iniciar el almacenamiento local: "+e.message+". Comprueba que el navegador permita almacenamiento del sitio; no borres los datos.");});sync();
})();
