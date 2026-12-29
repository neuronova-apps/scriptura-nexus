const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'../estudios'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
require('../estudios/auditoria-biblica-local.js');
const manifest=JSON.parse(read('auditoria-biblica-coordenadas.json'));
test('inventario exhaustivo sin texto y preferencia común',()=>{
 const totals=[0,0,0,0];for(const s of manifest.studies){
  const id=s.id.toLowerCase(),unique=new Set();
  for(const [b,c,v,e,n] of s.chapters){assert.ok(!unique.has(b+':'+c));unique.add(b+':'+c);assert.ok([...v,...e].every(x=>x>=1&&x<=n));assert.equal(new Set([...v,...e]).size,v.length+e.length);totals[0]+=v.length;totals[1]+=e.length;totals[2]++;totals[3]+=n;}
  const pages=[id+'/index.html',...(Number(id.slice(-1))>=7?[id+'/capitulos.html']:[])];
  for(const page of pages)assert.ok(read(page).includes('data-sn-bible-preference="sn-research-reading-edition"'));
 }
 assert.deepEqual(totals,[2442,18,373,11248]);
});
test('SN-001 explicaciones contextuales y SN-009 aporte y límite',()=>{
 assert.equal([...read('sn-001/index.html').matchAll(/class="sn-contextual-relevance"/g)].length,9);
 assert.equal([...read('sn-009/index.html').matchAll(/class="sn-scripture-interpretation"><strong>Aporte y límite:<\/strong>/g)].length,48);
});
test('auditoría distingue uniones, omisiones y texto privado no exportado',()=>{
 const source={studies:[{id:'SN-001',chapters:[['ACT',19,[39,40,41],[38],41]]}]};
 const reader={passage:()=>[{rows:[{labels:['38'],text:'PRIVADO'},{labels:['40-41'],text:'PRIVADO'}]}]};
 const x=globalThis.SNResearchAudit.coverage(reader,{},source);
 assert.equal(x.totals.covered,2);assert.equal(x.totals.contextCovered,1);assert.deepEqual(x.studies[0].missing[0].analyzed,[39]);assert.ok(!JSON.stringify(x).includes('PRIVADO'));
});
test('respaldo de coordenadas auditadas conserva la edición solicitada y rechaza otras omisiones',()=>{
 require('../estudios/lectura-biblica-integrada.js');
 const rows=[{labels:['15'],text:'A'},{labels:['17'],text:'B'}];
 const reader={passage:(d,b,c,s)=>[{rows:s?rows.filter(x=>s.split(',').includes(x.labels[0])):rows}]};
 const result=globalThis.SNResearchBible.resolveAuditedPassage(reader,{},'NVI','MRK',7,'15,16,17','',[15,16,17]);
 assert.deepEqual(result.missing,[16]);assert.deepEqual(result.groups[0].rows,rows);
 assert.deepEqual(globalThis.SNResearchBible.resolveAuditedPassage(reader,{},'NVI','MRK',7,'16','',[16]),{groups:[],missing:[16]});
 assert.throws(()=>globalThis.SNResearchBible.resolveAuditedPassage(reader,{},'NVI','MRK',7,'15,16,18','',[15,16,18]));
});
