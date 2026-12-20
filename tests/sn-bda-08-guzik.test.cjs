"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),crypto=require("node:crypto");
require("../biblioteca-documental/estudio/guzik-paquete.js");
const P=globalThis.SNGuzikPackage,ID="SN-BDA-08-GUZIK-ES";
const canonical=[{code:"GEN",chapters:2}];
const hash=b=>crypto.createHash("sha256").update(b).digest("hex"),json=o=>Buffer.from(JSON.stringify(o));
function makeZip(entries){
 const body=[],directory=[];let offset=0;
 for(const [path,raw] of entries){
  const name=Buffer.from(path),h=Buffer.alloc(30);h.writeUInt32LE(0x04034b50);h.writeUInt32LE(raw.length,18);h.writeUInt32LE(raw.length,22);h.writeUInt16LE(name.length,26);
  const c=Buffer.alloc(46);c.writeUInt32LE(0x02014b50);c.writeUInt32LE(raw.length,20);c.writeUInt32LE(raw.length,24);c.writeUInt16LE(name.length,28);c.writeUInt32LE(offset,42);
  body.push(h,name,raw);directory.push(c,name);offset+=h.length+name.length+raw.length;
 }
 const dir=Buffer.concat(directory),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50);end.writeUInt16LE(entries.length,8);end.writeUInt16LE(entries.length,10);end.writeUInt32LE(dir.length,12);end.writeUInt32LE(offset,16);
 return Buffer.concat([...body,dir,end]);
}
function fixture({badHash=false,unsafe=false,missing=false}={}){
 const path="capitulos/GEN/GEN_001.json",records=[{id:"r1",tipo:"texto",comentario:"Comentario de prueba",encabezado:null,nivel:null,referencias:[]}];
 const block={obra_id:ID,bloque_id:"b1",libro:"Génesis",encabezado:"Génesis 1",capitulo_inicial:1,capitulo_final:1,n_registros:1,registros:records};
 const files=[[path,json(block)],["indice_libros.json",json({obra_id:ID,libros:[{usfm:"GEN",libro:"Génesis",capitulos_canonicos:2,capitulos:[{capitulo:1,estado:"cubierto",archivo:missing?"capitulos/GEN/GEN_009.json":path,bloque_id:"b1"},{capitulo:2,estado:"pendiente_documento_complementario"}]}]})],["indice_referencias.json",json({})],["pendientes.json",json({})]];
 if(unsafe)files.push(["../contenido.json",json({})]);
 const manifest={paquete:"SN_BDA_08_AMP_01_3_PAQUETE_DOCUMENTAL",version:"1.3.0",obra:{obra_id:ID},metricas:{archivos_capitulo:1,registros_totales:1},archivos:files.map(([ruta,b],i)=>({ruta,bytes_descomprimidos:b.length,sha256:badHash&&i===0?"0".repeat(64):hash(b)}))};
 return makeZip([...files,["manifest.json",json(manifest)]]);
}
test("Guzik abre contenido propio y devuelve ausencia sin inventar otro comentario",async()=>{
 const p=await P.open(fixture(),canonical);assert.equal(p.books.length,1);assert.equal((await p.chapter("GEN",1)).block.registros[0].comentario,"Comentario de prueba");assert.equal((await p.chapter("GEN",2)).block,null);
});
test("Guzik rechaza alteración de hash",async()=>assert.rejects(()=>P.open(fixture({badHash:true}),canonical)));
test("Guzik rechaza rutas ajenas y coordenadas sin archivo",async()=>{await assert.rejects(()=>P.open(fixture({unsafe:true}),canonical));await assert.rejects(()=>P.open(fixture({missing:true}),canonical))});
test("Guzik no cambia las claves de la colección JFB ni inserta HTML de los documentos",()=>{
 const html=fs.readFileSync("biblioteca-documental/estudio/index.html","utf8"),js=fs.readFileSync("biblioteca-documental/estudio/guzik-lector.js","utf8");
 assert.match(html,/id="studyEdition"/);assert.match(html,/id="jfbReader"/);assert.match(html,/id="guzikReader" hidden/);assert.doesNotMatch(js,/innerHTML|\bfetch\(|indexedDB|localStorage/);assert.match(js,/textContent/);
});
test("selector y lector: cargar, consultar, cambiar de obra, cerrar documento",async()=>{
 const vm=require("node:vm"),listeners={};class Element{
  constructor(tag="div"){this.tagName=tag;this.children=[];this.hidden=false;this.value="";this.files=[];this.disabled=false;this.textContent="";this.classList=new Set();this.classList.remove=this.classList.delete.bind(this.classList)}
  append(el){this.children.push(el);if(el.tagName==="option"&&this.children.length===1)this.value=el.value}
  replaceChildren(){this.children=[];this.value=""}
  get options(){return this.children}
  addEventListener(event,fn){listeners[event]=fn}
 }
 const ids="studyEdition jfbReader jfbManagement guzikReader guzikFile guzikOpen guzikClose guzikStatus guzikLookup guzikBook guzikChapter guzikImport guzikQueryStatus guzikOutput guzikSmaller guzikLarger guzikPermission guzikToken guzikSave guzikPublish guzikRecover guzikOpenSaved guzikLocalStatus guzikPrivateStatus book chapter verse reader lock".split(" ");
 const el=Object.fromEntries(ids.map(id=>[id,new Element()]));
 // Real select elements automatically select their first option after its value is assigned.
 const doc={getElementById:id=>el[id],createElement:tag=>{const e=new Element(tag);if(tag==="option"){let value="";Object.defineProperty(e,"value",{get:()=>value,set:v=>{value=v;for(const p of Object.values(el))if(p.children[0]===e)p.value=v}})}return e}};
 el.studyEdition.value="jfb";
 const bytes=fixture();let unlocked=true,saved=null;const key=await crypto.webcrypto.subtle.generateKey({name:"AES-GCM",length:256},false,["encrypt","decrypt"]);require("../biblioteca-documental/estudio/guzik-privado.js");const PV=globalThis.SNGuzikPrivate;const context={document:doc,window:{SNBDA08:{books:canonical},SNGuzikPackage:P,SNGuzikPrivate:{...PV,read:async()=>saved,save:async v=>{saved=v}},SNBDA08StudySession:{isUnlocked:()=>unlocked,sealGuzik:b=>PV.seal(key,b),unsealGuzik:b=>PV.unseal(key,b)},addEventListener:(event,fn)=>{listeners[event]=fn}},URLSearchParams,Uint8Array,console};
 vm.runInNewContext(fs.readFileSync("biblioteca-documental/estudio/guzik-lector.js","utf8"),context);
 await new Promise(resolve=>setImmediate(resolve));assert.equal(el.jfbReader.hidden,false);el.studyEdition.value="guzik";el.studyEdition.onchange();assert.equal(el.jfbReader.hidden,true);
 el.guzikFile.files=[{size:bytes.length,arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)}];
 await el.guzikOpen.onclick();assert.equal(el.guzikLookup.hidden,false);assert.equal(el.guzikOutput.children.length,2);el.guzikPermission.checked=true;el.guzikPermission.onchange();assert.equal(el.guzikSave.disabled,false);await el.guzikSave.onclick();assert.ok(saved);assert.notDeepEqual(saved,bytes);
 el.guzikChapter.value="2";el.guzikChapter.onchange();await el.guzikLookup.onsubmit({preventDefault(){}});assert.match(el.guzikQueryStatus.textContent,/No se dispone/);
 el.studyEdition.value="jfb";el.studyEdition.onchange();assert.equal(el.jfbReader.hidden,false);assert.equal(el.guzikReader.hidden,true);
 el.guzikClose.onclick();assert.equal(el.guzikLookup.hidden,true);assert.equal(el.guzikOutput.children.length,0);el.studyEdition.value="guzik";await el.studyEdition.onchange();assert.equal(el.guzikLookup.hidden,false);unlocked=false;await listeners["sn-study-session-change"]();assert.equal(el.guzikLookup.hidden,true);assert.equal(el.guzikOutput.children.length,0);
});
test("cifrado dedicado Guzik: recuperación íntegra, otra clave, manipulación y separación de JFB",async()=>{
 require("../biblioteca-documental/estudio/guzik-privado.js");require("../biblioteca-documental/estudio/privado.js");
 const V=globalThis.SNGuzikPrivate,J=globalThis.SNBDA08Private,key=await crypto.webcrypto.subtle.generateKey({name:"AES-GCM",length:256},false,["encrypt","decrypt"]),other=await crypto.webcrypto.subtle.generateKey({name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
 const original=new Uint8Array(fixture()),enc=await V.seal(key,original);
 assert.deepEqual(await V.unseal(key,enc),original);await assert.rejects(()=>V.unseal(other,enc));await assert.rejects(()=>J.unseal(key,enc));
 const tampered=enc.slice();tampered[tampered.length-1]^=1;await assert.rejects(()=>V.unseal(key,tampered));assert.notDeepEqual(await V.seal(key,original),enc)
});
test("respaldo remoto: solo destino privado Guzik, verificación de huella y no sobrescritura",async()=>{
 const V=globalThis.SNGuzikPrivate,key=await crypto.webcrypto.subtle.generateKey({name:"AES-GCM",length:256},false,["encrypt","decrypt"]),enc=await V.seal(key,new Uint8Array(fixture()));
 let remoteBytes=null,writes=0,privateRepo=true;const sha="a".repeat(40),requests=[];
 const transport=async(url,opts)=>{requests.push([url,opts.method]);const reply=(v,status=200)=>({ok:status>=200&&status<300,status,json:async()=>v});
  if(url.endsWith("/scriptura-nexus-biblioteca-privada"))return reply({full_name:"neuronova-apps/scriptura-nexus-biblioteca-privada",private:privateRepo,visibility:privateRepo?"private":"public",default_branch:"main"});
  if(url.includes("/git/blobs/"))return reply({sha,encoding:"base64",content:Buffer.from(remoteBytes).toString("base64")});
  assert.match(url,/\/contents\/biblia-estudio-guzik\/coleccion\.bin/);
  if(opts.method==="PUT"){writes++;remoteBytes=new Uint8Array(Buffer.from(JSON.parse(opts.body).content,"base64"));return reply({})}
  return remoteBytes?reply({sha,size:remoteBytes.length}):reply({},404)
 };
 const r=V.remote("github_pat_TEST",transport);assert.equal(await r.publish(enc),enc.length);assert.equal(writes,1);assert.deepEqual(await V.unseal(key,await r.get(await r.meta())),new Uint8Array(fixture()));await assert.rejects(()=>r.publish(enc));assert.equal(writes,1);privateRepo=false;await assert.rejects(()=>r.publish(enc));assert.equal(writes,1);assert.ok(!requests.some(([u])=>u.includes("/biblia-estudio/coleccion")));
});
