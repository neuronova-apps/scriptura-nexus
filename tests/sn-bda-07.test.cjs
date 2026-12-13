const test=require("node:test"),assert=require("node:assert/strict");require("../biblioteca-documental/diccionario/inventario.js");const M=globalThis.SNBDA07Inventory;
test("SN-BDA-07: bibliografía, no nombre de archivo",()=>{assert.equal(M.classify("Barry, J. D., & Wentz, L. (Eds.). (2014). Diccionario Bíblico Lexham. Lexham Press."),"lexham");assert.equal(M.classify("Strong, J. (2002). Índice temático Completo de la Biblia. Editorial Caribe."),"thematic");assert.equal(M.classify("Diccionario Bíblico Lexham58.html"),"unidentified");assert.equal(M.classify("Strong (2002). Nueva concordancia Strong exhaustiva. Editorial Caribe."),"unidentified");assert.equal(M.classify("Barry Wentz (2014). Diccionario Bíblico Lexham. Lexham Press. Strong (2002). Índice temático Completo de la Biblia. Editorial Caribe."),"ambiguous")});
test("SN-BDA-07: recuentos separados y duplicados físicos",()=>{const r=M.summarize([{name:"x.html",sha256:"a",work:"thematic"},{name:"renombrado.html",sha256:"a",work:"thematic"},{name:"y.html",sha256:"b",work:"lexham"},{name:"z.html",sha256:"c",work:"unidentified"},{name:"error.html",work:"error"}]);assert.equal(r.selected,5);assert.equal(r.unique,4);assert.deepEqual(r.counts,{lexham:1,thematic:1,unidentified:1,ambiguous:0,error:1});assert.deepEqual(r.duplicateFiles,["renombrado.html"]);assert.equal(r.expected.lexham,60);assert.equal(r.expected.thematic,4);assert.equal(M.style("margin-top:24pt; font-weight:bold")["margin-top"],"24pt")});

require("../biblioteca-documental/diccionario/extraccion.js");const E=globalThis.SNBDA07Extraction;
function fake(text,style,spans=[]){return {textContent:text,getAttribute:k=>k==="style"?style:null,querySelectorAll:q=>q==="span"?spans:[],closest:()=>null}}
test("SN-BDA-07: perfil de títulos y subsecciones de muestra real, texto sintético",()=>{
 const sp=fake("Título sintético","font-weight:bold; text-transform:uppercase; font-family:Open Sans;");
 const p=fake("Título sintético definición de prueba","font-size:12pt; margin-top:24pt;",[sp]);assert.equal(E.primary(p,"lexham"),"Título sintético");
 assert.equal(E.primary(fake("Texto con énfasis","margin-top:24pt;",[fake("énfasis","font-weight:bold;")]),"lexham"),"");
 assert.equal(E.blockKind(fake("Apartado","font-weight:bold; font-family:Open Sans; font-size:11pt; margin-top:9pt;"),"lexham"),"subsection");
 assert.equal(E.blockKind(fake("Autor","font-variant:small-caps; text-align:right;"),"lexham"),"author");
 assert.equal(E.primary(fake("Tema sintético definición","font-size:12pt; margin-top:9pt; margin-left:27pt;",[fake("Tema sintético","font-weight:bold;")]),"thematic"),"Tema sintético")
});
test("SN-BDA-07: no fusionar homónimos; mantener fragmentos y no exportar texto",()=>{
 const article=(text)=>({title:"Homónimo sintético",blocks:[{kind:"heading",text,links:[],images:[],ordinal:0}]});
 const r=E.reconcile([{work:"lexham",articles:[article("Primero"),article("Segundo")],fragments:[[{text:"fragmento"}]],paragraphs:3},{work:"lexham",articles:[article("Primero")],fragments:[],paragraphs:1},{work:"thematic",articles:[],fragments:[[{text:"contenido no identificado"}]],paragraphs:1}]);
 assert.equal(r.lexham.occurrences,3);assert.equal(r.lexham.distinctExact,2);assert.equal(r.lexham.exactRepeated,1);assert.equal(r.lexham.sharedTitles,1);assert.equal(r.lexham.unassignedParagraphs,1);assert.equal(r.thematic.filesWithoutHeadings,1);assert.doesNotMatch(JSON.stringify(r),/Homónimo|Primero|contenido no identificado/)
});

test("SN-BDA-07: catálogo temporal, procedencia, búsqueda y conciliación sin fusiones",()=>{
 const block=text=>({kind:"heading",ordinal:0,text,links:[],images:[]});
 const a={title:"Término sintético",start:0,blocks:[block("Término sintético"),block("Contenido de prueba")]},b={...a,blocks:[block("Término sintético"),block("Contenido   de prueba")]},c={...a,blocks:[...a.blocks,block("Continuación")]};
 const rows=E.catalog([{work:"lexham",file:"uno",articles:[a,b,c],fragments:[[block("Fragmento sin título de prueba")]]},{work:"lexham",file:"dos",articles:[a],fragments:[]},{work:"thematic",file:"tres",articles:[a],fragments:[]}]);
 assert.equal(rows.length,5);assert.equal(rows[0].sources.length,2);
 assert.equal(E.search(rows,"termino","lexham").length,3);assert.equal(E.search(rows,"prueba","all","text").length,5);assert.equal(E.search(rows,"fragmento","all","title").length,0);assert.equal(E.search(rows,"fragmento","all","text").length,1);
 const d=E.diagnose(rows);assert.equal(d.lexham.sameTitleGroups,1);assert.equal(d.lexham.whitespaceOnlyPairs,1);assert.equal(d.lexham.wholeBlockPrefixPairs,2);assert.equal(d.lexham.unassignedContentFragments,1);assert.doesNotMatch(JSON.stringify(d),/Término|Contenido de prueba/)
});

require("../biblioteca-documental/diccionario/enlaces.js");const L=globalThis.SNBDA07Links;
test("SN-BDA-07: vínculos explícitos ref.ly al lector, sin inferir destinos",()=>{
 const r=L.reference("https://ref.ly/Nu17.3");assert.equal(r.state,"linked");assert.equal(r.book,"NUM");assert.equal(r.chapter,"17");assert.equal(r.first,"3");assert.match(r.href,/libro=NUM&capitulo=17&inicio=3/);
 assert.equal(L.reference("https://ref.ly/Ex7.19-20").last,"20");assert.equal(L.reference("https://ref.ly/Ex33").first,"");assert.equal(L.reference("https://ref.ly/Ob1a").first,"1a");assert.equal(L.reference("https://ref.ly/Ob1").chapter,"1");assert.equal(L.reference("https://ref.ly/Phm8-21").last,"21");
 assert.equal(L.reference("https://ref.ly/Nu5.1-6.21").state,"unsupported-range");assert.equal(L.reference("https://ref.ly/1Mac2.1").state,"outside-canon");assert.equal(L.reference("https://ref.ly/Ge0.1").state,"invalid");assert.equal(L.reference("https://ref.ly/Ge1.5-3").state,"invalid");
 assert.equal(L.reference("https://ref.ly/logosres/lbdes?pos=MOSES"),null);assert.equal(L.reference("https://ref.ly.evil/Ge1.1"),null);assert.equal(L.reference("javascript:alert(1)"),null);
 const record={blocks:[{links:[{text:"Referencia de prueba",href:"https://ref.ly/Nu17.3"},{text:"Otra etiqueta",href:"https://ref.ly/Nu17.3"},{text:"Rango",href:"https://ref.ly/Nu5.1-6.21"}]}]};
 assert.equal(L.collect(record).length,2);assert.deepEqual(L.audit([record]),{linked:1,"outside-canon":0,"unsupported-range":1,invalid:0});assert.equal(L.searches("término & ejemplo")[0].href,"../strong/#buscar=t%C3%A9rmino+%26+ejemplo");assert.equal(L.searches("").length,0)
});

test("SN-BDA-07: etiquetas completas de referencias independientes, sin cambiar coordenadas",()=>{
 const items=[["9","https://ref.ly/Ex16.9","Éxodo 16:9"],["19–20","https://ref.ly/Ex7.19-20","Éxodo 7:19–20"],["105:26","https://ref.ly/Ps105.26","Salmos 105:26"],["50","https://ref.ly/1Ch6.50","1 Crónicas 6:50"],["Éxo 33","https://ref.ly/Ex33","Éxodo 33"],["13a","https://ref.ly/Nu20.10-13a","Números 20:10–13a"],["Nm 5:1–6:21","https://ref.ly/Nu5.1-6.21","Nm 5:1–6:21"]];
 const refs=L.collect({blocks:[{links:items.map(([text,href])=>({text,href}))}]});
 assert.deepEqual(refs.map(r=>r.label),items.map(x=>x[2]));
 assert.equal(refs[0].href,L.reference(items[0][1]).href);assert.equal(refs[6].state,"unsupported-range")
});

require("../biblioteca-documental/diccionario/privado.js");const P=globalThis.SNBDA07Private;
test("SN-BDA-07: inventario completo, sin pérdida ni inclusión de obra ajena",()=>{
 const rows=Array.from({length:64},(_,i)=>({name:"fixture"+i+".html",work:i<60?"lexham":"thematic",sha256:i.toString(16).padStart(64,"0"),bytes:100}));
 assert.equal(P.manifest(rows),6400);assert.throws(()=>P.manifest(rows.slice(0,63)));assert.throws(()=>P.manifest(rows.map((r,i)=>i===63?{...r,work:"lexham"}:r)));assert.throws(()=>P.manifest(rows.map((r,i)=>i===63?{...r,sha256:rows[0].sha256}:r)));
});
test("SN-BDA-07: cifrado autenticado y destino privado obligatorio",async()=>{
 const key=await crypto.subtle.generateKey({name:"AES-GCM",length:256},false,["encrypt","decrypt"]),plain=new TextEncoder().encode("contenido sintético");
 const cipher=await P.seal(key,plain);assert.deepEqual(await P.unseal(key,cipher),plain);cipher[cipher.length-1]^=1;await assert.rejects(P.unseal(key,cipher));
 let requests=0;const client=P.remote("github_pat_sintetico",async()=>{requests++;return {ok:true,json:async()=>({full_name:"neuronova-apps/scriptura-nexus-biblioteca-privada",private:false,visibility:"public",default_branch:"main"})}});await assert.rejects(client.publish(new Uint8Array(50)));assert.equal(requests,1);
});

test("SN-BDA-07: integra la sesión común con recuerdo optativo",()=>{
 const fs=require("node:fs"),vm=require("node:vm"),html=fs.readFileSync("biblioteca-documental/diccionario/index.html","utf8"),app=fs.readFileSync("biblioteca-documental/diccionario/inventario-app.js","utf8");
 assert.match(html,/<input id="privateRemember" type="checkbox" checked>/);
 assert.match(html,/id="privateOtherPass" type="password"/);
 assert.match(app,/S\.start\(V,"documentos-locales-v1",\$\("privatePass"\)\.value,\$\("privateOtherPass"\)\.value,\$\("privateRemember"\)\.checked,"unlock"\)/);
 assert.match(app,/if\(m\.mode!=="manual"\)S\.watch\(clearPrivate\)/);
 assert.match(app,/await S\?\.end\(\);clearPrivate\(\)/);
 assert.match(app,/if\(stored\)\$\("manage"\)\.open=false/);
 assert.doesNotThrow(()=>new vm.Script(app))
});

require("../biblioteca-documental/diccionario/catalogo-cache.js");const C=globalThis.SNBDA07Cache;
test("SN-BDA-07: catálogo cifrado ligado a originales, revisión y clave; búsqueda equivalente",async()=>{
 const files=Array.from({length:64},(_,i)=>({name:"s"+i+".html",work:i<60?"lexham":"thematic",sha256:i.toString(16).padStart(64,"0"),bytes:100}));
 const record=(title,work,file)=>({title,work,kind:"article",sources:[{file,ordinal:0}],blocks:[{kind:"heading",ordinal:0,text:title+" contenido de prueba",links:[],images:[]}]});
 const records=[record("Término sintético","lexham",files[0].name),record("Otro término","thematic",files[60].name)];
 const report={schema:"SN-BDA-07-EXTRACCION-1",version:"097",selected:64,unique:64,counts:{lexham:60,thematic:4,error:0,unidentified:0,ambiguous:0},files,extraction:{lexham:{distinctExact:1},thematic:{distinctExact:1}},reconciliation:{lexham:{},thematic:{}},references:{linked:0,"outside-canon":0,"unsupported-range":0,invalid:0}};
 const key=await crypto.subtle.generateKey({name:"AES-GCM",length:256},false,["encrypt","decrypt"]),other=await crypto.subtle.generateKey({name:"AES-GCM",length:256},false,["encrypt","decrypt"]),binding="a".repeat(64);
 const cipher=await C.encode(key,binding,report,records),restored=await C.decode(key,binding,cipher);assert.deepEqual(restored.records,records);assert.deepEqual(restored.report,report);E.indexTitles(restored.records,restored.titles);
 for(const [q,work,mode] of [["termino","all","title"],["contenido","all","text"],["otro","thematic","title"]])assert.deepEqual(E.search(restored.records,q,work,mode),E.search(records,q,work,mode));
 await assert.rejects(C.decode(other,binding,cipher));await assert.rejects(C.decode(key,"b".repeat(64),cipher));assert.throws(()=>C.validate({...restored,version:"096"}));assert.throws(()=>C.validate({...restored,titles:["incorrecto","otro término"]}));cipher[cipher.length-1]^=1;await assert.rejects(C.decode(key,binding,cipher));
});
test("SN-BDA-07: acceso rápido independiente de originales y recuperación conservadora",()=>{
 const fs=require("node:fs"),vm=require("node:vm"),app=fs.readFileSync("biblioteca-documental/diccionario/inventario-app.js","utf8"),priv=fs.readFileSync("biblioteca-documental/diccionario/privado.js","utf8");
 assert.match(app,/P\.read\("catalogue"\)/);assert.match(app,/C\.decode\(V\.sessionKey\(\),binding,saved\)/);assert.match(app,/if\(result\.cached\)\{reset\(\);report=result\.cached\.report/);assert.match(app,/else\{await prepare\(result\.pack\.files\)/);assert.match(priv,/\.add\(bytes,"collection"\)/);assert.match(priv,/\.put\(bytes,"catalogue"\)/);assert.doesNotThrow(()=>new vm.Script(app))
});

test("SN-BDA-07: navegación recíproca entre módulos sin invalidar catálogo 097",()=>{
 const fs=require("node:fs"),read=p=>fs.readFileSync("biblioteca-documental/"+p,"utf8");
 for(const [path,href] of [["index.html","diccionario/"],["libros/index.html","../diccionario/"],["strong/index.html","../diccionario/"]]){
  const nav=read(path).match(/<nav class="module-nav"[^>]*>[\s\S]*?<\/nav>/)?.[0];assert.ok(nav);assert.ok(nav.includes('<a href="'+href+'">Diccionario bíblico</a>'))
 }
 const html=read("diccionario/index.html");assert.match(html,/<a href="\.\/" aria-current="page">Diccionario bíblico<\/a>/);assert.ok(html.includes('<a href="../libros/">Documentos bíblicos</a>'));assert.ok(html.includes('<a href="../interlineal/consulta-0943.html?v=ui9-opt2">Interlineal LBLA</a>'));const nav=html.match(/<nav class="module-nav"[^>]*>[\s\S]*?<\/nav>/)[0];assert.doesNotMatch(nav,/#comparar|#contexto|#personajes|#cronologia/);assert.ok(html.includes('<a href="../strong/">Strong</a>'));assert.ok(html.includes('<a href="../dispositivos/central/">Acceso privado</a>'));assert.match(html,/catalogo-cache\.js\?v=097/)
});

require("../biblioteca-documental/diccionario/verificacion.js");const Q=globalThis.SNBDA07Verify;
test("SN-BDA-07: verificación de recursos locales sin exportar URLs",()=>{
 assert.equal(Q.pngName("documento_files/image001.png"),"image001.png");assert.equal(Q.pngName("dir\\figura%20uno.PNG"),"figura uno.PNG");
 for(const s of ["https://example.org/fig.png","//example.org/fig.png","file:///private/a.png","data:image/png;base64,abc","/a.png","a.png?secret=1","x%2Fy.png","fig.jpg"])assert.equal(Q.pngName(s),null);
 const rows=[{work:"lexham",kind:"article",title:"Sintético",sources:[{file:"a.html",ordinal:0}],blocks:[{kind:"heading",text:"Texto privado sintético",images:[{src:"a.png"}],links:[]}]},{work:"thematic",kind:"fragment",sources:[{file:"b.html",ordinal:1}],blocks:[{kind:"paragraph",text:"Fragmento de prueba",images:[],links:[]}]}];
 const out=Q.catalogSummary(rows);assert.equal(out.lexham.articles,1);assert.equal(out.lexham.articleImages,1);assert.equal(out.thematic.fragmentWithContent,1);assert.doesNotMatch(JSON.stringify(out),/Texto privado|Fragmento de prueba/)
});
test("SN-BDA-07: revisión explícita no invalida caché ni modifica originales",()=>{
 const fs=require("node:fs"),vm=require("node:vm"),app=fs.readFileSync("biblioteca-documental/diccionario/inventario-app.js","utf8"),html=fs.readFileSync("biblioteca-documental/diccionario/index.html","utf8");
 const audit=app.slice(app.indexOf('$("verifyDocuments").onclick'),app.indexOf('$("verifyDownload").onclick'));
 assert.match(audit,/await loadSaved\(bytes\)/);assert.match(audit,/Q\.profile/);assert.doesNotMatch(audit,/P\.save\(|P\.writeCache\(|\.publish\(/);assert.match(html,/catalogo-cache\.js\?v=097/);assert.doesNotThrow(()=>new vm.Script(app))
});

test("SN-BDA-07: interfaz de consulta final conserva fragmentos y plegado técnico sin tocar el catálogo",()=>{
 const fs=require("node:fs"),vm=require("node:vm"),app=fs.readFileSync("biblioteca-documental/diccionario/inventario-app.js","utf8"),html=fs.readFileSync("biblioteca-documental/diccionario/index.html","utf8");
 assert.match(html,/<option value="fragments">Fragmentos sin título<\/option>/);assert.match(html,/<details id="inventoryReview">/);assert.match(html,/<details id="documentReview">/);assert.match(html,/catalogo-cache\.js\?v=097/);assert.match(app,/\$\("importSetup"\)\.hidden=stored/);assert.match(app,/r\.kind==="fragment"&&\(work==="all"\|\|r\.work===work\)/);assert.match(app,/E\.search\(fragments,term,work,"text"\)/);assert.match(app,/no se atribuye a un artículo concreto/);assert.doesNotThrow(()=>new vm.Script(app))
});

test("índice alfabético español conserva homónimos, obras, tildes y Ñ, sin incluir fragmentos",()=>{
 const r=(title,work="lexham",kind="article")=>({title,work,kind,blocks:[]});
 const rows=[r("Árbol"),r("Aarón"),r("Vara","thematic"),r("Vara"),r("Ñandú"),r("Nación"),r("1. Ejemplo"),r("«Éxodo»"),r("","lexham","fragment"),r("Aarón","thematic")],before=JSON.stringify(rows),g=E.alphabetical(rows);
 assert.deepEqual(g.get("A").map(x=>x.title),["Aarón","Aarón","Árbol"]);assert.equal(g.get("V").length,2);assert.equal(g.get("Ñ")[0].title,"Ñandú");assert.equal(g.get("N")[0].title,"Nación");assert.equal(g.get("E")[0].title,"«Éxodo»");assert.equal(g.get("#")[0].title,"1. Ejemplo");assert.equal([...g.values()].flat().length,9);assert.deepEqual(E.alphabetical(rows,"thematic").get("A").map(x=>x.title),["Aarón"]);assert.equal(JSON.stringify(rows),before);
});
test("índice disponible desde preparación o caché, reinicia sesión y conserva búsqueda paginada",()=>{
 const fs=require("node:fs"),vm=require("node:vm"),a=fs.readFileSync("biblioteca-documental/diccionario/inventario-app.js","utf8"),h=fs.readFileSync("biblioteca-documental/diccionario/index.html","utf8");
 assert.match(h,/id="alphabetIndex"[^>]*hidden/);assert.equal((a.match(/browse\("A"\)/g)||[]).length,2);assert.match(a,/E\.alphabetical\(records,work\)/);assert.match(a,/indexGroups=null;indexWork=null;indexLetter=null/);assert.match(a,/matches\.slice\(page\*20,page\*20\+20\)/);assert.match(h,/catalogo-cache\.js\?v=097/);assert.doesNotThrow(()=>new vm.Script(a));
});
