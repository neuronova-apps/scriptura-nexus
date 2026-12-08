"use strict";
(function(root){
const PINS=Object.freeze({
 MATEO:{n:4479,version:"f51beb5b3fa507661d00af60d7e4203f09d8760898863bf20fb55277a9e81c49",bytes:976647,sha:"34c29e091c74297152fb70036ea03b997148eb121827621dbf1807f3c4ea82e5"},
 MARCOS:{n:3305,version:"3333b77b1da7e1f5f6711bdcbfbe05c1b69a8c5687c7a2c052058b5bb3eaee01",bytes:805846,sha:"bdc12eb3ed727c43db69800effe56dfb1bbb41471fbc55906cbcb82e4060b52e"},
 JUAN:{n:4001,version:"016332a273c7e9f83b670c6dd962def12ade3ecc9bc260888c6ca5a9fc5aceef",bytes:888045,sha:"dd4dac736d46593f191b17bac71539df567d79ae8c8f78929541053ea910d7c1"},
 EVANGELIOS:{n:1936,version:"3f92f201e48a39545bcbb794177be02a2f8dca20e1c4b1dc3c17c338741e7c4c",bytes:739521,sha:"64e68030c2ef3fa3911ccdd294bf1b2c2f0ed676b136d02beef8142b7d9eda7c"}
});
const TOPICS=Object.freeze(["overview","people","chronology","literature","context","languages","sources","coverage"]);
const safeError=e=>/^(http_[0-9]{3}|session_changed|not_available|unknown_topic|invalid_overview|invalid_source_slice|gospel_provenance_pin|gospel_category_pin|missing_category|wrong_category|invalid_kind|invalid_coverage(?:_ids|_overlap|_sum)?|response_limit(?:_or_session)?|render_mismatch|metadata_mismatch)$/.test(e?.message||"")?e.message:"request_or_render_failed";
function validateMetadata(rows,owner){
 if(!Array.isArray(rows)||rows.length!==4)throw Error("metadata_mismatch");
 const ids=new Set();
 for(const row of rows){
  const p=PINS[row.identity];
  if(!p||ids.has(row.identity)||row.owner_id!==owner||row.version_id!==p.version||row.export_sha256!==p.sha||row.size_bytes!==p.bytes||row.candidate_count!==p.n||row.evaluations!==p.n*10||row.product_count!==22||row.edition_count!==10||row.state!=="conserved_experimental"||row.active!==false||row.approved!==false||row.production_authorized!==false||row.production_writes!==0)throw Error("metadata_mismatch");
  ids.add(row.identity);
 }
 return true;
}
async function metadata(client,owner){
 const r=await client.from("snp_w33f5_owner_exports").select("owner_id,identity,version_id,export_sha256,size_bytes,candidate_count,evaluations,product_count,edition_count,state,active,approved,production_authorized,production_writes").eq("owner_id",owner);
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
   if(!Number.isSafeInteger(rendered)||rendered!==q.sections_returned||q.semantic_approval!==false||q.active!==false||q.production_authorized!==false||q.production_writes!==0)throw Error("render_mismatch");
   routes.push({identity,topic,status:"passed",source_sha256:q.source_sha256,sections_total:q.sections_total,sections_returned:q.sections_returned,rendered_sections:rendered,active:false,semantic_approval:false});
  }catch(e){if(!current())throw Error("session_changed");routes.push({identity,topic,status:"failed",error:safeError(e)})}
  onProgress(routes.slice(),meta);
 }
 const passed=routes.filter(x=>x.status==="passed").length;
 return {schema:"snp-w33f56-owner-runtime-v1",stage:"W3.3F.5.6",metadata_verified:meta,expected_routes:32,passed,failed:32-passed,complete:meta&&passed===32,routes,render_check:"detached_dom_same_production_renderer",visual_acceptance:false,semantic_approval:false,active:false,production_authorized:false,production_writes:0};
}
function mount(client){
 const doc=root.document,$=id=>doc.getElementById(id),start=$("gospelAcceptanceRun"),save=$("gospelAcceptanceExport"),status=$("gospelAcceptanceStatus"),rows=$("gospelAcceptanceRows");
 let user=null,epoch=0,busy=false,report=null;
 const sync=()=>{start.disabled=!user||busy;save.disabled=!user||busy||!report};
 function show(items,meta){
  rows.replaceChildren();
  for(const x of items){const li=doc.createElement("li");li.textContent=x.identity+" · "+x.topic+" · "+(x.status==="passed"?"Conforme ("+x.rendered_sections+" secciones)":x.error);rows.append(li)}
  status.textContent=items.length+"/32 consultas · "+items.filter(x=>x.status==="passed").length+" conformes · metadatos "+(meta?"conformes":"no verificados")+".";
 }
 start.addEventListener("click",async()=>{
  if(!user||busy)return;const owner=user.id,e=++epoch,current=()=>e===epoch&&user?.id===owner;
  busy=true;report=null;rows.replaceChildren();status.textContent="Comprobando los cuatro registros privados…";sync();
  const fetcher=async(url,opts)=>{const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),45000);try{const res=await root.fetch(url,{...opts,signal:controller.signal});return res}finally{clearTimeout(timer)}};
  try{
   const result=await run({client,owner,current,api:root.SNPPrivateOverview,doc,fetcher,onProgress:show});
   if(!current())return;report=result;status.textContent=(result.complete?"32/32 consultas y 4/4 metadatos conformes.":"Verificación con incidencias.")+" Exporta el informe. La aceptación visual es independiente.";
  }catch{if(current())status.textContent="Verificación interrumpida. Inicia sesión o vuelve a ejecutar."}
  finally{if(current()){busy=false;sync()}}
 });
 save.addEventListener("click",()=>{if(!user||busy||!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:"application/json"}));const a=doc.createElement("a");a.href=url;a.download="SN_W33F56_verificacion_evangelios.json";doc.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)});
 sync();
 return{setUser(next){if(next?.id===user?.id)return;epoch++;user=next||null;busy=false;report=null;rows.replaceChildren();status.textContent=user?"Consulta de solo lectura. No vuelve a procesar los maestros.":"Inicia sesión.";sync()}};
}
const api={PINS,TOPICS,validateMetadata,metadata,renderCheck,run,mount};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.mountSNPGospelAcceptance=mount;
})(typeof window!=="undefined"?window:globalThis);
