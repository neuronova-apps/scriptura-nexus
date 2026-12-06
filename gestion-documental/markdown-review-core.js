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
chapter_without_labels:["Capítulo sin etiquetas","Revisa los segmentos de esa edición."],
nondecimal_labels_in_open_range:["Etiquetas no decimales","Examina la numeración nativa del rango."],
possible_composite_or_partial_label:["Posible etiqueta compuesta o parcial","Comprueba la cobertura nativa; no presupongas equivalencia."],
repeated_label:["Etiqueta repetida","Compara los segmentos que comparten etiqueta."],
numbered_nonverse_segment:["Segmento numerado no versicular","Distingue la marca editorial del versículo."],
shared_segment:["Segmento compartido","Comprueba las etiquetas del segmento; no es por sí mismo un error del Markdown."],
extraction_review:["Extracción pendiente","Resuelve la advertencia de extracción."],
chapter_range_limit:["Límite de capítulos","Revisa el rango por tramos."],
unsupported_endpoint:["Extremo no admitido","Comprueba la notación exacta."],
partial_label_range:["Rango de etiquetas parciales","Revisa las etiquetas nativas."],
reversed_range:["Rango invertido","Comprueba los extremos."],
book_not_in_index:["Libro no registrado","Comprueba canon y código de libro."],
verse_range_limit:["Límite de versículos","Revisa el rango por tramos."],
different_status:["Diferencia entre ediciones","Examina las causas nativas; no declares una equivalencia textual ni un cambio de versificación sin evidencia."],
absent:["Coordenada ausente","Comprueba el libro y numeración."],
partial:["Rango parcial","Revisa las coordenadas faltantes."],
ambiguous:["Resultado ambiguo","Examina las particularidades nativas."],
pending:["Cotejo pendiente","Revisa la causa antes de aprobar."]};
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
function canonical(v){if(Array.isArray(v))return "["+v.map(canonical).join(",")+"]";if(v&&typeof v==="object")return "{"+Object.keys(v).sort().map(k=>JSON.stringify(k)+":"+canonical(v[k])).join(",")+"}";return JSON.stringify(v)}
const same=(a,b)=>canonical(a)===canonical(b);
function linesOf(raw){let start=0;const lines=[];for(let i=0;i<raw.length;i++){if(raw[i]===10||raw[i]===13){const end=i;if(raw[i]===13&&raw[i+1]===10)i++;lines.push({start,end});start=i+1}}if(start<raw.length)lines.push({start,end:raw.length});return lines}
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
 const findings=[],per=Object.fromEntries(EDITIONS.map(e=>[e,Object.fromEntries(STATES.map(s=>[s,0]))]));let warnings=0,differentCount=0;
 for(let i=0;i<d.references.length;i++){
   const r=d.references[i],{editions,...base}=r;
   check(r.id===i+1&&same(base,c.references[i])&&Array.isArray(r.review_flags)&&Array.isArray(r.section_lines)&&Array.isArray(r.books)&&r.coordinate&&editions&&Object.keys(editions).length===10,"Mención no coincide con extracción.");
   const line=lines[r.line-1],chunk=chunks.get(r.chunk_id),bom=r.line===1&&raw[0]===239&&raw[1]===187&&raw[2]===191?3:0;
   check(Number.isSafeInteger(r.line)&&line&&chunk&&r.line>=chunk.line_start&&r.line<=chunk.line_end&&Number.isSafeInteger(r.byte_start)&&Number.isSafeInteger(r.byte_end)&&r.byte_start>=line.start+bom&&r.byte_end<=line.end&&r.byte_start>=chunk.byte_start&&r.byte_end<=chunk.byte_end&&r.byte_end>r.byte_start,"Localizador inválido.");
   const lit=decoder.decode(raw.subarray(r.byte_start,r.byte_end)),chars=Array.from(decoder.decode(raw.subarray(line.start+bom,line.end))),col=Array.from(decoder.decode(raw.subarray(line.start+bom,r.byte_start))).length+1;
   check(lit===r.literal&&col===r.column_start&&r.column_end_exclusive===col+Array.from(lit).length&&r.section_lines.every(x=>heads.has(x)&&x<=r.line),"Literal, columna o sección no coincidente.");
   for(const e of EDITIONS){check(editions[e]&&STATES.includes(editions[e].status),"Estado nativo desconocido.");per[e][editions[e].status]++}
   const different=new Set(EDITIONS.map(e=>editions[e].status)).size>1,extraction=r.review_flags.length>0;
   warnings+=Number(extraction);differentCount+=Number(different);
   if(!extraction&&!different&&EDITIONS.every(e=>editions[e].status==="exists"))continue;
   const causes=[];
   function add(type,code,es){const p=(type==="extraction"?EX:NA)[code]||[code,"Revisa la causa registrada."];causes.push({type,code,label:p[0],action:p[1],editions:es})}
   for(const code of r.review_flags)add("extraction",code,[]);
   const native=new Map();
   for(const e of EDITIONS){const v=editions[e];if(v.status==="exists")continue;const flags=Array.isArray(v.flags)?v.flags:[];for(const code of new Set([...flags,...(v.reason?[v.reason]:[]),...(!flags.length&&!v.reason?[v.status]:[])])){if(code==="extraction_review"&&extraction)continue;if(!native.has(code))native.set(code,[]);native.get(code).push(e)}}
   for(const [code,es] of native)add("native",code,es);
   if(different)add("comparison","different_status",EDITIONS.filter(e=>editions[e].status!==editions.LBLA.status));
   const lo=Math.max(0,col-181),hi=Math.min(chars.length,r.column_end_exclusive-1+180);
   findings.push({...base,sections:r.section_lines.map(line=>({line,title:heads.get(line)})),context:{text:(lo?"…":"")+chars.slice(lo,hi).join("")+(hi<chars.length?"…":""),truncated:lo>0||hi<chars.length},anchor:r.anchor_reference_id==null?null:{id:r.anchor_reference_id,literal:c.references[r.anchor_reference_id-1]?.literal||null},editions,different,extraction,causes,decision:"pending_manual_review"});
 }
 check(warnings===c.counts.needs_review&&warnings===d.counts.extraction_review_count&&differentCount===d.counts.different_status_count&&same(per,d.counts.per_edition)&&same(per.LBLA,d.counts.primary_counts),"Totales de detalle no coincidentes.");
 return {schema:"snp-markdown-incident-review-v1",version:"w3.3e.1",scope:"manual_review_proposals_not_textual_validation",document:{id:doc.id,original_name:doc.original_name,sha256:doc.sha256,size_bytes:doc.size_bytes},inputs:{structure:{id:sa.id,sha256:sa.sha256},reference:{id:ca.id,sha256:ca.sha256},coordinate:{id:da.id,sha256:da.sha256},editions:d.editions},counts:{mentions:d.references.length,findings:findings.length,extraction:warnings,different:differentCount,other:findings.filter(x=>!x.extraction&&!x.different).length,overlap:findings.filter(x=>x.extraction&&x.different).length,per_edition:per},findings};
}
function filter(report,mode,query){const q=query.trim().toLocaleLowerCase("es");return report.findings.filter(r=>(mode==="all"||mode==="extraction"&&r.extraction||mode==="different"&&r.different||mode==="other"&&!r.extraction&&!r.different)&&(!q||[r.literal,String(r.line),r.books.join(" "),r.sections.map(s=>s.title).join(" "),r.causes.map(c=>c.label+" "+c.code+" "+c.editions.join(" ")).join(" ")].some(t=>t.toLocaleLowerCase("es").includes(q))))}
window.SNPReviewCore={EDITIONS,STATES,LABELS,derive,filter,same};
})();
