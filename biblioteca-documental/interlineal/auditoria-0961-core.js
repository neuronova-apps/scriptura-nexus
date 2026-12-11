"use strict";
(function(root){root.SNBDA096Audit=(function engine(){
 const VERSION="09.6.1-audit-1", orig=n=>["he","arc","grc","el"].includes(n.lang)||/\p{Script=Greek}|\p{Script=Hebrew}/u.test(n.text||"")&&["original-script-candidate","linguistic-field-unresolved"].includes(n.role), field=n=>orig(n)||n.role==="linguistic-field-unresolved", inc=(o,k,n=1)=>{o[k]=(o[k]||0)+n}, hist=()=>Object.create(null);
 const create=()=>({paragraphs:0,markers:0,groups:0,completeCandidates:0,partialCandidates:0,unassigned:0,fields:0,unassignedFields:0,originalNodes:0,uncoveredOriginalNodes:0,uncoveredLinguisticNodes:0,markerWithNonMarkerText:0,sourceBeforeMarker:0,duplicateMarkerWithinParagraph:0,descendingMarkerPairs:0,groupsWithoutFields:0,groupsWithMultipleNumericFields:0,groupsWithUnassignedNumeric:0,groupsWithUnassignedMorph:0,groupsWithUnassignedDecimal:0,rawDomSub:0,rawDomSubNumeric:0,rawDomSubNumericOutsideParagraph:0,rawDomSubNumericNotDirectMarker:0,rawDomScriptLeavesOutsideParagraph:0,patterns:hist(),languages:hist(),fieldKinds:hist(),flags:hist(),examples:hist()});
 function flag(a,k,loc){inc(a.flags,k);const e=a.examples[k]||(a.examples[k]=[]);if(e.length<24)e.push(loc)}
 function row(a,r,file,coords,D,L){
  a.paragraphs++;const groups=D.groups(r),covered=new Set(),markers=r.nodes.filter(n=>n.role==="ordinal-marker"),loc={file,paragraph:r.ordinal,coordinates:coords||[]};
  a.markers+=markers.length;let previous=null;const seen=new Set();
  for(const n of markers){const v=n.sub?.length===1&&/^\d+$/.test(n.sub[0].trim())?Number(n.sub[0]):null;
   if(v!==null){if(seen.has(v)){a.duplicateMarkerWithinParagraph++;flag(a,"duplicate_marker_in_paragraph",loc)}seen.add(v);if(previous!==null&&v<previous)a.descendingMarkerPairs++;previous=v}
   if(n.sub?.length&&n.text.trim()!==n.sub.join("").trim()){a.markerWithNonMarkerText++;flag(a,"marker_contains_extra_text",loc)}
   const p=r.nodes.slice(0,n.ordinal).reverse().find(x=>x.text?.trim());if(p&&orig(p)){a.sourceBeforeMarker++;flag(a,"original_before_marker",loc)}
  }
  for(const g of groups){a.groups++;const c=L.classify(g);inc(a.languages,c.script);inc(a.patterns,c.script+":"+g.fields.map(f=>f.shape).join("|"));
   a[c.complete?"completeCandidates":c.candidate?"partialCandidates":"unassigned"]++;if(!g.fields.length){a.groupsWithoutFields++;flag(a,"empty_group",{...loc,markerNode:g.marker})}
   const gl={...loc,markerNode:g.marker};let ints=0,unInt=0,unMorph=0,unDec=0;
   for(const f of c.fields){covered.add(f.ordinal);a.fields++;inc(a.fieldKinds,f.kind);if(["other","script","homonym"].includes(f.kind))a.unassignedFields++;if(f.shape==="integer"){ints++;if(f.kind!=="strong")unInt++}if(f.shape==="uppercase-code"&&f.kind!=="morph")unMorph++;if(f.shape==="decimal-code"&&f.kind!=="louw")unDec++}
   if(ints>1){a.groupsWithMultipleNumericFields++;flag(a,"multiple_numeric_fields",gl)}if(unInt){a.groupsWithUnassignedNumeric++;flag(a,"numeric_unassigned",gl)}if(unMorph){a.groupsWithUnassignedMorph++;flag(a,"morphology_candidate_unassigned",gl)}if(unDec){a.groupsWithUnassignedDecimal++;flag(a,"decimal_unassigned",gl)}
  }
  for(const n of r.nodes){if(orig(n)){a.originalNodes++;if(!covered.has(n.ordinal)){a.uncoveredOriginalNodes++;flag(a,"original_node_not_grouped",{...loc,node:n.ordinal})}}else if(field(n)&&!covered.has(n.ordinal)){a.uncoveredLinguisticNodes++;flag(a,"linguistic_node_not_grouped",{...loc,node:n.ordinal})}}
 }
 function rawDom(a,html,doc,E,file){const t=doc.createElement("template");t.innerHTML=html;const root=t.content;for(const sub of root.querySelectorAll("sub")){a.rawDomSub++;if(!/^\d+$/.test(sub.textContent.trim()))continue;a.rawDomSubNumeric++;const p=sub.closest("p");if(!p){a.rawDomSubNumericOutsideParagraph++;flag(a,"numeric_sub_outside_paragraph",{file});continue}let top=sub;while(top.parentElement&&top.parentElement!==p)top=top.parentElement;const direct=top.localName==="span"&&top.getAttribute("lang")==="en-US"&&[...top.querySelectorAll("sub")].every(s=>/^\d+$/.test(s.textContent.trim()));if(!direct){a.rawDomSubNumericNotDirectMarker++;flag(a,"numeric_sub_not_direct_marker",{file})}}
  for(const e of root.querySelectorAll("[lang]")){if(!["he","arc","grc","el"].includes(e.getAttribute("lang"))||e.closest("p")||e.querySelector("[lang]"))continue;if(e.textContent.trim()){a.rawDomScriptLeavesOutsideParagraph++;flag(a,"language_element_outside_paragraph",{file})}}
 }
 return {VERSION,create,row,rawDom};
})()})(globalThis);
