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
  return {surface:surface(t),position:string(t.pos),strong:list(t.strong_trad),extended:list(t.dStrong),original:list(t.strong_original),links:codeLinks(t),morph:list(t.morph),system:string(t.morph_system),transliteration:string(t.transliteration),glossEs:string(t.gloss_es),glossEn:string(t.gloss_en),wordType:string(t.word_type),variants:t.variants??null,analyses:Array.isArray(t.source_analyses)?t.source_analyses.map(a=>({sourceCode:string(a.sourceCode),code:string(a.code),morph:string(a.morph)})):[]}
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
 // Equivalencia canónica y segmentación comprobada de toda la secuencia.
 // Se mantiene el texto original, sin añadir, quitar o reordenar letras.
 function segmented(text,tokens){
  const ts=(Array.isArray(tokens)?tokens:[]).filter(t=>surface(t)),parts=[];
  if(!ts.length)return null;
  const spans=[...text.matchAll(/\P{M}\p{M}*|\p{M}+/gu)].map(m=>({s:m[0],at:m.index,end:m.index+m[0].length,n:m[0].normalize("NFC")}));
  let i=0,offset=0;
  for(const t of ts){
   const desired=[...surface(t).matchAll(/\P{M}\p{M}*|\p{M}+/gu)].map(m=>m[0].normalize("NFC"));
   if(!desired.length||!letter.test(surface(t)))return null;
   // Solo se saltan signos y separadores que están literalmente en la fuente.
   while(i<spans.length&&spans[i].n!==desired[0]&&!letter.test(spans[i].s))i++;
   const first=i;
   for(const unit of desired){if(i>=spans.length||spans[i].n!==unit)return null;i++}
   const start=spans[first].at,end=spans[i-1].end;
   if(start>offset)parts.push({text:text.slice(offset,start)});
   parts.push({text:text.slice(start,end),token:t});offset=end
  }
  if(spans.slice(i).some(x=>letter.test(x.s)))return null;
  if(offset<text.length)parts.push({text:text.slice(offset)});
  return {aligned:true,parts,tokens:ts,mode:"segmented"}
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

 // Proyección de lectura de fuentes DOCX con anotaciones incrustadas.
 // La cadena custodiada no se altera. Solo se separan grupos reconocidos.
 const docx=new Set(["HEB_OT_PLUS","GRK_OT_PLUS","GRK_NT_WH_PLUS"]);
 // Los localizadores editoriales no son palabras de la lectura. Admitir
 // sufijo de hasta tres letras griegas/latinas y conservar todo el marcador.
 function locatorPattern(ed,global=false){
  const suffix="(?:[a-z]|(?=\\p{Script=Greek})\\p{L}){0,3}";
  const base="\\d{1,3}:\\d{1,3}"+suffix;
  if(ed.id==="GRK_OT_PLUS")return new RegExp("\\["+base+"\\]",global?"giu":"iu");
  if(ed.id==="GRK_NT_WH_PLUS")return new RegExp("\\("+base+"\\)",global?"giu":"iu");
  return null
 }
 // Incidencias documentadas de SN-TO-07.5: no aplicar estas excepciones
 // a otros libros, coordenadas o ediciones.
 const headingPattern=/\s+(?:A\s+Vision|The\s+|Call\s+|Judgment\s+|Idolatry\s+)[A-Za-z\s'’-]+$/u;
 const isZec=ed=>ed?.id==="GRK_OT_PLUS"&&ed.book==="ZEC";
 const isPsa5917=ed=>ed?.id==="HEB_OT_PLUS"&&ed.book==="PSA"&&String(ed.chapter)==="59"&&String(ed.verse)==="17";
 const cleanRtf=(s,ed)=>isPsa5917(ed)?s.replace(/2'ec/gu,""):s;
 function editorialHeading(text,ed){return isZec(ed)?(text.match(headingPattern)?.[0]||""):""}
 function maskEditorialArtifacts(text,ed){
  let out=text;
  const pattern=locatorPattern(ed,true);
  if(pattern)out=out.replace(pattern,s=>" ".repeat(s.length));
  const heading=editorialHeading(text,ed);
  if(heading)out=out.slice(0,-heading.length)+" ".repeat(heading.length);
  if(isPsa5917(ed))out=out.replace(/2'ec/gu,s=>" ".repeat(s.length));
  return out
 }
 function withoutLocators(text,ed){
  const pattern=locatorPattern(ed,true);return pattern?text.replace(pattern,""):text
 }
 function isLocator(text,ed){
  const pattern=locatorPattern(ed,false),m=pattern?.exec(text);return !!m&&m[0]===text
 }
 function project(text,tokens,edition){
  const original=align(text,tokens),fallback=()=>({...original,mode:original.aligned?"literal":"separate"});
  if(!docx.has(edition?.id))return original.aligned?fallback():segmented(text,tokens)||fallback();
  const he=edition.id==="HEB_OT_PLUS",prefix=he?"H":"G";
  const script=he?"\\p{Script=Hebrew}":"\\p{Script=Greek}";
  // Hebrew OT+ utiliza signos de escritura hebrea dentro de la forma
  // anotada. No aplicar a esta edición la restricción griega de letras.
  const word=he?"(?:"+script+"|\\p{M})+":"(?:(?="+script+")\\p{L}|\\p{M})+";
  // Solo ampliar con códigos morfológicos explícitos y bien formados de
  // la misma fuente. No inferir un sistema o una glosa de texto libre.
  const extra=unique((Array.isArray(tokens)?tokens:[]).flatMap(t=>list(t?.morph)).filter(s=>/^[A-Za-z0-9]{1,8}(?:[-:][A-Za-z0-9\u00F9]{1,12}){1,8}$/.test(s))).sort((a,b)=>b.length-a.length);
  const morph="(?:"+[...extra,"[A-Z]{1,5}(?:-[A-Z0-9]+)+","V-ùMI-2P","V\\] PAPGP","VF FAI3P","PREP|CONJ|COND|PRT|ADV|INJ|INTERJ|ARAM|HEB|RI|GSM|N|V|A|T|P|D|R|C|I|X"].join("|")+")";
  // Strong y morfología son independientes y opcionales. La morfología puede
  // estar unida directamente a la palabra, incluso sin número Strong.
  const closingMarks=he?"(?:\\]|\\)|⟧|】)*":"(?:\\]|\\)|⟧|】|’|'|᾽|᾿|῾|·|·|[.,;:!?…])*";
  const annotPair="(?:(?:[ \\t]*(["+prefix+prefix.toLowerCase()+"]?)([0-9]{1,5})(?![0-9])(?:[ \\t]*("+morph+")(?![A-Za-z0-9-]))?)|(?:[ \\t]*("+morph+")(?![A-Za-z0-9-])))";
  const pattern=new RegExp("("+word+")("+closingMarks+")("+annotPair+"*)","gu");
  const masked=maskEditorialArtifacts(text,edition),heading=editorialHeading(text,edition);
  const gapOK=s=>!letter.test(withoutLocators(cleanRtf(s,edition),edition)),matches=[];let offset=0,annotated=0;
  const pairRe=new RegExp(annotPair,"gu");
  for(const m of masked.matchAll(pattern)){
   const [matched,form,closing,annBlock]=m;
   const raw=text.slice(m.index,m.index+matched.length);
   // Nunca consumir un localizador como espacio entre una palabra y código.
   if(raw!==matched)return fallback();
   let mark="",digits="",grammar="";
   const analyses=[];
   for(const pm of annBlock.matchAll(pairRe)){
    if(!pm[0])continue;
    const pmMark=pm[1]||"",pmDigits=pm[2]||"",pmGram=pm[3]||pm[4]||"";
    if(!digits&&pmDigits){mark=pmMark;digits=pmDigits}
    if(!grammar&&pmGram)grammar=pmGram;
    if(pmDigits&&!pmMark&&!pmGram)return fallback();
    if(pmDigits&&(Number(pmDigits)<1||Number(pmDigits)>(he?8674:5624)))return fallback();
    analyses.push({sourceCode:pmDigits?pmMark+pmDigits:"",code:pmMark?prefix+Number(pmDigits):"",morph:pmGram})
   }
   if(!gapOK(text.slice(offset,m.index)))return fallback();
   if(digits||grammar)annotated++;
   matches.push({raw,form,closing,code:mark?prefix+Number(digits):"",sourceCode:digits?(mark||"")+digits:"",digits:digits||"",grammar:grammar||"",analyses,gap:text.slice(offset,m.index)});
   offset=m.index+raw.length
  }
  const tail=heading&&text.endsWith(heading)?text.slice(offset,text.length-heading.length):text.slice(offset);
  if(!annotated||!gapOK(tail))return fallback();
  const norm=s=>s.normalize("NFC"),ts=(Array.isArray(tokens)?tokens:[]).filter(t=>surface(t)&&!isLocator(surface(t),edition));
  const sameForm=(t,m)=>{
   const s=norm(cleanRtf(surface(t),edition)),f=norm(m.form);
   return [f,f+m.closing,f+m.closing+m.sourceCode,f+m.closing+m.digits,f+m.digits,f+m.sourceCode,f+m.grammar,f+m.sourceCode+m.grammar,f+m.digits+m.grammar,norm(m.raw)].includes(s)
  };
  const ordered=ts.length===matches.length&&matches.every((m,i)=>sameForm(ts[i],m));
  const parts=[];let conflicts=0;
  for(let i=0;i<matches.length;i++){
   const m=matches[i],t=ordered?ts[i]:null,links=t?codeLinks(t):[];
   const expectedCode=m.digits?prefix+Number(m.digits):"";
   const expectedCodes=unique(m.analyses.map(a=>a.code||(a.sourceCode?prefix+Number(a.sourceCode):"")).filter(Boolean));
   const direct=t&&(!expectedCode||!links.length||links.every(c=>expectedCodes.includes(c)));
   if(t&&!direct)conflicts++;
   const token={...(direct?t:{}),surface_form:m.form,surface_nfc:m.form,raw:m.raw};
   if(m.code){
    token.strong_trad=m.code;
    if(!token.strong_original)token.strong_original=m.sourceCode
   }else if(m.digits){
    token.strong_original=m.digits;
    if(!(direct&&links.length===1&&links[0]===expectedCode))token.strong_trad=""
   }
   // Sin número en la fuente ni correspondencia estructurada, no se inventa.
   if(m.grammar){
    const old=list(token.morph);if(old.length&&!old.some(c=>m.analyses.some(a=>a.morph===c))){conflicts++;delete token.morph_system}
    token.morph=m.grammar;
    if(!token.morph_system&&!he)token.morph_system=edition.id==="GRK_OT_PLUS"?"Greek_OT_Robinson_like":"Robinson_WH"
   }
   // Conservar TODOS los pares, sin deducir prefijos en números desnudos.
   if(m.analyses.length){
    token.source_analyses=m.analyses;
    const explicit=unique([...codeLinks(token),...m.analyses.map(a=>a.code).filter(Boolean)]);
    const originalCodes=unique([...list(token.strong_original),...m.analyses.map(a=>a.sourceCode).filter(Boolean)]);
    const morphs=unique([...list(token.morph),...m.analyses.map(a=>a.morph).filter(Boolean)]);
    if(explicit.length>1)token.strong_trad=explicit;
    else if(explicit.length===1&&!codeLinks(token).length)token.strong_trad=explicit[0];
    if(originalCodes.length>1)token.strong_original=originalCodes;
    if(morphs.length>1)token.morph=morphs;
   }
   const gapClean=cleanRtf(m.gap,edition);
   if(gapClean)parts.push({text:gapClean});
   parts.push({text:m.form,token});if(m.closing)parts.push({text:m.closing})
  }
  if(tail)parts.push({text:tail});
  return {aligned:true,parts,tokens:parts.filter(p=>p.token).map(p=>p.token),mode:"docx-annotated",conflicts,structured:ordered,editorialHeading:heading.trim()}
 }
 // Examinar la salida efectiva, no solo el éxito del analizador.
 function readingIssues(text,tokens,edition,projection=project(text,tokens,edition)){
  const rendered=projection.parts.map(p=>p.text).join("");
  const shown=withoutLocators(rendered,edition);
  const issues=[];
  if(/(?:[HG]\s*\d+|[A-Z]{1,5}(?:-[A-Z0-9]+)+|\b(?:PREP|CONJ|PRT|ADV|INJ|INTERJ)\b)/.test(shown))issues.push("ANOTACION_VISIBLE");
  if(/\p{Script=Latin}/u.test(shown))issues.push("LETRAS_LATINAS_EN_LECTURA");
  if(!projection.aligned&&projection.tokens.length)issues.push("ANOTACIONES_NO_ALINEADAS");
  if(projection.conflicts)issues.push("CONFLICTO_ANOTACION");
  const expected=edition.language==="he"?/\p{Script=Hebrew}/u:/\p{Script=Greek}/u;
  if(!expected.test(shown))issues.push("SIN_ESCRITURA_ESPERADA");
  if(/\uFFFD/u.test(shown))issues.push("CARACTER_REEMPLAZO");
  return issues
 }
 // Diagnóstico estructural sin exportar contenido de las fuentes privadas.
 function diagnostic(text,tokens,edition,projection){
  const source=String(text),ts=Array.isArray(tokens)?tokens:[];
  // Categorías de caracteres, no letras, cifras, formas, glosas ni textos.
  const shape=s=>[...String(s).slice(0,320)].map(c=>/\p{Script=Hebrew}/u.test(c)?"H":/\p{Script=Greek}/u.test(c)?"G":/\p{M}/u.test(c)?"M":/\p{L}/u.test(c)?"L":/\p{N}/u.test(c)?"#":/\s/u.test(c)?" ":/[\[\](){}|.,:;·׳״־\-+\/\\<>!?]/u.test(c)?c:"?").join("").replace(/([HGLM# ])\1+/g,"$1");
  // H/G son clases de escritura, L es letra de otro alfabeto; no son
  // letras copiadas del texto ni prefijos Strong exportados.
  return {mode:projection.mode,tokenCount:ts.length,alignedTokens:projection.parts.filter(p=>p.token).length,sourceShape:shape(source),tokenShapes:ts.slice(0,8).map(t=>shape(surface(t))),structured:projection.structured??null}
 }
 const api={surface,tokenDetails,codeLinks,align,segmented,project,readingIssues,diagnostic,variantRows,morphology};
 if(typeof module==="object"&&module.exports)module.exports=api;else root.SNTO06=api
})(globalThis);
