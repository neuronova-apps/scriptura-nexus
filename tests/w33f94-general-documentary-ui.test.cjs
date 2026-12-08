const test=require("node:test"),assert=require("node:assert/strict"),{webcrypto}=require("node:crypto");
const api=require("../gestion-documental/private-master-overview.js"),lib=require("../gestion-documental/visual-library.js");
test("8 general epistles resources and 64 topics integrated with archive metadata pins",()=>{
 assert.equal(Object.keys(api.GENERAL_PINS).length,8);assert.equal(api.IDS.size,73);
 assert.equal(Object.values(api.GENERAL_PINS).reduce((n,p)=>n+Object.keys(p.topics).length,0),64);
 const res=lib.sources.map(()=>({data:[]})),i=lib.sources.findIndex(s=>s.table==="snp_w33f9_owner_exports");
 res[i].data=Object.entries(lib.generalPins).map(([identity,p])=>({identity,owner_id:"owner",version_id:p.version,candidate_count:p.n,evaluations:p.n*10,active:false,approved:false,production_authorized:false,state:"conserved_experimental"}));
 assert.equal(lib.reconcile(res,"owner").byId.size,8);
 res[i].data[0].version_id="0".repeat(64);assert.equal(lib.reconcile(res,"owner").invalid.size,1);
});
test("all general epistles provenance pins validate synthetic fragments and reject tampering",async()=>{
 for(const [identity,p] of Object.entries(api.GENERAL_PINS)){
  for(const topic of Object.keys(api.topics).filter(x=>x!=="coverage")){
   const sections=[];let i=0;
   for(const [category,n] of Object.entries(p.categories[topic]))for(let k=0;k<n;k++){
    const markdown="x";sections.push({id:i+1,category,markdown,title_raw:"## "+category,byte_start:i,byte_end:i+1,line_start:i+1,line_end:i+1,sha256:await api.digest(markdown,webcrypto)});i++;
   }
   const q={schema:api.topics[topic].schema,identity,kind:p.kind,source_sha256:p.sha,source_bytes:p.bytes,source_version:p.version,source_name:p.file,observed_version:[p.version],current_structure_sha256:p.currentStructure,previous_structure_sha256:p.previousStructure,canonical_structure_sha256:p.canonicalStructure,adapter_version:"w3.3a.1",conservation_evidence:"W3.3F.9.3",archive_version_id:p.archiveVersion,archive_export_sha256:p.exportSha,complementary_matrices_processed:false,sections,sections_total:p.sections,sections_returned:p.topics[topic],semantic_approval:false,active:false,production_authorized:false,production_writes:0,scope:"private_documentary_read_only"};
   await api.validate(q,identity,webcrypto,topic);
   await assert.rejects(api.validate({...q,archive_version_id:"0".repeat(64)},identity,webcrypto,topic),/general_provenance_pin/);
  }
 }
});

test("catalog and documentary scope",()=>{assert.equal(Object.values(api.GENERAL_PINS).reduce((n,p)=>n+p.bytes,0),783554);assert.equal(Object.values(api.GENERAL_PINS).reduce((n,p)=>n+p.sections,0),445);assert.equal(lib.filterCatalog("EPISTOLAS_GENERALES","").length,8);assert.ok(!api.IDS.has("EGEN"));assert.ok(!api.IDS.has("APOCALIPSIS"));});
