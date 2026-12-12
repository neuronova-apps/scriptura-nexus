const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const dir=path.resolve("recursos/hechos-expansion-cristiana"),html=fs.readFileSync(path.join(dir,"index.html"),"utf8"),{normalize,matches}=require("../recursos/hechos-expansion-cristiana/consulta.js");
test("SN-OPT-03: conserva las 19 secciones y 666 registros originales",()=>{
 const sections=[...html.matchAll(/<section id="(seccion-\d+)">([\s\S]*?)<\/section>/g)];
 assert.equal(sections.length,19);
 const ids=[...html.matchAll(/id="(EXP-[^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,666);assert.equal(new Set(ids).size,666);
 assert.equal((html.match(/<table>/g)||[]).length,36);
 assert.match(html,/Dictamen B provisional/);assert.match(html,/Versión 1\.2\.2 preliminar/);
 assert.doesNotMatch(html,/href="\.\.\/\.\.\/gestion-documental\//);assert.match(html,/href="\.\.\/\.\.\/biblioteca-documental\//);
 const nav=html.match(/<nav class="exp-sidebar"[\s\S]*?<\/nav>/)[0];
 for(const [_,id] of sections)assert.equal(nav.split('href="#'+id+'"').length,2);
 assert.match(nav,/Documentación técnica y reservas/);
});
test("SN-OPT-03: búsqueda sin distinción de acentos, con términos y alcance",()=>{
 assert.equal(normalize("  ÉFESO  Hch  "), "efeso hch");
 const row={section:"seccion-5",normalized:normalize("EXP-STP-0001 Éfeso Hch 19")};
 assert.equal(matches(row,"efeso hch 19","study",""),true);
 assert.equal(matches(row,"EXP-STP","all","seccion-5"),true);
 assert.equal(matches(row,"Corinto","all",""),false);
 assert.equal(matches(row,"efeso","technical",""),false);
 assert.equal(matches(row,"efeso","study","seccion-4"),false);
 const technical={section:"seccion-2",normalized:"auditoria"};
 assert.equal(matches(technical,"auditoría","study",""),false);
 assert.equal(matches(technical,"auditoría","technical",""),true);
 assert.equal(matches(technical,"auditoría","all",""),true);
});
