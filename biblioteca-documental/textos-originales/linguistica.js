"use strict";
(function(root){
 const string=x=>typeof x==="string"||typeof x==="number"?String(x).trim():"";
 const list=x=>Array.isArray(x)?x.flatMap(list):string(x)?[string(x)]:[];
 const unique=x=>[...new Set(x)];
 const surface=t=>string(t?.surface_nfc)||string(t?.surface_form);
 const letter=/[\p{L}\p{M}\p{N}]/u;
 function codeLinks(token){
  // Consultar solamente códigos Strong tradicionales explícitos, sin deducirlos de dStrong.
  const out=[];
  for(const raw of list(token?.strong_trad)){
   for(const part of raw.split(/[\s,;|/]+/)){
    const m=/^([HG])0*(\d{1,4})$/i.exec(part);if(!m)continue;
    const n=+m[2],prefix=m[1].toUpperCase();if(n>0&&n<=(prefix==="H"?8674:5624))out.push(prefix+n)
   }
  }
  return unique(out)
 }
 function tokenDetails(token){
  const t=token&&typeof token==="object"?token:{};
  return {surface:surface(t),position:string(t.pos),strong:list(t.strong_trad),extended:list(t.dStrong),original:list(t.strong_original),links:codeLinks(t),morph:list(t.morph),system:string(t.morph_system),transliteration:string(t.transliteration),glossEs:string(t.gloss_es),glossEn:string(t.gloss_en),wordType:string(t.word_type),variants:t.variants??null}
 }
 function align(text,tokens){
  // No cambiar el texto, no adivinar alineaciones ni normalizar la presentación.
  // Si un token no coincide, conservar lectura intacta y ofrecer una lista de anotaciones.
  const ts=(Array.isArray(tokens)?tokens:[]).filter(t=>surface(t)),parts=[];let offset=0;
  if(!ts.length)return {aligned:false,parts:[{text}],tokens:ts};
  for(const token of ts){
   const s=surface(token),at=text.indexOf(s,offset);
   if(at<0||letter.test(text.slice(offset,at))||
      (letter.test(s[0]||"")&&at>0&&letter.test(text[at-1]))||
      (letter.test(s[s.length-1]||"")&&letter.test(text[at+s.length]||""))){
    return {aligned:false,parts:[{text}],tokens:ts}
   }
   if(at>offset)parts.push({text:text.slice(offset,at)});
   parts.push({text:text.slice(at,at+s.length),token});offset=at+s.length
  }
  if(letter.test(text.slice(offset)))return {aligned:false,parts:[{text}],tokens:ts};
  if(offset<text.length)parts.push({text:text.slice(offset)});
  return {aligned:true,parts,tokens:ts}
 }
 const variantLabels={edition:"Edición",editions:"Ediciones",witness:"Testimonio",witnesses:"Testimonios",reading:"Lectura",text:"Texto",surface_form:"Forma",surface_nfc:"Forma",type:"Tipo",kind:"Tipo",status:"Estado",note:"Nota",description:"Descripción",qere:"Qere",ketiv:"Ketiv",position:"Posición",order:"Orden",movement:"Desplazamiento",displacement:"Desplazamiento",variant:"Variante",value:"Valor"};
 function variantRows(value){
  const out=[];let limited=false;
  function visit(x,path,depth){
   if(out.length>=160||depth>8){limited=true;return}
   if(x==null||x==="")return;
   if(Array.isArray(x)){x.forEach((v,i)=>visit(v,[...path,String(i+1)],depth+1));return}
   if(typeof x==="object"){for(const [k,v] of Object.entries(x))visit(v,[...path,variantLabels[k]||k],depth+1);return}
   if(["string","number","boolean"].includes(typeof x))out.push({label:path.join(" · ")||"Variante",value:String(x)})
  }
  visit(value,[],0);return {rows:out,limited}
 }
 function morphology(catalog,system,code){
  if(!catalog||typeof catalog!=="object"||!system||!code)return [];
  // Solo correspondencias explícitas de sistema y código; no mezclar familias.
  const matches=[],seen=new Set(),pending=[catalog];
  function add(v){
   if(v==null||typeof v==="boolean")return;
   let description=typeof v==="string"?v:typeof v==="object"?[v.description_es,v.gloss_es,v.label_es,v.meaning_es,v.description,v.label,v.meaning,v.definition,v.expansion].map(string).filter(Boolean).join(" · "):"";
   if(description&&!seen.has(description)){seen.add(description);matches.push(description)}
  }
  while(pending.length){
   const x=pending.pop();if(!x||typeof x!=="object")continue;
   if(Object.hasOwn(x,system)&&x[system]&&typeof x[system]==="object"&&Object.hasOwn(x[system],code))add(x[system][code]);
   if(string(x.morph_system??x.system)===system&&string(x.code??x.morph)===code)add(x);
   for(const v of Object.values(x))if(v&&typeof v==="object")pending.push(v)
  }
  return matches.length===1?matches:[]
 }
 const api={surface,tokenDetails,codeLinks,align,variantRows,morphology};
 if(typeof module==="object"&&module.exports)module.exports=api;else root.SNTO06=api
})(globalThis);
