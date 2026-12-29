const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..','estudios',p),'utf8');
test('SN-010 OPT-02: pertinencia histórica y límites documentales',()=>{
 const ctx={window:{}};vm.runInNewContext(read('contenido.js'),ctx);
 const study=ctx.window.SN_STUDIES['SN-010'];assert.equal(study.status,'published');
 const b=study.blocks.historical;assert.equal(b.length,8);
 const tables=b.filter(x=>x.kind==='table');assert.equal(tables.length,3);
 assert.equal(tables.map(x=>x.rows.length).join(','),'3,7,6');
 for(const table of tables){assert.equal(table.headers.length,3);for(const row of table.rows){assert.equal(row.length,3);assert.ok(row.every(v=>v.trim().length>20));}}
 assert.ok(tables[1].rows.some(r=>r[0].includes('Hechos 4:23-31')));
 assert.match(b[4].text,/Romanos 8:9-17/);assert.match(b[4].text,/Efesios 5:18-21/);
 assert.match(b[7].text,/no permiten concluir por sí mismas/);
 const sources=study.blocks.sources.find(x=>x.label==='Contexto histórico y recepción cristiana antigua');
 assert.equal(sources.items.length,19);assert.ok(sources.items.every(x=>x.url.startsWith('https://')));
 assert.ok(sources.items.some(x=>x.title.includes('PDF completo no disponible')));
 assert.match(read('sn-010/index.html'),/contenido\.js\?v=sn010-opt0[23]/);
});
