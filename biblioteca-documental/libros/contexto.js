"use strict";
(function(root){
 const M=root.SNBDADocs, MD=root.SNBDAMarkdown;
 const labels={origen:"Autoría, composición y destinatarios",cultura:"Contexto histórico, social y cultural",arqueologia:"Arqueología y testimonios externos",mensaje:"Propósito y temas teológicos",pactos:"Pactos, promesas y mandatos",relaciones:"Relaciones con otras Escrituras"};
 function categories(title){
  const t=M.fold(title).replace(/^\d+[.)]\s*/,"");
  if(/pendient|control documental|archivad|trazabilidad|auditoria|fuentes y bibliografia|clasificacion del grado/.test(t))return [];
  const a=[];
  if(/^(identificacion general|autoria|(?:fecha|datacion|lugar) de composicion|destinatarios)|autoria y|composicion y destinatarios/.test(t))a.push("origen");
  if(/contexto (?:historico|social|cultural|religioso|politico|literario)|entorno (?:historico|social|cultural|religioso)|marco (?:historico|social|cultural)|trasfondo/.test(t))a.push("cultura");
  if(/arqueolog|extrabiblic|testimonios externos/.test(t))a.push("arqueologia");
  if(/proposito|mensaje central|temas teologicos|teologia|ensenanzas|ejes teologicos/.test(t))a.push("mensaje");
  if(/pactos|promesas|mandatos|compromisos/.test(t))a.push("pactos");
  if(/relaciones con (?:el resto de las |otras |las )?escrituras|relaciones intertextuales|intertextualidad|relaciones canonicas|continuidad canonica/.test(t))a.push("relaciones");
  return a
 }
 function readable(lines){
  // Remove internal catalog identifiers and metadata labels only, not biblical references, scholarly inventory numbers or uncertainties.
  return MD.readableLines(lines).filter(line=>!/^ {0,3}(?:[-*]\s*)?(?:\*\*)?(?:ID(?: interno)?|SHA-256|Huella digital|Archivo original|Archivo fuente|Trazabilidad)(?:\*\*)?\s*:/i.test(line)).map(line=>line.replace(/\x60?[A-Z]{2,8}-[A-Z]{2,10}-\d{2,}\x60?/g,"").replace(/\(\s*\)/g,""));
 }
 function select(text){
  const p=M.sections(text),heads=p.sections.filter(s=>/^ {0,3}#{1,2}\s+/.test(p.lines[s.start])),out=[];
  for(let i=0;i<heads.length;i++){const s=heads[i];if(!/^ {0,3}##\s+/.test(p.lines[s.start]))continue;const cats=categories(s.title);if(!cats.length)continue;
   const end=heads[i+1]?.start??p.lines.length,lines=readable(p.lines.slice(s.start+1,end));if(!lines.some(x=>x.trim()))continue;
   out.push({title:s.title.replace(/^\d+[.)]\s*/,""),categories:cats,lines});
  }return out
 }
 function matches(s,term){return !term.trim()||M.fold(s.title+"\n"+s.lines.join("\n")).includes(M.fold(term.trim()))}
 root.SNBDAContext={labels,select,matches,readable};
})(window);
