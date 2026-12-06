const test=require("node:test"),assert=require("node:assert/strict"),{webcrypto}=require("node:crypto"),{gzipSync}=require("node:zlib"),{createHash}=require("node:crypto");
const {MASTERS,EDITIONS,PINS,verify,assemble}=require("../gestion-documental/pilot-pentateuch.js");
function product(){const b=gzipSync(Buffer.from("{}"));return {encoding:"base64-gzip",content:b.toString("base64"),size_bytes:b.length,sha256:createHash("sha256").update(b).digest("hex")}}
function fixture(){const identity="EXODO",m=MASTERS[identity],A=product(),C=product(),common={identity,source_sha256:m.sha,structure_sha256:A.sha256,reference_sha256:C.sha256,candidate_count:m.n,production_writes:0,approved:false,active:false},source={...common,schema:"snp-w33e37-4-source-v1",counts:{candidate_count:m.n},products:{A,C}},parts=Object.fromEntries(EDITIONS.map(e=>{const p=PINS[e];return [e,{...common,schema:"snp-w33e37-4-edition-v1",real_coordinate_reprocessing:true,evaluations:m.n,edition:{edition:e,version_id:p[0],sha256:p[1],source_sha256:p[2],artifact_id:p[3]},counts:{exists:m.n,absent:0,partial:0,ambiguous:0,pending:0},review_counts:{},products:{D:product(),E:product()}}]}));return {identity,source,parts}}
test("counts",()=>assert.equal(Object.values(MASTERS).reduce((n,m)=>n+m.n,0)*10,28710));
test("complete manifest",async()=>{const f=fixture(),r=await assemble(f.identity,f.source,f.parts,webcrypto);assert.equal(Object.keys(r.manifest.products).length,22);assert.equal(r.evaluations,8010);assert.equal(r.active,false)});
test("incomplete",async()=>{const f=fixture();delete f.parts.NBLA;await assert.rejects(assemble(f.identity,f.source,f.parts,webcrypto))});
test("wrong lineage",async()=>{const f=fixture();f.parts.NBLA.reference_sha256="0".repeat(64);await assert.rejects(assemble(f.identity,f.source,f.parts,webcrypto))});
test("tamper",async()=>{const f=fixture();f.source.products.A.content="AAAA";await assert.rejects(verify(f.source,f.identity,"source",null,webcrypto))});
test("wrong edition",async()=>{const f=fixture();f.parts.NBLA.edition.version_id="bad";await assert.rejects(assemble(f.identity,f.source,f.parts,webcrypto))});
test("active denied",async()=>{const f=fixture();f.source.active=true;await assert.rejects(assemble(f.identity,f.source,f.parts,webcrypto))});

const {CONSERVED,loadConserved}=require("../gestion-documental/pilot-pentateuch.js");
test("conserved identities excluded from processing",()=>{assert.equal(CONSERVED.GENESIS.n+CONSERVED.PENTATEUCO.n,1201);assert.equal(MASTERS.GENESIS,undefined);assert.equal(MASTERS.PENTATEUCO,undefined)});
function mockConserved(identity,wrong=false){const p=CONSERVED[identity],prior="a".repeat(64);let calls=0;return {from(table){assert.equal(table,"snp_pilot_versions");return {select(){return this},eq(){return this},async single(){calls++;return calls===1?{data:{document_id:p.doc,version_id:p.version,source_sha256:wrong?"bad":p.sha,stage:"D5R",candidate_count:p.n,evaluations:p.n*10,manifest:{previous_reference_sha256:prior}}}:{data:{manifest:{products:{C:{sha256:prior}}}}}}}}}}
test("load conserved masters",async()=>{for(const id of Object.keys(CONSERVED)){const r=await loadConserved(mockConserved(id),id,async row=>row);assert.equal(r.evaluations,CONSERVED[id].n*10)}});
test("reject wrong conserved source",async()=>assert.rejects(loadConserved(mockConserved("GENESIS",true),"GENESIS",async row=>row)));

const {REMOTE,verifyRemote,decodeStoredHex}=require("../gestion-documental/pilot-pentateuch.js");
async function remoteFixture(){const f=fixture(),r=await assemble(f.identity,f.source,f.parts,webcrypto),b=Buffer.from(JSON.stringify(r,null,2)),hash=createHash("sha256").update(b).digest("hex"),pins={EXODO:[r.manifest.version_id,hash,b.length]},row={identity:"EXODO",version_id:r.manifest.version_id,export_sha256:hash,export_bytes:"\\x"+b.toString("hex"),candidate_count:801,evaluations:8010,active:false,production_authorized:false};return {r,b,pins,row}}
test("four pinned saved exports",()=>assert.equal(Object.keys(REMOTE).length,4));
test("recover exact original bytes",async()=>{const f=await remoteFixture(),x=await verifyRemote(f.row,"EXODO",webcrypto,f.pins);assert.deepEqual(Buffer.from(x.bytes),f.b);assert.equal(x.stored.evaluations,8010)});
test("tampered saved file rejected",async()=>{const f=await remoteFixture();f.row.export_bytes=f.row.export_bytes.slice(0,-2)+"00";await assert.rejects(verifyRemote(f.row,"EXODO",webcrypto,f.pins))});
test("wrong identity rejected",async()=>{const f=await remoteFixture();await assert.rejects(verifyRemote(f.row,"LEVITICO",webcrypto,f.pins))});
test("active saved result rejected",async()=>{const f=await remoteFixture();f.row.active=true;await assert.rejects(verifyRemote(f.row,"EXODO",webcrypto,f.pins))});
test("invalid bytea rejected",()=>assert.throws(()=>decodeStoredHex("\\xzz")));
