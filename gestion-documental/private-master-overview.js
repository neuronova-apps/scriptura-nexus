"use strict";
(function(root){
// W3.3F.3.6 audit blob: f7ca4b14528c6440779ad94924c799836ad6aa68; only public integrity metadata, never source text.
const MAJOR_PINS=Object.freeze({"ISAIAS":{"kind":"book","sha":"3ff51c66a20835faed8b82e55bcb4be777e7e33363843b76b3709aace4ee10e7","bytes":422117,"sections":55,"topics":{"overview":15,"people":4,"chronology":7,"literature":5,"context":11,"languages":6,"sources":7,"coverage":5}},"JEREMIAS":{"kind":"book","sha":"f03dfce153a4834904f0591ed0bb7f86ba3fdc9ba1d5b8e57ae3855e73a59d75","bytes":218736,"sections":52,"topics":{"overview":13,"people":4,"chronology":6,"literature":8,"context":9,"languages":8,"sources":6,"coverage":2}},"LAMENTACIONES":{"kind":"book","sha":"8a0182e7f83e4443e1f4359de68c533c70e5f978d814efe7893e97c548aef15d","bytes":120753,"sections":30,"topics":{"overview":8,"people":2,"chronology":3,"literature":3,"context":6,"languages":6,"sources":3,"coverage":1}},"EZEQUIEL":{"kind":"book","sha":"4500a8782dc9a648be75606f555d8f9adda9d24ed3a88f80208756bfbf360d65","bytes":159420,"sections":54,"topics":{"overview":13,"people":4,"chronology":6,"literature":7,"context":12,"languages":8,"sources":6,"coverage":2}},"DANIEL":{"kind":"book","sha":"952019c856b4aa2392a50979cb016e35e9b6b6b9c460527639e084c4cdf20338","bytes":140445,"sections":56,"topics":{"overview":14,"people":4,"chronology":8,"literature":8,"context":10,"languages":9,"sources":6,"coverage":2}},"PROFETAS_MAYORES":{"kind":"block","sha":"9ded017ccf70748bff3ec7160a6dc757d472213cfe13bea0d30e9e0f7ecab138","bytes":99267,"sections":29,"topics":{"overview":7,"people":1,"chronology":2,"literature":5,"context":6,"languages":3,"sources":5,"coverage":5}}});
// W3.3F.4.5 audit blob b2943dcb7383f48b1f971fda27fb1033832da5d1. Metadata only.
const MINOR_PINS=Object.freeze({"OSEAS":{"kind":"book","sha":"87f118aa296cff4dab0e75fd821a03c8168dcdda54bc3e48f350ff220d43f5e5","bytes":121184,"sections":58,"version":"1.2.0","header":"1.2.0","hold":false,"family":"standard_book_22","topics":{"overview":11,"people":4,"chronology":6,"literature":6,"context":10,"languages":8,"sources":6,"coverage":9},"categories":{"overview":{"metadatos":1,"resena":1,"identificacion":1,"autoria_datacion":6,"reservas":2},"people":{"personajes":2,"genealogias":2},"chronology":{"periodo":2,"geografia":2,"cronologia":2},"literature":{"capitulos":6},"context":{"historico":4,"arqueologia":2,"teologia":2,"pactos":2},"languages":{"linguistica":4,"manuscritos":4},"sources":{"pendientes":2,"certeza":2,"fuentes":2},"coverage":{"relaciones":2,"modelo":4,"otras":3}}},"JOEL":{"kind":"book","sha":"7c6e586ec394b94e6ecdbfe7ec442e01601b31ce0e98781168a44cd7c37c9a16","bytes":118115,"sections":60,"version":"1.2.0","header":"1.2.0","hold":false,"family":"standard_book_22","topics":{"overview":11,"people":4,"chronology":6,"literature":6,"context":11,"languages":9,"sources":6,"coverage":9},"categories":{"overview":{"metadatos":1,"resena":1,"identificacion":1,"autoria_datacion":6,"reservas":2},"people":{"personajes":2,"genealogias":2},"chronology":{"periodo":2,"geografia":2,"cronologia":2},"literature":{"capitulos":6},"context":{"historico":4,"arqueologia":2,"teologia":3,"pactos":2},"languages":{"linguistica":4,"manuscritos":5},"sources":{"pendientes":2,"certeza":2,"fuentes":2},"coverage":{"relaciones":2,"modelo":4,"otras":3}}},"AMOS":{"kind":"book","sha":"efb2b2a9b2381e65bfa860b11d57225faa391ec8ecb57effcf9bc9a6429e5d01","bytes":65135,"sections":29,"version":"1.2.3","header":"1.2.2","hold":true,"family":"standard_book_22","topics":{"overview":7,"people":2,"chronology":3,"literature":3,"context":4,"languages":3,"sources":3,"coverage":5},"categories":{"overview":{"metadatos":1,"resena":1,"identificacion":1,"autoria_datacion":3,"reservas":1},"people":{"personajes":1,"genealogias":1},"chronology":{"periodo":1,"geografia":1,"cronologia":1},"literature":{"capitulos":3},"context":{"historico":1,"arqueologia":1,"teologia":1,"pactos":1},"languages":{"linguistica":1,"manuscritos":2},"sources":{"pendientes":1,"certeza":1,"fuentes":1},"coverage":{"relaciones":1,"modelo":2,"otras":2}}},"ABDIAS":{"kind":"book","sha":"a87daacd1449d0e6be2d27fecc953d67af22b44234c70a7c0ce936671f5d824a","bytes":61735,"sections":95,"version":"1.2.0","header":"1.2.0","hold":true,"family":"alternate_book_22","topics":{"overview":23,"people":2,"chronology":17,"literature":10,"context":18,"languages":11,"sources":9,"coverage":16},"categories":{"overview":{"metadatos":1,"resena":3,"identificacion":9,"autoria_datacion":6,"reservas":4},"people":{"personajes":2},"chronology":{"periodo":7,"cronologia":5,"geografia":5},"literature":{"capitulos":10},"context":{"historico":12,"teologia":6},"languages":{"linguistica":2,"manuscritos":9},"sources":{"certeza":4,"fuentes":4,"procedencia":1},"coverage":{"relaciones":16}}},"JONAS":{"kind":"book","sha":"f23a519e5d41d39aa689ca43fdce6fb1fa2dd31fe13db69fadf9dbc3eaa7cf8c","bytes":68780,"sections":106,"version":"1.2.0","header":"1.2.0","hold":true,"family":"alternate_book_22","topics":{"overview":24,"people":2,"chronology":23,"literature":12,"context":20,"languages":13,"sources":10,"coverage":13},"categories":{"overview":{"metadatos":1,"resena":3,"identificacion":9,"autoria_datacion":7,"reservas":4},"people":{"personajes":2},"chronology":{"periodo":7,"cronologia":5,"geografia":11},"literature":{"capitulos":12},"context":{"historico":14,"teologia":6},"languages":{"linguistica":2,"manuscritos":11},"sources":{"certeza":4,"fuentes":5,"procedencia":1},"coverage":{"relaciones":13}}},"MIQUEAS":{"kind":"book","sha":"0b36471cc59f6fa68809d426b3def894abcfa6d02e05f1b9e510492925b8091a","bytes":132892,"sections":114,"version":"1.2.0","header":"1.2.0","hold":true,"family":"alternate_book_22","topics":{"overview":24,"people":2,"chronology":23,"literature":13,"context":22,"languages":14,"sources":12,"coverage":15},"categories":{"overview":{"metadatos":1,"resena":3,"identificacion":9,"autoria_datacion":7,"reservas":4},"people":{"personajes":2},"chronology":{"periodo":7,"cronologia":5,"geografia":11},"literature":{"capitulos":13},"context":{"historico":15,"teologia":7},"languages":{"linguistica":2,"manuscritos":12},"sources":{"certeza":4,"fuentes":7,"procedencia":1},"coverage":{"relaciones":15}}},"NAHUM":{"kind":"book","sha":"d94a445fb4593fdcc4b5097998e1c0de24c8f2e8ee79b579415d5bd8401c9fe8","bytes":94729,"sections":31,"version":"1.2.0","header":"1.2.0","hold":false,"family":"standard_book_22","topics":{"overview":7,"people":2,"chronology":4,"literature":2,"context":4,"languages":6,"sources":3,"coverage":4},"categories":{"overview":{"metadatos":1,"resena":1,"identificacion":1,"autoria_datacion":3,"reservas":1},"people":{"personajes":1,"genealogias":1},"chronology":{"periodo":1,"geografia":1,"cronologia":2},"literature":{"capitulos":2},"context":{"historico":1,"arqueologia":1,"teologia":1,"pactos":1},"languages":{"linguistica":3,"manuscritos":3},"sources":{"pendientes":1,"certeza":1,"fuentes":1},"coverage":{"relaciones":1,"modelo":2,"otras":1}}},"HABACUC":{"kind":"book","sha":"dac4a51d87130924ba2d70169f61e809ca0af8c6a26f115b3f4bb651e9fd4328","bytes":89491,"sections":33,"version":"1.2.0","header":"1.2.0","hold":false,"family":"standard_book_22","topics":{"overview":7,"people":2,"chronology":4,"literature":4,"context":4,"languages":6,"sources":3,"coverage":4},"categories":{"overview":{"metadatos":1,"resena":1,"identificacion":1,"autoria_datacion":3,"reservas":1},"people":{"personajes":1,"genealogias":1},"chronology":{"periodo":1,"geografia":1,"cronologia":2},"literature":{"capitulos":4},"context":{"historico":1,"arqueologia":1,"teologia":1,"pactos":1},"languages":{"linguistica":3,"manuscritos":3},"sources":{"pendientes":1,"certeza":1,"fuentes":1},"coverage":{"relaciones":1,"modelo":2,"otras":1}}},"SOFONIAS":{"kind":"book","sha":"7cb501813221e9f9943e3c99730b379415c370c68181bd4df6df93edb7b0db74","bytes":82242,"sections":54,"version":"1.2.0","header":"1.2.0","hold":false,"family":"standard_book_22","topics":{"overview":13,"people":4,"chronology":7,"literature":4,"context":8,"languages":7,"sources":7,"coverage":7},"categories":{"overview":{"metadatos":1,"resena":1,"identificacion":2,"autoria_datacion":6,"reservas":3},"people":{"personajes":2,"genealogias":2},"chronology":{"periodo":2,"geografia":2,"cronologia":3},"literature":{"capitulos":4},"context":{"historico":2,"arqueologia":2,"teologia":2,"pactos":2},"languages":{"linguistica":4,"manuscritos":3},"sources":{"pendientes":2,"certeza":3,"fuentes":2},"coverage":{"relaciones":2,"modelo":4,"otras":1}}},"HAGEO":{"kind":"book","sha":"6d22cc0586303af9099e535a6b23779b1d82698a32891713192a824637bc9f85","bytes":71550,"sections":54,"version":"1.2.0","header":"1.2.0","hold":false,"family":"standard_book_22","topics":{"overview":13,"people":4,"chronology":7,"literature":4,"context":8,"languages":7,"sources":7,"coverage":7},"categories":{"overview":{"metadatos":1,"resena":1,"identificacion":2,"autoria_datacion":6,"reservas":3},"people":{"personajes":2,"genealogias":2},"chronology":{"periodo":2,"geografia":2,"cronologia":3},"literature":{"capitulos":4},"context":{"historico":2,"arqueologia":2,"teologia":2,"pactos":2},"languages":{"linguistica":4,"manuscritos":3},"sources":{"pendientes":2,"certeza":3,"fuentes":2},"coverage":{"relaciones":2,"modelo":4,"otras":1}}},"ZACARIAS":{"kind":"book","sha":"e845e5197d7bde0fc81330da5a12f4598aa89457e9af9ca77b68b184af687ddb","bytes":120672,"sections":55,"version":"1.2.1","header":"1.2.1","hold":false,"family":"standard_book_22","topics":{"overview":13,"people":4,"chronology":7,"literature":5,"context":8,"languages":7,"sources":7,"coverage":7},"categories":{"overview":{"metadatos":1,"resena":1,"identificacion":2,"autoria_datacion":6,"reservas":3},"people":{"personajes":2,"genealogias":2},"chronology":{"periodo":2,"geografia":2,"cronologia":3},"literature":{"capitulos":5},"context":{"historico":2,"arqueologia":2,"teologia":2,"pactos":2},"languages":{"linguistica":4,"manuscritos":3},"sources":{"pendientes":2,"certeza":3,"fuentes":2},"coverage":{"relaciones":2,"modelo":4,"otras":1}}},"MALAQUIAS":{"kind":"book","sha":"f28eb11172b663a4205f2db4dc4fb9a21e5820d2a40136acc93e10e5100e9aa2","bytes":95614,"sections":57,"version":"1.2.1","header":"1.2.0","hold":true,"family":"standard_book_22","topics":{"overview":13,"people":4,"chronology":7,"literature":5,"context":8,"languages":8,"sources":7,"coverage":8},"categories":{"overview":{"metadatos":1,"resena":1,"identificacion":2,"autoria_datacion":6,"reservas":3},"people":{"personajes":2,"genealogias":2},"chronology":{"periodo":2,"geografia":2,"cronologia":3},"literature":{"capitulos":5},"context":{"historico":2,"arqueologia":2,"teologia":2,"pactos":2},"languages":{"linguistica":5,"manuscritos":3},"sources":{"pendientes":2,"certeza":3,"fuentes":2},"coverage":{"relaciones":3,"modelo":4,"otras":1}}},"PROFETAS_MENORES":{"kind":"block","sha":"e151a24b8bee3447f3871434a274db14bbd20f6baf5294c84c9f93773e730343","bytes":125446,"sections":50,"version":"1.2.1","header":"1.2.1","hold":false,"family":"minor_transversal_20","topics":{"overview":12,"people":2,"chronology":5,"literature":5,"context":7,"languages":7,"sources":7,"coverage":8},"categories":{"overview":{"metadatos":1,"resena":1,"identificacion":5,"autoria_datacion":2,"reservas":3},"people":{"continuidad":2},"chronology":{"periodo":3,"geografia":2},"literature":{"continuidad":5},"context":{"teologia":3,"pactos":2,"entorno_evidencias":2},"languages":{"lengua_compartida":3,"tradiciones_textuales":4},"sources":{"fuentes":2,"certeza":3,"procedencia":1,"pendientes":1},"coverage":{"relaciones":4,"modelo":4}}}});
const GOSPEL_PINS={
 MATEO:{kind:"book",sha:"8f2536ba3ade8ea62311c35a2e84a0ffedd2f55ab25af63ad0939e1f1812c651",bytes:317382,sections:54,version:"1.2.0",file:"SN_MATEO_recurso_maestro_v1_2.md",previousStructure:"a3b3accd5df77ee31fb0eb38bdcb98861f1377f8d7df52a9a950b8a4a30bd683",currentStructure:"9833b3ae52b56eda1879f992344a1f072e6b02d17a1fa040ca62647af1abfc3c",topics:{overview:16,people:5,chronology:7,literature:5,context:10,languages:6,sources:8,coverage:3},categories:{
  overview:{metadatos:1,resena:1,identificacion:2,autoria_datacion:8,reservas:4},people:{personajes:2,genealogias:3},chronology:{periodo:2,geografia:2,cronologia:3},literature:{capitulos:5},context:{historico:4,arqueologia:2,teologia:2,pactos:2},languages:{linguistica:3,manuscritos:3},sources:{pendientes:3,certeza:3,fuentes:2},coverage:{relaciones:3}},
 required:{overview:["identificacion","autoria_datacion"],people:["personajes","genealogias"],chronology:["periodo","geografia","cronologia"],literature:["capitulos"],context:["historico","arqueologia","teologia","pactos"],languages:["linguistica","manuscritos"],sources:["certeza","fuentes","pendientes"],coverage:["relaciones"]}},
 MARCOS:{kind:"book",sha:"70ff3deda638ac0e57ce76280db36aca2036e159724b617c2b6a90f40eadc783",bytes:256747,sections:54,version:"1.2.1",file:"SN_MARCOS_recurso_maestro_v1_2_1.md",previousStructure:"6e3d467bb4d2dbd3ebb4a406e59d8caaefe3383a03f94c152db345b7529a0972",currentStructure:"3dc2e1d73af9db36950969894f160e9f1c7f6f175401a0c6a20e427c4937fee3",topics:{overview:16,people:4,chronology:7,literature:4,context:11,languages:6,sources:8,coverage:4},categories:{
  overview:{metadatos:1,resena:1,identificacion:2,autoria_datacion:8,reservas:4},people:{personajes:2,genealogias:2},chronology:{periodo:2,geografia:2,cronologia:3},literature:{capitulos:4},context:{historico:5,arqueologia:2,teologia:2,pactos:2},languages:{linguistica:3,manuscritos:3},sources:{pendientes:3,certeza:3,fuentes:2},coverage:{relaciones:3,otras:1}},
 required:{overview:["identificacion","autoria_datacion"],people:["personajes","genealogias"],chronology:["periodo","geografia","cronologia"],literature:["capitulos"],context:["historico","arqueologia","teologia","pactos"],languages:["linguistica","manuscritos"],sources:["certeza","fuentes","pendientes"],coverage:["relaciones"]}},
 JUAN:{kind:"book",sha:"a8ccfc01992999bfc08d251e09077455ba67e758c312020db6914582155c9216",bytes:336849,sections:56,version:"1.2.0",file:"SN_JUAN_recurso_maestro_v1_2.md",previousStructure:"ffc82fc2ecab6cc2e32886eadc0210f2b6a1c7840ef827e9ac0fae084ac2a0bc",currentStructure:"5c1087050f4eb9b04677b549a7e19a1e89871494c9f1b37037acd74a8999bf58",topics:{overview:16,people:4,chronology:7,literature:4,context:13,languages:6,sources:8,coverage:4},categories:{
  overview:{metadatos:1,resena:1,identificacion:2,autoria_datacion:8,reservas:4},people:{personajes:2,genealogias:2},chronology:{periodo:2,geografia:2,cronologia:3},literature:{capitulos:4},context:{historico:7,arqueologia:2,teologia:2,pactos:2},languages:{linguistica:3,manuscritos:3},sources:{pendientes:3,certeza:3,fuentes:2},coverage:{relaciones:4}},
 required:{overview:["identificacion","autoria_datacion"],people:["personajes","genealogias"],chronology:["periodo","geografia","cronologia"],literature:["capitulos"],context:["historico","arqueologia","teologia","pactos"],languages:["linguistica","manuscritos"],sources:["certeza","fuentes","pendientes"],coverage:["relaciones"]}},
 EVANGELIOS:{kind:"block",sha:"75f105f7b290ce10e8a2e1020d47c3d7fdaff4f97125f72885eaf91012d56537",bytes:151616,sections:55,version:"1.2.1",file:"SN_EVANGELIOS_recurso_maestro_v1_2_1.md",previousStructure:"c4b394d090fb49dd92ebbb804ac2a0f73750d706297a2fccd34e451858403933",currentStructure:"77fbd107d8c3c7505ae3bad2107fea89ed56ef09c16734b0acd5b10b3042a3ee",topics:{overview:14,people:4,chronology:4,literature:10,context:5,languages:8,sources:7,coverage:10},categories:{
  overview:{identificacion:5,autoria_datacion:4,reservas:5},people:{continuidad:4},chronology:{periodo:2,geografia:2},literature:{continuidad:2,funcion:3,motivos:5},context:{teologia:2,entorno_evidencias:3},languages:{lengua_compartida:4,tradiciones_textuales:4},sources:{fuentes:2,certeza:3,procedencia:2},coverage:{otras:2,relaciones:4,modelo:4}},
 required:{overview:["identificacion","autoria_datacion","reservas"],people:["continuidad"],chronology:["periodo","geografia"],literature:["funcion","continuidad","motivos"],context:["teologia","entorno_evidencias"],languages:["lengua_compartida","tradiciones_textuales"],sources:["certeza","fuentes","procedencia"],coverage:["relaciones"]}}
};
const ACTS_PINS={"HECHOS":{"kind":"book","sha":"435437c0b3d081e7804aa5efee201a96184513ee26f7415120e8f4eda099ff5e","bytes":374671,"sections":57,"version":"1.2.1","file":"SN_HECHOS_recurso_maestro_v1_2_1.md","previousStructure":"625bdb407ed41a0dcb1ab2af19c6809ab41543ccbebe0a9e85814cc64dabc7ff","currentStructure":"9dca742427637df3a226a3cd46eed2b99027b954255d663cc4c1c3bcabab19ab","topics":{"overview":16,"people":4,"chronology":7,"literature":4,"context":12,"languages":6,"sources":8,"coverage":6},"categories":{"overview":{"metadatos":1,"resena":1,"identificacion":2,"autoria_datacion":8,"reservas":4},"people":{"personajes":2,"genealogias":2},"chronology":{"periodo":2,"geografia":2,"cronologia":3},"literature":{"capitulos":4},"context":{"historico":6,"arqueologia":2,"teologia":2,"pactos":2},"languages":{"linguistica":3,"manuscritos":3},"sources":{"pendientes":3,"certeza":3,"fuentes":2},"coverage":{"relaciones":5,"otras":1}},"required":{"overview":["identificacion","autoria_datacion"],"people":["personajes","genealogias"],"chronology":["periodo","geografia","cronologia"],"literature":["capitulos"],"context":["historico","arqueologia","teologia","pactos"],"languages":["linguistica","manuscritos"],"sources":["certeza","fuentes","pendientes"],"coverage":["relaciones"]}}};
const IDS=new Set(["GENESIS","EXODO","LEVITICO","NUMEROS","DEUTERONOMIO","PENTATEUCO","JOSUE","JUECES","RUT","1_SAMUEL","2_SAMUEL","1_REYES","2_REYES","1_CRONICAS","2_CRONICAS","ESDRAS","NEHEMIAS","ESTER","HISTORICOS","JOB","SALMOS","PROVERBIOS","ECLESIASTES","CANTAR_DE_LOS_CANTARES","POETICOS_SAPIENCIALES","LUCAS",...Object.keys(MAJOR_PINS),...Object.keys(MINOR_PINS),...Object.keys(GOSPEL_PINS),...Object.keys(ACTS_PINS)]);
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
 const minor=MINOR_PINS[id];
 if(minor&&(q.kind!==minor.kind||q.source_sha256!==minor.sha||q.source_bytes!==minor.bytes||q.sections_total!==minor.sections||q.sections_returned!==minor.topics[topic]||q.source_version!==minor.version||q.conservation_evidence!=="W3.3F.4.4"||q.documentary_overlay?.original_metadata_preserved!==true||q.documentary_overlay?.source_sha256!==minor.sha||q.documentary_overlay?.identity!==id||q.documentary_overlay?.catalog_hold_preserved!==minor.hold||q.documentary_overlay?.heading_family!==minor.family||q.observed_version.length!==1||q.observed_version[0]!==minor.header))throw Error("minor_provenance_pin");
 if(minor){const actual={};for(const x of q.sections)actual[x.category]=(actual[x.category]||0)+1;const expected=minor.categories[topic];if(Object.keys(actual).length!==Object.keys(expected).length||Object.keys(expected).some(k=>actual[k]!==expected[k]))throw Error("minor_category_pin");}
 const gospel=GOSPEL_PINS[id];
 const acts=ACTS_PINS[id];
 if(gospel&&(q.kind!==gospel.kind||q.source_sha256!==gospel.sha||q.source_bytes!==gospel.bytes||q.sections_total!==gospel.sections||q.sections_returned!==gospel.topics[topic]||q.source_version!==gospel.version||q.source_name!==gospel.file||q.conservation_evidence!=="W3.3F.5.2/W3.3F.5.3.1"||q.catalog_state?.startsWith("revisado_rd")!==true||q.observed_version.length!==1||q.observed_version[0]!==gospel.version||q.current_structure_sha256!==gospel.currentStructure||q.previous_structure_sha256!==gospel.previousStructure||q.adapter_version!=="w3.3a.1"))throw Error("gospel_provenance_pin");
 if(gospel){const actual={};for(const x of q.sections)actual[x.category]=(actual[x.category]||0)+1;const expected=gospel.categories[topic];if(Object.keys(actual).length!==Object.keys(expected).length||Object.keys(expected).some(k=>actual[k]!==expected[k]))throw Error("gospel_category_pin");}
 if(acts&&(q.kind!==acts.kind||q.source_sha256!==acts.sha||q.source_bytes!==acts.bytes||q.sections_total!==acts.sections||q.sections_returned!==acts.topics[topic]||q.source_version!==acts.version||q.source_name!==acts.file||q.conservation_evidence!=="W3.3F.6.4"||q.catalog_state?.startsWith("revisado_rd")!==true||q.observed_version.length!==1||q.observed_version[0]!==acts.version||q.current_structure_sha256!==acts.currentStructure||q.previous_structure_sha256!==acts.previousStructure||q.adapter_version!=="w3.3a.1"||q.rd_pending_preserved!==28||q.exp_eligible!==false))throw Error("acts_provenance_pin");
 if(acts){const actual={};for(const x of q.sections)actual[x.category]=(actual[x.category]||0)+1;const expected=acts.categories[topic];if(Object.keys(actual).length!==Object.keys(expected).length||Object.keys(expected).some(k=>actual[k]!==expected[k]))throw Error("acts_category_pin");}
 let end=0,last=0,lastLine=0;
 for(const x of q.sections){
  if(!Object.hasOwn(config.categories,x.category)||typeof x.markdown!=="string"||typeof x.title_raw!=="string"||!Number.isSafeInteger(x.id)||x.id<=last||x.id>q.sections_total||!Number.isSafeInteger(x.byte_start)||!Number.isSafeInteger(x.byte_end)||x.byte_start<end||x.byte_end<=x.byte_start||x.byte_end>q.source_bytes||!Number.isSafeInteger(x.line_start)||!Number.isSafeInteger(x.line_end)||x.line_start<=lastLine||x.line_end<x.line_start||enc.encode(x.markdown).length!==x.byte_end-x.byte_start||!HEX.test(x.sha256)||await digest(x.markdown,crypto)!==x.sha256)throw Error("invalid_source_slice");
  end=x.byte_end;last=x.id;lastLine=x.line_end;
 }
 if(topic!=="overview"&&!["book","block"].includes(q.kind))throw Error("invalid_kind");
 const required=acts?acts.required[topic]:gospel?gospel.required[topic]:minor?Object.keys(minor.categories[topic]):config.required(q);for(const tag of required)if(!q.sections.some(x=>x.category===tag))throw Error("missing_category");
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
 info.append(make(doc,"p","Documento: "+q.source_name+" · Versión documental "+q.source_version),make(doc,"p","Encabezado original: "+(q.observed_version.join(", ")||"No consta")+" · "+q.sections_returned+" secciones consultadas de "+q.sections_total),make(doc,"p","Consulta documental privada. Se recuperan fragmentos del original y se comprueba su integridad de bytes; esto no valida la exactitud histórica, las interpretaciones ni las referencias bíblicas."));
 if(q.documentary_overlay?.catalog_hold_preserved)info.append(make(doc,"p","Reserva de metadatos vigente: la versión documental aceptada y el encabezado original se conservan por separado.","master-warning"));
 if(MINOR_PINS[q.identity]?.family==="alternate_book_22"&&topic==="people")info.append(make(doc,"p","El original organiza personajes, pueblos y colectivos sin un apartado independiente de genealogías."));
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
  try{const q=await request(client,id,owner,valid,root.fetch,root.crypto,topic);if(!valid())return;display(doc,area,q,topic);loaded=true;button.textContent=config.hide;status.textContent="Fragmentos originales recuperados; integridad comprobada. No implica validación semántica."}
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
const api={IDS,MAJOR_PINS,MINOR_PINS,GOSPEL_PINS,ACTS_PINS,categories,peopleCategories,chronologyCategories,literatureCategories,contextCategories,languagesCategories,sourcesCategories,coverageCategories,topics,digest,validate,request,cells,renderMarkdown,display,attach,attachIntegrated};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.SNPPrivateOverview=api;
})(typeof window!=="undefined"?window:globalThis);
