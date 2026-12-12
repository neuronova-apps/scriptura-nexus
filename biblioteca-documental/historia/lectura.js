"use strict";
(function(root){
 const plain=s=>String(s??"").replace(/^(?:DOC-\d{3}A?|HFC-BLOQ-\d{2})\s*[.|:–—-]\s*/i,"").trim();
 const fold=s=>plain(s).normalize("NFD").replace(/\p{M}/gu,"").toLocaleLowerCase("es").replace(/^\d+(?:\.\d+)*[.)]?\s+/,"").trim();
 // Solo encabezados inequívocamente administrativos; no se retiran argumentos, fuentes, método ni reservas sustantivas.
 const technical=/^(?:control (?:documental|de versiones|de cambios|de calidad)|registro (?:de cambios|de revisiones)|historial (?:de cambios|de versiones|de revisiones)|trazabilidad(?: documental| tecnica| editorial)?|metadatos(?: tecnicos| documentales)?|datos tecnicos(?: del documento)?|ficha tecnica(?: documental)?|notas (?:tecnicas| editoriales) de (?:control|revision)|validacion tecnica|verificacion de integridad|auditoria y control de cambios|integracion propuesta con scriptura nexus core)$/;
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
  const s=String(text??"").replace(/^\uFEFF?---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/,"");
  const main=[],tech=[];let level=0,first=true,fence=null;
  for(const line of s.split(/\r?\n/)){
   const f=/^\s*(\x60{3,}|~{3,})/.exec(line);if(f){if(!fence)fence=f[1][0];else if(fence===f[1][0])fence=null;(level?tech:main).push(line);first=false;continue}
   const m=!fence&&/^(#{1,6})\s+(.+?)\s*$/.exec(line);
   if(m){const n=m[1].length,heading=fold(m[2]);if(first&&n===1&&heading===fold(title)){first=false;continue}if(level&&n<=level)level=0;if(!level&&technical.test(heading))level=n;(level?tech:main).push(m[1]+" "+plain(m[2]));first=false}
   else{(level?tech:main).push(line);if(line.trim())first=false}
  }return {main:main.join("\n").trim(),tech:tech.join("\n").trim()}
 }
 const api={fields,sections,plain};if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA102Reader=api;
})(globalThis);
