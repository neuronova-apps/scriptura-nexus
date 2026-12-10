"use strict";
(function(root){
 const languages=new Set(["he","arc","grc","el","en-US","x-tl","es"]);
 const isOriginal=n=>["he","arc","grc","el"].includes(n.lang);
 const isField=n=>isOriginal(n)||["en-US","x-tl"].includes(n.lang);
 const shape=n=>isOriginal(n)?(n.lang==="he"||n.lang==="arc"?"hebrew-script":"greek-script"):n.sup.length?"superscript":/^\d+$/.test(n.text.trim())?"integer":/^\d+\.\d+$/.test(n.text.trim())?"decimal-code":/^[A-Z][A-Z0-9-]*$/.test(n.text.trim())?"uppercase-code":"other-field";
 function groups(row){
  const out=[];let active=null;
  for(const n of row.nodes){
   if(n.role==="ordinal-marker"){
    active={paragraph:row.ordinal,marker:n.ordinal,sourceOrdinals:[n.ordinal],fields:[],state:"unresolved"};out.push(active);continue;
   }
   if(!active)continue;
   if(n.tag==="#text"&&!n.text.trim())continue;
   if(n.role==="relation-marker"||!isField(n)){active=null;continue;}
   active.sourceOrdinals.push(n.ordinal);active.fields.push({ordinal:n.ordinal,lang:n.lang,shape:shape(n),text:n.text});
  }
  return out;
 }
 function summarize(rows){
  const counts={paragraphs:rows.length,labels:0,unlabeled:0,markers:0,relations:0,groups:0,groupsWithGreek:0,groupsWithHebrew:0,groupsWithoutFields:0},langs={},patterns=new Map(),examples=[];
  for(const row of rows){
   if(row.label)counts.labels++;if(row.kind==="unresolved-linguistic-paragraph")counts.unlabeled++;
   for(const n of row.nodes){if(n.role==="ordinal-marker")counts.markers++;if(n.role==="relation-marker")counts.relations++;const l=languages.has(n.lang)?n.lang:n.lang?"other":"none";langs[l]=(langs[l]||0)+1;}
   for(const g of groups(row)){
    counts.groups++;if(g.fields.some(n=>n.shape==="greek-script"))counts.groupsWithGreek++;if(g.fields.some(n=>n.shape==="hebrew-script"))counts.groupsWithHebrew++;if(!g.fields.length)counts.groupsWithoutFields++;
    const k=g.fields.map(n=>n.shape).join(" | ")||"empty";patterns.set(k,(patterns.get(k)||0)+1);
    if(examples.length<8&&g.fields.length)examples.push(g);
   }
  }
  return {report:{schema:"SN-BDA-09.1-diagnostic-v1",counts,languages:langs,patterns:[...patterns].sort((a,b)=>b[1]-a[1]).slice(0,30).map(([shape,count])=>({shape,count})),limitations:["No semantic assignment","No verse coverage claim","No raw biblical text or filename in report"]},examples};
 }
 const api={groups,summarize};if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA09Diagnostic=api;
})(globalThis);
