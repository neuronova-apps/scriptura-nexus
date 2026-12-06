const test=require("node:test");
const assert=require("node:assert/strict");
const {webcrypto,createHash}=require("node:crypto");
const {gzipSync}=require("node:zlib");
const {validate}=require("../gestion-documental/pilot-d4b.js");
function fixture(){
  const bytes=gzipSync(Buffer.from("{}"));
  const product={encoding:"base64-gzip",size_bytes:bytes.length,sha256:createHash("sha256").update(bytes).digest("hex"),content:bytes.toString("base64")};
  return {schema:"snp-w33e36d4b-private-result-v1",identity:"genesis",real_coordinate_reprocessing:true,legacy_preserved:true,production_writes:0,approved:false,c_counts:{candidate_count:669},d_counts:{candidate_count:669,evaluations:6690},editions:["LBLA","NBLA","RVR1960","RVC","RVA2015","NVI","NTV","TLA","DHH94I","DHHS94"].map(edition=>({edition})),products:Object.fromEntries(["references.experimental.json.gz","coordinates.experimental.json.gz","review.experimental.json.gz"].map(k=>[k,{...product}]))};
}
test("valida los tres productos",async()=>{assert.equal((await validate(fixture(),"genesis",webcrypto)).identity,"genesis")});
test("rechaza otro piloto",async()=>{await assert.rejects(validate(fixture(),"pentateuco",webcrypto))});
test("rechaza resultados sintéticos",async()=>{const f=fixture();f.real_coordinate_reprocessing=false;await assert.rejects(validate(f,"genesis",webcrypto))});
test("rechaza snapshot incompleto",async()=>{const f=fixture();f.editions.pop();await assert.rejects(validate(f,"genesis",webcrypto))});
test("rechaza modificación del producto",async()=>{const f=fixture();f.products["references.experimental.json.gz"].sha256="0".repeat(64);await assert.rejects(validate(f,"genesis",webcrypto))});
test("rechaza aprobaciones o escrituras",async()=>{const f=fixture();f.production_writes=1;await assert.rejects(validate(f,"genesis",webcrypto))});
