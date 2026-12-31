"use strict";
(function(){
 const main=document.querySelector('body[data-study="SN-048"] main');
 if(!main||!window.SNResearchBible)return;
 const reader=main.querySelector("#textos-biblicos-estudiados")||main;
 const chapterPage=document.body.hasAttribute("data-sn-chapter-page");
 const verseIndex=new Map(),chapterIndex=new Map();
 function targetFor(hash){try{return document.getElementById(decodeURIComponent(hash.slice(1)))}catch{return null}}
 // The separate chapter reader opens the requested chapter, not all 46 chapters.
 if(chapterPage){
  const target=targetFor(location.hash);
  if(target?.matches(".chapter"))for(const ch of reader.querySelectorAll(".chapter"))ch.open=ch===target;
 }
 // Every endpoint in the map is in the examined corpus. Index the public
 // literals before starting the private reader; never copy text from another edition.
 if(!chapterPage)for(const unit of reader.querySelectorAll("[data-bible-chapter-href]")){
  const {bibleBook:book,bibleChapter:chapter,bibleName:name,bibleChapterHref:href}=unit.dataset;
  const key=name+"|"+chapter;
  chapterIndex.set(key,{book,chapter,href});
  for(const p of unit.querySelectorAll("[data-sn-bible-public] .sn-scripture-verse")){
   const n=Number(p.querySelector("strong")?.textContent.trim());
   if(Number.isInteger(n)&&n>0)verseIndex.set(key+"|"+n,p);
  }
 }

 // Las asociaciones conservan las coordenadas exactas de los apartados editoriales.
 // Los textos se obtienen del capítulo público ya auditado; el lector compartido
 // resuelve la versión elegida y distingue las sustituciones de la edición pública.
 const associations={"historical":{"0":{"label":"La situación matrimonial en la comunidad de Corinto","refs":[[46,7,1,7],[46,7,8,9],[46,7,10,11],[46,7,12,16],[46,7,17,24],[46,7,25,28],[46,7,29,38],[46,7,39,40]]},"2":{"label":"El debate sobre el repudio en el contexto de Jesús","refs":[[40,19,3,3],[41,10,2,2],[5,24,1,1]]},"3":{"label":"Desposorio y matrimonio en el relato de José y María","refs":[[40,1,18,25],[40,19,3,9],[1,2,24,24]]},"4":{"label":"Responsabilidad de ambos cónyuges y función del relato evangélico","refs":[[41,10,11,12],[40,5,32,32],[42,16,18,18]]},"5":{"label":"El matrimonio en el relato de la creación","refs":[[1,1,26,28],[1,2,18,25]]},"6":{"label":"Contexto familiar y jurídico en Israel","refs":[[1,16,1,6],[2,21,7,11],[5,22,19,19],[5,22,29,29]]},"7":{"label":"El documento de divorcio y su función","refs":[[5,24,1,4]]},"8":{"label":"Viudez y continuidad familiar","refs":[[1,38,6,26],[5,25,5,10],[8,1,1,18],[8,4,1,17]]},"9":{"label":"Matrimonio, fidelidad colectiva y restauración postexílica","refs":[[5,7,1,4],[11,11,1,13],[15,9,1,15],[15,10,1,17],[15,10,44,44],[16,13,23,30],[39,2,10,16]]}},"linguistic":{"0":{"label":"Vocabulario griego del matrimonio en las cartas apostólicas","rows":{"0":[[46,7,2,5]],"1":[[46,7,8,9],[46,7,11,11]],"2":[[46,7,10,11],[46,7,15,15]],"3":[[46,7,11,13]],"4":[[46,7,11,11]],"5":[[46,7,12,16]],"6":[[46,7,14,14]],"7":[[46,7,15,15]],"8":[[46,7,25,28]],"9":[[46,7,36,38]],"10":[[46,7,39,40]],"11":[[45,7,2,3]],"12":[[54,3,2,2],[54,3,12,12],[54,5,9,9],[56,1,6,6]]}},"1":{"label":"Diferencia entre δουλόω y δέω en 1 Corintios 7","refs":[[46,7,1,7],[46,7,8,9],[46,7,10,11],[46,7,12,16],[46,7,17,24],[46,7,25,28],[46,7,29,38],[46,7,39,40]]},"2":{"label":"Variantes del texto de 1 Corintios 7","refs":[[46,7,1,7],[46,7,8,9],[46,7,10,11],[46,7,12,16],[46,7,17,24],[46,7,25,28],[46,7,29,38],[46,7,39,40]]},"3":{"label":"Términos y construcciones griegas de los evangelios","rows":{"0":[[40,19,5,6],[41,10,7,9]],"1":[[40,19,3,3],[41,10,2,2]],"2":[[40,5,31,31],[40,19,7,7],[41,10,4,4],[5,24,1,4]],"3":[[40,19,8,8],[41,10,5,5],[40,19,7,7]],"4":[[40,5,27,28],[40,5,32,32],[40,19,9,9]],"5":[[40,5,32,32],[40,19,9,9],[40,15,19,19],[41,7,21,23]],"6":[[40,5,32,32]],"7":[[40,19,9,9]],"8":[[40,5,32,32],[42,16,18,18]],"9":[[41,10,11,12]],"10":[[42,16,18,18]]}},"4":{"label":"Variantes textuales de Mateo 5:32","refs":[[40,5,32,32]]},"5":{"label":"Variante textual de Mateo 19:9","refs":[[40,19,9,9],[40,5,32,32],[42,16,18,18]]},"6":{"label":"Límites de la inferencia a partir de los tiempos verbales","refs":[[40,5,32,32],[40,19,9,9],[41,10,11,12],[42,16,18,18]]},"7":{"label":"Vocabulario hebreo relevante","rows":{"0":[[1,2,24,24]],"1":[[39,2,14,14],[20,2,17,17]],"2":[[2,20,14,14],[3,20,10,10]],"3":[[3,18,6,23],[5,24,1,1]],"4":[[2,21,10,11]],"5":[[5,22,28,29],[2,22,16,17]],"6":[[5,24,1,1],[5,24,3,3],[24,3,8,8],[23,50,1,1]],"7":[[5,24,4,4]],"8":[[5,24,4,4]],"9":[[15,10,3,3],[5,24,1,4]],"10":[[39,2,16,16]]}},"8":{"label":"Deuteronomio 24:1-4: estructura jurídica de la frase","refs":[[5,24,1,4],[40,19,7,9],[5,23,14,14]]},"9":{"label":"Malaquías 2:16: lectura y traducción","refs":[[39,2,16,16]]}},"exegesis":{"0":{"label":"1 Corintios 7:1-7: responsabilidad conyugal recíproca","refs":[[46,7,1,7],[2,21,7,11]]},"1":{"label":"1 Corintios 7:8-9: personas no casadas y viudas","refs":[[46,7,8,9]]},"2":{"label":"1 Corintios 7:10-11: separación y reconciliación","refs":[[46,7,10,11],[40,19,9,9]]},"3":{"label":"1 Corintios 7:12-14: matrimonio con una persona no creyente","refs":[[46,7,12,14],[5,7,1,4],[15,9,1,15],[15,10,1,17],[15,10,44,44],[47,6,14,14]]},"4":{"label":"1 Corintios 7:15-16: abandono del cónyuge no creyente","refs":[[46,7,15,16]]},"5":{"label":"1 Corintios 7:17-24: conversión y situación anterior","refs":[[46,7,17,24]]},"6":{"label":"1 Corintios 7:25-28: vínculo, libertad y nueva unión","refs":[[46,7,25,28]]},"7":{"label":"1 Corintios 7:29-38: finalidad del consejo de permanecer sin casarse","refs":[[46,7,29,38]]},"8":{"label":"1 Corintios 7:39-40: nuevas nupcias por viudez","refs":[[46,7,39,40]]},"9":{"label":"Romanos 7:1-4: la muerte y el vínculo como analogía","refs":[[45,7,1,4],[46,7,39,39],[40,19,9,9],[46,7,15,15]]},"10":{"label":"1 Timoteo 5:9-16: viudez y matrimonio","refs":[[54,5,9,16],[46,7,39,39]]},"11":{"label":"Textos apostólicos complementarios y su aplicación","rows":{"0":[[45,12,17,21],[45,13,1,4]],"1":[[46,5,1,13],[3,18,8,8]],"2":[[46,6,9,20]],"3":[[47,5,17,21]],"4":[[47,6,14,18],[46,7,12,14]],"5":[[48,6,1,2]],"6":[[49,4,25,32],[49,5,21,33],[1,2,24,24]],"7":[[51,3,18,19]],"8":[[54,3,2,2],[54,3,12,12],[56,1,6,6]],"9":[[54,5,8,8],[46,7,15,15]],"10":[[58,13,4,4]],"11":[[60,3,1,7]]}},"12":{"label":"Resultado parcial de las cartas apostólicas","refs":[[46,7,27,28],[46,7,10,16],[46,7,39,40],[45,7,1,4]]},"13":{"label":"Mateo 5:27-30: fidelidad y deseo","refs":[[40,5,27,30]]},"14":{"label":"Mateo 5:31-32: repudio y responsabilidad","refs":[[40,5,31,32],[40,19,9,9]]},"15":{"label":"Mateo 19:3-8: el propósito original frente a la concesión","refs":[[40,19,3,8],[1,1,27,27],[1,2,24,24]]},"16":{"label":"Mateo 19:9: la excepción y el nuevo matrimonio","refs":[[40,19,9,9]]},"17":{"label":"Mateo 19:10-12: reacción y continencia","refs":[[40,19,10,12]]},"18":{"label":"Marcos 10:2-12: fundamento y reciprocidad","refs":[[41,10,2,12]]},"19":{"label":"Lucas 16:18: repudio y nuevo matrimonio en el contexto de la ley","refs":[[42,16,18,18]]},"20":{"label":"Mateo 15:19 y Marcos 7:21-23: relación de porneía y adulterio","refs":[[40,15,19,19],[41,7,21,23],[40,5,27,32]]},"21":{"label":"Casos y enseñanzas evangélicas complementarias","rows":{"0":[[40,1,18,25],[40,19,9,9]],"1":[[40,14,3,4],[41,6,17,20],[42,3,19,20],[3,18,16,16]],"2":[[40,22,23,33],[41,12,18,27],[42,20,27,40]],"3":[[43,4,16,19]],"4":[[43,7,53,53],[43,8,1,11]],"5":[[40,18,15,35],[42,17,3,4]],"6":[[42,3,8,14]]}},"22":{"label":"Resultado parcial de las enseñanzas de Jesús","refs":[[40,5,31,32],[40,19,3,9],[41,10,2,12],[42,16,18,18]]},"23":{"label":"Génesis 1:26-28 y 2:18-25: fundamento de la unión","refs":[[1,1,26,28],[1,2,18,25],[40,19,4,6],[41,10,6,9]]},"24":{"label":"Éxodo 21:7-11: incumplimiento de obligaciones","refs":[[2,21,7,11]]},"25":{"label":"Éxodo 20:14, 17; Levítico 18:6-23 y 20:10-21","refs":[[2,20,14,14],[2,20,17,17],[3,18,6,23],[3,20,10,21]]},"26":{"label":"Levítico 21:7-8, 13-15: restricciones sacerdotales","refs":[[3,21,7,8],[3,21,13,15]]},"27":{"label":"Deuteronomio 22:13-21 y 22:22-29; Éxodo 22:16-17","refs":[[5,22,13,21],[5,22,22,29],[2,22,16,17]]},"28":{"label":"Deuteronomio 24:1-4: divorcio, segundo matrimonio y retorno al primero","refs":[[5,24,1,4]]},"29":{"label":"Deuteronomio 25:5-10 y Rut 1:1-18; 4:1-17: viudez","refs":[[5,25,5,10],[8,1,1,18],[8,4,1,17]]},"30":{"label":"Deuteronomio 7:1-4; 1 Reyes 11:1-13: matrimonio y fidelidad religiosa","refs":[[5,7,1,4],[11,11,1,13]]},"31":{"label":"Esdras 9:1-15; 10:1-17, 44 y Nehemías 13:23-30: separación por infidelidad al pacto comunitario","refs":[[15,9,1,15],[15,10,1,17],[15,10,44,44],[16,13,23,30],[46,7,12,16]]},"32":{"label":"Malaquías 2:10-16: la esposa del pacto y la deslealtad","refs":[[39,2,10,16]]},"33":{"label":"Casos narrativos y metáforas proféticas","rows":{"0":[[1,16,1,6],[1,21,8,21]],"1":[[1,29,15,35],[1,30,1,24]],"2":[[1,38,6,26]],"3":[[9,25,39,44],[10,3,13,16],[5,24,4,4]],"4":[[10,11,1,27],[10,12,1,25]],"5":[[23,50,1,1]],"6":[[24,3,1,14],[5,24,1,4]],"7":[[28,1,2,9],[28,2,2,23],[28,3,1,5]]}},"34":{"label":"Fidelidad y protección en los textos complementarios","rows":{"0":[[20,2,16,19]],"1":[[20,5,15,23]],"2":[[20,6,20,35]],"3":[[20,22,3,3]],"4":[[19,82,3,4]]}},"35":{"label":"Síntesis del Antiguo Testamento","refs":[[5,24,1,4],[2,21,7,11],[1,2,18,25],[39,2,10,16]]}},"hermeneutics":{"0":{"label":"Criterio de integración bíblica","refs":[[1,2,24,24],[40,19,3,9],[46,7,10,16],[46,7,39,40]]},"1":{"label":"Conexiones principales entre los Testamentos","rows":{"0":[[1,1,26,28],[1,2,18,25],[40,19,4,6],[41,10,6,9],[49,5,21,33]],"1":[[5,24,1,4],[40,5,31,32],[40,19,7,9],[41,10,3,5]],"2":[[2,20,14,14],[3,18,6,23],[40,5,27,32],[40,19,9,9],[40,15,19,19],[46,6,9,20],[58,13,4,4]],"3":[[40,5,31,32],[40,19,9,9],[41,10,11,12],[42,16,18,18],[46,7,10,11]],"4":[[2,21,7,11],[46,7,12,16],[54,5,8,8],[51,3,19,19]],"5":[[5,7,1,4],[15,9,1,15],[15,10,1,17],[15,10,44,44],[16,13,23,30],[46,7,12,24],[47,6,14,18]],"6":[[5,25,5,10],[8,1,1,18],[8,4,1,17],[40,22,23,33],[45,7,1,4],[46,7,39,40],[54,5,9,16]],"7":[[5,24,1,4],[24,3,1,14],[28,1,2,9],[28,2,2,23],[28,3,1,5],[40,18,15,35],[42,17,3,4],[46,7,10,11]]}},"2":{"label":"Matriz intertextual de las doce circunstancias","rows":{"0":[[45,7,1,4],[46,7,39,40],[54,5,9,16],[8,4,1,17]],"1":[[2,20,14,14],[39,2,14,16],[40,5,31,32],[40,19,3,9],[41,10,2,12]],"2":[[40,5,32,32],[40,19,9,9],[41,10,11,12],[42,16,18,18],[46,7,10,11],[46,7,27,28],[46,7,39,39]],"3":[[40,5,32,32],[40,19,9,9],[41,10,11,12],[42,16,18,18],[46,6,9,20],[46,7,10,11]],"4":[[46,7,10,16],[46,7,27,28],[46,7,39,39],[40,18,15,17],[54,5,8,8]],"5":[[2,21,7,11],[20,22,3,3],[19,82,3,4],[49,5,25,29],[51,3,19,19],[46,7,10,16]],"6":[[1,2,24,24],[40,19,3,8],[41,10,2,9],[46,7,1,7],[46,7,10,11]],"7":[[46,6,9,11],[46,7,12,24],[45,7,1,4],[47,5,17,21]],"8":[[46,5,1,13],[46,6,9,20],[46,7,12,24],[47,5,17,21],[40,19,9,9]],"9":[[39,2,14,16],[40,18,15,35],[42,17,3,4],[46,7,10,11],[49,4,25,32]],"10":[[5,24,1,4],[24,3,1,14],[40,19,3,9],[46,7,10,11]],"11":[[40,19,9,9],[41,10,11,12],[42,16,18,18],[5,24,1,4],[46,5,1,13],[46,7,10,24],[49,5,21,33],[54,5,8,8]]}},"3":{"label":"Condiciones de una inferencia legítima sobre nuevas nupcias","refs":[[40,19,9,9],[46,7,15,15]]},"4":{"label":"El estado de libertad y el alcance de 1 Corintios 7:27-28","refs":[[46,7,27,28]]},"5":{"label":"El divorcio injustificado y la diferencia entre acto y situación posterior","refs":[[40,19,9,9],[41,10,11,12],[42,16,18,18],[46,5,1,13]]},"6":{"label":"Síntesis intertextual","refs":[[1,2,24,24],[40,19,9,9],[46,7,10,16],[46,7,39,40],[19,82,3,4]]},"7":{"label":"Lecturas de 1 Corintios 7:15 y su relación con las nuevas nupcias","rows":{"0":[[46,7,10,11]],"2":[[2,21,7,11],[46,7,15,15]]}},"8":{"label":"Lectura conjunta de Jesús y Pablo","refs":[[40,19,9,9],[46,7,10,11]]},"9":{"label":"Separación protectora y decisión sobre el vínculo","refs":[[19,82,3,4],[20,22,3,3],[51,3,19,19],[49,5,25,29],[46,7,10,16]]},"10":{"label":"Diferencia entre perdón espiritual, estado matrimonial y elegibilidad ministerial","refs":[[46,6,9,11],[54,3,2,2],[54,3,12,12],[54,5,9,16],[56,1,6,6]]},"11":{"label":"Principio de lectura conjunta de los evangelios","refs":[[40,5,31,32],[40,19,3,12],[41,10,2,12],[42,16,18,18]]},"12":{"label":"Principales lecturas del alcance de la excepción","rows":{"0":[[40,19,9,9],[40,5,32,32],[46,7,10,16],[46,7,39,39]],"1":[[40,5,32,32],[40,19,9,9]],"3":[[40,1,18,25],[3,18,6,23],[46,5,1,1],[40,19,3,12]]}},"13":{"label":"Adulterio, culpa y la protección de la persona afectada","refs":[[40,5,31,32],[40,19,9,9],[46,7,10,11]]},"14":{"label":"Relación de los evangelios con la enseñanza apostólica","refs":[[46,7,8,16],[46,7,25,28],[46,7,39,40],[45,7,1,4]]}},"positions":{"1":{"label":"Posturas exegéticas principales sobre el divorcio y las nuevas nupcias","rows":{"0":[[1,2,24,24],[40,19,4,6],[41,10,11,12],[42,16,18,18],[45,7,2,3],[46,7,10,11],[46,7,39,39],[40,5,32,32],[40,19,9,9],[46,7,15,15]],"1":[[40,1,18,25],[40,5,27,32],[3,18,6,23],[46,5,1,1],[40,19,3,12]],"2":[[40,5,32,32],[46,7,10,11],[41,10,2,12],[42,16,18,18],[40,19,9,9]],"3":[[40,19,9,9],[40,5,32,32],[41,10,11,12],[42,16,18,18],[46,7,10,11],[46,7,39,39]],"4":[[46,7,15,15]],"5":[[2,21,7,11],[46,7,15,15],[49,5,25,29],[51,3,19,19],[54,5,8,8]],"6":[[40,18,15,35],[46,7,15,15],[48,6,1,2],[40,19,3,9],[46,7,10,11]]}},"2":{"label":"Contraste de estudios y argumentaciones individuales","refs":[[40,19,3,12],[40,5,32,32]]},"3":{"label":"Contrastación de documentos confesionales","rows":{"0":[[40,19,6,6],[41,10,2,12],[45,7,1,4],[46,7,15,15]],"1":[[40,19,3,12],[46,7,1,7],[46,7,8,9],[46,7,10,11],[46,7,12,16],[46,7,17,24],[46,7,25,28],[46,7,29,38],[46,7,39,40]],"2":[[40,19,9,9],[46,7,15,15]],"3":[[40,19,9,9],[46,7,15,15]],"4":[[40,19,9,9],[46,7,1,7],[46,7,8,9],[46,7,10,11],[46,7,12,16],[46,7,17,24],[46,7,25,28],[46,7,29,38],[46,7,39,40]],"5":[[40,19,9,9],[46,7,1,7],[46,7,8,9],[46,7,10,11],[46,7,12,16],[46,7,17,24],[46,7,25,28],[46,7,29,38],[46,7,39,40]],"6":[[40,19,3,9],[46,7,10,11]]}},"4":{"label":"Diferencias doctrinales en las cuestiones decisivas","rows":{"0":[[46,7,39,39]],"2":[[46,7,15,15]],"5":[[54,3,2,2],[54,3,12,12],[56,1,6,6]]}},"5":{"label":"Valoración de las posturas interpretativas","refs":[[46,7,15,15]]}},"answer":{"0":{"label":"¿Puede una persona volver a casarse según la Biblia?","refs":[[40,19,9,9],[45,7,1,4],[46,7,39,40],[40,5,31,32],[46,7,15,16]]},"1":{"label":"¿Cuándo no se demuestra libertad para casarse otra vez?","refs":[[40,19,9,9],[41,10,11,12],[42,16,18,18],[46,7,10,11]]},"2":{"label":"¿Qué sucede ante violencia o abuso?","refs":[[19,82,3,4],[20,22,3,3],[49,5,25,29],[51,3,19,19],[46,7,10,16]]},"3":{"label":"¿Y si la persona ya se volvió a casar?","refs":[[40,19,9,9],[41,10,11,12],[42,16,18,18],[5,24,1,4],[46,5,1,13],[54,5,8,8]]}},"evidence":{"1":{"label":"Evaluación de evidencias y respuestas a las doce circunstancias","rows":{"0":[[45,7,1,4],[46,7,39,40],[54,5,14,14]],"1":[[40,5,27,32],[40,19,3,9],[41,10,2,12],[3,18,6,23]],"2":[[40,19,9,9],[40,5,31,32],[41,10,11,12],[42,16,18,18],[46,7,10,11],[46,7,27,28]],"3":[[40,19,9,9],[41,10,11,12],[42,16,18,18],[46,6,9,11],[46,7,39,39]],"4":[[46,7,10,16],[46,7,27,28],[46,7,39,39],[40,18,15,17]],"5":[[2,21,7,11],[20,22,3,3],[19,82,3,4],[49,5,25,29],[51,3,19,19],[46,7,10,16]],"6":[[40,19,3,9],[41,10,2,12],[42,16,18,18],[46,7,1,7],[46,7,10,11]],"7":[[46,6,9,11],[46,7,12,24],[47,5,17,21],[40,19,9,9]],"8":[[46,5,1,13],[46,6,9,20],[46,7,12,24],[47,5,17,21]],"9":[[40,18,15,35],[42,17,3,4],[46,7,10,11],[49,4,25,32]],"10":[[5,24,1,4],[24,3,1,14],[40,19,3,9],[46,7,10,11]],"11":[[40,19,9,9],[41,10,11,12],[42,16,18,18],[5,24,1,4],[46,5,1,13],[46,7,10,24],[54,5,8,8]]}},"2":{"label":"Ponderación de las principales objeciones","refs":[[46,7,1,7],[46,7,8,9],[46,7,10,11],[46,7,12,16],[46,7,17,24],[46,7,25,28],[46,7,29,38],[46,7,39,40],[40,19,3,12],[40,5,32,32],[41,10,11,12],[42,16,18,18]]},"3":{"label":"Evidencia que no autoriza generalizaciones","refs":[[40,19,9,9],[41,10,11,12],[46,7,10,16]]}},"conclusions":{"0":{"label":"Respuesta final bajo Sola Scriptura","refs":[[40,19,9,9],[46,7,39,40],[45,7,1,4],[40,5,31,32],[46,7,15,16],[46,7,27,28]]},"1":{"label":"Diferencia entre prohibición y ausencia de autorización expresa","refs":[[46,7,10,11],[40,19,9,9],[41,10,11,12],[42,16,18,18]]},"2":{"label":"Aplicación responsable y límites del dictamen","refs":[[19,82,3,4],[20,22,3,3],[51,3,19,19],[5,24,1,4],[46,7,10,16]]}},"biblical":{"0":{"label":"Pasajes complementarios para el cotejo del vocabulario sexual","rows":{"0":[[40,15,19,19]],"1":[[41,7,21,23]]}},"2":{"label":"Textos bíblicos directos","rows":{"0":[[1,1,26,28]],"1":[[1,2,18,25]],"2":[[2,21,7,11]],"3":[[3,21,7,8],[3,21,13,15]],"4":[[5,22,13,21]],"5":[[5,22,28,29]],"6":[[5,24,1,4]],"7":[[5,25,5,10]],"8":[[39,2,10,16]],"9":[[40,5,27,32]],"10":[[40,19,3,12]],"11":[[41,10,2,12]],"12":[[42,16,18,18]],"13":[[45,7,1,4]],"14":[[46,7,1,7]],"15":[[46,7,8,9]],"16":[[46,7,10,11]],"17":[[46,7,12,16]],"18":[[46,7,25,28]],"19":[[46,7,39,40]],"20":[[54,5,9,16]]}},"3":{"label":"Textos bíblicos indirectos o complementarios","rows":{"0":[[2,20,14,14],[2,20,17,17]],"1":[[3,18,6,23]],"2":[[3,20,10,21]],"3":[[5,7,1,4]],"4":[[20,2,16,19]],"5":[[20,5,15,23]],"6":[[20,6,20,35]],"7":[[20,22,3,3]],"8":[[19,82,3,4]],"9":[[40,18,15,35]],"10":[[42,3,8,14]],"11":[[42,17,3,4]],"12":[[45,12,17,21]],"13":[[45,13,1,4]],"14":[[46,5,1,13]],"15":[[46,6,9,20]],"16":[[46,7,17,24]],"17":[[47,5,17,21]],"18":[[47,6,14,18]],"19":[[48,6,1,2]],"20":[[49,4,25,32]],"21":[[49,5,21,33]],"22":[[51,3,18,19]],"23":[[54,3,2,2],[54,3,12,12],[56,1,6,6]],"24":[[54,5,8,8]],"25":[[58,13,4,4]],"26":[[60,3,1,7]]}},"4":{"label":"Textos bíblicos contextuales","rows":{"0":[[1,16,1,6],[1,21,8,21]],"1":[[1,29,15,35],[1,30,1,24]],"2":[[1,38,6,26]],"3":[[2,22,16,17]],"4":[[5,22,22,27]],"5":[[8,1,1,18],[8,4,1,17]],"6":[[9,25,39,44],[10,3,13,16]],"7":[[10,11,1,27],[10,12,1,25]],"8":[[11,11,1,13]],"9":[[15,9,1,15],[15,10,1,17],[15,10,44,44]],"10":[[16,13,23,30]],"11":[[23,50,1,1]],"12":[[24,3,1,14]],"13":[[28,1,2,9],[28,2,2,23],[28,3,1,5]],"14":[[40,1,18,25]],"15":[[40,14,3,4],[41,6,17,20],[42,3,19,20]],"16":[[40,22,23,33],[41,12,18,27],[42,20,27,40]],"17":[[43,4,16,19]],"18":[[43,7,53,53],[43,8,1,11]],"19":[[46,7,29,38]]}},"5":{"label":"Cotejo prioritario entre los cuatro núcleos de enseñanza","refs":[[1,1,26,28],[1,2,18,25],[40,19,4,6],[41,10,6,9],[5,24,1,4],[40,5,31,32],[40,19,7,9],[41,10,3,5],[41,10,11,12],[42,16,18,18],[46,7,10,16],[46,7,25,28],[46,7,39,40],[45,7,1,4]]},"6":{"label":"Cobertura de las circunstancias planteadas","refs":[[45,7,1,4],[46,7,39,40],[54,5,9,16],[40,5,27,32],[40,19,3,12],[41,10,2,12],[42,16,18,18],[46,7,10,16],[2,21,7,11],[54,5,8,8],[46,7,1,7],[46,6,9,20],[46,7,12,24],[47,5,17,21],[40,18,15,35],[42,17,3,4],[5,24,1,4]]}},"concepts":{"1":{"label":"Matrimonio y pacto matrimonial","refs":[[1,2,24,24],[40,19,4,6],[41,10,6,9],[39,2,14,14],[49,5,21,33],[58,13,4,4]]},"2":{"label":"Separación, abandono y divorcio","refs":[[46,7,10,11],[5,24,1,4],[40,19,3,9]]},"3":{"label":"Adulterio e inmoralidad sexual","refs":[[2,20,14,14],[40,5,27,28],[40,19,9,9],[40,5,32,32]]},"4":{"label":"Nuevo matrimonio y viudez","refs":[[40,19,9,9],[46,7,39,39],[45,7,2,3]]},"5":{"label":"Vínculo matrimonial y libertad para contraer otra unión","refs":[[46,7,39,39]]},"6":{"label":"Perdón, arrepentimiento, reconciliación y protección","refs":[[42,3,8,8],[42,17,3,4],[46,7,11,11]]},"7":{"label":"Circunstancias y distinciones que orientan el análisis","rows":{"0":[[45,7,2,3],[46,7,39,40],[54,5,14,14]],"1":[[40,5,31,32],[40,19,3,12],[41,10,2,12],[42,16,18,18]],"2":[[46,7,10,16]],"3":[[49,5,25,29],[51,3,19,19],[46,7,10,16]],"4":[[40,19,3,9],[46,7,5,5],[46,7,10,11]],"5":[[46,7,12,24],[47,5,17,17]],"6":[[40,18,15,35],[42,17,3,4],[46,7,10,11]],"7":[[5,24,1,4],[40,19,9,9],[46,7,10,11]]}}},"subquestions":[[[1,2,24,24],[5,24,1,4],[39,2,14,16],[40,19,3,9],[41,10,2,12],[46,7,10,16]],[[40,5,32,32],[40,19,9,9],[40,15,19,19],[41,7,21,23],[41,10,11,12],[42,16,18,18],[46,7,10,11],[46,7,39,39]],[[46,7,10,16],[46,7,27,28],[46,7,39,39],[45,7,1,4]],[[2,21,7,11],[20,22,3,3],[19,82,3,4],[49,5,25,29],[51,3,19,19],[46,7,10,16]],[[45,7,1,4],[46,7,10,16],[46,7,27,28],[46,7,39,40],[40,19,9,9],[41,10,11,12],[42,16,18,18]]]};
 const bookMeta={"1":{"name":"Génesis","code":"GEN"},"2":{"name":"Éxodo","code":"EXO"},"3":{"name":"Levítico","code":"LEV"},"5":{"name":"Deuteronomio","code":"DEU"},"8":{"name":"Rut","code":"RUT"},"9":{"name":"1 Samuel","code":"1SA"},"10":{"name":"2 Samuel","code":"2SA"},"11":{"name":"1 Reyes","code":"1KI"},"15":{"name":"Esdras","code":"EZR"},"16":{"name":"Nehemías","code":"NEH"},"19":{"name":"Salmos","code":"PSA"},"20":{"name":"Proverbios","code":"PRO"},"23":{"name":"Isaías","code":"ISA"},"24":{"name":"Jeremías","code":"JER"},"28":{"name":"Oseas","code":"HOS"},"39":{"name":"Malaquías","code":"MAL"},"40":{"name":"Mateo","code":"MAT"},"41":{"name":"Marcos","code":"MRK"},"42":{"name":"Lucas","code":"LUK"},"43":{"name":"Juan","code":"JHN"},"45":{"name":"Romanos","code":"ROM"},"46":{"name":"1 Corintios","code":"1CO"},"47":{"name":"2 Corintios","code":"2CO"},"48":{"name":"Gálatas","code":"GAL"},"49":{"name":"Efesios","code":"EPH"},"51":{"name":"Colosenses","code":"COL"},"54":{"name":"1 Timoteo","code":"1TI"},"56":{"name":"Tito","code":"TIT"},"58":{"name":"Hebreos","code":"HEB"},"60":{"name":"1 Pedro","code":"1PE"}};
 let api=null;
 const element=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n};
 const chapterKey=(b,c)=>bookMeta[b].code+String(c).padStart(2,"0");
 const rangeLabel=([b,c,v,e])=>bookMeta[b].name+" "+c+":"+v+(e===v?"":"-"+e);
 const publicChapter=new Map();
 for(const chapter of reader.querySelectorAll(".sn-full-chapter")){
  const fallback=chapter.querySelector("[data-sn-bible-public]");
  if(!fallback)continue;
  const rows=new Map();
  for(const p of fallback.querySelectorAll("p")){
   const verse=Number(p.querySelector("strong")?.textContent.trim());
   if(Number.isInteger(verse))rows.set(verse,p);
  }
  publicChapter.set(chapter.id,rows);
 }
 function localLink(href,label){
  const a=element("a",label);a.href=href;return a;
 }
 function hydratePanel(panel,refs){
  if(panel.dataset.literalLoaded)return;
  const fragment=document.createDocumentFragment();
  for(const ref of refs){
   const [book,c,v,e]=ref,meta=bookMeta[book],id="capitulo-"+chapterKey(book,c);
   const rows=publicChapter.get(id);
   if(!rows||Array.from({length:e-v+1},(_,j)=>v+j).some(n=>!rows.has(n))){
    fragment.append(element("p","No se encuentra el texto de respaldo de "+rangeLabel(ref)+"."));
    continue;
   }
   const part=element("section");part.className="sn048-literal-part";
   part.append(element("h4",rangeLabel(ref)));
   const block=element("div");block.dataset.snBiblePassage="";block.dataset.book=meta.code;
   block.dataset.chapter=String(c);block.dataset.verses=Array.from({length:e-v+1},(_,j)=>v+j).join(",");
   block.dataset.analyzedVerses="";
   const fallback=element("div");fallback.className="sn-scripture-text";fallback.dataset.snBiblePublic="";
   for(let n=v;n<=e;n++){
    const copy=rows.get(n).cloneNode(true);copy.removeAttribute("id");copy.querySelectorAll("[id]").forEach(el=>el.removeAttribute("id"));
    copy.className="sn-scripture-verse";fallback.append(copy);
   }
   block.append(fallback);part.append(block);
   const links=element("p");links.className="sn048-literal-links";
   links.append(localLink("#"+id,"Leer capítulo completo"));
   const matching=[...reader.querySelectorAll("[data-bible-chapter-href]")].filter(p=>{
    if(p.dataset.bibleChapterHref!=="#"+id)return false;
    const numbers=p.querySelector("[data-sn-bible-passage]")?.dataset.verses?.split(",").map(Number)||[];
    return numbers.some(n=>n>=v&&n<=e);
   });
   for(const item of matching){links.append(document.createTextNode(" · "),localLink("#"+item.id,"Pasaje en el lector: "+item.querySelector("summary").textContent));}
   part.append(links);fragment.append(part);
  }
  panel.querySelector(".sn048-literal-body").append(fragment);
  panel.dataset.literalLoaded="true";
  api?.refresh();
 }
 function panelFor(refs,open=false){
  const panel=element("details");panel.className="sn048-literal-panel";
  const summary=element("summary","Textos bíblicos literales ("+refs.length+" "+(refs.length===1?"pasaje":"pasajes")+")");
  const body=element("div");body.className="sn048-literal-body";
  panel.append(summary,body);
  const index=element("p",refs.map(rangeLabel).join(" · "));index.className="sn048-literal-index";body.before(index);
  // Un vistazo inicial no obliga a cargar los cientos de lecturas repetidas.
  panel.addEventListener("toggle",()=>{if(panel.open)hydratePanel(panel,refs)});
  if(open){hydratePanel(panel,refs);panel.open=true;}
  return panel;
 }
 function insertRows(block,rows,openFirst=false){
  const table=block.querySelector("table"),body=table?.tBodies[0];
  if(!body)return;
  const original=[...body.rows];
  Object.entries(rows).forEach(([i,refs])=>{
   const row=original[Number(i)];if(!row||!refs.length)return;
   const tr=element("tr");tr.className="sn048-literal-row";
   const td=element("td");td.colSpan=row.cells.length;
   td.append(panelFor(refs,openFirst&&Number(i)===0));
   tr.append(td);row.after(tr);
  });
 }
 for(const [section,blocks] of Object.entries(associations)){
  if(section==="subquestions")continue;
  const card=document.getElementById(section),visibleBlocks=[...(card?.querySelectorAll(".card-content > .editorial-block")||[])];
  for(const [index,association] of Object.entries(blocks)){
   const block=visibleBlocks[Number(index)];
   if(!block||block.querySelector("h3")?.textContent!==association.label){console.error("No coincide el apartado para los textos bíblicos:",section,association.label);continue;}
   if(association.rows)insertRows(block,association.rows,section==="biblical"&&association.label==="Textos bíblicos directos");
   else if(association.refs?.length)block.append(panelFor(association.refs,(section==="exegesis"||section==="conclusions"||section==="answer")&&Number(index)===0));
  }
 }
 const complementary=[...main.querySelectorAll("#evidence .card-content > .editorial-block")].find(el=>el.querySelector("h3")?.textContent==="Respuestas a las preguntas complementarias");
 if(complementary)insertRows(complementary,Object.fromEntries(associations.subquestions.map((refs,i)=>[i,refs])));
 api=window.SNResearchBible.mount(main);if(!api)return;
 function reveal(hash){
  const target=targetFor(hash);if(!target||!reader.contains(target))return;
  for(let n=target;n&&n!==reader;n=n.parentElement)if(n.tagName==="DETAILS")n.open=true;
  requestAnimationFrame(()=>target.scrollIntoView({block:"start"}));
  api.refresh();
 }
 window.addEventListener("hashchange",()=>reveal(location.hash));
 main.addEventListener("click",e=>{
  const a=e.target.closest("a[href^='#']");
  if(a&&a.hash===location.hash)reveal(a.hash);
 });
 reveal(location.hash);
 if(chapterPage)return;
 let previous=new Set();
 function adaptMap(){
  const cards=new Set(main.querySelectorAll("#mapa-biblico .map-passage"));
  let changed=cards.size!==previous.size||[...cards].some(c=>!previous.has(c));
  for(const card of cards){
   if(card.querySelector("[data-sn-bible-passage]"))continue;
   const title=card.querySelector("strong"),role=card.querySelector(".map-state");
   const m=title?.textContent.trim().match(/^(.+) (\d+):(\d+)(?:-(\d+))?$/);if(!m)continue;
   const key=m[1]+"|"+m[2],chapter=chapterIndex.get(key),first=+m[3],last=+(m[4]||m[3]);
   if(!chapter||first<1||last<first)continue;
   const rows=Array.from({length:last-first+1},(_,j)=>verseIndex.get(key+"|"+(first+j)));
   if(rows.some(p=>!p))continue;
   const block=document.createElement("div"),fallback=document.createElement("div");
   block.dataset.snBiblePassage="";block.dataset.book=chapter.book;block.dataset.chapter=chapter.chapter;
   block.dataset.verses=first===last?String(first):first+"-"+last;
   fallback.className="sn-scripture-text";fallback.dataset.snBiblePublic="";
   for(const p of rows){const copy=p.cloneNode(true);copy.removeAttribute("id");copy.removeAttribute("data-sn007-analyzed");copy.removeAttribute("data-sn008-analyzed");fallback.append(copy)}
   block.append(fallback);
   const local=document.createElement("a");local.href=chapter.href;local.textContent="Leer capítulo completo en la investigación";
   const external=[...card.querySelectorAll("a[href^='https://']")];for(const a of external)a.textContent="Consultar edición pública";
   card.replaceChildren(title,...(role?[role]:[]),block,local,...external);changed=true;
  }
  previous=cards;if(changed)api.refresh();
 }
 const observer=new MutationObserver(records=>{
  if(records.some(r=>r.target.closest?.("#mapa-biblico")||[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.id==="mapa-biblico"||n.querySelector?.("#mapa-biblico")))))adaptMap();
 });
 observer.observe(main,{childList:true,subtree:true});
 main.addEventListener("change",e=>{if(e.target.closest("#mapa-biblico")){adaptMap();api.refresh()}});
 adaptMap();
})();
