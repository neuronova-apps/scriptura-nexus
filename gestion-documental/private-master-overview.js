"use strict";
(function(root){
// W3.3F.3.6 audit blob: f7ca4b14528c6440779ad94924c799836ad6aa68; only public integrity metadata, never source text.
const MAJOR_PINS=Object.freeze({"ISAIAS":{"kind":"book","sha":"3ff51c66a20835faed8b82e55bcb4be777e7e33363843b76b3709aace4ee10e7","bytes":422117,"sections":55,"topics":{"overview":15,"people":4,"chronology":7,"literature":5,"context":11,"languages":6,"sources":7,"coverage":5}},"JEREMIAS":{"kind":"book","sha":"f03dfce153a4834904f0591ed0bb7f86ba3fdc9ba1d5b8e57ae3855e73a59d75","bytes":218736,"sections":52,"topics":{"overview":13,"people":4,"chronology":6,"literature":8,"context":9,"languages":8,"sources":6,"coverage":2}},"LAMENTACIONES":{"kind":"book","sha":"8a0182e7f83e4443e1f4359de68c533c70e5f978d814efe7893e97c548aef15d","bytes":120753,"sections":30,"topics":{"overview":8,"people":2,"chronology":3,"literature":3,"context":6,"languages":6,"sources":3,"coverage":1}},"EZEQUIEL":{"kind":"book","sha":"4500a8782dc9a648be75606f555d8f9adda9d24ed3a88f80208756bfbf360d65","bytes":159420,"sections":54,"topics":{"overview":13,"people":4,"chronology":6,"literature":7,"context":12,"languages":8,"sources":6,"coverage":2}},"DANIEL":{"kind":"book","sha":"952019c856b4aa2392a50979cb016e35e9b6b6b9c460527639e084c4cdf20338","bytes":140445,"sections":56,"topics":{"overview":14,"people":4,"chronology":8,"literature":8,"context":10,"languages":9,"sources":6,"coverage":2}},"PROFETAS_MAYORES":{"kind":"block","sha":"9ded017ccf70748bff3ec7160a6dc757d472213cfe13bea0d30e9e0f7ecab138","bytes":99267,"sections":29,"topics":{"overview":7,"people":1,"chronology":2,"literature":5,"context":6,"languages":3,"sources":5,"coverage":5}}});
const IDS=new Set(["GENESIS","EXODO","LEVITICO","NUMEROS","DEUTERONOMIO","PENTATEUCO","JOSUE","JUECES","RUT","1_SAMUEL","2_SAMUEL","1_REYES","2_REYES","1_CRONICAS","2_CRONICAS","ESDRAS","NEHEMIAS","ESTER","HISTORICOS","JOB","SALMOS","PROVERBIOS","ECLESIASTES","CANTAR_DE_LOS_CANTARES","POETICOS_SAPIENCIALES","LUCAS",...Object.keys(MAJOR_PINS)]);
const categories={identificacion:"Identificación general y alcance",resena:"Presentación original",autoria_datacion:"Autoría, datación y periodo narrado",reservas:"Certeza y reservas documentales",metadatos:"Metadatos originales"};
const peopleCategories={personajes:"Personajes y entidades bíblicas",genealogias:"Genealogías y relaciones familiares",continuidad:"Continuidad de personajes, genealogías y colectivos"};
const chronologyCategories={periodo:"Periodo histórico narrado y cronología conjunta",cronologia:"Cronología interna, acontecimientos y datos cuantitativos",geografia:"Geografía bíblica, lugares y desplazamientos"};
const literatureCategories={capitulos:"Estructura literaria y acontecimientos por capítulos",funcion:"Función de cada libro",continuidad:"Continuidad literaria y puentes entre libros",motivos:"Temas transversales y motivos literarios"};
const contextCategories={historico:"Contexto histórico, social y cultural",arqueologia:"Evidencias arqueológicas y documentos extrabíblicos",entorno_evidencias:"Entorno histórico y evidencias comunes",teologia:"Propósito, mensaje y temas teológicos",pactos:"Pactos, promesas y mandatos",instituciones:"Comparación jurídica, institucional y sapiencial",culto:"Culto, santuario y prácticas religiosas"};
const languagesCategories={linguistica:"Información lingüística y códigos Strong",manuscritos:"Manuscritos y testimonios textuales",lengua_compartida:"Lengua y conceptos compartidos",tradiciones_textuales:"Tradiciones textuales y versificación"};
const sourcesCategories={certeza:"Grados de certeza, respaldo y discrepancias",fuentes:"Fuentes y bibliografía",pendientes:"Pendientes, limitaciones y control documental",procedencia:"Procedencia y alcance documental"};
const coverageCategories={relaciones:"Relaciones con otras Escrituras y referencias cruzadas",modelo:"Modelo reutilizable de la colección",otras:"Otras secciones originales"};
const topics={
 overview:{schema:"snp-w33f22-private-overview-v1",route:"master-overview-",categories,required:()=>["identificacion","autoria_datacion"],open:"identificacion",button:"Consultar reseña y datos del libro",hide:"Ocultar reseña y datos"},
 people:{schema:"snp-w33f23-private-people-v1",route:"master-people-",categories:peopleCategories,required:q=>q.kind==="block"?["continuidad"]:["personajes","genealogias"],open:"personajes",button:"Consultar personajes y genealogías",hide:"Ocultar personajes y genealogías"},
 chronology:{schema:"snp-w33f24-private-chronology-v1",route:"master-chronology-",categories:chronologyCategories,required:q=>q.kind==="block"?["periodo","geografia"]:["periodo","geografia","cronologia"],open:"periodo",button:"Consultar cronología y geografía",hide:"Ocultar cronología y geografía"},
 literature:{schema:"snp-w33f25-private-literature-v1",route:"master-literature-",categories:literatureCategories,required:q=>q.kind==="block"?["funcion","continuidad","motivos"]:["capitulos"],open:"capitulos",button:"Consultar estructura literaria y capítulos",hide:"Ocultar estructura literaria y capítulos"},
 context:{schema:"snp-w33f26-private-context-v1",route:"master-context-",categories:contextCategories,required:q=>q.kind==="block"?["pactos","instituciones","culto","teologia","entorno_evidencias"]:["historico","arqueologia","teologia","pactos"],open:"historico",button:"Consultar contexto histórico, arqueológico y teológico",hide:"Ocultar contexto histórico, arqueológico y teológico"},
 languages:{schema:"snp-w33f27-private-languages-v1",route:"master-languages-",categories:languagesCategories,required:q=>q.kind==="block"?["lengua_compartida","tradiciones_textuales"]:["linguistica","manuscritos"],open:"linguistica",button:"Consultar lenguas originales y manuscritos",hide:"Ocultar lenguas originales y manuscritos"},
 sources:{schema:"snp-w33f28-private-sources-v1",route:"master-sources-",categories:sourcesCategories,required:q=>q.kind==="block"?["certeza","fuentes","procedencia"]:["certeza","fuentes","pendientes"],open:"certeza",button:"Consultar fuentes, bibliografía y grados de certeza",hide:"Ocultar fuentes, bibliografía y grados de certeza"},
 coverage:{schema:"snp-w33f29-private-coverage-v1",route:"master-coverage-",categories:coverageCategories,required:()=>["relaciones"],open:"relaciones",button:"Consultar relaciones y cobertura documental",hide:"Ocultar relaciones y cobertura documental"}
};
const enc=new TextEncoder(),HEX=/^[a-f0-9]{64}$/;
async function digest(text,crypto=root.crypto){return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",enc.encode(text))),b=>b.toString(16).padStart(2,"0")).join("")}
async function validate(q,id,crypto=root.crypto,topic="overview"){
 const config=topics[topic];if(!config)throw Error("unknown_topic");
 if(!IDS.has(id)||q?.schema!==config.schema||q.identity!==id||q.semantic_approval!==false||q.active!==false||q.production_authorized!==false||q.production_writes!==0||q.scope!=="private_documentary_read_only"||!HEX.test(q.source_sha256)||!Number.isSafeInteger(q.source_bytes)||q.source_bytes<1||q.source_bytes>2097152||!Array.isArray(q.sections)||q.sections.length!==q.sections_returned||q.sections.length>q.sections_total||q.sections.length>1000||!Array.isArray(q.observed_version)||typeof q.source_version!=="string")throw Error("invalid_overview");
 const pin=MAJOR_PINS[id];
 if(pin&&(q.kind!==pin.kind||q.source_sha256!==pin.sha||q.source_bytes!==pin.bytes||q.sections_total!==pin.sections||q.sections_returned!==pin.topics[topic]||q.source_version!=="1.2.0"||q.conservation_evidence!=="W3.3F.3.5"||q.documentary_overlay?.original_metadata_preserved!==true||q.documentary_overlay?.source_sha256!==pin.sha||q.documentary_overlay?.identity!==id||q.documentary_overlay?.catalog_hold_preserved!==!["ISAIAS","PROFETAS_MAYORES"].includes(id)||q.observed_version.length!==1||q.observed_version[0]!==(["ISAIAS","PROFETAS_MAYORES"].includes(id)?"1.2.0":"1.0")))throw Error("major_provenance_pin");
 let end=0,last=0,lastLine=0;
 for(const x of q.sections){
  if(!Object.hasOwn(config.categories,x.category)||typeof x.markdown!=="string"||typeof x.title_raw!=="string"||!Number.isSafeInteger(x.id)||x.id<=last||x.id>q.sections_total||!Number.isSafeInteger(x.byte_start)||!Number.isSafeInteger(x.byte_end)||x.byte_start<end||x.byte_end<=x.byte_start||x.byte_end>q.source_bytes||!Number.isSafeInteger(x.line_start)||!Number.isSafeInteger(x.line_end)||x.line_start<=lastLine||x.line_end<x.line_start||enc.encode(x.markdown).length!==x.byte_end-x.byte_start||!HEX.test(x.sha256)||await digest(x.markdown,crypto)!==x.sha256)throw Error("invalid_source_slice");
  end=x.byte_end;last=x.id;lastLine=x.line_end;
 }
 if(topic!=="overview"&&!["book","block"].includes(q.kind))throw Error("invalid_kind");
 const required=config.required(q);for(const tag of required)if(!q.sections.some(x=>x.category===tag))throw Error("missing_category");
 if(topic!=="overview"&&topic!=="coverage"&&q.sections.some(x=>!required.includes(x.category)))throw Error("wrong_category");
 if(topic==="coverage")validateCoverage(q);
 return q;
}
function validateCoverage(q){
 const c=q.coverage, keys=["sections_total","sections_before","sections_added","sections_covered","bytes_total","bytes_before","bytes_added","bytes_covered","uncovered_sections","overlap_sections","duplicate_memberships"];
 const names=Object.keys(topics).filter(k=>k!=="coverage");
 if(!c||keys.some(k=>!Number.isSafeInteger(c[k])||c[k]<0)||c.sections_total!==q.sections_total||c.sections_covered!==c.sections_total||c.sections_added!==q.sections_returned||c.sections_before+c.sections_added!==c.sections_total||c.bytes_total!==q.source_bytes||c.bytes_covered!==c.bytes_total||c.bytes_before+c.bytes_added!==c.bytes_total||c.bytes_added!==q.sections.reduce((n,s)=>n+s.byte_end-s.byte_start,0)||c.uncovered_sections!==0||c.overlap_sections>c.sections_before||!Array.isArray(c.overlaps)||c.overlaps.length!==c.overlap_sections||!c.topics||Object.keys(c.topics).length!==names.length||names.some(k=>!Number.isSafeInteger(c.topics[k])||c.topics[k]<0||c.topics[k]>c.sections_before))throw Error("invalid_coverage");
 const ids=new Set(q.sections.map(s=>s.id)),seen=new Set();let duplicates=0;
 if(q.sections.some(s=>s.id>c.sections_total))throw Error("invalid_coverage_ids");
 for(const x of c.overlaps){
  if(!Number.isSafeInteger(x.id)||x.id<1||x.id>c.sections_total||ids.has(x.id)||seen.has(x.id)||typeof x.title_raw!=="string"||!Array.isArray(x.topics)||x.topics.length<2||new Set(x.topics).size!==x.topics.length||x.topics.some(k=>!names.includes(k)))throw Error("invalid_coverage_overlap");
  seen.add(x.id);duplicates+=x.topics.length-1;
 }
 if(duplicates!==c.duplicate_memberships||names.reduce((n,k)=>n+c.topics[k],0)!==c.sections_before+duplicates)throw Error("invalid_coverage_sum");
}
async function request(client,id,owner,current,fetcher=root.fetch,crypto=root.crypto,topic="overview"){
 const config=topics[topic];if(!config)throw Error("unknown_topic");
 if(!IDS.has(id)||!current())throw Error("not_available");
 const {data,error}=await client.auth.getSession();if(error||data?.session?.user?.id!==owner||!data.session.access_token||!current())throw Error("session_changed");
 const response=await fetcher("https://scriptura-nexus-worker.onrender.com/"+config.route+id.toLowerCase(),{method:"POST",headers:{Authorization:"Bearer "+data.session.access_token},credentials:"omit",cache:"no-store",redirect:"error"});
 if(!current())throw Error("session_changed");
 if(!response.ok)throw Error("http_"+response.status);
 const length=Number(response.headers?.get("content-length")||0);if(length>2097152)throw Error("response_limit");
 const text=await response.text();if(enc.encode(text).length>2097152||!current())throw Error("response_limit_or_session");
 const q=await validate(JSON.parse(text),id,crypto,topic);
 if(!current())throw Error("session_changed");return q;
}
// A deliberately limited renderer: all source strings are text nodes.
// No HTML, remote images, executable links or Markdown plugins.
function cells(line){
 const t=line.trim();if(!t.startsWith("|")||!t.endsWith("|"))return null;
 let result=[],part="",escaped=false,ticks=0;
 for(let i=1;i<t.length-1;i++){
  const c=t[i];if(escaped){part+=c;escaped=false;continue}
  if(c==="\\"){part+=c;escaped=true;continue}
  if(c==="`"){let n=1;while(t[i+n]==="`")n++;part+=c.repeat(n);i+=n-1;if(ticks===0)ticks=n;else if(ticks===n)ticks=0;continue}
  if(c==="|"&&!ticks){result.push(part.trim());part=""}else part+=c;
 }
 result.push(part.trim());return result;
}
function make(doc,tag,text,cls){const n=doc.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n}
function inline(doc,node,text){
 // Only recognize paired emphasis and inline code; all unmatched source is literal.
 const re=/(`[^`\n]+`|\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g;let start=0;
 for(const m of text.matchAll(re)){node.append(doc.createTextNode(text.slice(start,m.index)));const s=m[0],n=s.startsWith("`")?make(doc,"code",s.slice(1,-1)):s.startsWith("**")?make(doc,"strong",s.slice(2,-2)):make(doc,"em",s.slice(1,-1));node.append(n);start=m.index+s.length}
 node.append(doc.createTextNode(text.slice(start)));
}
function renderMarkdown(doc,raw){
 const parent=make(doc,"div",undefined,"master-markdown"),lines=raw.split(/\r\n|\n|\r/);
 for(let i=0;i<lines.length;){
  const line=lines[i];if(!line.trim()){i++;continue}
  const fence=line.match(/^ {0,3}(`{3,}|~{3,})/);
  if(fence){let end=i+1;while(end<lines.length&&!new RegExp("^ {0,3}"+fence[1][0]+"{"+fence[1].length+",}\\s*$").test(lines[end]))end++;parent.append(make(doc,"pre",lines.slice(i,Math.min(end+1,lines.length)).join("\n")));i=end+1;continue}
  const head=cells(line),sep=cells(lines[i+1]||"");
  if(head&&sep&&head.length===sep.length&&sep.every(x=>/^:?-{3,}:?$/.test(x))){
   let end=i+2,rows=[];while(end<lines.length){const row=cells(lines[end]);if(!row||row.length!==head.length)break;rows.push(row);end++}
   const wrap=make(doc,"div",undefined,"master-table-wrap"),table=make(doc,"table"),thead=make(doc,"thead"),tr=make(doc,"tr"),tbody=make(doc,"tbody");
   for(const cell of head){const th=make(doc,"th");inline(doc,th,cell);tr.append(th)}thead.append(tr);table.append(thead);
   for(const row of rows){const tr=make(doc,"tr");for(const cell of row){const td=make(doc,"td");inline(doc,td,cell);tr.append(td)}tbody.append(tr)}
   table.append(tbody);wrap.append(table);parent.append(wrap);i=end;continue;
  }
  const h=line.match(/^ {0,3}#{1,6}\s+(.+)$/);
  const list=line.match(/^\s*([-+*]|\d+[.)])\s+(.+)$/);
  if(list){const ordered=/^\d/.test(list[1]),box=make(doc,ordered?"ol":"ul");while(i<lines.length){const m=lines[i].match(/^\s*([-+*]|\d+[.)])\s+(.+)$/);if(!m||/^\d/.test(m[1])!==ordered)break;const li=make(doc,"li");inline(doc,li,m[2]);box.append(li);i++}parent.append(box);continue}
  const block=make(doc,h?"h4":line.startsWith(">")?"blockquote":"p");inline(doc,block,h?h[1]:line.startsWith(">")?line.replace(/^>\s?/,""):line);parent.append(block);i++;
 }
 return parent;
}
function display(doc,target,q,topic="overview"){
 const config=topics[topic];if(!config)throw Error("unknown_topic");
 target.replaceChildren();
 const info=make(doc,"div",undefined,"master-provenance");
 info.append(make(doc,"p","Documento: "+q.source_name+" · Versión documental "+q.source_version),make(doc,"p","Encabezado original: "+(q.observed_version.join(", ")||"No consta")+" · "+q.sections_returned+" secciones consultadas de "+q.sections_total),make(doc,"p","Lectura documental privada. Se mantienen las atribuciones tradicionales, hipótesis, incertidumbres y reservas del original; no se valida la exactitud histórica ni las referencias."));
 if(q.documentary_overlay?.catalog_hold_preserved)info.append(make(doc,"p","Reserva de metadatos vigente: la versión documental aceptada y el encabezado original se conservan por separado.","master-warning"));
 if(q.prior_issues?.length)info.append(make(doc,"p","Observaciones documentales: "+q.prior_issues.map(x=>typeof x==="string"?x:JSON.stringify(x)).join("; "),"master-warning"));
 if(q.structural_warnings?.length)info.append(make(doc,"p","Advertencias estructurales: "+q.structural_warnings.join("; "),"master-warning"));
 target.append(info);
 if(topic==="coverage"){
  const c=q.coverage,fmt=n=>n.toLocaleString("es-PE");
  const box=make(doc,"div",undefined,"master-coverage");
  box.append(make(doc,"h4","Cobertura de este maestro"),make(doc,"p",fmt(c.sections_covered)+" de "+fmt(c.sections_total)+" secciones disponibles · "+fmt(c.bytes_covered)+" de "+fmt(c.bytes_total)+" bytes · "+c.uncovered_sections+" secciones sin consulta."));
  box.append(make(doc,"p","Cobertura estructural del original: no implica aprobación semántica ni que todas las referencias hayan sido validadas."));
  const details=make(doc,"details",undefined,"master-original");
  details.append(make(doc,"summary","Ver conciliación técnica"),make(doc,"p",fmt(c.sections_before)+" secciones recuperadas previamente; "+fmt(c.sections_added)+" adicionales; "+fmt(c.overlap_sections)+" con presencia en más de un tema; "+fmt(c.duplicate_memberships)+" pertenencias repetidas."));
  for(const x of c.overlaps)details.append(make(doc,"p",x.title_raw+" · "+x.topics.map(k=>topics[k].button).join(" / ")));
  box.append(details);target.append(box);
 }
 for(const key of Object.keys(config.categories)){
  const rows=q.sections.filter(x=>x.category===key);if(!rows.length)continue;
  const fold=make(doc,"details",undefined,"master-topic"),summary=make(doc,"summary",config.categories[key]+" ("+rows.length+")");
  if(key===config.open||(topic==="people"&&key==="continuidad")||(topic==="context"&&key==="entorno_evidencias")||(topic==="languages"&&key==="lengua_compartida"))fold.open=true;
  fold.append(summary);
  for(const s of rows){
   const block=make(doc,"article",undefined,"master-section");
   block.append(make(doc,"h4",s.title_raw),make(doc,"p","Documento original · líneas "+s.line_start+"–"+s.line_end,"master-anchor"));
   if(key==="metadatos")block.append(make(doc,"pre",s.markdown));
   else{
    block.append(renderMarkdown(doc,s.markdown));
    const original=make(doc,"details",undefined,"master-original");original.append(make(doc,"summary","Ver fragmento Markdown exacto"),make(doc,"pre",s.markdown));block.append(original);
   }
   fold.append(block);
  }
  target.append(fold);
 }
}
function attach(doc,container,client,id,owner,current,topic="overview"){
 const config=topics[topic];if(!config)throw Error("unknown_topic");
 const button=make(doc,"button",config.button,"upload-submit");button.type="button";
 const area=make(doc,"div",undefined,"master-overview");const status=make(doc,"p","","master-status");status.setAttribute("role","status");
 container.append(button,status,area);
 let running=false,loaded=false;
 const valid=()=>current()&&container.isConnected;
 button.addEventListener("click",async()=>{
  if(!valid()||running)return;
  if(loaded){area.replaceChildren();loaded=false;button.textContent=config.button;status.textContent="";return}
  running=true;button.disabled=true;status.textContent="Consultando el maestro privado…";
  try{const q=await request(client,id,owner,valid,root.fetch,root.crypto,topic);if(!valid())return;display(doc,area,q,topic);loaded=true;button.textContent=config.hide;status.textContent="Secciones originales verificadas. No se descargó el documento completo."}
  catch(e){if(valid())status.textContent=e.message==="http_401"?"Acceso no autorizado. Inicia sesión como propietario.":e.message==="http_409"?"El servicio está ocupado; vuelve a consultar.":"No fue posible recuperar y verificar el maestro. Vuelve a consultar."}
  finally{running=false;if(valid())button.disabled=false}
 });
}
function attachIntegrated(doc,container,mountTopic,current){
 const label=make(doc,"label","Tema de consulta","master-select-label"),select=make(doc,"select",undefined,"master-select"),slot=make(doc,"div");
 const placeholder=make(doc,"option","Seleccionar un tema");placeholder.value="";select.append(placeholder);
 for(const [key,config] of Object.entries(topics)){const option=make(doc,"option",config.button.replace(/^Consultar /,""));option.value=key;select.append(option)}
 select.value="";label.append(select);container.append(label,slot);
 let revision=0;
 select.addEventListener("change",()=>{
  const r=++revision,topic=select.value;slot.replaceChildren();
  if(!current()||!Object.hasOwn(topics,topic))return;
  const area=make(doc,"div");slot.append(area);
  mountTopic(area,()=>current()&&revision===r&&select.value===topic,topic);
 });
}
const api={IDS,MAJOR_PINS,categories,peopleCategories,chronologyCategories,literatureCategories,contextCategories,languagesCategories,sourcesCategories,coverageCategories,topics,digest,validate,request,cells,renderMarkdown,display,attach,attachIntegrated};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.SNPPrivateOverview=api;
})(typeof window!=="undefined"?window:globalThis);
