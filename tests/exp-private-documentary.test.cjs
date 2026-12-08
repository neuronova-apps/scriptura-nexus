const test=require("node:test"),assert=require("node:assert/strict");
const {webcrypto}=require("node:crypto");
const api=require("../gestion-documental/visual-library.js");
test("EXP private thematic queries require correct identity, preliminary status and slice hashes",async()=>{
 const topic="overview",sections=[];
 for(const number of api.PRIVATE_EXP.groups[topic]){
  const markdown="fragment "+number,bytes=new TextEncoder().encode(markdown);
  const sha256=Buffer.from(await webcrypto.subtle.digest("SHA-256",bytes)).toString("hex");
  sections.push({number,title:"test",markdown,byte_start:number*20,byte_end:number*20+bytes.length,sha256});
 }
 const q={schema:"snp-exp-preliminary-v1",identity:"HECHOS_EXPANSION_CRISTIANA",topic,source_sha256:api.PRIVATE_EXP.sha,source_bytes:api.PRIVATE_EXP.bytes,source_version:"1.2.2",review_verdict:"B_provisional",scope:"private_documentary_read_only",sections_total:20,semantic_approval:false,experimental_preparation_eligible:false,active:false,production_authorized:false,production_writes:0,sections};
 assert.equal((await api.verifyPrivateExp(q,topic,webcrypto)).length,3);
 await assert.rejects(api.verifyPrivateExp({...q,active:true},topic,webcrypto),/exp_private_metadata/);
 await assert.rejects(api.verifyPrivateExp({...q,sections:[{...sections[0],sha256:"0".repeat(64)},...sections.slice(1)]},topic,webcrypto),/exp_private_hash/);
});
test("EXP private request fails closed without matching owner session",async()=>{
 const client={auth:{getSession:async()=>({data:{session:{user:{id:"another"},access_token:"test"}}})}};
 await assert.rejects(api.requestPrivateExp(client,"owner",()=>true,"overview",()=>{throw Error("unexpected_network")},webcrypto),/session_changed/);
});
