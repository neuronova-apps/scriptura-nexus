"use strict";
// Proyección de lectura exclusiva; los datos metodológicos originales no se alteran.
(function(){if(document.body.dataset.study!=="SN-003")return;
const source=window.SN_STUDIES?.["SN-003"];if(!source||source.status!=="published")return;
window.SN003_READER_VIEW=(function buildReader(source){
const o=JSON.parse(JSON.stringify(source)),b=o.blocks;
const grade={"1":"respaldo insuficiente","2":"respaldo limitado","3":"respaldo moderado","4":"respaldo sólido","5":"respaldo muy sólido"};
const criteria={C01:"mandato explícito",C02:"prohibición explícita",C03:"permisión explícita",C04:"prohibición inferida",C05:"permisión inferida",C06:"aplicación condicionada",C07:"interpretación abierta",C08:"no determinado bíblicamente"};
function clean(v){
return v.replace(/SN-003\.\d{2}:\s*/g,"").replace(/C05\/C06\s*·\s*/g,"Permisión inferida y aplicación condicionada · ").replace(/C01\/C02\s*·\s*/g,"Mandato y prohibición explícitos · ").replace(/C07\/C06\s*·\s*/g,"Interpretación abierta y aplicación condicionada · ").replace(/C05\/C06, respaldo 4\/5/g,"respaldo sólido").replace(/\b(C0[1-8])\s*·\s*/g,(_,k)=>criteria[k][0].toUpperCase()+criteria[k].slice(1)+" · ").replace(/\bC0[1-8]\b/g,k=>criteria[k]).replace(/\b([1-5])\/5\b/g,(_,n)=>grade[n]).replace(/respaldo respaldo/g,"respaldo").replace(/ · respaldo (insuficiente|limitado|moderado|sólido|muy sólido)/g," · respaldo $1").replace(/ como resultado provisional/g,"").replace(/ respaldo sólido provisional/g," respaldo sólido").replace(/respaldo sólido provisional/g,"respaldo sólido").replace(/evaluación provisional/gi,"Evaluación").replace(/\bSN-002\b/g,"el estudio sobre vestimenta y pantalones en mujeres").replace(/^[a-záéíóúñ]/,x=>x); // explicit replacements below precede generic formatting
}
const set=(section,i,label,text)=>{const x=b[section][i];if(label)x.label=label;if(text!==undefined)x.text=text;};
b.biblical[2].label="Adornos, idolatría y ofrendas";b.biblical[2].headers[0]="Pasajes";
b.biblical[6].label="Deuteronomio 22:5 y fundamentos complementarios";
const rel=["Pasaje principal","Relación léxica directa","Relación léxica directa","Relación léxica complementaria","Relación léxica complementaria","Relación temática directa","Fundamento hermenéutico complementario","Fundamento normativo complementario"];
b.biblical[6].rows.forEach((r,i)=>r[1]=rel[i]);b.biblical[6].rows[6][2]="Autoridad de las Escrituras, relación con la Ley bajo Cristo y distinciones de presentación.";
b.biblical=b.biblical.filter((_,i)=>![1,3,5,7,9].includes(i));
set("linguistic",0,"Vocabulario hebreo");
b.linguistic[1].text=b.linguistic[1].text.replace(" Se usa BDB como contraste público, no como sustituto de la revisión de las ediciones originales de SN.","");
set("linguistic",3,"Precisiones léxicas y de versificación","La traducción de un lema no permite clasificar automáticamente todos los objetos ni a sus portadores. Oseas 2:13 en la numeración española usual corresponde a 2:15 en la numeración hebrea.");
b.linguistic[6].text=b.linguistic[6].text.replace(" Se contrastaron testimonios públicos; no se certifica la totalidad de variantes manuscritas."," Las variantes señaladas no constituyen una revisión exhaustiva de la tradición manuscrita.");
b.linguistic[7].rows[4][2]="Valoración expresa de las acciones descritas. La fórmula no establece por sí sola el referente cultural o la continuidad jurídica particular.";
b.linguistic[8].text=b.linguistic[8].text.replace(/ La traducción de trabajo y el contraste hebreo\/griego de SN-002 se reutilizan.*$/,"");
set("historical",0,"Contexto cultural","Los relatos contienen ejemplos de joyas como regalos, botín, ofrendas y bienes asociados a purificación o idolatría. Su distribución histórica varía según sexo, región, periodo y posición social; no corresponde proyectar una convención contemporánea sobre todo el mundo antiguo.");
b.historical[3].text=b.historical[3].text.replace("No se ha realizado un inventario exhaustivo de todas las épocas, regiones o clases sociales.","Los ejemplos no representan todas las épocas, regiones o clases sociales.");
b.historical[4].text=b.historical[4].text.replace("Se consultó el resumen académico, no el artículo íntegro. ","La referencia se limita al resumen académico. ");
b.exegesis[0].text=b.exegesis[0].text.replace("No se equiparan ambos episodios; se examinará el contraste moral en la siguiente unidad.","No se equiparan ambos episodios: sus fines religiosos son diferentes.");
b.exegesis[9].text=b.exegesis[9].text.replace("Esta observación no resuelve todavía todos los posibles significados religiosos de adornos particulares ni la cuestión del género.","Esta observación no determina por sí sola los significados religiosos de adornos particulares ni su pertinencia según el sexo.");
b.exegesis[10].label="Los testimonios históricos y los relatos bíblicos";
b.exegesis[17].text=b.exegesis[17].text.replace("los testimonios históricos de SN-003.03","los testimonios históricos examinados");
b.exegesis[19].text=b.exegesis[19].text.replace("Se adopta el marco argumentado en SN-002.04 y su cierre: la autoridad","La autoridad").replace("conservan las reservas de SN-002.","siguen siendo cuestiones interpretativas abiertas.");
b.evidence[0].label="Evidencias textuales sobre los adornos";
b.evidence[1].label="Evaluación de los argumentos sobre idolatría";
b.evidence[3].label="Evaluación de las enseñanzas apostólicas";
b.evidence[5].label="Evaluación de los argumentos confesionales";
b.evidence[6].label="Balance de las evidencias";
b.evidence[2].rows[4][2]="Convergencia de las evidencias históricas y bíblicas; no equivale a una autorización indiscriminada.";
b.evidence[1].rows[5][2]="Convergencia de los contextos; no decide por sí sola la modestia ni la diferenciación sexual.";
b.evidence[3].rows[7][2]="Convergencia de textos; no determina por sí sola la licitud de todos los aretes ni la cuestión del sexo.";
b.evidence[5].rows[5][2]="Convergencia de evidencias bíblicas, históricas y del contraste de objeciones; no autorización explícita de toda práctica.";
b.evidence[6].rows[3][2]="Éxodo 33:5-6; la certeza textual no implica una obligación universal.";
b.positions[1].rows[3][2]="La valoración normativa exige considerar los principios bíblicos de modestia y diferenciación sexual.";
b.positions[3].rows[4][1]="Convergencia de evidencias bíblicas e históricas y del análisis de Deuteronomio 22:5, sin equiparar joyería y vestimenta ni declarar permiso absoluto.";
b.positions[3].rows[4][2]="Permisión inferida y aplicación condicionada · respaldo sólido.";
b.hermeneutics[1].text=b.hermeneutics[1].text.replace("Se mantiene la prohibición de idolatría examinada en SN-003.02 y se reserva el análisis normativo de Deuteronomio 22:5 y los textos de modestia.","La prohibición de idolatría permanece; el significado cultural se evalúa junto con Deuteronomio 22:5 y los principios de modestia.");
b.hermeneutics[2].text=b.hermeneutics[2].text.replace("La evaluación de una prohibición de aretes por sexo requiere la siguiente unidad.","La evaluación de una prohibición de aretes por sexo requiere considerar Deuteronomio 22:5.");
b.hermeneutics[4].text=b.hermeneutics[4].text.replace("de SN-002","del estudio sobre vestimenta y pantalones en mujeres");
const final=b.conclusions.at(-1);final.label="Conclusión definitiva";final.text=final.text.replace(" La investigación queda cerrada editorialmente con reservas documentales.","");
const summary=b.conclusions.at(-2);summary.label="Síntesis de los hallazgos";summary.headers[0]="Aspecto";summary.headers[1]="Hallazgo";const topics=["Textos bíblicos y vocabulario","Idolatría y consagración","Contexto histórico y cultural","Modestia y carácter","Deuteronomio 22:5","Interpretaciones confesionales"];summary.rows.forEach((r,i)=>r[0]=topics[i]);
b.conclusions=[summary,final];
b.sources=b.sources.filter(x=>x.kind==="links");b.sources.forEach(x=>{if(x.label.includes("comprobación selectiva"))x.label="Comparaciones bíblicas y bibliografía complementaria";if(x.label.includes("fuentes públicas de cotejo"))x.label="Fuentes bíblicas y léxicas sobre idolatría y ofrendas";});
b.sources.push({kind:"text",label:"Alcance de las fuentes y límites interpretativos",text:"El análisis se fundamenta en las ediciones bíblicas, los léxicos y las fuentes públicas enlazadas. No constituye una revisión exhaustiva de todas las ediciones textuales o variantes manuscritas. Algunas referencias históricas, incluido el estudio de Weller, se conocen por extractos, y el artículo de Batten por su resumen. Los testimonios museográficos no permiten establecer la frecuencia de uso en toda una población. No se dispone de una encuesta representativa sobre el uso de aretes en el Perú actual. Las posiciones confesionales corresponden a los documentos citados y no necesariamente a todas las iglesias de cada tradición. Se conservan las incertidumbres sobre la función de los zarcillos de Génesis 35:4, el alcance de Éxodo 33:5-6 y la aplicación de Deuteronomio 22:5 y de las restricciones apostólicas."});
for(const x of b.sources.flatMap(x=>x.items||[])){if(x.title.startsWith("SN-002:"))x.title="Vestimenta y pantalones en mujeres: estudio de Deuteronomio 22:5";}
for(const r of Object.values(o.subquestions)){r.supportLabel=grade[String(r.support)];}
o.subquestions.Q01.criteria="Constatación textual; interpretación abierta para inferencias particulares";
o.subquestions.Q02.criteria="Mandato explícito, prohibición explícita y aplicación condicionada";
o.subquestions.Q03.criteria="Permisión inferida y aplicación condicionada; interpretación abierta para casos particulares";
function walk(x){if(typeof x==="string")return clean(x);if(Array.isArray(x))return x.map(walk);if(x&&typeof x==="object")return Object.fromEntries(Object.entries(x).map(([k,v])=>[k,k==="url"?v:walk(v)]));return x;}
return walk(o);
})(source);
})();
