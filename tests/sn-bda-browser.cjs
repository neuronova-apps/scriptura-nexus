async function openSessionPanel(page,id,panel){const button=page.locator("#"+id);await page.locator("#"+panel).waitFor({state:"visible"});if(!await page.locator("#"+panel).evaluate(n=>n.open))await page.locator("#"+panel+">summary").click();const group=page.locator("#sessionManagement");if(!await group.evaluate(n=>n.open)){assert.equal(await button.isVisible(),false);await group.locator(":scope > summary").click()}await button.waitFor({state:"visible"});}
const {chromium}=require("playwright");
const assert=require("node:assert/strict"),http=require("node:http"),fs=require("node:fs"),path=require("node:path");
(async()=>{
 const dir=path.resolve("biblioteca-documental");
 const server=http.createServer((req,res)=>{const pathname=new URL(req.url,"http://localhost").pathname;const file=path.join(dir,pathname==="/"?"/index.html":pathname);if(!file.startsWith(dir+path.sep)||!fs.existsSync(file)){res.writeHead(404);res.end();return}const ext=path.extname(file);res.setHeader("Content-Type",ext===".js"?"text/javascript":ext===".css"?"text/css":"text/html");res.end(fs.readFileSync(file))});
 await new Promise(r=>server.listen(0,"127.0.0.1",r));
 let browser;try{
 browser=await chromium.launch({headless:true,executablePath:process.env.SN_CHROME||undefined,args:["--no-sandbox"]});const page=await browser.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto("http://127.0.0.1:"+server.address().port+"/");
 await page.locator("#status").filter({hasText:"Crear biblioteca"}).waitFor();
 assert.equal(await page.locator("#create").isEnabled(),true);
 await page.locator("#pass").fill("frase de prueba local 2026");await page.locator("#create").click();await page.locator("#private").waitFor({state:"visible"});
 assert.equal(await page.locator("#batch").isEnabled(),true);assert.match(await page.locator("#count").textContent(),/0 de 10/);
 await openSessionPanel(page,"lock","bibleTechnical");await page.locator("#lock").click();await page.locator("#private").waitFor({state:"hidden"});
 await page.reload();await page.locator("#status").filter({hasText:"Iniciar sesión"}).waitFor();
 await page.locator("#pass").fill("frase de prueba local 2026");await page.locator("#open").click();await page.locator("#private").waitFor({state:"visible"});
 await page.locator("#bibleTechnical summary").first().click();await page.locator("#verifyClosure").click();await page.locator("#closureOutput").filter({hasText:"INCOMPLETO O NO CONFORME"}).waitFor();
 assert.deepEqual(errors,[]);console.log("Chromium: arranque, creación, bloqueo, recarga, desbloqueo e informe vacío correctos.");
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
