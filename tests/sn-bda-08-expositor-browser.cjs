"use strict";
const {chromium}=require("playwright"),assert=require("node:assert/strict"),http=require("node:http"),fs=require("node:fs"),path=require("node:path"),{fixture}=require("./sn-bda-08-expositor.test.cjs");
(async()=>{
 const dir=path.resolve("biblioteca-documental"),server=http.createServer((req,res)=>{const p=path.join(dir,new URL(req.url,"http://localhost").pathname.replace(/\/$/,"/index.html"));if(!p.startsWith(dir+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile()){res.writeHead(404);return res.end()}res.setHeader("Content-Type",p.endsWith(".js")?"text/javascript":p.endsWith(".css")?"text/css":"text/html");res.end(fs.readFileSync(p))});
 await new Promise(r=>server.listen(0,"127.0.0.1",r));let browser;
 try{
  browser=await chromium.launch({headless:true,executablePath:process.env.SN_CHROME||undefined,args:["--no-sandbox"]});
  const page=await browser.newPage({viewport:{width:1280,height:900}}),errors=[];page.on("pageerror",e=>errors.push(e.message));
  const pass="frase sintética de prueba expositor";await page.goto("http://127.0.0.1:"+server.address().port+"/estudio/");
  await page.locator("#studyEdition").selectOption("expositor");assert.ok(await page.locator("#expositorFile").isDisabled());
  assert.ok(await page.locator("#jfbReader").isHidden());assert.ok(await page.locator("#jfbManagement").isHidden());assert.ok(await page.locator("#guzikReader").isHidden());
  await page.evaluate(async p=>{const v=SNPBibleVault("documentos-locales-v1");await v.unlock(p,"create");v.lock()},pass);
  await page.locator("#pass").fill(pass);await page.locator("#unlock").click();await page.locator("#access").waitFor({state:"hidden"});
  await page.locator("#expositorFile").setInputFiles({name:"sintetico.zip",mimeType:"application/zip",buffer:fixture()});await page.locator("#expositorOpen").click();
  await page.locator("#expositorOutput .expositor-verse").first().waitFor({timeout:30000});assert.equal(await page.locator("#expositorBook option").count(),66);
  assert.deepEqual(await page.locator("#expositor-v-1").evaluate(p=>[...p.children].map(e=>e.className)),["expositor-number","expositor-texto_biblico","expositor-comentario_expositor","expositor-reference","expositor-texto_biblico"]);
  assert.equal(await page.locator("#expositor-v-1 .expositor-comentario_expositor").evaluate(e=>getComputedStyle(e).fontStyle),"italic");
  const original=await page.locator("#expositorOutput").evaluate(e=>parseFloat(getComputedStyle(e).fontSize));await page.locator("#expositorLarger").click();assert.ok(await page.locator("#expositorOutput").evaluate(e=>parseFloat(getComputedStyle(e).fontSize))>original);
  await page.locator("#expositorVerse").selectOption("2");await page.locator("#expositor-v-2").waitFor();assert.equal(await page.locator("#expositor-v-1").count(),0);
  await page.locator("#expositorVerse").selectOption("");await page.locator("#expositor-v-1 .expositor-reference").click();await page.waitForFunction(()=>document.querySelector("#expositorOutput h3")?.textContent.endsWith(" 2"));assert.equal(await page.locator("#expositorChapter").inputValue(),"2");
  await page.locator("#expositorBook").selectOption("JHN");await page.locator("#expositorChapter").selectOption("21");await page.waitForFunction(()=>document.querySelector("#expositorOutput h3")?.textContent.endsWith(" 21"));
  await page.setViewportSize({width:390,height:900});await page.emulateMedia({colorScheme:"dark"});assert.ok(await page.locator("#expositorReader").evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await page.locator("#studyEdition").selectOption("jfb");assert.ok(await page.locator("#jfbReader").isVisible());assert.ok(await page.locator("#expositorReader").isHidden());
  await page.locator("#studyEdition").selectOption("guzik");assert.ok(await page.locator("#guzikReader").isVisible());assert.ok(await page.locator("#expositorReader").isHidden());
  await page.locator("#studyEdition").selectOption("expositor");await page.locator("#expositor-v-1").waitFor();assert.equal(await page.locator("#expositorChapter").inputValue(),"21");
  await page.locator("#expositorPrivate > summary").click();await page.locator("#expositorPermission").check();await page.locator("#expositorSave").click();await page.locator("#expositorPrivateStatus").filter({hasText:"Documento guardado"}).waitFor();
  await page.reload();await page.locator("#access").waitFor({state:"hidden"});await page.locator("#studyEdition").selectOption("expositor");await page.locator("#expositor-v-1").waitFor({timeout:30000});assert.ok(await page.locator("#expositorFile").isDisabled());
  await page.locator("#sessionManagement > summary").click();await page.locator("#lock").click();await page.locator("#access").waitFor({state:"visible"});
  assert.equal(await page.locator("#expositorOutput .expositor-verse").count(),0);assert.ok(await page.locator("#expositorFile").isDisabled());
  await page.locator("#pass").fill(pass);await page.locator("#unlock").click();await page.locator("#expositor-v-1").waitFor({timeout:30000});assert.deepEqual(errors,[]);
  console.log("Expositor: sesión, importación, segmentos, referencia, navegación, tamaño de letra, móvil y cambio de obra correctos.");
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
