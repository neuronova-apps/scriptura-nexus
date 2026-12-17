"use strict";
(function(root){
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),loose=s=>String(s||"").normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^\p{L}\p{N}]/gu,""),id=r=>[r.file,r.start,r.end].join(":");
function markerSet(ns){return ns.length>0&&[...ns].sort((a,b)=>a-b).every((n,i)=>Number.isSafeInteger(n)&&n===i+1)}
function streamCheck(target,tokens,lang,L,A){
 const a=target.map(t=>A.norm(t.surface,lang)),b=tokens.map(t=>A.norm(L.surface(t),lang));if(!a.length||!b.length||a.some(x=>!x)||b.some(x=>!x))return {state:"unusable"};
 if(a.join("")!==b.join(""))return {state:"different",sourceForms:a.length,witnessForms:b.length};
 const r=A.align(target,tokens,lang,L),matches=[...r.out].filter(([i,m])=>target[i].codes.length===1&&L.tokenDetails(tokens[m.j]).links.includes(target[i].codes[0])).length;
 return {state:r.mode==="complete-stream"&&r.out.size===target.length&&matches>=Math.min(2,target.length)?"complete-anchored":"stream-only",sourceForms:a.length,witnessForms:b.length,aligned:r.out.size,strongMatches:matches};
}
function choose(rec){const q=rec.candidates.filter(c=>c.labelCompatible&&c.anchorOK&&c.singleReference&&rec.completeMarkerSet&&c.globalConflicts===0&&(c.exact&&c.uniqueExact||c.accentOnly&&c.uniqueLoose&&c.twoAnchors||c.twoAnchors&&c.explicitVerse&&new Set(c.witnesses.filter(w=>w.state==="complete-anchored"&&w.sameLanguage&&w.coordinate===c.coordinate).map(w=>w.edition)).size>=2));return q.length===1?q[0]:null}
root.SNBDA_COR0521={same,loose,id,markerSet,streamCheck,choose};
})(globalThis);