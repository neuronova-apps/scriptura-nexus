"use strict";
(function(root){const api=(function factory(root){
 const SCHEMA="SN-TO-08-PILOT-1",DUAL="SN-TO-09-PILOT-1",MAX=64*1024*1024,encoder=()=>new TextEncoder(),decoder=()=>new TextDecoder("utf-8",{fatal:true}),aad=()=>encoder().encode("SN-TO-08-PILOT-PRIVATE-1");
 const codes=["NBLA","LBLA","NTV","NVI","DHH94I","TLA"],editions=["TAHOT","HEB_OT_PLUS","GRK_OT_PLUS","TAGNT","GRK_NT_WH_PLUS"],states=["EXACTA_DOCUMENTADA","COINCIDENCIA_NATIVA_PENDIENTE_DE_VALIDACION","AGRUPADA","DIVIDIDA"];
 const need=(v,m)=>{if(!v)throw Error(m)},coord=r=>[r.book,r.chapter,r.verse].join("."),id=r=>r.edition+":"+coord(r),guardNone=()=>{},refPattern=/^[A-Z0-9]{3}\.[1-9]\d*\.[1-9]\d*[a-z]?$/i;
 function validReference(code,book,x,y){
  if(typeof x!=="string"||typeof y!=="string"||x.length>8192||y.length>8192)return false;
  const m=/^([^:]+):([A-Z0-9]{3})\.([1-9]\d*)@([1-9]\d*)\.([^@]+)@([1-9]\d*)#s([1-9]\d*)$/.exec(x);
  return !!m&&m[1]===code&&m[2]===book&&y===m[2]+"."+m[3]+"."+m[5]&&/^[0-9]+[a-z]?(?:[-–][0-9]+[a-z]?)?(?:,[0-9]+[a-z]?(?:[-–][0-9]+[a-z]?)?)*$/i.test(m[5])
 }
 // Additive, scoped reconciliation: baseline analyses remain immutable; only reserved units can gain a Greek witness.
 function effectiveAlignment(p){
  const contrasts=p.schema===DUAL?p.contrasts:[],unpaired=p.unpaired===undefined?[]:p.unpaired,c=p.alignmentCorrection;
  if(c===undefined)return {contrasts,unpaired};
  need(p.schema===DUAL&&c&&c.id==="SN-TO-09.4.2-COR-01"&&Array.isArray(contrasts)&&Array.isArray(unpaired)&&Array.isArray(c.promotions)&&Array.isArray(c.pending)&&c.promotions.length<=1213&&c.pending.length<=1213,"Rectificación de Éxodo inválida");
  const units=new Map(contrasts.map(x=>[x.coordinate,x])),independent=new Map(unpaired.map(x=>[x.source_id,x])),seen=new Set(),used=new Set();
  need(units.size===contrasts.length&&independent.size===unpaired.length,"Inventario de rectificación repetido");
  function original(q){const x=units.get(q?.coordinate);need(x&&/^EXO\./.test(q.coordinate)&&!seen.has(q.coordinate)&&x.sources?.length===2&&x.analyses?.length===1&&x.unresolved&&!x.related&&typeof q.observation==="string"&&q.observation.trim()&&q.observation.length<=4000,"Solo se rectifican reservas originales de Éxodo");seen.add(q.coordinate);return x}
  for(const q of c.promotions){
   const x=original(q),g=independent.get(q.source_id);
   need(g&&/^GRK_OT_PLUS:EXO\./.test(q.source_id)&&!used.has(q.source_id)&&Array.isArray(q.analyses)&&q.analyses.length===2&&q.analyses.every(a=>Array.isArray(a.source_ids)&&a.source_ids.includes(q.source_id)),"Testimonio griego de rectificación no válido");
   used.add(q.source_id);const {unresolved,...rest}=x;
   units.set(q.coordinate,{...rest,sources:[...x.sources,{source_id:g.source_id,witness:g.witness}],analyses:[...x.analyses,...q.analyses],detail:{...x.detail,specific_observation:q.observation,spanish_reference_note:"Referencias españolas conservadas; el vínculo semántico de la fuente griega requiere cotejo."},lxx_warning:q.observation})
  }
  for(const q of c.pending){const x=original(q);units.set(q.coordinate,{...x,unresolved:{...x.unresolved,status:"alignment_pending",explanation:q.observation},detail:{...x.detail,specific_observation:q.observation},lxx_warning:q.observation})}
  return {contrasts:[...units.values()],unpaired:unpaired.filter(u=>!used.has(u.source_id))}
 }
 function validate(p){
  need([SCHEMA,DUAL].includes(p?.schema)&&Array.isArray(p.rows)&&p.rows.length>0&&p.rows.length<=130000,"Formato de traducciones incompatible");
  const ids=new Set(),keys=new Set(),groups=new Map(),byId=new Map();let translated=0;
  for(const r of p.rows){
   need(r&&editions.includes(r.edition)&&typeof r.book==="string"&&typeof r.chapter==="string"&&typeof r.verse==="string"&&refPattern.test(coord(r))&&typeof r.source_id==="string"&&r.source_id.startsWith(id(r)+"@")&&/^\d+#s\d+$/.test(r.source_id.slice(id(r).length+1)),"Identidad no válida");
   need(!ids.has(r.source_id)&&!keys.has(id(r)),"Ocurrencia repetida");ids.add(r.source_id);keys.add(id(r));byId.set(r.source_id,r);
   need(r.scope===undefined||(p.schema===DUAL&&r.scope==="pilot_sample"&&r.edition!=="TAHOT"&&r.literal!==null),"Alcance de muestra inválido");
   need(r.notes===undefined||(Array.isArray(r.notes)&&r.notes.length<=20&&r.notes.every(s=>typeof s==="string"&&s.length<=4000)),"Notas inválidas");
   need(typeof r.hebrew_coordinate==="string"&&refPattern.test(r.hebrew_coordinate)&&r.hebrew_coordinate.startsWith(r.book+"."),"Coordenada comparativa inválida");
   need(r.literal===null||(typeof r.literal==="string"&&r.literal.trim()&&r.literal.length<=20000),"Traducción no válida");
   need(r.review===(r.literal===null?"pendiente_traduccion":"pendiente_revision_humana")&&typeof r.reservation==="boolean","Estado de revisión incompatible");
   need(r.references&&typeof r.references==="object"&&!Array.isArray(r.references),"Referencias inválidas");
   for(const [c,m] of Object.entries(r.references)){
    need(codes.includes(c)&&m&&states.includes(m.status)&&typeof m.semantic_reviewed==="boolean"&&Array.isArray(m.occurrence_ids)&&Array.isArray(m.coordinates)&&m.occurrence_ids.length>0&&m.occurrence_ids.length===m.coordinates.length&&m.occurrence_ids.length<=20,"Correspondencia no válida");
    for(let i=0;i<m.occurrence_ids.length;i++){const x=m.occurrence_ids[i],y=m.coordinates[i];need(validReference(c,r.book,x,y),"Referencia incompatible con edición, libro o segmento: "+r.source_id+" · "+c)}
   }
   if(r.literal)translated++;const b=r.edition+":"+r.book;if(!groups.has(b))groups.set(b,[]);groups.get(b).push(r)
  }
  const contrasts=new Map(),bySource=new Map(),witnesses=new Map();
  const str=(s,max=20000)=>typeof s==="string"&&s.trim()&&s.length<=max;
  const effective=effectiveAlignment(p),input=effective.contrasts;
  need(Array.isArray(input)&&input.length<=30000&&(p.schema===DUAL||p.contrasts===undefined),"Colección comparativa inválida");
  for(const x of input){
   need(x&&refPattern.test(x.coordinate)&&!contrasts.has(x.coordinate)&&Array.isArray(x.sources)&&((x.sources.length===3&&x.related===undefined&&x.unresolved===undefined)||(x.sources.length===2&&((!!x.related)!=(!!x.unresolved))))&&Array.isArray(x.analyses)&&x.analyses.length===(x.sources.length===3?3:1),"Unidad comparativa inválida");
   const eds=new Set(),si=new Set();
   for(const s of x.sources){const r=byId.get(s?.source_id);need(r&&r.literal&&["TAHOT","HEB_OT_PLUS","GRK_OT_PLUS"].includes(r.edition)&&!eds.has(r.edition)&&!bySource.has(s.source_id)&&r.book===x.coordinate.split(".")[0]&&str(s.witness),"Fuente de contraste no válida");if(r.edition==="TAHOT")need(coord(r)===x.coordinate,"Ancla TAHOT incorrecta");eds.add(r.edition);si.add(s.source_id);bySource.set(s.source_id,x);witnesses.set(s.source_id,s.witness)}
   if(x.additionalSources!==undefined){need(x.sources.length===3&&Array.isArray(x.additionalSources)&&x.additionalSources.length>0&&x.additionalSources.length<=20&&str(x.group_note,4000),"Agrupación de fuentes inválida");
    for(const s of x.additionalSources){const r=byId.get(s?.source_id);need(r&&r.literal&&r.scope===undefined&&r.edition!=="TAHOT"&&eds.has(r.edition)&&!bySource.has(s.source_id)&&r.book===x.coordinate.split(".")[0]&&str(s.witness),"Fuente adicional de grupo inválida");bySource.set(s.source_id,x);witnesses.set(s.source_id,s.witness)}
   }else need(x.group_note===undefined,"Nota de agrupación sin fuentes");
   if(x.related)need(eds.has("TAHOT")&&eds.has("HEB_OT_PLUS")&&!eds.has("GRK_OT_PLUS")&&str(x.related.source_id,300)&&str(x.related.explanation),"Correspondencia parcial inválida");
   if(x.unresolved){const u=x.unresolved;need(eds.has("TAHOT")&&eds.has("HEB_OT_PLUS")&&!eds.has("GRK_OT_PLUS")&&["native_coordinate_absent","alignment_pending"].includes(u.status)&&refPattern.test(u.native_coordinate)&&u.native_coordinate.startsWith(x.coordinate.split(".")[0]+".")&&str(u.explanation),"Reserva de correspondencia inválida");if(u.status==="native_coordinate_absent")need(!keys.has("GRK_OT_PLUS:"+u.native_coordinate),"La coordenada griega existe")}
   const pairs=new Set(),aid=new Set();for(const m of x.analyses){need(m&&str(m.id,300)&&!aid.has(m.id)&&Array.isArray(m.source_ids)&&m.source_ids.length===2&&new Set(m.source_ids).size===2&&m.source_ids.every(s=>si.has(s))&&str(m.type,200)&&str(m.explanation),"Análisis comparativo inválido");const k=[...m.source_ids].sort().join("|");need(!pairs.has(k),"Par comparativo repetido");pairs.add(k);aid.add(m.id)}
   need(x.detail&&["specific_observation","spanish_reference_note","interpretation_limits"].every(k=>str(x.detail[k]))&&str(x.lxx_warning),"Detalles explicativos inválidos");contrasts.set(x.coordinate,x)
  }
  for(const x of contrasts.values())if(x.related){const r=byId.get(x.related.source_id),other=bySource.get(x.related.source_id);need(r?.edition==="GRK_OT_PLUS"&&r.book===x.coordinate.split(".")[0]&&other&&other!==x&&r.literal,"Paralelo griego no localizado")}
  const unpaired=new Map(),independent=effective.unpaired;
  need(Array.isArray(independent)&&independent.length<=30000&&(p.schema===DUAL||!independent.length),"Testimonios sin contraste inválidos");
  for(const u of independent){const r=byId.get(u?.source_id);need(r?.edition==="GRK_OT_PLUS"&&r.scope===undefined&&r.literal&&!bySource.has(r.source_id)&&!unpaired.has(r.source_id)&&str(u.witness)&&str(u.explanation),"Testimonio sin contraste inválido");need([...contrasts.values()].some(x=>x.coordinate.startsWith(r.book+".")&&x.unresolved?.status==="alignment_pending"),"No existe reserva de alineación en el libro");unpaired.set(r.source_id,u);witnesses.set(r.source_id,u.witness)}
  for(const rows of groups.values()){const partial=rows.some(r=>r.scope==="pilot_sample");need(!partial||rows.every(r=>r.scope==="pilot_sample"),"Alcances mezclados en un libro");if(partial||rows[0].edition!=="TAHOT"&&rows.some(r=>bySource.has(r.source_id)||unpaired.has(r.source_id)))for(const r of rows)need(bySource.has(r.source_id)||!partial&&unpaired.has(r.source_id),"Muestra sin testimonio ni contraste")}

  const segments=new Map(),segKeys=new Set();
  const rawSegments=p.segments===undefined?[]:p.segments;need(Array.isArray(rawSegments)&&rawSegments.length<=90000&&(p.schema===DUAL||rawSegments.length===0),"Segmentos comparativos inválidos");
  for(const s of rawSegments){const r=byId.get(s?.source_id),other=byId.get(s?.against_source_id),unit=bySource.get(s?.source_id);need(r&&other&&r!==other&&unit&&unit===bySource.get(other.source_id)&&str(s.original_expression,4000)&&str(s.literal_segment,4000)&&str(s.type,200),"Vínculo de segmento inválido");need(uniqueFragment(witnesses.get(r.source_id),s.original_expression)&&uniqueFragment(r.literal,s.literal_segment),"Segmento no localizado de forma inequívoca");const k=segmentKey(s);need(!segKeys.has(k),"Segmento comparativo repetido");segKeys.add(k);const pair=r.source_id+"|"+other.source_id;if(!segments.has(pair))segments.set(pair,[]);segments.get(pair).push(s)}
  for(const list of segments.values()){const r=byId.get(list[0].source_id),spans=list.map(s=>[r.literal.indexOf(s.literal_segment),r.literal.indexOf(s.literal_segment)+s.literal_segment.length]).sort((a,b)=>a[0]-b[0]);for(let i=1;i<spans.length;i++)need(spans[i][0]>=spans[i-1][1],"Segmentos superpuestos")}
  return {groups,translated,byId,contrasts,bySource,witnesses,segments,unpaired}
 }
 function uniqueFragment(text,fragment){return typeof text==="string"&&typeof fragment==="string"&&!!fragment&&text.indexOf(fragment)>=0&&text.indexOf(fragment)===text.lastIndexOf(fragment)}
 function segmentKey(s){return JSON.stringify([s.source_id,s.against_source_id,s.original_expression,s.literal_segment])}
 function members(unit,primary,byId){return [primary,...(unit.additionalSources||[]).map(s=>byId.get(s.source_id)).filter(r=>r.edition===primary.edition)].sort((a,b)=>Number(a.chapter)-Number(b.chapter)||a.verse.localeCompare(b.verse,undefined,{numeric:true}))}
 function markedParts(text,list){const spans=list.filter(s=>uniqueFragment(text,s.literal_segment)).map(s=>({s,start:text.indexOf(s.literal_segment),end:text.indexOf(s.literal_segment)+s.literal_segment.length})).sort((a,b)=>a.start-b.start),parts=[];let cursor=0;for(const v of spans){if(v.start<cursor)continue;if(v.start>cursor)parts.push({text:text.slice(cursor,v.start),marked:false});parts.push({text:text.slice(v.start,v.end),marked:true});cursor=v.end}if(cursor<text.length)parts.push({text:text.slice(cursor),marked:false});return parts}
 const norm=s=>String(s??"").normalize("NFC").replace(/\s+/gu," ").trim();
 function boundGroup(rows,actual,index){
  if(rows.every(r=>r.scope==="pilot_sample")){
   const found=new Map();for(const r of rows){const a=(actual.chapters.get(r.chapter)||[]).filter(x=>x.verse===r.verse&&!x.omitted);need(a.length===1&&norm(a[0].text)===norm(index.witnesses.get(r.source_id)),"Testimonio de muestra no coincide con el original: "+r.source_id);found.set(coord(r),r)}return found
  }
  const bound=bindBook(rows,actual);
  for(const [k,r] of bound){const w=index.witnesses.get(r.source_id);if(w){const [,ch,v]=k.split("."),a=(actual.chapters.get(ch)||[]).filter(x=>x.verse===v&&!x.omitted);need(a.length===1&&norm(a[0].text)===norm(w),"Testimonio no coincide con el original: "+r.source_id)}}
  return bound
 }
 function bindBook(rows,actual){
  const original=new Set();for(const [ch,rr] of actual.chapters)for(const row of rr){const k=actual.book+"."+ch+"."+row.verse;need(!original.has(k),"Numeración original ambigua");original.add(k)}
  need(rows.length===original.size,"El paquete debe cubrir el inventario completo del libro, incluso las traducciones pendientes");
  const native=rows.map(coord),alt=rows.map(r=>r.hebrew_coordinate),covers=a=>new Set(a).size===a.length&&a.every(k=>original.has(k)),n=covers(native),a=covers(alt);
  need(n||a,"Coordenadas incompatibles con el original local");need(!(n&&a&&native.some((k,i)=>k!==alt[i])),"Dos versificaciones posibles sin vínculo inequívoco");
  return new Map(rows.map((r,i)=>[(n?native:alt)[i],r]))
 }
 // Compare JSON values, not object-property insertion order. Array order remains meaningful.
 function equalJSON(a,b){
  if(a===b)return true;
  if(!a||!b||typeof a!=="object"||typeof b!=="object")return false;
  if(Array.isArray(a)||Array.isArray(b))return Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>equalJSON(v,b[i]));
  const keys=Object.keys(a);return keys.length===Object.keys(b).length&&keys.every(k=>Object.prototype.hasOwnProperty.call(b,k)&&equalJSON(a[k],b[k]))
 }

 const PENTATEUCH_BOOKS=new Set(["GEN","EXO","LEV","NUM","DEU"]);
 const AUTHORIZED_PENTATEUCH_SHA256="b99673c90dcb6fe46c2091541800cf365efc9f187820dbe0240347f990b86641";
 const TRUSTED_PREVIOUS=new Set(["d93a001f61b28a2b87e28c250f3ea40f37a1da8e907f1564f88148882648feac","c918a4e4160b71436095077569be41dbb9f8f811f2d9345e723ba6d6b5011c91","b43784c1f525681ca4390156638d587d30548a0944ded2e80875c1744e960cc3","21824cd0ff0ca4af591c68a8313e3008b0af5553a59cba27c3103c50646365b3","59672a022261e24e4134e22caaba9ca0cc68afa390c270827c45fec5e14fd5ec","0e5a0df7704be3c1fa37697e88f9c2c05654f7d3b2016b7f75cd77207951223d","c5f70344c95a6f2295a0a4d59f2f0a15af683460047ac8d1e953d742a549458f","d99cfbee91ee21ed814ce2b244d254fbee8e732f84c5404bc13a0d385dc2762a","34b3b76502c3332e4098b40b62e61c600448c93adef5f552f9ecfbfbd5b63425"]);
 const REV_RANK={"SN-TO-09.4.5-W-COR-01":1,"SN-TO-09.4.6.6":2,"SN-TO-09.4.6.6-COR-01":3};
 function revRank(p){return p?.packageRevision?.id?(REV_RANK[p.packageRevision.id]||0):1}
 function canonicalJson(v){
  if(v===null||typeof v==="boolean"||typeof v==="number"||typeof v==="string")return JSON.stringify(v);
  if(Array.isArray(v))return "["+v.map(x=>x===undefined?"null":canonicalJson(x)).join(",")+"]";
  const keys=Object.keys(v).filter(k=>v[k]!==undefined).sort();
  return "{"+keys.map(k=>JSON.stringify(k)+":"+canonicalJson(v[k])).join(",")+"}"
 }
 function sha256Utf8(str){
  const bytes=encoder().encode(str),len=bytes.length,bitLen=len*8;
  const paddedLen=((len+9+63)>>6)<<6,w=new Int32Array(64),buf=new Uint8Array(paddedLen);
  buf.set(bytes);buf[len]=0x80;
  const dv=new DataView(buf.buffer);
  dv.setUint32(paddedLen-8,Math.floor(bitLen/0x100000000),false);
  dv.setUint32(paddedLen-4,bitLen>>>0,false);
  const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  let H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  const r=(x,n)=>(x>>>n)|(x<<(32-n));
  for(let i=0;i<paddedLen;i+=64){
   for(let j=0;j<16;j++)w[j]=dv.getInt32(i+j*4,false);
   for(let j=16;j<64;j++){const s0=r(w[j-15],7)^r(w[j-15],18)^(w[j-15]>>>3),s1=r(w[j-2],17)^r(w[j-2],19)^(w[j-2]>>>10);w[j]=(w[j-16]+s0+w[j-7]+s1)|0}
   let [a,b,c,d,e,f,g,h]=H;
   for(let j=0;j<64;j++){const S1=r(e,6)^r(e,11)^r(e,25),ch=(e&f)^((~e)&g),t1=(h+S1+ch+K[j]+w[j])|0,S0=r(a,2)^r(a,13)^r(a,22),maj=(a&b)^(a&c)^(b&c),t2=(S0+maj)|0;h=g;g=f;f=e;e=(d+t1)|0;d=c;c=b;b=a;a=(t1+t2)|0}
   H=[(H[0]+a)|0,(H[1]+b)|0,(H[2]+c)|0,(H[3]+d)|0,(H[4]+e)|0,(H[5]+f)|0,(H[6]+g)|0,(H[7]+h)|0];
  }
  return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")
 }
 function pentateuchPayload(p){
  const by=(arr,key)=>[...arr].sort((a,b)=>{const x=key(a),y=key(b);return x<y?-1:x>y?1:0});
  const inScope=s=>PENTATEUCH_BOOKS.has((s.source_id.split(":")[1]||"").split(".")[0]);
  return {
   schema:p.schema,
   rows:by((p.rows||[]).filter(r=>PENTATEUCH_BOOKS.has(r.book)),r=>r.source_id),
   contrasts:by((p.contrasts||[]).filter(c=>PENTATEUCH_BOOKS.has(c.coordinate.split(".")[0])),c=>c.coordinate),
   segments:by((p.segments||[]).filter(inScope),segmentKey),
   unpaired:by((p.unpaired||[]).filter(inScope),u=>u.source_id),
   alignmentCorrection:p.alignmentCorrection,
   packageRevision:p.packageRevision,
   comparativeClassification:p.comparativeClassification,
   exodusThematicBlocks:p.exodusThematicBlocks
  }
 }
 function pentateuchHash(p){return sha256Utf8(canonicalJson(pentateuchPayload(p)))}
 function verifyAuthorizedUpgrade(p){
  need(pentateuchHash(p)===AUTHORIZED_PENTATEUCH_SHA256,"Actualización no autorizada: huella criptográfica del contenido incompatible");return true
 }
 function verifyPrevious(p){
  if(!(p.rows||[]).some(r=>PENTATEUCH_BOOKS.has(r.book)))return true;
  need(TRUSTED_PREVIOUS.has(pentateuchHash(p)),"La copia anterior contiene cambios no autorizados o no corresponde a un respaldo reconocido. Se conserva la copia activa.");return true
 }
 function merge(left,right){
  validate(right);
  const isUpgradeCandidate=right?.packageRevision?.id==="SN-TO-09.4.6.6-COR-01";
  if(isUpgradeCandidate)verifyAuthorizedUpgrade(right);
  if(!left)return right;
  validate(left);
  if(left.packageRevision?.id==="SN-TO-09.4.6.6-COR-01")verifyAuthorizedUpgrade(left);
  const lr=revRank(left),rr=revRank(right),isAuthorizedUpgrade=isUpgradeCandidate&&rr>lr;
  if(isAuthorizedUpgrade)verifyPrevious(left);
  if(lr>0&&rr>0&&lr>rr&&right.packageRevision?.id){need(false,"Revisión más antigua rechazada para evitar regresión")}
  if(lr>1&&!right.packageRevision&&right.rows.some(r=>PENTATEUCH_BOOKS.has(r.book))){
   // Check if right is pure additive non-Pentateuch or older Pentateuch revision
   const oldPentateuch=left.rows.filter(r=>PENTATEUCH_BOOKS.has(r.book)),rPent=right.rows.filter(r=>PENTATEUCH_BOOKS.has(r.book));
   if(rPent.length>0&&oldPentateuch.some((x,i)=>rPent.find(y=>id(y)===id(x))&&!equalJSON(rPent.find(y=>id(y)===id(x)),x))){need(false,"Revisión más antigua rechazada para evitar regresión")}
  }
  const map=new Map(left.rows.map(r=>[id(r),r]));
  for(const r of right.rows){const k=id(r),old=map.get(k);if(!old){map.set(k,r);continue}
   need(old.source_id===r.source_id&&old.hebrew_coordinate===r.hebrew_coordinate,"Coordenada distinta");
   if(isAuthorizedUpgrade&&PENTATEUCH_BOOKS.has(r.book)){map.set(k,{...r});continue}
   need(!old.literal||!r.literal||old.literal===r.literal,"Traducciones distintas; no se sobrescribirá");
   const refs={...old.references};for(const [c,m] of Object.entries(r.references)){need(!refs[c]||equalJSON(refs[c],m),"Correspondencia distinta; requiere revisión");if(!refs[c])refs[c]=m}
   const merged={...(old.literal?old:r),references:refs,reservation:old.reservation||r.reservation};if(old.scope===undefined||r.scope===undefined)delete merged.scope;map.set(k,merged)
  }
  const cm=new Map((left.contrasts||[]).map(x=>[x.coordinate,x]));for(const x of right.contrasts||[]){if(isAuthorizedUpgrade&&PENTATEUCH_BOOKS.has(x.coordinate.split(".")[0])){cm.set(x.coordinate,x);continue}need(!cm.has(x.coordinate)||equalJSON(cm.get(x.coordinate),x),"Contraste distinto; requiere revisión");if(!cm.has(x.coordinate))cm.set(x.coordinate,x)}
  const sm=new Map();
  if(isAuthorizedUpgrade){
   for(const s of left.segments||[]){if(!PENTATEUCH_BOOKS.has((s.source_id.split(":")[1]||"").split(".")[0]))sm.set(segmentKey(s),s)}
   for(const s of right.segments||[]){sm.set(segmentKey(s),s)}
  }else{
   for(const s of left.segments||[])sm.set(segmentKey(s),s);
   for(const s of right.segments||[]){const k=segmentKey(s);need(!sm.has(k)||equalJSON(sm.get(k),s),"Segmento distinto; requiere revisión");if(!sm.has(k))sm.set(k,s)}
  }
  const um=new Map((left.unpaired||[]).map(u=>[u.source_id,u]));for(const u of right.unpaired||[]){if(isAuthorizedUpgrade&&PENTATEUCH_BOOKS.has((u.source_id.split(":")[1]||"").split(".")[0])){um.set(u.source_id,u);continue}need(!um.has(u.source_id)||equalJSON(um.get(u.source_id),u),"Testimonio sin contraste distinto");if(!um.has(u.source_id))um.set(u.source_id,u)}
  const result=left.schema===DUAL||right.schema===DUAL?{schema:DUAL,rows:[...map.values()],contrasts:[...cm.values()]}:{schema:SCHEMA,rows:[...map.values()]};if(sm.size)result.segments=[...sm.values()];if(um.size)result.unpaired=[...um.values()];const lc=left.alignmentCorrection,rc=right.alignmentCorrection;if(!isAuthorizedUpgrade)need(!lc||!rc||equalJSON(lc,rc),"Rectificaciones distintas; requiere revisión");if(rc||lc)result.alignmentCorrection=isAuthorizedUpgrade?(rc||lc):(lc||rc);
  if(right.packageRevision||left.packageRevision)result.packageRevision=isAuthorizedUpgrade?right.packageRevision:(left.packageRevision||right.packageRevision);
  if(right.comparativeClassification||left.comparativeClassification)result.comparativeClassification=isAuthorizedUpgrade?right.comparativeClassification:(left.comparativeClassification||right.comparativeClassification);
  if(right.exodusThematicBlocks||left.exodusThematicBlocks)result.exodusThematicBlocks=isAuthorizedUpgrade?right.exodusThematicBlocks:(left.exodusThematicBlocks||right.exodusThematicBlocks);
  if(result.packageRevision?.id==="SN-TO-09.4.6.6-COR-01")verifyAuthorizedUpgrade(result);
  validate(result);return result
 }
 function reconcileForPublish(localPkg,remotePkg){
  validate(localPkg);if(localPkg.packageRevision?.id==="SN-TO-09.4.6.6-COR-01")verifyAuthorizedUpgrade(localPkg);if(!remotePkg)return localPkg;validate(remotePkg);
  if(revRank(localPkg)>revRank(remotePkg)&&localPkg.packageRevision?.id==="SN-TO-09.4.6.6-COR-01"){
   verifyPrevious(remotePkg);
   // Preserve any non-Pentateuch rows present on remotePkg but absent locally
   const nonPent={...remotePkg,rows:(remotePkg.rows||[]).filter(r=>!PENTATEUCH_BOOKS.has(r.book)),contrasts:(remotePkg.contrasts||[]).filter(c=>!PENTATEUCH_BOOKS.has(c.coordinate.split(".")[0])),segments:(remotePkg.segments||[]).filter(s=>!PENTATEUCH_BOOKS.has((s.source_id.split(":")[1]||"").split(".")[0])),unpaired:(remotePkg.unpaired||[]).filter(u=>!PENTATEUCH_BOOKS.has((u.source_id.split(":")[1]||"").split(".")[0]))};
   delete nonPent.alignmentCorrection;delete nonPent.packageRevision;delete nonPent.comparativeClassification;delete nonPent.exodusThematicBlocks;
   return nonPent.rows.length?merge(localPkg,nonPent):localPkg;
  }
  return merge(localPkg,remotePkg);
 }
 function targetTexts(code,m,data,C){
  const result=[];for(let i=0;i<m.occurrence_ids.length;i++){
   const x=/^([^:]+):([A-Z0-9]{3})\.(\d+)@(\d+)\.([^@]+)@(\d+)#s(\d+)$/.exec(m.occurrence_ids[i]);
   if(!x||x[1]!==code)return null;const [,,b,ch,occ,labels,labelOcc,seg]=x;if(m.coordinates[i]!==b+"."+ch+"."+labels)return null;
   const groups=C.positions(data,b,ch,occ);if(groups.length!==1)return null;const items=groups[0].raw.items,positions=[];
   for(let j=0;j<items.length;j++)if(items[j].verse_numbers.map(String).join(",")===labels)positions.push(j);
   const pos=positions[Number(labelOcc)-1];if(pos===undefined||pos+1!==Number(seg))return null;
   const t=C.textOf(items[pos]);if(typeof t!=="string"||!t.trim())return null;result.push(t)
  }
  return result.length?result:null
 }
 async function verifyBooks(p,key,guard,D,status=()=>{}){status("Validando inventario de traducciones…");const index=validate(p);status("Abriendo textos originales locales…");const r=await D.SNTO04.openReader(key,guard);try{let n=0;for(const [k,rows] of index.groups){guard();status("Cotejando textos originales "+(++n)+" / "+index.groups.size+" · "+k);const [ed,b]=k.split(":");boundGroup(rows,await D.SNTO05.load(r,ed,b),index)}guard();return index}finally{r.close()}}
 async function seal(key,p){const b=encoder().encode(JSON.stringify(p));need(b.length<=MAX,"Paquete demasiado grande");const iv=crypto.getRandomValues(new Uint8Array(12));try{return new Uint8Array(await new Blob([iv,await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:aad()},key,b)]).arrayBuffer())}finally{b.fill(0)}}
 async function unseal(key,b){need(b instanceof Uint8Array&&b.length>=29&&b.length<=MAX+28,"Copia cifrada incompatible");const raw=new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv:b.subarray(0,12),additionalData:aad()},key,b.subarray(12)));try{const p=JSON.parse(decoder().decode(raw));validate(p);return p}finally{raw.fill(0)}}
 function db(){return new Promise((ok,no)=>{const r=indexedDB.open("sn-to-08-pilot-private-v1",1);r.onupgradeneeded=()=>r.result.createObjectStore("data");r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(Error("Almacenamiento de traducciones ocupado"))})}
 async function read(){const d=await db();try{return await new Promise((ok,no)=>{const q=d.transaction("data").objectStore("data").get("collection");q.onsuccess=()=>ok(q.result||null);q.onerror=()=>no(q.error)})}finally{d.close()}}
 async function save(expected,bytes,guard){const d=await db();try{await new Promise((ok,no)=>{let tx;try{tx=d.transaction("data","readwrite",{durability:"strict"})}catch{tx=d.transaction("data","readwrite")}const s=tx.objectStore("data"),q=s.get("collection");tx.oncomplete=ok;tx.onabort=()=>no(Error("No se guardó: la copia cambió o falta espacio"));tx.onerror=()=>{};q.onsuccess=()=>{try{guard();need((q.result?.rev||null)===expected,"Copia local modificada");const rev=crypto.randomUUID();s.put({rev,bytes},"collection");s.put(rev,"revision")}catch{tx.abort()}}})}finally{d.close()}}
 async function revision(){const d=await db();try{return await new Promise((ok,no)=>{const q=d.transaction("data").objectStore("data").get("revision");q.onsuccess=()=>ok(q.result||null);q.onerror=()=>no(q.error)})}finally{d.close()}}
 async function local(key,guard){const x=await read();guard();if(!x)return null;const p=await unseal(key,x.bytes);guard();return {...x,package:p}}
 function sameBytes(a,b){if(!(a instanceof Uint8Array)||!(b instanceof Uint8Array)||a.length!==b.length)return false;for(let i=0;i<a.length;i++)if(a[i]!==b[i])return false;return true}
 async function persist(key,old,p,guard,D,status=()=>{}){const v=await verifyBooks(p,key,guard,D,status);status("Cifrando traducciones…");const bytes=await seal(key,p);guard();status("Guardando copia local en este navegador…");await save(old?.rev||null,bytes,guard);status("Reabriendo y comprobando la copia guardada…");const back=await local(key,guard);need(back&&sameBytes(back.bytes,bytes),"La copia no se conservó");try{root.localStorage?.setItem("sn-to-translations-revision",back.rev)}catch{}return {active:true,translated:v.translated,total:p.rows.length,bytes:back.bytes,package:p}}
 async function importFile(file,key,guard=guardNone,D=root,status=()=>{}){need(file&&file.size>0&&file.size<=MAX,"Selecciona el paquete JSON de traducciones");status("Leyendo paquete JSON…");const incoming=JSON.parse(decoder().decode(await file.arrayBuffer())),old=await local(key,guard);guard();status("Conciliando las traducciones nuevas y existentes…");return persist(key,old,merge(old?.package,incoming),guard,D,status)}
 async function recoverLatest(key,token,guard=guardNone,status=()=>{},D=root){need(token,"Utiliza la credencial de lectura de la biblioteca privada");const old=await local(key,guard),c=D.SNTO04Remote.pilotClient(token),a=await c.availability();if(!a.active)return {active:false};status("Recuperando traducciones privadas…");const b=new Uint8Array(await(await c.download(()=>guard(),a.commit)).arrayBuffer());guard();if(old&&await D.SNTO04.sha(old.bytes)===await D.SNTO04.sha(b)){guard();return {active:true,translated:validate(old.package).translated,total:old.package.rows.length,commit:a.commit}}const incoming=await unseal(key,b);return persist(key,old,old?reconcileForPublish(old.package,incoming):merge(null,incoming),guard,D,status)}
 async function inspectLocal(key,guard=guardNone){const old=await local(key,guard);return old?{active:true,translated:validate(old.package).translated,total:old.package.rows.length,rev:old.rev}:{active:false}}
 async function inspectCopies(key,token,guard=guardNone,D=root){const local=await inspectLocal(key,guard);if(!token)return {local,remote:null};const remote=await D.SNTO04Remote.pilotClient(token).availability();guard();return {local,remote}}
 async function restore(key,token,guard=guardNone,status=()=>{},D=root){const old=await local(key,guard);if(!token)return old?{active:true,translated:validate(old.package).translated,total:old.package.rows.length}:{active:false};const remote=await recoverLatest(key,token,guard,status,D);if(remote.active)return remote;return old?{active:true,translated:validate(old.package).translated,total:old.package.rows.length}:{active:false}}
 async function publish(key,token,guard=guardNone,status=()=>{},D=root){
  status("Comprobando la copia local antes de publicar…");const old=await local(key,guard);need(old,"No hay copia local. Selecciona el JSON y utiliza Guardar y sincronizar.");status("Comprobando la credencial y el repositorio privado…");const c=D.SNTO04Remote.pilotClient(token),a=await c.availability();guard();let p=old.package;
  if(p.packageRevision?.id==="SN-TO-09.4.6.6-COR-01")verifyAuthorizedUpgrade(p);
  if(a.active){const b=new Uint8Array(await(await c.download(()=>guard(),a.commit)).arrayBuffer());p=reconcileForPublish(p,await unseal(key,b))}
  const stored=JSON.stringify(p)===JSON.stringify(old.package)?{bytes:old.bytes,translated:validate(p).translated,total:p.rows.length}:await persist(key,old,p,guard,D,status);
  guard();await c.publish(new Blob([stored.bytes]),(n,m)=>{guard();status("Guardando traducciones cifradas "+n+" / "+m)},s=>{guard();status(s)},a.active?a.commit:null);status("Verificando la copia publicada en GitHub…");
  const current=await c.availability(),b=new Uint8Array(await(await c.download(()=>guard(),current.commit)).arrayBuffer());need(await D.SNTO04.sha(b)===await D.SNTO04.sha(stored.bytes),"Huella remota distinta");await unseal(key,b);guard();return {...stored,active:true,commit:current.commit}
 }
 function createView({run,getKey,guard,loadBible,loadOriginal,renderOriginal,closeWord,navigateCoord}){
  const node=(tag,t)=>{const x=document.createElement(tag);if(t!==undefined)x.textContent=t;return x},controls=node("div");controls.className="to08Controls fields";controls.hidden=true;const notice=node("p");notice.className="session-note";notice.hidden=true;
  const scopeBox=node("details");scopeBox.className="to09ScopeNote";scopeBox.hidden=true;scopeBox.append(node("summary","Alcance de la traducción y revisión"),node("p","Traducción literal de trabajo con controles lingüísticos automatizados; la revisión especializada humana permanece pendiente. TAHOT, Hebrew OT+ y Greek OT+ conservan sus tradiciones y numeración independientes, y las referencias españolas distinguen existencia documental de validación semántica. Si no se señala una validación particular, la equivalencia semántica continúa pendiente de cotejo."));
  const exodusBox=node("details");exodusBox.className="to09ExodusBlocks";exodusBox.hidden=true;
  document.getElementById("to05Output").before(controls,scopeBox,exodusBox,notice);
  const ES_LABELS={EXACTA_DOCUMENTADA:"Correspondencia directa",CORRESPONDENCIA_PARCIAL_DOCUMENTADA:"Correspondencia parcial",AGRUPADA:"Pasaje agrupado",DIVIDIDA:"Pasaje dividido",CORRESPONDENCIA_TRANSPUESTA_VERIFICADA:"Diferencia de numeración",BLOQUE_TEMATICO_EXODO_35_40:"Correspondencia temática",SIN_EQUIVALENCIA_DIRECTA:"Sin equivalente directo",COINCIDENCIA_NATIVA_PENDIENTE_DE_VALIDACION:"Pendiente de cotejo"};
  const CLS_LABELS={coincidencia_estructural_no_variante:"Coincidencia estructural",paralelo_lxx_tm_documental_concordante:"Paralelo documental (no implica equivalencia ni variante)",variante_textual_o_divergencia_demostrada:"Variante textual o divergencia demostrada",diferencia_o_puente_de_versificacion:"Diferencia o puente de versificación",paralelo_promocion_cor_01_exodo:"Promoción documental de Éxodo (correspondencia temática/parcial)"};
  const REL_LABELS={varios_a_varios_condensada:"Correspondencia temática condensada (sin equivalencia 1:1)",varios_a_varios_tematica:"Correspondencia temática múltiple (sin equivalencia 1:1)",varios_a_varios_transposicion:"Correspondencia temática con transposición TM/LXX"};
  const mode=node("select");mode.setAttribute("aria-label","Modalidad de consulta");mode.append(new Option("Lectura bilingüe","reading"),new Option("Contraste textual","contrast"));const target=node("select");target.setAttribute("aria-label","Edición de contraste");const modeWrap=node("label");modeWrap.className="to09Selector";modeWrap.append(node("span","Modalidad de consulta"),mode);const targetWrap=node("label");targetWrap.className="to09Selector";targetWrap.append(node("span","Comparar con"),target);targetWrap.hidden=true;controls.append(modeWrap,targetWrap);
  const details=node("input");details.type="checkbox";const detailLabel=node("label");detailLabel.append(details,document.createTextNode(" Detalles explicativos"));detailLabel.className="to09DetailsToggle";controls.append(detailLabel);
  const boxes={},selects={},wrappers=[];for(const [id,label,choices] of [["literal","Traducción literal",null],["formal","Referencia formal",["NBLA","LBLA"]],["context","Comprensión contextual",["NTV","NVI","DHH94I","TLA"]]]){
   const wrap=node("div"),l=node("label"),i=node("input");i.type="checkbox";i.checked=id!=="context";l.append(i,document.createTextNode(" "+label));wrap.className="to09Option";wrap.append(l);boxes[id]=i;
   if(choices){const s=node("select");s.setAttribute("aria-label",label);for(const c of choices)s.append(new Option(c==="DHH94I"?"DHH":c,c));wrap.append(s);selects[id]=s}controls.append(wrap);wrappers.push(wrap)
  }
  let index=null,storedPkg=null,loaded=false,loadedRevision=null,ctx=null,generation=0,cacheBook=null;const referenceCache=new Map(),originalCache=new Map();
  function clearContext(){generation++;ctx=null;controls.hidden=true;scopeBox.hidden=true;exodusBox.hidden=true;notice.hidden=true;notice.replaceChildren()}
  function invalidate(){index=null;storedPkg=null;loaded=false;loadedRevision=null;cacheBook=null;referenceCache.clear();originalCache.clear()}
  function clear(){clearContext();invalidate()}
  function paragraph(el,label,value,note){const block=node("div");block.className="to08Layer";block.append(node("small",label),node("p",value));if(note)noteDetails(block,note.includes("Reserva textual")?"Reserva textual y revisión":"Información de la traducción",[note]);el.append(block)}
  const names={TAHOT:"TAHOT · Hebreo",HEB_OT_PLUS:"Hebrew OT+",GRK_OT_PLUS:"Greek OT+ · Septuaginta"};
  function noteDetails(layer,label,values){const d=node("details");d.append(node("summary",label));for(const s of values.filter(Boolean))d.append(node("p",s));layer.append(d)}
  async function alternate(r,valid){const k=r.edition+":"+r.book;if(!originalCache.has(k)){const data=await loadOriginal(r.edition,r.book);valid();const bound=boundGroup(index.groups.get(k),data,index);originalCache.set(k,{data,bound})}const {data,bound}=originalCache.get(k),matches=[...bound].filter(([,x])=>x.source_id===r.source_id);need(matches.length===1,"Correspondencia no comprobada");const [,ch,v]=matches[0][0].split(".");const row=(data.chapters.get(ch)||[]).find(x=>x.verse===v);need(row&&!row.omitted,"Original no disponible");const ed=root.SNTO05.edition(r.edition);return {row,ed,data}}
  async function renderContrast(layer,r,valid,item){const unit=r&&index.bySource.get(r.source_id);if(!unit){const u=r&&index.unpaired.get(r.source_id);if(u){paragraph(layer,"Traducción literal · Scriptura Nexus",r.literal,r.reservation?"Reserva textual particular documentada.":null);paragraph(layer,"Testimonio griego independiente",u.explanation,null)}else paragraph(layer,"Contraste textual","Pasaje fuera de la muestra de contraste.");return}const primary=unit.sources.map(s=>index.byId.get(s.source_id)).find(x=>x.edition===r.edition);const related=target.value==="GRK_OT_PLUS"&&unit.related;const other=unit.sources.map(s=>index.byId.get(s.source_id)).find(x=>x.edition===target.value)||(related?index.byId.get(related.source_id):null);const analysis=related?{explanation:related.explanation}:unit.analyses.find(x=>x.source_ids.includes(primary?.source_id)&&x.source_ids.includes(other?.source_id));if(!other||!analysis){if(r&&unit.unresolved&&target.value==="GRK_OT_PLUS"){paragraph(layer,"Traducción literal · Scriptura Nexus",r.literal,r.reservation?"Reserva textual particular documentada.":null);paragraph(layer,unit.unresolved.status==="native_coordinate_absent"?"Numeración griega no registrada":"Correspondencia temática o pendiente",unit.unresolved.explanation,null);noteDetails(layer,"Detalles del pasaje",Object.values(unit.detail))}else paragraph(layer,"Contraste textual","Correspondencia no disponible.");return}
   const grid=node("div");grid.className="to09Pair";for(const base of [primary,other]){const cell=node("div");cell.className="to09Source";const group=members(unit,base,index.byId);if(group.length>1)cell.append(node("small","Unidad agrupada · "+group.length+" versículos de la edición"));for(const x of group){const a=await alternate(x,valid);valid();cell.append(node("strong",names[x.edition]+" · "+x.book+" "+a.row.chapter+":"+a.row.verse));if(related&&x===other)cell.append(node("small","Paralelo localizado en otra coordenada; no existe versículo independiente con la numeración de la fuente principal. No implica equivalencia íntegra."));const original=node("div");original.className="to09Original";renderOriginal(original,item,a.row,a.ed,x.book,a.row.chapter,a.data);const translation=node("div");translation.className="to09Translation";const counterpart=base===primary?other:primary;const candidates=members(unit,counterpart,index.byId).flatMap(y=>index.segments.get(x.source_id+"|"+y.source_id)||[]),verified=candidates.filter(s=>uniqueFragment(a.row.text,s.original_expression));const literal=node("p");for(const part of markedParts(x.literal,verified)){if(part.marked){const mark=node("mark",part.text);mark.className="to09Segment";mark.title="Segmento señalado en la comparación preliminar";literal.append(mark)}else literal.append(document.createTextNode(part.text))}translation.append(node("small","Traducción literal · Scriptura Nexus"),literal);if(verified.length){translation.append(node("small","Segmento comparado"));noteDetails(translation,"Expresiones originales documentadas",verified.map(s=>s.original_expression))}cell.append(original,translation);if(x.reservation||x.notes?.length)noteDetails(cell,"Reservas de la fuente",[(x.reservation?"Reserva textual documentada.":""),...(x.notes||[])])}grid.append(cell)}layer.append(grid);if(unit.group_note)paragraph(layer,"Correspondencia agrupada",unit.group_note);const explanation=node("div");explanation.className="to09ComparisonNote";const clsCode=analysis?.id?storedPkg?.comparativeClassification?.byId?.[analysis.id]:null;if(clsCode){const badge=node("span",CLS_LABELS[clsCode]||clsCode);badge.className="to09ClsBadge";explanation.append(badge)}paragraph(explanation,related?"Correspondencia parcial":"Análisis comparativo",analysis.explanation,null);layer.append(explanation);noteDetails(layer,"Detalles del pasaje",Object.values(unit.detail));return true;
  }
  async function refresh(){
   const c=ctx,g=++generation;if(!c)return;closeWord?.();for(const el of c.items)el.classList.remove("to09Compared");const valid=()=>{guard();need(ctx===c&&g===generation,"Lectura sustituida")};
   try{
    valid();const currentRevision=await revision();valid();if(currentRevision===null||currentRevision!==loadedRevision)invalidate();if(!loaded||!index){const stored=await local(getKey(),valid);storedPkg=stored?.package||null;index=storedPkg?validate(storedPkg):null;loadedRevision=stored?.rev||null;loaded=true}
    valid();notice.hidden=true;notice.replaceChildren();const list=index?.groups.get(c.edition+":"+c.book);controls.hidden=c.edition!=="TAHOT"&&!list;if(controls.hidden){scopeBox.hidden=true;exodusBox.hidden=true;return}scopeBox.hidden=!index;const exoBlocks=storedPkg?.exodusThematicBlocks?.blocks;if(c.book==="EXO"&&Number(c.chapter||c.rows?.[0]?.chapter)>=35&&Array.isArray(exoBlocks)&&exoBlocks.length){exodusBox.hidden=false;exodusBox.replaceChildren(node("summary","Bloques temáticos de Éxodo 35–40 (correspondencia temática TM / LXX · 118 promociones, 83 hebreas, 55 griegos independientes)"),...exoBlocks.map(b=>{const card=node("div");card.className="to09BlockCard";card.append(node("strong",`${b.block_id} · ${REL_LABELS[b.relation_type]||b.relation_type}`),node("p",`TM: ${b.mt_range} ↔ LXX: ${b.grk_range}`),node("p",b.note||""));const links=node("div");links.className="to09BlockLinks";for(const mc of (b.mt_coords||[])){const btn=node("button","TM "+mc);btn.type="button";btn.className="to09CoordBtn";btn.dataset.coord=mc;btn.onclick=()=>navigateCoord?.("TAHOT",mc);links.append(btn)}for(const gc of (b.grk_coords||[])){const btn=node("button","LXX "+gc);btn.type="button";btn.className="to09CoordBtn";btn.dataset.coord=gc;btn.onclick=()=>navigateCoord?.("GRK_OT_PLUS",gc);links.append(btn)}card.append(links);return card}))}else{exodusBox.hidden=true;exodusBox.replaceChildren()}
    if(!index){controls.hidden=true;notice.hidden=false;const link=node("a","Recuperar traducciones");link.href="dispositivos/central/?destino=biblia&v=sync2#pilotPanel";const retry=node("button","Comprobar traducciones locales");retry.type="button";retry.onclick=()=>{invalidate();run(refresh)};notice.replaceChildren(document.createTextNode("El complemento español no está instalado en este dispositivo. "),link,document.createTextNode(" "),retry);return}
    let bound=null,problem=false;if(list)try{bound=boundGroup(list,c.data,index)}catch(e){problem=true;notice.hidden=false;notice.textContent="La copia española está instalada, pero no se pudo vincular este libro: "+e.message}
    const available=Object.keys(names).filter(e=>e!==c.edition);modeWrap.hidden=!index.contrasts.size||!names[c.edition];if(modeWrap.hidden)mode.value="reading";const compare=mode.value==="contrast";const previous=target.value;target.replaceChildren(...available.map(e=>new Option(names[e],e)));if(available.includes(previous))target.value=previous;else if(available.includes("GRK_OT_PLUS"))target.value="GRK_OT_PLUS";targetWrap.hidden=!compare;for(const w of wrappers)w.hidden=compare;detailLabel.hidden=compare;
    if(cacheBook!==c.book){referenceCache.clear();originalCache.clear();cacheBook=c.book}
    controls.classList.toggle("to09Comparing",compare);
    if(compare){for(let i=0;i<c.rows.length;i++){const row=c.rows[i],el=c.items[i];el.querySelector(".to08Layers")?.remove();const layer=node("div");layer.className="to08Layers";el.append(layer);try{if(await renderContrast(layer,bound?.get(c.book+"."+row.chapter+"."+row.verse),valid,el)){valid();el.classList.add("to09Compared")}}catch(e){valid();layer.replaceChildren();paragraph(layer,"Contraste textual","No se pudo comprobar la fuente: "+e.message)}}return}
    const selected={};for(const id of ["formal","context"])if(boxes[id].checked&&bound){const code=selects[id].value;try{if(!referenceCache.has(code)){const v=await loadBible(code);valid();const b=v.data.index.books[c.book];if(b)referenceCache.set(code,{data:{index:{books:{[c.book]:{...b,position:0}}},raw:{books:[v.data.raw.books[b.position]]}}})}selected[id]=referenceCache.get(code)||null}catch{selected[id]=null}valid()}
    for(let i=0;i<c.rows.length;i++){const row=c.rows[i],el=c.items[i];el.querySelector(".to08Layers")?.remove();const layer=node("div");layer.className="to08Layers";el.append(layer);const r=bound?.get(c.book+"."+row.chapter+"."+row.verse);
     if(boxes.literal.checked)paragraph(layer,"Traducción literal · Scriptura Nexus",r?.literal||(problem?"Correspondencia pendiente de comprobación":list?.every(x=>x.scope==="pilot_sample")?"Pasaje fuera de la muestra de traducción":list?"Traducción literal pendiente":"Libro aún no incorporado al complemento"),r?.literal?(r.reservation?"Reserva textual particular documentada.":null):problem?"Correspondencia con el original pendiente de comprobación.":null);
     for(const [id,label] of [["formal","Referencia formal"],["context","Comprensión contextual"]])if(boxes[id].checked){const code=selects[id].value,m=r?.references[code],data=selected[id]?.data,t=m&&data?targetTexts(code,m,data,root.SNPBibleCore):null;let note=null;if(t)note=m.semantic_reviewed?"Correspondencia directa (validada)":m.status==="COINCIDENCIA_NATIVA_PENDIENTE_DE_VALIDACION"?null:(ES_LABELS[m.status]||"Pendiente de cotejo");paragraph(layer,(code==="DHH94I"?"DHH":code)+" · "+label,t?t.join("\n"):r?"Referencia aún no comprobada":"Sin referencia en la muestra",note)}
     const unit=r&&index.bySource.get(r.source_id);if(unit){if(unit.group_note)noteDetails(layer,"Correspondencia agrupada",[unit.group_note]);if(details.checked)noteDetails(layer,"Detalles explicativos",[...Object.values(unit.detail),...(r.edition==="GRK_OT_PLUS"?[unit.lxx_warning]:[]),...(r.notes||[])])}else if(r&&index.unpaired.has(r.source_id)){noteDetails(layer,"Testimonio griego independiente",[index.unpaired.get(r.source_id).explanation,...(r.notes||[])])}
    }
   }catch(e){if(ctx===c&&g===generation){invalidate();controls.hidden=true;notice.hidden=false;const retry=node("button","Comprobar traducciones locales");retry.type="button";retry.onclick=()=>run(refresh);notice.replaceChildren(document.createTextNode("No se pudo abrir el complemento español: "+e.message+". "),retry);for(const el of c.items){el.classList.remove("to09Compared");el.querySelector(".to08Layers")?.remove()}}}
  }
  for(const e of [...Object.values(boxes),...Object.values(selects),mode,target,details])e.onchange=()=>run(refresh);
  if(typeof root.addEventListener==="function"){root.addEventListener("storage",e=>{if(e.key==="sn-to-translations-revision"){invalidate();if(ctx)run(refresh)}});root.addEventListener("pageshow",e=>{if(e.persisted){invalidate();if(ctx)run(refresh)}})}
  async function show(c){clearContext();ctx=c;await refresh()}
  return {show,clear,clearContext}
 }
 return {SCHEMA,DUAL,validate,bindBook,boundGroup,merge,reconcileForPublish,verifyAuthorizedUpgrade,pentateuchHash,sha256Utf8,canonicalJson,targetTexts,uniqueFragment,markedParts,seal,unseal,importFile,inspectLocal,inspectCopies,restore,recoverLatest,publish,sameBytes,effectiveAlignment,members,createView};
})(root);if(typeof module==="object"&&module.exports)module.exports=api;else root.SNTO08Pilot=api})(globalThis);
