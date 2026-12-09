const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const ctx={window:null,TextEncoder,TextDecoder,Uint8Array,DataView,Blob,Set};ctx.window=ctx;vm.createContext(ctx);vm.runInContext(fs.readFileSync("biblioteca-documental/dispositivos/portable.js","utf8"),ctx);const P=ctx.SNBDAPortable;
const cipher=(n)=>({iv:new Uint8Array(12),cipher:new Uint8Array(n).buffer});
const fixture=()=>({owner:"documentos-locales-v1",salt:new Uint8Array(16),proof:cipher(28),seal:cipher(45),entries:[{id:"GENESIS",...cipher(50)}]});
test("copia binaria conserva registros",async()=>{const r=await P.decode(P.encode([fixture()]));assert.equal(r[0].entries[0].id,"GENESIS");assert.equal(r[0].entries[0].cipher.byteLength,50);assert.equal(r[0].seal.cipher.byteLength,45)});
test("rechaza truncamiento, datos añadidos y duplicados",async()=>{const b=P.encode([fixture()]);await assert.rejects(P.decode(b.slice(0,-1)));await assert.rejects(P.decode(new Blob([b,"x"])));const f=fixture();f.entries.push(f.entries[0]);await assert.rejects(P.decode(P.encode([f])))});
test("código ejecutable y sin servicios externos",()=>{for(const p of ["vault.js","dispositivos/app.js","dispositivos/portable.js"]){const s=fs.readFileSync("biblioteca-documental/"+p,"utf8");assert.doesNotThrow(()=>new vm.Script(s));assert.doesNotMatch(s,/\bfetch\s*\(|https?:\/\//)}});
