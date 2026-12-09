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
  // Composite Greek annotations enumerate lexical constituents, not surface morphemes.
  if(prefix==="G"){
   const parts=text.split(/\s+\+\s+/),groups=[];
   if(!/^[A-Za-z0-9-]+$/.test(parts[0]))return [{code:text,fields:lookup[text]||null}];
   groups.push({code:parts[0],fields:lookup[parts[0]]||null});
   for(const p of parts.slice(1)){const m=/^(G\d{1,4}[A-Za-z]*)=([A-Za-z0-9-]+)$/.exec(p);if(!m)return [{code:text,fields:lookup[text]||null}];groups.push({code:m[2],strong:"G"+Number(m[1].match(/\d+/)[0]),fields:lookup[m[2]]||null})}
   return groups
  }
  // Double slashes occur at word boundaries and special source layouts. Decode each
  // group but do not claim a surface alignment for them.
  const parts=text.split(/\/{1,2}/);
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
  const suffix=String(form).split("\\").slice(1);
  const trailingPunctuation=suffix.every(x=>/^[\s\u05be\u05c0\u05c3\u05c6\u05f3\u05f4]+$/u.test(x)||/^[פס]$/u.test(x));
  const aligned=prefix==="H"&&!String(raw).includes("//")&&!String(form).includes("//")&&groups.length===segments.length&&groups.length>1&&trailingPunctuation&&groups.every(x=>x.fields)&&segments.every(x=>/[\u05d0-\u05ea]/u.test(x));
  return {groups,aligned,complete:groups.length>0&&groups.every(x=>x.fields&&x.fields.length>0),segments:aligned?segments:[]}
 }
 root.SNStrongMorphology={revision,inventory,decode,analyze};
})(typeof window==="undefined"?globalThis:window);
