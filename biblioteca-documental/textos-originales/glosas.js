"use strict";
(function(root){
 // Original Spanish translations of complete English glosses, not a
 // translation of the biblical occurrence or a dictionary definition.
 // No heuristic stemming, case-folding, translation API, or word-by-word
 // substitution. Alternatives deliberately retain lexical ambiguity.
 const version="SN-TO-COR-02-ES-2";
 const entries=[
 ["let it be","sea / haya"],["let there be","haya"],["[the] animal[s] of","[el] animal de / [los] animales de"],["[the] animal[s]","[el] animal / [los] animales"],["animal[s]","animal(es)"],["and it was","y fue / y sucedió"],["and there was","y hubo"],["it was","era / fue"],["there was","había / hubo"],["there is","hay"],["there were","había / hubo"],["there are","hay"],["to be","ser / estar"],["to become","llegar a ser"],["be","ser / estar"],["is","es / está"],["was","era / fue / estaba"],["were","eran / fueron / estaban"],["are","son / están"],["became","llegó a ser"],["will be","será / estará"],["let us make","hagamos"],["let us go","vayamos"],
 ["and","y"],["but","pero"],["or","o"],["if","si"],["because","porque"],["for","pues / para / por"],["so that","para que"],["in order that","para que"],["that","que / ese"],["when","cuando"],["where","donde"],["therefore","por tanto"],["thus","así"],["then","entonces"],["now","ahora"],["also","también"],["again","de nuevo"],["not","no"],["never","nunca"],["always","siempre"],["only","solo / solamente"],["even","incluso / aun"],["indeed","en efecto"],["behold","mira / he aquí"],["yes","sí"],["no","no"],["very","muy"],["much","mucho"],["many","muchos"],["all","todo / todos"],["every","cada / todo"],["each","cada uno"],["some","alguno(s)"],["none","ninguno"],["one","uno"],["two","dos"],["three","tres"],["four","cuatro"],["five","cinco"],["six","seis"],["seven","siete"],["eight","ocho"],["nine","nueve"],["ten","diez"],["twelve","doce"],["twenty","veinte"],["thirty","treinta"],["forty","cuarenta"],["fifty","cincuenta"],["hundred","cien / ciento"],["thousand","mil"],["first","primero"],["second","segundo"],["third","tercero"],["last","último"],
 ["in","en"],["of","de"],["from","de / desde"],["to","a / hacia / para"],["with","con"],["without","sin"],["by","por / junto a"],["on","sobre / en"],["upon","sobre"],["under","debajo de"],["above","encima de"],["before","antes de / delante de"],["after","después de"],["between","entre"],["among","entre"],["against","contra"],["through","por / a través de"],["into","a / dentro de"],["out of","fuera de / de"],["until","hasta"],["within","dentro de"],["outside","fuera"],["near","cerca"],["far","lejos"],["here","aquí"],["there","allí / ahí"],["together","juntos"],["around","alrededor"],["up","arriba"],["down","abajo"],["behind","detrás"],["beside","junto a"],["instead of","en lugar de"],
 ["I","yo"],["we","nosotros"],["he","él"],["she","ella"],["they","ellos / ellas"],["me","me / a mí"],["us","nos / a nosotros"],["him","lo / le / a él"],["her","la / le / a ella / su"],["them","los / las / les"],["my","mi"],["our","nuestro"],["his","su (de él)"],["their","su (de ellos)"],["who","quien / quién"],["what","qué / lo que"],["this","este / esto"],["these","estos / estas"],["those","aquellos / aquellas"],["you","tú / ustedes / vosotros"],["your","tu / vuestro / su"],["the","el / la / los / las"],["a","un / una"],["an","un / una"],
 ["God","Dios"],["god","dios"],["gods","dioses"],["LORD","SEÑOR"],["Lord","Señor"],["lord","señor"],["king","rey"],["queen","reina"],["kings","reyes"],["man","hombre / varón"],["men","hombres"],["woman","mujer"],["women","mujeres"],["wife","esposa"],["husband","esposo"],["father","padre"],["mother","madre"],["son","hijo"],["sons","hijos"],["daughter","hija"],["daughters","hijas"],["brother","hermano"],["brothers","hermanos"],["sister","hermana"],["sisters","hermanas"],["child","niño / hijo"],["children","niños / hijos"],["servant","siervo"],["servants","siervos"],["slave","esclavo"],["people","pueblo / gente"],["nation","nación"],["nations","naciones"],["priest","sacerdote"],["priests","sacerdotes"],["prophet","profeta"],["prophets","profetas"],["angel","ángel / mensajero"],["messenger","mensajero"],
 ["earth","tierra"],["land","tierra / territorio"],["heaven","cielo"],["heavens","cielos"],["sky","cielo"],["water","agua"],["waters","aguas"],["sea","mar"],["river","río"],["rivers","ríos"],["mountain","monte / montaña"],["mountains","montes / montañas"],["valley","valle"],["desert","desierto"],["wilderness","desierto"],["ground","suelo / tierra"],["dust","polvo"],["sand","arena"],["stone","piedra"],["stones","piedras"],["rock","roca"],["fire","fuego"],["wind","viento"],["light","luz"],["darkness","oscuridad / tinieblas"],["sun","sol"],["moon","luna"],["star","estrella"],["stars","estrellas"],["tree","árbol"],["trees","árboles"],["fruit","fruto"],["seed","semilla / descendencia"],["grass","hierba"],["herb","hierba"],["field","campo"],["fields","campos"],["garden","jardín / huerto"],["vine","vid"],["wine","vino"],["bread","pan"],["food","alimento"],["milk","leche"],["honey","miel"],["oil","aceite"],["salt","sal"],["gold","oro"],["silver","plata"],["iron","hierro"],["wood","madera"],["animal","animal"],["animals","animales"],["beast","bestia / animal"],["beasts","bestias / animales"],["cattle","ganado"],["sheep","oveja(s)"],["goat","cabra"],["bird","ave"],["birds","aves"],["fish","pez / peces"],["horse","caballo"],["lion","león"],["ox","buey"],["donkey","asno"],
 ["day","día"],["days","días"],["night","noche"],["morning","mañana"],["evening","tarde / anochecer"],["year","año"],["years","años"],["month","mes"],["months","meses"],["time","tiempo / momento"],["hour","hora"],["today","hoy"],["tomorrow","mañana"],["yesterday","ayer"],["forever","para siempre"],["beginning","principio / comienzo"],["end","fin"],["life","vida"],["death","muerte"],["soul","alma / vida"],["spirit","espíritu"],["heart","corazón"],["mind","mente"],["body","cuerpo"],["flesh","carne"],["blood","sangre"],["bone","hueso"],["bones","huesos"],["head","cabeza"],["face","rostro"],["eyes","ojos"],["eye","ojo"],["ear","oído / oreja"],["ears","oídos / orejas"],["mouth","boca"],["tongue","lengua"],["hand","mano"],["hands","manos"],["foot","pie"],["feet","pies"],["voice","voz"],["name","nombre"],["word","palabra"],["words","palabras"],["speech","discurso / habla"],["law","ley"],["commandment","mandamiento"],["commandments","mandamientos"],["covenant","pacto"],["truth","verdad"],["peace","paz"],["love","amor / amar"],["mercy","misericordia"],["grace","gracia"],["faith","fe"],["hope","esperanza"],["joy","gozo / alegría"],["fear","temor"],["sin","pecado / pecar"],["sins","pecados"],["righteousness","justicia"],["justice","justicia"],["judgment","juicio"],["wisdom","sabiduría"],["knowledge","conocimiento"],["strength","fuerza"],["power","poder"],["glory","gloria"],["honor","honor"],["shame","vergüenza"],["blessing","bendición"],["curse","maldición"],["salvation","salvación"],["deliverance","liberación"],["sacrifice","sacrificio"],["offering","ofrenda"],["altar","altar"],["temple","templo"],["house","casa"],["houses","casas"],["city","ciudad"],["cities","ciudades"],["gate","puerta"],["door","puerta"],["wall","muro"],["tent","tienda"],["camp","campamento"],["way","camino / manera"],["road","camino"],["path","sendero"],["place","lugar"],["country","país / región"],["east","oriente / este"],["west","occidente / oeste"],["north","norte"],["south","sur"],
 ["good","bueno / bien"],["evil","mal / malo"],["great","grande"],["small","pequeño"],["new","nuevo"],["old","viejo / antiguo"],["young","joven"],["holy","santo"],["clean","limpio"],["unclean","impuro"],["dead","muerto"],["alive","vivo"],["full","lleno"],["empty","vacío"],["strong","fuerte"],["weak","débil"],["rich","rico"],["poor","pobre"],["true","verdadero"],["false","falso"],["wise","sabio"],["foolish","necio"],["righteous","justo"],["wicked","malvado"],["beautiful","hermoso"],["deep","profundo"],["high","alto"],["low","bajo"],["long","largo"],["short","corto"],
 ["said","dijo / dijeron"],["and said","y dijo / y dijeron"],["he said","él dijo"],["she said","ella dijo"],["saying","diciendo"],["to say","decir"],["spoke","habló / hablaron"],["speak","hablar / habla"],["to speak","hablar"],["called","llamó / llamaron"],["he called","él llamó"],["to call","llamar"],["heard","oyó / oyeron"],["he heard","él oyó"],["to hear","oír"],["saw","vio / vieron"],["he saw","él vio"],["to see","ver"],["looked","miró / miraron"],["to look","mirar"],["knew","sabía / supo / sabían"],["to know","saber / conocer"],["made","hizo / hicieron"],["he made","él hizo"],["to make","hacer"],["created","creó / crearon"],["he created","él creó"],["to create","crear"],["gave","dio / dieron"],["he gave","él dio"],["to give","dar"],["took","tomó / tomaron"],["he took","él tomó"],["to take","tomar"],["came","vino / vinieron"],["he came","él vino"],["to come","venir"],["went","fue / fueron"],["he went","él fue"],["to go","ir"],["returned","regresó / regresaron"],["to return","regresar"],["sent","envió / enviaron"],["to send","enviar"],["brought","trajo / trajeron"],["to bring","traer"],["found","halló / hallaron"],["to find","hallar"],["sat","se sentó / se sentaron"],["to sit","sentarse"],["stood","estuvo de pie / estuvieron de pie"],["to stand","estar de pie"],["rose","se levantó / se levantaron"],["to rise","levantarse"],["fell","cayó / cayeron"],["to fall","caer"],["lived","vivió / vivieron"],["to live","vivir"],["died","murió / murieron"],["to die","morir"],["ate","comió / comieron"],["to eat","comer"],["drank","bebió / bebieron"],["to drink","beber"],["wrote","escribió / escribieron"],["to write","escribir"],["read","leyó / leyeron / leer"],["to read","leer"],["opened","abrió / abrieron"],["to open","abrir"],["closed","cerró / cerraron"],["to close","cerrar"],["blessed","bendijo / bendecido"],["to bless","bendecir"],["saved","salvó / salvado"],["to save","salvar"],["believed","creyó / creyeron"],["to believe","creer"],["prayed","oró / oraron"],["to pray","orar"],["loved","amó / amaron"],["to love","amar"],["feared","temió / temieron"],["to fear","temer"],["begat","engendró / engendraron"],["begot","engendró / engendraron"],["to beget","engendrar"],["born","nacido"],["to bear","llevar / dar a luz"],["worked","trabajó / trabajaron"],["to work","trabajar"],["rested","descansó / descansaron"],["to rest","descansar"],
 ["the earth","la tierra"],["the heavens","los cielos"],["the heaven","el cielo"],["the light","la luz"],["the darkness","las tinieblas"],["the waters","las aguas"],["the sea","el mar"],["the land","la tierra"],["the man","el hombre"],["the woman","la mujer"],["the king","el rey"],["the LORD","el SEÑOR"],["the Lord","el Señor"],["the God","el Dios"],["the day","el día"],["the night","la noche"],["the morning","la mañana"],["the evening","la tarde"],["the name","el nombre"],["the word","la palabra"],["the house","la casa"],["the sons","los hijos"],["the people","el pueblo / la gente"],["in the beginning","en el principio"],["in [the] beginning","en [el] principio"],["in the day","en el día"],["in the land","en la tierra"],["of God","de Dios"],["of the LORD","del SEÑOR"],["of the Lord","del Señor"],["of the earth","de la tierra"],["of the land","de la tierra"],["of the sea","del mar"],["of the heavens","de los cielos"],["of the house","de la casa"],["to him","a él / le"],["to them","a ellos / les"],["to me","a mí / me"],["to us","a nosotros / nos"],["with him","con él"],["with them","con ellos"],["with me","conmigo"],["with us","con nosotros"],["from him","de él"],["from them","de ellos"],["before him","delante de él"],["before them","delante de ellos"],["upon him","sobre él"],["upon them","sobre ellos"],
 ["[the] earth","[la] tierra"],["[the] land","[la] tierra"],["[the] heavens","[los] cielos"],["[the] light","[la] luz"],["[the] darkness","[las] tinieblas"],["[the] waters","[las] aguas"],["[the] sea","[el] mar"],["[the] man","[el] hombre"],["[the] woman","[la] mujer"],["[the] king","[el] rey"],["[the] day","[el] día"],["[the] night","[la] noche"],["[the] house","[la] casa"],["[the] name","[el] nombre"],["[the] word","[la] palabra"],["[the] sons","[los] hijos"],["[the] people","[el] pueblo / [la] gente"],["[the] face of","[el] rostro de"],["[the] hand of","[la] mano de"],["[the] house of","[la] casa de"],["[the] land of","[la] tierra de"],["[the] sons of","[los] hijos de"],["[the] name of","[el] nombre de"],["[the] word of","[la] palabra de"],["and [he] said","y [él] dijo"],["and [he] saw","y [él] vio"],["and [he] made","y [él] hizo"],["[he] said","[él] dijo"],["[he] saw","[él] vio"],["[he] made","[él] hizo"],["[he] went","[él] fue"],["[he] came","[él] vino"],["[he] gave","[él] dio"],["[he] took","[él] tomó"]
 ];
 const normalize=s=>typeof s==="string"?s.normalize("NFC").trim().replace(/\s+/gu," "):"";
 const table=new Map(entries);
 if(table.size!==entries.length)throw Error("Glosas duplicadas");
 const initialCount=table.size;
 const catalog=typeof module==="object"&&module.exports?require("./glosas-cor02-3.js"):root.SNTOCOR023CAT;
 const expanded=new Map(),notes=new Map();
 function loadCatalog(c){
  if(!c||c.version!==version||!Array.isArray(c.translations)||c.translations.length!==5083||!Array.isArray(c.notes)||c.notes.length!==10)return false;
  const seen=new Set(table.keys());
  for(const [english,spanish,method] of c.translations){
   if(!english||english!==normalize(english)||typeof spanish!=="string"||!spanish.trim()||!["directa","regla"].includes(method)||seen.has(english))return false;
   seen.add(english)
  }
  for(const [english,note] of c.notes){
   if(!english||english!==normalize(english)||typeof note!=="string"||!note.trim()||seen.has(english))return false;
   seen.add(english)
  }
  for(const [english,spanish,method] of c.translations)expanded.set(english,{spanish,method});
  for(const [english,note] of c.notes)notes.set(english,note);
  return true
 }
 const catalogReady=loadCatalog(catalog);
 function translate(english){return table.get(normalize(english))||""}
 function resolve(d,ed,match,donor){
  if(d.glossEs)return {status:"original"};
  const expected={HEB_OT_PLUS:"TAHOT",GRK_NT_WH_PLUS:"TAGNT"}[ed.id];
  const valid=match?.status==="verified"&&!!donor&&!!expected&&donor.id===expected&&donor.id===match.donor&&donor.language===ed.language&&["exact","normalized","local_context","documented_occurrence"].includes(match.method);
  const parallel=valid?match.fields||{}:{};
  if(parallel.glossEs)return {status:"parallel"};
  const english=d.glossEn||parallel.glossEn||"";
  if(!english)return {status:"no_english"};
  const key=normalize(english);
  // Expansion is derived from TAHOT only, never from a Greek lexical match.
  const tahotSource=ed.id==="TAHOT"||(ed.id==="HEB_OT_PLUS"&&valid&&!d.glossEn);
  const added=tahotSource?expanded.get(key):null;
  const note=tahotSource?notes.get(key):null;
  const spanish=translate(english)||added?.spanish||"";

  // Ambiguous multiple analyses and variants are not translated automatically.
  const variant=d.variants;
  const hasVariant=variant!=null&&variant!==""&&!(Array.isArray(variant)&&variant.length===0)&&!(typeof variant==="object"&&Object.keys(variant).length===0);
  const blocked=!!(d.analyses?.length>1||hasVariant);
  if(!spanish&&!note)return {status:"unmapped",english:key,origin:d.glossEn?"original":"parallel",blocked};
  if(blocked)return {status:"reserved"};
  const source=d.glossEn?ed.label:donor.label+" · edición paralela";
  if(note)return {status:d.glossEn?"grammatical_original":"grammatical_parallel",note,source:source+" · explicación gramatical COR-02.2",english,version};
  const provenance=added?" · COR-02.2 ("+(added.method==="regla"?"regla contrastada":"revisión directa")+")":"";
  return {status:d.glossEn?"oriented_original":"oriented_parallel",spanish,source:source+" · traducción orientativa de la glosa inglesa"+provenance,english,version}
 }
 async function audit(reader,M,L,C,guard=()=>{},progress=()=>{},options={}){
  const states=["original","parallel","oriented_original","oriented_parallel","grammatical_original","grammatical_parallel","no_english","unmapped","reserved"];
  const inventory=options.inventory===true,groups=new Map();
  const editions=[],total=M.editions.reduce((n,e)=>n+e.books.length,0);let done=0;
  for(const ed of M.editions){
   const r={id:ed.id,books:0,chapters:0,coordinates:0,records:0,counts:Object.fromEntries(states.map(s=>[s,0])),errors:[]},did=C.donorId(ed.id),donor=did?M.edition(did):null;
   for(const book of ed.books){
    guard();try{
     const b=await M.load(reader,ed.id,book),other=donor?await M.load(reader,did,book):null;guard();
     const counts=Object.fromEntries(states.map(s=>[s,0])),local=new Map();let coordinates=0,records=0;
     for(const rows of b.chapters.values())for(const row of rows){
      guard();coordinates++;
      if(row.omitted||!row.text.trim())continue;
      const p=L.project(row.text,row.tokens,{...ed,book,chapter:row.chapter,verse:row.verse});
      let matches=[];
      if(other&&p.aligned){
       const a=C.rowsAt(b,row.chapter,row.verse),z=C.rowsAt(other,row.chapter,row.verse);
       if(a.length===1&&z.length===1){const compared=C.compare(row,z[0],ed,donor,book,L);if(compared.status==="verified")matches=compared.matches}
      }
      for(let i=0;i<p.tokens.length;i++){
       const t=p.tokens[i];if(!L.surface(t)||!(ed.language==="he"?/\p{Script=Hebrew}/u:/\p{Script=Greek}/u).test(L.surface(t)))continue;
       const resolved=resolve(L.tokenDetails(t),ed,matches[i],donor);
       records++;counts[resolved.status]++;
       if(inventory&&resolved.status==="unmapped"){
        const key=resolved.english;
        const entry=local.get(key)||{original:0,parallel:0,blocked:0};
        entry[resolved.origin]++;entry.blocked+=+resolved.blocked;local.set(key,entry)
       }
      }
     }
     r.books++;r.chapters+=b.chapters.size;r.coordinates+=coordinates;r.records+=records;
     for(const s of states)r.counts[s]+=counts[s];
     if(inventory)for(const [english,c] of local){
      const entry=groups.get(english)||{english,total:0,eligible:0,reserved:0,byEdition:{}};
      const row=entry.byEdition[ed.id]||{original:0,parallel:0,reserved:0};
      row.original+=c.original;row.parallel+=c.parallel;row.reserved+=c.blocked;entry.byEdition[ed.id]=row;
      entry.total+=c.original+c.parallel;entry.reserved+=c.blocked;entry.eligible+=c.original+c.parallel-c.blocked;groups.set(english,entry)
     }
    }catch{guard();r.errors.push({book,code:"LECTURA_NO_DISPONIBLE"})}
    progress(++done,total,ed.id,book)
   }
   editions.push(r)
  }
  guard();
  const expected={TAHOT:[39,929,23261],HEB_OT_PLUS:[39,928,23191],GRK_OT_PLUS:[39,928,22905],TAGNT:[27,260,7958],GRK_NT_WH_PLUS:[27,260,7957]};
  const report={schema:"SN-TO-COR-02-LOCAL-1",generatedAt:new Date().toISOString(),version,catalogEntries:initialCount+expanded.size,initialEntries:initialCount,expandedEntries:expanded.size,grammaticalEntries:notes.size,catalogReady,scope:"Repertorio parcial ampliado de traducciones orientativas de glosas inglesas completas y notas gramaticales separadas. Recuentos sobre registros anotados de la proyección existente (incluidas anotaciones separadas), no palabras distintas, traducciones del texto bíblico ni revisión filológica. No modifica fuentes ni exporta glosas, formas o códigos.",complete:catalogReady&&editions.every(r=>!r.errors.length&&[r.books,r.chapters,r.coordinates].every((v,i)=>v===expected[r.id][i])&&Object.values(r.counts).reduce((a,b)=>a+b,0)===r.records),editions};
  if(!inventory)return report;
  const expressions=[...groups.values()].sort((a,b)=>b.eligible-a.eligible||b.total-a.total||(a.english<b.english?-1:a.english>b.english?1:0));
  const totalPending=expressions.reduce((n,x)=>n+x.total,0),eligible=expressions.reduce((n,x)=>n+x.eligible,0),reserved=totalPending-eligible;
  const reconciliation=editions.map(ed=>{const total=expressions.reduce((n,x)=>n+(x.byEdition[ed.id]?.original||0)+(x.byEdition[ed.id]?.parallel||0),0);return {id:ed.id,unmapped:ed.counts.unmapped,inventoried:total,conform:total===ed.counts.unmapped}});
  const previous={TAHOT:264189,HEB_OT_PLUS:230480,GRK_OT_PLUS:0,TAGNT:0,GRK_NT_WH_PLUS:0};
  const baseline=editions.map(ed=>({id:ed.id,previous:previous[ed.id],current:ed.counts.unmapped,delta:ed.counts.unmapped-previous[ed.id]}));
  return {...report,schema:"SN-TO-COR-02-1-LOCAL-1",scope:"Inventario local solicitado de glosas inglesas completas pendientes de traducción; NFC y espacios igual que el repertorio. Incluye únicamente expresiones inglesas y recuentos por edición/procedencia; no exporta versículos, formas originales, códigos, glosas españolas, claves ni credenciales. No traduce ni modifica la colección. Frecuencias son registros, incluidos complementos de la misma fuente en otra edición.",complete:report.complete&&reconciliation.every(r=>r.conform)&&totalPending===eligible+reserved,inventory:{uniqueExpressions:expressions.length,totalPending,eligible,reserved,sort:"eligible_desc,total_desc,english_asc",reconciliation,baseline,expressions}}
 }
 const api={version,count:initialCount+expanded.size,initialCount,expandedCount:expanded.size,grammaticalCount:notes.size,catalogReady,translate,resolve,audit};if(typeof module==="object"&&module.exports)module.exports=api;else root.SNTOCOR02=api
})(globalThis);
