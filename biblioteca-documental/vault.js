"use strict";
window.SNPBibleVault = function makeVault(owner){
  const dbName="sn-bda-bible-v1-"+owner, MAX=64*1024*1024, encoder=new TextEncoder();
  let key=null, db=null, profile=null, generation=0;
  const request=r=>new Promise((resolve,reject)=>{r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error||Error("Caché local no disponible"))});
  const complete=tx=>new Promise((resolve,reject)=>{tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error||Error("Operación local cancelada"));tx.onerror=()=>{}});
  async function open(){
    if(db)return db;
    const g=generation;
    db=await new Promise((resolve,reject)=>{
      const r=indexedDB.open(dbName,1);
      r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore("profile");d.createObjectStore("data");d.createObjectStore("sizes",{keyPath:"id"})};
      r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error("Cierra otras pestañas de SNP y vuelve a intentar."));
    });
    if(g!==generation){db.close();db=null;throw Error("Caché bloqueada")}
    db.onversionchange=()=>{db?.close();db=null;key=null;generation++};return db;
  }
  const aad=id=>encoder.encode("SN-BDA-BIBLE-v1|"+owner+"|"+id);
  async function encrypt(k,bytes,id){
    const iv=crypto.getRandomValues(new Uint8Array(12));
    const cipher=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:aad(id)},k,bytes);
    return {iv,cipher};
  }
  async function decrypt(k,record,id){
    return new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv:record.iv,additionalData:aad(id)},k,record.cipher));
  }
  async function unlock(pass,mode='auto'){
    if(typeof pass!=="string"||pass.length<14||pass.length>256)throw Error("Usa una frase local de 14 a 256 caracteres, distinta de tu contraseña de SNP.");
    const g=generation,d=await open();
    let p=await request(d.transaction("profile").objectStore("profile").get("v1"));
    if(mode==="create"&&p)throw Error("Ya existe una frase local. Usa Desbloquear caché.");
    if(mode==="unlock"&&!p)throw Error("No existe una caché configurada. Usa Crear y activar caché.");
    const salt=p?.salt||crypto.getRandomValues(new Uint8Array(16));
    const base=await crypto.subtle.importKey("raw",encoder.encode(pass),"PBKDF2",false,["deriveKey"]);
    const derived=await crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:600000,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
    if(g!==generation)throw Error("Caché bloqueada");
    if(p){
      try{const proof=await decrypt(derived,p.proof,"proof");if(new TextDecoder().decode(proof)!=="SNP-cache-v1")throw Error("proof")}catch{throw Error("Frase local incorrecta. No se modificó la caché.")}
    }else{
      p={salt,proof:await encrypt(derived,encoder.encode("SNP-cache-v1"),"proof")};
      if(g!==generation)throw Error("Caché bloqueada");
      const tx=d.transaction("profile","readwrite"),done=complete(tx);tx.objectStore("profile").add(p,"v1");await done;
    }
    if(g!==generation)throw Error("Caché bloqueada");
    profile=p;key=derived;
  }
  function lock(){generation++;key=null;profile=null;if(db){db.close();db=null}}
  async function get(id,expectedSize){
    if(!key)return null;
    const k=key,g=generation,d=await open(),r=await request(d.transaction("data").objectStore("data").get(id));
    if(!r||g!==generation||r.cipher.byteLength!==expectedSize+16)return null;
    try{const bytes=await decrypt(k,r,id);return g===generation?bytes:null}catch{return null}
  }
  async function put(id,bytes){
    if(!key||bytes.byteLength>MAX)throw Error("Archivo local demasiado grande o biblioteca bloqueada");
    const k=key,g=generation,record=await encrypt(k,bytes,id);if(g!==generation)return;
    const d=await open();if(g!==generation)return;
    const tx=d.transaction(["data","sizes","profile"],"readwrite"),done=complete(tx),data=tx.objectStore("data"),sizes=tx.objectStore("sizes");
    // A simultaneous purge in another tab must not recreate orphaned ciphertext.
    const check=tx.objectStore("profile").get("v1");
    check.onsuccess=()=>{
      const p=check.result;
      if(!p||!profile||String(p.salt)!==String(profile.salt)||g!==generation){tx.abort();return}
      const all=sizes.getAll();
      all.onsuccess=()=>{
        const rows=all.result.filter(r=>r.id!==id).sort((a,b)=>a.at-b.at);
        const size=record.cipher.byteLength+record.iv.byteLength;
        let total=rows.reduce((sum,r)=>sum+r.size,0)+size;
        // Biblioteca persistente: nunca expulsar otras ediciones automáticamente.
        data.put(record,id);sizes.put({id,size,at:Date.now()});
      };
    };
    await done;
  }
  async function purge(){
    lock();const d=await open(),tx=d.transaction(["profile","data","sizes"],"readwrite"),done=complete(tx);
    for(const s of ["profile","data","sizes"])tx.objectStore(s).clear();await done;lock();
  }
  async function inspect(){const d=await open(),tx=d.transaction(["profile","sizes"]),p=tx.objectStore("profile").get("v1"),r=tx.objectStore("sizes").getAll();const [stored,rows]=await Promise.all([request(p),request(r)]);return {configured:!!stored,bytes:rows.reduce((n,row)=>n+row.size,0),files:rows.length,entries:rows.map(row=>({id:row.id,bytes:row.size-28})),unlocked:!!key};}
  async function size(){return (await inspect()).bytes}
  return {unlock,lock,get,put,purge,size,inspect,isUnlocked:()=>!!key,max:MAX};
};
