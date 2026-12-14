"use strict";
(function(root){const api=(function factory(root){
 const SCHEMA="SN-TO-08-PILOT-1",MAX=64*1024*1024,encoder=()=>new TextEncoder(),decoder=()=>new TextDecoder("utf-8",{fatal:true}),aad=()=>encoder().encode("SN-TO-08-PILOT-PRIVATE-1");
 const codes=["NBLA","LBLA","NTV","NVI","DHH94I","TLA"],editions=["TAHOT","HEB_OT_PLUS","GRK_OT_PLUS","TAGNT","GRK_NT_WH_PLUS"],states=["EXACTA_DOCUMENTADA","COINCIDENCIA_NATIVA_PENDIENTE_DE_VALIDACION","AGRUPADA","DIVIDIDA"];
 const need=(v,m)=>{if(!v)throw Error(m)},coord=r=>[r.book,r.chapter,r.verse].join("."),id=r=>r.edition+":"+coord(r),guardNone=()=>{},refPattern=/^[A-Z0-9]{3}\.[1-9]\d*\.[1-9]\d*[a-z]?$/i;
 function validReference(code,book,x,y){
  if(typeof x!=="string"||typeof y!=="string"||x.length>8192||y.length>8192)return false;
  const m=/^([^:]+):([A-Z0-9]{3})\.([1-9]\d*)@([1-9]\d*)\.([^@]+)@([1-9]\d*)#s([1-9]\d*)$/.exec(x);
  return !!m&&m[1]===code&&m[2]===book&&y===m[2]+"."+m[3]+"."+m[5]&&/^[0-9]+[a-z]?(?:[-–][0-9]+[a-z]?)?(?:,[0-9]+[a-z]?(?:[-–][0-9]+[a-z]?)?)*$/i.test(m[5])
 }
 function validate(p){
  need(p?.schema===SCHEMA&&Array.isArray(p.rows)&&p.rows.length>0&&p.rows.length<=130000,"Formato de traducciones incompatible");
  const ids=new Set(),keys=new Set(),groups=new Map();let translated=0;
  for(const r of p.rows){
   need(r&&editions.includes(r.edition)&&typeof r.book==="string"&&typeof r.chapter==="string"&&typeof r.verse==="string"&&refPattern.test(coord(r))&&typeof r.source_id==="string"&&r.source_id.startsWith(id(r)+"@")&&/^\d+#s\d+$/.test(r.source_id.slice(id(r).length+1)),"Identidad no válida");
   need(!ids.has(r.source_id)&&!keys.has(id(r)),"Ocurrencia repetida");ids.add(r.source_id);keys.add(id(r));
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
  return {groups,translated}
 }
 function bindBook(rows,actual){
  const original=new Set();for(const [ch,rr] of actual.chapters)for(const row of rr){const k=actual.book+"."+ch+"."+row.verse;need(!original.has(k),"Numeración original ambigua");original.add(k)}
  need(rows.length===original.size,"El paquete debe cubrir el inventario completo del libro, incluso las traducciones pendientes");
  const native=rows.map(coord),alt=rows.map(r=>r.hebrew_coordinate),covers=a=>new Set(a).size===a.length&&a.every(k=>original.has(k)),n=covers(native),a=covers(alt);
  need(n||a,"Coordenadas incompatibles con el original local");need(!(n&&a&&native.some((k,i)=>k!==alt[i])),"Dos versificaciones posibles sin vínculo inequívoco");
  return new Map(rows.map((r,i)=>[(n?native:alt)[i],r]))
 }
 function merge(left,right){
  validate(right);if(!left)return right;validate(left);const map=new Map(left.rows.map(r=>[id(r),r]));
  for(const r of right.rows){const k=id(r),old=map.get(k);if(!old){map.set(k,r);continue}
   need(old.source_id===r.source_id&&old.hebrew_coordinate===r.hebrew_coordinate,"Coordenada distinta");need(!old.literal||!r.literal||old.literal===r.literal,"Traducciones distintas; no se sobrescribirá");
   const refs={...old.references};for(const [c,m] of Object.entries(r.references)){need(!refs[c]||JSON.stringify(refs[c])===JSON.stringify(m),"Correspondencia distinta; requiere revisión");refs[c]=m}
   map.set(k,{...(old.literal?old:r),references:refs,reservation:old.reservation||r.reservation})
  }
  const result={schema:SCHEMA,rows:[...map.values()]};validate(result);return result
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
 async function verifyBooks(p,key,guard,D){const index=validate(p),r=await D.SNTO04.openReader(key,guard);try{for(const [k,rows] of index.groups){guard();const [ed,b]=k.split(":");bindBook(rows,await D.SNTO05.load(r,ed,b))}guard();return index}finally{r.close()}}
 async function seal(key,p){const b=encoder().encode(JSON.stringify(p));need(b.length<=MAX,"Paquete demasiado grande");const iv=crypto.getRandomValues(new Uint8Array(12));try{return new Uint8Array(await new Blob([iv,await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:aad()},key,b)]).arrayBuffer())}finally{b.fill(0)}}
 async function unseal(key,b){need(b instanceof Uint8Array&&b.length>=29&&b.length<=MAX+28,"Copia cifrada incompatible");const raw=new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv:b.subarray(0,12),additionalData:aad()},key,b.subarray(12)));try{const p=JSON.parse(decoder().decode(raw));validate(p);return p}finally{raw.fill(0)}}
 function db(){return new Promise((ok,no)=>{const r=indexedDB.open("sn-to-08-pilot-private-v1",1);r.onupgradeneeded=()=>r.result.createObjectStore("data");r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(Error("Almacenamiento de traducciones ocupado"))})}
 async function read(){const d=await db();try{return await new Promise((ok,no)=>{const q=d.transaction("data").objectStore("data").get("collection");q.onsuccess=()=>ok(q.result||null);q.onerror=()=>no(q.error)})}finally{d.close()}}
 async function save(expected,bytes,guard){const d=await db();try{await new Promise((ok,no)=>{const tx=d.transaction("data","readwrite"),s=tx.objectStore("data"),q=s.get("collection");tx.oncomplete=ok;tx.onabort=()=>no(Error("No se guardó: la copia cambió o falta espacio"));tx.onerror=()=>{};q.onsuccess=()=>{try{guard();need((q.result?.rev||null)===expected,"Copia local modificada");s.put({rev:crypto.randomUUID(),bytes},"collection")}catch{tx.abort()}}})}finally{d.close()}}
 async function local(key,guard){const x=await read();guard();if(!x)return null;const p=await unseal(key,x.bytes);guard();return {...x,package:p}}
 async function persist(key,old,p,guard,D){const v=await verifyBooks(p,key,guard,D),bytes=await seal(key,p);guard();await save(old?.rev||null,bytes,guard);const back=await local(key,guard);need(back&&JSON.stringify(back.package)===JSON.stringify(p),"La copia no se conservó");return {active:true,translated:v.translated,total:p.rows.length,bytes:back.bytes,package:p}}
 async function importFile(file,key,guard=guardNone,D=root){need(file&&file.size>0&&file.size<=MAX,"Selecciona el paquete JSON de traducciones");const incoming=JSON.parse(decoder().decode(await file.arrayBuffer())),old=await local(key,guard);return persist(key,old,merge(old?.package,incoming),guard,D)}
 async function recoverLatest(key,token,guard=guardNone,status=()=>{},D=root){need(token,"Utiliza la credencial de lectura de la biblioteca privada");const old=await local(key,guard),c=D.SNTO04Remote.pilotClient(token),a=await c.availability();if(!a.active)return {active:false};status("Recuperando traducciones privadas…");const b=new Uint8Array(await(await c.download(()=>guard(),a.commit)).arrayBuffer());return persist(key,old,merge(old?.package,await unseal(key,b)),guard,D)}
 async function restore(key,token,guard=guardNone,status=()=>{},D=root){const old=await local(key,guard);if(old)return {active:true,translated:validate(old.package).translated,total:old.package.rows.length};if(!token)return {active:false};return recoverLatest(key,token,guard,status,D)}
 async function publish(key,token,guard=guardNone,status=()=>{},D=root){
  const old=await local(key,guard);need(old,"Importa primero las traducciones");const c=D.SNTO04Remote.pilotClient(token),a=await c.availability();let p=old.package;
  if(a.active){const b=new Uint8Array(await(await c.download(()=>guard(),a.commit)).arrayBuffer());p=merge(p,await unseal(key,b))}
  const stored=JSON.stringify(p)===JSON.stringify(old.package)?{bytes:old.bytes,translated:validate(p).translated,total:p.rows.length}:await persist(key,old,p,guard,D);
  guard();await c.publish(new Blob([stored.bytes]),(n,m)=>{guard();status("Guardando traducciones cifradas "+n+" / "+m)},status,a.active?a.commit:null);
  const current=await c.availability(),b=new Uint8Array(await(await c.download(()=>guard(),current.commit)).arrayBuffer());need(await D.SNTO04.sha(b)===await D.SNTO04.sha(stored.bytes),"Huella remota distinta");await unseal(key,b);guard();return {...stored,active:true,commit:current.commit}
 }
 function createView({run,getKey,guard,loadBible}){
  const node=(tag,t)=>{const x=document.createElement(tag);if(t!==undefined)x.textContent=t;return x},controls=node("div");controls.className="to08Controls fields";controls.hidden=true;const notice=node("p");notice.className="session-note";notice.hidden=true;document.getElementById("to05Output").before(controls,notice);
  const boxes={},selects={};for(const [id,label,choices] of [["literal","Traducción literal",null],["formal","Referencia formal",["NBLA","LBLA"]],["context","Comprensión contextual",["NTV","NVI","DHH94I","TLA"]]]){
   const wrap=node("div"),l=node("label"),i=node("input");i.type="checkbox";i.checked=true;l.append(i,document.createTextNode(" "+label));wrap.append(l);boxes[id]=i;
   if(choices){const s=node("select");s.setAttribute("aria-label",label);for(const c of choices)s.append(new Option(c==="DHH94I"?"DHH":c,c));wrap.append(s);selects[id]=s}controls.append(wrap)
  }
  let index=null,loaded=false,ctx=null,generation=0,cacheBook=null;const referenceCache=new Map();
  function clearContext(){generation++;ctx=null;controls.hidden=true;notice.hidden=true;notice.replaceChildren()}
  function clear(){clearContext();index=null;loaded=false;cacheBook=null;referenceCache.clear()}
  function paragraph(el,label,value,note){const block=node("div");block.className="to08Layer";block.append(node("small",label),node("p",value));if(note)block.append(node("small",note));el.append(block)}
  async function refresh(){
   const c=ctx,g=++generation;if(!c)return;const valid=()=>{guard();need(ctx===c&&g===generation,"Lectura sustituida")};
   try{
    valid();if(!loaded||!index){const stored=await local(getKey(),valid);index=stored?validate(stored.package):null;loaded=true}
    valid();notice.hidden=true;notice.replaceChildren();const list=index?.groups.get(c.edition+":"+c.book);controls.hidden=c.edition!=="TAHOT"&&!list;if(controls.hidden)return;
    if(!index){notice.hidden=false;const link=node("a","Recuperar traducciones");link.href="dispositivos/central/?destino=biblia#pilotPanel";notice.replaceChildren(document.createTextNode("El complemento español no está instalado en este dispositivo. "),link);return}
    let bound=null,problem=false;if(list)try{bound=bindBook(list,c.data)}catch{problem=true}
    if(cacheBook!==c.book){referenceCache.clear();cacheBook=c.book}
    const selected={};for(const id of ["formal","context"])if(boxes[id].checked&&bound){const code=selects[id].value;try{if(!referenceCache.has(code)){const v=await loadBible(code);valid();const b=v.data.index.books[c.book];if(b)referenceCache.set(code,{data:{index:{books:{[c.book]:{...b,position:0}}},raw:{books:[v.data.raw.books[b.position]]}}})}selected[id]=referenceCache.get(code)||null}catch{selected[id]=null}valid()}
    for(let i=0;i<c.rows.length;i++){const row=c.rows[i],el=c.items[i];el.querySelector(".to08Layers")?.remove();const layer=node("div");layer.className="to08Layers";el.append(layer);const r=bound?.get(c.book+"."+row.chapter+"."+row.verse);
     if(boxes.literal.checked)paragraph(layer,"Traducción literal · Scriptura Nexus",r?.literal||(problem?"Correspondencia pendiente de comprobación":list?"Traducción literal pendiente":"Libro aún no incorporado al complemento"),r?.literal?"Traducción de trabajo pendiente de revisión especializada humana."+(r.reservation?" Reserva textual.":""):problem?"Correspondencia con el original pendiente de comprobación.":null);
     for(const [id,label] of [["formal","Referencia formal"],["context","Comprensión contextual"]])if(boxes[id].checked){const code=selects[id].value,m=r?.references[code],data=selected[id]?.data,t=m&&data?targetTexts(code,m,data,root.SNPBibleCore):null;let note=null;if(t)note=m.semantic_reviewed?"Correspondencia revisada":m.status==="EXACTA_DOCUMENTADA"?"Correspondencia estructural documentada; revisión semántica pendiente.":m.status==="AGRUPADA"||m.status==="DIVIDIDA"?"Segmento agrupado o dividido; revisión semántica pendiente.":"Correspondencia numérica pendiente de validación.";paragraph(layer,(code==="DHH94I"?"DHH":code)+" · "+label,t?t.join("\n"):"Referencia aún no comprobada",note)}
    }
   }catch(e){if(ctx===c&&g===generation&&c.edition==="TAHOT"){controls.hidden=false;for(const el of c.items){el.querySelector(".to08Layers")?.remove();const l=node("div");l.className="to08Layers";paragraph(l,"Traducción literal","No disponible en este dispositivo");el.append(l)}}}
  }
  for(const e of [...Object.values(boxes),...Object.values(selects)])e.onchange=()=>run(refresh);
  async function show(c){clearContext();ctx=c;await refresh()}
  return {show,clear,clearContext}
 }
 return {SCHEMA,validate,bindBook,merge,targetTexts,seal,unseal,importFile,restore,recoverLatest,publish,createView};
})(root);if(typeof module==="object"&&module.exports)module.exports=api;else root.SNTO08Pilot=api})(globalThis);
