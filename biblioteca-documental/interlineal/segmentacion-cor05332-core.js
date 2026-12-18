"use strict";
(function(root){
const PARENT="8282cf58a0935daa893e011940a25712bd7f125a8577b78496b9c883bd9a115f",PLAN_SHA="5aa7a8f939036e4c727b73d65904448c9bebe6703c68fee7221a8406e4a1fd2c",SCHEMA="SN-BDA-09-COR-05.3.3.2-EVIDENCE-1",
 ensure=(x,m)=>{if(!x)throw Error(m)},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),txt=s=>String(s??"").trim().normalize("NFC"),valid=m=>typeof m==="string"&&m.length<=80&&/^[A-Za-z][A-Za-z0-9+\/\-.:()]*$/u.test(m),
 langOK=l=>["he","arc","grc"].includes(l),lexOK=x=>["exact","normalized"].includes(x),
 inv=m=>/^(?:D|P|C|I|PART|PREP|CONJ|ADV|INJ|PRT)$/u.test(m),
 // Exact lexical anchors retain vowels and accents that distinguish forms.
 strict=(s,l)=>{let x=txt(s).normalize("NFD");if(l!=="grc")x=x.replace(/[\u0591-\u05AF\u05BD]/gu,"");else x=x.toLowerCase().replace(/ς/gu,"σ");x=x.normalize("NFC");return x&& (l==="grc"?/^[\p{Script=Greek}\p{M}]+$/u:/^[\u05D0-\u05EA\p{M}\u05BE]+$/u).test(x)?x:""},
 letters=(s,l)=>{const x=txt(s).normalize("NFD").replace(/\p{M}/gu,"").replace(/[\s\u05BE\u05C0\u05C3\u05C6.,;:!?··'’()[\]]/gu,"").toLowerCase().replace(/ς/gu,"σ");return x&&(l==="grc"?/^\p{Script=Greek}+$/u:/^[\u05D0-\u05EA]+$/u).test(x)?x:""},
 read=(g,k)=>g.fields.filter(f=>f.kind===k),one=(g,k)=>read(g,k).length===1?txt(read(g,k)[0].text):"";
function describe(g){
 const l=g.language,form=strict(one(g,"surface"),l),lemma=strict(one(g,"lemma"),l),codes=[...new Set(read(g,"strong").map(f=>f.code))],code=codes.length===1&&/^[HG][1-9]\d{0,3}$/.test(codes[0])&&codes[0][0]===(l==="grc"?"G":"H")?codes[0]:"";
 const extra=read(g,"lexicalAdditional").map(f=>strict(f.text,l)),indices=read(g,"numericIndex").map(f=>txt(f.text));
 const shape=langOK(l)&&form&&lemma&&letters(form,l)&&codes.length<=1&&(!codes.length||code)&&!(g.correction?.absence&&code)?JSON.stringify([l,form,lemma,code||"no-documentary-code",...(code?[]:[extra,indices])]):null;
 return {language:l,surface:one(g,"surface"),lemmaText:one(g,"lemma"),form,lemma,codes,code,absence:Boolean(g.correction?.absence),extra,indices,shape};
}
function init(keys){return new Map([...keys].map(k=>[k,{values:new Map(),ambiguous:false,total:0}]))}
function observe(index,g,d,source,compare){
 const a=index.get(d.shape);if(!a||source.coordinates.length!==1)return;
 const m=read(g,"morph");if(!m.length&&!read(g,"morphAdditional").length)return;
 if(m.length!==1||read(g,"morphAdditional").length||!valid(txt(m[0]?.text))){a.ambiguous=true;return}
 const value=txt(m[0].text);a.total++;
 let z=a.values.get(value);if(!z){z={count:0,witnesses:[]};a.values.set(value,z)}z.count++;
 if(d.code&&!lexOK(compare(d.code,d.lemmaText)))return;
 if(z.witnesses.length<7&&!z.witnesses.some(w=>w.coordinates[0]===source.coordinates[0]))z.witnesses.push({edition:"LBLA-interlineal",...source,markerNode:g.markerNode,shape:d.shape,value,nodes:[m[0].node],code:d.code||null});
}
function internal(index,d,coords){
 const a=index.get(d.shape);if(!a)return {status:"no-anchor",value:null,witnesses:[],observations:0,variants:[]};
 const variants=[...a.values].map(([value,z])=>({value,count:z.count})),z=a.values.size===1?[...a.values.values()][0]:null,w=z?.witnesses.filter(w=>!coords.includes(w.coordinates[0]))||[];
 return {status:a.ambiguous||a.values.size>1?"conflict":w.length>=5?"verified":"insufficient",value:z?variants[0].value:null,witnesses:w,observations:a.total,variants};
}
const spans=xs=>{let n=0;return xs.map(x=>{const a=n;n+=x.length;return [a,n]})};
// Complete letter stream, exact segment boundaries. Split parts never inherit whole-token morphology.
function alignOrder(gs,ts,l){
 const a=gs.map(g=>letters(g.surface,l)),b=ts.map(t=>letters(t.surface,l)),out=new Map();
 if(a.length&&b.length&&a.every(Boolean)&&b.every(Boolean)&&a.join("")===b.join("")){
  const aa=spans(a),bb=spans(b);let j=0;
  for(let i=0;i<aa.length;i++){const [start,end]=aa[i];while(j<bb.length&&bb[j][1]<=start)j++;if(j<bb.length&&start>=bb[j][0]&&end<=bb[j][1]){
   const whole=start===bb[j][0]&&end===bb[j][1];out.set(gs[i].id,{j,mode:whole?"whole-stream":"segment-stream",whole,offset:[start-bb[j][0],end-bb[j][0]],exact:Boolean(strict(gs[i].surface,l)&&strict(gs[i].surface,l)===strict(ts[j].surface,l))});
  }}
  return out;
 }
 // Unique 3-form windows remain usable despite unrelated empty/split forms.
 const windows=xs=>{const m=new Map();for(let i=0;i+2<xs.length;i++){const w=xs.slice(i,i+3);if(w.some(x=>!x))continue;const k=JSON.stringify(w),z=m.get(k)||[];z.push(i);m.set(k,z)}return m};
 const A=windows(a),B=windows(b),forward=new Map(),reverse=new Map();
 for(const [k,is] of A){const js=B.get(k);if(is.length!==1||js?.length!==1)continue;const i=is[0],j=js[0];
  for(let d=0;d<3;d++){const peers=[0,1,2].filter(n=>n!==d);
   if(peers.some(n=>gs[i+n].codes.length>1||gs[i+n].codes.length===1&&ts[j+n].codes.length&&!ts[j+n].codes.includes(gs[i+n].codes[0])))continue;
   if(!peers.some(n=>gs[i+n].codes.length===1&&ts[j+n].codes.length===1&&ts[j+n].codes[0]===gs[i+n].codes[0]))continue;
   const f=forward.get(i+d)||new Set(),r=reverse.get(j+d)||new Set();f.add(j+d);r.add(i+d);forward.set(i+d,f);reverse.set(j+d,r);
  }
 }
 const matches=[...forward].filter(([i,s])=>s.size===1&&reverse.get([...s][0])?.size===1).map(([i,s])=>[i,[...s][0]]).sort((a,b)=>a[0]-b[0]);
 if(matches.some((x,i)=>i&&x[1]<=matches[i-1][1]))return out;
 for(const [i,j] of matches)out.set(gs[i].id,{j,mode:"unique-context-with-gaps",whole:true,offset:[0,b[j].length],exact:Boolean(strict(gs[i].surface,l)&&strict(gs[i].surface,l)===strict(ts[j].surface,l))});
 return out;
}
function align(groups,tokens,l){
 const first=alignOrder(groups,tokens,l),numbers=groups.map(g=>g.marker),ordered=new Set(numbers).size===numbers.length&&numbers.every(Number.isInteger)?[...groups].sort((a,b)=>a.marker-b.marker):groups;
 const second=alignOrder(ordered,tokens,l),out=new Map();
 for(const id of new Set([...first.keys(),...second.keys()])){
  const a=first.get(id),b=second.get(id);
  if(a&&b&&(!same(a.offset,b.offset)||a.j!==b.j||a.whole!==b.whole))continue;
  const x=a||b;out.set(id,{...x,order:a&&b?"both":a?"documentary":"numeric"});
 }
 return out;
}
function decide(t,i,ws,compare){
 const d=t.descriptor,hold=reason=>({status:"reserved",reason,value:null,sources:[],origin:null}),take=(reason,sources)=>({status:"candidate",reason,value:i.value,sources,origin:"internal",system:"LBLA-interlineal",referenceOnly:false});
 if(t.coordinates.length!==1)return hold("reserva-documental");
 if(!d.shape)return hold("ancla-no-univoca");
 if(i.status==="conflict")return hold("morfologia-documental-contradictoria");
 if(i.status!=="verified"||!valid(i.value))return hold("testimonios-documentales-insuficientes");
 const usable=ws.filter(w=>w.source&&w.whole&&!w.variant&&w.codes.length===1),segments=ws.filter(w=>!w.whole&&!w.variant);
 if(d.code&&!lexOK(compare(d.code,d.lemmaText)))return hold("strong-y-lema-no-conciliados");
 if(d.code&&usable.some(w=>w.codes[0]!==d.code))return hold("strong-auxiliar-contradictorio");
 const sameCode=usable.filter(w=>d.code&&w.codes[0]===d.code&&w.exact);
 const donor=i.witnesses.slice(0,5),sources=donor.concat(sameCode.map(w=>w.source));
 if(d.code&&sameCode.length)return take("cinco-testimonios-documentales-y-forma-completa-alineada",sources);
 // Invariant source categories can be recovered without converting any outside morphology.
 // Require a coded lexical anchor, or a code-free exact lexical signature plus whole-token alignment.
 if(!inv(i.value))return hold(segments.length?"segmento-sin-morfologia-independiente":"morfologia-contextual-no-corroborada");
 if(d.code&&i.observations>=5)return take("categoria-invariable-documental-con-strong-y-lema",donor.concat(segments.map(w=>w.source)));
 if(!d.code&&d.extra.length&&d.extra.every(Boolean)&&usable.some(w=>w.exact)&&new Set(usable.map(w=>w.codes[0])).size===1)return take("categoria-invariable-sin-strong-documental-y-forma-completa",donor.concat(usable.map(w=>w.source)));
 return hold("categoria-sin-ancla-contextual-suficiente");
}
const api={PARENT,PLAN_SHA,SCHEMA,strict,letters,describe,init,observe,internal,align,decide,valid,inv};
if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA_COR05332=api;
})(globalThis);
