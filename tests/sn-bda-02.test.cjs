const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),{webcrypto}=require("node:crypto");
const dir="biblioteca-documental/libros/",ctx={window:null,crypto:webcrypto,TextEncoder,TextDecoder,Uint8Array,Map,Set};ctx.window=ctx;vm.createContext(ctx);
for(const f of ["catalog.js","model.js"])vm.runInContext(fs.readFileSync(dir+f,"utf8"),ctx);
const M=ctx.SNBDADocs;
test("catálogo canónico y respaldo",()=>{const a=M.cat.records,b=a.filter(r=>r.kind==="book"),d=a.filter(r=>r.source);assert.equal(b.length,66);assert.equal(b.filter(r=>r.position<=39).length,39);assert.equal(b.filter(r=>r.position>39).length,27);assert.deepEqual(Array.from(b,r=>r.position),Array.from({length:66},(_,i)=>i+1));assert.equal(a.length,76);assert.equal(d.length,74);assert.equal(new Set(d.map(r=>r.source.sha256)).size,74);assert.equal(d.filter(r=>r.kind==="block").length,8);assert.equal(b.every(r=>r.source),true)});
test("identificación por huella y tamaño",()=>{for(const r of M.cat.records.filter(r=>r.source)){assert.equal(M.identify(r.source.sha256,r.source.bytes).identity,r.identity);assert.equal(M.identify(r.source.sha256,r.source.bytes+1),null)}});
test("rechazo de bytes no históricos",async()=>{await assert.rejects(M.validate(new TextEncoder().encode("# Documento sintético"),"GENESIS"),/distinto/)});
test("índice conserva líneas y omite encabezados dentro de bloques de código",()=>{const p=M.sections("meta\r\n# Título\r\ntexto\r\n~~~\r\n# código\r\n~~~\r\n## Sección\r\nfin");assert.equal(p.sections.length,3);assert.equal(p.sections[2].start,6);assert.equal(p.sections.reduce((n,s)=>n+s.end-s.start,0),p.lines.length)});
test("búsqueda literal sin tildes",()=>{const r=M.search("Génesis\nTexto\nGENESIS","genesis");assert.equal(r.total,2);assert.equal(r.found[1].line,3)});
test("scripts válidos y sin API remota",()=>{for(const f of ["catalog.js","model.js","app.js"]){const s=fs.readFileSync(dir+f,"utf8");assert.doesNotThrow(()=>new vm.Script(s));assert.doesNotMatch(s,/\bfetch\s*\(|https?:\/\//)}assert.match(fs.readFileSync(dir+"index.html","utf8"),/connect-src 'none'/)});
test("manifiesto y catálogo concuerdan",()=>{const m=JSON.parse(fs.readFileSync(dir+"manifest.json","utf8"));assert.equal(m.expected.length,74);for(const r of m.expected)assert.equal(M.identify(r.sha256,r.bytes).identity,r.identity)});

vm.runInContext(fs.readFileSync(dir+"personajes.js","utf8"),ctx);
const P=ctx.SNBDACharacters;
test("selecciona apartados y descendientes sin inferir ni incluir familias de leyes",()=>{const s=P.select("# Maestro\n## 6. Geografía\nLugar\n## 7. Personajes\n### David\nReferencia\n## 8. Genealogías y relaciones familiares\nReserva\n## 9. Familias de leyes\nOtra cosa","book");assert.equal(s.length,2);assert.equal(s[0].category,"personajes");assert.equal(s[0].start,3);assert.equal(s[0].end,6);assert.equal(s[1].category,"genealogias");assert.equal(s[1].end,8);assert.equal(P.match(s[0],"David").found[0].line,5)});
test("bloque transversal con encabezado combinado y reservas",()=>{const s=P.select("# Bloque\n## 6. Entidades, parentescos y genealogías\n### Variante\nNo resuelta\n## 7. Arquitectura","block");assert.equal(s.length,1);assert.equal(s[0].end,4);assert.match(s[0].lines.join(" "),/No resuelta/)});
test("tema sin apartados no genera registros",()=>{assert.equal(P.select("# Libro\n## 9. Familias de leyes\nTexto","book").length,0);assert.doesNotThrow(()=>new vm.Script(fs.readFileSync(dir+"app.js","utf8")))});

vm.runInContext(fs.readFileSync(dir+"markdown.js","utf8"),ctx);
test("tablas Markdown y contenido seguro",()=>{const M=ctx.SNBDAMarkdown;assert.equal(M.isTable("| Nombre | Función |","|---|---|"),true);assert.equal(M.isTable("| A | B |","|---|"),false);assert.deepEqual(Array.from(M.cells("| Nombre | Función |")),["Nombre","Función"]);assert.doesNotMatch(fs.readFileSync(dir+"markdown.js","utf8"),/innerHTML|insertAdjacentHTML|document\.write/)});
