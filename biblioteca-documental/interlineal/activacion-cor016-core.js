"use strict";
(function(root){const api=(function factory(){
 const VERSION="COR-01.6-reader-1",SOURCE="5d93dcfcd53bf19f1cf0e3eb185e1ec9eedcd8e23f7ee321754df97fc9ec44dd",DIGEST="1c432f2e393a972e1c9620ee69032c5529c7ecc1b279280d7fef826310e33eee",baseManifest="9198c796af6bd652cba63ddd6eec105c405847d9e23747de36d857e0e245175a",baseAudit="66b354137d8727f59607aa14e5da65e2c5d58cf4ba8543b0ca5bee95dedeb63e";
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),required=["surface","surfaceTranslit","lemma","lemmaTranslit","morph","strong"],kinds=new Set(["surfaceTranslit","lemma","lemmaTranslit","lexicalAdditional","lexicalTranslit","morph","morphAdditional","strong","louw"]),validCode=s=>/^[HG][1-9]\d{0,3}$/.test(s||"")&&+s.slice(1)<=(s[0]==="H"?8674:5624);
 const prefix=c=>c.prefix+"|COR-01.5-candidate-1|"+SOURCE;
 function verifyManifest(m,c){
  if(m?.schema!=="SN-BDA-09-COR-01.5-MANIFEST-1"||m.version!=="COR-01.5-candidate-1"||m.sourceHash!==SOURCE||m.collection!==c.o.m.id||m.manifestSha256!==c.manifestHash||m.auditSha256!==c.auditHash||m.manifestSha256!==baseManifest||m.auditSha256!==baseAudit||m.acceptedForActivation!==false||m.files?.length!==188||Object.keys(m.checks||{}).length!==10||!Object.values(m.checks).every(x=>x===true))throw Error("Manifiesto de corrección incompatible.");
  const expected={files:188,markers:677840,paragraphs:119888,fields:488983,absences:97119,complements:1472,references:344,reservations:77812,reviews:54520,bytes:6181786};
  for(const [k,n] of Object.entries(expected)){if(m.counts[k]!==n)throw Error("Recuento incompatible: "+k);if(k!=="files"&&m.files.reduce((a,f)=>a+f[k==="bytes"?"encryptedBytes":k],0)!==n)throw Error("Suma de fragmentos incompatible: "+k)}
  if(m.files.some((f,i)=>f.file!==i||!/^[0-9a-f]{64}$/.test(f.sha256)||!Number.isSafeInteger(f.rawBytes)||f.rawBytes<1||!Number.isSafeInteger(f.encryptedBytes)||f.encryptedBytes<29))throw Error("Inventario de fragmentos inválido.");
  return m
 }
 async function open(key,c,T){
  const id=prefix(c)+"|manifest",rec=await T.read(id);if(!rec)return null;
  if(rec.digest!==DIGEST)throw Error("Huella del manifiesto de corrección incompatible.");
  const m=verifyManifest(await T.unseal(key,id,rec),c);return {prefix:prefix(c),manifest:m}
 }
 async function fragment(key,c,i,T,rec){
  const o=c.correction;if(!o)return null;const id=o.prefix+"|"+i,m=o.manifest.files[i];rec=rec||await T.read(id);
  if(!rec||rec.digest!==m.sha256||rec.rawBytes!==m.rawBytes||rec.blob.size!==m.encryptedBytes)throw Error("Fragmento de corrección "+(i+1)+" no disponible o incompatible. Recupera la copia corregida.");
  const z=await T.unseal(key,id,rec);
  if(z.schema!=="SN-BDA-09-COR-01.5-FRAGMENT-1"||z.file!==i||z.sourceHash!==SOURCE||z.originalSha256!==c.manifest.files[i].originalSha256||z.candidateSha256!==c.manifest.files[i].candidateSha256||z.cotejoSha256!==c.audit.files[i].cotejoSha256||!Array.isArray(z.changes))throw Error("Identidad del fragmento corregido incompatible.");
  for(const k of ["fields","absences","complements","references","reservations","reviews"])if(z.counts[k]!==m[k])throw Error("Recuento del fragmento incompatible.");
  const map=new Map(z.changes.map(x=>[x.paragraph,x]));if(map.size!==z.changes.length)throw Error("Párrafos duplicados en corrección.");
  return map
 }
 function apply(p,v,row,compare){
  if(!row)return v;if(row.paragraph!==p.ordinal)throw Error("Párrafo corregido incompatible.");
  const nodes=new Map(p.nodes.map(n=>[n.ordinal,n])),reserved=new Set(v.reserves.map(n=>n.ordinal)),items=new Map(v.items.map(g=>[g.markerNode,g])),changed=new Set(),assigned=new Set(v.items.flatMap(g=>g.fields.map(f=>f.node)));
  const tally={fields:0,absences:0,complements:0,references:0,reservations:0,reviews:row.reviews.length};
  for(const ch of row.changes){const g=items.get(ch.markerNode);if(!g||changed.has(ch.markerNode))throw Error("Marcador corregido incompatible.");changed.add(ch.markerNode);
   const fields=[...g.fields],checks=[...g.checks],before=new Set(fields.map(f=>f.kind));
   for(const f of ch.additions){const n=nodes.get(f.node);if(!n||n.lang!==f.lang||!kinds.has(f.kind)||assigned.has(f.node)||!reserved.has(f.node)||n.role==="ordinal-marker"||before.has(f.kind)||f.kind==="strong"&&(!validCode(f.code)||Number(f.code.slice(1))!==Number(n.text.trim())))throw Error("Campo corregido incompatible.");assigned.add(f.node);reserved.delete(f.node);fields.push({...f,text:n.text,recovered:true});tally.fields++}
   for(const f of fields.filter(f=>f.kind==="strong"&&f.recovered)){const ls=fields.filter(x=>x.kind==="lemma");checks.push({node:f.node,code:f.code,state:ls.length===1?compare(f.code,ls[0].text):"no-lemma"})}
   const have=new Set(fields.map(f=>f.kind)),absence=ch.absence||null;if(absence&&have.has("strong"))throw Error("Ausencia contradicha.");if(absence)tally.absences++;
   const complements=ch.complements||[];
   for(const f of complements){if(!kinds.has(f.kind)||have.has(f.kind)||f.kind==="strong"&&absence||typeof f.value!=="string"||!f.value.trim()||!f.sources?.length||f.kind==="strong"&&!validCode(f.code))throw Error("Complemento incompatible.");tally.complements++;if(f.referenceOnly)tally.references++}
   const missing=required.filter(k=>!have.has(k)&&!(k==="morph"&&have.has("morphAdditional"))&&!(k==="strong"&&absence));
   const covered=new Set(complements.filter(f=>!f.referenceOnly).map(f=>f.kind)),remaining=missing.filter(k=>!covered.has(k));
   if(remaining.length&&!same(remaining,ch.reservation?.missing)||!remaining.length&&ch.reservation)throw Error("Reserva incompatible.");if(ch.reservation)tally.reservations++;
   items.set(ch.markerNode,{...g,fields,checks,complete:missing.length===0&&!absence,correction:{absence,complements,reservation:ch.reservation,missingDocumentary:missing},cluster:{...g.cluster}});
  }
  for(const [k,n] of Object.entries(tally))if(row.counts[k]!==n)throw Error("Recuento de párrafo incompatible: "+k);
  if(reserved.size!==row.reservedCount)throw Error("Reservas de nodos incompatibles.");
  return {...v,items:v.items.map(g=>{const x=items.get(g.markerNode);return {...x,cluster:{...x.cluster,reserved:x.cluster.reserved.filter(n=>reserved.has(n.ordinal))}}}),reserves:v.reserves.filter(n=>reserved.has(n.ordinal))};
 }
 return {VERSION,SOURCE,DIGEST,prefix,verifyManifest,open,fragment,apply}
})();if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA_COR016=api})(globalThis);
