const test=require("node:test"),assert=require("node:assert/strict"),crypto=require("node:crypto").webcrypto,fs=require("node:fs"),path=require("node:path");
const {IDS,topics,digest,validate,request}=require("../gestion-documental/private-master-overview.js");
const visual=fs.readFileSync(path.join(__dirname,"../gestion-documental/visual-library.js"),"utf8");
async function fixture(kind="book"){
 const sections=[];let offset=0;
 const categories=kind==="block"?["pactos","instituciones","culto","teologia","entorno_evidencias"]:["historico","arqueologia","teologia","pactos"];
 for(const [i,category] of categories.entries()){
  const markdown="## "+category+"\r\nHipótesis histórica · evidencia discutida · referencia original · ירושלים\r\n";
  const n=Buffer.byteLength(markdown);sections.push({id:i+1,category,title_raw:category,markdown,byte_start:offset,byte_end:offset+n,line_start:3*i+1,line_end:3*i+2,sha256:await digest(markdown,crypto)});offset+=n;
 }
 return {schema:"snp-w33f26-private-context-v1",identity:kind==="block"?"PENTATEUCO":"GENESIS",kind,source_sha256:"a".repeat(64),source_bytes:offset,source_version:"1.2.1",observed_version:["1.2.1"],sections_total:30,sections_returned:sections.length,sections,semantic_approval:false,active:false,production_authorized:false,production_writes:0,scope:"private_documentary_read_only"};
}
test("context topic handles books and transversal blocks separately",async()=>{for(const kind of ["book","block"]){const q=await fixture(kind);assert.equal(await validate(q,q.identity,crypto,"context"),q);await assert.rejects(validate(q,q.identity,crypto))}});
test("reject missing category, changed byte, approval, unrelated category and incorrect identity",async()=>{const q=await fixture();for(const change of [x=>{x.sections.pop();x.sections_returned--},x=>x.sections[0].markdown+="x",x=>x.semantic_approval=true,x=>x.sections[0].category="genealogias",x=>x.identity="JOB",x=>x.kind="block"]){const t=structuredClone(q);change(t);await assert.rejects(validate(t,"GENESIS",crypto,"context"))}});
test("context request is explicit owner-only and no-store",async()=>{const q=await fixture(),client={auth:{getSession:async()=>({data:{session:{user:{id:"owner"},access_token:"mock"}}})}};const calls=[];const fetcher=async(url,opts)=>{calls.push({url,opts});return {ok:true,headers:{get:()=>null},text:async()=>JSON.stringify(q)}};await request(client,"GENESIS","owner",()=>true,fetcher,crypto,"context");assert.equal(calls[0].url,"https://scriptura-nexus-worker.onrender.com/master-context-genesis");assert.equal(calls[0].opts.headers.Authorization,"Bearer mock");assert.equal(calls[0].opts.cache,"no-store");await assert.rejects(request(client,"GENESIS","other",()=>true,fetcher,crypto,"context"));await assert.rejects(request(client,"NOT_A_BOOK","owner",()=>true,fetcher,crypto,"context"));assert.equal(calls.length,1)});
test("same revision guard, separate topic and no automatic requests",()=>{assert.ok(visual.includes('current,"context"'));assert.ok(visual.includes('detailRevision===revision'));assert.equal(topics.context.button,"Consultar contexto histórico, arqueológico y teológico");assert.equal(IDS.size,73)});

