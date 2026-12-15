"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),P=require("../biblioteca-documental/textos-originales/pilot.js");
const mk=(c,v,h,literal=null)=>({edition:"TAHOT",source_id:"TAHOT:GEN."+c+"."+v+"@1#s1",book:"GEN",chapter:String(c),verse:String(v),hebrew_coordinate:h,literal,review:literal===null?"pendiente_traduccion":"pendiente_revision_humana",source:"bloque",reservation:false,references:{}});
const pack=rows=>({schema:P.SCHEMA,rows});
test("coordenadas nativas y hebreas sin desplazamiento",()=>{const a=mk(31,55,"GEN.32.1","A"),b=mk(32,1,"GEN.32.2","B");assert.equal(P.bindBook([a,b],{book:"GEN",chapters:new Map([["31",[{verse:"55"}]],["32",[{verse:"1"}]]])}).get("GEN.31.55").literal,"A");assert.equal(P.bindBook([a,b],{book:"GEN",chapters:new Map([["32",[{verse:"1"},{verse:"2"}]]])}).get("GEN.32.1").literal,"A");assert.throws(()=>P.bindBook([a],{book:"GEN",chapters:new Map([["32",[{verse:"1"},{verse:"2"}]]])}));});
test("importación incremental y conflicto sin sobrescritura",()=>{const a=mk(1,1,"GEN.1.1","A"),b=mk(1,2,"GEN.1.2"),c=mk(1,2,"GEN.1.2","B");assert.equal(P.validate(P.merge(pack([a,b]),pack([a,c]))).translated,2);assert.equal(P.validate(P.merge(pack([a,c]),pack([a,b]))).translated,2);assert.throws(()=>P.merge(pack([a]),pack([mk(1,1,"GEN.1.1","C")])),/distintas/);assert.throws(()=>P.validate(pack([a,a])),/repetida/);});
test("referencia local únicamente cuando coincide el segmento exacto",()=>{const C={positions:()=>[{raw:{items:[{verse_numbers:[],text:"titulo"},{verse_numbers:[1],text:"A"},{verse_numbers:[2,3],text:"B"}]}}],textOf:i=>i.text};assert.deepEqual(P.targetTexts("NBLA",{occurrence_ids:["NBLA:GEN.1@1.1@1#s2"],coordinates:["GEN.1.1"]},{},C),["A"]);assert.equal(P.targetTexts("NBLA",{occurrence_ids:["NBLA:GEN.1@1.1@1#s3"],coordinates:["GEN.1.1"]},{},C),null);assert.deepEqual(P.targetTexts("NBLA",{occurrence_ids:["NBLA:GEN.1@1.2,3@1#s3"],coordinates:["GEN.1.2,3"]},{},C),["B"]);});
test("AES-GCM: autenticación de alteraciones",async()=>{const k=await crypto.subtle.generateKey({name:"AES-GCM",length:256},false,["encrypt","decrypt"]),p=pack([mk(1,1,"GEN.1.1","A")]);const b=await P.seal(k,p);assert.deepEqual(await P.unseal(k,b),p);b[b.length-1]^=1;await assert.rejects(P.unseal(k,b));});

test("TLA: agrupaciones largas legítimas y rechazo de referencias cruzadas",()=>{
 const labels=Array.from({length:72},(_,i)=>String(i+20)).join(",");
 const r=mk(1,20,"GEN.1.20","A");
 const m={status:"AGRUPADA",semantic_reviewed:false,occurrence_ids:["TLA:GEN.1@1."+labels+"@1#s7"],coordinates:["GEN.1."+labels]};
 r.references.TLA=m;assert.ok(m.coordinates[0].length>80);assert.ok(m.occurrence_ids[0].length>180);
 assert.equal(P.validate(pack([r])).translated,1);
 for(const altered of [{...m,coordinates:["EXO.1."+labels]},{...m,coordinates:["GEN.2."+labels]},{...m,occurrence_ids:["TLA:EXO.1@1."+labels+"@1#s7"]},{...m,occurrence_ids:["NBLA:GEN.1@1."+labels+"@1#s7"]},{...m,coordinates:["GEN.1.20"]}]){
  r.references.TLA=altered;assert.throws(()=>P.validate(pack([r])),/Referencia incompatible/);
 }
});

test("la traducción nunca amplía la columna del número del versículo",()=>{
 const css=require("node:fs").readFileSync("biblioteca-documental/textos-originales/lectura.css","utf8");
 assert.match(css,/#to05Output \.to05Verse\{grid-template-columns:max-content minmax\(0,1fr\);align-items:start\}/);
 assert.match(css,/\.to05Verse>\.to05VerseLabel\{grid-column:1;grid-row:1/);
 assert.match(css,/\.to05Verse>p:first-of-type\{grid-column:2;grid-row:1;min-width:0/);
 assert.match(css,/\.to05Verse>\.to08Layers\{grid-column:2;min-width:0;max-width:100%/);
 assert.match(css,/@media\(max-width:640px\)[^\n]*\.to05Verse>\.to08Layers\{grid-column:1\/-1\}/);
});

test("ausencia del complemento local se distingue de traducción pendiente",()=>{
 const src=require("node:fs").readFileSync("biblioteca-documental/textos-originales/pilot.js","utf8");
 assert.match(src,/El complemento español no está instalado en este dispositivo/);
 assert.match(src,/if\(!loaded\|\|!index\)/);
 assert.match(src,/Recuperar traducciones/);
});

test("muestra dual: vínculo de fuentes y fusión sin pérdida",async()=>{
 const a=mk(1,1,"GEN.1.1","A"), b={...a,edition:"HEB_OT_PLUS",source_id:"HEB_OT_PLUS:GEN.1.1@1#s1",literal:"B",scope:"pilot_sample"}, c={...a,edition:"GRK_OT_PLUS",source_id:"GRK_OT_PLUS:GEN.1.1@1#s1",literal:"C",scope:"pilot_sample"};
 const sources=[a,b,c].map((r,i)=>({source_id:r.source_id,witness:"original"+i}));
 const analyses=[[0,1],[0,2],[1,2]].map(([i,j])=>({id:"pair"+i+j,source_ids:[sources[i].source_id,sources[j].source_id],type:"diferencia",explanation:"Contraste"}));
 const p={schema:P.DUAL,rows:[a,b,c],contrasts:[{coordinate:"GEN.1.1",sources,analyses,detail:{specific_observation:"Observación",spanish_reference_note:"Referencia",interpretation_limits:"Pendiente"},lxx_warning:"Contraste, no traducción LXX"}]};
 const v=P.validate(p);assert.equal(v.translated,3);assert.equal(v.bySource.size,3);
 const actual={book:"GEN",chapters:new Map([["1",[{verse:"1",text:"original1"},{verse:"2",text:"otro"}]]])};
 assert.equal(P.boundGroup([b],actual,v).get("GEN.1.1").literal,"B");
 actual.chapters.get("1")[0].text="otro";assert.throws(()=>P.boundGroup([b],actual,v),/Testimonio/);
 assert.deepEqual(P.merge(pack([a]),p),p);assert.deepEqual(P.merge(p,pack([a])),p);
 const bad=structuredClone(p);bad.contrasts[0].analyses[0].source_ids[0]="missing";assert.throws(()=>P.validate(bad));
 const missing=structuredClone(p);missing.contrasts=[];assert.throws(()=>P.validate(missing),/Muestra sin testimonio/);
 const k=await crypto.subtle.generateKey({name:"AES-GCM",length:256},false,["encrypt","decrypt"]);assert.deepEqual(await P.unseal(k,await P.seal(k,p)),p);
});

test("SN-TO-09.3.7: contraste sin duplicación y fichas en ambas fuentes",()=>{
 const fs=require("node:fs"),p=fs.readFileSync("biblioteca-documental/textos-originales/pilot.js","utf8"),l=fs.readFileSync("biblioteca-documental/textos-originales/lector-app.js","utf8"),css=fs.readFileSync("biblioteca-documental/textos-originales/lectura.css","utf8");
 assert.match(p,/renderOriginal\(original,item,a.row,a.ed,x.book,a.row.chapter,a.data\)/);
 assert.match(p,/el.classList.add\("to09Compared"\)/);assert.match(p,/el.classList.remove\("to09Compared"\)/);
 assert.match(css,/\.to09Compared>p[^\n]*display:none/);
 assert.match(p,/Traducción literal · Scriptura Nexus/);assert.match(p,/noteDetails\(block,note.includes/);
 assert.match(l,/C.rowsAt\(sourceData,ch,row.verse\)/);
 assert.match(l,/sourceData.chapters.get\(ch\)/);
});

test("SN-TO-09.3.9: segmentos exactos, contraste por par y conservación de copias previas",()=>{
 const a=mk(1,9,"GEN.1.9","A"),b={...a,edition:"HEB_OT_PLUS",source_id:"HEB_OT_PLUS:GEN.1.9@1#s1",literal:"B",scope:"pilot_sample"},c={...a,edition:"GRK_OT_PLUS",source_id:"GRK_OT_PLUS:GEN.1.9@1#s1",literal:"inicio fragmento final",scope:"pilot_sample"};
 const sources=[a,b,c].map((r,i)=>({source_id:r.source_id,witness:i===2?"texto original comprobable":"original"+i}));
 const analyses=[[0,1],[0,2],[1,2]].map(([i,j])=>({id:"pair"+i+j,source_ids:[sources[i].source_id,sources[j].source_id],type:"diferencia",explanation:"Contraste"}));
 const old={schema:P.DUAL,rows:[a,b,c],contrasts:[{coordinate:"GEN.1.9",sources,analyses,detail:{specific_observation:"Observación",spanish_reference_note:"Referencia",interpretation_limits:"Pendiente"},lxx_warning:"Contraste"}]};
 const s={source_id:c.source_id,against_source_id:a.source_id,original_expression:"original comprobable",literal_segment:"fragmento",type:"adicion_lxx"},p={...old,segments:[s]};
 const idx=P.validate(p);assert.deepEqual(idx.segments.get(c.source_id+"|"+a.source_id),[s]);assert.equal(idx.segments.get(c.source_id+"|"+b.source_id),undefined);
 assert.deepEqual(P.merge(old,p),p);assert.deepEqual(P.merge(p,old),p);assert.deepEqual(P.markedParts(c.literal,[s]),[{text:"inicio ",marked:false},{text:"fragmento",marked:true},{text:" final",marked:false}]);assert.equal(P.markedParts(c.literal,[s]).map(x=>x.text).join(""),c.literal);
 assert.throws(()=>P.validate({...p,segments:[{...s,literal_segment:"inexistente"}]}),/Segmento no localizado/);
 assert.throws(()=>P.validate({...p,segments:[{...s,original_expression:"inexistente"}]}),/Segmento no localizado/);
 assert.throws(()=>P.validate({...p,segments:[{...s,against_source_id:"no existe"}]}),/Vínculo/);
 assert.throws(()=>P.validate({...p,segments:[s,s]}),/repetido/);
 assert.equal(P.uniqueFragment("a a","a"),false);
});

test("SN-TO-09.4.1-W: promoción de muestra y ausencia con paralelo sin duplicar la fuente",()=>{
 const a=mk(1,1,"GEN.1.1","A"),d=mk(1,2,"GEN.1.2","D");
 const b={...a,edition:"HEB_OT_PLUS",source_id:"HEB_OT_PLUS:GEN.1.1@1#s1",scope:"pilot_sample"},c={...a,edition:"GRK_OT_PLUS",source_id:"GRK_OT_PLUS:GEN.1.1@1#s1",scope:"pilot_sample"},e={...d,edition:"HEB_OT_PLUS",source_id:"HEB_OT_PLUS:GEN.1.2@1#s1"};
 const sources=[a,b,c].map(r=>({source_id:r.source_id,witness:"testimonio "+r.source_id})),detail={specific_observation:"Observación",spanish_reference_note:"Referencia",interpretation_limits:"Pendiente"};
 const analyses=[[0,1],[0,2],[1,2]].map(([i,j])=>({id:"pair"+i+j,source_ids:[sources[i].source_id,sources[j].source_id],type:"diferencia",explanation:"Contraste"}));
 const unit={coordinate:"GEN.1.1",sources,analyses,detail,lxx_warning:"Comparación"};
 const old={schema:P.DUAL,rows:[a,d,b,c],contrasts:[unit]};
 const fullRows=[a,d,b,c,e].map(r=>{const x={...r};delete x.scope;return x});
 const absent={coordinate:"GEN.1.2",sources:[d,e].map(r=>({source_id:r.source_id,witness:"testimonio "+r.source_id})),analyses:[{id:"hebrew",source_ids:[d.source_id,e.source_id],type:"par",explanation:"Contraste hebreo"}],detail,lxx_warning:"Comparación",related:{source_id:c.source_id,explanation:"Paralelo transpuesto"}};
 const full={schema:P.DUAL,rows:fullRows,contrasts:[unit,absent]};
 assert.equal(P.validate(full).translated,5);assert.equal(P.validate(full).bySource.size,5);
 for(const combined of [P.merge(old,full),P.merge(full,old)]){assert.equal(combined.rows.length,5);assert.ok(combined.rows.every(r=>r.scope===undefined));assert.equal(combined.contrasts.length,2);assert.deepEqual(combined.contrasts[1],absent)}
 assert.throws(()=>P.validate({...full,contrasts:[unit,{...absent,related:{...absent.related,source_id:b.source_id}}]}),/Paralelo griego/);
 assert.throws(()=>P.validate({...full,contrasts:[unit,{...absent,related:undefined}]}),/Unidad comparativa/);
 assert.throws(()=>P.validate({...full,rows:[a,d,b,{...c,scope:undefined},e]}),/Alcances mezclados/);
 const actual={book:"GEN",chapters:new Map([["1",[{verse:"1",text:sources[1].witness},{verse:"2",text:absent.sources[1].witness}]]])};
 assert.equal(P.boundGroup(fullRows.filter(r=>r.edition==="HEB_OT_PLUS"),actual,P.validate(full)).size,2);
 actual.chapters.get("1").pop();assert.throws(()=>P.boundGroup(fullRows.filter(r=>r.edition==="HEB_OT_PLUS"),actual,P.validate(full)),/inventario completo/);
});

test("SN-TO-09.4.2-W: ausencia de numeración y testimonios nativos sin alineación",()=>{
 const a=mk(1,1,"GEN.1.1","A"),d=mk(1,2,"GEN.1.2","D");
 const b={...a,edition:"HEB_OT_PLUS",source_id:"HEB_OT_PLUS:GEN.1.1@1#s1"},e={...d,edition:"HEB_OT_PLUS",source_id:"HEB_OT_PLUS:GEN.1.2@1#s1"},c={...a,edition:"GRK_OT_PLUS",source_id:"GRK_OT_PLUS:GEN.1.1@1#s1"};
 const detail={specific_observation:"Observación",spanish_reference_note:"Referencia",interpretation_limits:"Pendiente"};
 const unit=(r,h,status)=>({coordinate:"GEN.1."+r.verse,sources:[r,h].map(x=>({source_id:x.source_id,witness:"texto "+x.source_id})),analyses:[{id:"par",source_ids:[r.source_id,h.source_id],type:"hebreo",explanation:"Contraste hebreo"}],detail,lxx_warning:"Sin equivalencia griega comprobada",unresolved:{status,native_coordinate:"GEN.1."+r.verse,explanation:"No implica ausencia de contenido"}});
 const p={schema:P.DUAL,rows:[a,b,c,d,e],contrasts:[unit(a,b,"alignment_pending"),unit(d,e,"native_coordinate_absent")],unpaired:[{source_id:c.source_id,witness:"testigo griego",explanation:"Alineación pendiente"}]};
 const idx=P.validate(p);assert.equal(idx.translated,5);assert.equal(idx.unpaired.size,1);assert.equal(idx.witnesses.get(c.source_id),"testigo griego");assert.equal(idx.bySource.has(c.source_id),false);
 assert.deepEqual(P.merge(p,p),p);
 assert.throws(()=>P.validate({...p,contrasts:[unit(a,b,"native_coordinate_absent"),p.contrasts[1]]}),/coordenada griega existe/);
 assert.throws(()=>P.validate({...p,unpaired:[{...p.unpaired[0],source_id:b.source_id}]}),/Testimonio sin contraste/);
 const actual={book:"GEN",chapters:new Map([["1",[{verse:"1",text:"testigo griego"}]]])};
 assert.equal(P.boundGroup([c],actual,idx).size,1);actual.chapters.get("1")[0].text="otro";assert.throws(()=>P.boundGroup([c],actual,idx),/Testimonio no coincide/);
});

test("SN-TO-SYNC-01: revisión local, invalidación del índice y acceso directo sin tocar sesión",()=>{
 const fs=require("node:fs"),p=fs.readFileSync("biblioteca-documental/textos-originales/pilot.js","utf8"),a=fs.readFileSync("biblioteca-documental/dispositivos/central/app.js","utf8"),h=fs.readFileSync("biblioteca-documental/dispositivos/central/index.html","utf8");
 assert.match(p,/s.put\(\{rev,bytes\},"collection"\);s.put\(rev,"revision"\)/);
 assert.match(p,/currentRevision===null\|\|currentRevision!==loadedRevision\)invalidate/);
 assert.match(p,/No se pudo abrir el complemento español/);
 assert.match(p,/async function inspectLocal/);assert.match(p,/if\(!token\)return old\?/);
 assert.match(a,/Y.inspectLocal\(session.key,session.guard\)/);assert.match(a,/showPilotLocal\(local\)/);
 assert.match(h,/id="pilotCheck"/);assert.match(h,/id="pilotOpen" hidden/);assert.match(h,/pilot\.js\?v=09466-cor01-w/);
});

test("SN-TO-SYNC-02: comprobación exacta de copia cifrada y sincronización con credencial capturada",()=>{
 const fs=require("node:fs"),p=fs.readFileSync("biblioteca-documental/textos-originales/pilot.js","utf8"),a=fs.readFileSync("biblioteca-documental/dispositivos/central/app.js","utf8"),h=fs.readFileSync("biblioteca-documental/dispositivos/central/index.html","utf8");
 assert.equal(P.sameBytes(new Uint8Array([1,2]),new Uint8Array([1,2])),true);
 assert.equal(P.sameBytes(new Uint8Array([1,2]),new Uint8Array([1,3])),false);
 assert.equal(P.sameBytes(new Uint8Array([1]),new Uint8Array([1,2])),false);
 assert.match(p,/back&&sameBytes\(back.bytes,bytes\)/);assert.match(p,/durability:"strict"/);
 assert.match(a,/file=\$\("pilotFile"\).files\[0\],token=pilotToken\(\),allowed=/);
 assert.match(a,/await Y.importFile\(file,key,guard,window,ps\)/);
 assert.match(a,/return await Y.publish\(key,token,guard,ps\)/);
 assert.match(a,/\$\("pilotToken"\).value=""/);assert.match(h,/id="pilotToken"/);assert.match(h,/Guardar y sincronizar/);
});

test("COR-01: rectificación aditiva de reservas de Éxodo, fusión bidireccional y preservación del contraste hebreo",()=>{
 const a={...mk(1,1,"EXO.1.1","A"),book:"EXO",source_id:"TAHOT:EXO.1.1@1#s1",references:{}},d={...a,verse:"2",hebrew_coordinate:"EXO.1.2",source_id:"TAHOT:EXO.1.2@1#s1"};
 const b={...a,edition:"HEB_OT_PLUS",source_id:"HEB_OT_PLUS:EXO.1.1@1#s1"},e={...d,edition:"HEB_OT_PLUS",source_id:"HEB_OT_PLUS:EXO.1.2@1#s1"},g={...a,edition:"GRK_OT_PLUS",source_id:"GRK_OT_PLUS:EXO.1.1@1#s1",literal:"fragmento"};
 const detail={specific_observation:"Observación anterior",spanish_reference_note:"Referencia",interpretation_limits:"Pendiente"};
 const unit=(r,h,status)=>({coordinate:"EXO.1."+r.verse,sources:[r,h].map(x=>({source_id:x.source_id,witness:"texto "+x.source_id})),analyses:[{id:"hebreo",source_ids:[r.source_id,h.source_id],type:"hebreo",explanation:"Contraste hebreo anterior"}],detail,lxx_warning:"Sin equivalencia griega comprobada",unresolved:{status,native_coordinate:"EXO.1."+r.verse,explanation:"No implica ausencia de contenido"}});
 const old={schema:P.DUAL,rows:[a,b,g,d,e],contrasts:[unit(a,b,"alignment_pending"),unit(d,e,"native_coordinate_absent")],unpaired:[{source_id:g.source_id,witness:"testimonio griego",explanation:"Pendiente"}]};
 const patch={id:"SN-TO-09.4.2-COR-01",promotions:[{coordinate:"EXO.1.1",source_id:g.source_id,observation:"Paralelo preliminar",analyses:[a,b].map((r,i)=>({id:"nuevo"+i,source_ids:[r.source_id,g.source_id],type:"paralelo",explanation:"Paralelo preliminar"}))}],pending:[{coordinate:"EXO.1.2",observation:"Sección agrupada pendiente"}]};
 const next={...old,alignmentCorrection:patch,segments:[{source_id:g.source_id,against_source_id:a.source_id,original_expression:"testimonio",literal_segment:"fragmento",type:"diferencia"}]};
 const index=P.validate(next);assert.equal(index.translated,5);assert.equal(index.unpaired.size,0);assert.equal(index.contrasts.get("EXO.1.1").sources.length,3);assert.deepEqual(index.contrasts.get("EXO.1.1").analyses[0],old.contrasts[0].analyses[0]);assert.equal(index.contrasts.get("EXO.1.2").unresolved.status,"alignment_pending");assert.equal(index.witnesses.get(g.source_id),"testimonio griego");
 assert.deepEqual(P.merge(old,next),next);assert.deepEqual(P.merge(next,old),next);assert.deepEqual(P.merge(next,next),next);
 const changed=structuredClone(next);changed.alignmentCorrection.promotions[0].observation="Otra rectificación";assert.throws(()=>P.merge(next,changed),/Rectificaciones distintas/);
 const wrong=structuredClone(next);wrong.alignmentCorrection.promotions[0].source_id=b.source_id;assert.throws(()=>P.validate(wrong),/Testimonio griego/);
 const duplicate=structuredClone(next);duplicate.alignmentCorrection.pending.push({coordinate:"EXO.1.1",observation:"Duplicada"});assert.throws(()=>P.validate(duplicate),/reservas originales/);
 assert.equal(old.contrasts[0].sources.length,2);
});

test("SN-TO-09.4.4-W: fuente adicional en unidad agrupada, sin duplicar traducciones",()=>{
 const a={...mk(26,1,"NUM.25.19","Texto conjunto"),book:"NUM",source_id:"TAHOT:NUM.26.1@1#s1",references:{}};
 const b={...a,edition:"HEB_OT_PLUS",hebrew_coordinate:"NUM.26.1",source_id:"HEB_OT_PLUS:NUM.26.1@1#s1",literal:"Segunda cláusula"};
 const g={...a,edition:"GRK_OT_PLUS",hebrew_coordinate:"NUM.26.1",source_id:"GRK_OT_PLUS:NUM.26.1@1#s1"};
 const d={...b,chapter:"25",verse:"19",hebrew_coordinate:"NUM.25.19",source_id:"HEB_OT_PLUS:NUM.25.19@1#s1",literal:"Primera cláusula"};
 const sources=[a,b,g].map(r=>({source_id:r.source_id,witness:"texto "+r.source_id}));
 const additionalSources=[{source_id:d.source_id,witness:"testimonio adicional"}];
 const analyses=[[0,1],[0,2],[1,2]].map(([i,j])=>({id:"par"+i+j,source_ids:[sources[i].source_id,sources[j].source_id],type:"grupo",explanation:"Comparación agrupada"}));
 const unit={coordinate:"NUM.26.1",sources,additionalSources,group_note:"Hebreo 25:19 y 26:1 corresponden juntos a 26:1.",analyses,detail:{specific_observation:"Grupo",spanish_reference_note:"Referencia",interpretation_limits:"Pendiente"},lxx_warning:"Cotejo"};
 const p={schema:P.DUAL,rows:[a,b,g,d],contrasts:[unit]},v=P.validate(p);
 assert.equal(v.translated,4);assert.equal(v.bySource.get(d.source_id),unit);assert.equal(v.witnesses.get(d.source_id),"testimonio adicional");assert.deepEqual(P.members(unit,b,v.byId),[d,b]);assert.deepEqual(P.members(unit,a,v.byId),[a]);assert.deepEqual(P.merge(p,p),p);
 const actual={book:"NUM",chapters:new Map([["25",[{verse:"19",text:"testimonio adicional"}]],["26",[{verse:"1",text:sources[1].witness}]]])};
 assert.equal(P.boundGroup([b,d],actual,v).size,2);actual.chapters.get("25")[0].text="otro";assert.throws(()=>P.boundGroup([b,d],actual,v),/Testimonio no coincide/);
 assert.throws(()=>P.validate({...p,contrasts:[{...unit,additionalSources:[sources[1]]}]}),/Fuente adicional/);
 assert.throws(()=>P.validate({...p,contrasts:[{...unit,group_note:undefined}]}),/Agrupación/);
 assert.throws(()=>P.validate({...p,contrasts:[{...unit,additionalSources:undefined,group_note:undefined}]}),/Muestra sin testimonio/);
});

test("SN-TO-09.4.5-W-COR-01: mismo contenido con orden JSON distinto no bloquea la fusión",()=>{
 const a=mk(1,1,"GEN.1.1","A"),b=mk(1,2,"GEN.1.2","B");
 const m={status:"COINCIDENCIA_NATIVA_PENDIENTE_DE_VALIDACION",occurrence_ids:["NBLA:GEN.1@1.1@1#s2"],coordinates:["GEN.1.1"],semantic_reviewed:false};
 a.references.NBLA=m;
 const reordered={semantic_reviewed:false,coordinates:[...m.coordinates],occurrence_ids:[...m.occurrence_ids],status:m.status};
 const incoming={...a,references:{NBLA:reordered}};
 assert.notEqual(JSON.stringify(m),JSON.stringify(reordered));
 const merged=P.merge(pack([a]),pack([incoming,b]));
 assert.equal(P.validate(merged).translated,2);assert.deepEqual(merged.rows[0].references.NBLA,m);
 assert.equal(JSON.stringify(merged.rows[0].references.NBLA),JSON.stringify(m));
 assert.equal(P.validate(P.merge(pack([incoming,b]),pack([a]))).translated,2);
 for(const altered of [{...reordered,semantic_reviewed:true},{...reordered,status:"EXACTA_DOCUMENTADA"},{...reordered,occurrence_ids:["NBLA:GEN.1@1.1@1#s3"]}]){
  assert.throws(()=>P.merge(pack([a]),pack([{...incoming,references:{NBLA:altered}}])),/Correspondencia distinta/);
 }
 const grouped={status:"AGRUPADA",semantic_reviewed:false,occurrence_ids:["NBLA:GEN.1@1.1@1#s2","NBLA:GEN.1@1.2@1#s3"],coordinates:["GEN.1.1","GEN.1.2"]};
 const reversed={...grouped,occurrence_ids:[...grouped.occurrence_ids].reverse(),coordinates:[...grouped.coordinates].reverse()};
 assert.throws(()=>P.merge(pack([{...a,references:{NBLA:grouped}}]),pack([{...a,references:{NBLA:reversed}}])),/Correspondencia distinta/);
});

 test("SN-TO-09466: declarar una revisión no autoriza contenido arbitrario",()=>{const p={...pack([mk(1,1,"GEN.1.1","texto sintético de prueba")]),packageRevision:{id:"SN-TO-09.4.6.6-COR-01"}};assert.throws(()=>P.merge(null,p),/Actualización no autorizada/);assert.throws(()=>P.verifyAuthorizedUpgrade(p),/Actualización no autorizada/);});
 test("SN-TO-09466: ambos accesos cargan el mismo lector y la navegación de bloques está conectada",()=>{const fs=require("node:fs"),h=fs.readFileSync("biblioteca-documental/index.html","utf8"),c=fs.readFileSync("biblioteca-documental/dispositivos/central/index.html","utf8"),l=fs.readFileSync("biblioteca-documental/textos-originales/lector-app.js","utf8"),p=fs.readFileSync("biblioteca-documental/textos-originales/pilot.js","utf8");assert.match(h,/pilot\.js\?v=09466-cor01-w/);assert.match(c,/pilot\.js\?v=09466-cor01-w/);assert.match(h,/pilot_09466\.css\?v=09466-cor01-w/);assert.match(l,/navigateCoord:\(edition,coord\)=>action/);assert.match(p,/verifyPrevious\(remotePkg\)/);assert.match(p,/verifyPrevious\(left\)/);});
