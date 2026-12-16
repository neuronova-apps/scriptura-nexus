"use strict";
(function(root){const api=(function factory(){
 const VERSION="COR-04.2-transliteraciones-1",kinds=["surfaceTranslit","lemmaTranslit"],txt=s=>String(s??"").trim().normalize("NFC"),valid=s=>s==="exact"||s==="normalized",inc=(o,k,n=1)=>o[k]=(o[k]||0)+n;
 const translit=s=>s.length>0&&s.length<=200&&/[\p{Script=Latin}ʾʿ]/u.test(s)&&! /[\p{Script=Hebrew}\p{Script=Greek}\p{N}]/u.test(s);
 function anchor(g,kind,key){
  const fs=g.fields.filter(f=>f.kind===(kind==="surfaceTranslit"?"surface":"lemma")),lem=g.fields.filter(f=>f.kind==="lemma"),codes=[...new Set(g.fields.filter(f=>f.kind==="strong").map(f=>f.code))],m=g.fields.filter(f=>f.kind==="morph").map(f=>txt(f.text));
  if(fs.length!==1||!["he","arc","grc"].includes(g.language)||codes.length>1)return null;
  const form=key(fs[0].text,g.language),lemma=lem.length===1?key(lem[0].text,g.language):"";
  if(!form||!lemma||!codes.length&&(!g.correction?.absence||m.length!==1))return null;
  return JSON.stringify([g.language,kind,form,lemma,codes[0]||"documented-no-code",codes.length?"":m[0]]);
 }
 function value(g,kind){const fs=g.fields.filter(f=>f.kind===kind).sort((a,b)=>a.node-b.node);if(!fs.length)return null;const v=txt(fs.map(f=>f.text).join(""));return translit(v)?{value:v,nodes:fs.map(f=>f.node)}:null}
 function observe(index,k,g,kind,source){const d=value(g,kind);if(!k||!d||source.coordinates.length!==1)return;let x=index.get(k);if(!x){x={value:d.value,conflict:false,witnesses:[]};index.set(k,x)}if(x.value!==d.value)x.conflict=true;if(x.witnesses.length<4&&!x.witnesses.some(w=>w.coordinates[0]===source.coordinates[0]))x.witnesses.push({...source,markerNode:g.markerNode,nodes:d.nodes})}
 function internal(index,k,coords){const x=index.get(k);if(!x)return {status:"none"};if(x.conflict)return {status:"conflict"};const w=x.witnesses.filter(y=>!y.coordinates.some(c=>coords.includes(c)));return w.length>=3?{status:"verified",value:x.value,sources:w.slice(0,3).map(y=>({edition:"LBLA-interlineal",...y}))}:{status:"insufficient"}}
 function target(g){return {markerNode:g.markerNode,language:g.language,surface:g.fields.filter(f=>f.kind==="surface").length===1?g.fields.find(f=>f.kind==="surface").text:"",lemma:g.fields.filter(f=>f.kind==="lemma").length===1?g.fields.find(f=>f.kind==="lemma").text:"",codes:[...new Set(g.fields.filter(f=>f.kind==="strong").map(f=>f.code))]}}
 function external(t,kind,ws,key,compare){
  if(t.codes.length!==1)return {status:"no-code-anchor"};
  const safe=ws.filter(w=>!w.variant&&w.details.analyses.length<=1&&w.details.links.length===1);
  if(safe.some(w=>w.details.links[0]!==t.codes[0]))return {status:"conflict"};
  const matching=safe.filter(w=>w.details.links[0]===t.codes[0]&&w.exact&&w.details.transliteration&&translit(txt(w.details.transliteration))&&(kind==="surfaceTranslit"||t.lemma&&valid(compare(t.codes[0],t.lemma))&&key(w.surface,t.language)===key(t.lemma,t.language)));
  if(!matching.length)return {status:"none"};
  const vals=new Set(matching.map(w=>txt(w.details.transliteration)));if(vals.size!==1)return {status:"conflict"};
  return {status:"verified",value:[...vals][0],sources:matching.map(w=>w.source)}
 }
 function decide(p,v,g,r,i,e){
  const base={markerNode:g.markerNode,marker:g.marker,language:g.language,kind:r.kind,previouslyCovered:!r.stillUnresolved,classification:r.status};
  if(i.status==="conflict")return {...base,status:"reserved",reason:"conflicto-de-transliteracion-interna"};
  if(e.status==="conflict")return {...base,status:"reserved",reason:"conflicto-de-testimonios-auxiliares"};
  const corroborated=i.status==="verified"?i:e.status==="verified"?e:null;
  if(!corroborated)return {...base,status:"reserved",reason:"sin-testimonio-verificado"};
  const nodes=new Map(p.nodes.map(n=>[n.ordinal,n])),reserve=new Set(v.reserves.map(n=>n.ordinal));
  if(r.status==="candidate"&&r.candidate.length&&r.candidate.every(n=>reserve.has(n)&&nodes.has(n)&&nodes.get(n).role==="linguistic-field-unresolved"&&["en-US","x-tl"].includes(nodes.get(n).lang))){
   const raw=r.candidate.map(n=>nodes.get(n).text).join(""),val=txt(raw);
   if(translit(val)&&val===corroborated.value)return {...base,status:"documentary",reason:"patron-y-transliteracion-corroborados",nodes:r.candidate,fields:r.candidate.map(n=>({node:n,kind:r.kind,lang:nodes.get(n).lang,text:nodes.get(n).text})),sources:[...corroborated.sources],structuralWitnesses:r.witnesses};
  }
  // A complementary transcription does not assert that a reserved source
  // node is correctly identified. Retain the original reservation.
  if(!r.stillUnresolved)return {...base,status:"preserved",reason:"complemento-anterior-conservado"};
  return {...base,status:"complement",reason:i.status==="verified"?"misma-forma-y-lema-en-tres-pasajes":"edicion-auxiliar-alineada",value:corroborated.value,sources:corroborated.sources,referenceOnly:false};
 }
 async function witnesses(reader,M,L,A,key,guard){
  const cache=new Map(),paths=new Map(reader.list().map(x=>[x.path.replace(/\.gz$/,""),x.sha256])),stats={};
  async function book(ed,b){const k=ed+"|"+b;if(cache.has(k))return cache.get(k);guard();const x=await M.load(reader,ed,b);cache.set(k,x);while(cache.size>4)cache.delete(cache.keys().next().value);return x}
  async function evaluate(v,coords){
   const out=new Map(),gs=[...v.items].sort((a,b)=>a.markerNode-b.markerNode),ts=gs.map(target),langs=new Set(ts.map(t=>t.language)),lang=langs.size===1?ts[0].language:[...langs].every(l=>["he","arc"].includes(l))?"he":null,ref=coords.length===1&&/^([1-3]?[A-Z]{2,3})\.([1-9]\d*)\.([1-9]\d*)$/.exec(coords[0]);
   if(!ref||!["he","arc","grc"].includes(lang))return out;
   const [,b,ch,vs]=ref;for(const ed of lang==="grc"?["TAGNT","GRK_NT_WH_PLUS"]:["TAHOT","HEB_OT_PLUS"]){
    const edition=M.edition(ed);if(!edition.books.includes(b))continue;const hash=paths.get(edition.dir+"/"+b+".json");if(!hash){inc(stats,ed+":missing-book");continue}
    const bk=await book(ed,b),rows=(bk.chapters.get(ch)||[]).filter(x=>x.verse===vs);if(rows.length!==1||rows[0].omitted){inc(stats,ed+":reference-reserved");continue}
    const row=rows[0],projection=L.project(row.text,row.tokens,{...edition,book:b,chapter:ch,verse:vs});if(!projection.aligned||projection.conflicts||!projection.tokens.length){inc(stats,ed+":projection-reserved");continue}
    const r=A.align(ts,projection.tokens,lang,L);inc(stats,ed+":"+r.mode);
    for(const [i,m] of r.out){const t=ts[i],token=projection.tokens[m.j],surface=L.surface(token),details=L.tokenDetails(token),vr=L.variantRows(token.variants),w={details,surface,exact:Boolean(key(t.surface,t.language)&&key(t.surface,t.language)===key(surface,t.language)),variant:vr.rows.length>0||vr.limited,source:{edition:ed,book:b,chapter:ch,verse:vs,verseId:row.id,tokenIndex:m.j,sha256:hash,alignment:m.method}};const z=out.get(t.markerNode)||[];z.push(w);out.set(t.markerNode,z)}
   }
   return out;
  }
  return {evaluate,stats,close:()=>cache.clear()}
 }
 return {VERSION,kinds,anchor,value,observe,internal,target,external,decide,witnesses,inc}
})();if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA_COR042=api})(globalThis);
