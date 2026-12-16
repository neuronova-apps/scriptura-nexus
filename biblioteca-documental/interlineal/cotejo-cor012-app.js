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
return {key,blob,o,rows,ch,prefix,outPrefix,manifest,audit,manifestHash:mr.digest,auditHash:qr.digest};
}


const patternGroups=new Map(),examplesByFamily=new Map();
const sourceRole=n=>["original-script-candidate","linguistic-field-unresolved","ordinal-marker","relation-marker"].includes(n.role);
function nodeShape(n){
 const x=n.text.trim(),font=(/font-size\s*:\s*([^;]+)/i.exec(n.style||"")||[])[1]||"";
 const kind=n.role==="ordinal-marker"?"marker":n.role==="relation-marker"?"relation:"+x:!x?"blank":/^\d{1,4}$/.test(x)?"integer":/^\d+\.\d+$/.test(x)?"decimal":/\p{Script=Hebrew}/u.test(x)?"hebrew":/\p{Script=Greek}/u.test(x)?"greek":/^[A-Z][A-Z0-9-]*$/.test(x)?"uppercase":/^[A-Z][a-zA-Z0-9-]+$/.test(x)?"mixed-code-or-latin":/\p{Script=Latin}/u.test(x)?"latin":"other";
 return [n.role,n.lang||"",kind,font,n.sub?.length||0,n.sup?.length||0].join(":");
}
function familyOf(item,result){
 if(item.complete)return "strong-discrepancy";
 if(item.cluster.rule==="H-SURFACE-ONLY")return "surface-only";
 if(item.cluster.rule==="H-COMPOUND-RESERVED")return "compound";
 if(item.language==="grc")return "greek-layer";
 if(item.cluster.reserved.length===0)return "no-local-reserve";
 return "optional-with-reserve";
}
function evidence(nodes,items,location){
 const relevant=nodes.filter(sourceRole);
 return {...location,markers:items.map(i=>({number:i.marker,node:i.markerNode,language:i.language,rule:i.cluster.rule,assigned:i.fields.map(f=>({node:f.node,kind:f.kind,...(f.code?{code:f.code}:{})})),strongStates:i.checks.map(c=>c.state)})),nodes:relevant.slice(0,160).map(n=>({node:n.ordinal,role:n.role,lang:n.lang,shape:nodeShape(n),text:n.text,sub:n.sub,sup:n.sup})),truncated:relevant.length>160};
}
function recordPattern(family,nodes,items,loc,mask,control=false){
 const signature=nodes.filter(n=>sourceRole(n)||n.text.trim()).map(nodeShape).join("|"),language=items[0].language,key=JSON.stringify([family,language,mask,signature]);
 let p=patternGroups.get(key);if(!p){p={family,language,mask,signature,count:0,locations:[]};patternGroups.set(key,p)}
 p.count++;if(p.locations.length<3)p.locations.push(loc);
 const group=family+":"+language,list=examplesByFamily.get(group)||[];
 if(control||(!list.some(x=>x.signature===signature)&&list.filter(x=>!x.control).length<12)){list.push({signature,control,evidence:evidence(nodes,items,loc)});examplesByFamily.set(group,list);}
}
function examinePatterns(p,v,cs,file,totals){
 const items=[...v.items].sort((a,b)=>a.markerNode-b.markerNode);
 for(let j=0;j<items.length;j++){
  const item=items[j],result=analyzeItem(item),loc={file,paragraph:p.ordinal,coordinates:cs,markerNodes:[item.markerNode]},control=cs.includes("GEN.2.4")&&[10,11,12].includes(item.marker)||cs.includes("HEB.1.1")&&[5,6,7].includes(item.marker);
  if(result.incident||control){
   const family=result.incident?familyOf(item,result):"control-complete",nodes=p.nodes.slice(item.cluster.start,item.cluster.end+1);
   recordPattern(family,nodes,[item],loc,result.mask,control);if(result.incident)totals.patternIncidentMarkers++;
  }
  const next=items[j+1];
  if(item.cluster.rule==="H-SURFACE-ONLY"&&next?.cluster.rule==="H-COMPOUND-RESERVED"&&next.markerNode===item.markerNode+2&&item.language===next.language){
   const nodes=p.nodes.slice(item.cluster.start,next.cluster.end+1);
   const pairLoc={...loc,markerNodes:[item.markerNode,next.markerNode]};recordPattern("adjacent-surface-compound",nodes,[item,next],pairLoc,126,cs.includes("GEN.2.4")&&item.marker===11);totals.adjacentPairs++;
  }
 }
}

let busy=false,stop=false,report=null;const status=s=>$("status").textContent=s,guard=()=>{if(stop||!V.isUnlocked())throw Error("Auditoría cancelada o acceso cerrado.")};
const inc=(o,k,n=1)=>{o[k]=(o[k]||0)+n},hist=()=>Object.create(null);
const tally=()=>({files:0,paragraphs:0,markers:0,complete:0,partial:0,noFields:0,uncataloguedMarkers:0,reservedNodes:0,unmarkedOriginalNodes:0,incidentMarkers:0,missingByField:hist(),languages:hist(),rules:hist(),strongStates:hist(),masks:hist(),issues:hist()});
const fields=["surface","surfaceTranslit","lemma","lemmaTranslit","morph","strong","louw"];
const controls=new Set(["GEN.2.4","GEN.1.1","GEN.31.47","LEV.19.28","EZR.4.8","DAN.2.4","MAT.1.1","JHN.1.1","HEB.1.1","REV.22.21"]);
$("cancel").onclick=()=>{stop=true;status("Cancelación solicitada.")};
$("run").onclick=async()=>{if(busy)return;busy=true;stop=false;report=null;patternGroups.clear();examplesByFamily.clear();$("run").disabled=true;$("cancel").disabled=false;$("download").disabled=true;$("progress").value=0;$("summary").textContent="";
try{
 if(!(await V.inspect()).configured)throw Error("Recupera primero la biblioteca privada en este navegador.");
 if(!await S.resume(V,"documentos-locales-v1")){const pass=$("pass").value;if(!pass)throw Error("Introduce la frase documental existente.");await V.unlock(pass,"unlock")}
 $("pass").value="";guard();const c=await load(0),t=tally(),files=[],controlHits=[];t.patternIncidentMarkers=0;t.adjacentPairs=0;
 if(c.manifestHash!=="9198c796af6bd652cba63ddd6eec105c405847d9e23747de36d857e0e245175a"||c.auditHash!=="66b354137d8727f59607aa14e5da65e2c5d58cf4ba8543b0ca5bee95dedeb63e")throw Error("La colección no coincide con la auditoría COR-01.1 aceptada.");
 for(let i=0;i<188;i++){guard();status("Cotejando archivo "+(i+1)+" de 188…");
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
 examinePatterns(p,v,cs,i,t);const incidents=[];for(const x of v.issues||[])inc(t.issues,x.type);
 for(const item of v.items){fileMarkers++;t.markers++;const state=item.complete?"complete":item.fields.length?"partial":"noFields";t[state]++;
 const result=analyzeItem(item),l=t.languages[item.language]||(t.languages[item.language]=hist()),rule=t.rules[item.cluster.rule]||(t.rules[item.cluster.rule]=hist());inc(l,state);inc(rule,state);inc(t.masks,item.language+":"+result.mask);
 for(let j=0;j<fields.length;j++)if(result.mask&(1<<j))inc(t.missingByField,item.language+":"+fields[j]);
 for(const s of result.states)inc(t.strongStates,s);
 if(result.incident){t.incidentMarkers++;incidents.push([item.marker,item.markerNode,item.language,item.cluster.rule,result.mask,state,result.states,item.cluster.reserved.length]);}
 if(cs.some(x=>controls.has(x)))controlHits.push({file:i,paragraph:p.ordinal,coordinates:cs,marker:item.marker,markerNode:item.markerNode,language:item.language,rule:item.cluster.rule,state,mask:result.mask,fields:item.fields.map(f=>({node:f.node,kind:f.kind,...(f.code?{code:f.code}:{})})),strongStates:result.states,reserved:item.cluster.reserved.map(n=>({node:n.ordinal,role:n.role,lang:n.lang,shape:/^\d+$/.test(n.text.trim())?"integer":/^\d+\.\d+$/.test(n.text.trim())?"decimal":/\p{Script=Hebrew}/u.test(n.text)?"hebrew":/\p{Script=Greek}/u.test(n.text)?"greek":/^[A-Z][A-Z0-9-]*$/.test(n.text.trim())?"uppercase":"other"}))});
 }
 if(incidents.length||v.reserves.length)locators.push({paragraph:p.ordinal,incidents:incidents.length,reserved:v.reserves.length});
 }
 if(hydrated!==qm.size||hydrated!==am.size||fileMarkers!==mf.counts.markers)throw Error("Conciliación de párrafos o marcadores fallida: "+i);
 t.files++;files.push({file:i,originalSha256:mf.originalSha256,candidateSha256:r.digest,cotejoSha256:a.digest,markers:fileMarkers,paragraphs:parsed.length,incidentMarkers:locators.reduce((n,x)=>n+x.incidents,0),reservedNodes:locators.reduce((n,x)=>n+x.reserved,0)});$("progress").value=i+1;$("summary").textContent="Archivos: "+t.files+"/188\nMarcadores: "+t.markers+"\nIncidencias candidatas: "+t.incidentMarkers+"\nPatrones: "+patternGroups.size+"\nPares relacionados: "+t.adjacentPairs;await new Promise(ok=>setTimeout(ok,0));
 }
 guard();const checks={files:t.files===188,paragraphs:t.paragraphs===119888,markers:t.markers===677840,classification:t.complete+t.partial+t.noFields===t.markers,baselineClassification:t.complete===c.manifest.counts.complete&&t.partial===c.manifest.counts.partial&&t.noFields===c.manifest.counts.noFields,gen24:controlHits.some(x=>x.coordinates.includes("GEN.2.4")&&x.marker===11)&&controlHits.some(x=>x.coordinates.includes("GEN.2.4")&&x.marker===12)};
 checks.incidentBaseline=t.incidentMarkers===303891&&t.patternIncidentMarkers===303891&&t.reservedNodes===1036083;checks.pairBaseline=t.adjacentPairs===37653;checks.patternReconciliation=[...patternGroups.values()].filter(x=>!["control-complete","adjacent-surface-compound"].includes(x.family)).reduce((n,x)=>n+x.count,0)===t.incidentMarkers;
 report={schema:"SN-BDA-09-COR-01.2-COTEJO-1",createdAt:new Date().toISOString(),collection:c.o.m.id,manifestSha256:c.manifestHash,auditSha256:c.auditHash,checks,counts:t,fieldMaskBits:fields,markerColumns:["marker","markerNode","language","rule","missingMask","state","strongStates","clusterReservedCount"],controls:controlHits,files,patterns:[...patternGroups.values()],patternEvidence:Object.fromEntries(examplesByFamily),limitations:["Campos ausentes y discrepancias son candidatos a revisión, no errores lingüísticos confirmados.","Louw-Nida se registra por idioma, pero su ausencia aislada no crea incidencia.","Evidencia lingüística limitada por familia e idioma, sin prosa bíblica española ni credenciales; conserva formas originales, transliteraciones y códigos solo en muestras privadas para cotejo. No publicar este informe.","Se autentican los originales y las asociaciones del lector; no se certifica semántica, morfología ni alineación individual."],noCorpusWrites:true};
 $("summary").textContent+="\nCompletos: "+t.complete+"\nParciales: "+t.partial+"\nSin campos: "+t.noFields+"\nControles: "+Object.values(checks).filter(Boolean).length+"/"+Object.keys(checks).length;
 $("download").disabled=false;status(Object.values(checks).every(Boolean)?"Cotejo documental estructural completo. Descarga el JSON privado.":"Cotejo finalizado con discrepancias. Descarga el JSON para revisión.");
 }catch(e){status("No completado: "+e.message)}finally{V.lock();$("pass").value="";busy=false;$("run").disabled=false;$("cancel").disabled=true}};
 $("download").onclick=()=>{if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="SN_BDA_09_COR_01_2_COTEJO_PATRONES.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
})();