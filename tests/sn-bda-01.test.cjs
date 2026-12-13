const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),{webcrypto}=require("node:crypto");
const ctx={window:null,crypto:webcrypto,TextEncoder,TextDecoder,Uint8Array,DataView,Blob,DecompressionStream};ctx.window=ctx;vm.createContext(ctx);
for(const f of ["bible-core.js","model.js"])vm.runInContext(fs.readFileSync("biblioteca-documental/"+f,"utf8"),ctx);
const M=ctx.SNBDA,C=ctx.SNPBibleCore;
const item=(n,t)=>({type:"verse",verse_numbers:[n],lines:[t],rlw_lines:[]});
const sample={books:[{usfm:"GEN",chapters:[{usfm:"GEN.1",items:[item("1","Texto de prueba")]},{usfm:"GEN.1",items:[item("2","Segundo texto")]}]},{usfm:"TOB",chapters:[{usfm:"TOB.1",items:[item("1","Otro texto")]}]}]};
const raw=new TextEncoder().encode(JSON.stringify(sample));
test("reconstrucción conserva apariciones, libros y etiquetas",async()=>{const v=await M.validate(raw,null,"local");assert.equal(v.data.stats.book_count,2);assert.equal(v.data.stats.chapter_count,3);assert.equal(v.data.stats.distinct_chapter_count,2);assert.equal(C.select(v.data,"GEN","1","","","2").length,1);assert.equal(C.search(v.data,"texto").total,3);assert.equal(C.select(v.data,"TOB","1","1").length,1)});
test("producto importado se valida contra original y localizadores",async()=>{const v=await M.validate(raw,null,"local");assert.equal((await M.validate(raw,v.bundle,"importado")).hash,v.hash);v.bundle.index.books.GEN.chapters[0].verses["1"]=[999];await assert.rejects(M.validate(raw,v.bundle,"importado"),/Mapa de versículos/)});
test("rechaza original de otra huella",async()=>{const v=await M.validate(raw,null,"local");await assert.rejects(M.validate(new TextEncoder().encode(JSON.stringify(sample)+" "),v.bundle,"importado"),/huella/)});
test("paquete conserva bytes y procedencia",async()=>{const v=await M.validate(raw,null,"local");const p=M.unpack(M.pack(raw,v.bundle,"local","NBLA"));assert.equal(p.code,"NBLA");assert.equal(await M.sha(p.raw),v.hash)});
test("interfaz autónoma sin conexiones API",()=>{const html=fs.readFileSync("biblioteca-documental/index.html","utf8");assert.match(html,/connect-src 'self';/);assert.doesNotMatch(html,/connect-src[^;]*https?:/);for(const f of ["app.js","model.js","vault.js","bible-core.js"]){assert.doesNotMatch(fs.readFileSync("biblioteca-documental/"+f,"utf8"),/\bfetch\s*\(|https?:\/\//)}});

vm.runInContext(fs.readFileSync("biblioteca-documental/historical.js","utf8"),ctx);
test("manifiesto W3.2H: diez fuentes y totales históricos",()=>{const h=ctx.SNBDAHistorical;assert.equal(Object.keys(h).length,10);for(const [k,n] of [["item_count",343093],["distinct_chapter_count",12212],["chapter_count",12222]])assert.equal(Object.values(h).reduce((s,r)=>s+r[k],0),n);for(const [code,r] of Object.entries(h)){assert.equal(ctx.SNBDAIdentify(r.source_sha256,r.size_bytes),code);assert.equal(ctx.SNBDAIdentify(r.index_sha256,r.index_bytes,"index"),code);assert.equal(ctx.SNBDAIdentify(r.source_sha256,r.size_bytes+1),null)}});
test("importación conjunta restringida a huellas históricas",()=>{const html=fs.readFileSync("biblioteca-documental/index.html","utf8"),app=fs.readFileSync("biblioteca-documental/app.js","utf8");assert.match(html,/id="batchFiles" multiple/);assert.match(app,/SNBDAIdentify/);assert.match(app,/SNBDAHistoricalCheck/);assert.match(app,/índice histórico exacto/);assert.doesNotMatch(app,/\bfetch\s*\(/)});

vm.runInContext(fs.readFileSync("biblioteca-documental/acceptance.js","utf8"),ctx);
const A=ctx.SNBDAAcceptance;
test("coordenadas nativas y expansión de intervalos con raya en",async()=>{const v=await M.validate(new TextEncoder().encode(JSON.stringify({books:[{usfm:"GEN",chapters:[{usfm:"GEN.1",items:[item("1–3","prueba"),item("4","prueba")]},{usfm:"GEN.1",items:[item("1","prueba")]}]}]})),null,"local");const s=A.coordinates(v);assert.equal(s.size,4);assert.ok(s.has("GEN.1.2"));const r=A.compareCoordinates(new Map([["a",s],["b",new Set(["GEN.1.1","GEN.1.5"])]]));assert.equal(r.pairs,1);assert.equal(r.common,1);assert.equal(r.exclusive,4);assert.equal(r.union,5);assert.equal(r.intersection,1)});
test("colección vacía no obtiene cierre",async()=>{const r=await A.verify(async()=>{throw Error("no")},[],{reader:true,persistence:true,no_remote:true});assert.equal(r.verdict,"INCOMPLETO_O_NO_CONFORME");assert.equal(r.editions.length,10);assert.equal(r.checks.ten_originals,false)});
test("cierre requiere totales, identidad y confirmaciones manuales",()=>{const editions=Object.entries(ctx.SNBDAHistorical).map(([code,stats])=>({code,stats,exact:true,read:true,john:true,search:true,special:true})),coord={pairs:45,common:1403825,exclusive:76526,union:35855,intersection:31080},manual={reader:true,persistence:true,no_remote:true};assert.equal(A.assess(editions,coord,manual).verdict,"CONFORME");assert.equal(A.assess(editions,coord,{...manual,no_remote:false}).verdict,"PENDIENTE_ACEPTACION_MANUAL");assert.equal(A.assess(editions,{...coord,common:1},manual).verdict,"INCOMPLETO_O_NO_CONFORME");editions[0].exact=false;assert.equal(A.assess(editions,coord,manual).verdict,"INCOMPLETO_O_NO_CONFORME")});
test("interfaz de cierre local exporta informe y no utiliza red",()=>{const html=fs.readFileSync("biblioteca-documental/index.html","utf8"),app=fs.readFileSync("biblioteca-documental/app.js","utf8"),source=fs.readFileSync("biblioteca-documental/acceptance.js","utf8");assert.match(html,/id="verifyClosure"/);assert.match(app,/SN_BDA_01_2_verificacion.json/);assert.doesNotMatch(source,/\bfetch\s*\(|https?:\/\//)});

for(const file of ["app.js","acceptance.js","historical.js","model.js","vault.js","bible-core.js"]){test("Sintaxis ejecutable: "+file,()=>{assert.doesNotThrow(()=>new vm.Script(fs.readFileSync("biblioteca-documental/"+file,"utf8"),{filename:file}))})}
test("arranque de interfaz y botones con almacén local simulado",async()=>{
 const html=fs.readFileSync("biblioteca-documental/index.html","utf8"),elements=new Map();
 function elem(){return {hidden:false,disabled:false,value:"",checked:false,textContent:"",children:[],replaceChildren(...x){this.children=x;if(x[0]?.value!==undefined)this.value=x[0].value},append(...x){this.children.push(...x)},querySelectorAll(){return []}}}
 for(const match of html.matchAll(/id="([^"]+)"/g))elements.set(match[1],elem());
 const el=id=>elements.get(id);let unlocked=false,configured=false;
 const vault={isUnlocked:()=>unlocked,inspect:async()=>({configured,entries:[]}),unlock:async(pass,mode)=>{if(pass.length<14)throw Error("Frase demasiado corta");configured=true;unlocked=true},lock(){unlocked=false}};
 const sandbox={window:null,SNBDA:{codes:["NBLA","LBLA"]},SNPBibleCore:{},SNPBibleVault:()=>vault,Option:function(t,v){this.textContent=t;this.value=v},document:{getElementById:el,querySelectorAll:()=>[...elements.values()],createElement:elem,createTextNode:x=>x}};sandbox.window=sandbox;
 vm.runInNewContext(fs.readFileSync("biblioteca-documental/app.js","utf8"),sandbox);
 await new Promise(r=>setImmediate(r));
 assert.match(el("status").textContent,/Crear biblioteca/);assert.equal(el("create").disabled,false);assert.equal(el("open").disabled,true);
 el("pass").value="corta";await el("create").onclick();assert.match(el("status").textContent,/No completado/);
 el("pass").value="frase de prueba local";await el("create").onclick();assert.equal(el("private").hidden,false);assert.equal(el("preview").hidden,true);assert.equal(el("bibleRecovery").hidden,false);assert.equal(el("reader").hidden,true);
 await el("lock").onclick();assert.equal(el("private").hidden,true);assert.equal(el("open").disabled,false);
 el("pass").value="frase de prueba local";await el("open").onclick();assert.equal(el("private").hidden,false);
});

test("lector prioritario y procedimientos técnicos plegables",()=>{const s=fs.readFileSync("biblioteca-documental/index.html","utf8");assert.ok(s.indexOf('id="reader"')<s.indexOf('id="private"'));assert.match(s,/id="bibleTechnical"/);assert.match(s,/href="libros\/"/);assert.match(fs.readFileSync("biblioteca-documental/app.js","utf8"),/bibleTechnical.*open=false/)});

test("sesión local usa claves no exportables y no guarda contraseñas ni realiza conexiones",()=>{const s=fs.readFileSync("biblioteca-documental/session.js","utf8");assert.doesNotThrow(()=>new vm.Script(s));assert.doesNotMatch(s,/\bfetch\s*\(|https?:\/\//);assert.match(s,/DEVICE="device-v2"/);assert.match(s,/keys:\{\.\.\.\(old\?\.keys\|\|\{\}\),\.\.\.keys\}/);assert.doesNotMatch(s,/\bexpires\b|localStorage\.setItem\([^\n]*\bpass\b/);assert.match(fs.readFileSync("biblioteca-documental/vault.js","utf8"),/candidate.extractable!==false/)});

test("acceso persistente no tiene vencimiento ni comprobaciones periódicas y permite cierre explícito",()=>{const s=fs.readFileSync("biblioteca-documental/session.js","utf8");assert.doesNotMatch(s,/\bsetTimeout\s*\(|\bsetInterval\s*\(|visibilitychange|pageshow|Date\.now/);assert.match(s,/msg\?\.kind!=="lock"/);assert.match(s,/s\.delete\(DEVICE\);s\.delete\(LEGACY\)/);assert.match(s,/if\(!remember\)return \{mode:"manual"/);assert.match(s,/old\?\.id\|\|random\(\)/)});
