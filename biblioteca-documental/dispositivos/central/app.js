"use strict";
(()=>{
 const $=id=>document.getElementById(id),P=window.SNBDAPortable,M=window.SNBDA,D=window.SNBDADocs,G=window.SNBDAcentral;
 const stores=P.owners.map((owner,i)=>({owner,v:window.SNPBibleVault(owner),label:i?"Documentos":"Biblias",pass:i?"docsPass":"biblePass",count:i?74:10}));
 let ready=false,busy=false,fullLocal=false;
 function status(s){$("status").textContent=s}
 function sync(){for(const id of ["retrieve","activate","checkRemote","token","biblePass","docsPass","permission"])$(id).disabled=!ready||busy;$("activate").disabled=!ready||busy||!fullLocal||!$("permission").checked}
 async function refresh(){const out=[],counts=[];for(const s of stores){const info=await s.v.inspect();counts.push(info.files===s.count);out.push(s.label+": "+info.files+"/"+s.count)}fullLocal=counts.every(Boolean);$("inventory").textContent=out.join(" | ");$("activationBox").hidden=!fullLocal;$("retrieve").hidden=fullLocal;$("operationTitle").textContent=fullLocal?"Activar biblioteca privada desde este navegador":"Recuperar biblioteca en este dispositivo";$("operationHint").textContent=fullLocal?"Este navegador contiene las colecciones completas. Escribe el token con permiso de escritura y las dos frases, marca la autorización y pulsa Activar biblioteca privada. No descargues ningún archivo.":"Este navegador no contiene las dos colecciones completas. Primero activa la biblioteca desde tu computadora de origen. Después podrás recuperarla aquí con el token de lectura y tus frases originales.";sync()}
 async function validate(s,id,bytes){if(s.owner===P.owners[0]){const p=M.unpack(bytes);if(p.code!==id||!M.codes.includes(id))throw Error("Edición no reconocida");const v=await M.validate(p.raw,p.bundle,p.origin);if(!window.SNBDAHistoricalCheck(id,v)||window.SNBDAIdentify(v.hash,p.raw.length)!==id)throw Error("Original bíblico no conforme")}else await D.validate(bytes,id)}
 function complete(snaps){if(snaps.length!==2||stores.some(s=>snaps.find(x=>x.owner===s.owner)?.entries.length!==s.count))throw Error("La biblioteca central requiere las 10 Biblias y 74 documentos completos.")}
 async function run(fn){if(busy||!ready)return;busy=true;sync();$("links").hidden=true;status("Comprobando...");try{await fn()}catch(e){status("No completado: "+e.message)}finally{for(const s of stores){s.v.lock();$(s.pass).value=""}$("token").value="";busy=false;sync();try{await refresh()}catch{}}}
 $("permission").onchange=sync;
 $("checkRemote").onclick=()=>run(async()=>{
  status("Comprobando el repositorio privado...");
  const r=await G.client($("token").value.trim()).availability();
  status(r.active?"Biblioteca central disponible: "+r.bibles+" Biblias y "+r.documents+" documentos. "+(fullLocal?"Este navegador ya contiene las colecciones.":"Introduce tus credenciales y pulsa Conectar y recuperar biblioteca."):"Repositorio privado accesible, pero biblioteca central aún no activada. "+(fullLocal?"Introduce tus credenciales y pulsa Activar biblioteca privada.":"No hay recursos que recuperar; activa la biblioteca desde el navegador de origen."));
 });
 $("activate").onclick=()=>run(async()=>{
  if(!$("permission").checked)throw Error("Confirma la autorización de almacenamiento privado.");
  status("Comprobando acceso al repositorio privado de GitHub...");const client=G.client($("token").value.trim());await client.check();const remote=await client.availability();if(remote.active)throw Error("La biblioteca central ya está activada. No se sobrescribirá.");
  const snaps=[];for(const s of stores){status("Verificando "+s.label+" locales...");await s.v.unlock($(s.pass).value,"unlock");snaps.push(await s.v.snapshot((id,b)=>validate(s,id,b)))}complete(snaps);
  const file=P.encode(snaps);const result=await client.publish(file,(n,total)=>status("Subiendo fragmentos cifrados "+n+"/"+total+"..."));
  status("Biblioteca privada activada: 10 Biblias y 74 documentos; "+(result.bytes/1024/1024).toFixed(1)+" MiB cifrados. Revoca la credencial de escritura y usa una de lectura para otros dispositivos.");$("links").hidden=false;
 });
 $("retrieve").onclick=()=>run(async()=>{
  const empty=[];for(const s of stores){const info=await s.v.inspect();if(info.configured){if(info.files!==s.count)throw Error(s.label+": biblioteca existente incompleta. No se sobrescribirá. Conserva la copia local y usa un perfil nuevo para recuperar la colección central.");await s.v.unlock($(s.pass).value,"unlock");await s.v.snapshot((id,b)=>validate(s,id,b))}else empty.push(s)}
  if(!empty.length){status("Las dos bibliotecas ya están completas en este navegador. No necesitas descargarlas nuevamente.");$("links").hidden=false;return}
  status("Conectando a la biblioteca privada de GitHub...");const client=G.client($("token").value.trim());const file=await client.download((n,total)=>status("Recuperando fragmentos cifrados "+n+"/"+total+"..."));const snaps=await P.decode(file);complete(snaps);
  const out=[];for(const s of empty){try{status("Verificando y restaurando "+s.label+"...");const n=await s.v.restore(snaps.find(x=>x.owner===s.owner),$(s.pass).value,(id,b)=>validate(s,id,b));out.push(s.label+": "+n+" restaurados")}catch(e){out.push(s.label+": "+e.message)}}
  const counts=await Promise.all(stores.map(s=>s.v.inspect()));const ok=counts.every((r,i)=>r.files===stores[i].count);status(out.join(" | ")+(ok?". Biblioteca disponible. Abre el lector y desbloquea con tu frase.":". Recuperación incompleta; revisa las frases y repite la conexión."));$("links").hidden=!ok;
 });
 refresh().then(()=>{ready=true;sync();status(fullLocal?"Biblioteca local completa. Introduce tus datos para activarla.":"Biblioteca local incompleta o ausente. Recupera únicamente después de activar la biblioteca central.")}).catch(e=>{status("No se pudo iniciar el almacenamiento local: "+e.message+". Comprueba que el navegador permita almacenamiento del sitio; no borres los datos.");});sync();
})();
