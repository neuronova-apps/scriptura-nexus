"use strict";
const {chromium}=require("playwright"),assert=require("node:assert/strict"),http=require("node:http"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),zlib=require("node:zlib");
require("../biblioteca-documental/diccionario/enlaces.js");require("../biblioteca-documental/estudio/modelo.js");
const ID="SN-BDA-08-GUZIK-ES",json=o=>Buffer.from(JSON.stringify(o)),sha=b=>crypto.createHash("sha256").update(b).digest("hex");
function zip(entries){
 const data=[],central=[];let offset=0;
 for(const [name,raw] of entries){const n=Buffer.from(name),packed=zlib.deflateRawSync(raw),h=Buffer.alloc(30),c=Buffer.alloc(46);
  h.writeUInt32LE(0x04034b50);h.writeUInt16LE(8,8);h.writeUInt32LE(packed.length,18);h.writeUInt32LE(raw.length,22);h.writeUInt16LE(n.length,26);
  c.writeUInt32LE(0x02014b50);c.writeUInt16LE(8,10);c.writeUInt32LE(packed.length,20);c.writeUInt32LE(raw.length,24);c.writeUInt16LE(n.length,28);c.writeUInt32LE(offset,42);
  data.push(h,n,packed);central.push(c,n);offset+=h.length+n.length+packed.length;
 }
 const dir=Buffer.concat(central),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50);end.writeUInt16LE(entries.length,8);end.writeUInt16LE(entries.length,10);end.writeUInt32LE(dir.length,12);end.writeUInt32LE(offset,16);return Buffer.concat([...data,dir,end])
}
function fixture(){
 const file="capitulos/GEN/GEN_001.json",block={obra_id:ID,bloque_id:"b",libro:"Génesis",encabezado:"Génesis 1",capitulo_inicial:1,capitulo_final:1,n_registros:1,registros:[{id:"r",tipo:"texto",nivel:null,encabezado:null,comentario:"Comentario sintético Guzik",referencias:[]}]};
 const books=globalThis.SNBDA08.books.map(b=>({usfm:b.code,libro:b.name,capitulos_canonicos:b.chapters,capitulos:Array.from({length:b.chapters},(_,i)=>b.code==="GEN"&&i===0?{capitulo:1,estado:"cubierto",archivo:file,bloque_id:"b"}:{capitulo:i+1,estado:"pendiente_documento_complementario"})}));
 const files=[[file,json(block)],["indice_libros.json",json({obra_id:ID,libros:books})],["indice_referencias.json",json({})],["pendientes.json",json({})]];
 return zip([...files,["manifest.json",json({paquete:"SN_BDA_08_AMP_01_3_PAQUETE_DOCUMENTAL",version:"1.3.0",obra:{obra_id:ID},metricas:{archivos_capitulo:1,registros_totales:1},archivos:files.map(([ruta,b])=>({ruta,bytes_descomprimidos:b.length,sha256:sha(b)}))})]])
}
(async()=>{
 const dir=path.resolve("biblioteca-documental"),server=http.createServer((req,res)=>{const p=path.join(dir,new URL(req.url,"http://localhost").pathname.replace(/\/$/,"/index.html"));if(!p.startsWith(dir+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile()){res.writeHead(404);return res.end()}res.setHeader("Content-Type",p.endsWith(".js")?"text/javascript":p.endsWith(".css")?"text/css":"text/html");res.end(fs.readFileSync(p))});await new Promise(r=>server.listen(0,"127.0.0.1",r));let browser;
 try{
  browser=await chromium.launch({headless:true,executablePath:process.env.SN_CHROME||undefined,args:["--no-sandbox"]});
  const page=await browser.newPage({viewport:{width:1280,height:900}}),errors=[];page.on("pageerror",e=>errors.push(e.message));
  const url="http://127.0.0.1:"+server.address().port+"/estudio/",pass="frase sintética de prueba 2026";await page.goto(url);
  await page.evaluate(async pass=>{const v=SNPBibleVault("documentos-locales-v1");await v.unlock(pass,"create");v.lock()},pass);
  await page.locator("#pass").fill(pass);await page.locator("#unlock").click();await page.locator("#access").waitFor({state:"hidden"});
  await page.locator("#studyEdition").selectOption("guzik");await page.locator("#guzikFile").setInputFiles({name:"sintetico.zip",mimeType:"application/zip",buffer:fixture()});
  await page.locator("#guzikOpen").click();await page.locator("#guzikOutput article").filter({hasText:"Comentario sintético Guzik"}).waitFor();assert.equal(await page.locator("#guzikBook option").count(),66);
  const size=await page.locator("#guzikOutput").evaluate(e=>parseFloat(getComputedStyle(e).fontSize));await page.locator("#guzikLarger").click();assert.ok(await page.locator("#guzikOutput").evaluate(e=>parseFloat(getComputedStyle(e).fontSize))>size);
  await page.locator("#guzikPrivate > summary").click();await page.locator("#guzikPermission").check();await page.locator("#guzikSave").click();await page.locator("#guzikPrivateStatus").filter({hasText:"Documento guardado"}).waitFor();
  await page.locator("#guzikChapter").selectOption("2");await page.locator("#guzikLookup button[type=submit]").click();await page.locator("#guzikQueryStatus").filter({hasText:"No se dispone"}).waitFor();
  await page.reload();await page.locator("#access").waitFor({state:"hidden"});await page.locator("#studyEdition").selectOption("guzik");await page.locator("#guzikOutput article").filter({hasText:"Comentario sintético Guzik"}).waitFor();
  await page.setViewportSize({width:390,height:900});await page.emulateMedia({colorScheme:"dark"});assert.ok(await page.locator("#guzikReader").evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await page.locator("#studyEdition").selectOption("jfb");assert.equal(await page.locator("#jfbReader").isVisible(),true);assert.equal(await page.locator("#guzikReader").isVisible(),false);
  await page.locator("#studyEdition").selectOption("guzik");assert.equal(await page.locator("#guzikOutput article").count(),1);
  await page.locator("#sessionManagement > summary").click();await page.locator("#lock").click();await page.locator("#access").waitFor({state:"visible"});assert.equal(await page.locator("#guzikOutput article").count(),0);assert.equal(await page.locator("#guzikFile").isDisabled(),true);
  await page.locator("#pass").fill(pass);await page.locator("#unlock").click();await page.locator("#guzikOutput article").filter({hasText:"Comentario sintético Guzik"}).waitFor();
  assert.deepEqual(errors,[]);console.log("Guzik: importación, cifrado local, reapertura, sesión, cambio de obra, capítulo ausente, ampliación y móvil correctos.");
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
