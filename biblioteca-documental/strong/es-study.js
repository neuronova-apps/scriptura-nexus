"use strict";
(function(root){
 const fold=s=>String(s??"").normalize("NFKD").replace(/\p{M}/gu,"").toLowerCase().replace(/[*\x60]/g,"").trim();
 const stripCtrl=s=>String(s??"").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,"");
 const plain=s=>stripCtrl(s).replace(/\x60([^ \x60][^\x60]*)\x60/g,"$1").replace(/\*\*([^*]+)\*\*/g,"$1").replace(/\b(?:[1-3]?[A-Z]{2,10})-[A-Z]{2,12}-\d{2,}\b/g,"").trim();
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
 function stepRefs(rows){const books={Mat:"MAT",Mrk:"MRK",Mar:"MRK",Luk:"LUK",Joh:"JHN",Jhn:"JHN",Act:"ACT",Rom:"ROM","1Co":"1CO","2Co":"2CO",Gal:"GAL",Eph:"EPH",Php:"PHP",Phi:"PHP",Col:"COL","1Th":"1TH","2Th":"2TH","1Ti":"1TI","2Ti":"2TI",Tit:"TIT",Phm:"PHM",Heb:"HEB",Jas:"JAS","1Pe":"1PE","2Pe":"2PE","1Jo":"1JN","2Jo":"2JN","3Jo":"3JN","1Jn":"1JN","2Jn":"2JN","3Jn":"3Jn",Jud:"JUD",Rev:"REV"};const names=new Map((root.SNBDADocsCatalog?.records||[]).map(r=>[r.readerCode,r.name])),out=new Map();for(const r of rows)for(const v of r.variant==="G5209"?[]:r.refs||[]){const m=/^([1-3]?[A-Za-z]+)\.(\d+)\.(\d+)$/.exec(v);if(!m||!books[m[1]])continue;const book=books[m[1]],label=(names.get(book)||book)+" "+m[2]+":"+m[3];out.set(book+"."+m[2]+"."+m[3],{book,chapter:m[2],first:m[3],last:"",label})}return [...out.values()]}
 // Presentation only: do not alter the imported text or infer undocumented relationships.
 const abbreviations=[
  [/\bde\s+der\.\s*(?:incierta|incier\.|inc\.)(?![\p{L}])/giu,"de derivación incierta"],
  [/\bder\.\s*(?:incierta|incier\.|inc\.)(?![\p{L}])/giu,"derivación incierta"],
  [/\bderiv\.\s*(?:incierta|incier\.|inc\.)(?![\p{L}])/giu,"derivación incierta"],
  [/\bde\s+afin\.\s*(?:incierta|incier\.|inc\.)(?![\p{L}])/giu,"de afinidad incierta"],
  [/\bafin\.\s*(?:incierta|incier\.|inc\.)(?![\p{L}])/giu,"afinidad incierta"],
  [/\bde\s+orig\.\s*(?:incierto|incierta|incier\.|inc\.)(?![\p{L}])/giu,"de origen incierto"],
  [/\borig\.\s*(?:incierto|incierta|incier\.|inc\.)(?![\p{L}])/giu,"origen incierto"],
  [/\bde\s+der\.\s*for\./giu,"de derivación foránea"],
  [/\bde\s+orig\.\s*for\./giu,"de origen foráneo"],
  [/\bde\s+(?:or|o)\.\s*for\./giu,"de origen foráneo"],
  [/\borig\.\s*heb\./giu,"origen hebreo"],
  [/\borig\.\s*cald\./giu,"origen caldeo"],
  [/\borig\.\s*lat\./giu,"origen latino"],
  [/\borig\.\s*gr\./giu,"origen griego"],
  [/\borig\.\s*aram\./giu,"origen arameo"],
  [/\bde\s+or\.\s*(persa|pers\.|eg\.|heb\.|cald\.|gr\.|lat\.|aram\.)/giu,(_,lang)=>({persa:"de origen persa","pers.":"de origen persa","eg.":"de origen egipcio","heb.":"de origen hebreo","cald.":"de origen caldeo","gr.":"de origen griego","lat.":"de origen latino","aram.":"de origen arameo"}[lang.toLowerCase()]||"de origen "+lang)],
  [/\bra[íi]z\s+prim\./giu,"raíz primaria"],
  [/\bpalabra\s+prim\./giu,"palabra primaria"],
  [/\bverbo\s+prim\./giu,"verbo primario"],
  [/\bpart[íi]cula\s+prim\./giu,"partícula primaria"],
  [/\bpart[íi]cula\s+neg\./giu,"partícula negativa"],
  [/\bvoz\s+prim\./giu,"voz primaria"],
  [/\bvoz\s+med\./giu,"voz media"],
  [/\bpart\.\s*pas\./giu,"participio pasivo"],
  [/\bpart\.\s*act\./giu,"participio activo"],
  [/\bforma\s+prol\./giu,"forma prolongada"],
  [/\bforma\s+abr(?:ev)?\./giu,"forma abreviada"],
  [/\bpor\s+perm\./giu,"por permutación"],
  [/\bde\s+un\s+comp\./giu,"de un compuesto"],
  [/\b(?:en|al)\s+comp\./giu,m=>m.slice(0,2)+" composición"],
  [/\bde\s+un\s+der\./giu,"de un derivado"],
  [/\bde\s+una\s+der\./giu,"de una derivación"],
  [/\bcomp\.\s+(?=de(?:l)?\b)/giu,"comparativo "],
  [/\bcomp\.\s*(?=\d|\p{L})/giu,"compárese "],
  [/\bi\.\s*e\./giu,"es decir,"],
  [/\bp\.\s*ej\./giu,"por ejemplo,"],
  [/\bpor\s+impl\./giu,"por implicación"],
  [/\bpor\s+extens\./giu,"por extensión"],
  [/\ben\s+sent\./giu,"en sentido"],
  [/\bcorresp\./giu,"correspondiente"],
  [/\bequiv\./giu,"equivalente"],
  [/\bpatron\./giu,"patronímico"],
  [/\bgent\./giu,"gentilicio"],
  [/\bdim\./giu,"diminutivo"],
  [/\bfem\./giu,"femenino"],
  [/\bmasc\./giu,"masculino"],
  [/\bneut\./giu,"neutro"],
  [/\bplur\./giu,"plural"],
  [/\bsing\./giu,"singular"],
  [/\badv\./giu,"adverbio"],
  [/\bprep\./giu,"preposición"],
  [/\bconj\./giu,"conjunción"],
  [/\binterj\./giu,"interjección"],
  [/\bpron\./giu,"pronombre"],
  [/\badj\./giu,"adjetivo"],
  [/\bsust\./giu,"sustantivo"],
  [/\bapar\./giu,"aparentemente"],
  [/\babst\./giu,"abstracto"],
  [/\bconcr\./giu,"concreto"],
  [/\bintens\./giu,"intensivo"],
  [/\bcaus\./giu,"causativo"],
  [/\bredupl\./giu,"reduplicación"],
  [/\bcontr\./giu,"contracción"],
  [/\btransp\./giu,"transposición"],
  [/\bfig\./giu,"en sentido figurado"],
  [/\brefl\./giu,"reflexivo"],
  [/\blit\./giu,"literalmente"],
  [/\bprob\./giu,"probablemente"],
  [/\bprop\./giu,"propiamente"],
  [/\bespec\./giu,"especialmente"],
  [/\bcald\./giu,"caldeo"],
  [/\bheb\./giu,"hebreo"],
  [/\baram\./gu,"arameo"],
  [/\blat\./giu,"latín"],
  [/\b(dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|varios|muchos|algunos|unos|los|\d+)\s+isr\./giu,(_,q)=>q+" israelitas"],
  [/\bisr\./giu,"israelita"],
  [/\b(en|de|a)\s+Pal\./gu,(_,p)=>p+" Palestina"],
  [/\borig\./giu,"origen"],
  [/\bprim\./giu,"primario"],
  [/\babr(?:ev)?\./giu,"abreviatura"],
  [/\bvar\./giu,"variante"],
  [/\balt\./giu,"alternativo"],
  [/\bneg\./giu,"negativo"],
  [/\bact\./giu,"activo"],
  [/\bpas\./giu,"pasivo"],
  [/\bimperf\./giu,"imperfecto"],
  [/\bimper\./giu,"imperativo"],
  [/\bpres\./giu,"presente"],
  [/\bindef\./giu,"indefinido"],
  [/\btec\./giu,"técnicamente"],
  [/\bcompl\./giu,"completo"],
  [/\ben\s+ap[oó]c\./giu,"en apócope"],
  [/\bap[oó]c\./giu,"apócope"]
 ];
 function expandDefinition(text){
  let value=stripCtrl(text);
  for(const [pattern,word] of abbreviations){
   value=value.replace(pattern,(...args)=>{
    const full=args[args.length-1],off=args[args.length-2],match=args[0],next=full[off+match.length]||"";
    const rep=typeof word==="function"?word(...args):word;
    return /\p{L}/u.test(next)&&!/\s$/.test(rep)?rep+" ":rep;
   });
  }
  return value.replace(/es decir,\s*,/gi,"es decir,").replace(/\s+\)/g,")").replace(/\(\s+/g,"(").replace(/([a-záéíóúñ])(\s{2,})/gi,"$1 ").trim()
 }
 const numberList=String.raw`(?:[HG]?\s*\d{1,4})(?:\s*(?:,|y|e)\s*[HG]?\s*\d{1,4})*`;
 const directOrigin=new RegExp("^(?:(?:probablemente|propiamente)\\s+)?(?:de|del mismo que|de la base de|de una forma de|de un derivado de(?: la base de)?|de una derivación de)\\s+("+numberList+")\\s*\\.?$","i");
 const explicitOrigin=new RegExp("^de origen (hebreo|arameo|caldeo|griego)\\s*[\\[(]?\\s*("+numberList+")\\s*[\\])]?\\s*\\.?$","i");
 const broadOriginStart=/^(?:(?:probablemente|propiamente|aparentemente|tal vez|posiblemente|quiz[aá]s)\s+)?(?:de(?:\s+un|\s+una|\s+la|\s+lo|\s+origen|\s+derivaci[oó]n|\s+afinidad|\s+otra|\s+\(|\s+[HG]?\d|\s+[\u0370-\u03ff\u1f00-\u1fff\u0590-\u05ff]|(?=[HG]?\d))|del?\s+mismo|lo\s+mismo\s+que|ra[íi]z\s+prim|palabra\s+prim|verbo\s+prim|part[íi]cula\s+prim|prep(?:osici[oó]n)?\.?\s+prim|voz\s+(?:prim|med|act|pas)|(?:forma|otra\s+forma|variante)\s+(?:abr|prol|fem|masc|neut|plur|contr|de\b|en\b)|(?:fem(?:enino)?|masc(?:ulino)?|neut(?:ro)?|plur(?:al)?|sing(?:ular)?|adv(?:erbio)?|adj(?:etivo)?|prep(?:osici[oó]n)?|conj(?:unci[oó]n)?|interj(?:ecci[oó]n)?|part(?:icipio)?(?:\s+(?:pas|act|pres|perf))?|imper(?:ativo)?|ind(?:icativo)?|dat(?:ivo)?|ac(?:usativo)?|acus|gen(?:itivo)?|patron(?:[íi]mico)?|gent(?:ilicio)?|dim(?:inutivo)?|contr(?:acci[oó]n)?|redupl(?:icaci[oó]n)?|por\s+(?:redupl|transp|contr|el\s+lat)|transp(?:osici[oó]n)?|corresp(?:ondiente)?|equiv(?:alente)?|af[íi]n|deriv(?:ado|aci[oó]n)?|combinaci[oó]n|comp(?:uesto)?|comp[aá]rese|v[eé]ase|imperf(?:ecto)?|perf(?:ecto)?|fut(?:uro)?|pasado|superl(?:ativo)?|compar(?:ativo)?|tercera\s+pers|primera\s+pers|segunda\s+pers)\b|\((?:cald|heb|aram|gr)\.?\)[\s;,]*(?:corresp|de|lo\s+mismo|deriv|forma)|(?:en|por)\s+(?:el\s+)?(?:lat|heb|gr|aram)|i\.?\s*e\.?\s*[HG]?\d+|es decir,?\s*[HG]?\d+|\[\s*comp|\b\d{1,4}\b)/iu;
 function tokenizeOrigin(code,text){
  const maxFor=p=>p==="G"?5624:8674;
  const linkCtx=/(?:de|del|base de|forma de|derivado de|derivación de|mismo que|origen\s+(?:hebreo|caldeo|arameo|griego|latino|foráneo)\s*[\[(]?|comp(?:árese)?\.?|véase|corresp(?:ondiente)?\s+a|equivalente\s+(?:a|de)|af[íi]n\s+a|contr(?:acción)?\s+(?:de|por)|reduplicación\s+de|patronímico\s+de|gentilicio\s+de|diminutivo\s+de|es decir,?|con|sin|entre|sobre|por|a|,|\by\b|\be\b|\bo\b|\[|\()\s*(?:([HG])\s*)?0*(\d{1,4})\b(?!(?:\s*a[ñn]os?)\b|[.:]\d)/giu;
  const ids=[],tokens=[];let cursor=0;
  for(const m of text.matchAll(linkCtx)){
   const sub=/(?:([HG])\s*)?0*(\d{1,4})$/i.exec(m[0]);if(!sub)continue;
   const num=Number(sub[2]),pos=m.index+sub.index;if(pos<cursor||num<1)continue;
   const before=text.slice(Math.max(0,pos-45),pos).toLowerCase();
   let prefix=sub[1]?.toUpperCase()||"";
   if(!prefix)prefix=/\b(?:hebreo|caldeo|arameo)\b/.test(before)?"H":/\bgriego\b/.test(before)?"G":code[0];
   if(num>maxFor(prefix))continue;
   const target=prefix+num;
   if(pos>cursor)tokens.push({text:text.slice(cursor,pos)});
   tokens.push({text:target,code:target});cursor=pos+sub[0].length;
   if(target!==code&&!ids.includes(target))ids.push(target);
  }
  if(cursor<text.length)tokens.push({text:text.slice(cursor)});
  return {text,ids,tokens:tokens.length?tokens:[{text}]}
 }
 function originClause(code,raw){
  const text=expandDefinition(raw).trim(),compound=new RegExp("^(?:reflexivo pasado de un compuesto de|de un compuesto de)\\s+("+numberList+")\\s*\\.?$","i").exec(text),m=directOrigin.exec(text)||compound,cross=explicitOrigin.exec(text);
  if(m||cross||/^(?:(?:probablemente|propiamente)\s+)?(?:raíz primaria\b|de (?:una )?raíz\b|de derivación incierta\b|de origen (?:hebreo|arameo|caldeo|griego)\b|de un derivado\b|de una derivación\b|de una forma\b)/i.test(text))return tokenizeOrigin(code,text);
  if(!text||/^\s*aparece\b/i.test(text)||/^de\s+\d+\s+a[ñn]os\b/i.test(text))return null;
  if(!broadOriginStart.test(text))return null;
  return tokenizeOrigin(code,text)
 }
 function cleanTranslit(rawP0){
  let s=stripCtrl(rawP0).trim();
  s=s.replace(/^[°*\s)\[\](]*[\p{Script=Hebrew}\ufb1d-\ufb4f\p{Script=Greek}ʼʻʾʿ][\p{Script=Hebrew}\ufb1d-\ufb4f\p{Script=Greek}\p{M}ʼʻʾʿ\s\-־"'()\[\]#°*0-9]*(?=[(\p{Script=Latin}«])/u,"");
  s=s.replace(/^[°*\s)\[\](]*\p{M}+[\p{M}\s\-־"'()\[\]#°*]*(?=[(\p{Script=Latin}«])/u,"");
  s=s.replace(/^\([\p{Script=Greek}\p{Script=Hebrew}\p{M}]+\)\s+(?=[\p{Script=Latin}])/u,"");
  s=s.replace(/^o\s+[\p{Script=Greek}\p{Script=Hebrew}\p{M}]+\s+(?=[\p{Script=Latin}])/u,"");
  s=s.replace(/(?:[\p{Script=Hebrew}\ufb1d-\ufb4f\p{Script=Greek}][\p{Script=Hebrew}\ufb1d-\ufb4f\p{Script=Greek}\p{M}#°*0-9]*\s*)+(?=[\p{Script=Latin}])/gu,"");
  s=expandDefinition(s).replace(/\s*,\s*/g,", ").replace(/^[,;\s]+|[,;\s]+$/g,"");
  return s
 }
 function splitFirstSeparator(raw){
  const m=/:\s*[—–-]\s*|;\s*[—–]\s*|:\.\s*[—–]\s*|(?<=\S)\s*—\s*/u.exec(raw);
  if(!m)return null;
  const after=raw.slice(m.index+m[0].length),sub=after.match(/\s+\d{1,4}[’']?\.\s+(?=[^\s])/);
  const translations=(sub?after.slice(0,sub.index):after).trim();
  if(/:\s*[—–-]\s*/.test(translations))return {invalidMulti:true};
  return {body:raw.slice(0,m.index).trim(),translations}
 }
 function definition(code,raw){
  const original=String(raw??""),expanded=expandDefinition(original),plainOut={kind:expanded===original?"plain":"expanded",original,expanded,transliteration:"",origin:null,meaning:"",translations:"",references:[]};
  const separators=[...original.matchAll(/:\s*[—–-]\s*/g)],sp=splitFirstSeparator(original);
  if(sp?.invalidMulti||(!sp&&separators.length>1))return plainOut;
  const body=(sp?sp.body:original).trim(),translationsRaw=sp?sp.translations:"";
  if(sp&&(!body||!translationsRaw))return plainOut;
  // The PDF/HTML importer preserves the semicolon separating the lemma from its definition.
  // Ignore one leading delimiter for presentation only; preserve original verbatim.
  const presentedBody=body.replace(/^;\s*/,"");
  if(/^;\s*/.test(presentedBody))return plainOut;
  const parts=presentedBody.split(";").map(x=>x.trim());if(parts.some(x=>!x))return plainOut;
  let transliteration="",origin=null,rest=parts.slice();
  const p0Clean=cleanTranslit(parts[0]),isLatinHead=p0Clean&&!broadOriginStart.test(p0Clean)&&/^[«(\-]?[\p{Script=Latin}\p{M}]/u.test(p0Clean)&&!/[\u0590-\u05ff\ufb1d-\ufb4f\u0370-\u03ff\u1f00-\u1fff]/u.test(p0Clean);
  if(parts.length>=2&&isLatinHead){
   let idxOrigin=1;const altTranslits=[p0Clean];
   while(idxOrigin<parts.length&&/^o\s+/i.test(parts[idxOrigin])&&!broadOriginStart.test(expandDefinition(parts[idxOrigin]))){
    const alt=cleanTranslit(parts[idxOrigin].replace(/^o\s+/i,""));
    if(alt&&!altTranslits.includes(alt))altTranslits.push(alt);
    idxOrigin++;
   }
   if(idxOrigin<parts.length){
    let o=originClause(code,parts[idxOrigin]),consumedNext=false;
    if(o&&parts.length===idxOrigin+1){
     const commaSplit=/^((?:palabra|verbo|ra[íi]z|part[íi]cula)\s+prim\.|de\s+der\.\s*inc(?:ier)?\.|derivaci[oó]n\s+incierta)[.,]\s+(.+)$/iu.exec(parts[idxOrigin]);
     if(commaSplit){o=originClause(code,commaSplit[1]);rest=[commaSplit[2]];consumedNext=true}
     else if(sp){rest=[];consumedNext=true}
    }
    if(o){transliteration=altTranslits.join(" / ");origin=o;if(!consumedNext)rest=parts.slice(idxOrigin+1)}
    else{
     const commaSplit=/^((?:palabra|verbo|ra[íi]z|part[íi]cula)\s+prim\.|de\s+der\.\s*inc(?:ier)?\.)[.,]\s+(.+)$/iu.exec(parts[idxOrigin]);
     if(commaSplit){transliteration=altTranslits.join(" / ");origin=originClause(code,commaSplit[1]);rest=[commaSplit[2],...parts.slice(idxOrigin+1)]}
     else if(sp){
      const inline=/^([\p{Script=Latin}\p{M}'’.-]+(?:\s+[\p{Script=Latin}\p{M}'’.-]+)*?)[,\s]+((?:de|prob\.|apar\.|lo mismo|voz|forma|fem\.|masc\.|neut\.).+)$/iu.exec(p0Clean);
      if(inline&&originClause(code,inline[2])){transliteration=inline[1].trim();origin=originClause(code,inline[2]);rest=parts.slice(1)}
      else{transliteration=altTranslits.join(" / ");rest=parts.slice(idxOrigin)}
     }
    }
   }
  }
  if(!origin&&parts.length>=2){const o=originClause(code,parts[0]);if(o){origin=o;rest=parts.slice(1)}}
  if(!origin&&!sp)return plainOut;
  const meaning=expandDefinition(rest.join("; ")).trim();
  if(!meaning&&(!origin||!sp))return plainOut;
  return {kind:"structured",original,expanded,transliteration,origin,meaning,translations:expandDefinition(translationsRaw),references:origin?.ids||[]}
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
 const stepCache=new Map(),classicCache=new Map();
 async function stepInventory(prefix){if(!["H","G"].includes(prefix))return {};if(!stepCache.has(prefix)){
  const files=prefix==="G"?["step-gramatica-griega.json"]:Array.from({length:5},(_,i)=>"step-gramatica-hebrea-"+(i+1)+".json");
  stepCache.set(prefix,Promise.all(files.map(async f=>{const r=await fetch("datos/"+f+"?v=065",{credentials:"omit"});if(!r.ok)throw Error("Fuente no disponible");const p=await r.json();if(p.sourceCommit!=="02843f07cbb5009e00999a7c0efead6430dbb6e7"||!p.entries)throw Error("Fuente no reconocida");return p.entries})).then(parts=>Object.assign({},...parts)).catch(e=>{stepCache.delete(prefix);throw e}))
 }return await stepCache.get(prefix)}
 async function step(code){return (await stepInventory(code[0]))[code]||[]}
 async function classicInventory(prefix){if(!["H","G"].includes(prefix))return {};if(!classicCache.has(prefix)){
  const n=prefix==="H"?8:5,expected=prefix==="H"?8674:5523,tag=prefix.toLowerCase();
  classicCache.set(prefix,Promise.all(Array.from({length:n},(_,i)=>fetch("datos/"+tag+"-"+(i+1)+".json",{credentials:"omit"}).then(r=>{if(!r.ok)throw Error("Strong clásico no disponible.");return r.json()}))).then(parts=>{const all=Object.assign({},...parts);if(Object.keys(all).length!==expected)throw Error("Inventario clásico incompleto.");return all}).catch(e=>{classicCache.delete(prefix);throw e}))
 }return await classicCache.get(prefix)}
 async function classic(code){return (await classicInventory(code[0]))[code]||null}
 // Compare consonants independently of vocalization; never reverse a string blindly.
 function hebrewKey(value){const s=String(value||"").normalize("NFKD").replace(/[\p{M}\u200e\u200f\u202a-\u202e\u2066-\u2069\u061c]/gu,"").replace(/[\s\u05be\u05f3\u05f4]/gu,"");return /^[\u05d0-\u05ea]+$/u.test(s)?s:""}
 function greekKey(value){return String(value||"").normalize("NFKD").replace(/\p{M}/gu,"").toLowerCase().replace(/[\s\-\u2019'ʼʻ]/gu,"").replace(/ς/g,"σ")}
 function greekSkeleton(value){return greekKey(value).replace(/νγ/g,"γγ").replace(/νκ/g,"γκ").replace(/νχ/g,"γχ").replace(/νξ/g,"γξ")}
 function finalFold(s){return s.replace(/[ךםןףץ]/g,c=>({"ך":"כ","ם":"מ","ן":"נ","ף":"פ","ץ":"צ"})[c])}
 function editDistance(a,b){
  if(a===b)return 0;const m=a.length,n=b.length;if(!m)return n;if(!n)return m;
  let prev=Array.from({length:n+1},(_,i)=>i);
  for(let i=1;i<=m;i++){const cur=[i];for(let j=1;j<=n;j++)cur[j]=a[i-1]===b[j-1]?prev[j-1]:1+Math.min(prev[j-1],prev[j],cur[j-1]);prev=cur}
  return prev[n]
 }
 function needsLemmaRecovery(code,v){
  const raw=String(v?.lemma??"").trim(),cleanText=String(v?.text??"").replace(/^;\s*/,"");
  if(!raw||/[\x00-\x1f]/.test(raw))return true;
  if(code[0]==="H"){
   const hk=hebrewKey(raw);
   if(!hk||hk.length<=1)return true;
   if(/\s/.test(raw)&&raw.split(/\s+/).some(tok=>!hebrewKey(tok)))return true;
   if(/^[ךםןףץ]/u.test(hk))return true;
   if(/^[\s°*)\[\](]*[\u0590-\u05ff\ufb1d-\ufb4f\x00-\x1f]/u.test(cleanText))return true;
   return false
  }
  if(code[0]==="G"){
   const gk=greekKey(raw);
   if(!gk)return true;
   if(/^[\u0370-\u03ff\u1f00-\u1fffʼʻʾʿ(\x00-\x1f]/u.test(cleanText))return true;
   if(gk.length>=2&&gk.length<=4&&!v.lemmaReview)return true;
  }
  return false
 }
 function resolveLemma(code,v,lexicalRows,classicRow){
  const raw=String(v?.lemma??"").trim(),isH=code[0]==="H",cleanText=String(v?.text??"").replace(/^;\s*/,"");
  const stepForms=[...new Set((lexicalRows||[]).map(r=>String(r.lemma||"").normalize("NFC").trim()).filter(Boolean))];
  const osForm=classicRow?.lemma?String(classicRow.lemma).normalize("NFC").trim():"";
  if(isH){
   const hk=hebrewKey(raw),stepKeys=stepForms.map(hebrewKey).filter(Boolean),osKey=hebrewKey(osForm),refs=[...stepKeys,...(osKey?[osKey]:[])];
   if(!raw||/[\x00-\x1f]/.test(raw)||!hk||(/\s/.test(raw)&&raw.split(/\s+/).some(t=>!hebrewKey(t)))||(hk.length===1&&refs.some(k=>k.length>=2&&k!==hk))){
    return buildRecoveredH("incomplete",raw,hk,"",stepForms,osForm,osKey)
   }
   if(stepKeys.includes(hk))return {kind:"matched-step",displayLemma:raw,clearPendingWarning:true,variants:[],extractedNote:null};
   if(hk===osKey){
    const variants=stepForms.filter(s=>hebrewKey(s)!==hk).map(s=>({source:"STEP Bible (TBESH)",lemma:s}));
    return {kind:"matched-classic",displayLemma:raw,source:"Open Scriptures (Strong clásico)",clearPendingWarning:true,variants,extractedNote:null}
   }
   const rev=[...hk].reverse().join("");
   if(stepKeys.includes(rev))return buildRecoveredH("reversed-step",raw,hk,rev,stepForms,osForm,osKey);
   if(rev===osKey)return buildRecoveredH("reversed-os",raw,hk,rev,stepForms,osForm,osKey);
   if(refs.some(k=>k.includes(hk)||k.includes(rev))&&hk.length<Math.min(...refs.map(k=>k.length)))return buildRecoveredH("truncated",raw,hk,rev,stepForms,osForm,osKey);
   if(refs.some(k=>finalFold(k)===finalFold(hk)||finalFold(k)===finalFold(rev)))return buildRecoveredH("final-diff",raw,hk,rev,stepForms,osForm,osKey);
   const startsFinal=/^[ךםןףץ]/u.test(hk);
   if(rev.length>=3&&refs.length){
    const minRev=Math.min(...refs.map(k=>editDistance(rev,k))),minFwd=Math.min(...refs.map(k=>editDistance(hk,k)));
    if((minRev<=2&&minRev<minFwd)||(startsFinal&&minRev<=2)||refs.some(k=>rev.startsWith(k)&&k.length>=3)){
     return buildRecoveredH("reversed-ocr",raw,hk,rev,stepForms,osForm,osKey)
    }
   }
   return {kind:"unbacked",displayLemma:raw,clearPendingWarning:false,variants:[],extractedNote:null}
  }
  const gk=greekKey(raw),nk=greekSkeleton(raw),allRefs=[...stepForms,...(osForm?[osForm]:[])];
  const hasGreekResidue=/^[\u0370-\u03ff\u1f00-\u1fffʼʻʾʿ(\x00-\x1f]/u.test(cleanText);
  const clippedMatch=nk.length>=2&&allRefs.length&&!allRefs.some(rf=>greekSkeleton(rf)===nk)&&allRefs.some(rf=>greekSkeleton(rf).startsWith(nk)&&greekSkeleton(rf).length-nk.length>=(hasGreekResidue?1:2));
  if(!raw||/[\x00-\x1f]/.test(raw)||!gk||clippedMatch){
   const stepFull=stepForms.find(s=>greekSkeleton(s).startsWith(nk)&&greekSkeleton(s).length>nk.length)||stepForms[0]||"";
   const osFull=osForm&&(greekSkeleton(osForm).startsWith(nk)&&greekSkeleton(osForm).length>nk.length)?osForm:osForm;
   let primary="",source="",variants=[];
   if(osFull&&stepFull&&greekSkeleton(osFull)===greekSkeleton(stepFull)){primary=osFull;source="STEP Bible (TBESG) y Open Scriptures"}
   else if(osFull){primary=osFull;source="Open Scriptures (Strong clásico)";if(stepFull&&greekSkeleton(stepFull)!==greekSkeleton(osFull))variants.push({source:"STEP Bible (TBESG)",lemma:stepFull})}
   else if(stepFull){primary=stepFull;source="STEP Bible (TBESG)"}
   if(primary)return {kind:"recovered",defect:clippedMatch?"truncated":"incomplete",displayLemma:primary,source,backed:true,clearPendingWarning:true,variants,extractedNote:raw&&gk?raw:null};
   return {kind:"unbacked",displayLemma:raw,clearPendingWarning:false,variants:[],extractedNote:null}
  }
  return {kind:"matched",displayLemma:raw,clearPendingWarning:true,variants:[],extractedNote:null}
 }
 function buildRecoveredH(defect,raw,hk,rev,stepForms,osForm,osKey){
  let primary="",source="",variants=[];
  const stepExact=stepForms.filter(s=>(rev&&hebrewKey(s)===rev)||(hk&&hebrewKey(s)===hk));
  if(defect==="reversed-os"&&osForm){
   primary=osForm;source="Open Scriptures (Strong clásico)";
   for(const s of stepForms)if(hebrewKey(s)!==osKey)variants.push({source:"STEP Bible (TBESH)",lemma:s});
  }else if(stepExact.length){
   primary=stepExact[0];
   source=osKey&&hebrewKey(primary)===osKey?"STEP Bible (TBESH) y Open Scriptures":"STEP Bible (TBESH)";
   if(osForm&&osKey!==hebrewKey(primary))variants.push({source:"Open Scriptures",lemma:osForm});
  }else if(stepForms.length||osForm){
   const bestStepDist=Math.min(...stepForms.map(s=>editDistance(rev||hk,hebrewKey(s))),999);
   const osDist=osKey?editDistance(rev||hk,osKey):999;
   const stepMaxLen=Math.max(...stepForms.map(s=>hebrewKey(s).length),0);
   const hkAnchoredOs=hk&&osKey&&(osKey.endsWith(hk)||osKey.startsWith(hk))&&!stepForms.some(s=>hebrewKey(s).endsWith(hk)||hebrewKey(s).startsWith(hk));
   if(osForm&&(hkAnchoredOs||(rev&&osDist<bestStepDist)||(osKey.length>stepMaxLen&&rev&&rev.startsWith(osKey.slice(0,Math.min(3,osKey.length)))))){
    primary=osForm;source=stepForms.some(s=>hebrewKey(s)===osKey)?"STEP Bible (TBESH) y Open Scriptures":"Open Scriptures (Strong clásico)";
    for(const s of stepForms)if(hebrewKey(s)!==osKey)variants.push({source:"STEP Bible (TBESH)",lemma:s});
   }else if(stepForms.length){
    primary=stepForms[0];source=osKey&&osKey===hebrewKey(primary)?"STEP Bible (TBESH) y Open Scriptures":"STEP Bible (TBESH)";
    if(osForm&&osKey!==hebrewKey(primary))variants.push({source:"Open Scriptures",lemma:osForm});
   }else{primary=osForm;source="Open Scriptures (Strong clásico)"}
  }
  if(!primary)return {kind:"unbacked",displayLemma:raw,clearPendingWarning:false,variants:[],extractedNote:null};
  const pk=hebrewKey(primary);
  const distinctExtracted=raw&&hk&&hk!==pk&&rev!==pk?raw:null;
  return {kind:"recovered",defect,displayLemma:primary,source,backed:true,clearPendingWarning:true,variants,extractedNote:distinctExtracted}
 }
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
 root.SNStrongStudy={hebrewKey,greekKey,needsLemmaRecovery,resolveLemma,reviewHebrew,applyHebrew,grammar,lexicalGrammar,definition,definitionAudit,expandDefinition,readingKey,presentationGroups,presentationAudit,related,rows,localRefs,step,stepInventory,classic,classicInventory,coverage,stepRefs,documents};
})(typeof window==="undefined"?globalThis:window);
