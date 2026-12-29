const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..','estudios',p),'utf8');
require('../estudios/lectura-biblica-integrada.js');
require('../estudios/auditoria-biblica-local.js');
const api=globalThis.SNResearchBible;
const manifest=JSON.parse(read('sn-010/auditoria-biblica-coordenadas.json'));
const evidence=JSON.parse(read('sn-010/auditoria-evidencia-previa.json'));
test('SN-010 OPT-03: fundamentos sintéticos y enlaces a los 61 pasajes',()=>{
 const context={window:{}};vm.runInNewContext(read('contenido.js'),context);const study=context.window.SN_STUDIES['SN-010'];
 const blocks=study.blocks.biblical,h=read('sn-010/index.html');
 assert.equal(blocks.length,6);assert.ok(blocks.every(b=>['text','links'].includes(b.kind)&&!b.readings&&!b.rows));
 assert.match(blocks[0].text,/NBLA/);assert.match(blocks[0].text,/respaldo público/);
 for(const [id,expected] of [['bautismo-directos-principales',7],['bautismo-directos-complementarios',17],['bautismo-indirectos',31],['bautismo-contextuales',6]]){
  // Delimit groups by the next group heading; individual cards have chapter links.
  const start=h.indexOf('id="'+id+'"'),end=h.indexOf('class="sn010-group"',start+1);const part=h.slice(start,end===-1?h.length:end);
  assert.ok(start>=0);assert.equal((part.match(/data-bible-chapter-href=/g)||[]).length,expected);
 }
 for(const item of blocks.at(-1).items)if(item.url!=='#mapa-biblico')assert.ok(h.includes('id="'+item.url.slice(1)+'"'),item.url);
 assert.match(h,/contenido\.js\?v=sn010-opt03/);assert.match(h,/data-sn-bible-strict-chapters="true"/);
 assert.match(read('sn-010/capitulos.html'),/data-sn-bible-strict-chapters="true"/);
});
test('SN-010: contraste explícito entre evidencia previa y auditoría local pendiente',()=>{
 assert.deepEqual(evidence.priorShared,{chapters:32,analyzed:344,chapterCoordinates:1033});
 assert.equal(evidence.pendingPrivateAudit.chapters.length,14);assert.equal(evidence.pendingPrivateAudit.analyzed,68);assert.equal(evidence.pendingPrivateAudit.chapterCoordinates,461);
 assert.equal(evidence.editions.length,10);assert.ok(evidence.editions.every(e=>!e.liveReaudit&&e.previouslyAuditedAnalyzed===344));
 assert.deepEqual(evidence.publicRV1909,{analyzed:412,chapters:46,chapterCoordinates:1494});
});
test('SN-010: motor multiversional con datos sintéticos, cobertura, reserva y respaldo',()=>{
 const codes=['NBLA','LBLA','RVR1960','RVC','RVA2015','NVI','NTV','TLA','DHH94I','DHHS94','RV1909'];assert.deepEqual(api.codes,codes);
 const core={positions:(data,b,c)=>[{ic:{selector:b+':'+c},raw:{items:data[b+':'+c]}}],textOf:item=>item.text};
 for(const ed of evidence.editions){
  const data={};for(const [b,c,vs,ctx,last] of manifest.studies[0].chapters){
   const absent=ed.previousOmissions.find(o=>o.book===b&&o.chapter===c)?.missing||[];
   data[b+':'+c]=Array.from({length:last},(_,i)=>i+1).filter(n=>!absent.includes(n)).map(n=>({verse_numbers:[String(n)],text:ed.edition+' SIMULADO '+b+':'+c+':'+n}));
  }
  const reader={passage:(d,b,c,s)=>api.extract(core,d,b,c,s)};
  for(const [b,c,vs,ctx,last] of manifest.studies[0].chapters){
   const coords=Array.from({length:last},(_,i)=>i+1);
   const passage=api.resolveAuditedPassage(reader,data,ed.edition,b,c,vs.join(','),'',vs,true);
   assert.equal(passage.missing.length,0);assert.equal(passage.groups.flatMap(g=>g.rows).length,vs.length);
   assert.ok(passage.groups.flatMap(g=>g.rows).every(r=>r.text.startsWith(ed.edition+' SIMULADO')));
   const full=api.resolveAuditedPassage(reader,data,ed.edition,b,c,'','',coords,true);
   assert.equal(full.groups.flatMap(g=>g.rows).length+full.missing.length,last);
   assert.deepEqual(full.missing,ed.previousOmissions.find(o=>o.book===b&&o.chapter===c)?.missing||[]);
  }
  const result=globalThis.SNResearchAudit.coverage(reader,data,manifest);
  assert.equal(result.totals.covered,412);assert.equal(result.totals.chapterCovered,1494-ed.previousOmissions.reduce((s,o)=>s+o.missing.length,0));
  assert.ok(!JSON.stringify(result).includes('SIMULADO'));
 }
 const reader={passage:()=>[{rows:[{labels:['1'],text:'SIMULADO'},{labels:['3'],text:'SIMULADO'}]}]};
 assert.throws(()=>api.resolveAuditedPassage(reader,{},'NBLA','JHN',3,'','',[1,2,3],true),/fuera del cotejo/);
 // The stricter full-chapter rule is opt-in; existing studies keep their prior behavior.
 assert.equal(api.resolveAuditedPassage(reader,{},'NBLA','JHN',3,'','',[1,2,3]).missing.length,0);
});
