"use strict";
(function(root){
const data=typeof module!=="undefined"&&module.exports?require("./visual-catalog-data.js"):root.SNPVisualCatalog;
const sources=[
 {table:"snp_pilot_versions",kind:"legacy",state:true},
 {table:"snp_pentateuch_pilot_exports",group:"PENTATEUCO"},
 {table:"snp_historical_pilot_exports",group:"HISTORICOS",state:true},
 {table:"snp_w33e393_owner_exports",group:"POETICOS_SAPIENCIALES",state:true,approved:true},
 {table:"snp_lucas_pilot_exports",kind:"lucas",state:true},
 {table:"snp_w33f35_owner_exports",group:"PROFETAS_MAYORES",state:true,approved:true},
 {table:"snp_w33f44_owner_exports",group:"PROFETAS_MENORES",state:true,approved:true},
 {table:"snp_w33f5_owner_exports",group:"EVANGELIOS",identities:["MATEO","MARCOS","JUAN","EVANGELIOS"],state:true,approved:true},
 {table:"snp_w33f6_owner_exports",group:"HECHOS_EXPANSION_CRISTIANA",identities:["HECHOS"],state:true,approved:true},
 {table:"snp_w33f7_owner_exports",group:"EPISTOLAS_PAULINAS",identities:["ROMANOS","1_CORINTIOS","2_CORINTIOS","GALATAS","EFESIOS","FILIPENSES","COLOSENSES","1_TESALONICENSES","2_TESALONICENSES","1_TIMOTEO","2_TIMOTEO","TITO","FILEMON","EPISTOLAS_PAULINAS"],state:true,approved:true},
 {table:"snp_w33f8_owner_exports",group:"HEBREOS_RELACIONES_SACERDOTALES",identities:["HEBREOS"],state:true,approved:true},
 {table:"snp_w33f9_owner_exports",group:"EPISTOLAS_GENERALES",identities:["1_JUAN","1_PEDRO","2_JUAN","2_PEDRO","3_JUAN","EPISTOLAS_GENERALES","JUDAS","SANTIAGO"],state:true,approved:true},
 {table:"snp_w33f10_owner_exports",group:"APOCALIPSIS",identities:["APOCALIPSIS"],state:true,approved:true}
];
const paulinePins=Object.freeze({"ROMANOS":{"version":"68f7b7f1e5ceeac616e5c0ffa2f490764b5816c2fa20cbad46a64b4eca84660c","n":2485},"1_CORINTIOS":{"version":"62faf263e41bee51228cf4d372c38b09995ad17f3976fb594f1d732bdb79e02a","n":2779},"2_CORINTIOS":{"version":"d81b8ad9ea01d6f641b713d733f36e405d3288d3cdeffb39e4f6b52ff36c39cc","n":1498},"GALATAS":{"version":"fc8e704e752f07b5394ef75614a4bf7d0e393642fcfb0ab3c3b07290c084425c","n":1195},"EFESIOS":{"version":"01fa436ca3e29dce10c40888c5e015522459d284e06787d757147ebc8c560603","n":1234},"FILIPENSES":{"version":"a701b7785159e70d7ef6e3fa00adc82ca9bcdfa2e6c09c3a93d8413094e60ba8","n":1090},"COLOSENSES":{"version":"56aaff87da76ac0a75a006b5432684584c3aa2ce7f3288c07f68317d70b0a4cd","n":1158},"1_TESALONICENSES":{"version":"04813e93d73eea20c7c04429f5391ba59b3bf96ce5a8ff568f53117f959403b2","n":1080},"2_TESALONICENSES":{"version":"265ce3de2b98ba83555f98364ac90d9275aec411e01d2762fe0e9bf38c95f9df","n":822},"1_TIMOTEO":{"version":"6b38ffc3ffa16feddb9de1262153cf2be34d70720ef31fea345bd33c008a0e32","n":1188},"2_TIMOTEO":{"version":"322d1ae363c8e51480180d6d7f252382ef5365d12a3f7a7937a6fc0e8025f483","n":1041},"TITO":{"version":"09f4fd0d5b62812af7ab0c6f2931534137be51b8b093f11c9fd677db3e7ee271","n":811},"FILEMON":{"version":"9f2cd21e07207050f6e8e5dbd617d26317c2050682bb129e5fa87e8410dd3c4e","n":576},"EPISTOLAS_PAULINAS":{"version":"bfb2ef35028eaab8f0ef7e803aadbdea8ce0dbaee4d2dd300cf9538b0b59412b","n":10}});
const revelationPins=Object.freeze({APOCALIPSIS:{version:"75f7dfd8b2fbae76e315bf5061545ce2b96a84d4174a34fc02e38cdfa90baa71",n:2422}});
const generalPins=Object.freeze({"1_JUAN":{"version":"7e7b53c839a0b9470f17a36409c3427c1dfef67a9aedb0d10a1fb3ddb09ef166","n":1100},"1_PEDRO":{"version":"7a2a60f0db24307b43bcd9eabb3c9414580671413736fb7dba53edd74a85e453","n":1256},"2_JUAN":{"version":"d591e4696555d2be783bdf16f1300e232ffd6e64fb0e8b6a091cde4b6a01b657","n":447},"2_PEDRO":{"version":"80267ccc4bd90ff6b1d6e6f62a8196c0862613e455c4ccf1b96a7030a5ed9d08","n":1106},"3_JUAN":{"version":"b599461f3934e67097dc6888b0b902f624959d8bf526fc5970919c3110f70d05","n":549},"EPISTOLAS_GENERALES":{"version":"ea3a02efbf6ee4864b9e100acfaf8dd51d623103677e78834c476e293fea3529","n":1470},"JUDAS":{"version":"965345185cf45ee0855f714644e22fa28bf3817dc3f58a881dbcb8e2840e0ea1","n":404},"SANTIAGO":{"version":"b0729da8a8fe29590725064241e2bc7342fe2a0921662fdb274f388990c7da9b","n":1294}});
const hebrewsPins=Object.freeze({"HEBREOS":{"version":"33b2ef1d860d9c41a0e1c1f3b6db6ebc3908b6022fb8e67014ce42cd7e011d16","n":2159}});
const legacy={"86f3b9e5b6e1a7174fdaafc1e10f5e55f3d63535934f769d873084124a75415e":"GENESIS","6b9f6d3752af8468ed037cbedced1f226d2ef96053322ebb159221c12e7e6717":"PENTATEUCO"};
const lucas="2ec36be21b66e5f90fde9f99b65e44987ff03be093ce8beea90cbaa11bc65220";
const normalize=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
function filterCatalog(group,query){const q=normalize(query);return data.records.filter(r=>q?normalize(r.name+" "+r.identity.replaceAll("_"," ")+" "+(r.readerCode||"")+" "+data.groups.find(g=>g.id===r.group).name).includes(q):group==="all"||r.group===group)}
function reconcile(results,owner){
 const byId=new Map(),failed=new Set(),invalid=new Set();
 for(let i=0;i<sources.length;i++){
  const s=sources[i],res=results[i];
  const expected=data.records.filter(r=>s.identities?s.identities.includes(r.identity):s.group?r.group===s.group&&(s.group!=="PENTATEUCO"||!Object.values(legacy).includes(r.identity)):s.kind==="lucas"?r.identity==="LUCAS":Object.values(legacy).includes(r.identity));
  const belongs=new Set(expected.map(r=>r.identity));
  if(!res||res.error||!Array.isArray(res.data)){for(const id of belongs)failed.add(id);continue}
  for(const v of res.data){
   const id=s.kind==="legacy"?legacy[v.version_id]:s.kind==="lucas"?(v.version_id===lucas?"LUCAS":null):v.identity;
   if(!belongs.has(id))continue;
   if(v.owner_id!==owner||v.active!==false||v.production_authorized!==false||(s.state&&v.state!=="conserved_experimental")||(s.approved&&v.approved!==false)||!Number.isSafeInteger(v.candidate_count)||v.candidate_count<1||v.evaluations!==v.candidate_count*10||!/^[a-f0-9]{64}$/.test(v.version_id||"")||byId.has(id)){invalid.add(id);continue}
   if(id==="HECHOS"&&(v.version_id!=="58d207e6c9a15c1b993363f5fd1a8cc4b856978ebda981df111fe76abfc6c695"||v.candidate_count!==4478)){invalid.add(id);continue}
   if(Object.hasOwn(paulinePins,id)&&(v.version_id!==paulinePins[id].version||v.candidate_count!==paulinePins[id].n)){invalid.add(id);continue}
   if(Object.hasOwn(hebrewsPins,id)&&(v.version_id!==hebrewsPins[id].version||v.candidate_count!==hebrewsPins[id].n)){invalid.add(id);continue}
   if(Object.hasOwn(revelationPins,id)&&(v.version_id!==revelationPins[id].version||v.candidate_count!==revelationPins[id].n)){invalid.add(id);continue}
   if(Object.hasOwn(generalPins,id)&&(v.version_id!==generalPins[id].version||v.candidate_count!==generalPins[id].n)){invalid.add(id);continue}
   byId.set(id,{mentions:v.candidate_count,evaluations:v.evaluations});
  }
 }
 for(const id of invalid)byId.delete(id);
 return {byId,failed,invalid};
}
async function readMetadata(client,owner){
 return Promise.all(sources.map(async s=>{
  const fields=["owner_id","version_id","candidate_count","evaluations","active","production_authorized",...(s.group?["identity"]:[]),...(s.state?["state"]:[]),...(s.approved?["approved"]:[])].join(",");
  try{return await client.from(s.table).select(fields).eq("owner_id",owner)}catch{return {error:true}}
 }));
}

 // EXP uses the same topic selector and safe Markdown renderer as the private library.
 // Its authorized public preliminary source is not a private experimental export.
const EXP_SOURCE=Object.freeze({path:"../recursos/hechos-expansion-cristiana.md",blob:"74efa9d7ab67d419c891bd0be6bd438a02bfe3a6",bytes:114830,version:"1.2.2"});
const EXP_TOPICS=Object.freeze({"overview":[1],"people":[6],"chronology":[4,5],"literature":[3,8,13],"context":[7,9,10,11],"languages":[14,15],"sources":[2,16,18],"coverage":[12,17,19]});
function splitExp(raw){
 if(!/^---\r?\n/.test(raw)||!raw.includes("resource_id: SN-CTX-EXP-001")||!raw.includes("publication_status: preliminar_consulta"))throw Error("exp_metadata");
 const body=raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/,"");
 const heads=Array.from(body.matchAll(/^## (\d{2})\. (.+)$/gm));
 if(heads.length!==19||heads.some((h,i)=>Number(h[1])!==i+1))throw Error("exp_sections");
 const records=body.match(/^\|\s*EXP-[A-Z]+-\d{4}\s*\|/gm)||[];
 if(records.length!==666||(body.match(/^\|\s*EXP-STP-\d{4}\s*\|/gm)||[]).length!==111)throw Error("exp_records");
 return heads.map((h,i)=>({id:i+1,title:h[2],markdown:(i===0?body.slice(0,h.index):"")+body.slice(h.index,heads[i+1]?.index??body.length)}));
}
async function verifyExp(bytes,crypto=root.crypto){
 if(bytes.length!==EXP_SOURCE.bytes)throw Error("exp_size");
 const prefix=new TextEncoder().encode("blob "+bytes.length+"\0"),input=new Uint8Array(prefix.length+bytes.length);
 input.set(prefix);input.set(bytes,prefix.length);
 const sha=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-1",input)),n=>n.toString(16).padStart(2,"0")).join("");
 if(sha!==EXP_SOURCE.blob)throw Error("exp_blob");
 return splitExp(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
}
const PRIVATE_EXP=Object.freeze({sha:"c29e0542b4f51f3966474198a032c4145ff81bfc419edcf4702287ae9a66b8ae",bytes:114367,groups:Object.freeze({overview:[0,1,2],people:[6,7,10],chronology:[4,5],literature:[3,8,13],context:[9,11],languages:[14,15],sources:[16,18],coverage:[12,17,19]})});
async function verifyPrivateExp(q,topic,crypto=root.crypto){
 const ids=PRIVATE_EXP.groups[topic];
 if(!ids||q?.schema!=="snp-exp-preliminary-v1"||q.identity!=="HECHOS_EXPANSION_CRISTIANA"||q.topic!==topic||q.source_sha256!==PRIVATE_EXP.sha||q.source_bytes!==PRIVATE_EXP.bytes||q.source_version!=="1.2.2"||q.review_verdict!=="B_provisional"||q.scope!=="private_documentary_read_only"||q.sections_total!==20||q.semantic_approval!==false||q.experimental_preparation_eligible!==false||q.active!==false||q.production_authorized!==false||q.production_writes!==0||!Array.isArray(q.sections)||q.sections.length!==ids.length)throw Error("exp_private_metadata");
 const enc=new TextEncoder();
 for(let i=0;i<ids.length;i++){
  const s=q.sections[i];
  if(s.number!==ids[i]||typeof s.title!=="string"||typeof s.markdown!=="string"||!Number.isSafeInteger(s.byte_start)||!Number.isSafeInteger(s.byte_end)||s.byte_start<0||s.byte_end>PRIVATE_EXP.bytes||s.byte_end-s.byte_start!==enc.encode(s.markdown).length||!/^[a-f0-9]{64}$/.test(s.sha256||""))throw Error("exp_private_section");
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",enc.encode(s.markdown))),n=>n.toString(16).padStart(2,"0")).join("");
  if(hash!==s.sha256)throw Error("exp_private_hash");
 }
 return q.sections.map(s=>({id:s.number,title:s.title,markdown:s.markdown}));
}
async function requestPrivateExp(client,owner,current,topic,fetcher=root.fetch,crypto=root.crypto){
 const {data,error}=await client.auth.getSession();
 if(error||data?.session?.user?.id!==owner||!data.session.access_token||!current())throw Error("session_changed");
 const response=await fetcher("https://scriptura-nexus-worker.onrender.com/master-exp-"+topic,{method:"POST",headers:{Authorization:"Bearer "+data.session.access_token},credentials:"omit",cache:"no-store",redirect:"error"});
 if(!current()||!response.ok)throw Error("exp_private_http");
 if(Number(response.headers?.get("content-length")||0)>2097152)throw Error("exp_size");
 const raw=await response.text();if(new TextEncoder().encode(raw).length>2097152||!current())throw Error("exp_size");
 const sections=await verifyPrivateExp(JSON.parse(raw),topic,crypto);
 if(!current())throw Error("session_changed");
 return sections;
}
function attachExp(doc,container,current,topic,fetcher=root.fetch,crypto=root.crypto,client=null,owner=null){
 const api=root.SNPPrivateOverview,config=api.topics[topic],ids=client?PRIVATE_EXP.groups[topic]:EXP_TOPICS[topic];
 if(!config||!ids)throw Error("exp_topic");
 const make=(tag,text,cls)=>{const n=doc.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
 const button=make("button",config.button,"upload-submit");button.type="button";
 const status=make("p","","master-status");status.setAttribute("role","status");
 const area=make("div",undefined,"master-overview");container.append(button,status,area);
 let running=false,loaded=false;
 const valid=()=>current()&&container.isConnected;
 button.addEventListener("click",async()=>{
  if(!valid()||running)return;
  if(loaded){area.replaceChildren();loaded=false;button.textContent=config.button;status.textContent="";return;}
  running=true;button.disabled=true;status.textContent="Consultando el maestro preliminar…";
  try{
   let sections;
   if(client){sections=await requestPrivateExp(client,owner,valid,topic,fetcher,crypto);}
   else{
    const response=await fetcher(EXP_SOURCE.path,{cache:"no-store",credentials:"omit",redirect:"error"});
    if(!valid())return;
    if(!response.ok)throw Error("exp_http");
    const size=Number(response.headers?.get("content-length")||0);if(size>2097152)throw Error("exp_size");
    const buffer=await response.arrayBuffer();if(buffer.byteLength>2097152||!valid())throw Error("exp_size");
    sections=await verifyExp(new Uint8Array(buffer),crypto);
   }
   if(!valid())return;
   const info=make("div",undefined,"master-provenance");
   info.append(make("p","Documento: Hechos y expansión cristiana · Versión 1.2.2"),make("p",ids.filter(n=>n!==0).length+" de 19 secciones en este tema · 666 registros en el maestro"),make("p","Consulta documental preliminar autorizada. Maestro original conservado en el servicio documental; dictamen B provisional. No implica aprobación semántica ni conservación experimental privada.","master-warning"));
   area.append(info);
   for(const section of sections.filter(s=>ids.includes(s.id))){
    const fold=make("details",undefined,"master-topic");fold.open=true;fold.append(make("summary",section.title));
    const article=make("article",undefined,"master-section");article.append(api.renderMarkdown(doc,section.markdown));
    const original=make("details",undefined,"master-original");original.append(make("summary","Ver fragmento Markdown exacto"),make("pre",section.markdown));article.append(original);fold.append(article);area.append(fold);
   }
   loaded=true;button.textContent=config.hide;status.textContent="Fragmentos del maestro recuperados; identidad del archivo comprobada.";
  }catch(e){if(valid()){area.replaceChildren();status.textContent="No fue posible recuperar y comprobar el maestro preliminar. Vuelve a consultar.";}}
  finally{running=false;if(valid())button.disabled=false;}
 });
}

function mount(client,openBook){
 const doc=root.document,$=id=>doc.getElementById(id),panel=$("visualLibrary");
 if(!panel)return {setUser(){}};
 const group=$("visualGroup"),search=$("visualSearch"),cards=$("visualCards"),detail=$("visualDetail"),summary=$("visualSummary"),status=$("visualStatus"),refresh=$("visualRefresh"),technicalSummary=$("visualTechnicalSummary"),technicalStatus=$("visualTechnicalStatus");
 const el=(tag,t,cls)=>{const n=doc.createElement(tag);if(t!==undefined)n.textContent=t;if(cls)n.className=cls;return n};
 const format=n=>n.toLocaleString("es-PE");
 let user=null,epoch=0,busy=false,selected=null,meta=null,detailRevision=0;
 const preview=r=>r.identity==="HECHOS_EXPANSION_CRISTIANA";
 const available=r=>preview(r)||root.SNPPrivateOverview?.IDS.has(r.identity)===true;
 const label=r=>!meta?"Sin consultar":meta.invalid.has(r.identity)?"Revisión de registro":meta.failed.has(r.identity)?"No verificado":meta.byId.has(r.identity)?"Conservado":"Sin conservación registrada";
 function showDetail(){
  const revision=++detailRevision;
  detail.replaceChildren();detail.hidden=!selected;if(!selected)return;
  const r=selected,m=meta?.byId.get(r.identity);
  detail.append(el("h3",r.name),el("p",r.kind==="block"?"Recurso transversal":data.groups.find(g=>g.id===r.group).name+" · Libro "+r.position));
  if(preview(r)){
    detail.append(el("p","Consulta documental disponible · v1.2.2 preliminar","visual-state"),el("p","19 secciones · 31 catálogos · 666 registros · 25 itinerarios · 111 menciones y escalas. Dictamen B provisional. Conserva las reservas documentales; no acredita conservación experimental privada ni aprobación definitiva."));
    if(user){
      const owner=user.id,e=epoch,holder=el("div");detail.append(holder);
      const current=()=>epoch===e&&user?.id===owner&&selected===r&&detailRevision===revision;
      root.SNPPrivateOverview.attachIntegrated(doc,holder,(area,current,topic)=>attachExp(doc,area,current,topic,root.fetch,root.crypto,client,owner),current);
    }
    const close=el("button","Cerrar ficha","signout-button");close.type="button";close.addEventListener("click",()=>{selected=null;showDetail()});detail.append(close);return;
  }
  const conservation=el("details",undefined,"master-original");conservation.append(el("summary","Estado y conservación documental"),el("p",label(r),"visual-state"));
  if(m)conservation.append(el("p",format(m.mentions)+" menciones · "+format(m.evaluations)+" evaluaciones. Resultado experimental, inactivo; no implica aprobación semántica."));
  else conservation.append(el("p","El catálogo no acredita todavía una versión conservada de este recurso."));
  detail.append(conservation);
  if(available(r)&&user){
    const owner=user.id,e=epoch,holder=el("div");detail.append(holder);
    const current=()=>epoch===e&&user?.id===owner&&selected===r&&detailRevision===revision;
    // One topic at a time, explicitly requested; changing topic invalidates prior callbacks.
    root.SNPPrivateOverview.attachIntegrated(doc,holder,(area,current,topic)=>{
      switch(topic){
        case "overview":return root.SNPPrivateOverview.attach(doc,area,client,r.identity,owner,current);
        case "people":return root.SNPPrivateOverview.attach(doc,area,client,r.identity,owner,current,"people");
        case "chronology":return root.SNPPrivateOverview.attach(doc,area,client,r.identity,owner,current,"chronology");
        case "literature":return root.SNPPrivateOverview.attach(doc,area,client,r.identity,owner,current,"literature");
        case "context":return root.SNPPrivateOverview.attach(doc,area,client,r.identity,owner,current,"context");
        case "languages":return root.SNPPrivateOverview.attach(doc,area,client,r.identity,owner,current,"languages");
        case "sources":return root.SNPPrivateOverview.attach(doc,area,client,r.identity,owner,current,"sources");
        case "coverage":return root.SNPPrivateOverview.attach(doc,area,client,r.identity,owner,current,"coverage");
      }
    },current);
  }else detail.append(el("p",m?"Resultado experimental conservado; consulta temática del maestro pendiente de integración. El lector bíblico es independiente.":"Maestro pendiente de recuperación, conciliación y conservación para consulta privada. El acceso al lector bíblico es independiente."));
  if(r.kind==="book"){const button=el("button","Leer en la Biblia","upload-submit");button.type="button";button.addEventListener("click",async()=>{if(!user)return;const e=epoch;button.disabled=true;try{const ok=await openBook(r.readerCode);if(e===epoch&&user){if(ok){$("bibleLibrary").scrollIntoView({block:"start"})}else status.textContent="No se pudo abrir el libro. Revisa la edición o el estado del lector bíblico."}}catch{if(e===epoch&&user)status.textContent="No se pudo abrir el lector."}finally{if(e===epoch)button.disabled=false}});detail.append(button)}
  const close=el("button","Cerrar ficha","signout-button");close.type="button";close.addEventListener("click",()=>{selected=null;showDetail()});detail.append(close);
 }
 function render(){
  cards.replaceChildren();const list=filterCatalog(group.value,search.value);
  const enabled=data.records.filter(r=>available(r)&&!preview(r)).length;
  const preliminaryCount=data.records.filter(preview).length;
  summary.textContent="66 libros bíblicos y 10 recursos transversales";
  (technicalSummary||summary).textContent="66 libros · 10 recursos transversales · "+enabled+" maestros con consulta documental disponible · "+preliminaryCount+" maestro con consulta documental preliminar · "+(data.records.length-enabled-preliminaryCount)+" pendientes"+(meta?" · "+meta.byId.size+" registros experimentales conservados en tu sesión":"");
  $("visualCount").textContent=list.length+" recursos"+(search.value.trim()?" · búsqueda en todo el catálogo":"");
  for(const r of list){const button=el("button",undefined,"visual-card");button.type="button";button.append(el("span",r.kind==="book"?"Libro "+r.position:"Bloque transversal","visual-kind"),el("strong",r.name),el("span",preview(r)?"Consulta preliminar":available(r)?"":"Maestro pendiente","visual-state"));button.addEventListener("click",()=>{selected=r;showDetail();detail.scrollIntoView({block:"nearest"})});cards.append(button)}
  if(!list.length)cards.append(el("p","No se encontraron recursos."));
  if(selected&&!list.includes(selected))selected=null;showDetail();
 }
 async function load(){
  if(!user||busy)return;const e=epoch,owner=user.id;busy=true;refresh.disabled=true;status.textContent="Consultando metadatos privados…";
  try{const result=await readMetadata(client,owner);if(e!==epoch||user?.id!==owner)return;meta=reconcile(result,owner);status.textContent=meta.failed.size||meta.invalid.size?"Algunos registros no pudieron verificarse. Revisa la conexión o vuelve a consultar.":"";if(technicalStatus)technicalStatus.textContent=status.textContent||"Metadatos consultados. No se descargaron originales.";}
  catch{if(e===epoch){meta=null;status.textContent="No fue posible comprobar la conservación."}}
  finally{if(e===epoch){busy=false;refresh.disabled=false;render()}}
 }
 const all=el("option","Todos los grupos");all.value="all";group.append(all);
 for(const g of data.groups){const o=el("option",g.testament+" · "+g.name);o.value=g.id;group.append(o)}
 group.value="PENTATEUCO";
 group.addEventListener("change",()=>{search.value="";selected=null;render()});
 search.addEventListener("input",()=>{selected=null;render()});refresh.addEventListener("click",load);
 return {setUser(next){if(next?.id===user?.id)return;epoch++;user=next||null;busy=false;meta=null;selected=null;search.value="";group.value="PENTATEUCO";status.textContent="";cards.replaceChildren();detail.replaceChildren();detail.hidden=true;summary.textContent="";if(technicalSummary)technicalSummary.textContent="";if(technicalStatus)technicalStatus.textContent="";$("visualCount").textContent="";panel.hidden=!user;refresh.disabled=!user;if(user){render();load()}}};
}
const api={filterCatalog,reconcile,readMetadata,sources,mount,data,paulinePins,hebrewsPins,generalPins,revelationPins,EXP_SOURCE,EXP_TOPICS,splitExp,verifyExp,attachExp,PRIVATE_EXP,verifyPrivateExp,requestPrivateExp};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.mountSNPVisualLibrary=mount;
})(typeof window!=="undefined"?window:globalThis);
