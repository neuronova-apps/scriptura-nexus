"use strict";
(function(root){const api=(function factory(){
 const VERSION="COR-01.4-R03-candidate-3",req=["surfaceTranslit","lemma","lemmaTranslit","morph","strong"];
 const exact=s=>String(s??"").trim().normalize("NFC");
 const simple=cs=>cs.length===1&&/^([1-3]?[A-Z]{2,3})\.[1-9]\d*\.[1-9]\d*$/.test(cs[0]);
 const match=s=>s==="exact"||s==="normalized";
 const key=(...x)=>JSON.stringify(x);
 const field=(fs,k)=>{const z=fs.filter(x=>x.kind===k&&exact(x.text));return z.length===1?z[0]:null};
 function items(p,v,proposal={fields:[],absences:[]}){
  const added=new Map(),nodes=new Map(p.nodes.map(n=>[n.ordinal,n])),abs=new Set(proposal.absences.map(x=>x.markerNode));
  for(const f of proposal.fields){const z=added.get(f.markerNode)||[];z.push({...f,text:nodes.get(f.node)?.text});added.set(f.markerNode,z)}
  return [...v.items].sort((x,y)=>x.markerNode-y.markerNode).map(g=>{
   const fs=[...g.fields,...(added.get(g.markerNode)||[])],have=new Set(fs.map(f=>f.kind)),one=k=>field(fs,k);
   const codes=fs.filter(f=>f.kind==="strong"&&f.code),code=codes.length===1?codes[0].code:null;
   return {markerNode:g.markerNode,lang:g.language,surface:exact(one("surface")?.text),lemma:exact(one("lemma")?.text),code,morph:exact(one("morph")?.text),fs,absence:abs.has(g.markerNode),missing:req.filter(k=>!have.has(k)&&!(k==="morph"&&have.has("morphAdditional"))&&!(k==="strong"&&abs.has(g.markerNode))),complete:g.complete,checks:g.checks,sourceCode:codes[0],additionalMorph:have.has("morphAdditional")};
  })
 }
 // Whole canonical forms only. A context window requires both adjacent
 // original forms and their explicit Strong anchors, not nearest-word guesses.
 function context(ts,i){
  const t=ts[i],l=ts[i-1],r=ts[i+1];
  return l&&r&&[l,t,r].every(x=>x.lang===t.lang&&x.surface)&&l.code&&r.code?key("context",t.lang,l.surface,l.code,t.surface,r.surface,r.code):null;
 }
 function keys(ts,i){
  const t=ts[i],out={};
  if(t.surface&&t.lemma&&t.code)out.form=key("form",t.lang,t.surface,t.lemma,t.code);
  if(t.lemma&&t.code)out.lemma=key("lemma",t.lang,t.lemma,t.code);
  if(t.surface&&t.lemma&&t.morph&&!t.additionalMorph)out.grammar=key("grammar",t.lang,t.surface,t.lemma,t.morph);
  out.context=context(ts,i);
  return out;
 }
 function create(compare){
  const wanted=new Set(),buckets=new Map(),stats={targetKeys:0,targetMarkers:0,donorMarkers:0,donorFieldObservations:0,donorFiles:0,conflicts:0,internalFields:0,internalReferences:0};
  let sealed=false;
  function register(p,v,cs,proposal){
   if(sealed)throw Error("Índice de objetivos cerrado.");
   const ts=items(p,v,proposal);
   for(let i=0;i<ts.length;i++){const t=ts[i];if(!t.missing.length)continue;stats.targetMarkers++;
    const k=keys(ts,i);
    for(const x of Object.values(k))if(x)wanted.add(x);
   }
  }
  function observe(k,kind,value,source){
   if(!k||!wanted.has(k)||!value)return;
   let b=buckets.get(k);if(!b){b=new Map();buckets.set(k,b)}
   let a=b.get(kind);if(!a){a={value,refs:[],coords:new Set(),conflict:false};b.set(kind,a)}
   stats.donorFieldObservations++;
   if(a.value!==value){a.conflict=true;return}
   // Only two different canonical coordinates count. Duplicate HTML
   // representations of the same verse do not supply additional evidence.
   if(a.refs.length<3&&!a.coords.has(source.coordinate)){a.coords.add(source.coordinate);a.refs.push(source)}
  }
  function ingest(p,v,cs,file,sha){
   if(sealed)throw Error("Índice de donantes cerrado.");
   if(!simple(cs))return;
   const ts=items(p,v);
   for(let i=0;i<ts.length;i++){const t=ts[i];if(!t.complete||!t.surface||!t.lemma||!t.code||t.checks.length!==1||!match(t.checks[0].state)||!match(compare(t.code,t.lemma)))continue;
    const k=keys(ts,i);if(!Object.values(k).some(x=>x&&wanted.has(x)))continue;
    stats.donorMarkers++;
    const ref=f=>({edition:"LBLA-interlineal",file,paragraph:p.ordinal,coordinate:cs[0],markerNode:t.markerNode,node:f.node,sha256:sha});
    const st=field(t.fs,"surfaceTranslit"),lt=field(t.fs,"lemmaTranslit"),m=field(t.fs,"morph"),l=field(t.fs,"lemma");
    if(st)observe(k.form,"surfaceTranslit",exact(st.text),ref(st));
    if(lt)observe(k.lemma,"lemmaTranslit",exact(lt.text),ref(lt));
    if(!t.additionalMorph&&m&&l&&t.sourceCode){
     // Context bundle prevents combining a code from one analysis with
     // a lemma or morphology from another.
     const bundle=key(t.code,t.lemma,t.morph);
     observe(k.context,"analysis",bundle,{...ref(t.sourceCode),lemmaNode:l.node,morphNode:m.node});
     observe(k.grammar,"code-reference",t.code,ref(t.sourceCode));
    }
   }
  }
  function finish(){sealed=true;stats.targetKeys=wanted.size;for(const b of buckets.values())for(const a of b.values())if(a.conflict)stats.conflicts++;return {...stats}}
  function evidence(k,kind,coordinate){
   const a=buckets.get(k)?.get(kind);if(!a||a.conflict)return null;
   const refs=a.refs.filter(r=>r.coordinate!==coordinate);
   return refs.length>=2?{value:a.value,refs}:null;
  }
  function supplement(p,v,cs,proposal,prior){
   if(!sealed)throw Error("Índice interno no consolidado.");
   const ts=items(p,v,proposal),out={...prior,proposals:[...prior.proposals],r02Fields:prior.proposals.length,r02Remaining:prior.remaining,r02DistinctFields:new Set(prior.proposals.filter(f=>!f.referenceOnly).map(f=>f.markerNode+":"+f.kind)).size,internalFields:0,internalReferences:0,reservations:[],remaining:0,statuses:{},reviewAnchors:prior.reviewAnchors.map(x=>({...x})),alignmentModes:prior.alignmentModes};
   const byMarker=new Map();for(const f of out.proposals){const z=byMarker.get(f.markerNode)||[];z.push(f);byMarker.set(f.markerNode,z)}
   const coordinate=simple(cs)?cs[0]:null;
   const inc=k=>out.statuses[k]=(out.statuses[k]||0)+1;
   const reviewCodes=new Set(proposal.reviews.map(r=>r.markerNode));
   for(let i=0;i<ts.length;i++){const t=ts[i];if(!t.missing.length)continue;
    const existing=byMarker.get(t.markerNode)||[],covered=new Set(existing.filter(f=>!f.referenceOnly).map(f=>f.kind)),occupied=new Set(existing.map(f=>f.kind)),k=keys(ts,i);
    const missing=new Set(t.missing.filter(f=>!covered.has(f)));
    function add(kind,e,method,extra={}){
     if(!e||!missing.has(kind)||occupied.has(kind)||kind==="strong"&&t.absence)return;
     const row={markerNode:t.markerNode,kind,method,sources:e.refs,...extra};
     out.proposals.push(row);occupied.add(kind);
     if(extra.referenceOnly){out.internalReferences++;stats.internalReferences++}
     else{missing.delete(kind);out.internalFields++;stats.internalFields++}
    }
    if(coordinate&&!reviewCodes.has(t.markerNode)){
     // Exact inflected form and known code+lemma: same reading transcription.
     if(t.code&&t.lemma&&match(compare(t.code,t.lemma))){
      add("surfaceTranslit",evidence(k.form,"surfaceTranslit",coordinate),"internal-identical-form-lemma-code");
      add("lemmaTranslit",evidence(k.lemma,"lemmaTranslit",coordinate),"internal-identical-lemma-code");
     }
     const e=evidence(k.context,"analysis",coordinate);
     if(e){const [code,lemma,morph]=JSON.parse(e.value);
      const priorCodes=existing.filter(x=>x.kind==="strong"&&x.code).map(x=>x.code);
      if((!t.code||t.code===code)&&(!t.lemma||t.lemma===lemma)&&(!t.morph||t.morph===morph)&&!t.additionalMorph&&priorCodes.every(c=>c===code)&&match(compare(code,lemma))){
       // Repeated context provides a comparison annotation, not proof of
       // occurrence-specific syntax. Preserve as reference-only.
       add("strong",e,"internal-repeated-anchored-context",{code,referenceOnly:true});
       add("lemma",e,"internal-repeated-anchored-context",{referenceOnly:true});
       add("morph",e,"internal-repeated-anchored-context",{system:"LBLA-source",referenceOnly:true});
      }
     }
     if(t.lemma&&t.morph&&!t.additionalMorph&&!t.absence&&!t.code){
      const e=evidence(k.grammar,"code-reference",coordinate);
      if(e&&match(compare(e.value,t.lemma)))add("strong",e,"internal-identical-form-lemma-morph-reference",{code:e.value,referenceOnly:true});
     }
    }
    const state=!missing.size?"all-missing-fields-proposed":missing.size<t.missing.length?"partial-complement":!coordinate?"reference-reserved":reviewCodes.has(t.markerNode)?"lexical-review-reserved":"insufficient-verified-evidence";
    inc(state);
    if(missing.size){out.remaining++;out.reservations.push({markerNode:t.markerNode,language:t.lang,missing:[...missing],reason:state,referenceOnly:out.proposals.filter(x=>x.markerNode===t.markerNode&&x.referenceOnly).map(x=>x.kind)})}
   }
   return out;
  }
  return {register,ingest,finish,supplement,stats,close:()=>{wanted.clear();buckets.clear()}};
 }
 return {VERSION,create,items,keys};
})();if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA_COR014R03=api})(globalThis);
