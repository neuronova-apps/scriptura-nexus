"use strict";
(function(root){
const PRIMARY=["surface","surfaceTranslit","lemma","lemmaTranslit","morph","strong"],OPTIONAL=["louw","lexicalAdditional","lexicalTranslit","lexicalReference"];
const STATES=["documentary","activeComplement","documentedAbsence","missing","blankOrInvalid"];
const ensure=(ok,msg)=>{if(!ok)throw Error(msg)},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),inc=(o,k,n=1)=>o[k]=(o[k]||0)+n;
const id=r=>[r.file,r.start,r.end].join(":");
const fieldsFor=(fs,k)=>fs.filter(f=>f.kind===k||(k==="morph"&&f.kind==="morphAdditional"));
const validCode=s=>typeof s==="string"&&/^[HG][1-9]\d{0,3}$/.test(s)&&+s.slice(1)<=(s[0]==="H"?8674:5624);
const usable=(f,k,complement=false)=>k==="strong"?validCode(f.code):typeof (complement?f.value:f.text)==="string"&&Boolean((complement?f.value:f.text).trim());
const isIssue=s=>s==="missing"||s==="blankOrInvalid";
function assess(g,entries){
 const active=(g.correction?.complements||[]).filter(x=>!x.referenceOnly),reference=(g.correction?.complements||[]).filter(x=>x.referenceOnly),slots={},invalid=[],codes=[];
 for(const k of PRIMARY){
  const f=fieldsFor(g.fields,k),c=active.filter(x=>x.kind===k),a=k==="strong"&&Boolean(g.correction?.absence);
  ensure(!(a&&(f.length||c.length)),"Ausencia Strong contradictoria.");
  const dv=f.filter(x=>usable(x,k)),cv=c.filter(x=>usable(x,k,true));
  slots[k]=f.length?(dv.length?"documentary":"blankOrInvalid"):a?"documentedAbsence":c.length?(cv.length?"activeComplement":"blankOrInvalid"):"missing";
  if(k==="strong")for(const x of (f.length?dv:cv))codes.push(x.code);
  for(const x of f.filter(x=>!usable(x,k)))invalid.push({kind:k,node:x.node});
  for(const x of c.filter(x=>!usable(x,k,true)))invalid.push({kind:k,complement:true});
 }
 const distinct=[...new Set(codes)],unavailable=distinct.filter(code=>!Array.isArray(entries[code])||!entries[code].some(e=>typeof e.text==="string"&&e.text.trim()));
 const languageConflicts=distinct.filter(code=>g.language==="grc"?code[0]!=="G":["he","arc"].includes(g.language)?code[0]!=="H":false);
 const checks=(g.checks||[]).map(x=>({code:x.code,state:x.state})),reviewChecks=checks.filter(x=>!["exact","normalized"].includes(x.state));
 const definition=distinct.length?(unavailable.length===0?"allAvailable":unavailable.length===distinct.length?"noneAvailable":"partlyAvailable"):slots.strong==="documentedAbsence"?"noIndependentCode":"noUsableCode";
 const optional=Object.fromEntries(OPTIONAL.map(k=>[k,fieldsFor(g.fields,k).some(x=>usable(x,k))?"documentary":active.some(x=>x.kind===k&&usable(x,k,true))?"activeComplement":"notRecorded"]));
 return {slots,optional,activeComplementCount:active.length,referenceOnlyCount:reference.length,supersededCount:(g.correction?.supersededComplements||[]).length,definition,definitionCodes:distinct.length,missingDefinitionCodes:unavailable,languageConflicts,checks,reviewChecks,invalid,absence:Boolean(g.correction?.absence),complete:g.complete===true,unresolved:PRIMARY.filter(k=>isIssue(slots[k]))};
}
function newStats(){return {markers:0,documentaryFields:0,readerCompleteFlag:0,allPrimaryDocumentaryOrAbsence:0,allPrimaryAvailableOrAbsence:0,unresolvedMarkers:0,unresolvedSlots:0,withDocumentedAbsence:0,activeComplementRecords:0,referenceOnlyRecords:0,supersededComplementRecords:0,definitionCodes:0,missingDefinitionCodes:0,invalidAssignedValues:0,languageConflictMarkers:0,strongReviewMarkers:0,bySlot:Object.fromEntries(PRIMARY.map(k=>[k,Object.fromEntries(STATES.map(s=>[s,0]))])),optional:Object.fromEntries(OPTIONAL.map(k=>[k,{documentary:0,activeComplement:0,notRecorded:0}])),definition:{allAvailable:0,partlyAvailable:0,noneAvailable:0,noIndependentCode:0,noUsableCode:0},strongChecks:{}}}
function add(s,g,a){
 s.markers++;s.documentaryFields+=g.fields.length;s.readerCompleteFlag+=Number(a.complete);
 s.allPrimaryDocumentaryOrAbsence+=Number(PRIMARY.every(k=>["documentary","documentedAbsence"].includes(a.slots[k])));
 s.allPrimaryAvailableOrAbsence+=Number(!a.unresolved.length);s.unresolvedMarkers+=Number(a.unresolved.length>0);s.unresolvedSlots+=a.unresolved.length;
 s.withDocumentedAbsence+=Number(a.absence);s.activeComplementRecords+=a.activeComplementCount;s.referenceOnlyRecords+=a.referenceOnlyCount;s.supersededComplementRecords+=a.supersededCount;
 s.definitionCodes+=a.definitionCodes;s.missingDefinitionCodes+=a.missingDefinitionCodes.length;s.invalidAssignedValues+=a.invalid.length;s.languageConflictMarkers+=Number(a.languageConflicts.length>0);s.strongReviewMarkers+=Number(a.reviewChecks.length>0);
 for(const k of PRIMARY)inc(s.bySlot[k],a.slots[k]);for(const k of OPTIONAL)inc(s.optional[k],a.optional[k]);inc(s.definition,a.definition);for(const x of a.checks)inc(s.strongChecks,x.state);
}
function assertStats(s){ensure(PRIMARY.every(k=>Object.values(s.bySlot[k]).reduce((a,b)=>a+b,0)===s.markers)&&OPTIONAL.every(k=>Object.values(s.optional[k]).reduce((a,b)=>a+b,0)===s.markers)&&Object.values(s.definition).reduce((a,b)=>a+b,0)===s.markers&&s.unresolvedMarkers+s.allPrimaryAvailableOrAbsence===s.markers&&s.unresolvedSlots===PRIMARY.reduce((n,k)=>n+s.bySlot[k].missing+s.bySlot[k].blankOrInvalid,0),"Totales de campos no conciliados.");return true}
function unique(xs,key){const m=new Map(xs.map(x=>[key(x),x]));ensure(m.size===xs.length,"Identidad documental duplicada.");return m}
function partition(rows,file,paragraphCount){
 const map=new Map(),byId=unique(rows,id);
 for(const r of rows){ensure(r.file===file&&Number.isInteger(r.start)&&Number.isInteger(r.end)&&r.start>=0&&r.end>=r.start&&r.end<paragraphCount&&Number.isInteger(r.groups)&&r.groups>0&&Array.isArray(r.coords),"Bloque documental inválido.");for(let p=r.start;p<=r.end;p++){ensure(!map.has(p),"Bloques documentales superpuestos.");map.set(p,r)}}
 return {map,byId};
}
function priorFields(row,q,gitems,H){
 const expected=new Map(gitems.flatMap(g=>H.missing(g).map(kind=>[g.markerNode+"|"+kind,{g,kind}])));
 ensure(Boolean(row)===Boolean(expected.size),"Inventario previo sin correspondencia.");
 if(!row)return new Map();
 ensure(same(row.historicalCoordinates,q.coordinates),"Ancla histórica distinta.");
 const result=unique(row.fields,f=>f.markerNode+"|"+f.kind);
 ensure(expected.size===result.size,"Campos previos no conciliados.");
 for(const [k,{g,kind}] of expected){const f=result.get(k);ensure(f&&f.marker===g.marker&&f.language===g.language&&f.stillUnresolved===H.unresolved(g).includes(kind)&&["residual","reserved","preserved","eligible-documentary","eligible-complement","review"].includes(f.decision?.state),"Identidad de campo previo distinta.");}
 return result
}
function incident(g,a,previous){
 const prior=previous.map(f=>({kind:f.kind,stillUnresolved:f.stillUnresolved,state:f.decision.state,reason:f.decision.reason}));
 if(!a.unresolved.length&&!a.invalid.length&&!a.reviewChecks.length&&!a.languageConflicts.length&&!a.missingDefinitionCodes.length&&!prior.length)return null;
 return {marker:g.marker,markerNode:g.markerNode,language:g.language,slots:a.unresolved.map(k=>[k,a.slots[k]]),prior,strongReview:a.reviewChecks,languageConflicts:a.languageConflicts,missingDefinitionCodes:a.missingDefinitionCodes,invalid:a.invalid};
}
function diagnostics(numbers){
 const counts=new Map();let invalid=0,max=0;
 for(const n of numbers){if(!Number.isSafeInteger(n)||n<1){invalid++;continue}ensure(n<=10000,"Numeración fuera de límite.");counts.set(n,(counts.get(n)||0)+1);max=Math.max(max,n)}
 const missing=[];for(let n=1;n<=max;n++)if(!counts.has(n))missing.push(n);
 return {missing,duplicates:[...counts].filter(([,n])=>n>1).map(([n])=>n),invalid,ordered:numbers.every((n,i)=>!i||n>numbers[i-1])};
}
const api={PRIMARY,OPTIONAL,STATES,ensure,same,inc,id,assess,newStats,add,assertStats,unique,partition,priorFields,incident,diagnostics};
if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA_COR0531=api;
})(globalThis);
