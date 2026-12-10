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
