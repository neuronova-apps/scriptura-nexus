"use strict";
(function(root){
 const revision="02843f07cbb5009e00999a7c0efead6430dbb6e7";
 let cached=null;
 async function inventory(){
  if(!cached)cached=fetch("datos/step-morfologia-es.json?v=080",{credentials:"omit"}).then(r=>{if(!r.ok)throw Error("Inventario morfológico no disponible.");return r.json()}).then(d=>{if(d.revision!==revision||Object.keys(d.entries?.H||{}).length!==921||Object.keys(d.entries?.G||{}).length!==1644)throw Error("Inventario morfológico incompleto.");return d.entries}).catch(e=>{cached=null;throw e});
  return cached
 }
 function decode(raw,prefix,entries){
  const text=String(raw||"").trim();
  if(!text||!["H","G"].includes(prefix))return [];
  const lookup=entries?.[prefix]||{};
  // A backslash or an ambiguous Greek combination is not silently assigned to a particular witness.
  if(prefix==="G"){return [{code:text,fields:lookup[text]||null}]}
  const parts=text.split("/");
  let language=/^[HA]/.test(parts[0])?parts[0][0]:null;
  if(!language||parts.some(p=>!p||!/^[A-Za-z0-9-]+$/.test(p)))return [{code:text,fields:lookup[text]||null}];
  return parts.map((p,i)=>{
   const hasExplicit=/^[HA]/.test(p)&&!!lookup[p];
   // In TEHMC, the language marker is replaced by "/" between constituent codes.
   if(i===0||hasExplicit)language=p[0];
   const code=i===0||hasExplicit?p:language+p;
   return {code,fields:lookup[code]||null}
  })
 }
 function analyze(raw,prefix,entries,segments=[],form=""){
  const groups=decode(raw,prefix,entries);
  const aligned=prefix==="H"&&groups.length===segments.length&&groups.length>1&&!String(form).includes("\\")&&groups.every(x=>x.fields);
  return {groups,aligned,complete:groups.length>0&&groups.every(x=>x.fields&&x.fields.length>0),segments:aligned?segments:[]}
 }
 root.SNStrongMorphology={revision,inventory,decode,analyze};
})(typeof window==="undefined"?globalThis:window);
