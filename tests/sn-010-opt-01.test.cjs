const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..','estudios',p),'utf8');
test('SN-010: corpus, capítulos, lectura literal y mapa',()=>{
 const {verseCoverage,references}=Function(read('referencias.js').replace(/export const /g,'const ')+';return {verseCoverage,references};')();
 const publicKey=p=>p.chapterUrl.match(/\/([A-Z0-9]+)\.htm$/)[1];
 const expected=new Set(verseCoverage.filter(p=>p.study==='SN-010').flatMap(p=>Array.from({length:p.endVerse-p.verse+1},(_,i)=>publicKey(p)+':'+(p.verse+i))));
 assert.equal(expected.size,412);
 const index=read('sn-010/index.html'),chapters=read('sn-010/capitulos.html'),manifest=JSON.parse(read('sn-010/auditoria-biblica-coordenadas.json'));
 const rows=s=>[...s.matchAll(/<p class="(?:analyzed|context|sn-scripture-verse)"><strong>(\d+(?:-\d+)?)<\/strong> ([^<]+)<\/p>/g)].flatMap(m=>{const [a,b=a]=m[1].split('-').map(Number);assert.ok(m[2].trim());return Array.from({length:b-a+1},(_,i)=>[a+i,m[2]])});
 const contents=new Map();let full=0;
 for(const m of chapters.matchAll(/id="capitulo-([A-Z0-9]+)"><summary>[^<]+<\/summary><div data-sn-bible-passage[^>]*data-highlight-verses="([^"]+)"><div class="sn-scripture-text" data-sn-bible-public>(.*?)<\/div>/gs)){
  const [,code,hi,raw]=m;const v=rows(raw);assert.ok(v.every(([n],i)=>n===i+1));full+=v.length;contents.set(code,new Map(v));
  assert.deepEqual(hi.split(',').map(Number),v.filter(([n])=>expected.has(code+':'+n)).map(([n])=>n));
  assert.ok(index.includes(raw));
 }
 assert.equal(contents.size,46);assert.equal(full,1494);
 const seen=new Set();let units=0;
 for(const m of index.matchAll(/id="pasaje-([A-Z0-9]+)-\d+-\d+"[^>]*data-bible-chapter-href="#capitulo-([A-Z0-9]+)"><summary>[^<]+<\/summary><div data-sn-bible-passage[^>]*data-verses="([^"]+)" data-analyzed-verses><div class="sn-scripture-text" data-sn-bible-public>(.*?)<\/div>/gs)){
  units++;const [,code,target,spec,raw]=m;assert.equal(code,target);const v=rows(raw);
  assert.equal(v.map(x=>x[0]).join(','),spec);
  for(const [n,t] of v){const k=code+':'+n;assert.ok(!seen.has(k));seen.add(k);assert.equal(t,contents.get(code).get(n))}
 }
 assert.equal(units,61);assert.deepEqual(seen,expected);
 const map=references.filter(x=>x.study==='SN-010');assert.equal(map.length,66);assert.equal(map.filter(x=>x.type==='direct').length,37);
 for(const p of map.flatMap(x=>[x.from,x.to]))for(let n=p.verse;n<=p.endVerse;n++)assert.ok(seen.has(publicKey(p)+':'+n));
 assert.equal(manifest.studies[0].chapters.length,46);
 for(const page of [index,chapters]){assert.match(page,/data-sn-bible-preference="sn-research-reading-edition"/);assert.match(page,/lectura-biblica-integrada.js\?v=6/);assert.match(page,/lectura-biblica-010.js/);const ids=[...page.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size)}
 assert.equal((index.match(/Aporte y límite:/g)||[]).length,61);
 assert.doesNotMatch(index,/class="sn010-reading-controls"/);
});
