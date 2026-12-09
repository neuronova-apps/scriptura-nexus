"use strict";
(function(root){
 const fold=s=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/\./g,"").replace(/\s+/g," ").trim();
 const aliases={GEN:"Gn|Gén|Gen|Génesis",EXO:"Ex|Éx|Exo|Éxodo",LEV:"Lv|Lev|Levítico",NUM:"Nm|Num|Números",DEU:"Dt|Deut|Deuteronomio",JOS:"Jos|Josué",JDG:"Jue|Jueces",RUT:"Rt|Rut", "1SA":"1 S|1 Sam|1 Samuel","2SA":"2 S|2 Sam|2 Samuel","1KI":"1 R|1 Re|1 Reyes","2KI":"2 R|2 Re|2 Reyes","1CH":"1 Cr|1 Crónicas","2CH":"2 Cr|2 Crónicas",EZR:"Esd|Esdras",NEH:"Neh|Nehemías",EST:"Est|Ester",JOB:"Job",PSA:"Sal|Salmos",PRO:"Pr|Prov|Proverbios",ECC:"Ec|Ecl|Eclesiastés",SNG:"Cnt|Cantares",ISA:"Is|Isa|Isaías",JER:"Jer|Jeremías",LAM:"Lm|Lam|Lamentaciones",EZK:"Ez|Ezequiel",DAN:"Dn|Dan|Daniel",HOS:"Os|Oseas",JOL:"Jl|Joel",AMO:"Am|Amós",OBA:"Abd|Abdías",JON:"Jon|Jonás",MIC:"Mi|Miq|Miqueas",NAM:"Nah|Nahúm",HAB:"Hab|Habacuc",ZEP:"Sof|Sofonías",HAG:"Hag|Hageo",ZEC:"Zac|Zacarías",MAL:"Mal|Malaquías",MAT:"Mt|Mat|Mateo",MRK:"Mc|Mr|Marcos",LUK:"Lc|Luc|Lucas",JHN:"Jn|Juan",ACT:"Hch|Hechos",ROM:"Ro|Rom|Romanos","1CO":"1 Co|1 Corintios","2CO":"2 Co|2 Corintios",GAL:"Gá|Ga|Gal|Gálatas",EPH:"Ef|Efesios",PHP:"Flp|Fil|Filipenses",COL:"Col|Colosenses","1TH":"1 Ts|1 Tes|1 Tesalonicenses","2TH":"2 Ts|2 Tes|2 Tesalonicenses","1TI":"1 Ti|1 Tim|1 Timoteo","2TI":"2 Ti|2 Tim|2 Timoteo",TIT:"Tit|Tito",PHM:"Flm|Filemón",HEB:"Heb|Hebreos",JAS:"Stg|Santiago","1PE":"1 P|1 Pe|1 Pedro","2PE":"2 P|2 Pe|2 Pedro","1JN":"1 Jn|1 Juan","2JN":"2 Jn|2 Juan","3JN":"3 Jn|3 Juan",JUD:"Jud|Judas",REV:"Ap|Apoc|Apocalipsis"};
 const map=new Map();for(const [code,a] of Object.entries(aliases))for(const s of [code,...a.split("|")])map.set(fold(s),code);
 const escaped=s=>s.replace(/[.*+?^$(){}|[\]\\]/g,"\\$&");
 const rx=new RegExp("(?<![\\p{L}\\p{N}])("+[...map.keys()].sort((a,b)=>b.length-a.length).map(escaped).join("|")+")\\s+(\\d{1,3}):(\\d{1,3}[a-z]?)(?:\\s*[-–]\\s*(\\d{1,3}[a-z]?)(?!\\s*:))?(?![\\p{L}\\p{N}:]|\\s*[-–]\\s*\\d)","giu");
 function refs(value){
  const normalized=fold(value),out=[],seen=new Set();
  for(const m of normalized.matchAll(rx)){const book=map.get(m[1]),chapter=m[2],first=m[3],last=m[4]||"";if(!book||!Number(chapter)||!parseInt(first)||last&&parseInt(last)<parseInt(first))continue;const key=[book,chapter,first,last].join("|");if(seen.has(key))continue;seen.add(key);out.push({book,chapter,first,last,label:m[0]})}return out
 }
 function href(ref){return "../#"+new URLSearchParams({libro:ref.book,capitulo:ref.chapter,inicio:ref.first,fin:ref.last}).toString()}
 root.SNBDAReferences={refs,href};
})(window);
