const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {openForHash,closeAll}=require("../gestion-documental/workspace-folds.js");
const html=fs.readFileSync(path.join(__dirname,"../gestion-documental/index.html"),"utf8");
const archived=["pilotRevelation","pilotGeneral","pilotHebrews","pilotPauline","markdownReview","pilotD4B","pilotD5R","pilotPentateuch","pilotHistorical","pilotPoetic","historicalExports","pilotLucasE3","pilotVersions"];
test("closed default groups preserve archived panels and document tools",()=>{
  for(const id of ["documentTools","completedProcesses"]){assert.match(html,new RegExp('<details class="workspace-fold" id="'+id+'">'));}
  const tools=html.slice(html.indexOf('id="documentTools"'),html.indexOf('id="completedProcesses"'));
  const archive=html.slice(html.indexOf('id="completedProcesses"'),html.indexOf('<aside class="privacy-panel">'));
  for(const id of ["carga","procesamiento","validacion","historial","documentsBody"])assert.ok(tools.includes('id="'+id+'"'),id);
  for(const id of archived){assert.ok(archive.includes('id="'+id+'"'),id);assert.equal(html.split('id="'+id+'"').length,2,id)}
  assert.ok(html.indexOf('id="bibleLibrary"')<html.indexOf('id="documentTools"'));
  assert.ok(html.includes('src="./workspace-folds.js?v=1"'));
});
function fixture(){const target={},other={},tools={open:false,contains:x=>x===other},archive={open:false,contains:x=>x===target},bible={};const nodes={documentTools:tools,completedProcesses:archive,pilotPoetic:target,carga:other,bibleLibrary:bible};return {target,other,tools,archive,bible,doc:{getElementById:id=>nodes[id]}}}
test("existing anchors expand only the relevant group",()=>{const f=fixture();assert.equal(openForHash("#pilotPoetic",f.doc),f.target);assert.equal(f.archive.open,true);assert.equal(f.tools.open,false);closeAll(f.doc);assert.equal(openForHash("#carga",f.doc),f.other);assert.equal(f.tools.open,true);assert.equal(f.archive.open,false)});
test("group anchor, invalid hash and bible link",()=>{const f=fixture();assert.equal(openForHash("#completedProcesses",f.doc),f.archive);closeAll(f.doc);for(const hash of ["","#","oops","#%XX","#bibleLibrary","#absent"])assert.equal(openForHash(hash,f.doc),null);assert.equal(f.tools.open,false);assert.equal(f.archive.open,false)});
test("logout collapses both groups and login restores only a direct destination",()=>{const f=fixture();f.tools.open=f.archive.open=true;closeAll(f.doc);assert.equal(f.tools.open,false);assert.equal(f.archive.open,false);assert.ok(html.includes('if(!user)window.SNPWorkspaceFolds?.closeAll(document)'));assert.ok(html.includes('openForHash(window.location.hash,document)'))});
