"use strict";
(function(root){
 const fold=s=>String(s??"").normalize("NFKD").replace(/\p{M}/gu,"").toLowerCase().replace(/[*\x60]/g,"").trim();
 const plain=s=>String(s??"").replace(/\x60([^ \x60][^\x60]*)\x60/g,"$1").replace(/\*\*([^*]+)\*\*/g,"$1").replace(/\b(?:[1-3]?[A-Z]{2,10})-[A-Z]{2,12}-\d{2,}\b/g,"").trim();
 const kinds={A:"Adjetivo",Adv:"Adverbio",Art:"Artículo",Cond:"Condicional",Conj:"Conjunción",Cor:"Correlativo",DemP:"Pronombre demostrativo",ImpP:"Pronombre impersonal",Intg:"Interrogativo",Intj:"Interjección",N:"Sustantivo",Neg:"Negación",Part:"Partícula",Prep:"Preposición",PerP:"Pronombre personal",PosP:"Pronombre posesivo",RefP:"Pronombre reflexivo",RelP:"Pronombre relativo",V:"Verbo"};
 function grammar(code){const m=/^G:([A-Za-z]+)(?:-([MFNC])([PS])?)?(?:-([A-Z]+))?$/.exec(code);if(!m||!kinds[m[1]])return null;const gender={M:"masculino",F:"femenino",N:"neutro",C:"común"}[m[2]];return [kinds[m[1]],gender,m[3]==="P"?"plural":m[3]==="S"?"singular":null].filter(Boolean).join(" · ")}
 function related(code,vs){const out=new Set();for(const v of vs){const m=/^(?:[^;]{1,100};\s*)?(?:de|del mismo que|de la base de|de una forma de)\s+((?:[HG]?\d{1,4})(?:\s*(?:,|y)\s*[HG]?\d{1,4})*)\s*(?:;|:|\.|$)/i.exec(v.text);if(!m)continue;for(const n of m[1].matchAll(/([HG])?(\d{1,4})/gi)){const k=(n[1]?.toUpperCase()||code[0])+Number(n[2]);if(k!==code&&+n[2]>0&&+n[2]<=(k[0]==="G"?5624:8674))out.add(k)}}return [...out]}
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
 let stepPromise=null;
 async function step(code){if(!code.startsWith("G"))return [];if(!stepPromise)stepPromise=fetch("datos/step-gramatica-griega.json",{credentials:"omit"}).then(r=>{if(!r.ok)throw Error("Fuente no disponible");return r.json()}).then(p=>{if(p.sourceCommit!=="02843f07cbb5009e00999a7c0efead6430dbb6e7"||!p.entries)throw Error("Fuente no reconocida");return p.entries}).catch(e=>{stepPromise=null;throw e});return (await stepPromise)[code]||[]}
 async function documents(vault,code,active){const D=root.SNBDADocs,info=await vault.inspect(),stored=new Map(info.entries.map(x=>[x.id,x.bytes]));let checked=0,failed=0;const matches=[];
  for(const r of D.cat.records.filter(r=>r.source&&stored.has(r.identity))){if(!active())return null;try{const b=await vault.get(r.identity,stored.get(r.identity));if(!b)throw Error("No disponible");const v=await D.validate(b,r.identity);if(!active())return null;checked++;matches.push(...rows(v.text,r,code))}catch{failed++}}
  return active()?{matches,checked,failed,available:stored.size}:null
 }
 root.SNStrongStudy={grammar,related,rows,localRefs,step,documents};
})(typeof window==="undefined"?globalThis:window);
