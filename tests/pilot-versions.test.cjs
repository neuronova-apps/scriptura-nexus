const test=require("node:test"),assert=require("node:assert/strict");
const {webcrypto,createHash}=require("node:crypto"),{gzipSync}=require("node:zlib");
const {verify,bytesFromHex}=require("../gestion-documental/pilot-versions.js");
function fixture(){
 const a=gzipSync(Buffer.from("{}")),hash=createHash("sha256").update(a).digest("hex"),p={sha256:hash,size_bytes:a.length},payload="\\x"+a.toString("hex"),source="a".repeat(64);
 return {stage:"D5R",state:"conserved_experimental",active:false,production_authorized:false,source_sha256:source,version_id:hash,previous_reference_sha256:"b".repeat(64),candidate_count:676,evaluations:6760,c_payload:payload,d_payload:payload,e_payload:payload,manifest:{schema:"snp-private-pilot-version-manifest-v1",source_sha256:source,version_id:hash,previous_reference_sha256:"b".repeat(64),active:false,production_authorized:false,input_mode:"pinned_private_indices",edition_snapshot:["LBLA","NBLA","RVR1960","RVC","RVA2015","NVI","NTV","TLA","DHH94I","DHHS94"].map(edition=>({edition,sha256:"c".repeat(64)})),products:{C:{...p},D:{...p},E:{...p}}}};
}
test("verifica tres bytes y manifiesto",async()=>assert.equal((await verify(fixture(),webcrypto)).stage,"D5R"));
test("rechaza datos alterados",async()=>{const f=fixture();f.c_payload=f.c_payload.slice(0,-2)+"ff";await assert.rejects(verify(f,webcrypto))});
test("rechaza activa",async()=>{const f=fixture();f.active=true;await assert.rejects(verify(f,webcrypto))});
test("rechaza huella de versión incorrecta",async()=>{const f=fixture();f.version_id="f".repeat(64);await assert.rejects(verify(f,webcrypto))});
test("rechaza incoherencia de procedencia",async()=>{const f=fixture();f.manifest.previous_reference_sha256=null;await assert.rejects(verify(f,webcrypto))});
test("rechaza instantánea incompleta",async()=>{const f=fixture();f.manifest.edition_snapshot.pop();await assert.rejects(verify(f,webcrypto))});
test("rechaza bytea inválido",()=>assert.throws(()=>bytesFromHex("\\xzz")));
test("verifica versión histórica",async()=>{const f=fixture();f.stage="D4B";f.previous_reference_sha256=null;f.manifest.previous_reference_sha256=null;assert.equal((await verify(f,webcrypto)).stage,"D4B")});
