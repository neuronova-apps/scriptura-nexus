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
 {table:"snp_w33f6_owner_exports",group:"HECHOS_EXPANSION_CRISTIANA",identities:["HECHOS"],state:true,approved:true}
];
const legacy={"86f3b9e5b6e1a7174fdaafc1e10f5e55f3d63535934f769d873084124a75415e":"GENESIS","6b9f6d3752af8468ed037cbeded1f226d2ef96053322ebb159221c12e7e6717":"PENTATEUCO"};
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
function mount(client,openBook){
 const doc=root.document,$=id=>doc.getElementById(id),panel=$("visualLibrary");
 if(!panel)return {setUser(){}};
 const group=$("visualGroup"),search=$("visualSearch"),cards=$("visualCards"),detail=$("visualDetail"),summary=$("visualSummary"),status=$("visualStatus"),refresh=$("visualRefresh");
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
    detail.append(el("p","Consulta preliminar disponible · v1.2.2","visual-state"),el("p","19 secciones · 31 catálogos · 666 registros · 25 itinerarios · 111 menciones y escalas. Dictamen B provisional. Conserva las reservas documentales; no acredita conservación experimental privada ni aprobación definitiva."));
    const link=el("a","Consultar Hechos y expansión cristiana","upload-submit");link.href="../recursos/hechos-expansion-cristiana/";link.style.display="inline-block";detail.append(link);
    const close=el("button","Cerrar ficha","signout-button");close.type="button";close.addEventListener("click",()=>{selected=null;showDetail()});detail.append(close);return;
  }
  detail.append(el("p",label(r),"visual-state"));
  if(m)detail.append(el("p",format(m.mentions)+" menciones · "+format(m.evaluations)+" evaluaciones. Resultado experimental, inactivo; no implica aprobación semántica."));
  else detail.append(el("p","El catálogo no acredita todavía una versión conservada de este recurso."));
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
  summary.textContent="66 libros · 10 recursos transversales · "+enabled+" maestros con consulta documental disponible · "+preliminaryCount+" consulta preliminar web · "+(data.records.length-enabled-preliminaryCount)+" pendientes"+(meta?" · "+meta.byId.size+" registros experimentales conservados en tu sesión":"");
  $("visualCount").textContent=list.length+" recursos"+(search.value.trim()?" · búsqueda en todo el catálogo":"");
  for(const r of list){const button=el("button",undefined,"visual-card");button.type="button";button.append(el("span",r.kind==="book"?"Libro "+r.position:"Bloque transversal","visual-kind"),el("strong",r.name),el("span",preview(r)?"Consulta preliminar disponible":available(r)?"Consulta documental disponible":"Maestro pendiente","visual-state"));button.addEventListener("click",()=>{selected=r;showDetail();detail.scrollIntoView({block:"nearest"})});cards.append(button)}
  if(!list.length)cards.append(el("p","No se encontraron recursos."));
  if(selected&&!list.includes(selected))selected=null;showDetail();
 }
 async function load(){
  if(!user||busy)return;const e=epoch,owner=user.id;busy=true;refresh.disabled=true;status.textContent="Consultando metadatos privados…";
  try{const result=await readMetadata(client,owner);if(e!==epoch||user?.id!==owner)return;meta=reconcile(result,owner);status.textContent=meta.failed.size||meta.invalid.size?"Algunos registros no pudieron verificarse. Revisa la conexión o vuelve a consultar.":"Metadatos consultados. No se descargaron originales.";}
  catch{if(e===epoch){meta=null;status.textContent="No fue posible comprobar la conservación."}}
  finally{if(e===epoch){busy=false;refresh.disabled=false;render()}}
 }
 const all=el("option","Todos los grupos");all.value="all";group.append(all);
 for(const g of data.groups){const o=el("option",g.testament+" · "+g.name);o.value=g.id;group.append(o)}
 group.value="PENTATEUCO";
 group.addEventListener("change",()=>{search.value="";selected=null;render()});
 search.addEventListener("input",()=>{selected=null;render()});refresh.addEventListener("click",load);
 return {setUser(next){if(next?.id===user?.id)return;epoch++;user=next||null;busy=false;meta=null;selected=null;search.value="";group.value="PENTATEUCO";status.textContent="";cards.replaceChildren();detail.replaceChildren();detail.hidden=true;summary.textContent="";$("visualCount").textContent="";panel.hidden=!user;refresh.disabled=!user;if(user){render();load()}}};
}
const api={filterCatalog,reconcile,readMetadata,sources,mount,data};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.mountSNPVisualLibrary=mount;
})(typeof window!=="undefined"?window:globalThis);
