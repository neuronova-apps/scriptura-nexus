const test=require("node:test");
const assert=require("node:assert/strict");
const {webcrypto,createHash}=require("node:crypto");
const {gzipSync}=require("node:zlib");
const {validate}=require("../gestion-documental/pilot-d5r.js");
function fixture(){
  const bytes=gzipSync(Buffer.from("{}"));
  const product={encoding:"base64-gzip",size_bytes:bytes.length,sha256:createHash("sha256").update(bytes).digest("hex"),content:bytes.toString("base64")};
  const source="bf5497717901541681f62ef1f0642617bd2d310d0a93cae2f169e7ef7e224a91",prior="cf26f0b590a86399cd7051924497ff2fac6ec4cf4d6d5df143bb1523bdd6ac30";
  return {schema:"snp-w33e36d5r-private-result-v1",identity:"genesis",source_sha256:source,previous_d4b_reference_sha256:prior,real_coordinate_reprocessing:true,legacy_preserved:true,production_writes:0,approved:false,c_counts:{candidate_count:676,prior_count:669,recovered:7},d_counts:{candidate_count:676,evaluations:6760},editions:["LBLA","NBLA","RVR1960","RVC","RVA2015","NVI","NTV","TLA","DHH94I","DHHS94"].map(edition=>({edition})),products:Object.fromEntries(["references.experimental.json.gz","coordinates.experimental.json.gz","review.experimental.json.gz"].map(k=>[k,{...product}])),manifest:{schema:"snp-private-pilot-version-manifest-v1",source_sha256:source,previous_reference_sha256:prior,input_mode:"pinned_private_indices",active:false,production_authorized:false,version_id:product.sha256,products:Object.fromEntries(["C","D","E"].map(k=>[k,{sha256:product.sha256,size_bytes:product.size_bytes}]))}};
}
test("valida versión nueva y manifiesto",async()=>assert.equal((await validate(fixture(),"genesis",webcrypto)).identity,"genesis"));
test("rechaza recuento anterior",async()=>{const f=fixture();f.c_counts.candidate_count=669;await assert.rejects(validate(f,"genesis",webcrypto));});
test("rechaza procedencia alterada",async()=>{const f=fixture();f.previous_d4b_reference_sha256="0".repeat(64);await assert.rejects(validate(f,"genesis",webcrypto));});
test("rechaza manifiesto incoherente",async()=>{const f=fixture();f.manifest.products.D.size_bytes++;await assert.rejects(validate(f,"genesis",webcrypto));});
test("rechaza versión activa",async()=>{const f=fixture();f.manifest.active=true;await assert.rejects(validate(f,"genesis",webcrypto));});
test("rechaza simulación",async()=>{const f=fixture();f.real_coordinate_reprocessing=false;await assert.rejects(validate(f,"genesis",webcrypto));});
