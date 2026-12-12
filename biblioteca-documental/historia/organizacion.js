"use strict";
(function(root){
 const areas=[
 ["Dios y su naturaleza",["001","002","003","004"]],
 ["Escrituras y autoridad bíblica",["005","006","007","028"]],
 ["Salvación y vida cristiana",["008","009","010","011","012","024"]],
 ["Sacramentos y perdón",["012A","013","014","029"]],
 ["Iglesia y autoridad eclesiástica",["015","016","027"]],
 ["Mariología y prácticas religiosas",["017","018","019"]],
 ["Dones y prácticas de las comunidades cristianas",["021","022","023","026","030"]],
 ["Escatología y vida después de la muerte",["020","025"]]
 ].map(([label,ids])=>({label,ids:ids.map(x=>"DOC-"+x)}));
 const groups=[
 {id:"doctrinas",label:"Estudios doctrinales",description:"Estudios por área temática",modes:["doc-hfc"]},
 {id:"historia",label:"Historia del cristianismo",description:"Bloques, periodos, regiones y acontecimientos",modes:["doc-history","periodos","regiones","acontecimientos"]},
 {id:"personas",label:"Personajes y tradiciones",description:"Personajes, tradiciones, concilios y controversias",modes:["personajes","tradiciones","concilios","controversias"]},
 {id:"biblia",label:"Referencias bíblicas",description:"Pasajes citados en los estudios",modes:["pasajes"]},
 {id:"diccionario",label:"Diccionario teológico",description:"Lenguas originales, doctrina e historia",modes:["lexico","terminos","terminosHistoria"]},
 {id:"fuentes",label:"Fuentes bibliográficas",description:"Obras, autores y fuentes históricas",modes:["fuentes","fuentesHistoricas"]}
 ];
 const fold=s=>String(s??"").normalize("NFD").replace(/\p{M}/gu,"").toLocaleLowerCase("es").trim();
 const ordinary=new Set(["periodos","regiones","acontecimientos","personajes","tradiciones","concilios","controversias","lexico","terminos","terminosHistoria"]);
 const meaningful=new Set(["Descripción","Detalle","Fecha","Alcance y limitaciones","Evidencia y notas","Contexto","Significado"]);
 function useful(x){
  if(!x||!String(x.title||"").trim()||/^Registro (?:sin denominación|[0-9])/i.test(x.title))return false;
  if(x.bibliography)return x.bibliography.usable;
  if(!ordinary.has(x.mode))return true;
  return !!x.ids?.length||!!x.details?.some(d=>meaningful.has(d.label)&&String(d.value||"").trim()!==""&&!/^(?:true|false|pendiente|no disponible|sin datos|\d+)$/i.test(String(d.value).trim()));
 }
 function groupDocs(rows,idOf){
  const remaining=new Set(rows),out=[];
  for(const area of areas){const members=rows.filter(r=>area.ids.includes(idOf(r)));if(members.length){members.forEach(r=>remaining.delete(r));out.push({label:area.label,rows:members})}}
  if(remaining.size)out.push({label:"Otros estudios doctrinales",rows:[...remaining]});
  return out;
 }
 // Localizadores explícitos de libros bíblicos en español; no se infieren capítulos, versículos ni equivalencias.
 const books="Génesis|Genesis|Gn|Gen|Éxodo|Exodo|Éx|Ex|Levítico|Levitico|Lv|Lev|Números|Numeros|Nm|Num|Deuteronomio|Dt|Deut|Josué|Josue|Jos|Jueces|Jue|Jc|Rut|Rt|Ruth|[12]\\s*(?:Samuel|Sam|S)|[12]\\s*(?:Reyes|Rey|R)|[12]\\s*(?:Crónicas|Cronicas|Crón|Cron|Cr)|Esdras|Esd|Nehemías|Nehemias|Neh|Esther|Ester|Est|Job|Salmos|Salmo|Sal|Sl|Proverbios|Prov|Pr|Eclesiastés|Eclesiastes|Ecl|Ec|Cantares|Cantar|Cant|Ct|Isaías|Isaias|Isa|Is|Jeremías|Jeremias|Jer|Jr|Lamentaciones|Lam|Lm|Ezequiel|Eze|Ez|Daniel|Dan|Dn|Oseas|Ose|Os|Joel|Jl|Amós|Amos|Am|Abdías|Abdias|Abd|Jonás|Jonas|Jon|Miqueas|Miq|Mi|Nahúm|Nahum|Nah|Habacuc|Hab|Sofonías|Sofonias|Sof|Hageo|Hag|Zacarías|Zacarias|Zac|Mal[aá]qu[ií]as|Mal|Mateo|Mat|Mt|Marcos|Mar|Mc|Mr|Lucas|Luc|Lc|Juan|Jn|Jua|Hechos|Hch|Act|Romanos|Rom|Ro|Rm|[12]\\s*(?:Corintios|Cor|Co)|Gálatas|Galatas|Gál|Gal|Ga|Efesios|Ef|Filipenses|Fil|Flp|Colosenses|Col|[12]\\s*(?:Tesalonicenses|Tes|Ts)|[12]\\s*(?:Timoteo|Tim|Ti|Tm)|Tito|Tit|Filemón|Filemon|Flm|Hebreos|Heb|He|Santiago|Sant|Stg|St|[12]\\s*(?:Pedro|Ped|Pe|P)|[123]\\s*(?:Juan|Jn|Jua)|Judas|Jud|Apocalipsis|Apoc|Ap";
 const pattern=new RegExp("(?<![\\p{L}\\p{N}_])(?:"+books+")\\.?\\s+\\d{1,3}:\\d{1,3}(?:\\s*[-–—]\\s*(?:\\d{1,3}:)?\\d{1,3})?(?:\\s*,\\s*\\d{1,3}(?:\\s*[-–—]\\s*\\d{1,3})?)*(?![\\p{L}\\p{N}:])","giu");
 function passages(docs,parse,sections){
  const index=new Map();
  for(const d of docs){if(!d.id||typeof d.source!=="string")continue;
   const blocks=parse(sections(d.source,d.title).main);let heading="";
   const collect=text=>{const s=String(text||"").replace(/https?:\/\/[^\s]+/g,"").replace(/[\x60*_]/g,"");for(const m of s.matchAll(pattern)){const ref=m[0].replace(/\s+/g," ").trim(),k=fold(ref).replace(/[–—]/g,"-"),item=index.get(k)||{title:ref,ids:[],details:[],mode:"pasajes",bibliography:null,technicalFields:[],search:""};if(!item.ids.includes(d.id)){item.ids.push(d.id);const start=Math.max(0,m.index-90),end=Math.min(s.length,m.index+ref.length+120);item.details.push({label:d.title,value:(heading?heading+"\n":"")+(start?"…":"")+s.slice(start,end).trim()+(end<s.length?"…":"")});item.search+=" "+fold(d.title+" "+ref+" "+heading+" "+s.slice(start,end))}index.set(k,item)}};
   for(const b of blocks){if(b.type==="heading"){heading=b.title;collect(b.title)}else if(b.type==="table"){for(const row of b.rows)row.forEach(collect)}else if(b.type==="list")b.items.forEach(x=>collect(x.text));else if(b.type==="paragraph")collect(b.text)}
  }
  return [...index.values()].sort((a,b)=>a.title.localeCompare(b.title,"es",{numeric:true}));
 }
 function prepare(model,docs,parse,sections){
  if(!model)return model;
  model.sections.set("pasajes",{label:"Pasajes citados",entries:passages(docs,parse,sections)});
  const limited=[...ordinary].flatMap(mode=>(model.sections.get(mode)?.entries||[]).filter(x=>!useful(x)));
  model.sections.set("sinContenido",{label:"Registros sin información de consulta suficiente",entries:limited});
  return model
 }
 function entries(model,mode,technical=false){const section=model?.sections.get(mode);if(!section)return [];return technical?section.entries:section.entries.filter(useful)}
 const technical=["fuentesAdicionales","fuentesSinTitulo","balance","reservas","biblia","resumenBiblia","sinContenido","doctrina","relaciones","recursos"];
 function available(model,mode){return ["documents","doc-hfc","doc-history"].includes(mode)||entries(model,mode,technical.includes(mode)).length>0}
 function groupFor(mode){return groups.find(g=>g.modes.includes(mode))}
 const api={areas,groups,technical,useful,groupDocs,passages,prepare,entries,available,groupFor};if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDAHFCNav=api;
})(globalThis);
