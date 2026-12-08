"use strict";
(function(root){
const PINS=Object.freeze({"HECHOS":{"n":4478,"version":"58d207e6c9a15c1b993363f5fd1a8cc4b856978ebda981df111fe76abfc6c695","bytes":966980,"sha":"69e47427b1bc1521c0e9a4d76a3c3a12924fae0fae77e6ec0504245026621625","source":"435437c0b3d081e7804aa5efee201a96184513ee26f7415120e8f4eda099ff5e","structure":"625bdb407ed41a0dcb1ab2af19c6809ab41543ccbebe0a9e85814cc64dabc7ff","reference":"6a41ac03bf070f4ee239ef27372f3643a2bf4142acdedb42aa5656978335d86f"}});
const COUNTS=Object.freeze({overview:16,people:4,chronology:7,literature:4,context:12,languages:6,sources:8,coverage:6});
const TOPICS=Object.freeze(["overview","people","chronology","literature","context","languages","sources","coverage"]);
const safeError=e=>/^(http_[0-9]{3}|session_changed|not_available|unknown_topic|invalid_overview|invalid_source_slice|gospel_provenance_pin|gospel_category_pin|acts_provenance_pin|acts_category_pin|missing_category|wrong_category|invalid_kind|invalid_coverage(?:_ids|_overlap|_sum)?|response_limit(?:_or_session)?|render_mismatch|metadata_mismatch)$/.test(e?.message||"")?e.message:"request_or_render_failed";
function validateMetadata(rows,owner){
 if(!Array.isArray(rows)||rows.length!==1)throw Error("metadata_mismatch");
 const ids=new Set();
 for(const row of rows){
  const p=PINS[row.identity];
  if(!p||ids.has(row.identity)||row.owner_id!==owner||row.source_sha256!==p.source||row.structure_sha256!==p.structure||row.reference_sha256!==p.reference||row.rd_pending_preserved!==28||row.version_id!==p.version||row.export_sha256!==p.sha||row.size_bytes!==p.bytes||row.candidate_count!==p.n||row.evaluations!==p.n*10||row.product_count!==22||row.edition_count!==10||row.state!=="conserved_experimental"||row.active!==false||row.approved!==false||row.production_authorized!==false||row.production_writes!==0)throw Error("metadata_mismatch");
  ids.add(row.identity);
 }
 return true;
}
async function metadata(client,owner){
 const r=await client.from("snp_w33f6_owner_exports").select("owner_id,identity,version_id,source_sha256,structure_sha256,reference_sha256,rd_pending_preserved,export_sha256,size_bytes,candidate_count,evaluations,product_count,edition_count,state,active,approved,production_authorized,production_writes").eq("owner_id",owner);
 if(r.error)throw Error("metadata_mismatch");
 return validateMetadata(r.data,owner);
}
function renderCheck(doc,api,q,topic){
 const target=doc.createElement("div");
 api.display(doc,target,q,topic);
 const sections=target.querySelectorAll(".master-section").length;
 if(sections!==q.sections_returned||!target.querySelector(".master-provenance")||!target.textContent.trim())throw Error("render_mismatch");
 return sections;
}
async function run({client,owner,current,api,doc,fetcher=root.fetch,crypto=root.crypto,onProgress=()=>{},checkMetadata=metadata,checkRender=renderCheck}){
 if(!current())throw Error("session_changed");
 let meta=false;
 try{meta=await checkMetadata(client,owner)===true}catch{}
 if(!current())throw Error("session_changed");
 const routes=[];
 for(const identity of Object.keys(PINS))for(const topic of TOPICS){
  if(!current())throw Error("session_changed");
  try{
   const q=await api.request(client,identity,owner,current,fetcher,crypto,topic);
   if(!current())throw Error("session_changed");
   const rendered=checkRender(doc,api,q,topic);
   if(q.identity!==identity||q.source_sha256!==PINS[identity].source||q.sections_total!==57||q.sections_returned!==COUNTS[topic]||!Number.isSafeInteger(rendered)||rendered!==q.sections_returned||q.semantic_approval!==false||q.active!==false||q.production_authorized!==false||q.production_writes!==0)throw Error("render_mismatch");
   routes.push({identity,topic,status:"passed",source_sha256:q.source_sha256,sections_total:q.sections_total,sections_returned:q.sections_returned,rendered_sections:rendered,active:false,semantic_approval:false});
  }catch(e){if(!current())throw Error("session_changed");routes.push({identity,topic,status:"failed",error:safeError(e)})}
  onProgress(routes.slice(),meta);
 }
 const passed=routes.filter(x=>x.status==="passed").length;
 return {schema:"snp-w33f66-owner-runtime-v1",stage:"W3.3F.6.6",metadata_verified:meta,expected_routes:8,passed,failed:8-passed,complete:meta&&passed===8,routes,render_check:"detached_dom_same_production_renderer",visual_acceptance:false,semantic_approval:false,active:false,production_authorized:false,production_writes:0};
}
function mount(client){
 const doc=root.document,$=id=>doc.getElementById(id),start=$("actsAcceptanceRun"),save=$("actsAcceptanceExport"),status=$("actsAcceptanceStatus"),rows=$("actsAcceptanceRows");
 let user=null,epoch=0,busy=false,report=null;
 const sync=()=>{start.disabled=!user||busy;save.disabled=!user||busy||!report};
 function show(items,meta){
  rows.replaceChildren();
  for(const x of items){const li=doc.createElement("li");li.textContent=x.identity+" · "+x.topic+" · "+(x.status==="passed"?"Conforme ("+x.rendered_sections+" secciones)":x.error);rows.append(li)}
  status.textContent=items.length+"/8 consultas · "+items.filter(x=>x.status==="passed").length+" conformes · metadatos "+(meta?"conformes":"no verificados")+".";
 }
 start.addEventListener("click",async()=>{
  if(!user||busy)return;const owner=user.id,e=++epoch,current=()=>e===epoch&&user?.id===owner;
  busy=true;report=null;rows.replaceChildren();status.textContent="Comprobando el registro privado de Hechos…";sync();
  const fetcher=async(url,opts)=>{const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),45000);try{const res=await root.fetch(url,{...opts,signal:controller.signal});return res}finally{clearTimeout(timer)}};
  try{
   const result=await run({client,owner,current,api:root.SNPPrivateOverview,doc,fetcher,onProgress:show});
   if(!current())return;report=result;status.textContent=(result.complete?"8/8 consultas y 1/1 registro privado conforme.":"Verificación con incidencias.")+" Exporta el informe. La aceptación visual es independiente.";
  }catch{if(current())status.textContent="Verificación interrumpida. Inicia sesión o vuelve a ejecutar."}
  finally{if(current()){busy=false;sync()}}
 });
 save.addEventListener("click",()=>{if(!user||busy||!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:"application/json"}));const a=doc.createElement("a");a.href=url;a.download="SN_W33F66_verificacion_hechos.json";doc.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)});
 sync();
 return{setUser(next){if(next?.id===user?.id)return;epoch++;user=next||null;busy=false;report=null;rows.replaceChildren();status.textContent=user?"Consulta de solo lectura. No vuelve a procesar los maestros.":"Inicia sesión.";sync()}};
}
const api={PINS,COUNTS,TOPICS,validateMetadata,metadata,renderCheck,run,mount};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.mountSNPActsAcceptance=mount;
})(typeof window!=="undefined"?window:globalThis);
