"use strict";
(function(root){
 const fold=s=>String(s??"").normalize("NFD").replace(/\p{M}/gu,"").toLocaleLowerCase("es").trim(),arr=v=>Array.isArray(v)?v:[],obj=v=>v&&typeof v==="object"&&!Array.isArray(v),has=(o,k)=>obj(o)&&Object.hasOwn(o,k),isDoc=s=>/^(DOC-\d{3}A?|HFC-BLOQ-0[1-6])$/.test(s);
 const defs=[
 ["doctrina","Temas doctrinales","04_INDICE_DOCTRINAL_CONFESIONAL","doctrinas",["titulo","tema"]],
 ["periodos","Periodos históricos","04_INDICE_HISTORICO","periodos",["periodo"]],
 ["regiones","Regiones","04_INDICE_HISTORICO","regiones_verificadas",["region"]],
 ["tradiciones","Tradiciones cristianas","04_INDICE_HISTORICO","tradiciones_cristianas",["tradicion"]],
 ["personajes","Personajes históricos","04_INDICE_HISTORICO","personajes_integrados",["nombre","personaje"]],
 ["concilios","Concilios","04_INDICE_HISTORICO","concilios_integrados",["nombre"]],
 ["controversias","Controversias históricas","04_INDICE_HISTORICO","controversias_historicas",["nombre","tema"]],
 ["acontecimientos","Acontecimientos y ejes históricos","04_INDICE_HISTORICO","acontecimientos_y_ejes_bloques",["nombre","tema"]],
 ["biblia","Referencias bíblicas por bloque","04_INDICE_BIBLICO","referencias_bloques_historicos",["bloque"]],
 ["lexico","Términos en lenguas originales","04_INDICE_LINGUISTICO","fichas_lex",["lema_o_termino"]],
 ["terminos","Términos teológicos","04_INDICE_LINGUISTICO","fichas_ter",["expresion_doctrinal"]],
 ["terminosHistoria","Términos históricos","04_INDICE_LINGUISTICO","terminos_bloques_historicos",["termino"]],
 ["fuentes","Fuentes bibliográficas","04_CATALOGO_FUENTES","obras_rd02",["title"]],
 ["fuentesAdicionales","Entradas bibliográficas pendientes de conciliación","04_CATALOGO_FUENTES","entradas_adicionales_sin_numerar_v2",["titulo_y_referencia"]],
 ["fuentesHistoricas","Fuentes históricas","05_CONCILIACION_FINAL_FUENTES","rectificacion_src",["titulo"]],
 ["relaciones","Documentos relacionados","04_RELACIONES_DOCUMENTALES","relaciones_internas",["tipo"]],
 ["recursos","Otros recursos relacionados","04_RELACIONES_DOCUMENTALES","relaciones_externas_snp",["recurso"]]
 ];
 const key=s=>"SN_HFC_RD_"+s+".json",str=v=>typeof v==="string"?v:typeof v==="number"||typeof v==="boolean"?String(v):"",flat=v=>Array.isArray(v)?v.flatMap(flat):obj(v)?Object.values(v).flatMap(flat):[str(v)].filter(Boolean);
 const docFields=new Set(["documento","documentos","docs","documento_principal","documentos_relacionados","docs_hfc","bloques","bloque","bloques_rd03_1","bloques_historicos_vinculados","origen","destino"]);
 const readable={autor:"Autor",autores:"Autores",editor:"Editor",edicion:"Edición",editorial:"Editorial",anio:"Año",año:"Año",categoria:"Categoría",efecto:"Efecto",severidad:"Severidad",localizador:"Localizador",evidencia_y_notas:"Evidencia y notas",tema:"Tema",titulo:"Título",title:"Título",descripcion:"Descripción",periodo:"Periodo",fecha:"Fecha",nombre:"Nombre",region:"Región",tradicion:"Tradición",clasificacion:"Clasificación",nivel:"Nivel registrado",vacios:"Vacíos documentales",perspectiva_editorial:"Perspectiva editorial de la fuente",reservas_documentales:"Reservas documentales",detalle:"Detalle",lema_o_termino:"Lema o término",lengua_o_forma:"Lengua o forma",expresion_doctrinal:"Expresión doctrinal",lengua_o_tradicion:"Lengua o tradición",strong:"Strong registrado",termino:"Término",status:"Estado registrado",estado_verificacion:"Estado registrado",estado_final_rd05:"Estado final RD-05",observacion_rd05:"Observación final RD-05",alcance_y_limitaciones:"Alcance y limitaciones",cotejo_sustantivo:"Cotejo sustantivo",urls:"Localizadores",url:"Localizador",titulo_y_referencia:"Título y referencia",tipo:"Tipo de relación",funcion:"Función",recurso:"Recurso",distribucion:"Disponibilidad",referencias_unicas:"Referencias únicas registradas",total_menciones:"Menciones registradas",alcance_cronologico:"Alcance cronológico",alcance_tematico:"Alcance temático",reservas:"Reservas",regiones:"Regiones",tradiciones_cristianas:"Tradiciones cristianas",personajes_relacionados:"Personajes relacionados",referencias_biblicas_registradas:"Referencias bíblicas registradas",fuentes_bibliograficas_registradas:"Fuentes bibliográficas registradas",estado_aceptacion:"Estado de aceptación",obras_unicas_definitivas:"Obras únicas definitivas",ediciones_identificadas:"Ediciones identificadas",estados_mutuamente_excluyentes:"Estados finales",entradas_brutas_recibidas:"Entradas brutas recibidas",reserva_especializada_core:"Reserva especializada",resumen_doctrinal_rd02:"Resumen doctrinal de referencias",rangos_pseudoepigraficos:"Rangos pseudoepigráficos",referencia_principal:"Referencia principal",resumen:"Resumen registrado",evaluacion_por_categoria:"Evaluación por categoría"};
 function docIds(v,known){const out=new Set();function walk(x){if(typeof x==="string"){const matches=x.match(/(?:^|[^A-Za-z0-9-])(?:DOC-\d{3}A?|HFC-BLOQ-0[1-6])(?=$|[^A-Za-z0-9-])/g)||[];for(const m of matches){const id=m.match(/DOC-\d{3}A?|HFC-BLOQ-0[1-6]/)?.[0];if(id&&known.has(id))out.add(id)}}else if(Array.isArray(x))x.forEach(walk);else if(obj(x))Object.entries(x).forEach(([k,v])=>{if(known.has(k))out.add(k);walk(v)})}walk(v);return [...out]}
 function links(v,known){if(!obj(v))return [];return [...new Set(Object.entries(v).filter(([k])=>docFields.has(k)).flatMap(([,x])=>docIds(x,known)))]}
 function title(v,fields,known,fallback){if(typeof v==="string")return known.get(v)?.title||v;for(const f of fields){const s=str(v?.[f]);if(s)return known.get(s)?.title||s}return fallback}
 function format(v,known){if(Array.isArray(v))return v.map(x=>format(x,known)).filter(Boolean).join("; ");if(obj(v))return Object.entries(v).map(([k,x])=>{const val=format(x,known);return val?String(known.get(k)?.title||readable[k]||k.replaceAll("_"," "))+": "+val:""}).filter(Boolean).join("\n");const s=str(v);return known.get(s)?.title||s}
 function displayFields(v,known){if(!obj(v))return [];return Object.entries(v).filter(([k])=>Object.hasOwn(readable,k)).map(([k,x])=>({label:readable[k],value:format(x,known)})).filter(x=>x.value)}

 const sourceModes=new Set(["fuentes","fuentesAdicionales","fuentesHistoricas","fuentesSinTitulo"]);
 const clean=s=>String(s??"").trim().replace(/^[\x60*_]+|[\x60*_]+$/g,"").trim();
 function readableTitle(s){s=clean(s);return !!s&&/\p{L}/u.test(s)&&!/^(?:PRI|CON|ACA|SEC|PAT|BIB|HIS|MAN|PEN|FUE|SRC|DOC|RD|REF|OTR|INS|GEN)(?:[-_\s]*\d+)?$/i.test(s)&&!/^(?:DOC-\d{3}A?|HFC-BLOQ-\d{2}|(?:[A-Z]+-){1,4}\d{2,})$/i.test(s)&&!/^[a-f0-9]{40,64}$/i.test(s)&&!/^https?:\/\//i.test(s)}
 function safeUrl(s){try{const u=new URL(String(s).trim());return ["http:","https:"].includes(u.protocol)&&!u.username&&!u.password?u.href:null}catch{return null}}
 function urls(v){return [...new Set(flat(v).flatMap(s=>(String(s).match(/https?:\/\/[^\s<>\x60"']+/gi)||[]).map(u=>safeUrl(u.replace(/[.,;]+$/,"").replace(/\)+$/,"")))).filter(Boolean))]}
 function urlLabel(url){const u=new URL(url);return u.hostname+u.pathname+u.search+u.hash}
 function sourceRows(docs){
  const result=[];for(const d of docs){if(!isDoc(d.id)||typeof d.source!=="string")continue;let columns=null,inFence=false;
   for(const line of d.source.split(/\r?\n/)){if(/^\s*(?:\x60{3,}|~{3,})/.test(line)){inFence=!inFence;columns=null;continue}if(inFence)continue;
    if(!line.trim().startsWith("|")){columns=null;continue}
    const cells=line.trim().replace(/^\||\|$/g,"").split(/(?<!\\)\|/).map(s=>clean(s).replace(/\*\*|__/g,"")),headers=cells.map(fold);
    const id=headers.findIndex(x=>/^(?:id|identificador|codigo)$/.test(x)),title=headers.findIndex(x=>/^(?:documento\s*\/\s*localizador|obra(?:\s*\/\s*.*)?|fuente(?:\s*\/\s*.*)?|titulo(?:\s*\/\s*.*)?|referencia bibliografica|autor y obra|documento)$/.test(x)),type=headers.findIndex(x=>/^(?:tipo(?: de fuente)?|categoria|clasificacion)$/.test(x)),url=headers.findIndex(x=>/^(?:enlace(?:s)?|url(?:s)?|localizador(?:es)?)$/.test(x)),author=headers.findIndex(x=>/^(?:autor(?:es)?|autor\/institucion)$/.test(x));
    if(title>=0&&(id>=0||url>=0)){columns={id,title,type,url,author};continue}
    if(!columns||cells.every(x=>/^:?-{3,}:?$/.test(x)))continue;
    const local=columns.id>=0?clean(cells[columns.id]):"",name=clean(cells[columns.title]),links=urls(columns.url>=0?cells[columns.url]:cells[columns.title]);
    if(!readableTitle(name)||(!/(?:^|[-:])(?:FUE|SRC|REF|P)-?\d+/i.test(local)&&!(columns.url>=0&&links.length)))continue;
    result.push({doc:d.id,local,title:name,author:columns.author>=0?clean(cells[columns.author]):"",type:columns.type>=0?clean(cells[columns.type]):"",urls:links})
   }
  }return result
 }
 function bibliographic(v,ids,evidence){
  const links=urls([v?.urls,v?.url,v?.localizador]),raw=clean(v?.title??v?.titulo??v?.titulo_y_referencia??(typeof v==="string"?v:"")),codes=flat(v?.ids).map(clean),direct=readableTitle(raw)?raw:"";
  const candidates=evidence.filter(e=>codes.some(c=>c===e.doc+":"+e.local||c===e.doc+"/"+e.local||c===e.doc+"-"+e.local||c===e.local&&ids.length===1&&ids[0]===e.doc)||ids.includes(e.doc)&&links.some(u=>e.urls.includes(u)));
  const titles=[...new Set(candidates.map(e=>e.title))],same=titles.length===1?titles[0]:"",allUrls=[...new Set([...links,...candidates.flatMap(e=>e.urls)])],title=direct||same||(allUrls.length?"Referencia en "+urlLabel(allUrls[0]):"Referencia sin título identificado");
  const authors=[...new Set(candidates.map(e=>e.author).filter(Boolean))],types=[...new Set(candidates.map(e=>e.type).filter(Boolean))];
  return {title,author:clean(flat(v?.autor??v?.autores).join("; "))||(authors.length===1?authors[0]:""),type:types.length===1?types[0]:"",urls:allUrls,identified:!!(direct||same),usable:!!(direct||same||allUrls.length),mentions:titles.filter(s=>s!==title),originalLabel:raw}
 }
 function build(sources,docs){
  const known=new Map(docs.filter(x=>isDoc(x.id)).map(x=>[x.id,x])),catalog=sources.get(key("04_CATALOGO_MAESTRO"))?.documentos,catalogRows=arr(catalog);
  const checked=new Map(),issues=[];
  for(const row of catalogRows){const d=known.get(row?.id);if(!d||checked.has(row.id)||row.sha256!==d.sha256){issues.push("Entrada de catálogo sin correspondencia única de identificador y huella.");continue}checked.set(row.id,row)}
  if(checked.size!==known.size)issues.push("Catálogo maestro: "+checked.size+" de "+known.size+" documentos vinculados por huella.");
  const sections=new Map(),stats={catalog:checked.size,documents:known.size,counts:{},issues},evidence=sourceRows(docs),unidentified=[];
  for(const [id,label,file,field,fields] of defs){
   const data=sources.get(key(file)),rows=arr(data?.[field]);if(!Array.isArray(data?.[field]))issues.push(label+": campo no disponible.");
   const entries=rows.map((v,n)=>{
    let ids=links(v,known);if(sourceModes.has(id))ids.push(...docIds(v?.ids,known));
    if(["personajes","tradiciones","regiones"].includes(id)){const target=fold(title(v,fields,known,"")),f={personajes:"personajes_relacionados",tradiciones:"tradiciones_cristianas",regiones:"regiones"}[id];if(target)for(const [doc,row] of checked)if(flat(row[f]).some(x=>fold(x)===target))ids.push(doc)}
    ids=[...new Set(ids)];
    let heading=title(v,fields,known,"Registro "+(n+1));
    if(id==="relaciones"&&ids.length)heading=ids.map(x=>known.get(x).title).join(" / ");
    if(id==="biblia"&&ids.length===1)heading=known.get(ids[0]).title;
    let details=displayFields(v,known),bibliography=null;
    if(sourceModes.has(id)){bibliography=bibliographic(v,ids,evidence);heading=bibliography.title;details=details.filter(d=>!["Título","Título y referencia","Localizadores","Localizador","Autor","Autores"].includes(d.label));if(bibliography.author)details.unshift({label:"Autor",value:bibliography.author});if(bibliography.type)details.push({label:"Tipo de fuente",value:bibliography.type});if(bibliography.mentions.length)details.push({label:"Referencias citadas en los estudios",value:bibliography.mentions.join("\n")});if(!bibliography.identified)details.push({label:"Identificación bibliográfica",value:"El título completo no pudo determinarse de forma inequívoca con los datos disponibles."})}
    else if(!readableTitle(heading)){heading=ids.length?ids.map(x=>known.get(x).title).join(" / "):"Registro sin denominación identificada ("+(n+1)+")"}
    const search=fold([heading,...flat(v),...ids.map(x=>known.get(x).title),...(bibliography?.mentions||[]),bibliography?.author,bibliography?.type].join(" "));
    const entry={title:heading,details,ids,search,mode:id,bibliography,technicalFields:obj(v)?Object.entries(v).filter(([k])=>/^(?:id|ids|key|id_original|id_historico|id_normalizado|procedencia|nivel_anterior|http_status)$/.test(k)).map(([k,x])=>({label:k,value:format(x,known)})):[]};
    if(bibliography?.originalLabel&&!bibliography.identified)entry.technicalFields.push({label:"Título en el registro original",value:bibliography.originalLabel});
    return entry;
   });
   stats.counts[id]=entries.length;if(id==="fuentes"||id==="fuentesHistoricas"){unidentified.push(...entries.filter(x=>!x.bibliography.usable));sections.set(id,{label,entries:entries.filter(x=>x.bibliography.usable)})}else sections.set(id,{label,entries});
  }
  const final=sources.get(key("05_CONCILIACION_FINAL_FUENTES")),bib=sources.get(key("04_INDICE_BIBLICO")),reserve=sources.get(key("05_REGISTRO_RESERVAS_FINALES"));
  for(const [id,label,data,fields] of [["balance","Balance bibliográfico",final,["entradas_brutas_recibidas","obras_unicas_definitivas","ediciones_identificadas","estados_mutuamente_excluyentes"]],["resumenBiblia","Resumen de referencias bíblicas",bib,["referencia_principal","resumen_doctrinal_rd02","rangos_pseudoepigraficos","reserva_especializada_core"]],["reservas","Reservas documentales",reserve,["resumen","evaluacion_por_categoria"]]]){
   const details=displayFields(Object.fromEntries(fields.filter(f=>has(data,f)).map(f=>[f,data[f]])),known),entries=details.length?[{title:label,details,ids:[],search:fold(label+" "+details.map(x=>x.value).join(" "))}]:[];sections.set(id,{label,entries});stats.counts[id]=entries.length;
  }
  sections.set("fuentesSinTitulo",{label:"Referencias sin título ni localizador identificado",entries:unidentified});stats.sources={catalogued:stats.counts.fuentes,visible:sections.get("fuentes").entries.length,unidentified:unidentified.length};return {sections,stats,known,checked}
 }
 function search(section,q){const words=fold(q).split(/\s+/).filter(Boolean);return (section?.entries||[]).filter(x=>words.every(w=>x.search.includes(w)))}
 function related(model,id){const row=model?.checked.get(id);return {details:row?displayFields(row,model.known):[],ids:[...new Set([...(row?links(row,model.known):[]),...(model?.sections.get("relaciones")?.entries||[]).filter(x=>x.ids.includes(id)).flatMap(x=>x.ids)])].filter(x=>x!==id)}}
 function sourcesFor(model,id){return ["fuentes","fuentesHistoricas"].flatMap(mode=>(model?.sections.get(mode)?.entries||[]).filter(x=>x.ids.includes(id)))}
 function filter(section,q,doc=""){return search(section,q).filter(x=>!doc||x.ids.includes(doc))}
 const api={build,search,related,docIds,sourceRows,bibliographic,readableTitle,safeUrl,sourceModes,sourcesFor,filter};if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA102Browse=api;
})(globalThis);
