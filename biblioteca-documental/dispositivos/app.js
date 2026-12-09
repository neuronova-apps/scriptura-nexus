"use strict";
(()=>{
 const $=id=>document.getElementById(id),P=window.SNBDAPortable,M=window.SNBDA,D=window.SNBDADocs;
 const stores=P.owners.map((owner,i)=>({owner,v:window.SNPBibleVault(owner),label:i?"Documentos":"Biblias",check:i?"docs":"bible",pass:i?"docsPass":"biblePass"}));
 let busy=false,ready=false;
 function sync(){for(const id of ["export","restore","file","bible","docs","biblePass","docsPass"])$(id).disabled=!ready||busy}
 async function refresh(){const details=[];for(const s of stores){const r=await s.v.inspect();details.push(s.label+": "+r.files+" archivos · "+(r.configured?"biblioteca existente":"sin biblioteca"))}$("inventory").textContent=details.join(" | ")}
 async function validate(s,id,bytes){if(s.owner===P.owners[0]){const p=M.unpack(bytes);if(p.code!==id||!M.codes.includes(id))throw Error("Edición no reconocida");const v=await M.validate(p.raw,p.bundle,p.origin);if(!window.SNBDAHistoricalCheck(id,v)||window.SNBDAIdentify(v.hash,p.raw.length)!==id)throw Error("Original bíblico no conforme")}else await D.validate(bytes,id)}
 async function run(fn){if(!ready||busy)return;busy=true;sync();$("result").textContent="Comprobando archivos...";try{await fn()}catch(e){$("result").textContent="No completado: "+e.message}finally{for(const s of stores){s.v.lock();$(s.pass).value=""}busy=false;sync();try{await refresh()}catch{}}}
 function selected(){const a=stores.filter(s=>$(s.check).checked);if(!a.length)throw Error("Selecciona al menos una colección");return a}
 $("export").onclick=()=>run(async()=>{
  const snaps=[];for(const s of selected()){await s.v.unlock($(s.pass).value,"unlock");snaps.push(await s.v.snapshot((id,b)=>validate(s,id,b)))}
  const blob=P.encode(snaps),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="Scriptura-Nexus-privado.snbda";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  $("result").textContent="Copia cifrada creada: "+snaps.map(s=>s.entries.length).join(" + ")+" archivos. Conserva las frases originales.";
 });
 $("restore").onclick=()=>run(async()=>{
  const f=$("file").files[0];if(!f)throw Error("Selecciona una copia .snbda");const snaps=await P.decode(f),out=[];
  for(const s of selected()){const snap=snaps.find(x=>x.owner===s.owner);if(!snap){out.push(s.label+": no incluida");continue}try{const n=await s.v.restore(snap,$(s.pass).value,(id,b)=>validate(s,id,b));out.push(s.label+": "+n+" restaurados")}catch(e){out.push(s.label+": "+e.message)}}
  $("result").textContent=out.join(" | ")+". Abre el módulo correspondiente y desbloquéalo."; $("file").value="";
 });
 refresh().then(()=>{ready=true;sync()}).catch(e=>{$("inventory").textContent="No se pudo iniciar: "+e.message});sync();
})();
