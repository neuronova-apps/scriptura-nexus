const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const {webcrypto}=require("node:crypto");
const api=require("../gestion-documental/visual-library.js");
const bytes=fs.readFileSync(path.join(__dirname,"../recursos/hechos-expansion-cristiana.md"));
test("EXP: verified public preliminary source, 19 sections and 666 unique records",async()=>{
 const sections=await api.verifyExp(bytes,webcrypto);
 assert.equal(sections.length,19);
 const ids=sections.flatMap(s=>Array.from(s.markdown.matchAll(/^\|\s*(EXP-[A-Z]+-\d{4})\s*\|/gm),m=>m[1]));
 assert.equal(ids.length,666);assert.equal(new Set(ids).size,666);
 assert.equal(ids.filter(id=>id.startsWith("EXP-STP-")).length,111);
 assert.deepEqual(Object.values(api.EXP_TOPICS).flat().sort((a,b)=>a-b),Array.from({length:19},(_,i)=>i+1));
 const corrupt=Buffer.from(bytes);corrupt[corrupt.length-1]^=1;
 await assert.rejects(api.verifyExp(corrupt,webcrypto),/exp_blob/);
});
test("EXP: integrated selector preserves the preliminary/private distinction",()=>{
 const js=fs.readFileSync(path.join(__dirname,"../gestion-documental/visual-library.js"),"utf8");
 const html=fs.readFileSync(path.join(__dirname,"../gestion-documental/index.html"),"utf8");
 assert.ok(js.includes("attachIntegrated(doc,holder,(area,current,topic)=>attachExp"));
 assert.ok(js.includes("api.renderMarkdown(doc,section.markdown)"));
 assert.ok(js.includes("no acredita conservación experimental privada"));
 assert.ok(html.includes("visual-library.js?v=w33f65-1-exp-integrated-122-r3"));
 assert.ok(!api.sources.some(s=>s.identities?.includes("HECHOS_EXPANSION_CRISTIANA")));
});
