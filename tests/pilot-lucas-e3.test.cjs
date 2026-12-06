const test=require("node:test"),assert=require("node:assert/strict");
const {webcrypto,createHash}=require("node:crypto"),{gzipSync}=require("node:zlib");
const {verify,verifyProduct,summarize,assemble,PINS,EDITIONS,SHA,A,C,N}=require("../gestion-documental/pilot-lucas-e3.js");
function fixture(e){const b=gzipSync(Buffer.from("{}")),p={encoding:"base64-gzip",size_bytes:b.length,sha256:createHash("sha256").update(b).digest("hex"),content:b.toString("base64")};const pin=PINS[e];return {schema:"snp-w33e36e3-edition-v1",identity:"lucas",source_sha256:SHA,structure_sha256:A,reference_sha256:C,candidate_count:N,production_writes:0,approved:false,active:false,edition:{edition:e,version_id:pin[0],sha256:pin[1],source_sha256:pin[2],artifact_id:pin[3]},evaluations:N,real_coordinate_reprocessing:true,counts:{exists:N,absent:0,partial:0,ambiguous:0,pending:0},review_counts:{context_recheck:4570},products:{D:{...p},E:{...p}}}}
test("valida edición y dos productos",async()=>assert.equal((await verify(fixture("LBLA"),"LBLA",webcrypto)).evaluations,4948));
test("rechaza instantánea alterada",async()=>{const r=fixture("NBLA");r.edition.artifact_id="x";await assert.rejects(verify(r,"NBLA",webcrypto))});
test("rechaza recuento incorrecto",async()=>{const r=fixture("NBLA");r.counts.pending=1;await assert.rejects(verify(r,"NBLA",webcrypto))});
test("rechaza datos alterados",async()=>{const r=fixture("NBLA");r.products.D.sha256="0".repeat(64);await assert.rejects(verify(r,"NBLA",webcrypto))});
test("rechaza simulación",async()=>{const r=fixture("NBLA");r.real_coordinate_reprocessing=false;await assert.rejects(verify(r,"NBLA",webcrypto))});
test("rechaza activación",async()=>{const r=fixture("NBLA");r.active=true;await assert.rejects(verify(r,"NBLA",webcrypto))});
test("total de 10 ediciones",()=>assert.equal(summarize(Object.fromEntries(EDITIONS.map(e=>[e,fixture(e)]))).exists,49480));
test("total parcial no declara finalización",()=>assert.equal(summarize({LBLA:fixture("LBLA")}).exists,4948));
test("rechaza exportación sin fuente real",async()=>await assert.rejects(assemble({},Object.fromEntries(EDITIONS.map(e=>[e,fixture(e)])),webcrypto)));
