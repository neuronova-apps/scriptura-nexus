"use strict";
(function(root){
 const plain=s=>String(s??"").replace(/^(?:DOC-\d{3}A?|HFC-BLOQ-\d{2})\s*[.|:–—-]\s*/i,"").trim();
 const fold=s=>plain(s).normalize("NFD").replace(/\p{M}/gu,"").toLocaleLowerCase("es").replace(/^\d+(?:\.\d+)*[.)]?\s+/,"").trim();
 // Clasificación de presentación, nunca de evidencia ni de veracidad. Las reservas sustantivas permanecen en lectura.
 const normal=s=>fold(String(s).replace(/^\s*(?:\*\*|__)/,"").replace(/(?:\*\*|__)/g,"").replace(/[:.]\s*$/,"")).replace(/\s+/g," ");
 const technical=/^(?:(?:auditoria|control|validacion|verificacion|revision|gestion|seguimiento)(?: y (?:control|registro|seguimiento|validacion|verificacion))? (?:documental|tecnic[ao]|editorial|de (?:cambios|versiones|calidad|integridad|aceptacion|progreso|revision))|auditoria(?: y control de cambios| y registro de versiones| y trazabilidad| documental y control de cambios)?|registro (?:de )?(?:cambios|revisiones|versiones|control)|historial (?:de )?(?:cambios|versiones|revisiones)|trazabilidad(?: documental| tecnica| editorial)?|metadatos(?: tecnicos| documentales)?|datos tecnicos(?: del documento)?|ficha tecnica(?: documental)?|notas (?:tecnicas| editoriales) de (?:control|revision)|criterios de aceptacion(?: documental| tecnica)?|(?:plan|matriz|estado|protocolo|lista|requisitos|pruebas) (?:de )?(?:auditoria|control|validacion|verificacion|revision|aceptacion|integracion|regresion)(?: (?:documental|tecnica|tecnico|pendiente|y control de cambios|y pruebas de regresion))?|(?:propuesta de integracion|integracion propuesta|integracion tecnica|integracion informatica|integracion con|integracion en)(?: (?:con|en|para))?(?: (?:scriptura nexus(?: core)?|snp(?: core)?|core|sqlite|la aplicacion|el sistema))?|integracion sqlite(?: y pruebas de regresion)?|modelo de datos(?: propuesto)?|esquema (?:de datos|tecnico|de integracion)|siguiente(?:s)? (?:recurso|paso|etapa)(?:s)? (?:previsto|prevista|previstos|previstas|del proyecto)|(?:auditoria|control|registro|revision|seguimiento) (?:y )?(?:control de cambios|registro de versiones|control de versiones|trazabilidad|estado de aceptacion|proximos pasos|plan de trabajo))$/;
 const technicalTitle=h=>technical.test(normal(h))||/^(?:auditoria|control documental|control de cambios|registro de versiones|historial de versiones|integracion propuesta|propuesta de integracion|plan de auditoria|plan de validacion|criterios de aceptacion)(?:\s*[:–—-]\s*|\s+y\s+(?:control|registro|seguimiento|pruebas|plan|revision)\b)/.test(normal(h));
 const blockLabel=/^(?:criterios de aceptacion|registro de versiones|historial de versiones|control de cambios|registro de cambios|siguiente recurso previsto|siguientes recursos previstos|siguiente paso del proyecto|estado de auditoria|estado de validacion tecnica|estado de aceptacion documental|integracion sqlite y pruebas de regresion|modelo de datos propuesto)\s*:/;
 const listLine=/^\s*(?:[-+*]|\d+[.)])\s+/;
 function administrativeTable(line){const a=line.trim().replace(/^\||\|$/g,"").split("|").map(normal);return a.length>=2&&((a.includes("version")&&a.includes("fecha")&&(a.includes("estado")||a.includes("alcance")||a.includes("cambios")))||(a.includes("entidad logica propuesta")&&a.includes("campos minimos")))}
 // Fichas iniciales con etiquetas Markdown, no párrafos doctrinales.
 const metadataLabels=new Set(["proyecto","modulo","area","codigo","version","estado","edicion biblica de referencia","archivo original intacto","archivo revisado","archivo","dependencias","alcance","sha-256","sha256","fecha","fecha de revision","titulo","documento","ruta","autor","responsable","fuente de referencia"]);
 function metadataLine(line){
  const x=line.trim(),matches=[...x.matchAll(/(?:\*\*|__)([^*\n_]+?)(?:\*\*|__)\s*:?/g)];
  const names=matches.map(m=>normal(m[1]));
  const first=/^(?:\*\*|__)([^*\n_]+?)(?:\*\*|__)\s*:?/.exec(x);
  if(!first||!metadataLabels.has(normal(first[1])))return false;
  // A single leading field must have an explicit colon; avoid emphasis in ordinary prose.
  if(!/^(?:\*\*|__)[^*\n_]+?(?::(?:\*\*|__)|(?:\*\*|__)\s*:)/.test(x))return false;
  return names.filter(n=>metadataLabels.has(n)).length>=2||/^(?:proyecto|modulo|area|codigo|version|estado|archivo(?: original intacto| revisado)?|dependencias|alcance|edicion biblica de referencia|sha-256|sha256|fecha(?: de revision)?|ruta|titulo|documento|responsable|autor|fuente de referencia)$/.test(normal(first[1]))
 }
 const labelTechnical=new Set(["Referencias bíblicas registradas","Fuentes bibliográficas registradas","Estado de aceptación","Nivel registrado","Estado registrado","Estado final RD-05","Observación final RD-05","Cotejo sustantivo","Clasificación","Tipo de relación","Disponibilidad","Menciones registradas","Entradas brutas recibidas","Estados finales"]);
 const rawFlag=new Set(["Referencias bíblicas registradas","Fuentes bibliográficas registradas"]);
 function fields(details,title,accepted=false){
  const main=[],tech=[];
  for(const item of details||[]){let {label,value}=item;if(!String(value??"").trim())continue;if(["Título","Tema","Nombre","Periodo","Región","Tradición","Lema o término","Expresión doctrinal","Término"].includes(label)&&fold(value)===fold(title))continue;
   if(label==="Estado de aceptación"&&accepted)value="Aceptado con reservas documentadas";
   if(rawFlag.has(label))value=String(value).replace(/^(?:true|false)$/i,x=>x.toLowerCase()==="true"?"Sí":"No");
   if(label==="Estado de aceptación"||label==="Estado registrado"||label==="Estado final RD-05")value=String(value).replaceAll("_"," ");
   (labelTechnical.has(label)?tech:main).push({label,value});
  }return {main,tech}
 }
 function sections(text,title){
  const s=String(text??"").replace(/^\uFEFF?---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/,""),lines=s.split(/\r?\n/);
  const main=[],tech=[];let level=0,first=true,fence=null,block=false,follow=false,table=false,preamble=true,metadataContinuation=false;
  for(let i=0;i<lines.length;i++){
   const line=lines[i],trim=line.trim(),f=/^\s*(\x60{3,}|~{3,})/.exec(line);
   if(f){if(!fence)fence=f[1][0];else if(fence===f[1][0])fence=null;(level||block||table?tech:main).push(line);first=false;continue}
   const m=!fence&&/^(#{1,6})\s+(.+?)\s*$/.exec(line);
   if(m){const n=m[1].length,heading=fold(m[2]);block=follow=table=false;if(first&&n===1&&heading===fold(title)){first=false;continue}preamble=false;metadataContinuation=false;if(level&&n<=level)level=0;if(!level&&technicalTitle(m[2]))level=n;(level?tech:main).push(m[1]+" "+plain(m[2]));first=false;continue}
   if(fence||level){(level||block||table?tech:main).push(line);continue}
   if(!trim){(block||follow||table||metadataContinuation?tech:main).push(line);block=table=metadataContinuation=false;continue}
   if(preamble&&(metadataLine(line)||metadataContinuation)){tech.push(line);metadataContinuation=/\\\s*$/.test(line)||/ {2,}$/.test(line);first=false;continue}
   const labeled=normal(trim.replace(/:\s*$/,"::")),label=blockLabel.test(labeled);
   if(label){block=true;follow=/^(?:registro|historial|control) de (?:versiones|cambios)\s*:/.test(labeled);tech.push(line);first=false;continue}
   if(follow&&listLine.test(line)){block=true;tech.push(line);first=false;continue}
   if(follow&&!block)follow=false;
   if(!block&&administrativeTable(line)&&/^\s*\|?\s*:?-{3,}/.test(lines[i+1]||""))table=true;
   if(table&&!trim.startsWith("|"))table=false;
   (block||table?tech:main).push(line);first=false
  }
  return {main:main.join("\n").trim(),tech:tech.join("\n").trim()}
 }
 const api={fields,sections,plain};if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA102Reader=api;
})(globalThis);
