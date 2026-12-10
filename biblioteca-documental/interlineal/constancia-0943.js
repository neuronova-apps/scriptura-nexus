"use strict";
(function(root){
 const SCHEMA="SN-BDA-09-PORTABLE-PROOF-1";
 const key=id=>id+"|"+SCHEMA;
 function valid(p,id,counts){
  if(p?.schema!==SCHEMA||!["saved","recovered"].includes(p.action)||p.collection!==id||p.catalogVersion!=="09.3-index-3"||p.linguisticVersion!=="09.4-ling-1"||p.crossVersion!=="09.4-cotejo-1"||p.verified!==true||! /^[a-f0-9]{40}$/.test(p.remoteCommit||"")||! /^[a-f0-9]{64}$/.test(p.dictionarySHA256||"")||!Number.isSafeInteger(p.encryptedBytes)||p.encryptedBytes<29||p.encryptedBytes>32*1024*1024+28||!counts||!p.counts)return false;
  const fields=Object.keys(counts).filter(k=>k!=="states");
  return fields.every(k=>counts[k]===p.counts[k])&&Object.keys(counts.states||{}).length===Object.keys(p.counts.states||{}).length&&Object.keys(counts.states||{}).every(k=>counts.states[k]===p.counts.states[k])
 }
 async function save(C,cryptoKey,id,counts,p,guard){if(!valid(p,id,counts))throw Error("Constancia incompatible con el catálogo.");const k=key(id),b=await C.seal(cryptoKey,k,p);guard();await C.write(k,b,guard);guard();return p}
 async function read(C,cryptoKey,id,counts,guard){const k=key(id),b=await C.read(k);guard();if(!b)return null;const p=await C.unseal(cryptoKey,k,b);guard();if(!valid(p,id,counts))throw Error("Constancia local incompatible.");return p}
 const api={SCHEMA,key,valid,save,read};if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA09Proof=api;
})(globalThis);
