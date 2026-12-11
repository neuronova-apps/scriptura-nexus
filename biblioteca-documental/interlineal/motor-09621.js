"use strict";
(function(root){const factory=(function extension(B,D,L){
 const VERSION="09.6.2.1-candidate-2",orig=n=>["he","arc","grc","el"].includes(n?.lang),heb=n=>["he","arc"].includes(n?.lang)&&/\p{Script=Hebrew}/u.test(n.text),gr=n=>["grc","el"].includes(n?.lang)&&/\p{Script=Greek}/u.test(n.text),txt=n=>n?.text?.trim()||"",clean=n=>["en-US","x-tl"].includes(n?.lang)&&!n.sub?.length&&!n.sup?.length;
 const integer=n=>clean(n)&&/^\d{1,4}$/.test(txt(n)),valid=(n,max)=>integer(n)&&+txt(n)>0&&+txt(n)<=max;
 const hm=n=>clean(n)&&/^(?:[ACIPG]|P[O]?|N[CP][A-Za-z0-9-]{1,6}|V[a-z][A-Za-z0-9-]{1,8}|A[A-Z-]{1,6}|R[A-Z-]{1,6})$/.test(txt(n)),gm=n=>clean(n)&&/^[A-Z][A-Z0-9-]{0,12}$/.test(txt(n));
 const translit=n=>clean(n)&&/\p{Script=Latin}|[ʾʿ]/u.test(txt(n))&&!hm(n)&&!gm(n),ln=n=>clean(n)&&/^\d{1,2}\.\d{1,3}$/.test(txt(n));
 const complete=g=>["surface","lemma","morph","strong"].every(k=>g.fields.some(f=>f.kind===k)),relevant=n=>orig(n)||n.role==="linguistic-field-unresolved";
 function reconstruct(row){
  const r=B.reconstruct(row),map=new Map(row.nodes.map(n=>[n.ordinal,n])),claims=new Set(r.clusters.flatMap(c=>c.groups.flatMap(g=>g.fields.map(f=>f.node))));
  const issue=(type,g,nodes=[])=>r.issues.push({type,markers:[g.markerNode],nodes});
  const add=(g,n,kind,rule,code)=>{if(!n||claims.has(n.ordinal))return false;g.fields.push({node:n.ordinal,kind,text:n.text,lang:n.lang,state:"candidate",evidence:rule,...(code?{code}:{})});claims.add(n.ordinal);return true};
  const oldGroups=new Map(D.groups(row).map(g=>[g.marker,L.classify(g)]));
  for(const c of r.clusters){
   if(c.state==="candidate")continue;
   const tail=c.reservedNodes.map(i=>map.get(i)).filter(Boolean),g=c.groups[0];
   if(c.language==="he"||c.language==="arc"){
    const inds=tail.flatMap((n,i)=>heb(n)?[i]:[]),same=inds.every(i=>tail[i].lang===c.language);
    if(inds[0]===0&&same){
     const rule="H-OPTIONAL-SINGLE";add(g,tail[0],"surface",rule);
     if(inds.length>=2&&inds.length<=4){
      add(g,tail[inds[1]],"lemma",rule);const lastScript=inds.at(-1);
      if(inds.length===3)add(g,tail[inds[2]],"lexicalAdditional",rule);
      if(inds.length===4){const between=tail.slice(inds[2]+1,inds[3]);if(between.length===1&&integer(between[0])){add(g,tail[inds[2]],"lexicalReference",rule);add(g,between[0],"numericIndex",rule);add(g,tail[inds[3]],"lexicalAdditional",rule)}else issue("four_script_fields_ambiguous",g,inds.slice(2).map(i=>tail[i].ordinal))}
      const last=tail.length-1,hasStrong=valid(tail[last],8674)&&last-1>lastScript&&hm(tail[last-1]),mi=hasStrong?last-1:last;
      if(mi>lastScript&&hm(tail[mi])){
       if(!tail.slice(lastScript+1,mi).some(hm)){add(g,tail[mi],"morph",rule);if(hasStrong)add(g,tail[last],"strong",rule,"H"+Number(txt(tail[last])))}
       else issue("multiple_morphology_fields",g);
      }
      for(let j=0;j<inds.length;j++){
       const start=inds[j],end=inds[j+1]??tail.length,owner=g.fields.find(f=>f.node===tail[start].ordinal);if(!owner)continue;
       const tkind={surface:"surfaceTranslit",lemma:"lemmaTranslit",lexicalAdditional:"lexicalTranslit"}[owner.kind];if(!tkind)continue;
       let numeric=false;
       for(let k=start+1;k<end;k++){const n=tail[k];if(claims.has(n.ordinal))continue;if(n.sup?.length){add(g,n,"translitSuperscript",rule);continue}if(integer(n)){if(j<inds.length-1&&!numeric){add(g,n,"numericIndex",rule);numeric=true}continue}if(translit(n)&&!numeric)add(g,n,tkind,rule)}
      }
      c.rule=rule;
     }else if(inds.length>4){issue("compound_hebrew_or_aramaic_reserved",g,inds.map(i=>tail[i].ordinal));c.rule="H-COMPOUND-RESERVED"}else c.rule="H-SURFACE-ONLY";
    }
   }else if(c.language==="grc"&&c.groups.length===1&&tail.length>=7&&tail.length<=10&&translit(tail[0])&&gr(tail[1])&&translit(tail[2])&&gr(tail[3])&&translit(tail[4])){
    const suffix=tail.slice(5),hasLN=ln(suffix.at(-1)),si=suffix.length-(hasLN?2:1),morphs=suffix.slice(0,si);
    if(si>=1&&si<=3&&valid(suffix[si],5624)&&morphs.every(gm)){const rule="G-SINGLE-OPTIONAL-MORPH";["surfaceTranslit","lemma","lemmaTranslit","lexicalAdditional","lexicalTranslit"].forEach((k,i)=>add(g,tail[i],k,rule));morphs.forEach((n,i)=>add(g,n,i===0?"morph":"morphAdditional",rule));add(g,suffix[si],"strong",rule,"G"+Number(txt(suffix[si])));if(hasLN)add(g,suffix.at(-1),"louw",rule);c.rule=rule}
   }
   c.reservedNodes=c.reservedNodes.filter(i=>!claims.has(i));
   for(const group of c.groups)group.state=complete(group)?"candidate":group.fields.length?"partial":"reserved";
   c.state=c.groups.every(x=>x.state==="candidate")?"candidate":c.groups.some(x=>x.fields.length)?"partial":"reserved";
  }
  for(const c of r.clusters)for(const g of c.groups){g.complete=complete(g);const prev=oldGroups.get(g.markerNode);g.legacyComplete=!!prev?.complete;g.legacyCandidates=(prev?.fields||[]).filter(f=>["surface","lemma","root","translit","morph","strong","louw"].includes(f.kind)).map(f=>({node:f.ordinal,kind:f.kind,code:f.code||null,status:"legacy_not_authoritative"}));g.legacyUnrecovered=g.legacyCandidates.filter(f=>!g.fields.some(n=>n.node===f.node));if(["he","arc"].includes(g.language)&&g.legacyComplete&&!g.complete)issue("legacy_hebrew_complete_not_recovered",g,g.legacyUnrecovered.map(f=>f.node))}
  const assignments=new Map();let duplicates=0;for(const c of r.clusters)for(const g of c.groups)for(const f of g.fields){if(assignments.has(f.node))duplicates++;assignments.set(f.node,{marker:g.markerNode,kind:f.kind})}
  r.coverage=row.nodes.map(n=>({node:n.ordinal,role:n.role,disposition:assignments.has(n.ordinal)?"assigned_candidate":relevant(n)?"reserved_linguistic":n.role==="ordinal-marker"?"marker":"context",...(assignments.get(n.ordinal)||{})}));r.version=VERSION;r.conserved=r.conserved&&duplicates===0&&r.coverage.length===row.nodes.length&&r.clusters.flatMap(c=>c.groups).length===r.markerCount;return r;
 }
 function statistics(r){const s=B.statistics(r),gs=r.clusters.flatMap(c=>c.groups);s.completeCandidates=gs.filter(g=>g.complete).length;s.partialCandidates=gs.filter(g=>!g.complete&&g.fields.length).length;s.noFieldGroups=gs.filter(g=>!g.fields.length).length;s.legacyComplete=gs.filter(g=>g.legacyComplete).length;s.legacyCompleteNotRecovered=gs.filter(g=>g.legacyComplete&&!g.complete).length;s.legacyHebrewCompleteNotRecovered=gs.filter(g=>["he","arc"].includes(g.language)&&g.legacyComplete&&!g.complete).length;s.legacyUnrecoveredNodes=gs.reduce((n,g)=>n+g.legacyUnrecovered.length,0);s.byLanguage=Object.create(null);for(const g of gs){const a=s.byLanguage[g.language]||(s.byLanguage[g.language]={groups:0,complete:0,partial:0,noFields:0,priorComplete:0,legacyNotRecovered:0});a.groups++;a[g.complete?"complete":g.fields.length?"partial":"noFields"]++;if(g.legacyComplete){a.priorComplete++;if(!g.complete)a.legacyNotRecovered++}}return s}
 return {VERSION,reconstruct,statistics,shape:B.shape};
});const api=typeof module==="object"&&module.exports?factory(require("./motor-0962.js"),require("./diagnostico.js"),require("./linguistica-0941.js")):factory(root.SNBDA0962,root.SNBDA09Diagnostic,root.SNBDA09Ling);if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA09621=api})(globalThis);
