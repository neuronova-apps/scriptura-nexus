"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),{webcrypto}=require("node:crypto"),{gzipSync}=require("node:zlib");if(!globalThis.crypto)Object.defineProperty(globalThis,"crypto",{value:webcrypto});
const M=require("../biblioteca-documental/textos-originales/importacion.js");
test("rutas separadas, exclusión de DOCX y recorridos",()=>{assert.equal(M.canonical("SN-TO-03/paquetes/tahot/GEN.json.gz"),"paquetes/tahot/GEN.json.gz");assert.equal(M.canonical("SN-TO-03\\paquetes_restringidos\\greek_ot_plus\\ZEC.json.gz"),"paquetes_restringidos/greek_ot_plus/ZEC.json.gz");assert.equal(M.canonical("resources/Greek.docx"),null);assert.equal(M.canonical("paquetes/tahot/../GEN.json"),null)});
test("manifiesto estricto, rechaza conflictos e inventario incompleto",()=>{const a="a".repeat(64),b="b".repeat(64),p="paquetes/tahot/GEN.json.gz";assert.equal(M.parseManifest(a+"  "+p).get(p),a);assert.throws(()=>M.parseManifest(a+" "+p+"\n"+b+" "+p));assert.throws(()=>M.parseManifest("invalid"));assert.throws(()=>M.plan(new Map()))});
test("lectura de JSON y gzip sin pérdida de escritura",async()=>{const x={text_nfc:"בְּרֵאשִׁית Ἐν ἀρχῇ"};const b=new TextEncoder().encode(JSON.stringify(x));assert.deepEqual(await M.decodeJSON(b,false),x);assert.deepEqual(await M.decodeJSON(gzipSync(b),true),x);await assert.rejects(M.decodeJSON(Uint8Array.of(1,2),true))});
test("cifrado de sesión, autenticación y rechazo de alteración",async()=>{const k=await crypto.subtle.generateKey({name:"AES-GCM",length:256},false,["encrypt","decrypt"]),b=Uint8Array.of(1,2,3),c=await M.seal(k,b);assert.deepEqual(await M.unseal(k,c),b);c[14]^=1;await assert.rejects(M.unseal(k,c))});
test("solo línea base documental fijada; Greek OT+ 928 capítulos",()=>{assert.equal(Object.values(M.sets).reduce((a,b)=>a+b,0),171);assert.deepEqual(M.expected["Greek OT+"],[39,928,22905]);assert.deepEqual(M.expected["Hebrew OT+"],[39,928,23191]);assert.equal(Object.keys(M.pins).length,6)});
test("archivo sin manifiesto definitivo no pasa",async()=>{await assert.rejects(M.collect([]),/carpeta SN-TO-03/);await assert.rejects(M.inspect(Uint8Array.of(0,0,0,1,0)),/Cabecera inválida/)});

test("destino remoto público rechazado antes de escribir",async()=>{
 require("../biblioteca-documental/textos-originales/remoto.js");const calls=[];
 const transport=async(url,options)=>{calls.push([url,options.method]);return {ok:true,json:async()=>({full_name:"neuronova-apps/scriptura-nexus-biblioteca-privada",private:false,visibility:"public",default_branch:"main"})}};
 const c=globalThis.SNTO04Remote.client("github_pat_test",transport);
 await assert.rejects(c.publish(new Blob([Uint8Array.of(1,2,3,4,5)])),/privado/);
 assert.equal(calls.length,1);assert.equal(calls[0][1],"GET")
});
test("recuperación no solicita una frase ni una descarga si no existe copia y no hay credencial",async()=>{
 require("../biblioteca-documental/textos-originales/recuperacion.js");
 const D={SNTO04:{read:async()=>null},SNTO04Remote:{client:()=>{throw Error("No debe consultar GitHub")}}};
 assert.deepEqual(await globalThis.SNTO04Recovery.restore({}, "",()=>{},()=>{},D),{active:false})
});
test("integración usa una sesión existente y mantiene políticas CSP",()=>{
 const fs=require("node:fs"),a=fs.readFileSync("biblioteca-documental/dispositivos/central/app.js","utf8"),h=fs.readFileSync("biblioteca-documental/dispositivos/central/index.html","utf8");
 assert.match(a,/SNBDASession\.resume\(v,"documentos-locales-v1"\)/);
 assert.match(a,/count:i\?74:10/);
 assert.match(h,/id="to04Folder" webkitdirectory multiple/);
 assert.match(h,/connect-src https:\/\/api.github.com/);
 assert.doesNotMatch(h,/id="to04Pass"/)
});
