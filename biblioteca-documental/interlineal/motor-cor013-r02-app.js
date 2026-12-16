"use strict";
(function(){
const $=id=>document.getElementById(id),V=SNPBibleVault("documentos-locales-v1"),S=SNBDASession,P=SNBDA09Custody,E=SNBDA09Profile,C=SNBDA09IndexCache,M=SNBDA09Catalog,X=SNBDA09Cross,R=SNBDA0963,T=SNBDA0963Store,Q=SNBDA0964,U=SNBDA09View,W=SNBDA0965;

const bhash="19847fdb64e0c2b2b659802e910a6ba3c8b9c017115d2e94ea4369d2b3e2bef6";
function analyzeItem(item) {
 const kinds=["surface","surfaceTranslit","lemma","lemmaTranslit","morph","strong","louw"], have=new Set(item.fields.map(f=>f.kind));
 let mask=0; for(let j=0;j<kinds.length;j++){if(!have.has(kinds[j])&&!(kinds[j]==="morph"&&have.has("morphAdditional")))mask|=1<<j;}
 const states=item.checks.map(c=>c.state);
 const suspicious=states.some(s=>s!=="exact"&&s!=="normalized");
 return {mask,states,suspicious,incident:!item.complete||Boolean(mask&63)||suspicious};
}
async function load(m){guard(m);const key=V.sessionKey(),blob=await P.read();if(!blob)throw Error("Originales locales no disponibles.");const o=await P.open(key,blob),sealed=await C.read(o.m.id+"|09.3-index-3");if(!sealed)throw Error("Catálogo local no disponible.");const rows=await C.unseal(key,o.m.id+"|09.3-index-3",sealed);guard(m);
const ch=await T.hash(new TextEncoder().encode(JSON.stringify(rows))),prefix=o.m.id+"|"+ch+"|"+R.VERSION,mr=await T.read(prefix+"|manifest");if(!mr)throw Error("Falta la colección 09.6.3 en este navegador. Usa Recuperar interlineal privado; no repitas el procesamiento.");const manifest=await T.unseal(key,prefix+"|manifest",mr);
if(manifest.schema!==R.REPORT||manifest.engine!==R.ENGINE||manifest.catalogHash!==ch||manifest.files.length!==188||!Object.values(manifest.checks).every(Boolean))throw Error("Manifiesto candidato incompatible.");
const dictionary=(await SNBDA110Compat.read(key,prefix,T))||await X.readDictionary(key,SNStrongES.validate,()=>guard(m)),outPrefix=prefix+"|"+Q.VERSION+"|"+mr.digest+"|"+dictionary.identity.sha256+"|"+bhash,qr=await T.read(outPrefix+"|manifest");if(!qr)throw Error("Falta el cotejo 09.6.4 correspondiente al diccionario local.");const audit=await T.unseal(key,outPrefix+"|manifest",qr);guard(m);
if(audit.schema!==Q.REPORT||audit.collection!==o.m.id||audit.catalogHash!==ch||audit.sourceManifestSha256!==mr.digest||audit.dictionary.sha256!==dictionary.identity.sha256||audit.files.length!==188||!Object.values(audit.checks).every(Boolean)||audit.counts.resolutionProposals!==0||audit.counts.coordinateProposedMarkers!==0)throw Error("Cotejo no coincide con la línea aceptada.");
return {key,blob,o,rows,ch,prefix,outPrefix,manifest,audit,dictionary,manifestHash:mr.digest,auditHash:qr.digest};
}

let busy=false,stop=false,report=null;const status=s=>$("status").textContent=s,guard=()=>{if(stop||!V.isUnlocked())throw Error("Auditoría cancelada o acceso cerrado.")};
const inc=(o,k,n=1)=>{o[k]=(o[k]||0)+n},hist=()=>Object.create(null);
const tally=()=>({files:0,paragraphs:0,markers:0,complete:0,partial:0,noFields:0,uncataloguedMarkers:0,reservedNodes:0,unmarkedOriginalNodes:0,incidentMarkers:0,missingByField:hist(),languages:hist(),rules:hist(),strongStates:hist(),masks:hist(),issues:hist()});
const fields=["surface","surfaceTranslit","lemma","lemmaTranslit","morph","strong","louw"];
const controls=new Set(["GEN.2.4","GEN.1.1","GEN.31.47","LEV.19.28","EZR.4.8","DAN.2.4","MAT.1.1","JHN.1.1","HEB.1.1","REV.22.21"]);
$("cancel").onclick=()=>{stop=true;status("Cancelación solicitada.")};
$("run").onclick=async()=>{if(busy)return;busy=true;stop=false;report=null;$("run").disabled=true;$("cancel").disabled=false;$("download").disabled=true;$("progress").value=0;$("summary").textContent="";
try{
 if(!(await V.inspect()).configured)throw Error("Recupera primero la biblioteca privada en este navegador.");
 if(!await S.resume(V,"documentos-locales-v1")){const pass=$("pass").value;if(!pass)throw Error("Introduce la frase documental existente.");await V.unlock(pass,"unlock")}
 $("pass").value="";guard();const c=await load(0),t=tally(),files=[],controlHits=[];if(c.manifestHash!=="9198c796af6bd652cba63ddd6eec105c405847d9e23747de36d857e0e245175a"||c.auditHash!=="66b354137d8727f59607aa14e5da65e2c5d58cf4ba8543b0ca5bee95dedeb63e")throw Error("Colección distinta de COR-01.2.");const counts={proposedFields:0,markersWithProposals:0,absences:0,unresolvedPartial:0,lexicalDiscrepancies:0,byRule:hist(),byKind:hist(),byLexicalState:hist(),baselineFields:0,baselineAbsences:0,baselineUnresolved:0,newFields:0,newMarkers:0,reviewCounts:hist(),reviews:0,residualLexicalNotes:0};
 for(let i=0;i<188;i++){guard();status("Probando motor candidato en archivo "+(i+1)+" de 188…");
 const raw=await P.original(c.key,c.blob,c.o,i),r=await T.read(c.prefix+"|"+i),a=await T.read(c.outPrefix+"|"+i),mf=c.manifest.files[i],af=c.audit.files[i];guard();
 if(!r||!a||mf.file!==i||af.file!==i||mf.originalSha256!==c.o.m.files[i].sha256||af.sourceSha256!==mf.originalSha256||r.digest!==mf.candidateSha256||a.digest!==af.cotejoSha256||af.candidateSha256!==r.digest||mf.originalBytes!==raw.length)throw Error("Fragmento no coincide con los manifiestos: "+i);
 const data=await T.unseal(c.key,c.prefix+"|"+i,r),audit=await T.unseal(c.key,c.outPrefix+"|"+i,a);guard();
 if(data.schema!==R.SCHEMA||data.file!==i||data.engine!==R.ENGINE||data.sourceSha256!==mf.originalSha256||data.catalogHash!==c.ch||audit.schema!==Q.SCHEMA||audit.file!==i||audit.candidateSha256!==r.digest||audit.dictionarySha256!==c.audit.dictionary.sha256)throw Error("Identidad de fragmento incorrecta: "+i);
 const parsed=E.capture(new TextDecoder("utf-8",{fatal:true}).decode(raw),document),qm=new Map(data.paragraphs.map(p=>[p.paragraph,p])),am=new Map(audit.results.map(p=>[p.paragraph,p])),locators=[];let fileMarkers=0,hydrated=0;
 if(qm.size!==data.paragraphs.length||am.size!==audit.results.length)throw Error("Párrafos duplicados: "+i);
 for(const p of parsed){guard();t.paragraphs++;const markers=p.nodes.filter(n=>n.role==="ordinal-marker");
 if(!markers.length){if(qm.has(p.ordinal)||am.has(p.ordinal))throw Error("Párrafo candidato inesperado: "+i+":"+p.ordinal);t.unmarkedOriginalNodes+=p.nodes.filter(n=>["he","arc","grc","el"].includes(n.lang)).length;continue;}
 const q=qm.get(p.ordinal),aa=am.get(p.ordinal),v=W.hydrate(p,q,aa),cs=q.coordinates;hydrated++;
 if(!Array.isArray(cs)||cs.some(x=>!U.coordinate(x)))throw Error("Coordenada inválida.");
 t.reservedNodes+=v.reserves.length;if(!cs.length)t.uncataloguedMarkers+=markers.length;
 const proposed=SNBDA_COR013R02.propose(p,v,(code,lemma)=>X.compare(code,lemma,c.dictionary.pack));counts.baselineFields+=proposed.baselineFields;counts.baselineAbsences+=proposed.baselineAbsences;counts.baselineUnresolved+=proposed.baselineUnresolved;counts.newFields+=proposed.fields.length-proposed.baselineFields;counts.newMarkers+=new Set(proposed.fields.filter(f=>f.rule.startsWith('COR-R02-')).map(f=>f.markerNode)).size;counts.reviews+=proposed.reviews.length;counts.residualLexicalNotes+=proposed.residualNotes.length;for(const x of proposed.reviews)inc(counts.reviewCounts,x.origin+':'+x.category);counts.proposedFields+=proposed.fields.length;counts.markersWithProposals+=new Set(proposed.fields.map(f=>f.markerNode)).size;counts.absences+=proposed.absences.length;counts.unresolvedPartial+=proposed.unresolved.length;for(const f of proposed.fields){inc(counts.byRule,f.rule);inc(counts.byKind,f.kind);if(f.lexicalState){inc(counts.byLexicalState,f.lexicalState);if(!["exact","normalized"].includes(f.lexicalState))counts.lexicalDiscrepancies++}}const incidents=[];for(const x of v.issues||[])inc(t.issues,x.type);
 for(const item of v.items){fileMarkers++;t.markers++;const state=item.complete?"complete":item.fields.length?"partial":"noFields";t[state]++;
 const result=analyzeItem(item),l=t.languages[item.language]||(t.languages[item.language]=hist()),rule=t.rules[item.cluster.rule]||(t.rules[item.cluster.rule]=hist());inc(l,state);inc(rule,state);inc(t.masks,item.language+":"+result.mask);
 for(let j=0;j<fields.length;j++)if(result.mask&(1<<j))inc(t.missingByField,item.language+":"+fields[j]);
 for(const s of result.states)inc(t.strongStates,s);
 if(result.incident){t.incidentMarkers++;incidents.push([item.marker,item.markerNode,item.language,item.cluster.rule,result.mask,state,result.states,item.cluster.reserved.length]);}
 if(cs.some(x=>controls.has(x)))controlHits.push({file:i,paragraph:p.ordinal,coordinates:cs,marker:item.marker,markerNode:item.markerNode,language:item.language,rule:item.cluster.rule,state,mask:result.mask,fields:item.fields.map(f=>({node:f.node,kind:f.kind,...(f.code?{code:f.code}:{})})),strongStates:result.states,reserved:item.cluster.reserved.map(n=>({node:n.ordinal,role:n.role,lang:n.lang,shape:/^\d+$/.test(n.text.trim())?"integer":/^\d+\.\d+$/.test(n.text.trim())?"decimal":/\p{Script=Hebrew}/u.test(n.text)?"hebrew":/\p{Script=Greek}/u.test(n.text)?"greek":/^[A-Z][A-Z0-9-]*$/.test(n.text.trim())?"uppercase":"other"}))});
 }
 if(proposed.fields.length||proposed.absences.length||proposed.unresolved.length||proposed.reviews.length)locators.push({paragraph:p.ordinal,coordinates:cs,...proposed});
 }
 if(hydrated!==qm.size||hydrated!==am.size||fileMarkers!==mf.counts.markers)throw Error("Conciliación de párrafos o marcadores fallida: "+i);
 t.files++;files.push({file:i,originalSha256:mf.originalSha256,candidateSha256:r.digest,cotejoSha256:a.digest,markers:fileMarkers,paragraphs:parsed.length,locators});$("progress").value=i+1;$("summary").textContent="Archivos: "+t.files+"/188\nMarcadores: "+t.markers+"\nIncidencias de partida: "+t.incidentMarkers+"\nCampos acumulados: "+counts.proposedFields+"\nCampos nuevos R02: "+counts.newFields+"\nMarcadores con propuestas: "+counts.markersWithProposals;await new Promise(ok=>setTimeout(ok,0));
 }
 guard();const checks={files:t.files===188,paragraphs:t.paragraphs===119888,markers:t.markers===677840,classification:t.complete+t.partial+t.noFields===t.markers,baselineClassification:t.complete===c.manifest.counts.complete&&t.partial===c.manifest.counts.partial&&t.noFields===c.manifest.counts.noFields,gen24:controlHits.some(x=>x.coordinates.includes("GEN.2.4")&&x.marker===11)&&controlHits.some(x=>x.coordinates.includes("GEN.2.4")&&x.marker===12)};
 checks.incidentBaseline=t.incidentMarkers===303891&&t.reservedNodes===1036083;checks.proposalConservation=counts.proposedFields===Object.values(counts.byKind).reduce((s,n)=>s+n,0)&&counts.proposedFields<=t.reservedNodes;checks.baselineR01=counts.baselineFields===350170&&counts.baselineAbsences===95062&&counts.baselineUnresolved===89059;checks.incrementalConservation=counts.proposedFields===counts.baselineFields+counts.newFields;report={schema:"SN-BDA-09-COR-01.3-R02-PILOT-1",candidateVersion:SNBDA_COR013R02.VERSION,candidateCounts:counts,createdAt:new Date().toISOString(),collection:c.o.m.id,manifestSha256:c.manifestHash,auditSha256:c.auditHash,checks,counts:t,fieldMaskBits:fields,markerColumns:["marker","markerNode","language","rule","missingMask","state","strongStates","clusterReservedCount"],controls:controlHits,files,limitations:["Campos ausentes y discrepancias son candidatos a revisión, no errores lingüísticos confirmados.","Louw-Nida se registra por idioma, pero su ausencia aislada no crea incidencia.","Sin textos bíblicos, lemas, transliteraciones o credenciales en el informe; los códigos Strong son referencias.","Se autentican los originales y las asociaciones del lector; no se certifica semántica, morfología ni alineación individual."],noCorpusWrites:true,acceptedForActivation:false};
 $("summary").textContent+="\nCompletos: "+t.complete+"\nParciales: "+t.partial+"\nSin campos: "+t.noFields+"\nControles: "+Object.values(checks).filter(Boolean).length+"/"+Object.keys(checks).length;
 $("download").disabled=false;status(Object.values(checks).every(Boolean)?"Prueba integral R02 terminada. Descarga el JSON. No se ha activado.":"Prueba R02 finalizada con discrepancias. Descarga el JSON para revisión.");
 }catch(e){status("No completado: "+e.message)}finally{V.lock();$("pass").value="";busy=false;$("run").disabled=false;$("cancel").disabled=true}};
 $("download").onclick=()=>{if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="SN_BDA_09_COR_01_3_R02_MOTOR_AMPLIADO.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
})();