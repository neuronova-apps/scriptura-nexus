"use strict";
(function(root){
 const DB="sn-bda-interlineal-indice-v1",enc=new TextEncoder(),dec=new TextDecoder("utf-8",{fatal:true}),MAX=32*1024*1024;
 function aad(binding){return enc.encode("SN-BDA-09-CATALOG|"+binding)}
 async function seal(key,binding,obj){const raw=enc.encode(JSON.stringify(obj));if(raw.length>MAX)throw Error("Índice demasiado grande.");const iv=crypto.getRandomValues(new Uint8Array(12)),cipher=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:aad(binding)},key,raw);return new Blob([iv,cipher])}
 async function unseal(key,binding,b){if(!b||b.size<29||b.size>MAX+28)throw Error("Índice incompatible.");return JSON.parse(dec.decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:await b.slice(0,12).arrayBuffer(),additionalData:aad(binding)},key,await b.slice(12).arrayBuffer())))}
 const open=()=>new Promise((ok,no)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore("catalog");r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(Error("Cierra otras pestañas."))});
 async function read(id){const d=await open();try{return await new Promise((ok,no)=>{const r=d.transaction("catalog").objectStore("catalog").get(id);r.onsuccess=()=>ok(r.result||null);r.onerror=()=>no(r.error)})}finally{d.close()}}
 async function write(id,b,guard){const d=await open();try{guard();await new Promise((ok,no)=>{const tx=d.transaction("catalog","readwrite");tx.oncomplete=ok;tx.onabort=()=>no(tx.error||Error("No se guardó el índice."));tx.objectStore("catalog").put(b,id)})}finally{d.close()}}
 const api={seal,unseal,read,write};if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA09IndexCache=api;
})(globalThis);
