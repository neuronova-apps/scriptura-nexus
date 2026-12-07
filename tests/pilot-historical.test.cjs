const test=require("node:test"),assert=require("node:assert/strict"),{webcrypto}=require("node:crypto"),{gzipSync}=require("node:zlib"),{createHash}=require("node:crypto");
const {MASTERS,EDITIONS,PINS,verify,assemble}=require("../gestion-documental/pilot-historical.js");
function product(){const b=gzipSync(Buffer.from("{}"));return {encoding:"base64-gzip",content:b.toString("base64"),size_bytes:b.length,sha256:createHash("sha256").update(b).digest("hex")}}
function fixture(){const identity="JOSUE",m=MASTERS[identity],A=product(),C=product(),common={identity,source_sha256:m.sha,structure_sha256:A.sha256,reference_sha256:C.sha256,candidate_count:m.n,production_writes:0,approved:false,active:false},source={...common,schema:"snp-w33e38-3-source-v1",counts:{candidate_count:m.n,remaining_flags:m.w,scope_review:m.scope},products:{A,C}},parts=Object.fromEntries(EDITIONS.map(e=>{const p=PINS[e];return [e,{...common,schema:"snp-w33e38-3-edition-v1",real_coordinate_reprocessing:true,evaluations:m.n,edition:{edition:e,version_id:p[0],sha256:p[1],source_sha256:p[2],artifact_id:p[3]},counts:{exists:m.n,absent:0,partial:0,ambiguous:0,pending:0},review_counts:{},products:{D:product(),E:product()}}]}));return {identity,source,parts}}
test("counts",()=>assert.equal(Object.values(MASTERS).reduce((n,m)=>n+m.n,0)*10,154080));
test("complete manifest",async()=>{const f=fixture(),r=await assemble(f.identity,f.source,f.parts,webcrypto);assert.equal(Object.keys(r.manifest.products).length,22);assert.equal(r.evaluations,4250);assert.equal(r.active,false)});
test("incomplete",async()=>{const f=fixture();delete f.parts.NBLA;await assert.rejects(assemble(f.identity,f.source,f.parts,webcrypto))});
test("wrong lineage",async()=>{const f=fixture();f.parts.NBLA.reference_sha256="0".repeat(64);await assert.rejects(assemble(f.identity,f.source,f.parts,webcrypto))});
test("tamper",async()=>{const f=fixture();f.source.products.A.content="AAAA";await assert.rejects(verify(f.source,f.identity,"source",null,webcrypto))});
test("wrong edition",async()=>{const f=fixture();f.parts.NBLA.edition.version_id="bad";await assert.rejects(assemble(f.identity,f.source,f.parts,webcrypto))});
test("active denied",async()=>{const f=fixture();f.source.active=true;await assert.rejects(assemble(f.identity,f.source,f.parts,webcrypto))});

test("all historical pins",()=>{assert.deepEqual(Object.keys(MASTERS),["JOSUE","JUECES","RUT","1_SAMUEL","2_SAMUEL","1_REYES","2_REYES","1_CRONICAS","2_CRONICAS","ESDRAS","NEHEMIAS","ESTER","HISTORICOS"])});
test("wrong preparation count",async()=>{const f=fixture();f.source.counts.remaining_flags=0;await assert.rejects(verify(f.source,f.identity,"source",null,webcrypto))});

test("historical panel mounted before initial auth and connected to session",()=>{
 const html=require("node:fs").readFileSync(require("node:path").join(__dirname,"../gestion-documental/index.html"),"utf8");
 const mount=html.indexOf("histPanel=window.mountSNPHistorical(client)");
 const session=html.indexOf("client.auth.getSession().then");
 assert.ok(mount>=0&&session>mount);
 assert.ok(html.includes("histPanel?.setUser(currentUser)"));
 assert.ok(html.includes('src="./pilot-historical.js?v=3"'));
});
test("historical mount enables processing only for authenticated user",()=>{
 const nodes=Object.fromEntries(["histMaster","histRun","histExport","histStatus","histRows"].map(k=>[k,{disabled:true,value:"ESDRAS",textContent:"",addEventListener(){},replaceChildren(){}}]));
 const previous=global.document;
 global.document={getElementById:k=>nodes[k]};
 try {
  const panel=global.mountSNPHistorical({});
  assert.equal(nodes.histRun.disabled,true);
  panel.setUser({id:"owner"});
  assert.equal(nodes.histRun.disabled,true);
  assert.equal(nodes.histRun.textContent,"Maestro conservado · no reprocesar");
  assert.equal(nodes.histMaster.disabled,false);
  assert.equal(nodes.histExport.disabled,true);
  assert.equal(nodes.histStatus.textContent,"Selecciona un maestro.");
  panel.setUser(null);
  assert.equal(nodes.histRun.disabled,true);
 } finally {global.document=previous}
});
test("all 13 historical masters are blocked from reprocessing",()=>{const {COMPLETED}=require("../gestion-documental/pilot-historical.js");assert.equal(COMPLETED.size,13);assert.deepEqual([...COMPLETED],Object.keys(MASTERS));const html=require("node:fs").readFileSync(require("node:path").join(__dirname,"../gestion-documental/index.html"),"utf8");assert.ok(html.includes("El reprocesamiento está bloqueado"));assert.ok(html.includes("Maestro conservado · no reprocesar"));const options=html.match(/<select id="histMaster" disabled>(.*?)<\/select>/s)[1];assert.deepEqual([...options.matchAll(/value="([^"]+)"/g)].map(m=>m[1]),["ESDRAS","NEHEMIAS","ESTER","HISTORICOS"]);});
test("lot C counts",()=>assert.equal(["ESDRAS","NEHEMIAS","ESTER","HISTORICOS"].reduce((s,k)=>s+MASTERS[k].n,0)*10,38870));

test("completed historical masters cannot issue processing requests",async()=>{
 const handlers={},nodes=Object.fromEntries(["histMaster","histRun","histExport","histStatus","histRows"].map(k=>[k,{disabled:true,value:"ESDRAS",textContent:"",addEventListener(event,fn){handlers[k+":"+event]=fn},replaceChildren(){}}]));
 const previousDocument=global.document,previousFetch=global.fetch;let fetchCalls=0;
 global.document={getElementById:k=>nodes[k]};
 global.fetch=async()=>{fetchCalls++;throw new Error("No debe solicitarse el worker");};
 try{
  const panel=global.mountSNPHistorical({});
  panel.setUser({id:"owner"});
  for(const identity of Object.keys(MASTERS)){nodes.histMaster.value=identity;await handlers["histRun:click"]();assert.equal(nodes.histRun.disabled,true,identity);}
  assert.equal(fetchCalls,0);
 }finally{global.document=previousDocument;global.fetch=previousFetch;}
});
