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

test("manifiesto consolidado SN-TO-03.1: ignora constancias originales y ausencias, valida ámbito de paquetes",()=>{
 const hash="a".repeat(64),p="paquetes/tahot/GEN.json.gz";
 const header="# MANIFIESTO SHA-256 - SN-TO-03 (CONSOLIDADO SN-TO-03.1)\r\n\r\n## AMBITO 1: ORIGINALES EN resources/\r\n";
 const originals=hash+"  [INTACTO=True]  resources/(Ejemplo).docx\r\nAUSENTE_EN_RESOURCES  resources/(Ejemplo).txt\r\n"+hash+"  [NUEVO_DOCX]  resources/(Zac).docx\r\n";
 const second="\r\n## AMBITO 2: ENTREGABLES Y PAQUETES EN SN-TO-03/\r\n";
 const result=M.parseManifest(header+originals+second+hash+"  "+p+"\r\n"+hash+"  scripts/test.py");
 assert.deepEqual([...result],[[p,hash]]);
 assert.throws(()=>M.parseManifest(header+originals+second+"AUSENTE_EN_RESOURCES  "+p),/línea/);
 assert.throws(()=>M.parseManifest(header+originals+second+"malformed "+p),/línea/);
 assert.throws(()=>M.parseManifest(header+hash+"  "+p),/ámbito de originales/);
});
test("inventario consolidado: 171 libros, cinco índices, cuatro recursos y doce documentos",()=>{
 const at="GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL".split(" ");
 const nt="MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV".split(" ");
 const rows=new Map(),hash="a".repeat(64);function add(p){rows.set(p,M.pins[p]||hash)}
 for(const [dir,count] of Object.entries(M.sets))for(const book of [...(count===39?at:nt),"_index"]){add(dir+"/"+book+".json");add(dir+"/"+book+".json.gz")}
 for(const n of ["morphology_catalog","strong_correspondences","versification_diffs","versification_summary"]){add("paquetes/recursos_linguisticos/"+n+".json");add("paquetes/recursos_linguisticos/"+n+".json.gz")}
 for(const n of ["CATALOGO_DEFINITIVO.json","INVENTARIO_PAQUETES.json","LICENCIAS_ATRIBUCIONES.json","ESQUEMA_IMPORTACION.json","CONTRATO_INTEGRACION_WEB.md","REGISTRO_RESERVAS.json","VALIDACION_REORDENAMIENTO_TAGNT.json","MATRIZ_INTEGRIDAD_FINAL.json","INFORME_VALIDACION_FINAL.md","RESULTADOS_PRUEBAS.json","INFORME_CONTINUIDAD_GITHUB.md"])add("SN_TO_03_"+n);
 const plan=M.plan(rows);assert.equal(plan.length,192);assert.equal(plan.filter(r=>r.path.endsWith(".gz")).length,180);
 assert.ok(plan.some(r=>r.path==="paquetes_restringidos/greek_ot_plus/ZEC.json.gz"));assert.ok(!plan.some(r=>r.path==="paquetes/tahot/GEN.json"));
 const p="paquetes_restringidos/greek_ot_plus/ZEC.json";rows.delete(p);rows.delete(p+".gz");assert.throws(()=>M.plan(rows),/Inventario incompleto/);
});

test("SN-TO-05: una sesión inválida bloquea el acceso antes de abrir IndexedDB",async()=>{
 await assert.rejects(M.openReader({},()=>{throw Error("Sesión cerrada")}),/Sesión cerrada/);
});
test("SN-TO-05: lectura privada conserva validación y no crea otra bóveda",()=>{
 const fs=require("node:fs"),s=fs.readFileSync("biblioteca-documental/textos-originales/importacion.js","utf8");
 assert.equal(typeof M.openReader,"function");const start=s.indexOf("async function openReader"),end=s.indexOf("const api=",start),reader=s.slice(start,end);
 assert.match(reader,/await unseal\(key,encrypted\)/);assert.match(reader,/await inspectLayout\(bytes,guard\)/);assert.doesNotMatch(reader,/await inspect\(bytes/);assert.match(s,/for\(const \{row,offset\} of locations\.values\(\)\)\{guard\(\);await verifyFile/);
 assert.match(reader,/await verifyFile\(row,part\)/);assert.match(reader,/bytes\?\.fill\(0\)/);
 assert.doesNotMatch(reader,/fetch\(|indexedDB\.open|\.save\(/);
});
