const test=require("node:test"),assert=require("node:assert/strict");
const {webcrypto}=require("node:crypto");
const {decodeStoredHex,verifyConserved,CONSERVED_VERSION,CONSERVED_HASH}=require("../gestion-documental/pilot-lucas-e3.js");
test("decodifica bytea exacto",()=>assert.deepEqual(Array.from(decodeStoredHex("\\x7b7d")),[123,125]));
test("rechaza formato no hex",()=>assert.throws(()=>decodeStoredHex("\\xzz")));
test("rechaza longitud impar",()=>assert.throws(()=>decodeStoredHex("\\x123")));
test("rechaza versión activa",async()=>await assert.rejects(verifyConserved({version_id:CONSERVED_VERSION,export_sha256:CONSERVED_HASH,state:"conserved_experimental",active:true,production_authorized:false},webcrypto)));
test("rechaza bytes alterados",async()=>await assert.rejects(verifyConserved({version_id:CONSERVED_VERSION,export_sha256:CONSERVED_HASH,state:"conserved_experimental",active:false,production_authorized:false,export_bytes:"\\x7b7d"},webcrypto)));
