"use strict";
(function(root){
 const fold=s=>String(s??"").normalize("NFKD").replace(/\p{M}/gu,"").toLowerCase().replace(/[*\x60]/g,"").trim();
 const plain=s=>String(s??"").replace(/\x60([^ \x60][^\x60]*)\x60/g,"$1").replace(/\*\*([^*]+)\*\*/g,"$1").replace(/\b(?:[1-3]?[A-Z]{2,10})-[A-Z]{2,12}-\d{2,}\b/g,"").trim();
 const kinds={A:"Adjetivo",Adv:"Adverbio",Art:"Artículo",Cond:"Condicional",Conj:"Conjunción",Cor:"Correlativo",DemP:"Pronombre demostrativo",ImpP:"Pronombre impersonal",Intg:"Interrogativo",Intj:"Interjección",N:"Sustantivo",Neg:"Negación",Part:"Partícula",Prep:"Preposición",PerP:"Pronombre personal",PosP:"Pronombre posesivo",RefP:"Pronombre reflexivo",RelP:"Pronombre relativo",V:"Verbo"};
 function grammar(code){
  const decoded=[];
  const greek={INJ:"Interjección",PRT:"Partícula",P:"Pronombre personal",D:"Pronombre demostrativo",I:"Pronombre interrogativo",C:"Pronombre recíproco",F:"Pronombre reflexivo",S:"Pronombre posesivo",K:"Pronombre correlativo",Q:"Pronombre correlativo o interrogativo",R:"Pronombre relativo",T:"Artículo definido",X:"Pronombre indefinido"};
  const special={"G:N-LI":"Sustantivo · letra indeclinable","G:A-NUI":"Adjetivo numeral indeclinable","G:ADV-C":"Adverbio comparativo","G:ADV-I":"Adverbio interrogativo","G:ADV-N":"Adverbio negativo","G:ADV-S":"Adverbio superlativo","G:PRT-I":"Partícula interrogativa","G:PRT-N":"Partícula negativa","G:CONJ-N":"Conjunción negativa"};
  for(const token of String(code||"").split(/\s*(?:\/\s*(?=[GHANn]:)|\+)\s*/)){const t=token.trim();if(special[t]){decoded.push(special[t]);continue}
   const m=/^([GHANn]):([A-Za-z]+)(?:-([MFNC](?:\/[MFNC])*(?:[PS])?|[PS]|[123])?)?(?:-([A-Z]+))?$/.exec(t);if(!m)continue;
   const k=Object.keys(kinds).find(k=>k.toLowerCase()===m[2].toLowerCase()),type=m[1]==="G"&&greek[m[2].toUpperCase()]|| (k?kinds[k]:({INJ:"Interjección",PRT:"Partícula",INDP:"Pronombre indefinido"})[m[2].toUpperCase()]);if(!type)continue;
   const name=m[1].toUpperCase()==="N",extra={P:"persona",L:"lugar",LG:"gentilicio",PG:"gentilicio",TG:"gentilicio",T:"título"}[m[4]],g=m[3]||"",genders=g.replace(/[PS]$/,"").split("/").map(x=>({M:"masculino",F:"femenino",N:"neutro",C:"común"}[x])).filter(Boolean);
   decoded.push([name?(m[2]==="A"?"Nombre propio (adjetival)":"Nombre propio"):type,name&&extra?extra:null,genders.join(" / "),g.endsWith("P")?"plural":g.endsWith("S")?"singular":null,/^[123]$/.test(g)&&m[1]==="G"?g+"ª persona":null].filter(Boolean).join(" · "));
  }return [...new Set(decoded)].join(" / ")||null
 }
 // G5209 is explicitly a form of G4771 in TBESG; the G5209 description and cited references are inconsistent with the pronoun. Do not use those references.
 function lexicalGrammar(row){return row?.variant==="G5209"&&row.morph==="G:"?"Pronombre personal · 2ª persona":grammar(row?.morph)}
 function stepRefs(rows){const books={Mat:"MAT",Mrk:"MRK",Mar:"MRK",Luk:"LUK",Joh:"JHN",Jhn:"JHN",Act:"ACT",Rom:"ROM","1Co":"1CO","2Co":"2CO",Gal:"GAL",Eph:"EPH",Php:"PHP",Phi:"PHP",Col:"COL","1Th":"1TH","2Th":"2TH","1Ti":"1TI","2Ti":"2TI",Tit:"TIT",Phm:"PHM",Heb:"HEB",Jas:"JAS","1Pe":"1PE","2Pe":"2PE","1Jo":"1JN","2Jo":"2JN","3Jo":"3JN","1Jn":"1JN","2Jn":"2JN","3Jn":"3JN",Jud:"JUD",Rev:"REV"};const names=new Map((root.SNBDADocsCatalog?.records||[]).map(r=>[r.readerCode,r.name])),out=new Map();for(const r of rows)for(const v of r.variant==="G5209"?[]:r.refs||[]){const m=/^([1-3]?[A-Za-z]+)\.(\d+)\.(\d+)$/.exec(v);if(!m||!books[m[1]])continue;const book=books[m[1]],label=(names.get(book)||book)+" "+m[2]+":"+m[3];out.set(book+"."+m[2]+"."+m[3],{book,chapter:m[2],first:m[3],last:"",label})}return [...out.values()]}
 // Presentation only: do not alter the imported text or infer undocumented relationships.
 const abbreviations=[
  [/\bde\s+der\.\s*inc\./giu,"de derivación incierta"],
  [/\bder\.\s*inc\./giu,"derivación incierta"],
  [/\braíz\s+prim\./giu,"raíz primaria"],
  [/\bde\s+un\s+der\./giu,"de un derivado"],
  [/\bde\s+una\s+der\./giu,"de una derivación"],
  [/\bi\.\s*e\./giu,"es decir,"],
  [/\bfig\./giu,"en sentido figurado"],
  [/\brefl\./giu,"reflexivo"],
  [/\blit\./giu,"literalmente"],
  [/\bprob\./giu,"probablemente"],
  [/\bprop\./giu,"propiamente"],
  [/\bespec\./giu,"especialmente"],
  [/\bcald\./giu,"caldeo"],
  [/\bheb\./giu,"hebreo"],
  [/\bisr\./giu,"israelita"]
 ];
 function expandDefinition(text){let value=String(text??"");for(const [pattern,word] of abbreviations)value=value.replace(pattern,word);return value.replace(/es decir,\s*,/gi,"es decir,")}
 const numberList=String.raw`(?:[HG]?\s*\d{1,4})(?:\s*(?:,|y|e)\s*[HG]?\s*\d{1,4})*`;
 const directOrigin=new RegExp("^(?:(?:probablemente|propiamente)\\s+)?(?:de|del mismo que|de la base de|de una forma de|de un derivado de(?: la base de)?|de una derivación de)\\s+("+numberList+")\\s*\\.?$","i");
 const explicitOrigin=new RegExp("^de origen (hebreo|arameo|caldeo|griego)\\s*\\(?\\s*("+numberList+")\\s*\\)?\\s*\\.?$","i");
 function originClause(code,raw){
  const text=expandDefinition(raw).trim(),compound=new RegExp("^(?:reflexivo pasado de un compuesto de|de un compuesto de)\\s+("+numberList+")\\s*\\.?$","i").exec(text),m=directOrigin.exec(text)||compound,cross=explicitOrigin.exec(text);let ids=[],tokens=[];
  if(m||cross){
   const list=m?m[1]:cross[2],offset=text.lastIndexOf(list),prefix=cross?cross[1].toLowerCase()==="griego"?"G":"H":code[0];let cursor=0;
   for(const n of list.matchAll(/(?:([HG])\s*)?(\d{1,4})/gi)){
    const target=(n[1]?.toUpperCase()||prefix)+Number(n[2]),number=Number(n[2]);if(number<1||number>(target[0]==="G"?5624:8674))continue;
    const position=offset+n.index;if(position>cursor)tokens.push({text:text.slice(cursor,position)});tokens.push({text:target,code:target});cursor=position+n[0].length;if(target!==code&&!ids.includes(target))ids.push(target);
   }
   if(cursor<text.length)tokens.push({text:text.slice(cursor)});
   return {text,ids,tokens:tokens.length?tokens:[{text}]}
  }
  if(/^(?:(?:probablemente|propiamente)\s+)?(?:raíz primaria\b|de (?:una )?raíz\b|de derivación incierta\b|de origen (?:hebreo|arameo|caldeo|griego)\b|de un derivado\b|de una derivación\b|de una forma\b)/i.test(text))return {text,ids:[],tokens:[{text}]};
  return null
 }
 function definition(code,raw){
  const original=String(raw??""),expanded=expandDefinition(original),plain={kind:expanded===original?"plain":"expanded",original,expanded,transliteration:"",origin:null,meaning:"",translations:"",references:[]};
  // A colon followed by a dash is the editorial boundary for translation terms.
  const separators=[...original.matchAll(/:\s*[—–-]\s*/g)];if(separators.length>1)return plain;
  const sep=separators[0],body=(sep?original.slice(0,sep.index):original).trim(),translations=sep?original.slice(sep.index+sep[0].length).trim():"";
  if(sep&&(!body||!translations))return plain;
  // The PDF/HTML importer preserves the semicolon separating the lemma from its definition.
  // Ignore one leading delimiter for presentation only; preserve original verbatim.
  const presentedBody=body.replace(/^;\s*/, "");
  const parts=presentedBody.split(";").map(x=>x.trim());if(parts.some(x=>!x))return plain;
  let transliteration="",origin=null,rest=parts.slice();
  // Only label the initial token as transliteration when an explicit origin follows it.
  if(parts.length>=3&&/^[\p{Script=Latin}\p{M}][\p{Script=Latin}\p{M}'’.-]*(?:\s+\((?:cald\.|heb\.|griego|hebreo|arameo|caldeo)\))?$/iu.test(parts[0])){
   const o=originClause(code,parts[1]);if(o){transliteration=expandDefinition(parts[0]);origin=o;rest=parts.slice(2)}
  }
  if(!origin&&parts.length>=2){const o=originClause(code,parts[0]);if(o){origin=o;rest=parts.slice(1)}}
  if(!origin&&!sep)return plain;
  const meaning=expandDefinition(rest.join("; ")).trim();if(!meaning)return plain;
  return {kind:"structured",original,expanded,transliteration,origin,meaning,translations:expandDefinition(translations),references:origin?.ids||[]}
 }
 function related(code,vs){return [...new Set(vs.flatMap(v=>definition(code,v.text).references))]}

 // A visual equivalence key deliberately preserves case, accents, spelling, numbers and all substantive punctuation.
 function readingKey(v){
  const lemma=String(v.lemma??"").normalize("NFC").trim().replace(/\s+/gu," ");
  const text=expandDefinition(v.text).normalize("NFC").trim().replace(/\s+/gu," ").replace(/\s*:\s*[—–-]\s*/gu,":—").replace(/\s*;\s*/gu,"; ").replace(/\s+,/gu,",");
  return JSON.stringify([lemma,text])
 }
 function presentationGroups(vs){
  const groups=new Map();
  for(const v of vs||[]){const k=readingKey(v);if(!groups.has(k))groups.set(k,{reading:v,originals:[]});groups.get(k).originals.push(v)}
  return [...groups.values()]
 }
 function presentationAudit(pack){const counts={codes:0,readings:0,visible:0,duplicates:0,codesWithDuplicates:0,codesWithDistinctReadings:0};
  for(const vs of Object.values(pack?.entries||{})){const groups=presentationGroups(vs);counts.codes++;counts.readings+=vs.length;counts.visible+=groups.length;counts.duplicates+=vs.length-groups.length;if(groups.length<vs.length)counts.codesWithDuplicates++;if(groups.length>1)counts.codesWithDistinctReadings++}
  return counts
 }
 function definitionAudit(pack){
  const counts={entries:0,readings:0,structured:0,expanded:0,plain:0,relatedReadings:0,linksAvailable:0,linksUnavailable:0};
  for(const [code,vs] of Object.entries(pack?.entries||{})){counts.entries++;for(const v of vs){counts.readings++;const d=definition(code,v.text);counts[d.kind]++;if(d.references.length)counts.relatedReadings++;for(const k of d.references)counts[Object.hasOwn(pack.entries,k)?"linksAvailable":"linksUnavailable"]++}}
  return counts
 }
 function localRefs(raw,book){
  if(!book)return [];const val=plain(raw),parts=val.split(";"),out=[],seen=new Set();let chapter="";
  function add(c,a,b){if(!Number(c)||!parseInt(a)||b&&parseInt(b)<parseInt(a))return;const k=[book,c,a,b].join("|");if(!seen.has(k)){seen.add(k);out.push({book,chapter:c,first:a,last:b||"",label:c+":"+a+(b?"–"+b:"")})}}
  for(const part of parts){chapter="";for(const piece of part.split(",")){const p=piece.trim(),m=/^(?:(\d{1,3}):)?(\d{1,3})(?:[-–](\d{1,3}))?$/.exec(p);if(!m){chapter="";continue}if(m[1])chapter=m[1];if(chapter)add(chapter,m[2],m[3])}}
  return out
 }
 function rows(text,record,code){
  const MD=root.SNBDAMarkdown, R=root.SNBDAReferences, lines=text.split(/\r?\n/),out=[];let fence=false;
  for(let i=0;i<lines.length;i++){if(/^ {0,3}(?:\x60{3,}|~{3,})/.test(lines[i])){fence=!fence;continue}if(fence||!MD.isTable(lines[i],lines[i+1]))continue;
   const heads=MD.cells(lines[i]).map(fold),si=heads.findIndex(h=>/^strong(?:\s|$)/.test(h)),li=heads.findIndex(h=>/^(?:lema|forma original|termino original|palabra original|forma hebrea|forma griega)(?:\s|$)/.test(h)),ti=heads.findIndex(h=>/^transliteracion/.test(h)),ri=heads.findIndex(h=>/^(?:referencias?|localizador|pasajes?|citas?)(?:\s|$)/.test(h)),gi=heads.findIndex(h=>/^(?:glosa|sentido|significado|equivalencia|traduccion|observacion linguistica)(?:\s|$)/.test(h));let j=i+2;
   while(j<lines.length&&lines[j].trim().startsWith("|")){const c=MD.cells(lines[j++]);if(c.length!==heads.length||si<0||li<0)continue;
    const ids=[...plain(c[si]).matchAll(/(?<![\p{L}\p{N}])([HG])0*(\d{1,5})(?![\p{L}\p{N}])/gu)].map(m=>m[1]+Number(m[2]));if(!ids.includes(code))continue;
    const rawRef=ri>=0?plain(c[ri]):"",explicit=R.refs(rawRef),refs=explicit.length?explicit:localRefs(rawRef,record.readerCode);
    out.push({name:record.name,book:record.readerCode||"",lemma:plain(c[li]),translit:ti>=0?plain(c[ti]):"",gloss:gi>=0?plain(c[gi]):"",reference:rawRef,refs,candidate:heads[si].includes("candidato")||ids.length>1,shared:ids.length>1});
   }i=j-1
  }return out
 }
 const stepCache=new Map();
 async function stepInventory(prefix){if(!["H","G"].includes(prefix))return {};if(!stepCache.has(prefix)){
  const files=prefix==="G"?["step-gramatica-griega.json"]:Array.from({length:5},(_,i)=>"step-gramatica-hebrea-"+(i+1)+".json");
  stepCache.set(prefix,Promise.all(files.map(async f=>{const r=await fetch("datos/"+f+"?v=065",{credentials:"omit"});if(!r.ok)throw Error("Fuente no disponible");const p=await r.json();if(p.sourceCommit!=="02843f07cbb5009e00999a7c0efead6430dbb6e7"||!p.entries)throw Error("Fuente no reconocida");return p.entries})).then(parts=>Object.assign({},...parts)).catch(e=>{stepCache.delete(prefix);throw e}))
 }return await stepCache.get(prefix)}
 async function step(code){return (await stepInventory(code[0]))[code]||[]}
 // Compare consonants independently of vocalization; never reverse a string blindly.
 function hebrewKey(value){const s=String(value||"").normalize("NFKD").replace(/[\p{M}\u200e\u200f\u202a-\u202e\u2066-\u2069\u061c]/gu,"").replace(/[\s\u05be\u05f3\u05f4]/gu,"");return /^[\u05d0-\u05ea]+$/u.test(s)?s:""}
 function reviewHebrew(pack,lexical){const changes=[],pending=[],matched=[],already=[];let checked=0;
  for(const k of root.SNStrongES.expectedCodes("H")){if(!pack.entries[k])continue;checked++;const rows=lexical[k]||[],forms=[...new Set(rows.map(r=>String(r.lemma||"").normalize("NFC")).filter(v=>hebrewKey(v)))];
   let allMatch=true,changed=false,review=false,corrected=false;
   pack.entries[k].forEach((v,index)=>{const raw=hebrewKey(v.lemma);if(raw&&forms.some(x=>hebrewKey(x)===raw)){if(v.lemmaCorrection?.kind==="step-reversed-consonants")corrected=true;return}
    allMatch=false;const reverse=[...raw].reverse().join(""),candidates=forms.filter(x=>raw&&raw!==reverse&&hebrewKey(x)===reverse);
    if(candidates.length===1&&!v.lemmaCorrection&&raw.length>=2){changes.push({code:k,index,original:v.lemma,lemma:candidates[0]});changed=true}else review=true;
   });
   if(review)pending.push(k);if(allMatch)matched.push(k);if(corrected)already.push(k);
  }
  return {checked,changes,pending,matched,already};
 }
 function applyHebrew(pack,lexical){const audit=reviewHebrew(pack,lexical);if(pack.status==="reviewed")throw Error("La colección revisada requiere autorización documental específica.");const entries={...pack.entries};for(const c of audit.changes){if(entries[c.code]===pack.entries[c.code])entries[c.code]=entries[c.code].slice();const v=entries[c.code][c.index];entries[c.code][c.index]={...v,lemma:c.lemma,lemmaOriginal:v.lemma,lemmaCorrection:{kind:"step-reversed-consonants",source:"STEP Bible TBESH",revision:"02843f07cbb5009e00999a7c0efead6430dbb6e7"}}}return {pack:root.SNStrongES.validate({...pack,entries}),audit};}
 function coverage(pack,prefix,lexical){const I=root.SNStrongImport;const expected=root.SNStrongES.expectedCodes(prefix);const entries=pack?.entries||{};const present=expected.filter(k=>Object.hasOwn(entries,k));const missing=expected.filter(k=>!Object.hasOwn(entries,k));const incomplete=present.filter(k=>!entries[k].some(v=>v.lemma.trim()&&v.text.trim()));const variants=present.filter(k=>entries[k].length>1);const extra=Object.keys(entries).filter(k=>k[0]===prefix&&!I.validCode(k));const noLexical=present.filter(k=>!lexical[k]?.length);const noGrammar=present.filter(k=>lexical[k]?.length&&!lexical[k].some(lexicalGrammar));return {expected:expected.length,present:present.length,missing,incomplete,variants,extra,noLexical,noGrammar,lexicalCount:Object.keys(lexical).length}}
 async function documents(vault,code,active){const D=root.SNBDADocs,info=await vault.inspect(),stored=new Map(info.entries.map(x=>[x.id,x.bytes]));let checked=0,failed=0;const matches=[];
  for(const r of D.cat.records.filter(r=>r.source&&stored.has(r.identity))){if(!active())return null;try{const b=await vault.get(r.identity,stored.get(r.identity));if(!b)throw Error("No disponible");const v=await D.validate(b,r.identity);if(!active())return null;checked++;matches.push(...rows(v.text,r,code))}catch{failed++}}
  return active()?{matches,checked,failed,available:stored.size}:null
 }
 root.SNStrongStudy={hebrewKey,reviewHebrew,applyHebrew,grammar,lexicalGrammar,definition,definitionAudit,expandDefinition,readingKey,presentationGroups,presentationAudit,related,rows,localRefs,step,stepInventory,coverage,stepRefs,documents};
})(typeof window==="undefined"?globalThis:window);
