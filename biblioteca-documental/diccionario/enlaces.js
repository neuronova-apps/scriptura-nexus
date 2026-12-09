"use strict";
(function(root){
 // Explicit Logos/ref.ly aliases; no matching by approximate spelling.
 const codes="Ge:GEN Ex:EXO Le:LEV Nu:NUM Dt:DEU Jos:JOS Jdg:JDG Ru:RUT 1Sa:1SA 2Sa:2SA 1Ki:1KI 2Ki:2KI 1Ch:1CH 2Ch:2CH Ezr:EZR Ne:NEH Es:EST Job:JOB Ps:PSA Pr:PRO Ec:ECC So:SNG Is:ISA Je:JER La:LAM Eze:EZK Da:DAN Ho:HOS Joe:JOL Am:AMO Ob:OBA Jon:JON Mic:MIC Na:NAM Hab:HAB Zep:ZEP Hag:HAG Zec:ZEC Mal:MAL Mt:MAT Mk:MRK Lk:LUK Jn:JHN Ac:ACT Ro:ROM 1Co:1CO 2Co:2CO Ga:GAL Eph:EPH Php:PHP Col:COL 1Th:1TH 2Th:2TH 1Ti:1TI 2Ti:2TI Tt:TIT Phm:PHM Heb:HEB Jas:JAS 1Pe:1PE 2Pe:2PE 1Jn:1JN 2Jn:2JN 3Jn:3JN Jud:JUD Re:REV";
 const books=new Map(codes.split(" ").map(x=>x.split(":"))),single=new Set(["Ob","Phm","2Jn","3Jn","Jud"]);
 const names=new Map([...books.values()].map((code,i)=>[code,["Génesis","Éxodo","Levítico","Números","Deuteronomio","Josué","Jueces","Rut","1 Samuel","2 Samuel","1 Reyes","2 Reyes","1 Crónicas","2 Crónicas","Esdras","Nehemías","Ester","Job","Salmos","Proverbios","Eclesiastés","Cantares","Isaías","Jeremías","Lamentaciones","Ezequiel","Daniel","Oseas","Joel","Amós","Abdías","Jonás","Miqueas","Nahúm","Habacuc","Sofonías","Hageo","Zacarías","Malaquías","Mateo","Marcos","Lucas","Juan","Hechos","Romanos","1 Corintios","2 Corintios","Gálatas","Efesios","Filipenses","Colosenses","1 Tesalonicenses","2 Tesalonicenses","1 Timoteo","2 Timoteo","Tito","Filemón","Hebreos","Santiago","1 Pedro","2 Pedro","1 Juan","2 Juan","3 Juan","Judas","Apocalipsis"][i]]));
 function fullLabel(r){return names.get(r.book)+" "+r.chapter+(r.first?":"+r.first+(r.last?"–"+r.last:""):"")}
 function reference(href){
  const path=/^https?:\/\/ref\.ly\/([1-3]?[A-Za-z]+)(\d{1,3}[a-z]?(?:[.-]\d{1,3}[a-z]?){0,3})$/.exec(String(href??""));
  if(!path)return null;
  const alias=path[1],raw=path[2],book=books.get(alias);
  if(!book)return {state:"outside-canon"};
  let chapter="",first="",last="";
  const full=/^(\d{1,3})\.(\d{1,3}[a-z]?)(?:-(\d{1,3}[a-z]?))?$/.exec(raw);
  if(full){chapter=full[1];first=full[2];last=full[3]||""}
  else if(single.has(alias)&&/^\d{1,3}[a-z]?(?:-\d{1,3}[a-z]?)?$/.test(raw)){chapter="1";[first,last=""]=raw.split("-")}
  else if(/^\d{1,3}$/.test(raw)){chapter=raw}
  else return {state:"unsupported-range"};
  if(Number(chapter)<1||single.has(alias)&&chapter!=="1"||first&&parseInt(first)<1||last&&parseInt(last)<parseInt(first))return {state:"invalid"};
  return {state:"linked",book,chapter,first,last,href:"../#"+new URLSearchParams({libro:book,capitulo:chapter,inicio:first,fin:last}).toString()}
 }
 function collect(record){
  const out=[],seen=new Set();
  for(const b of record.blocks)for(const l of b.links){
   const r=reference(l.href);if(!r)continue;
   const key=l.href;if(seen.has(key))continue;seen.add(key);out.push({label:r.state==="linked"?fullLabel(r):l.text.trim()||"Referencia bíblica",...r})
  }
  return out
 }
 function audit(records){
  const counts={linked:0,"outside-canon":0,"unsupported-range":0,invalid:0};
  for(const r of records)for(const ref of collect(r))counts[ref.state]++;
  return counts
 }
 function searches(title){
  const q=String(title||"").trim().slice(0,150);if(!q)return [];
  const hash="#"+new URLSearchParams({buscar:q}).toString();
  return [{label:"Buscar este término en Strong",href:"../strong/"+hash},{label:"Buscar este término en mis documentos",href:"../libros/"+hash}]
 }
 root.SNBDA07Links={reference,collect,audit,searches,fullLabel};
})(typeof window==="undefined"?globalThis:window);
