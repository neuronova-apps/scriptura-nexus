"use strict";
(function(root){
 const OWNER="documentos-locales-v1";
 async function restore(v,token,pass,other,remember,status=()=>{},deps=root){
  const M=deps.SNBDA10,I=deps.SNBDA102,R=deps.SNBDA10Remote,S=deps.SNBDASession;
  const info=await v.inspect();let resumed=null;
  if(!info.configured){
   if(!pass)throw Error("Escribe la frase original de la biblioteca documental.");
   status("Recuperando la configuración documental original…");
   const central=deps.SNBDAcentral.client(token),file=await central.download((n,m)=>status("Configuración documental: fragmento "+n+" de "+m)),snaps=await deps.SNBDAPortable.decode(file);
   const doc=snaps.find(x=>x.owner===OWNER);if(snaps.length!==2||doc?.entries.length!==74||snaps.find(x=>x.owner==="biblioteca-local")?.entries.length!==10)throw Error("Inventario central incompatible.");
   await v.recover(doc,pass,(id,bytes)=>deps.SNBDADocs.validate(bytes,id));
  }
  if(pass)await v.unlock(pass,"unlock");else{resumed=await S.resume(v,OWNER);if(!resumed)throw Error("Escribe la frase original de la biblioteca documental.");}
  const guard=()=>{if(!v.isUnlocked())throw Error("Sesión cerrada.");},key=v.sessionKey();guard();
  const initial=await M.read();let pack=initial?await M.open(key,initial,guard):null;
  const localIndices=await I.read();let indices=localIndices?await I.open(key,localIndices,guard):null;
  let body=null,indexBody=null;
  if(!pack?.acceptance){status("Recuperando 37 documentos de Historia…");const c=R.client(token),a=await c.availability();if(!a.active)throw Error("No existe copia privada de Historia.");body=await c.download((n,m)=>status("Historia: fragmento "+n+" de "+m),a.commit);pack=await M.open(key,body,guard);if(!pack.acceptance)throw Error("El corpus remoto no corresponde al inventario aceptado.")}
  if(!indices){status("Recuperando los diez índices…");const c=R.indexClient(token),a=await c.availability();if(!a.active)throw Error("No existe copia privada de índices.");indexBody=await c.download((n,m)=>status("Índices: fragmento "+n+" de "+m),a.commit);indices=await I.open(key,indexBody,guard)}
  // Validate both before inserting either; an existing entry is never replaced.
  guard();if(body)await M.save(body,guard,true);if(indexBody)await I.save(indexBody,guard);
  const fresh=deps.SNPBibleVault(OWNER);
  try{await fresh.resumeSession(key);const stored=await M.read(),storedIndices=await I.read();const p=await M.open(fresh.sessionKey(),stored,guard),i=await I.open(fresh.sessionKey(),storedIndices,guard);if(!p.acceptance||p.rows.length!==37||i.rows.length!==10)throw Error("Recuperación local incompleta.");}finally{fresh.lock()}
  const session=pass?await S.startIndependent(v,OWNER,pass,other||pass,remember,"unlock"):resumed;
  return {documents:37,indices:10,session:session?.mode||"manual",warning:session?.warning||"",downloaded:!!body||!!indexBody||!info.configured};
 }
 const api={restore};if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDAHFCRecovery=api;
})(globalThis);
