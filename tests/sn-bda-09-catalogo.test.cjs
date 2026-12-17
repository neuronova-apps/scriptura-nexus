const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const M=require("../biblioteca-documental/interlineal/catalogo.js"),C=require("../biblioteca-documental/interlineal/catalogo-cache.js");
const ref={texts:new Map([[M.norm("Texto sintético."),[{book:"GEN",chapter:"GEN.1",labels:["1"]}]]]),coords:new Set(["GEN.1.1","GEN.1.2"])};
const block={text:"Texto sintético.",label:{bookRaw:"Gn",chapterRaw:"1",verseRaw:"1"}};
test("coincidencia requiere etiqueta y texto, no nombre de archivo",()=>{assert.deepEqual(M.match(block,ref).coords,["GEN.1.1"]);assert.equal(M.match({...block,label:{...block.label,verseRaw:"2"}},ref).state,"no-exact-match");assert.equal(M.match({...block,label:null},ref).state,"no-label-or-short");assert.equal(M.match({...block,text:"Texto diferente"},ref).state,"no-exact-match")});
test("ambigüedad conserva reserva y no fuerza coordenada",()=>{const r={texts:new Map([[M.norm(block.text),[{book:"GEN",chapter:"GEN.1",labels:["1"]},{book:"GEN",chapter:"GEN.2",labels:["1"]}]]])};assert.equal(M.match({...block,label:{verseRaw:"1"}},r).state,"ambiguous")});
test("nodos directos españoles y notas se separan",()=>{assert.equal(M.spanish({tag:"#text",text:"ejemplo"}),"ejemplo");assert.equal(M.spanish({tag:"span",lang:"he",text:"א"}),"");assert.equal(M.spanish({tag:"sup",text:"a"}),"");assert.equal(M.spanish({tag:"span",role:"label-candidate",text:"1"}),"")});
test("informe conserva solapamientos y pendientes sin texto",()=>{const rows=[0,1].map(file=>({file,start:0,end:0,groups:2,state:"normalized-text-and-label",coords:["GEN.1.1"]}));const a=M.audit(rows,ref,2);assert.equal(a.counts.covered,1);assert.equal(a.counts.overlaps,1);assert.deepEqual(a.missing,["GEN.1.2"])});
test("índice cifrado vinculado a colección y versión",async()=>{const key=await crypto.subtle.generateKey({name:"AES-GCM",length:256},false,["encrypt","decrypt"]),a=[{file:1,coords:["GEN.1.1"]}],b=await C.seal(key,"binding",a);assert.deepEqual(await C.unseal(key,"binding",b),a);await assert.rejects(()=>C.unseal(key,"wrong",b))});
test("consulta sin transmisión y sin importación de originales",()=>{const h=fs.readFileSync("biblioteca-documental/interlineal/consulta.html","utf8"),a=fs.readFileSync("biblioteca-documental/interlineal/consulta-app.js","utf8");assert.match(h,/connect-src 'none'/);assert.doesNotMatch(h,/type="file"/);assert.doesNotMatch(a,/\bfetch\(|innerHTML|localStorage/);assert.doesNotThrow(()=>new vm.Script(a))});

function contextFixture(){
 const keys=["Texto sintético inicial bastante largo","Texto sintético central bastante largo","Texto sintético final bastante largo"].map(M.norm);
 const ref={texts:new Map(),byCoordinate:new Map()};
 keys.forEach((key,i)=>{ref.texts.set(key,[{book:"GEN",chapter:"GEN.1",labels:[String(i+1)]}]);ref.byCoordinate.set("GEN.1."+(i+1),[{key,labels:[String(i+1)]}])});
 const blocks=keys.map((key,i)=>({text:key,label:{verseRaw:String(i+1)}}));
 blocks[1].text=M.norm("Texto sintético central bastante extensa");
 const rows=blocks.map((b,i)=>({file:0,start:i,end:i,groups:1,...M.match(b,ref)}));return {ref,blocks,rows};
}
test("conciliación acotada entre dos anclas exactas con similitud y etiqueta",()=>{const {ref,blocks,rows}=contextFixture();assert.equal(rows[1].state,"no-exact-match");M.reconcile(blocks,rows,ref);assert.equal(rows[1].state,"context-label-text");assert.deepEqual(rows[1].coords,["GEN.1.2"]);assert.equal(rows[1].evidence.left,"GEN.1.1");assert.ok(rows[1].evidence.similarity>=.78)});
test("no atribuir por secuencia sola, etiqueta contradictoria o ancla ausente",()=>{for(const change of [x=>x.blocks[1].text="otro texto incompatible",x=>x.blocks[1].label.verseRaw="8",x=>x.rows[2].coords=[],x=>x.blocks[1].label.bookRaw="Mt"]){const x=contextFixture();change(x);M.reconcile(x.blocks,x.rows,x.ref);assert.equal(x.rows[1].coords.length,0)}});
test("no cruzar capítulos ni usar coincidencia contextual como ancla",()=>{for(const change of [x=>x.rows[2].coords=["GEN.2.3"],x=>x.rows[0].state="context-label-text"]){const x=contextFixture();change(x);M.reconcile(x.blocks,x.rows,x.ref);assert.equal(x.rows[1].coords.length,0)}});
test("reporte conserva evidencia contextual y localizadores sin texto",()=>{const {ref,blocks,rows}=contextFixture();ref.coords=new Set(["GEN.1.1","GEN.1.2","GEN.1.3"]);M.reconcile(blocks,rows,ref);const a=M.audit(rows,ref,1);assert.equal(a.contextual.length,1);assert.equal(a.unresolved.length,0);assert.equal(a.counts.covered,3);assert.ok(!JSON.stringify(a).includes("sintético"))});

test("variante inferior al umbral permanece pendiente aun con anclas exactas",()=>{const {ref,blocks,rows}=contextFixture();blocks[1].text=M.norm("Texto sintético central muy largo");const key=ref.byCoordinate.get("GEN.1.2")[0].key;assert.ok(M.similarity(M.norm(blocks[1].text),key)<.78);M.reconcile(blocks,rows,ref);assert.equal(rows[1].state,"no-exact-match");assert.deepEqual(rows[1].coords,[])});

 test("ruta inequívoca de revisión y exportación versionada",()=>{const p="biblioteca-documental/interlineal/",read=n=>fs.readFileSync(p+n,"utf8");assert.equal(read("consulta.html"),read("consulta-0932.html"));assert.equal(read("catalogo.js"),read("catalogo-0932.js"));assert.equal(read("consulta-app.js"),read("consulta-app-0932.js"));assert.match(read("consulta-0932.html"),/src="catalogo-0932\.js"/);assert.match(read("consulta-0932.html"),/src="consulta-app-0932\.js"/);assert.match(read("consulta-app-0932.js"),/M\.VERSION!==EXPECTED/);assert.match(read("consulta-app-0932.js"),/SN_BDA_09_3_catalogo_09\.3-index-2\.json/);assert.match(read("custodia.html"),/href="consulta-0943\.html\?v=ui9-opt2"/)});

const F=require("../biblioteca-documental/interlineal/catalogo-0933.js");
function boundaryFixture(){
 const coords=["GEN.1.30","GEN.1.31","GEN.2.1","GEN.2.2"],keys=["Texto de prueba primero bastante largo","Texto de prueba segundo bastante largo","Texto de prueba tercero bastante largo","Texto de prueba cuarto bastante largo"].map(M.norm);
 const ref={coords:new Set(coords),texts:new Map(),byCoordinate:new Map()};
 coords.forEach((c,i)=>{const a=c.split("."),labels=[a[2]];ref.texts.set(keys[i],[{book:a[0],chapter:a.slice(0,2).join("."),labels}]);ref.byCoordinate.set(c,[{key:keys[i],labels}])});
 const blocks=keys.map((text,i)=>({text,label:{verseRaw:coords[i].split(".")[2]}}));blocks[2].label.chapterRaw="2";blocks[2].text=keys[2]+"x";
 const rows=blocks.map((b,i)=>({file:0,start:i,end:i,groups:1,...M.match(b,ref)}));rows[1].coords=[];rows[1].state="no-label-or-short";blocks[1].label=null;return {coords,ref,blocks,rows};
}
test("segunda conciliación cruza límite de capítulo con anclas exactas y evidencia independiente",()=>{const x=boundaryFixture(),a=F.extend(x.blocks,x.rows,x.ref);assert.deepEqual(a.map(r=>r.coords[0]),x.coords);assert.equal(a[1].evidence.method,"unique-exact-unlabeled");assert.equal(a[2].state,"boundary-label-text");assert.equal(x.rows[1].coords.length,0)});
test("segunda conciliación rechaza etiqueta contradictoria o texto sin soporte",()=>{for(const change of [x=>x.blocks[2].label.chapterRaw="3",x=>x.blocks[1].text="texto incompatible",x=>x.rows[3].state="context-label-text",x=>x.blocks[2].label.bookRaw="Mt"]){const x=boundaryFixture();change(x);assert.equal(F.extend(x.blocks,x.rows,x.ref)[2].coords.length,0)}});
test("segunda conciliación no fuerza bloque sin etiqueta si el texto no es exacto global único",()=>{const x=boundaryFixture();x.ref.texts.get(x.blocks[1].text).push({book:"EXO",chapter:"EXO.1",labels:["31"]});assert.equal(F.extend(x.blocks,x.rows,x.ref)[1].coords.length,0)});
test("segunda conciliación conserva informe previo y añade matriz separada",()=>{const x=boundaryFixture(),a=F.extend(x.blocks,x.rows,x.ref),r=F.audit(a,x.ref,1);assert.equal(r.version,"09.3-index-3");assert.equal(r.counts.covered,4);assert.equal(r.boundary.length,2);assert.equal(r.unresolved.length,0)});
test("ruta 0933 utiliza índice anterior sin sobrescribirlo",()=>{const p="biblioteca-documental/interlineal/",h=fs.readFileSync(p+"consulta-0933.html","utf8"),a=fs.readFileSync(p+"consulta-app-0933.js","utf8");assert.match(h,/catalogo-0933\.js/);assert.match(a,/opened\.m\.id\+"\|"\+M\.BASE/);assert.match(a,/M\.refine/);assert.match(a,/SN_BDA_09_3_catalogo_09\.3-index-3\.json/);assert.doesNotThrow(()=>new vm.Script(a))});

const L=require("../biblioteca-documental/interlineal/linguistica-0941.js");
const lf=(lang,shape,text)=>({lang,shape,text}),h=x=>lf("he","hebrew-script",x),g=x=>lf("el","greek-script",x),e=(x,s="other-field")=>lf("en-US",s,x);
test("campos AT candidatos con morfología antes de Strong, homónimos no son Strong",()=>{const a=L.classify({fields:[h("בָּ"),e("ba"),e("1","integer"),h("ב"),e("b"),h("ב"),e("b 1"),e("NCMSA","uppercase-code"),e("123","integer")]});assert.equal(a.fields[0].kind,"surface");assert.equal(a.fields[3].kind,"lemma");assert.equal(a.fields[2].kind,"homonym");assert.equal(a.fields.at(-1).code,"H123");assert.ok(a.complete)});
test("AT sin morfología reconocida no inventa Strong; escritura no determina arameo",()=>{const a=L.classify({fields:[h("ב"),e("b"),h("ב"),e("12","integer")]});assert.equal(a.script,"hebrew-script");assert.equal(a.fields.at(-1).code,undefined);assert.equal(a.complete,false)});
test("patrón NT simple conserva candidatos y deja campo inicial sin asignar",()=>{const a=L.classify({fields:[e("a"),g("λόγος"),e("logos"),g("λόγος"),e("logos"),e("NNSM","uppercase-code"),e("3056","integer"),e("33.100","decimal-code")]});assert.equal(a.fields[6].code,"G3056");assert.equal(a.fields[7].kind,"louw");assert.equal(a.fields[0].kind,"other");assert.ok(a.complete)});
test("patrones NT múltiples y números aislados no se fuerzan",()=>{for(const fields of [[g("λόγος")],[g("λόγος"),e("3056","integer")],[g("λόγος"),g("θεός"),e("3056","integer")]])assert.ok(!L.classify({fields}).fields.some(f=>f.code))});
test("informe lingüístico no exporta textos ni códigos individuales",()=>{const a=L.count();L.tally(a,{fields:[h("ב"),e("b")]});const r=L.report(a,1,{version:"09.3-index-3",counts:{groups:1}});assert.equal(r.counts.groups,1);assert.equal(r.counts.unassigned,1);assert.ok(!JSON.stringify(r).includes("ב"))});
test("consulta lingüística reutiliza índice 0933 y cifra solo informe agregado",()=>{const p="biblioteca-documental/interlineal/",a=fs.readFileSync(p+"consulta-app-0941.js","utf8"),h=fs.readFileSync(p+"consulta-0941.html","utf8");assert.match(a,/EXPECTED="09\.3-index-3"/);assert.match(h,/linguistica-0941\.js/);assert.match(a,/L\.classify\(x\)/);assert.match(a,/C\.seal/);assert.doesNotMatch(h,/type="file"/);assert.doesNotThrow(()=>new vm.Script(a))});

const X=require("../biblioteca-documental/interlineal/cotejo-0942.js");
test("cotejo de lema exacto, diacríticos, diferencia y ausencia sin alterar el código",()=>{const p={entries:{G3056:[{lemma:"λόγος"}],H123:[{lemma:"אָב"}],H124:[{lemma:"אב"},{lemma:"אָב"}]}};assert.equal(X.compare("G3056","λόγος",p),"exact");assert.equal(X.compare("G3056","λογος",p),"normalized");assert.equal(X.compare("G3056","θεός",p),"different");assert.equal(X.compare("H123","אב",p),"normalized");assert.equal(X.compare("H124","אב",p),"multiple");assert.equal(X.compare("H125","אב",p),"missing");assert.equal(X.compare("H123","ba",p),"no-lemma");assert.equal(X.compare("H123","אב",null),"no-dictionary")});
test("normalización no translitera, no invierte escritura ni cambia consonantes",()=>{assert.equal(X.key("אָב","H"),"אב");assert.notEqual(X.key("בא","H"),X.key("אב","H"));assert.equal(X.key("logos","G"),null);assert.equal(X.key("λόγος","G"),X.key("ΛΟΓΟΣ","G"))});
test("solo coteja códigos candidatos, no inventa números ni lemas",()=>{const a={script:"greek-script",fields:[{kind:"lemma",text:"λόγος"},{kind:"other",text:"3056"},{kind:"strong",code:"G3056",ordinal:6}]},p={entries:{G3056:[{lemma:"λόγος"}]}};const c=X.count();X.tally(c,a,p);X.tally(c,{script:"greek-script",fields:[{kind:"other",text:"3056"}]},p);const r=X.report(c,{version:"09.3-index-3",counts:{groups:2}},{sha256:"a".repeat(64)});assert.equal(r.counts.groups,2);assert.equal(r.counts.states.exact,1);assert.equal(r.counts.withoutStrongCandidate,1);assert.equal(r.counts.distinctCodes,1);assert.doesNotMatch(JSON.stringify(r),/λόγος|G3056/)});
test("cotejo local separado conserva índice, enlaza lector con inicio y no importa originales",()=>{const p="biblioteca-documental/interlineal/",h=fs.readFileSync(p+"consulta-0942.html","utf8"),a=fs.readFileSync(p+"consulta-app-0942.js","utf8"),s=fs.readFileSync(p+"cotejo-0942.js","utf8");assert.match(h,/connect-src 'none'/);assert.match(h,/strong\/es-model\.js/);assert.match(a,/inicio:\$\("verse"\)/);assert.match(a,/dictionary\.identity\.sha256/);assert.match(s,/SN-BDA-STRONG-ES-1\|Editorial Caribe 2002/);assert.doesNotMatch(s,/readwrite|\.put\(|\.objectStore\([^)]*\)\.add\(|\bfetch\(/);assert.doesNotMatch(h,/type="file"/);assert.match(fs.readFileSync("biblioteca-documental/index.html","utf8"),/href="interlineal\/consulta-0943\.html\?v=ui9-opt2"/);assert.doesNotThrow(()=>new vm.Script(a))});

const T=require("../biblioteca-documental/interlineal/portatil-0943.js");
test("copia portátil vinculada a originales y versiones",()=>{assert.notEqual(T.binding("a"),T.binding("b"));assert.throws(()=>T.check({schema:T.VERSION,collection:"b",catalogVersion:T.CAT,rows:[]},"a",null,null,()=>{}),/originales/)});
test("copia derivada separa manifiesto y fragmentos de originales y no fuerza actualización",()=>{const p="biblioteca-documental/interlineal/",s=fs.readFileSync(p+"remoto-catalogo-0943.js","utf8"),a=fs.readFileSync(p+"consulta-app-0943.js","utf8"),h=fs.readFileSync(p+"consulta-0943.html","utf8");assert.match(s,/interlineal\/catalogo-0933\/manifest\.json/);assert.match(s,/interlineal\/catalogo-0933\/parte-/);assert.match(s,/force:false/);assert.match(a,/T\.check/);assert.match(a,/C\.seal/);assert.match(a,/P\.verify/);assert.match(a,/No se sobrescribirá/);assert.match(h,/connect-src https:\/\/api\.github\.com/);assert.doesNotMatch(h,/type="file"/);assert.doesNotThrow(()=>new vm.Script(a))});

require("../biblioteca-documental/interlineal/remoto-catalogo-0943.js");
const RR=globalThis.SNBDA09PortableRemote;
function remoteFixture({failGet=false,losePatch=false}={}){
 const parent="a".repeat(40),tree="b".repeat(40),next="c".repeat(40),nextTree="d".repeat(40);
 let current=parent,seq=0,gets=0,patches=0,manifestId=null;const blobs=new Map(),stages=[];
 const response=(status,body)=>({ok:status>=200&&status<300,status,json:async()=>body,headers:{get:()=>null}});
 const transport=async(url,opts)=>{
  const path=new URL(url).pathname.split("/repos/neuronova-apps/scriptura-nexus-biblioteca-privada")[1],method=opts.method,body=opts.body?JSON.parse(opts.body):null;
  if(path===""){gets++;if(failGet&&gets===1)throw new TypeError("Failed to fetch");return response(200,{full_name:RR.REPO,private:true,visibility:"private",default_branch:"main"})}
  if(path==="/git/ref/heads/main")return response(200,{object:{sha:current}});
  if(path.startsWith("/contents/"))return current===parent?response(404,{}):response(200,{encoding:"base64",size:RR.un64(blobs.get(manifestId)).length,content:blobs.get(manifestId)});
  if(path==="/git/commits/"+parent)return response(200,{tree:{sha:tree}});
  if(path==="/git/blobs"&&method==="POST"){const sha=(++seq).toString(16).padStart(40,"0");blobs.set(sha,body.content);return response(201,{sha})}
  if(path==="/git/trees"){assert.equal(body.base_tree,tree);manifestId=body.tree.find(x=>x.path.endsWith("/manifest.json")).sha;return response(201,{sha:nextTree})}
  if(path==="/git/commits"){assert.deepEqual(body.parents,[parent]);return response(201,{sha:next})}
  if(path==="/git/refs/heads/main"){patches++;assert.equal(body.force,false);current=next;if(losePatch&&patches===1)throw new TypeError("Failed to fetch");return response(200,{})}
  if(path.startsWith("/git/blobs/")){const sha=path.split("/").at(-1),content=blobs.get(sha);return response(200,{sha,encoding:"base64",size:RR.un64(content).length,content})}
  throw Error("Unexpected path "+path)
 };
 return {client:RR.client("github_pat_test",transport,async()=>{}),next,stages,stats:()=>({gets,patches})}
}
test("recupera fallo de red y confirma PATCH de respuesta perdida sin duplicar actualización",async()=>{const f=remoteFixture({failGet:true,losePatch:true}),b=new Blob(["encrypted synthetic bytes"]);const r=await f.client.publish(b,()=>{},s=>f.stages.push(s));assert.equal(r.commit,f.next);assert.equal(f.stats().patches,1);assert.ok(f.stats().gets>=2);assert.ok(f.stages.includes("Creando commit privado…"));const copy=await f.client.download(()=>{},r.commit);assert.equal(await copy.text(),await b.text());});
test("red persistentemente interrumpida identifica operación y limita reintentos",async()=>{let n=0;const c=RR.client("github_pat_test",async()=>{n++;throw new TypeError("Failed to fetch")},async()=>{});await assert.rejects(()=>c.availability(),/Conexión interrumpida al verificar repositorio/);assert.equal(n,3)});
test("publicación conserva paquete cifrado local para reintento y fija commit de verificación",()=>{const a=fs.readFileSync("biblioteca-documental/interlineal/consulta-app-0943.js","utf8");assert.match(a,/T\.binding\(id\)\+"\|pending"/);assert.match(a,/C\.write\(staging,b/);assert.match(a,/remote\.commit\)/);assert.doesNotThrow(()=>new vm.Script(a));});

const PF=require("../biblioteca-documental/interlineal/constancia-0943.js");
function proofFixture(){const id="a".repeat(64),counts={reference:31103,covered:31005,missing:98,states:{"normalized-text-and-label":33105}};return {id,counts,p:{schema:PF.SCHEMA,action:"recovered",collection:id,catalogVersion:"09.3-index-3",linguisticVersion:"09.4-ling-1",crossVersion:"09.4-cotejo-1",counts,dictionarySHA256:"b".repeat(64),remoteCommit:"c".repeat(40),encryptedBytes:4486196,verified:true}}}
test("constancia portátil persiste cifrada y se puede abrir después de recarga",async()=>{const {id,counts,p}=proofFixture(),C=require("../biblioteca-documental/interlineal/catalogo-cache.js"),k=await crypto.subtle.generateKey({name:"AES-GCM",length:256},false,["encrypt","decrypt"]),store=new Map(),adapter={seal:C.seal,unseal:C.unseal,read:async id=>store.get(id),write:async(id,b,g)=>{g();store.set(id,b)}};await PF.save(adapter,k,id,counts,p,()=>{});assert.ok(store.get(PF.key(id)) instanceof Blob);assert.deepEqual(await PF.read(adapter,k,id,counts,()=>{}),p);assert.equal(await PF.read(adapter,k,"d".repeat(64),counts,()=>{}),null);await assert.rejects(()=>PF.read(adapter,k,id,{...counts,covered:1},()=>{}),/incompatible/)});
test("constancia no acepta evidencias de otra colección ni resultados no verificados",()=>{const {id,counts,p}=proofFixture();assert.equal(PF.valid(p,id,counts),true);for(const q of [{...p,verified:false},{...p,collection:"z"},{...p,action:"unknown"},{...p,counts:{...counts,missing:0}}])assert.equal(PF.valid(q,id,counts),false)});
test("consulta carga y conserva constancia sin repetir auditorías",()=>{const p="biblioteca-documental/interlineal/",a=fs.readFileSync(p+"consulta-app-0943.js","utf8"),h=fs.readFileSync(p+"consulta-0943.html","utf8");assert.match(a,/await loadPortableProof\(mark\)/);assert.match(a,/await F\.save/);assert.match(h,/constancia-0943\.js/);assert.doesNotThrow(()=>new vm.Script(a))});

const UI=require("../biblioteca-documental/interlineal/presentacion-095.js");
test("navegación interlineal conserva coordenadas nativas, código exacto y rutas fijas",()=>{assert.deepEqual(UI.coordinate("GEN.14.1"),{book:"GEN",chapter:"14",verse:"1",id:"GEN.14.1"});assert.equal(UI.coordinate("XXX.1.1"),null);assert.equal(UI.coordinate("https://example.org"),null);assert.equal(UI.hash("JHN.1.1"),"#pasaje=JHN.1.1");assert.equal(UI.readerHref("JHN.1.1"),"../#edicion=LBLA&libro=JHN&capitulo=1&inicio=1&fin=1");assert.equal(UI.strongHref("GEN.14.1","H1961"),"../strong/#buscar=H1961&pasaje=GEN.14.1");assert.equal(UI.strongHref("JHN.1.1","G3056"),"../strong/#buscar=G3056&pasaje=JHN.1.1");assert.equal(UI.strongHref("JHN.1.1","javascript:alert(1)"),"../strong/#pasaje=JHN.1.1")});
test("vista compacta conserva todas las apariciones y orden de campos originales",()=>{const fields=[{kind:"surface",text:"λόγος"},{kind:"translit",text:"logos"},{kind:"other",text:"7"},{kind:"lemma",text:"λόγος"},{kind:"translit",text:"logos"},{kind:"strong",code:"G3056",text:"3056"}],a={script:"greek-script",fields};const p=UI.organize(a);assert.deepEqual(p.fields.map(f=>f.text),fields.map(f=>f.text));assert.equal(p.buckets.find(b=>b.kind==="translit").fields.length,2);assert.equal(p.auxiliary.length,1);assert.equal(fields[0].index,undefined);assert.equal(UI.organize({fields:[{kind:"script",text:"λόγος"}]}).unassigned.length,1)});
test("renderizado de grupos incluye definiciones locales y detalle íntegro sin HTML ejecutable",()=>{class N{constructor(tag){this.tag=tag;this.childNodes=[];this.open=false;this.listeners={}}append(n){this.childNodes.push(n)}addEventListener(n,f){this.listeners[n]=f}}const doc={createElement:t=>new N(t)},parent=new N("div"),classified={script:"greek-script",fields:[{kind:"surface",text:"λόγος",lang:"el",ordinal:1},{kind:"lemma",text:"λόγος",lang:"el",ordinal:2},{kind:"strong",text:"3056",code:"G3056",ordinal:3},{kind:"other",text:"<script>test</script>",ordinal:4}]},pack={entries:{G3056:[{lemma:"λόγος",text:"definición sintética"}]}},card=UI.renderGroup(doc,parent,"1",classified,[{ordinal:3,state:"exact"}],pack,"JHN.1.1",L.labels);const flat=n=>[n,...n.childNodes.flatMap(flat)];assert.ok(flat(card).some(n=>n.href==="../strong/#buscar=G3056&pasaje=JHN.1.1"));const d=flat(card).find(n=>n.className==="il-definition");d.open=true;d.listeners.toggle();assert.ok(flat(card).some(n=>n.textContent==="definición sintética"));assert.ok(flat(card).some(n=>n.textContent==="<script>test</script>"));assert.ok(!flat(card).some(n=>n.tag==="script"));const b=UI.renderGroup(doc,parent,"2",classified,[{ordinal:3,state:"no-dictionary"}],null,"JHN.1.1",L.labels);assert.ok(flat(b).some(n=>n.textContent==="Recuperar Strong español"))});
test("integración de vista conserva versiones de datos y retorno entre Strong y Biblia",()=>{const p="biblioteca-documental/",a=fs.readFileSync(p+"interlineal/consulta-app-0943.js","utf8"),s=fs.readFileSync(p+"strong/es-app.js","utf8"),r=fs.readFileSync(p+"app.js","utf8"),h=fs.readFileSync(p+"interlineal/consulta-0943.html","utf8");assert.match(a,/EXPECTED="09\.3-index-3"/);assert.match(a,/U\.renderInterlinear/);assert.match(a,/await openRequested\(mark\)/);assert.match(s,/esInterlinealBack/);assert.match(r,/interlinearLink/);assert.match(h,/presentacion-095\.css/);for(const js of [a,s,r])assert.doesNotThrow(()=>new vm.Script(js))});

test("español próximo preserva relación y no fuerza traducción entre marcadores consecutivos",()=>{const row={nodes:[{role:"label-candidate",text:"1:1"},{text:"En"},{role:"ordinal-marker",text:"1"},{text:"ב",lang:"he"},{text:" "},{text:"el"},{role:"relation-marker",text:"→"},{text:" principio"},{role:"ordinal-marker",text:"2"},{lang:"he",text:"ראשית"},{text:" creó"},{role:"ordinal-marker",text:"3"},{lang:"he",text:"ברא"},{text:" Dios"},{role:"ordinal-marker",text:"4"},{lang:"he",text:"אלהים"},{role:"ordinal-marker",text:"5"},{lang:"he",text:"את"}]},groups=[{marker:2,sourceOrdinals:[2,3]},{marker:8,sourceOrdinals:[8,9]},{marker:11,sourceOrdinals:[11,12]},{marker:14,sourceOrdinals:[14,15]},{marker:16,sourceOrdinals:[16,17]}],a=UI.nearby(row,groups,n=>n.lang?"":n.text);assert.equal(a[0].text,"En");assert.equal(a[1].text,"el principio");assert.equal(a[1].display,"el → principio");assert.equal(a[1].qualified,true);assert.deepEqual(a[1].relations,["→"]);assert.equal(a[2].text,"creó");assert.equal(a[3].text,"Dios");assert.equal(a[3].shared,true);assert.equal(a[4].text,"")});
test("interlineal en columnas: orden fuente, escritura RTL, selección, enlaces y campos íntegros",()=>{class N{constructor(tag){this.tag=tag;this.childNodes=[];this.attrs={};this.listeners={};this.open=false}append(n){this.childNodes=this.childNodes.filter(x=>x!==n);this.childNodes.push(n)}replaceChildren(){this.childNodes=[]}setAttribute(k,v){this.attrs[k]=v}addEventListener(k,f){this.listeners[k]=f}}const doc={createElement:t=>new N(t)},parent=new N("div"),row={nodes:[{text:"creó"},{text:"3"},{text:"ברא",lang:"he"},{text:"Dios"},{text:"4"},{text:"אלהים",lang:"he"}]},groups=[{marker:1,sourceOrdinals:[1,2],fields:[{kind:"surface",text:"ברא",lang:"he"},{kind:"strong",code:"H1254",text:"1254",ordinal:2}]},{marker:4,sourceOrdinals:[4,5],fields:[{kind:"surface",text:"אלהים",lang:"he"},{kind:"strong",code:"H430",text:"430",ordinal:5}]}];const section=UI.renderInterlinear(doc,parent,row,groups,n=>n.lang?"":n.text,g=>({script:"hebrew-script",fields:g.fields}),()=>[],null,"GEN.1.1",L.labels),flat=n=>[n,...n.childNodes.flatMap(flat)],rows=flat(section).filter(n=>n.tag==="tr");assert.ok(rows.every(r=>r.childNodes.length===3));assert.equal(rows[1].childNodes[1].childNodes[0].childNodes[0].dir,"rtl");assert.ok(flat(section).some(n=>n.href==="../strong/#buscar=H430&pasaje=GEN.1.1"));const words=flat(section).filter(n=>n.className==="il-word");words[1].onclick();assert.equal(words[1].attrs["aria-pressed"],"true");assert.ok(flat(section).some(n=>n.textContent==="Detalle del marcador 4"));assert.ok(flat(section).some(n=>n.textContent==="Campos originales y reservas (2)"));});
test("recuperación Strong conserva consulta manual sobre hash inicial",()=>{const s=fs.readFileSync("biblioteca-documental/strong/es-app.js","utf8");assert.match(s,/present\(p\);if\(\$\("esTerm"\)\.value\.trim\(\)\)lookup\(\);else followLink\(\)/)});

test("navegador nuevo remite a recuperación central sin crear una clave independiente",()=>{const p="biblioteca-documental/",h=fs.readFileSync(p+"interlineal/consulta-0943.html","utf8"),a=fs.readFileSync(p+"interlineal/consulta-app-0943.js","utf8"),s=fs.readFileSync(p+"strong/es-app.js","utf8"),c=fs.readFileSync(p+"dispositivos/central/app.js","utf8"),ch=fs.readFileSync(p+"dispositivos/central/index.html","utf8");assert.match(h,/id="recoverBase" href="cierre-0966\.html\?v=ui9-opt2"/);assert.match(a,/!di\.configured\|\|!bi\.configured/);assert.match(s,/!\(await V\.inspect\(\)\)\.configured/);assert.match(c,/destination==="interlineal"/);assert.match(ch,/href="\.\.\/\.\.\/interlineal\/consulta-0965\.html\?v=ui9-opt2"/);assert.doesNotMatch(a,/S\.start\([^;\n]*"create"\)/);for(const code of [a,s,c])assert.doesNotThrow(()=>new vm.Script(code))});

test("referencia española próxima no incorpora notas ni inventa equivalencias para partículas",()=>{const row={nodes:[{text:"texto inicial"},{role:"ordinal-marker",text:"1"},{lang:"he",text:"אב"},{role:"note-marker",text:"b",sup:["b"]},{text:" "},{role:"ordinal-marker",text:"2"},{lang:"he",text:"את"},{text:" otro"},{role:"ordinal-marker",text:"3"},{lang:"he",text:"אב"}]},groups=[{marker:1,sourceOrdinals:[1,2]},{marker:5,sourceOrdinals:[5,6]},{marker:8,sourceOrdinals:[8,9]}],r=UI.nearby(row,groups,n=>n.lang?"":n.text);assert.equal(r[0].display,"texto inicial");assert.equal(r[0].shared,true);assert.equal(r[1].text,"");assert.equal(r[1].display,"");assert.equal(r[2].display,"otro");assert.ok(!JSON.stringify(r).includes('"text":"b"'))});

test("Strong ofrece recuperación visible cuando falta su colección sin crear otra ni perder el pasaje",()=>{const p="biblioteca-documental/strong/",h=fs.readFileSync(p+"index.html","utf8"),a=fs.readFileSync(p+"es-app.js","utf8");assert.match(h,/id="esRecoveryShortcut"[^>]*hidden/);assert.match(h,/id="esOpenRecovery"/);assert.match(a,/\$\("esRecoveryShortcut"\)\.hidden=!u\|\|!!pack/);assert.match(a,/\$\("esOpenRecovery"\)\.onclick=/);assert.match(a,/\$\("esToken"\)\.focus/);assert.match(a,/present\(p\);if\(\$\("esTerm"\)\.value\.trim\(\)\)lookup\(\);else followLink\(\)/);assert.doesNotThrow(()=>new vm.Script(a))});

test("navegación adyacente respeta orden LBLA, límites y reservas sin saltarlas",()=>{
 const a=fs.readFileSync("biblioteca-documental/interlineal/consulta-app-0943.js","utf8"),src=a.slice(a.indexOf(" function adjacentVerse("),a.indexOf(" function syncVerseNavigation(")),adj=vm.runInNewContext(src+"\nadjacentVerse");
 const coords=new Set(["GEN.1.1","GEN.1.2","GEN.1.3","GEN.1.31","GEN.2.1","GEN.50.26","EXO.1.1","REV.22.21"]);
 assert.equal(adj(coords,"GEN.1.2",-1),"GEN.1.1");assert.equal(adj(coords,"GEN.1.2",1),"GEN.1.3");assert.equal(adj(coords,"GEN.1.31",1),"GEN.2.1");assert.equal(adj(coords,"GEN.2.1",-1),"GEN.1.31");assert.equal(adj(coords,"GEN.50.26",1),"EXO.1.1");assert.equal(adj(coords,"EXO.1.1",-1),"GEN.50.26");assert.equal(adj(coords,"GEN.1.1",-1),null);assert.equal(adj(coords,"REV.22.21",1),null);assert.equal(adj(coords,"GEN.9.99",1),null);assert.equal(adj(coords,"GEN.1.1",2),null)
});
test("dos controles actualizan selectores y consultan pasaje con el flujo existente",async()=>{
 const p="biblioteca-documental/interlineal/",a=fs.readFileSync(p+"consulta-app-0943.js","utf8"),h=fs.readFileSync(p+"consulta-0943.html","utf8");
 const src=a.slice(a.indexOf(" function adjacentVerse("),a.indexOf(" async function openRequested("));
 const el={book:{value:"GEN"},chapter:{value:"GEN.1"},verse:{value:"GEN.1.31"},previousVerse:{},nextVerse:{}},ref={coords:new Set(["GEN.1.31","GEN.2.1","GEN.2.2"])},calls=[];
 const ctx={ref,busy:false,report:{},V:{isUnlocked:()=>true},U:UI,$:id=>el[id],chapters:()=>{},verses:()=>{},reader:()=>{},guard:()=>{},op:async fn=>fn(0),showPassage:async()=>calls.push(el.verse.value)};
 const api=vm.runInNewContext(src+"\n({stepVerse,syncVerseNavigation})",ctx);
 api.syncVerseNavigation();assert.equal(el.previousVerse.disabled,true);assert.equal(el.nextVerse.disabled,false);
 await api.stepVerse(1);assert.equal(el.chapter.value,"GEN.2");assert.equal(el.verse.value,"GEN.2.1");assert.deepEqual(calls,["GEN.2.1"]);
 await api.stepVerse(-1);assert.equal(el.verse.value,"GEN.1.31");await api.stepVerse(-1);assert.deepEqual(calls,["GEN.2.1","GEN.1.31"]);
 ctx.busy=true;api.syncVerseNavigation();assert.equal(el.previousVerse.disabled,true);assert.equal(el.nextVerse.disabled,true);await api.stepVerse(1);assert.equal(calls.length,2);
 assert.match(h,/id="previousVerse" type="button" disabled/);assert.match(h,/id="nextVerse" type="button" disabled/);assert.match(a,/stepVerse\(-1\)/);assert.match(a,/stepVerse\(1\)/);assert.doesNotThrow(()=>new vm.Script(a));
});

test("interlineal conserva accesos contextuales superiores sin duplicar enlaces del formulario",()=>{
 const p="biblioteca-documental/interlineal/",h=fs.readFileSync(p+"consulta-0943.html","utf8"),a=fs.readFileSync(p+"consulta-app-0943.js","utf8"),nav=h.match(/<nav class="module-nav"[^>]*>[\s\S]*?<\/nav>/)[0],form=h.match(/<form id="lookup"[^>]*>[\s\S]*?<\/form>/)[0];
 assert.match(nav,/<a href="\.\.\/" id="reader">Biblia<\/a>/);assert.match(nav,/<a href="\.\.\/strong\/" id="strongContext">Strong<\/a>/);assert.doesNotMatch(form,/<a\b/);
 assert.deepEqual([...form.matchAll(/<button[^>]*>([^<]+)<\/button>/g)].map(x=>x[1]),["Consultar interlineal","← Anterior","Siguiente →"]);
 for(const id of ["reader","strongContext"])assert.equal((h.match(new RegExp('id="'+id+'"','g'))||[]).length,1);
 assert.match(h,/pestaña Strong del menú lateral/);
 const el={verse:{value:"GEN.1.2"},reader:{},strongContext:{},strongNotice:{}},ctx={$:id=>el[id],U:require("../biblioteca-documental/interlineal/presentacion-095.js"),dictionary:null,syncVerseNavigation:()=>{}};
 const fn=a.slice(a.indexOf(" function reader(){"),a.indexOf(" function rememberPassage()"));
 vm.runInNewContext(fn+"\nreader()",ctx);assert.equal(el.reader.href,"../#edicion=LBLA&libro=GEN&capitulo=1&inicio=2&fin=2");assert.equal(el.strongContext.href,"../strong/#pasaje=GEN.1.2");assert.equal(el.strongNotice.hidden,false);
 assert.match(a,/\$\("reader"\)\.href="\.\.\/";\$\("strongContext"\)\.href="\.\.\/strong\/"/);assert.doesNotThrow(()=>new vm.Script(a))
});


test("copia privada se conserva dentro de preparación documental y fuera de consulta",()=>{const p="biblioteca-documental/interlineal/",h=fs.readFileSync(p+"consulta-0943.html","utf8"),a=fs.readFileSync(p+"consulta-app-0943.js","utf8");const pos=s=>h.indexOf(s);assert.ok(pos('id="lookup"')<pos('id="result"'));assert.ok(pos('id="result"')<pos('id="manage"'));assert.ok(pos('id="manage"')<pos('id="portable"'));assert.match(h,/<div id="result"><\/div><\/div><details id="manage" hidden><summary>Preparación y verificación documental<\/summary><details id="portable" hidden>/);for(const id of ["portableToken","portableSave","portableRecover","portableReport","portableStatus"])assert.equal((h.match(new RegExp('id="'+id+'"','g'))||[]).length,1);assert.match(a,/\$\("manage"\)\.hidden=!on/);assert.match(a,/\$\("manage"\)\.open=true;\$\("portable"\)\.open=true/);assert.doesNotThrow(()=>new vm.Script(a))});


test("la consulta habitual no muestra información técnica y conserva alertas necesarias",()=>{const p="biblioteca-documental/interlineal/",h=fs.readFileSync(p+"consulta-0943.html","utf8"),a=fs.readFileSync(p+"consulta-app-0943.js","utf8");assert.ok(h.indexOf('id="lookup"')<h.indexOf('id="manage"'));assert.ok(h.indexOf('id="manage"')<h.indexOf('id="technicalInfo"'));for(const id of ["revision","intro","status","lock"]){assert.ok(h.indexOf('id="'+id+'"')>h.indexOf('id="technicalInfo"'));assert.equal(h.split('id="'+id+'"').length,2)}assert.ok(h.indexOf("Consultar nuevo lector")>h.indexOf('id="technicalInfo"'));const nodes={status:{},accessNotice:{}},src=a.slice(a.indexOf(" function status("),a.indexOf(" function add(")),f=vm.runInNewContext(src+"\nstatus",{$:id=>nodes[id]});for(const [message,hidden] of [["Índice 09.3-index-3 disponible. Puedes consultar el interlineal.",true],["1 aparición(es) · consulta local · campos candidatos.",true],["Inicia sesión privada.",true],["No completado: Error de autenticación",false],["Este navegador aún necesita recuperar la biblioteca privada.",false],["Conciliando archivo 1 de 188…",false]]){f(message);assert.equal(nodes.accessNotice.hidden,hidden);assert.equal(nodes.status.textContent,message)}assert.match(a,/\$\("lock"\)\.onclick=async\(\)=>\{await S\.end\(\);locked\(\)\}/);assert.doesNotThrow(()=>new vm.Script(a))});


test("interlineal actualizado inicia en Génesis sin texto y conserva enlaces explícitos",()=>{const p="biblioteca-documental/interlineal/",a=fs.readFileSync(p+"consulta-cor016-app.js","utf8"),h=fs.readFileSync(p+"consulta-0965.html","utf8");const src=a.slice(a.indexOf("function initialPassage("),a.indexOf("\nasync function storageInfo("));const coords=["GEN.1.1","GEN.1.2","HEB.1.1"];for(const [input,want,render] of [[null,"GEN.1.1",null],["HEB.1.1","HEB.1.1","HEB.1.1"],["GEN.1.2","GEN.1.2","GEN.1.2"],["INVALID","GEN.1.1",null]]){const verse={value:""},select=c=>{if(!coords.includes(c))return false;verse.value=c;return true};const f=vm.runInNewContext(src+"\ninitialPassage",{select,$:()=>verse});assert.equal(f(input,coords),render);assert.equal(verse.value,want)}const load=a.slice(a.indexOf("async function load("),a.indexOf("async function file("));assert.match(load,/if\(requested\)await display\(m,\{coord:requested\}\);else\{last=null;\$\("result"\)\.replaceChildren\(\);status\(""\);nav\(\)\}/);assert.match(a,/\$\("lookup"\)\.onsubmit=e=>\{e.preventDefault\(\);op\(m=>display/);assert.match(h,/consulta-cor016-app\.js\?v=1/);assert.doesNotThrow(()=>new vm.Script(a))});


test("selector de orden del interlineal permanece en validación y conserva ambos modos",()=>{const p="biblioteca-documental/interlineal/",h=fs.readFileSync(p+"consulta-0965.html","utf8"),a=fs.readFileSync(p+"consulta-cor016-app.js","utf8");const form=h.match(/<form id="lookup">[\s\S]*?<\/form>/)[0],panel=h.slice(h.indexOf('<details id="reservePanel">'));assert.doesNotMatch(form,/id="order"/);assert.equal(h.split('id="order"').length,2);assert.match(panel,/<select id="order"><option value="document" selected>Documental<\/option><option value="numeric">Numérico de marcadores<\/option><\/select>/);assert.match(a,/\$\("order"\)\.onchange=\(\)=>\{if\(ctx&&last\)op\(m=>display\(m,last\)\)\}/);assert.match(a,/W.render\(document,a,p,view,\$\("order"\).value/);assert.match(a,/select\("GEN.1.1"\)\|\|select\(coords\[0\]\);return null/)});


test("texto español compacto preserva nodos, marcadores y relaciones",()=>{
 const p="biblioteca-documental/interlineal/",W=require("../"+p+"presentacion-cor016.js"),M=require("../"+p+"catalogo-0932.js");
 const css=fs.readFileSync(p+"presentacion-0965.css","utf8"),html=fs.readFileSync(p+"consulta-0965.html","utf8");
 assert.match(css,/\.il965-spanish\{[^}]*white-space:normal;/);
 assert.match(css,/\.il-raw li\{white-space:pre-wrap\}/);
 assert.match(html,/presentacion-0965\.css\?v=ui8-2/);assert.match(html,/presentacion-cor016\.js\?v=1/);
 function element(tag){return {tag,children:[],append(...children){this.children.push(...children)},textContent:"",className:""}}
 const d={createElement:element,createTextNode:text=>({textContent:text})};
 const fixtures=[
  [["spanish-candidate"," \n\tEn"],["ordinal-marker","1"],["spanish-candidate"," el "],["relation-marker","→"],["spanish-candidate","principio"],["ordinal-marker","2"],["spanish-candidate","\n\n\tcreó Dios\u00a0\u00a0"],["ordinal-marker","3"],["spanish-candidate","\n\t."]],
  [["spanish-candidate","Y la tierra"],["ordinal-marker","1"],["spanish-candidate","\r\n\t sin orden"],["relation-marker","←"],["spanish-candidate","\u00a0vacía, y\n"],["ordinal-marker","2"],["spanish-candidate","\tlas aguas."]],
  [["spanish-candidate","Y llamó"],["ordinal-marker","1"],["spanish-candidate","\n  Dios"],["relation-marker","•"],["spanish-candidate"," día: un día."]],
  [["spanish-candidate","Entonces dijo Dios:"],["ordinal-marker","1"],["spanish-candidate","\n\n\tHaya expansión"],["relation-marker","→"],["spanish-candidate","\u00a0en medio de las aguas."]]
 ];
 for(const rows of fixtures){
  const nodes=rows.map(([role,text],ordinal)=>({ordinal,role,text,tag:"#text"})),paragraph={nodes},snapshot=JSON.stringify(paragraph);
  const before=W.sourceSequence(paragraph,M.spanish);
  const section=W.render(d,element("root"),paragraph,{items:[]},"document","GEN.1.1",null,null,M);
  const line=section.children[0].children[1];
  assert.equal(line.className,"il965-spanish");
  assert.deepEqual(line.children.map(n=>n.textContent),before.map(n=>n.kind==="spanish"?n.text.replace(/\s+/gu," "):n.kind==="marker"?" ["+n.text+"] ":" "+n.text+" "));
  assert.equal(line.children.map(n=>n.textContent).join("").replace(/\s/gu,""),before.map(n=>n.kind==="marker"?"["+n.text+"]":n.text).join("").replace(/\s/gu,""));
  assert.equal(JSON.stringify(paragraph),snapshot);
  assert.deepEqual(W.sourceSequence(paragraph,M.spanish),before);
  assert.ok(line.children.every(n=>!/[\r\n\t\u00a0]/u.test(n.textContent)));
 }
});


test("OPT-02: entrada versionada, activación local, pasajes y excepción histórica",()=>{
 const p="biblioteca-documental/",src=fs.readFileSync(p+"interlineal/ruta-0966.js","utf8");
 for(const [query,hash,flag,expected] of [["?v=ui9-opt2","","1","consulta-0965.html?v=ui9-opt2"],["?v=8","#pasaje=HEB.1.1","1","consulta-0965.html?v=ui9-opt2#pasaje=HEB.1.1"],["?v=7","#pasaje=GEN.1.1","1","consulta-0965.html?v=ui9-opt2#pasaje=GEN.1.1"],["?v=ui9-opt2&historico=1","#pasaje=GEN.1.1","1",null],["?v=ui9-opt2","",null,null],["?v=ui9-opt2","#pasaje=GEN.1.1","0",null]]){
  let target=null;vm.runInNewContext(src,{URLSearchParams,location:{search:query,hash,replace:x=>target=x},localStorage:{getItem:()=>flag}});assert.equal(target,expected);
 }
 let target=null;vm.runInNewContext(src,{URLSearchParams,location:{search:"?v=ui9-opt2",hash:"",replace:x=>target=x},localStorage:{getItem:()=>{throw Error("Sin almacenamiento")}}});assert.equal(target,null);
 const pages=["index.html","libros/index.html","strong/index.html","diccionario/index.html","estudio/index.html","historia/index.html","dispositivos/index.html","interlineal/custodia.html","interlineal/auditoria-0961.html","interlineal/motor-0962.html","interlineal/motor-09621.html","interlineal/reproceso-0963.html","interlineal/cotejo-0964.html"];
 for(const page of pages){const h=fs.readFileSync(p+page,"utf8");assert.match(h,/consulta-0943\.html\?v=ui9-opt2"/,page)}
 for(const page of ["dispositivos/central/index.html","interlineal/cierre-0966.html","interlineal/consulta-0965.html","interlineal/consulta-0943.html"]){const h=fs.readFileSync(p+page,"utf8");assert.match(h,/consulta-0965\.html\?v=ui9-opt2(?:#|")/,page)}
 assert.match(fs.readFileSync(p+"interlineal/consulta-0943.html","utf8"),/ruta-0966\.js\?v=ui9-opt2/);
 assert.match(fs.readFileSync(p+"interlineal/consulta-0965.html","utf8"),/presentacion-0965\.css\?v=ui8-2/);
 for(const page of ["app.js","strong/es-app.js"])assert.match(fs.readFileSync(p+page,"utf8"),/consulta-0943\.html\?v=ui9-opt2"/);
});


test("COR-01.6 conserva campos originales y separa ausencias, complementos y reservas",()=>{
 const Z=require("../biblioteca-documental/interlineal/activacion-cor016-core.js");
 const p={ordinal:42,nodes:[{ordinal:2,lang:"he",text:"אב",role:"original-script-candidate"},{ordinal:3,lang:"en-US",text:"1",role:"linguistic-field-unresolved"}]};
 const g={markerNode:0,marker:11,fields:[{node:1,kind:"surface",text:"אב"}],checks:[],cluster:{reserved:p.nodes}},v={items:[g],reserves:p.nodes};
 const ch={markerNode:0,additions:[{node:2,kind:"lemma",lang:"he"}],absence:{kind:"strong"},complements:[{kind:"morph",value:"N",system:"test",referenceOnly:true,sources:[{edition:"test"}]}],reservation:{missing:["surfaceTranslit","lemmaTranslit","morph"]}};
 const row={paragraph:42,changes:[ch],reviews:[],reservedCount:1,counts:{fields:1,absences:1,complements:1,references:1,reservations:1,reviews:0}};
 const actual=Z.apply(p,v,row,()=>"exact");
 assert.equal(actual.items[0].fields[1].text,"אב");assert.equal(actual.reserves.length,1);assert.equal(actual.items[0].correction.complements[0].referenceOnly,true);assert.equal(actual.items[0].fields.some(f=>f.kind==="morph"),false);assert.equal(g.fields.length,1);
 assert.throws(()=>Z.apply(p,v,{...row,reservedCount:0},()=>"exact"));
 assert.throws(()=>Z.apply(p,v,{...row,changes:[{...ch,additions:[{node:1,kind:"lemma",lang:"he"}]}]},()=>"exact"));
 assert.throws(()=>Z.apply(p,v,{...row,changes:[{...ch,reservation:null}]},()=>"exact"));
 const h=fs.readFileSync("biblioteca-documental/interlineal/consulta-0965.html","utf8"),a=fs.readFileSync("biblioteca-documental/interlineal/consulta-cor016-app.js","utf8");
 assert.match(h,/activacion-cor016\.js|activacion-cor016-core\.js/);assert.match(a,/ctx\.correction=await SNBDA_COR016\.open/);assert.match(a,/SNBDA_COR016\.apply/);assert.match(a,/gen24Passed/);
});


test("COR-05.2.2: conserva cobertura, reservas y marcadores; exige acta completa",async()=>{
 require("../biblioteca-documental/interlineal/activacion-cor0522-core.js");
 const A=globalThis.SNBDA_COR0522,collection="synthetic-collection",files=Array.from({length:188},()=>({sha256:"source-synthetic"})),c={o:{m:{id:collection,files}}};
 const hashes=["synthetic-layer"],entries=A.expected.map(([coordinate,file,start,end,groups])=>({coordinate,file,start,end,groups,previousCoordinates:[],originalSha256:"source-synthetic",markerLocations:Array.from({length:groups},(_,i)=>[start,i]),markerNumbers:Array.from({length:groups},(_,i)=>i+1)}));
 const overlay={schema:"SN-BDA-09-COR-05.2.1-COORDINATE-OVERLAY-1",collection,parentDigest:A.PARENT,baseSha256:A.BASE,referenceSha256:A.REFERENCE,layerHashes:hashes,entries};
 // Synthetic fixture: stand in for the accepted digest, rejecting all modifications.
 const snapshot=JSON.stringify(overlay),P={sha:async raw=>new TextDecoder().decode(raw)===snapshot?A.OVERLAY:"different"};
 const historical=Array.from({length:31016},(_,i)=>({file:0,start:i,end:i,coords:["X.1."+(i+1)],groups:i===0?677840-2905-31015:1}));
 const reserves=Array.from({length:223},(_,i)=>({file:1,start:i,end:i,coords:[],groups:i===0?2866-222:1}));
 const recovered=entries.map(({file,start,end,groups})=>({file,start,end,groups,coords:[]}));
 const b={layer:{effective:[...historical,...reserves,...recovered],hashes}};
 const layer=await A.apply(P,c,b,overlay);
 assert.equal(layer.covered.size,31019);assert.equal(layer.reserve.length,223);assert.equal(layer.reserve.reduce((n,r)=>n+r.groups,0),2866);assert.equal(layer.effective.reduce((n,r)=>n+r.groups,0),677840);
 assert.ok(recovered.every(r=>!r.coords.length));assert.ok(entries.every(e=>layer.effective.some(r=>r.cor032===e&&r.coords[0]===e.coordinate)));
 const validation=entries.map((e,i)=>({coordinate:e.coordinate,markers:e.groups,documentary:true,semanticReview:true,linguisticReview:true,automatedWitnesses:i?2:0,exactSpanish:!i}));
 const cert=A.receipt(c,overlay,validation);await A.verify(P,c,b,cert);
 await assert.rejects(A.verify(P,c,b,{...cert,validation:validation.map((x,i)=>i?x:{...x,linguisticReview:false})}));
 await assert.rejects(A.apply(P,c,b,{...overlay,entries:entries.slice(1)}));
 await assert.rejects(A.apply(P,c,{layer:{...b.layer,effective:[...b.layer.effective,{file:2,start:0,end:0,coords:[entries[0].coordinate],groups:1}]}},overlay));
 await assert.rejects(A.apply(P,{o:{m:{id:collection,files:files.map(()=>({sha256:"different"}))}}},b,overlay));
 assert.equal(await A.readActive(null,c,{read:async()=>null},P,{}),null);
});

test("COR-05.2.2: respaldo incremental privado sin sustituir COR-05.1",async()=>{
 require("../biblioteca-documental/interlineal/remoto-cor-sync01.js");
 const R=globalThis.SNBDA_COR_SYNC_REMOTE,paths=[];
 const transport=async url=>{paths.push(url);if(url.endsWith(R.REPO))return {ok:true,json:async()=>({full_name:R.REPO,private:true,visibility:"private",default_branch:"main"})};if(url.endsWith("/git/ref/heads/main"))return {ok:true,json:async()=>({object:{sha:"1".repeat(40)}})};return {status:404,ok:false}};
 await R.client("github_pat_SYNTHETIC",transport).availability();
 await R.client("github_pat_SYNTHETIC",transport,undefined,"cor-05-2-2").availability();
 assert.ok(paths.some(x=>x.includes("/cor-05-1/manifest.json?")));
 assert.ok(paths.some(x=>x.includes("/cor-05-2-2/manifest.json?")));
 assert.throws(()=>R.client("github_pat_SYNTHETIC",transport,undefined,"other"));
 const h=fs.readFileSync("biblioteca-documental/interlineal/consulta-0965.html","utf8");
 assert.match(h,/activacion-cor0522-core\.js\?v=1/);
});


test("COR-05.2.3: inventario fijo, solo candidatos en reserva y cobertura conservada",async()=>{
 require("../biblioteca-documental/interlineal/activacion-cor0522-core.js");
 require("../biblioteca-documental/interlineal/candidatos-cor0523-plan.js");
 require("../biblioteca-documental/interlineal/candidatos-cor0523-core.js");
 const A=globalThis.SNBDA_COR0522,N=globalThis.SNBDA_COR0523,crypto=require("node:crypto"),P={sha:async bytes=>crypto.createHash("sha256").update(bytes).digest("hex")};
 assert.equal(await N.sha(P,N.PLAN),N.PLAN_SHA);
 assert.equal(N.PLAN.length,57);assert.equal(N.PLAN.reduce((s,p)=>s+p.groups,0),1100);
 assert.equal(N.PLAN.filter(p=>N.flags(p).length).length,12);
 const files=Array.from({length:188},()=>({sha256:"synthetic"}));for(const p of N.PLAN)files[p.file].sha256=p.sourceSha256;
 const c={o:{m:{id:N.COLLECTION,files}}};
 const historical=Array.from({length:31019},(_,i)=>({file:0,start:i,end:i,coords:["X.1."+(i+1)],groups:i===0?677840-2866-31018:1}));
 const other=Array.from({length:166},(_,i)=>({file:1,start:i+10000,end:i+10000,coords:[],groups:i===0?1766-165:1}));
 const candidates=N.PLAN.map(({file,start,end,groups})=>({file,start,end,groups,coords:[]}));
 const active={cert:{overlaySha256:A.OVERLAY},layer:{effective:[...historical,...other,...candidates]}};
 assert.equal(N.checkPlan(c,active).length,57);
 assert.throws(()=>N.checkPlan(c,null));
 assert.throws(()=>N.checkPlan(c,{...active,layer:{effective:active.layer.effective.slice(0,-1)}}));
 assert.throws(()=>N.checkPlan(c,{...active,layer:{effective:[...historical,...other,...candidates.map((r,i)=>i?r:{...r,coords:[N.PLAN[0].coordinate]})]}}));
 assert(N.stream(["מִשְׁכָּבִ","י֙"],["מִשְׁכָּבִי֙"]).equal);
 assert(!N.stream(["αβ"],["αγ"]).equal);
 assert(!N.stream([""],[""]).equal);
 assert.equal(N.stream(["α",""],["α"]).missingSourceForms,1);
 assert.equal(N.stream(["α"],["α",""]).missingWitnessForms,1);
 const report={schema:N.SCHEMA,collection:N.COLLECTION,parentActivationSha256:"parent",priorOverlaySha256:A.OVERLAY,planSha256:N.PLAN_SHA,passages:[],activatedInReader:false};
 await assert.rejects(N.validate(P,c,active,report,"parent")); // never accept a partial report
 await assert.rejects(N.validate(P,c,active,{...report,activatedInReader:true},"parent"));
});


test("COR-05.2.3: acta exacta, recuperación acumulativa de 53 coordenadas, cuatro casos reservados",async()=>{
 require("../biblioteca-documental/interlineal/activacion-cor0522-core.js");
 require("../biblioteca-documental/interlineal/candidatos-cor0523-plan.js");
 require("../biblioteca-documental/interlineal/candidatos-cor0523-core.js");
 require("../biblioteca-documental/interlineal/activacion-cor0523-core.js");
 const A=globalThis.SNBDA_COR0522,N=globalThis.SNBDA_COR0523,J=globalThis.SNBDA_COR0523_ACT,crypto=require("node:crypto");
 const files=Array.from({length:188},()=>({sha256:"synthetic"}));for(const p of N.PLAN)files[p.file].sha256=p.sourceSha256;
 const c={o:{m:{id:N.COLLECTION,files}}};
 const historical=Array.from({length:31019},(_,i)=>({file:0,start:i,end:i,coords:["X.1."+(i+1)],groups:i===0?677840-2866-31018:1}));
 const other=Array.from({length:166},(_,i)=>({file:1,start:i+10000,end:i+10000,coords:[],groups:i===0?1766-165:1}));
 const candidates=N.PLAN.map(({file,start,end,groups})=>({file,start,end,groups,coords:[]}));
 const prev={cert:{overlaySha256:A.OVERLAY},layer:{effective:[...historical,...other,...candidates]}};
 const snapshots=new Map([[JSON.stringify(prev.cert),J.PARENT_SHA]]);
 // Synthetic coordinates, marker locations and evidence only: replace pinned digests for this isolated test.
 const passages=N.PLAN.map(p=>{
  const markers=Array.from({length:p.groups},(_,i)=>({paragraph:p.start,markerNode:i,number:i+1}));
  snapshots.set(JSON.stringify({locations:markers.map(m=>[m.paragraph,m.markerNode]),numbers:markers.map(m=>m.number)}),p.markerSha256);
  return {coordinate:p.coordinate,file:p.file,start:p.start,end:p.end,sourceSha256:p.sourceSha256,structuralFlags:N.flags(p),source:{markers},witnesses:[]};
 });
 // Some candidates share identical synthetic locations: hash by plan order for marker validation.
 const expectedMarker=passages.flatMap(x=>[JSON.stringify({locations:x.source.markers.map(m=>[m.paragraph,m.markerNode]),numbers:x.source.markers.map(m=>m.number)})]);
 const report={schema:N.SCHEMA,collection:N.COLLECTION,parentActivationSha256:J.PARENT_SHA,priorOverlaySha256:A.OVERLAY,planSha256:N.PLAN_SHA,passages,activatedInReader:false,counts:N.dimensions(passages)};
 snapshots.set(JSON.stringify(report),J.EVIDENCE_SHA);
 const certificate={schema:J.SCHEMA,collection:N.COLLECTION,parentActivationSha256:J.PARENT_SHA,evidenceSha256:J.EVIDENCE_SHA,planSha256:N.PLAN_SHA,entries:passages.filter(x=>!Object.hasOwn(J.reserved,x.coordinate)).map(x=>({coordinate:x.coordinate,file:x.file,start:x.start,end:x.end,groups:x.source.markers.length,originalSha256:x.sourceSha256,markerLocations:x.source.markers.map(m=>[m.paragraph,m.markerNode]),markerNumbers:x.source.markers.map(m=>m.number),validation:J.notes[x.coordinate]||"Correspondencia semántica, documental y en lengua original; conserva las diferencias de redacción."})),reserved:J.reasons(),counts:J.counts};
 snapshots.set(JSON.stringify(certificate),J.ACT_SHA);
 const queue=N.PLAN.map((p,i)=>[expectedMarker[i],p.markerSha256]).concat(J.accepted.map(p=>[expectedMarker[N.PLAN.indexOf(p)],p.markerSha256]));
 const P={sha:async bytes=>{const s=new TextDecoder().decode(bytes);if(queue.length&&s===queue[0][0])return queue.shift()[1];return snapshots.get(s)||crypto.createHash("sha256").update(bytes).digest("hex")}};
 const act=await J.build(P,c,prev,report,J.PARENT_SHA);
 assert.deepEqual(act,certificate);
 const P2={sha:async bytes=>{const s=new TextDecoder().decode(bytes);const e=certificate.entries.find(x=>JSON.stringify({locations:x.markerLocations,numbers:x.markerNumbers})===s);return e?N.PLAN.find(p=>p.coordinate===e.coordinate).markerSha256:snapshots.get(s)||crypto.createHash("sha256").update(bytes).digest("hex")}};
 assert.equal(J.accepted.length,53);assert.equal(J.accepted.reduce((n,p)=>n+p.groups,0),1042);
 assert.deepEqual(J.reasons().map(x=>x.coordinate),["JOB.9.13","ECC.5.9","EZK.32.32","HEB.2.7"]);
 assert.equal(J.counts.coordinates,31072);assert.equal(J.counts.missingCoordinates,31);
 assert.ok(prev.layer.effective.slice(-57).every(r=>!r.coords.length));
 await assert.rejects(J.verify(P2,c,prev,act,"bad parent"));
 await assert.rejects(J.verify(P2,c,prev,{...act,entries:act.entries.slice(1)},J.PARENT_SHA));
 await assert.rejects(J.build(P2,c,prev,{...report,activatedInReader:true},J.PARENT_SHA));
 assert.equal(await J.readActive(null,c,{read:async()=>null},P2,{},prev),null);
 const d="biblioteca-documental/interlineal/",h=fs.readFileSync(d+"consulta-0965.html","utf8"),a=fs.readFileSync(d+"consulta-cor016-app.js","utf8"),ui=fs.readFileSync(d+"activacion-cor0523.html","utf8");
 assert.match(h,/activacion-cor0523-core\.js\?v=1/);assert.match(a,/const active=latest\|\|next\|\|prior/);assert.match(ui,/<button id="activate" type="button">Guardar respaldo y activar/);
 assert.doesNotThrow(()=>new vm.Script(fs.readFileSync(d+"activacion-cor0523-app.js","utf8")));
 require("../biblioteca-documental/interlineal/remoto-cor-sync01.js");
 const R=globalThis.SNBDA_COR_SYNC_REMOTE,paths=[];
 const transport=async url=>{paths.push(url);if(url.endsWith(R.REPO))return {ok:true,json:async()=>({full_name:R.REPO,private:true,visibility:"private",default_branch:"main"})};if(url.endsWith("/git/ref/heads/main"))return {ok:true,json:async()=>({object:{sha:"1".repeat(40)}})};return {status:404,ok:false}};
 await R.client("github_pat_SYNTHETIC",transport,undefined,"cor-05-2-3").availability();
 assert.ok(paths.some(x=>x.includes("/cor-05-2-3/manifest.json?")));
});


test("COR-05.2.4: inventario íntegro de 31 coordenadas y 170 bloques, cotejo sin activación",async()=>{
 require("../biblioteca-documental/interlineal/activacion-cor0522-core.js");
 require("../biblioteca-documental/interlineal/candidatos-cor0523-plan.js");
 require("../biblioteca-documental/interlineal/candidatos-cor0523-core.js");
 require("../biblioteca-documental/interlineal/activacion-cor0523-core.js");
 require("../biblioteca-documental/interlineal/residuales-cor0524-plan.js");
 require("../biblioteca-documental/interlineal/residuales-cor0524-core.js");
 const F=globalThis.SNBDA_COR0524,N=globalThis.SNBDA_COR0523,J=globalThis.SNBDA_COR0523_ACT,crypto=require("node:crypto");
 const files=Array.from({length:188},()=>({sha256:"synthetic"}));for(const p of F.PLAN.reserves)files[p.file].sha256=p.sourceSha256;
 const c={o:{m:{id:N.COLLECTION,files}}},historical=Array.from({length:31072},(_,i)=>({file:-1,start:i,end:i,coords:["X.1."+(i+1)],groups:i===0?677840-1824-31071:1}));
 const reserve=F.PLAN.reserves.map(({file,start,end,groups})=>({file,start,end,groups,coords:[]}));
 const active={cert:{schema:J.SCHEMA},layer:{effective:[...historical,...reserve]}};
 const P={sha:async bytes=>new TextDecoder().decode(bytes)===JSON.stringify(active.cert)?J.ACT_SHA:crypto.createHash("sha256").update(bytes).digest("hex")};
 assert.equal(await F.sha(P,F.PLAN),F.PLAN_SHA);
 const base=await F.verifyParent(P,c,active,J.ACT_SHA);assert.equal(base.reserve.length,170);assert.equal(base.covered.size,31072);
 const coords=F.PLAN.residual.map(x=>x.coordinate),order=[...base.covered,...coords],refs={order,map:new Map(order.map(x=>[x,[]]))};
 F.checkReference(refs,base.covered);assert.throws(()=>F.checkReference({...refs,order:order.slice(1)},base.covered));
 assert.equal(F.PLAN.residual.filter(x=>x.category==="possible-duplicate").length,15);
 assert.equal(F.PLAN.residual.filter(x=>x.category==="alternative-blocks").length,12);
 assert.equal(F.PLAN.residual.filter(x=>x.category==="prior-reservation").length,4);
 assert.equal(F.PLAN.reserves.filter(x=>x.historicalCoordinate).length,58);
 assert.equal(F.PLAN.reserves.filter(x=>!x.historicalCoordinate).length,112);
 assert.equal(F.PLAN.reserves.reduce((n,x)=>n+x.groups,0),1824);
 assert.deepEqual(F.markerDiagnostics([1,2,4]).missing,[3]);assert(!F.markerDiagnostics([1,2,4]).complete);assert(F.markerDiagnostics([2,1,3]).complete);assert(!F.markerDiagnostics([1,1,2]).complete);
 const src={markers:[{number:2,surface:"ב"},{number:1,surface:"א"}]},w={tokens:[{surface:"אב"}],projected:[]};
 assert(F.variants(src,w).numericOrder.equal);assert(!F.variants(src,w).documentOrder.equal);assert(F.variants(src,w).exactLetterStream);
 const w2={tokens:[{surface:"אג"}],projected:[]};assert(!F.variants(src,w2).exactLetterStream);
 assert.throws(()=>F.checkPlan(c,{...active,layer:{effective:active.layer.effective.slice(0,-1)}}));
 await assert.rejects(F.verifyParent(P,c,active,"different-parent"));
 await assert.rejects(F.validate(P,c,active,{schema:F.SCHEMA,activatedInReader:true},J.ACT_SHA));
 // Test the full evidence envelope using synthetic text and marker nodes; only their
 // pinned hashes are substituted, never private source content.
 const snapshots=new Map(),blocks=F.PLAN.reserves.map((p,i)=>{
  const markers=Array.from({length:p.groups},(_,n)=>({paragraph:p.start,markerNode:i*100+n,number:n+1+(!p.complete?1:0)}));
  const spanish="sintetico"+i,source={spanish,markers,paragraphs:Array.from({length:p.end-p.start+1},(_,j)=>({paragraph:p.start+j}))};
  snapshots.set(JSON.stringify({locations:markers.map(m=>[m.paragraph,m.markerNode]),numbers:markers.map(m=>m.number)}),p.markerSha256);
  snapshots.set(spanish,p.keySha256);
  return {file:p.file,start:p.start,end:p.end,sourceSha256:p.sourceSha256,historicalCoordinate:p.historicalCoordinate,source,markerDiagnostics:F.markerDiagnostics(markers.map(m=>m.number))};
 });
 const passages=F.PLAN.residual.map(p=>({coordinate:p.coordinate,category:p.category,reference:[{coordinates:[p.coordinate],text:"sintetico"}],historicalCandidates:p.candidates,additionalCandidates:[],comparisons:p.candidates.map(c=>({id:c.id,witnesses:[]})),witnesses:p.witnesses.map(w=>({...w,coordinate:p.coordinate,direct:true}))}));
 const report={schema:F.SCHEMA,collection:N.COLLECTION,parentActivationSha256:J.ACT_SHA,planSha256:F.PLAN_SHA,counts:F.dimensions(blocks,passages),blocks,passages,activatedInReader:false};
 const P2={sha:async bytes=>snapshots.get(new TextDecoder().decode(bytes))||P.sha(bytes)};
 await F.validate(P2,c,active,report,J.ACT_SHA);
 await assert.rejects(F.validate(P2,c,active,{...report,blocks:blocks.slice(1)},J.ACT_SHA));
 await assert.rejects(F.validate(P2,c,active,{...report,blocks:blocks.map((x,i)=>i?x:{...x,source:{...x.source,spanish:"modificado"}})},J.ACT_SHA));
 await assert.rejects(F.validate(P2,c,active,{...report,passages:passages.map((x,i)=>i?x:{...x,comparisons:[]})},J.ACT_SHA));

 const dir="biblioteca-documental/interlineal/",h=fs.readFileSync(dir+"residuales-cor0524.html","utf8"),a=fs.readFileSync(dir+"residuales-cor0524-app.js","utf8");
 assert.match(h,/connect-src 'none'/);assert.match(h,/max="170"/);assert.match(h,/max="31"/);
 assert.match(a,/SN_BDA_09_COR_05_2_4_COTEJO_PRIVADO\.json/);assert.match(a,/await T\.seal\(c\.key,binding,r\)/);assert.doesNotMatch(a,/remote\.publish|fetch\(/);assert.doesNotThrow(()=>new vm.Script(a));
});


test("COR-05.2.4 activación: cubre todas las coordenadas sin eliminar duplicados, títulos ni reservas",async()=>{
 for(const file of ["activacion-cor0522-core.js","candidatos-cor0523-plan.js","candidatos-cor0523-core.js","activacion-cor0523-core.js","residuales-cor0524-plan.js","residuales-cor0524-core.js","activacion-cor0524-core.js"])require("../biblioteca-documental/interlineal/"+file);
 const N=globalThis.SNBDA_COR0523,J=globalThis.SNBDA_COR0523_ACT,F=globalThis.SNBDA_COR0524,L=globalThis.SNBDA_COR0524_ACT,crypto=require("node:crypto");
 const files=Array.from({length:188},()=>({sha256:"synthetic"}));for(const p of F.PLAN.reserves)files[p.file].sha256=p.sourceSha256;
 const c={o:{m:{id:N.COLLECTION,files}}},historical=Array.from({length:31072},(_,i)=>({file:-1,start:i,end:i,coords:["X.1."+(i+1)],groups:i===0?677840-1824-31071:1}));
 const reserve=F.PLAN.reserves.map(({file,start,end,groups})=>({file,start,end,groups,coords:[]}));
 const prev={cert:{schema:J.SCHEMA},layer:{effective:[...historical,...reserve]}},snapshots=new Map([[JSON.stringify(prev.cert),L.PARENT_SHA]]);
 const map=new Map(F.PLAN.reserves.map(p=>[N.id(p),p]));
 const entries=L.decisions.flatMap(d=>d.chosen.map((id,i)=>{
  const p=map.get(id),markerLocations=Array.from({length:p.groups},(_,j)=>[p.start,p.file*10000+j]),markerNumbers=Array.from({length:p.groups},(_,j)=>j+1+(p.complete?0:1));
  snapshots.set(JSON.stringify({locations:markerLocations,numbers:markerNumbers}),p.markerSha256);
  return {coordinate:d.coordinate,file:p.file,start:p.start,end:p.end,groups:p.groups,originalSha256:p.sourceSha256,markerLocations,markerNumbers,markerDiagnostics:F.markerDiagnostics(markerNumbers),placement:d.chosen.length>1?(i?"after":"primary"):"only",extraParagraphs:i===0&&["HEB.2.7","MIC.2.4"].includes(d.coordinate)?[{paragraph:p.end+1,sha256:"a".repeat(64)}]:[],validation:d.validation};
 }));
 const cert={schema:L.SCHEMA,collection:N.COLLECTION,parentActivationSha256:L.PARENT_SHA,evidenceSha256:L.EVIDENCE_SHA,planSha256:F.PLAN_SHA,entries,excluded:L.exclusions(),counts:L.counts};
 snapshots.set(JSON.stringify(cert),L.ACT_SHA);
 const P={sha:async bytes=>snapshots.get(new TextDecoder().decode(bytes))||crypto.createHash("sha256").update(bytes).digest("hex")};
 const layer=await L.verify(P,c,prev,cert,L.PARENT_SHA);
 assert.equal(layer.covered.size,31103);assert.equal(layer.reserve.length,138);assert.equal(layer.reserve.reduce((n,r)=>n+r.groups,0),1305);
 assert.equal(layer.effective.reduce((n,r)=>n+r.groups,0),677840);assert.equal(layer.effective.filter(r=>r.state==="cor0524-verified-coordinate").length,32);
 assert.equal(L.decisions.length,31);assert.equal(entries.reduce((n,e)=>n+e.groups,0),519);
 assert.equal(layer.effective.filter(r=>r.coords.includes("MIC.2.4")).length,2);
 assert.equal(L.exclusions().filter(x=>x.reason==="duplicate-documentary-copy").length,15);
 assert.equal(L.exclusions().filter(x=>x.reason==="separate-title").length,11);
 assert.ok(L.exclusions().every(x=>layer.reserve.some(r=>N.id(r)===x.id)));
 assert.equal(entries.flatMap(x=>x.extraParagraphs).length,2);
 await assert.rejects(L.verify(P,c,prev,{...cert,entries:entries.slice(1)},L.PARENT_SHA));
 await assert.rejects(L.verify(P,c,prev,{...cert,counts:{...L.counts,missingCoordinates:1}},L.PARENT_SHA));
 await assert.rejects(L.verify(P,c,prev,cert,"other parent"));
 assert.equal(await L.readActive(null,c,{read:async()=>null},P,{},prev),null);
 const dir="biblioteca-documental/interlineal/",h=fs.readFileSync(dir+"consulta-0965.html","utf8"),a=fs.readFileSync(dir+"consulta-cor016-app.js","utf8"),ui=fs.readFileSync(dir+"activacion-cor0524.html","utf8");
 assert.match(h,/activacion-cor0524-core\.js\?v=1/);assert.match(a,/const active=latest\|\|next\|\|prior/);
 assert.match(a,/Texto del documento sin marcadores interlineales/);assert.match(a,/sha\(P,\{paragraph:extra.paragraph,spanish\}\)!==extra.sha256/);
 assert.match(ui,/<button id="activate" type="button">Guardar respaldo y activar/);
 const activator=fs.readFileSync(dir+"activacion-cor0524-app.js","utf8");assert.doesNotThrow(()=>new vm.Script(activator));assert.match(activator,/SN_BDA_09_COR_05_2_4_INFORME_ACTIVACION\.json/);
 require("../biblioteca-documental/interlineal/remoto-cor-sync01.js");
 const R=globalThis.SNBDA_COR_SYNC_REMOTE,paths=[];
 const transport=async url=>{paths.push(url);if(url.endsWith(R.REPO))return {ok:true,json:async()=>({full_name:R.REPO,private:true,visibility:"private",default_branch:"main"})};if(url.endsWith("/git/ref/heads/main"))return {ok:true,json:async()=>({object:{sha:"1".repeat(40)}})};return {status:404,ok:false}};
 await R.client("github_pat_SYNTHETIC",transport,undefined,"cor-05-2-4").availability();
 assert.ok(paths.some(x=>x.includes("/cor-05-2-4/manifest.json?")));
});
