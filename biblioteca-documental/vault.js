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
    if(mode==="unlock"&&!p)throw Error("No existe una caché configurada en este navegador. Si ya tienes respaldo privado, recupera la biblioteca con las frases originales; no crees otra caché.");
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

  // Portable backup contains the existing authenticated ciphertext, not decrypted contents.
  async function snapshot(validate){
    if(!key)throw Error("Desbloquea primero la biblioteca");
    const k=key,g=generation,d=await open(),tx=d.transaction(["profile","data","sizes"]);
    const [p,ids,records,rows]=await Promise.all([request(tx.objectStore("profile").get("v1")),request(tx.objectStore("data").getAllKeys()),request(tx.objectStore("data").getAll()),request(tx.objectStore("sizes").getAll())]);
    if(g!==generation||!p||String(p.salt)!==String(profile.salt)||!ids.length||ids.length!==rows.length)throw Error("Biblioteca vacía o inconsistente");
    const entries=[];
    for(let i=0;i<ids.length;i++){const id=ids[i],r=records[i],size=rows.find(x=>x.id===id);if(!size||size.size!==r.iv.byteLength+r.cipher.byteLength)throw Error("Tamaño local inconsistente");
      const bytes=await decrypt(k,r,id);await validate(id,bytes);entries.push({id,iv:r.iv,cipher:r.cipher});
    }
    if(g!==generation)throw Error("Biblioteca bloqueada");
    const seal=await encrypt(k,encoder.encode(JSON.stringify(entries.map(r=>[r.id,r.cipher.byteLength]))),"portable-manifest-v1");
    if(g!==generation)throw Error("Biblioteca bloqueada");
    return {owner,salt:p.salt,proof:p.proof,seal,entries};
  }
  async function restore(snapshot,pass,validate){
    if(snapshot.owner!==owner||typeof pass!=="string"||pass.length<14||pass.length>256)throw Error("Colección o frase incorrecta");
    if((await inspect()).configured)throw Error("Ya existe una biblioteca en este navegador. No se sustituirá.");
    const g=generation,d=await open(),p={salt:snapshot.salt,proof:snapshot.proof};
    const base=await crypto.subtle.importKey("raw",encoder.encode(pass),"PBKDF2",false,["deriveKey"]);
    const derived=await crypto.subtle.deriveKey({name:"PBKDF2",salt:p.salt,iterations:600000,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
    try{if(new TextDecoder().decode(await decrypt(derived,p.proof,"proof"))!=="SNP-cache-v1")throw Error("proof")}catch{throw Error("Frase de origen incorrecta o copia dañada. No se guardó nada.")}
    const expected=JSON.stringify(snapshot.entries.map(r=>[r.id,r.cipher.byteLength]));
    if(new TextDecoder().decode(await decrypt(derived,snapshot.seal,"portable-manifest-v1"))!==expected)throw Error("Inventario de copia alterado");
    for(const r of snapshot.entries){if(r.cipher.byteLength>MAX+16)throw Error("Registro demasiado grande");await validate(r.id,await decrypt(derived,r,r.id))}
    if(g!==generation)throw Error("Operación cancelada");
    const tx=d.transaction(["profile","data","sizes"],"readwrite"),done=complete(tx),profiles=tx.objectStore("profile"),data=tx.objectStore("data"),sizes=tx.objectStore("sizes");
    const check=profiles.get("v1");check.onsuccess=()=>{if(check.result||g!==generation){tx.abort();return}const count=data.count();count.onsuccess=()=>{if(count.result||g!==generation){tx.abort();return}const sc=sizes.count();sc.onsuccess=()=>{if(sc.result||g!==generation){tx.abort();return}profiles.add(p,"v1");for(const r of snapshot.entries){data.add({iv:r.iv,cipher:r.cipher},r.id);sizes.add({id:r.id,size:r.cipher.byteLength+r.iv.byteLength,at:Date.now()})}}}};
    await done;lock();return snapshot.entries.length;
  }

  // Central recovery: fill missing entries; a configured but empty vault can adopt
  // the verified remote profile. Never replace an existing encrypted record.
  async function recover(snapshot,pass,validate){
    if(snapshot.owner!==owner||typeof pass!=="string"||pass.length<14||pass.length>256)throw Error("Colección o frase incorrecta");
    const g=generation,d=await open(),remote={salt:snapshot.salt,proof:snapshot.proof};
    const base=await crypto.subtle.importKey("raw",encoder.encode(pass),"PBKDF2",false,["deriveKey"]);
    const derive=salt=>crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:600000,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
    const remoteKey=await derive(remote.salt);
    async function prove(k,p,message){try{if(new TextDecoder().decode(await decrypt(k,p.proof,"proof"))!=="SNP-cache-v1")throw Error("proof")}catch{throw Error(message)}}
    await prove(remoteKey,remote,"Frase de origen incorrecta o copia dañada. No se guardó nada.");
    const ids=snapshot.entries.map(r=>r.id),expected=JSON.stringify(snapshot.entries.map(r=>[r.id,r.cipher.byteLength]));
    if(!ids.length||new Set(ids).size!==ids.length||new TextDecoder().decode(await decrypt(remoteKey,snapshot.seal,"portable-manifest-v1"))!==expected)throw Error("Inventario de copia alterado");
    const tx0=d.transaction(["profile","data","sizes"]),[local,keys,rows]=await Promise.all([request(tx0.objectStore("profile").get("v1")),request(tx0.objectStore("data").getAllKeys()),request(tx0.objectStore("sizes").getAll())]);
    if(keys.length!==rows.length||keys.some(id=>!ids.includes(id)||!rows.some(r=>r.id===id))||keys.length&&!local)throw Error("Inventario local incompatible. No se modificó.");
    const preserve=keys.length>0,localKey=preserve?await derive(local.salt):remoteKey;
    if(preserve)await prove(localKey,local,"La frase original no abre la colección local con archivos. Se conservaron sin cambios.");
    const kept=new Map(),add=[];
    for(const r of snapshot.entries){
      if(r.cipher.byteLength>MAX+16)throw Error("Registro demasiado grande");
      const bytes=await decrypt(remoteKey,r,r.id);await validate(r.id,bytes);
      if(keys.includes(r.id)){
        const old=await request(d.transaction("data").objectStore("data").get(r.id)),row=rows.find(x=>x.id===r.id);
        if(!old||old.iv.byteLength+old.cipher.byteLength!==row.size)throw Error("Copia local inconsistente");
        await validate(r.id,await decrypt(localKey,old,r.id));kept.set(r.id,{iv:old.iv,size:old.cipher.byteLength});
      }else{const record=preserve?await encrypt(localKey,bytes,r.id):{iv:r.iv,cipher:r.cipher};add.push({id:r.id,...record})}
    }
    if(g!==generation)throw Error("Operación cancelada");
    const same=(a,b)=>!!a&&!!b&&String(new Uint8Array(a))===String(new Uint8Array(b));
    const tx=d.transaction(["profile","data","sizes"],"readwrite"),done=complete(tx),profiles=tx.objectStore("profile"),data=tx.objectStore("data"),sizes=tx.objectStore("sizes");
    const check=profiles.get("v1"),ks=data.getAllKeys(),ss=sizes.getAll();
    let pending=3;
    function checked(){
      if(--pending)return;
      const p=check.result,k=ks.result,s=ss.result;
      if(g!==generation||!!p!==!!local||local&&(!same(p.salt,local.salt)||!same(p.proof.iv,local.proof.iv))||k.length!==keys.length||k.some(id=>!keys.includes(id))||s.length!==rows.length||s.some(r=>!rows.some(o=>o.id===r.id&&o.size===r.size&&o.at===r.at))){tx.abort();return}
      let remaining=keys.length;
      function write(){if(!preserve)profiles.put(remote,"v1");for(const r of add){data.add({iv:r.iv,cipher:r.cipher},r.id);sizes.add({id:r.id,size:r.cipher.byteLength+r.iv.byteLength,at:Date.now()})}}
      if(!remaining){write();return}
      for(const id of keys){const req=data.get(id);req.onsuccess=()=>{const r=req.result,v=kept.get(id);if(!r||!same(r.iv,v.iv)||r.cipher.byteLength!==v.size){tx.abort();return}if(!--remaining)write()}}
    }
    check.onsuccess=ks.onsuccess=ss.onsuccess=checked;
    await done;lock();return {added:add.length,preserved:keys.length,total:ids.length};
  }

  // Only non-exportable WebCrypto keys, never the original passphrase.
  function sessionKey(){if(!key||!profile)throw Error("Biblioteca bloqueada");return key}
  async function resumeSession(candidate){
    if(!candidate||candidate.type!=="secret"||candidate.extractable!==false||candidate.algorithm?.name!=="AES-GCM"||candidate.algorithm?.length!==256||!candidate.usages.includes("decrypt")||!candidate.usages.includes("encrypt"))throw Error("Clave de sesión inválida");
    const g=generation,d=await open(),p=await request(d.transaction("profile").objectStore("profile").get("v1"));
    if(!p)throw Error("No existe biblioteca local");
    try{if(new TextDecoder().decode(await decrypt(candidate,p.proof,"proof"))!=="SNP-cache-v1")throw Error("proof")}catch{throw Error("La sesión no corresponde a esta biblioteca")}
    if(g!==generation)throw Error("Sesión cancelada");
    profile=p;key=candidate;
  }
  async function size(){return (await inspect()).bytes}
  return {unlock,lock,get,put,purge,size,inspect,snapshot,restore,recover,sessionKey,resumeSession,isUnlocked:()=>!!key,max:MAX};
};
