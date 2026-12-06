"use strict";
(function(){
const EDITIONS=["LBLA","NBLA","RVR1960","RVC","RVA2015","NVI","NTV","TLA","DHH94I","DHHS94"],STATES=["exists","absent","partial","ambiguous","pending"],LABELS={exists:"Existente",absent:"Ausente",partial:"Parcial",ambiguous:"Ambigua",pending:"Pendiente"};
const EX={
sin_libro_explicito:["Libro no indicado","Identifica el libro en la cita completa antes de añadirlo."],
libro_no_determinado:["Libro indeterminado","Comprueba el libro mediante el contexto original."],
alias_ambiguo:["Abreviatura ambigua","Escribe el nombre completo del libro una vez identificado."],
coma_capitular_ambigua:["Coma ambigua","Aclara si separa capítulos o introduce versículos; escribe las coordenadas completas."],
continuacion_numerica_ambigua:["Continuación ambigua","Revisa la cita anterior y explicita libro, capítulo y versículo."],
sufijo_en_capitulo:["Sufijo en capítulo","Comprueba si el sufijo pertenece a una etiqueta de versículo."],
rango_mixto_capitulo_versiculo:["Rango mixto","Aclara ambos extremos con notación uniforme tras verificar la fuente."],
coordenada_fuera_de_formato:["Coordenada anómala","Comprueba los números de la cita."],
rango_invertido:["Rango invertido","Confirma el orden de los extremos antes de corregir."]};
const NA={
repeated_chapter:["Capítulo repetido","Consulta todas las apariciones nativas."],
chapter_without_labels:["Capítulo sin etiquetas","El capítulo está presente, aunque el índice no registra etiquetas de versículo; esto no invalida por sí mismo una referencia al capítulo."],
nondecimal_labels_in_open_range:["Etiquetas no decimales","Examina la numeración nativa del rango."],
possible_composite_or_partial_label:["Posible etiqueta compuesta o parcial","Comprueba la cobertura nativa; no presupongas equivalencia."],
repeated_label:["Etiqueta repetida","La etiqueta aparece en más de un segmento nativo; conserva la observación y no deduzcas una equivalencia textual."],
numbered_nonverse_segment:["Segmento numerado no versicular","Distingue la marca editorial del versículo."],
shared_segment:["Segmento compartido","La edición agrupa varias etiquetas en un mismo segmento; con cobertura completa es una particularidad estructural, no un error del Markdown."],
extraction_review:["Extracción pendiente","Resuelve la advertencia de extracción."],
chapter_range_limit:["Límite de capítulos","Revisa el rango por tramos."],
unsupported_endpoint:["Extremo no admitido","Comprueba la notación exacta."],
partial_label_range:["Rango de etiquetas parciales","Revisa las etiquetas nativas."],
reversed_range:["Rango invertido","Comprueba los extremos."],
book_not_in_index:["Libro no registrado","Comprueba canon y código de libro."],
verse_range_limit:["Límite de versículos","Revisa el rango por tramos."],
different_status:["Diferencia entre ediciones","Es un dato comparativo. No constituye por sí mismo un error ni demuestra un cambio de versificación."],
absent:["Coordenada ausente","Comprueba el libro y la numeración en esta edición."],
partial:["Cobertura parcial","Revisa las coordenadas faltantes en esta edición."],
ambiguous:["Resultado ambiguo","Examina las particularidades nativas."],
pending:["Cotejo pendiente","Revisa la causa antes de aprobar."]};
const SAFE_STRUCTURAL_FLAGS=new Set(["shared_segment","repeated_label","chapter_without_labels"]);
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
function canonical(v){if(Array.isArray(v))return "["+v.map(canonical).join(",")+"]";if(v&&typeof v==="object")return "{"+Object.keys(v).sort().map(k=>JSON.stringify(k)+":"+canonical(v[k])).join(",")+"}";return JSON.stringify(v)}
const same=(a,b)=>canonical(a)===canonical(b);
function linesOf(raw){let start=0;const lines=[];for(let i=0;i<raw.length;i++){if(raw[i]===10||raw[i]===13){const end=i;if(raw[i]===13&&raw[i+1]===10)i++;lines.push({start,end});start=i+1}}if(start<raw.length)lines.push({start,end:raw.length});return lines}
function classifyReference(reference,editions){
 const extractionFlags=Array.isArray(reference.review_flags)?reference.review_flags:[];
 const causes=new Map(),observations=new Map();let extraction=extractionFlags.length>0,coordinateIssue=false;
 const add=(target,type,code,edition)=>{const source=type==="extraction"?EX:NA,definition=source[code]||[code,"Revisa la causa registrada sin modificar automáticamente la referencia."];const key=type+"|"+code;if(!target.has(key))target.set(key,{type,code,label:definition[0],action:definition[1],editions:[]});if(edition&&!target.get(key).editions.includes(edition))target.get(key).editions.push(edition)};
 for(const code of new Set(extractionFlags))add(causes,"extraction",code,null);
 const structuralByEdition=[];
 for(const edition of EDITIONS){
  const value=editions[edition],flags=Array.isArray(value.flags)?[...new Set(value.flags)]:[];
  const found=Number.isSafeInteger(value.found_units)?value.found_units:null,missing=Number.isSafeInteger(value.missing_units)?value.missing_units:null;
  const complete=found!==null&&found>0&&missing===0;
  if(value.status==="pending"&&value.reason==="extraction_review"){
   extraction=true;if(!extractionFlags.length)add(causes,"extraction","extraction_review",edition);continue;
  }
  let editionNeedsReview=value.status==="absent"||value.status==="partial"||value.status==="pending";
  if(value.status==="ambiguous"){
   const safeFlags=complete&&flags.length>0&&flags.every(code=>SAFE_STRUCTURAL_FLAGS.has(code))&&(!flags.includes("repeated_label")||flags.includes("shared_segment"));
   if(safeFlags){
    structuralByEdition.push({edition,flags,found_units:found,missing_units:missing});
    for(const code of flags)add(observations,"editorial",code,edition);
   }else editionNeedsReview=true;
  }
  if(editionNeedsReview){
   coordinateIssue=true;
   if(flags.length){for(const code of flags)add(causes,"native",code,edition)}
   if(value.reason&&!(value.reason==="extraction_review"&&extraction))add(causes,"native",value.reason,edition);
   if(!flags.length&&!value.reason)add(causes,"native",value.status,edition);
  }
 }
 const statuses=new Set(EDITIONS.map(e=>editions[e].status)),different=statuses.size>1;
 const differentEditions=EDITIONS.filter(e=>editions[e].status!==editions.LBLA.status);
 const observationList=[...observations.values()];
 const requiresReview=extraction||coordinateIssue;
 const classification=requiresReview?(extraction&&coordinateIssue?"mixed":extraction?"extraction":"coordinates"):(observationList.length?"observation":"clean");
 if(coordinateIssue&&!causes.size)add(causes,"native","pending",null);
 return {
  extraction,coordinate_issue:coordinateIssue,requires_review:requiresReview,classification,
  different,different_editions:differentEditions,
  comparison:{baseline:"LBLA",baseline_status:editions.LBLA.status,different_status:different,affected_editions:differentEditions},
  causes:[...causes.values()],observations:observationList,structural_editions:structuralByEdition,
  decision:requiresReview?"pending_manual_review":"informational_editorial_observation"
 };
}
function derive(doc,raw,a,c,d,rows){
 const sa=rows.structure,ca=rows.reference,da=rows.coordinate,m=doc.metadata;
 check(a.schema==="snp-markdown-index-v1"&&a.adapter_version==="w3.3a.1"&&a.source?.sha256===doc.sha256&&a.source?.size_bytes===raw.length&&a.source?.original_name===doc.original_name&&a.source?.category===doc.document_category,"Índice estructural incompatible.");
 check(c.schema==="snp-markdown-reference-candidates-v1"&&c.adapter_version==="w3.3c.1"&&c.scope==="reference_candidates_unverified"&&same(c.source,a.source)&&c.structure_id===sa.id&&c.structure_sha256===sa.sha256,"Extracción incompatible.");
 check(d.schema==="snp-markdown-coordinate-check-v1"&&d.adapter_version==="w3.3d.1"&&d.scope==="native_coordinate_check_not_textual_validation"&&d.source_sha256===doc.sha256&&d.structure_sha256===sa.sha256&&d.reference_sha256===ca.sha256&&d.reference_id===ca.id,"Cotejo incompatible.");
 check(same(m.w33_markdown,sa.metadata)&&same(m.w33c_references,ca.metadata)&&same(m.w33d_coordinates,da.metadata)&&same(d.editions,da.metadata.editions)&&same(d.counts,da.metadata.counts)&&same(c.counts,ca.metadata.counts),"Metadatos inconsistentes.");
 check(Array.isArray(d.editions)&&d.editions.length===10&&EDITIONS.every(e=>d.editions.filter(x=>x.edition===e).length===1)&&d.editions.find(x=>x.edition==="LBLA").version_id==="89","Instantánea bíblica incompleta.");
 const lines=linesOf(raw),decoder=new TextDecoder("utf-8",{fatal:true,ignoreBOM:true});
 check(a.counts.lines===lines.length&&Array.isArray(c.references)&&Array.isArray(d.references)&&c.references.length===d.references.length&&d.references.length<=20000&&c.counts.candidate_count===c.references.length&&d.counts.candidate_count===d.references.length,"Recuento incompatible.");
 const heads=new Map(a.headings.map(h=>[h.line,h.title_raw])),chunks=new Map(a.chunks.map(x=>[x.id,x]));
 const entries=[],per=Object.fromEntries(EDITIONS.map(e=>[e,Object.fromEntries(STATES.map(s=>[s,0]))]));let warnings=0,differentCount=0;
 for(let i=0;i<d.references.length;i++){
  const r=d.references[i],{editions,...base}=r;
  check(r.id===i+1&&same(base,c.references[i])&&Array.isArray(r.review_flags)&&Array.isArray(r.section_lines)&&Array.isArray(r.books)&&r.coordinate&&editions&&Object.keys(editions).length===10,"Mención no coincide con extracción.");
  const line=lines[r.line-1],chunk=chunks.get(r.chunk_id),bom=r.line===1&&raw[0]===239&&raw[1]===187&&raw[2]===191?3:0;
  check(Number.isSafeInteger(r.line)&&line&&chunk&&r.line>=chunk.line_start&&r.line<=chunk.line_end&&Number.isSafeInteger(r.byte_start)&&Number.isSafeInteger(r.byte_end)&&r.byte_start>=line.start+bom&&r.byte_end<=line.end&&r.byte_start>=chunk.byte_start&&r.byte_end<=chunk.byte_end&&r.byte_end>r.byte_start,"Localizador inválido.");
  const lit=decoder.decode(raw.subarray(r.byte_start,r.byte_end)),chars=Array.from(decoder.decode(raw.subarray(line.start+bom,line.end))),col=Array.from(decoder.decode(raw.subarray(line.start+bom,r.byte_start))).length+1;
  check(lit===r.literal&&col===r.column_start&&r.column_end_exclusive===col+Array.from(lit).length&&r.section_lines.every(x=>heads.has(x)&&x<=r.line),"Literal, columna o sección no coincidente.");
  for(const e of EDITIONS){check(editions[e]&&STATES.includes(editions[e].status),"Estado nativo desconocido.");per[e][editions[e].status]++}
  const classified=classifyReference(r,editions),different=classified.different;
  warnings+=Number(r.review_flags.length>0);differentCount+=Number(different);
  if(classified.classification==="clean")continue;
  const lo=Math.max(0,col-181),hi=Math.min(chars.length,r.column_end_exclusive-1+180);
  entries.push({...base,sections:r.section_lines.map(line=>({line,title:heads.get(line)})),context:{text:(lo?"…":"")+chars.slice(lo,hi).join("")+(hi<chars.length?"…":""),truncated:lo>0||hi<chars.length},anchor:r.anchor_reference_id==null?null:{id:r.anchor_reference_id,literal:c.references[r.anchor_reference_id-1]?.literal||null},editions,...classified});
 }
 check(warnings===c.counts.needs_review&&warnings===d.counts.extraction_review_count&&differentCount===d.counts.different_status_count&&same(per,d.counts.per_edition)&&same(per.LBLA,d.counts.primary_counts),"Totales de detalle no coincidentes.");
 const findings=entries.filter(x=>x.requires_review),observations=entries.filter(x=>x.observations.length>0);
 const counts={mentions:d.references.length,entries:entries.length,findings:findings.length,review_items:findings.length,extraction:findings.filter(x=>x.extraction).length,coordinate:findings.filter(x=>x.coordinate_issue).length,mixed:findings.filter(x=>x.extraction&&x.coordinate_issue).length,observations:observations.length,informational_only:entries.filter(x=>!x.requires_review&&x.observations.length>0).length,different_status:differentCount,different_review:entries.filter(x=>x.different&&x.requires_review).length,different_observations:entries.filter(x=>x.different&&!x.requires_review).length,clean:d.references.length-entries.length,per_edition:per};
 return {schema:"snp-markdown-incident-review-v1",version:"w3.3e.1.1",scope:"classification_of_review_findings_and_editorial_observations_not_textual_validation",document:{id:doc.id,original_name:doc.original_name,sha256:doc.sha256,size_bytes:doc.size_bytes},inputs:{structure:{id:sa.id,sha256:sa.sha256},reference:{id:ca.id,sha256:ca.sha256},coordinate:{id:da.id,sha256:da.sha256},editions:d.editions},counts,entries,findings,observations};
}
function filter(report,mode,query){
 const q=query.trim().toLocaleLowerCase("es");let rows;
 if(mode==="review")rows=report.findings;
 else if(mode==="extraction")rows=report.findings.filter(r=>r.extraction);
 else if(mode==="coordinates")rows=report.findings.filter(r=>r.coordinate_issue);
 else if(mode==="observations")rows=report.observations;
 else if(mode==="different")rows=report.entries.filter(r=>r.different);
 else rows=report.entries;
 return rows.filter(r=>(!q||[r.literal,String(r.line),r.books.join(" "),r.sections.map(s=>s.title).join(" "),r.causes.map(c=>c.label+" "+c.code+" "+c.editions.join(" ")).join(" "),r.observations.map(c=>c.label+" "+c.code+" "+c.editions.join(" ")).join(" ")].some(t=>t.toLocaleLowerCase("es").includes(q))));
}
window.SNPReviewCore={EDITIONS,STATES,LABELS,derive,classifyReference,filter,same};
})();