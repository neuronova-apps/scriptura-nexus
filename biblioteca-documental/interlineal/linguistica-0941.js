"use strict";
(function(root){
 const VERSION="09.4-ling-1",greek=/\p{Script=Greek}/u,hebrew=/\p{Script=Hebrew}/u;
 const isHeb=f=>f.shape==="hebrew-script"&&hebrew.test(f.text)&&!greek.test(f.text);
 const isGreek=f=>f.shape==="greek-script"&&greek.test(f.text)&&!hebrew.test(f.text);
 const latin=f=>["en-US","x-tl"].includes(f.lang);
 const txt=f=>f.text.trim();
 const hMorph=/^(?:[ACIPG]|P[O]?|N[CP][A-Z-]{2,6}|V[a-z][A-Z0-9-]{1,8}|A[A-Z-]{2,6}|R[A-Z-]{1,6})$/;
 const gMorph=/^[A-Z][A-Z0-9-]{0,12}$/;
 const decimal=/^\d{1,2}\.\d{1,3}$/;
 const labels={surface:"Forma original (candidata)",lemma:"Lema (candidato)",root:"Campo léxico adicional",translit:"Transliteración (candidata)",morph:"Morfología (candidata)",strong:"Strong (candidato)",louw:"Louw-Nida (candidato)",other:"Campo sin asignar",script:"Escritura original sin función asignada",homonym:"Índice numérico sin asignación"};
 function strong(f,max,prefix){return latin(f)&&/^\d{1,4}$/.test(txt(f))&&Number(txt(f))>=1&&Number(txt(f))<=max?prefix+Number(txt(f)):null}
 function classify(g){
  const fs=g.fields.map(f=>({...f,kind:"other"})),hs=fs.flatMap((f,i)=>isHeb(f)?[i]:[]),gs=fs.flatMap((f,i)=>isGreek(f)?[i]:[]),script=hs.length&&gs.length?"mixed":hs.length?"hebrew-script":gs.length?"greek-script":"unknown";
  for(const i of [...hs,...gs])fs[i].kind="script";
  const mark=(i,kind,code)=>{fs[i].kind=kind;if(code)fs[i].code=code};
  if(script==="hebrew-script"){
   // Real AT samples: first two script fields, followed by one or more lexical fields; never treat an isolated number as Strong.
   if(hs.length>=2&&hs[0]===0&&hs.length<=4){
    mark(hs[0],"surface");mark(hs[1],"lemma");for(const i of hs.slice(2))mark(i,"root");
    const last=fs.length-1,code=strong(fs[last],8674,"H"),mi=code?last-1:last;
    if(mi>hs.at(-1)&&latin(fs[mi])&&hMorph.test(txt(fs[mi]))){mark(mi,"morph");if(code)mark(last,"strong",code)}
    for(let j=0;j<hs.length;j++){
     const i=hs[j],end=hs[j+1]??fs.length;
     for(let k=i+1;k<end;k++){const f=fs[k];if(f.kind!=="other"||!latin(f))continue;if(/^\d+$/.test(txt(f)))mark(k,"homonym");else if((j<2)&&f.shape==="other-field"&&/[\p{Script=Latin}ʾʿ]/u.test(f.text))mark(k,"translit")}
    }
   }
  }else if(script==="greek-script"){
   // The dominant real NT diagnostic shape; semantic designations remain candidates until original fields are reviewed.
   const shapes=fs.map(f=>f.shape).join("|"),simple="other-field|greek-script|other-field|greek-script|other-field|uppercase-code|integer|decimal-code";
   if(shapes===simple&&gs.join(",")==="1,3"&&latin(fs[0])&&latin(fs[2])&&latin(fs[4])&&latin(fs[5])&&gMorph.test(txt(fs[5]))&&latin(fs[7])&&decimal.test(txt(fs[7]))){
    const code=strong(fs[6],5624,"G");
    if(code){mark(1,"surface");mark(2,"translit");mark(3,"lemma");mark(4,"translit");mark(5,"morph");mark(6,"strong",code);mark(7,"louw")}
   }
  }
  const kinds=new Set(fs.map(f=>f.kind));
  return {script,fields:fs,complete:["surface","lemma","morph","strong"].every(k=>kinds.has(k)),candidate:kinds.has("surface"),ambiguous:fs.some(f=>["other","script","homonym"].includes(f.kind))};
 }
 function count(){return {groups:0,completeCandidate:0,partialCandidate:0,unassigned:0,withReservedFields:0,scripts:{},fields:{},patterns:{}}}
 function tally(acc,g){const a=classify(g);acc.groups++;acc.scripts[a.script]=(acc.scripts[a.script]||0)+1;acc[a.complete?"completeCandidate":a.candidate?"partialCandidate":"unassigned"]++;if(a.ambiguous)acc.withReservedFields++;
  for(const f of a.fields)acc.fields[f.kind]=(acc.fields[f.kind]||0)+1;
  const shape=g.fields.map(f=>f.shape).join("|")||"empty";acc.patterns[shape]=(acc.patterns[shape]||0)+1;return a}
 function report(acc,files,catalog){return {schema:"SN-BDA-09-LINGUISTIC-AUDIT-1",version:VERSION,catalogVersion:catalog.version,files,catalogCounts:catalog.counts,counts:{...acc,patterns:Object.entries(acc.patterns).sort((a,b)=>b[1]-a[1]).map(([shape,count])=>({shape,count}))},limitations:["Candidatos estructurales, no validación semántica individual","No inferir idioma arameo por escritura hebrea","No forzar asociación española uno a uno","No incluye texto original ni códigos individuales"]}}
 const api={VERSION,labels,classify,count,tally,report};if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA09Ling=api;
})(globalThis);
