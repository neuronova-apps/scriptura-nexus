const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {webcrypto,createHash}=require("node:crypto");
const {decodeBytea,verifyExportBytes,validMetadata,CANDIDATES}=require("../gestion-documental/minor-exports.js");
function fixture(overrides={}){
 const identity="OSEAS",n=CANDIDATES[identity],version_id="a".repeat(64),source_sha256="b".repeat(64),structure_sha256="c".repeat(64),reference_sha256="d".repeat(64);
 const products=Object.fromEntries(Array.from({length:22},(_,i)=>["product_"+i,{sha256:"e".repeat(64),size_bytes:1}]));
 const doc={schema:"snp-w33f432-private-result-v1",identity,source:{identity,source_sha256,structure_sha256,reference_sha256,candidate_count:n},evaluations:n*10,approved:false,active:false,production_authorized:false,production_writes:0,real_coordinate_reprocessing:true,manifest:{schema:"snp-minor-prophets-sharded-manifest-v1",identity,version_id,source_sha256,structure_sha256,reference_sha256,candidate_count:n,evaluations:n*10,products,active:false,production_authorized:false}};
 Object.assign(doc,overrides.doc||{});
 const bytes=Buffer.from(JSON.stringify(doc),"utf8"),sha=createHash("sha256").update(bytes).digest("hex");
 const metadata={identity,file_name:"SN_"+identity+"_W33F432_privado.json",version_id,source_sha256,structure_sha256,reference_sha256,export_sha256:sha,size_bytes:bytes.length,candidate_count:n,evaluations:n*10,product_count:22,state:"conserved_experimental",approved:false,active:false,production_authorized:false,...(overrides.metadata||{})};
 return {doc,bytes,metadata,value:"\\x"+bytes.toString("hex")};
}
test("decodes PostgREST bytea hex without changing bytes",()=>{const f=fixture();assert.deepEqual(Buffer.from(decodeBytea(f.value)),f.bytes)});
test("rejects malformed bytea",()=>{assert.throws(()=>decodeBytea("\\x0z"));assert.throws(()=>decodeBytea("not bytea"))});
test("verifies exact JSON bytes, SHA-256, manifest and inactive state",async()=>{const f=fixture();const r=await verifyExportBytes(f.value,f.metadata,webcrypto);assert.equal(r.sha256,f.metadata.export_sha256);assert.deepEqual(Buffer.from(r.bytes),f.bytes);assert.equal(r.document.identity,"OSEAS")});
test("rejects altered bytes",async()=>{const f=fixture();await assert.rejects(verifyExportBytes(f.value.slice(0,-2)+"00",f.metadata,webcrypto))});
test("rejects wrong size",async()=>{const f=fixture();await assert.rejects(verifyExportBytes(f.value,{...f.metadata,size_bytes:f.metadata.size_bytes+1},webcrypto))});
test("rejects a different identity",async()=>{const f=fixture();await assert.rejects(verifyExportBytes(f.value,{...f.metadata,identity:"JOEL"},webcrypto))});
test("rejects an active export",async()=>{const f=fixture({doc:{active:true}});await assert.rejects(verifyExportBytes(f.value,f.metadata,webcrypto))});
test("validates only the 13 fixed minor prophet masters and 22 products",()=>{const f=fixture();assert.equal(validMetadata(f.metadata),true);assert.equal(validMetadata({...f.metadata,product_count:21}),false);assert.equal(validMetadata({...f.metadata,identity:"GENESIS"}),false)});
test("web module contains no client write methods",()=>{const source=fs.readFileSync(path.join(__dirname,"../gestion-documental/minor-exports.js"),"utf8");assert.doesNotMatch(source,/\.insert\s*\(|\.update\s*\(|\.delete\s*\(/)});
test("HTML mounts the read-only panel and forwards authenticated session",()=>{const html=fs.readFileSync(path.join(__dirname,"../gestion-documental/index.html"),"utf8");assert.ok(html.includes('id="minorExports"'));assert.ok(html.includes('src="./minor-exports.js?v=w33f44-1"'));assert.ok(html.includes("minorExportsPanel?.setUser(currentUser)"));assert.ok(html.includes("window.mountSNPMinorExports(client)"))});

test("closed panel is in completed fold",()=>{const h=fs.readFileSync(path.join(__dirname,"../gestion-documental/index.html"),"utf8");assert.ok(h.indexOf('id="completedProcesses"')<h.indexOf('id="minorExports"'));assert.ok(h.indexOf('id="completedProcesses"')<h.indexOf('id="pilotMinorProphets"'));assert.equal(Object.keys(CANDIDATES).length,13)});
