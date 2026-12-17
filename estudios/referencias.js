// Canon protestante, orden de libros y capítulos según numeración habitual de RV1909.
// Los pasajes se registran por investigación; status: preliminary | analyzed.
// No añadir conexiones como analyzed hasta justificar su fundamento y sus límites.
// Los rangos se sitúan por el versículo inicial. No representa un corpus de versículos.
// Para capítulos completos se utiliza el versículo inicial.
export const books = [
  [
    "Gn",
    "Génesis",
    50
  ],
  [
    "Ex",
    "Éxodo",
    40
  ],
  [
    "Lv",
    "Levítico",
    27
  ],
  [
    "Nm",
    "Números",
    36
  ],
  [
    "Dt",
    "Deuteronomio",
    34
  ],
  [
    "Jos",
    "Josué",
    24
  ],
  [
    "Jue",
    "Jueces",
    21
  ],
  [
    "Rt",
    "Rut",
    4
  ],
  [
    "1 S",
    "1 Samuel",
    31
  ],
  [
    "2 S",
    "2 Samuel",
    24
  ],
  [
    "1 R",
    "1 Reyes",
    22
  ],
  [
    "2 R",
    "2 Reyes",
    25
  ],
  [
    "1 Cr",
    "1 Crónicas",
    29
  ],
  [
    "2 Cr",
    "2 Crónicas",
    36
  ],
  [
    "Esd",
    "Esdras",
    10
  ],
  [
    "Neh",
    "Nehemías",
    13
  ],
  [
    "Est",
    "Ester",
    10
  ],
  [
    "Job",
    "Job",
    42
  ],
  [
    "Sal",
    "Salmos",
    150
  ],
  [
    "Pr",
    "Proverbios",
    31
  ],
  [
    "Ec",
    "Eclesiastés",
    12
  ],
  [
    "Cnt",
    "Cantares",
    8
  ],
  [
    "Is",
    "Isaías",
    66
  ],
  [
    "Jer",
    "Jeremías",
    52
  ],
  [
    "Lm",
    "Lamentaciones",
    5
  ],
  [
    "Ez",
    "Ezequiel",
    48
  ],
  [
    "Dn",
    "Daniel",
    12
  ],
  [
    "Os",
    "Oseas",
    14
  ],
  [
    "Jl",
    "Joel",
    3
  ],
  [
    "Am",
    "Amós",
    9
  ],
  [
    "Abd",
    "Abdías",
    1
  ],
  [
    "Jon",
    "Jonás",
    4
  ],
  [
    "Mi",
    "Miqueas",
    7
  ],
  [
    "Nah",
    "Nahúm",
    3
  ],
  [
    "Hab",
    "Habacuc",
    3
  ],
  [
    "Sof",
    "Sofonías",
    3
  ],
  [
    "Hag",
    "Hageo",
    2
  ],
  [
    "Zac",
    "Zacarías",
    14
  ],
  [
    "Mal",
    "Malaquías",
    4
  ],
  [
    "Mt",
    "Mateo",
    28
  ],
  [
    "Mr",
    "Marcos",
    16
  ],
  [
    "Lc",
    "Lucas",
    24
  ],
  [
    "Jn",
    "Juan",
    21
  ],
  [
    "Hch",
    "Hechos",
    28
  ],
  [
    "Ro",
    "Romanos",
    16
  ],
  [
    "1 Co",
    "1 Corintios",
    16
  ],
  [
    "2 Co",
    "2 Corintios",
    13
  ],
  [
    "Gá",
    "Gálatas",
    6
  ],
  [
    "Ef",
    "Efesios",
    6
  ],
  [
    "Fil",
    "Filipenses",
    4
  ],
  [
    "Col",
    "Colosenses",
    4
  ],
  [
    "1 Ts",
    "1 Tesalonicenses",
    5
  ],
  [
    "2 Ts",
    "2 Tesalonicenses",
    3
  ],
  [
    "1 Ti",
    "1 Timoteo",
    6
  ],
  [
    "2 Ti",
    "2 Timoteo",
    4
  ],
  [
    "Tit",
    "Tito",
    3
  ],
  [
    "Flm",
    "Filemón",
    1
  ],
  [
    "He",
    "Hebreos",
    13
  ],
  [
    "Stg",
    "Santiago",
    5
  ],
  [
    "1 P",
    "1 Pedro",
    5
  ],
  [
    "2 P",
    "2 Pedro",
    3
  ],
  [
    "1 Jn",
    "1 Juan",
    5
  ],
  [
    "2 Jn",
    "2 Juan",
    1
  ],
  [
    "3 Jn",
    "3 Juan",
    1
  ],
  [
    "Jud",
    "Judas",
    1
  ],
  [
    "Ap",
    "Apocalipsis",
    22
  ]
];
// nature describe la relación; role distingue textos centrales de complementarios.
// chapterUrl enlaza a una edición autorizada. support y text son opcionales y requieren fuente verificable.
export const references = [
  {
    "id": "SN-001-R01",
    "study": "SN-001",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "Dt",
      "chapter": 14,
      "verse": 1,
      "chapterVerses": 29,
      "label": "Deuteronomio 14:1",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU14.htm",
      "role": "complementary"
    },
    "reason": "Deuteronomio 14:1 prohíbe incisiones y calvicie por el muerto; el versículo 2, registrado como contexto analizado, fundamenta la separación en la identidad de Israel como pueblo santo y elegido. El paralelo directo con Levítico 19:28 es temático; las raíces hebreas de la sajadura son distintas.",
    "limit": "Deuteronomio 14:1 usa גדד, mientras Levítico 19:28 usa שרט y añade כתבת קעקע. El pasaje confirma el contexto de duelo de las prácticas descritas en Deuteronomio, pero no define por sí solo la marca de Levítico 19:28 ni los tatuajes contemporáneos.",
    "section": "biblical",
    "nature": "Paralelismo temático sobre prácticas corporales de duelo y santidad"
  },
  {
    "id": "SN-001-R02",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "Mt",
      "chapter": 5,
      "verse": 17,
      "chapterVerses": 48,
      "label": "Mateo 5:17-20",
      "chapterUrl": "https://ebible.org/spaRV1909/MAT05.htm",
      "role": "complementary",
      "endVerse": 20
    },
    "reason": "Jesús contrapone abolir y cumplir la Ley y los Profetas; afirma su autoridad y exige justicia.",
    "limit": "No determina por sí solo la vigencia jurídica de cada disposición mosaica.",
    "section": "hermeneutics",
    "nature": "Relación entre Ley mosaica, nuevo pacto y responsabilidad moral"
  },
  {
    "id": "SN-001-R03",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "Hch",
      "chapter": 15,
      "verse": 1,
      "chapterVerses": 41,
      "label": "Hechos 15:1-29",
      "chapterUrl": "https://ebible.org/spaRV1909/ACT15.htm",
      "role": "complementary",
      "endVerse": 29
    },
    "reason": "La controversia sobre circuncisión y observancia mosaica para salvarse se resuelve sin imponer la totalidad de la Ley a los gentiles.",
    "limit": "Las abstenciones apostólicas no agotan la moral cristiana ni autorizan automáticamente los tatuajes.",
    "section": "hermeneutics",
    "nature": "Relación entre Ley mosaica, nuevo pacto y responsabilidad moral"
  },
  {
    "id": "SN-001-R04",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "Ro",
      "chapter": 14,
      "verse": 1,
      "chapterVerses": 23,
      "label": "Romanos 14:1-23",
      "chapterUrl": "https://ebible.org/spaRV1909/ROM14.htm",
      "role": "complementary",
      "endVerse": 23
    },
    "reason": "Acogida, convicción ante Dios, amor y edificación en cuestiones discutidas.",
    "limit": "Debe justificarse que la práctica concreta admite diversidad de conciencia; no legitima el pecado.",
    "section": "hermeneutics",
    "nature": "Libertad, conciencia, autodominio y responsabilidad"
  },
  {
    "id": "SN-001-R05",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "1 Co",
      "chapter": 6,
      "verse": 12,
      "chapterVerses": 20,
      "label": "1 Corintios 6:12-20",
      "chapterUrl": "https://ebible.org/spaRV1909/1CO06.htm",
      "role": "complementary",
      "endVerse": 20
    },
    "reason": "Licitud limitada por provecho, autodominio y pertenencia corporal a Cristo; unidad examinada íntegramente.",
    "limit": "El contexto inmediato es la inmoralidad sexual; no identifica tatuaje con ella.",
    "section": "hermeneutics",
    "nature": "Libertad, conciencia, autodominio y responsabilidad"
  },
  {
    "id": "SN-001-R06",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "1 Co",
      "chapter": 10,
      "verse": 23,
      "chapterVerses": 33,
      "label": "1 Corintios 10:23-33",
      "chapterUrl": "https://ebible.org/spaRV1909/1CO10.htm",
      "role": "complementary",
      "endVerse": 33
    },
    "reason": "Conveniencia, edificación, conciencia y gloria de Dios.",
    "limit": "La aplicación al tatuaje es inferencial; no permite toda conducta.",
    "section": "hermeneutics",
    "nature": "Libertad, conciencia, autodominio y responsabilidad"
  },
  {
    "id": "SN-001-R07",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "Gá",
      "chapter": 5,
      "verse": 13,
      "chapterVerses": 26,
      "label": "Gálatas 5:13-26",
      "chapterUrl": "https://ebible.org/spaRV1909/GAL05.htm",
      "role": "complementary",
      "endVerse": 26
    },
    "reason": "Libertad responsable al servicio del amor y vida según el Espíritu.",
    "limit": "No equivale a autorización explícita; carne no significa piel en este contraste.",
    "section": "hermeneutics",
    "nature": "Libertad, conciencia, autodominio y responsabilidad"
  },
  {
    "id": "SN-001-R08",
    "study": "SN-001",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "Lv",
      "chapter": 21,
      "verse": 5,
      "chapterVerses": 24,
      "label": "Levítico 21:5",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV21.htm",
      "role": "complementary"
    },
    "reason": "Repite para los sacerdotes la prohibición de realizar incisiones en la carne y utiliza la misma familia léxica שרט (H8295/H8296), junto con el término בשר.",
    "limit": "Levítico 21:5 no repite la cláusula כְּתֹבֶת קַעֲקַע ni expresa en el texto masorético «por un muerto» en la cláusula de las incisiones. No demuestra por sí solo la finalidad histórica de la segunda cláusula de Levítico 19:28.",
    "section": "biblical",
    "nature": "Paralelismo léxico y aplicación sacerdotal de la prohibición de sajaduras"
  },
  {
    "id": "SN-001-R09",
    "study": "SN-001",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 14,
      "verse": 1,
      "chapterVerses": 29,
      "label": "Deuteronomio 14:1",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU14.htm",
      "role": "complementary"
    },
    "to": {
      "book": "1 R",
      "chapter": 18,
      "verse": 28,
      "chapterVerses": 46,
      "label": "1 Reyes 18:28",
      "chapterUrl": "https://ebible.org/spaRV1909/1KI18.htm",
      "role": "complementary"
    },
    "reason": "Ambos pasajes emplean גדד (H1413) para incisiones; Dt 14:1 las prohíbe por un muerto y 1 R 18:28 las describe como costumbre cultual de los profetas de Baal.",
    "limit": "Coincidencia léxica con contextos diferentes; ninguno de los dos pasajes contiene כתבת קעקע.",
    "section": "biblical",
    "nature": "Paralelismo léxico directo con contraste funerario y cultual"
  },
  {
    "id": "SN-001-R10",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "1 Co",
      "chapter": 3,
      "verse": 16,
      "chapterVerses": 23,
      "label": "1 Corintios 3:16-17",
      "chapterUrl": "https://ebible.org/spaRV1909/1CO03.htm",
      "role": "complementary",
      "endVerse": 17
    },
    "reason": "La comunidad es templo de Dios; se advierte contra su corrupción o destrucción.",
    "limit": "No identifica la inscripción corporal con destruir el templo.",
    "section": "hermeneutics",
    "nature": "Principio teológico complementario"
  },
  {
    "id": "SN-001-R11",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "Ro",
      "chapter": 12,
      "verse": 1,
      "chapterVerses": 21,
      "label": "Romanos 12:1",
      "chapterUrl": "https://ebible.org/spaRV1909/ROM12.htm",
      "role": "complementary"
    },
    "reason": "Consagración de los cuerpos como sacrificio vivo.",
    "limit": "No establece requisitos de apariencia física equivalentes a los sacrificios animales.",
    "section": "hermeneutics",
    "nature": "Principio teológico complementario"
  },
  {
    "id": "SN-001-R12",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "2 Co",
      "chapter": 6,
      "verse": 16,
      "chapterVerses": 18,
      "label": "2 Corintios 6:16",
      "chapterUrl": "https://ebible.org/spaRV1909/2CO06.htm",
      "role": "complementary"
    },
    "reason": "Incompatibilidad entre templo e ídolos.",
    "limit": "La aplicación requiere establecer adhesión idolátrica, no presumirla de una imagen.",
    "section": "hermeneutics",
    "nature": "Principio teológico complementario"
  },
  {
    "id": "SN-001-R13",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "1 Ts",
      "chapter": 5,
      "verse": 23,
      "chapterVerses": 28,
      "label": "1 Tesalonicenses 5:23",
      "chapterUrl": "https://ebible.org/spaRV1909/1TH05.htm",
      "role": "complementary"
    },
    "reason": "Petición de santificación integral.",
    "limit": "La condición irreprensible no equivale a ausencia de marcas físicas.",
    "section": "hermeneutics",
    "nature": "Principio teológico complementario"
  },
  {
    "id": "SN-001-R14",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "Ro",
      "chapter": 6,
      "verse": 14,
      "chapterVerses": 23,
      "label": "Romanos 6:14-15",
      "chapterUrl": "https://ebible.org/spaRV1909/ROM06.htm",
      "role": "complementary",
      "endVerse": 15
    },
    "reason": "El creyente no está bajo la Ley sino bajo la gracia, que no autoriza pecar.",
    "limit": "Debe demostrarse independientemente que tatuarse constituye pecado.",
    "section": "hermeneutics",
    "nature": "Relación entre Ley mosaica, nuevo pacto y responsabilidad moral"
  },
  {
    "id": "SN-001-R15",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "Ro",
      "chapter": 7,
      "verse": 4,
      "chapterVerses": 25,
      "label": "Romanos 7:4-6",
      "chapterUrl": "https://ebible.org/spaRV1909/ROM07.htm",
      "role": "complementary",
      "endVerse": 6
    },
    "reason": "Muerte a la Ley mediante Cristo, liberación y servicio en la novedad del Espíritu.",
    "limit": "No afirma que la Ley sea mala ni que desaparezca toda responsabilidad moral.",
    "section": "hermeneutics",
    "nature": "Relación entre Ley mosaica, nuevo pacto y responsabilidad moral"
  },
  {
    "id": "SN-001-R16",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "Ro",
      "chapter": 10,
      "verse": 4,
      "chapterVerses": 21,
      "label": "Romanos 10:4",
      "chapterUrl": "https://ebible.org/spaRV1909/ROM10.htm",
      "role": "complementary"
    },
    "reason": "Cristo como τέλος de la Ley para justicia del creyente.",
    "limit": "El contexto de justificación no determina por sí solo la aplicación de cada precepto.",
    "section": "hermeneutics",
    "nature": "Relación entre Ley mosaica, nuevo pacto y responsabilidad moral"
  },
  {
    "id": "SN-001-R17",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "Gá",
      "chapter": 3,
      "verse": 23,
      "chapterVerses": 29,
      "label": "Gálatas 3:23-25",
      "chapterUrl": "https://ebible.org/spaRV1909/GAL03.htm",
      "role": "complementary",
      "endVerse": 25
    },
    "reason": "La Ley cumple una función de custodia hasta Cristo; llegada la fe, ya no se permanece bajo el tutor.",
    "limit": "La metáfora no clasifica Levítico 19:28.",
    "section": "hermeneutics",
    "nature": "Relación entre Ley mosaica, nuevo pacto y responsabilidad moral"
  },
  {
    "id": "SN-001-R18",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "Gá",
      "chapter": 5,
      "verse": 1,
      "chapterVerses": 26,
      "label": "Gálatas 5:1-6",
      "chapterUrl": "https://ebible.org/spaRV1909/GAL05.htm",
      "role": "complementary",
      "endVerse": 6
    },
    "reason": "La búsqueda de justificación mediante la circuncisión compromete con toda la Ley; la fe actúa mediante el amor.",
    "limit": "No condena por sí misma toda modificación corporal ni toda obligación moral.",
    "section": "hermeneutics",
    "nature": "Relación entre Ley mosaica, nuevo pacto y responsabilidad moral"
  },
  {
    "id": "SN-001-R19",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "Col",
      "chapter": 2,
      "verse": 14,
      "chapterVerses": 23,
      "label": "Colosenses 2:14-17",
      "chapterUrl": "https://ebible.org/spaRV1909/COL02.htm",
      "role": "complementary",
      "endVerse": 17
    },
    "reason": "Cancelación de deuda y rechazo del juicio por alimentos y calendario religioso; sombra y realidad en Cristo.",
    "limit": "No identifica expresamente Levítico 19:28 con las disposiciones enumeradas.",
    "section": "hermeneutics",
    "nature": "Relación entre Ley mosaica, nuevo pacto y responsabilidad moral"
  },
  {
    "id": "SN-001-R20",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "He",
      "chapter": 8,
      "verse": 6,
      "chapterVerses": 13,
      "label": "Hebreos 8:6-13",
      "chapterUrl": "https://ebible.org/spaRV1909/HEB08.htm",
      "role": "complementary",
      "endVerse": 13
    },
    "reason": "Cristo media un pacto mejor; el primero se hace anticuado y las leyes divinas se interiorizan.",
    "limit": "No clasifica ni deroga expresamente la prohibición particular de marcas corporales.",
    "section": "hermeneutics",
    "nature": "Relación entre Ley mosaica, nuevo pacto y responsabilidad moral"
  },
  {
    "id": "SN-001-R21",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "Ro",
      "chapter": 3,
      "verse": 31,
      "chapterVerses": 31,
      "label": "Romanos 3:31",
      "chapterUrl": "https://ebible.org/spaRV1909/ROM03.htm",
      "role": "complementary"
    },
    "reason": "Pablo rechaza invalidar la Ley mediante la fe.",
    "limit": "Confirmar la Ley no establece continuidad jurídica idéntica de cada mandamiento.",
    "section": "hermeneutics",
    "nature": "Relación entre Ley mosaica, nuevo pacto y responsabilidad moral"
  },
  {
    "id": "SN-001-R22",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "Ro",
      "chapter": 13,
      "verse": 8,
      "chapterVerses": 14,
      "label": "Romanos 13:8-10",
      "chapterUrl": "https://ebible.org/spaRV1909/ROM13.htm",
      "role": "complementary",
      "endVerse": 10
    },
    "reason": "El amor cumple la Ley y recapitula mandamientos morales.",
    "limit": "El amor al prójimo no agota toda la santidad personal ni autoriza automáticamente una práctica.",
    "section": "hermeneutics",
    "nature": "Relación entre Ley mosaica, nuevo pacto y responsabilidad moral"
  },
  {
    "id": "SN-001-R23",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "1 Co",
      "chapter": 9,
      "verse": 20,
      "chapterVerses": 27,
      "label": "1 Corintios 9:20-21",
      "chapterUrl": "https://ebible.org/spaRV1909/1CO09.htm",
      "role": "complementary",
      "endVerse": 21
    },
    "reason": "Pablo distingue estar bajo la Ley mosaica de estar sujeto a Cristo, sin quedar sin ley de Dios.",
    "limit": "La relación con Cristo orienta la evaluación, sin mencionar los tatuajes.",
    "section": "hermeneutics",
    "nature": "Relación entre Ley mosaica, nuevo pacto y responsabilidad moral"
  },
  {
    "id": "SN-001-R24",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "He",
      "chapter": 7,
      "verse": 11,
      "chapterVerses": 28,
      "label": "Hebreos 7:11-19",
      "chapterUrl": "https://ebible.org/spaRV1909/HEB07.htm",
      "role": "complementary",
      "endVerse": 19
    },
    "reason": "El cambio de sacerdocio exige cambio de ley y anulación de un mandamiento anterior en ese contexto.",
    "limit": "No extiende la anulación a todos los mandamientos.",
    "section": "hermeneutics",
    "nature": "Relación entre Ley mosaica, nuevo pacto y responsabilidad moral"
  },
  {
    "id": "SN-001-R25",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "Ro",
      "chapter": 12,
      "verse": 2,
      "chapterVerses": 21,
      "label": "Romanos 12:2",
      "chapterUrl": "https://ebible.org/spaRV1909/ROM12.htm",
      "role": "complementary"
    },
    "reason": "Renovación mental y discernimiento frente a los patrones de la época.",
    "limit": "No prohíbe toda práctica cultural compartida.",
    "section": "hermeneutics",
    "nature": "Santidad, separación y discernimiento moral"
  },
  {
    "id": "SN-001-R26",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "1 Jn",
      "chapter": 2,
      "verse": 15,
      "chapterVerses": 29,
      "label": "1 Juan 2:15-17",
      "chapterUrl": "https://ebible.org/spaRV1909/1JN02.htm",
      "role": "complementary",
      "endVerse": 17
    },
    "reason": "Rechazo del amor al mundo caracterizado por deseos y jactancia.",
    "limit": "No atribuye esas motivaciones a toda persona tatuada.",
    "section": "hermeneutics",
    "nature": "Santidad, separación y discernimiento moral"
  },
  {
    "id": "SN-001-R27",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "1 P",
      "chapter": 1,
      "verse": 14,
      "chapterVerses": 25,
      "label": "1 Pedro 1:14-16",
      "chapterUrl": "https://ebible.org/spaRV1909/1PE01.htm",
      "role": "complementary",
      "endVerse": 16
    },
    "reason": "Santidad en toda conducta, fundada en la santidad divina.",
    "limit": "No reafirma expresamente Lv 19:28 ni todas las disposiciones levíticas.",
    "section": "hermeneutics",
    "nature": "Santidad, separación y discernimiento moral"
  },
  {
    "id": "SN-001-R28",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "2 Co",
      "chapter": 6,
      "verse": 14,
      "chapterVerses": 18,
      "label": "2 Corintios 6:14-18",
      "chapterUrl": "https://ebible.org/spaRV1909/2CO06.htm",
      "role": "complementary",
      "endVerse": 18
    },
    "reason": "Separación de alianzas incompatibles con Cristo e idolatría.",
    "limit": "No equipara toda marca corporal con idolatría.",
    "section": "hermeneutics",
    "nature": "Santidad, separación y discernimiento moral"
  },
  {
    "id": "SN-001-R29",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "2 Co",
      "chapter": 7,
      "verse": 1,
      "chapterVerses": 16,
      "label": "2 Corintios 7:1",
      "chapterUrl": "https://ebible.org/spaRV1909/2CO07.htm",
      "role": "complementary"
    },
    "reason": "Purificación de contaminación de carne y espíritu.",
    "limit": "No define toda modificación física como contaminación.",
    "section": "hermeneutics",
    "nature": "Santidad, separación y discernimiento moral"
  },
  {
    "id": "SN-001-R30",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "Stg",
      "chapter": 4,
      "verse": 4,
      "chapterVerses": 17,
      "label": "Santiago 4:4",
      "chapterUrl": "https://ebible.org/spaRV1909/JAS04.htm",
      "role": "complementary"
    },
    "reason": "La amistad con el mundo expresa infidelidad a Dios.",
    "limit": "La coincidencia cultural no prueba tal lealtad.",
    "section": "hermeneutics",
    "nature": "Santidad, separación y discernimiento moral"
  },
  {
    "id": "SN-001-R31",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "Ef",
      "chapter": 4,
      "verse": 17,
      "chapterVerses": 32,
      "label": "Efesios 4:17-24",
      "chapterUrl": "https://ebible.org/spaRV1909/EPH04.htm",
      "role": "complementary",
      "endVerse": 24
    },
    "reason": "Abandono de la antigua conducta, renovación y justicia.",
    "limit": "No ordena eliminar marcas corporales anteriores.",
    "section": "hermeneutics",
    "nature": "Santidad, separación y discernimiento moral"
  },
  {
    "id": "SN-001-R32",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "Ef",
      "chapter": 5,
      "verse": 8,
      "chapterVerses": 33,
      "label": "Efesios 5:8-11",
      "chapterUrl": "https://ebible.org/spaRV1909/EPH05.htm",
      "role": "complementary",
      "endVerse": 11
    },
    "reason": "Vivir como hijos de luz, discernir y rechazar obras de tinieblas.",
    "limit": "Debe probarse la relación moral con el acto concreto.",
    "section": "hermeneutics",
    "nature": "Santidad, separación y discernimiento moral"
  },
  {
    "id": "SN-001-R33",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "Col",
      "chapter": 3,
      "verse": 5,
      "chapterVerses": 25,
      "label": "Colosenses 3:5-10",
      "chapterUrl": "https://ebible.org/spaRV1909/COL03.htm",
      "role": "complementary",
      "endVerse": 10
    },
    "reason": "Abandono de vicios y renovación del nuevo hombre.",
    "limit": "No ordena lesionarse físicamente ni identifica todo tatuaje con un vicio.",
    "section": "hermeneutics",
    "nature": "Santidad, separación y discernimiento moral"
  },
  {
    "id": "SN-001-R34",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "1 Co",
      "chapter": 8,
      "verse": 1,
      "chapterVerses": 13,
      "label": "1 Corintios 8:1-13",
      "chapterUrl": "https://ebible.org/spaRV1909/1CO08.htm",
      "role": "complementary",
      "endVerse": 13
    },
    "reason": "El amor limita el ejercicio de la libertad para no herir la conciencia del hermano.",
    "limit": "No equipara todo desacuerdo a tropiezo ni permite idolatría.",
    "section": "hermeneutics",
    "nature": "Libertad, conciencia, autodominio y responsabilidad"
  },
  {
    "id": "SN-001-R35",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "1 P",
      "chapter": 2,
      "verse": 16,
      "chapterVerses": 25,
      "label": "1 Pedro 2:16",
      "chapterUrl": "https://ebible.org/spaRV1909/1PE02.htm",
      "role": "complementary"
    },
    "reason": "La libertad no debe encubrir la maldad; el creyente sirve a Dios.",
    "limit": "Debe establecerse independientemente si la conducta concreta es mala.",
    "section": "hermeneutics",
    "nature": "Libertad, conciencia, autodominio y responsabilidad"
  },
  {
    "id": "SN-001-R36",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "Stg",
      "chapter": 4,
      "verse": 17,
      "chapterVerses": 17,
      "label": "Santiago 4:17",
      "chapterUrl": "https://ebible.org/spaRV1909/JAS04.htm",
      "role": "complementary"
    },
    "reason": "Responsabilidad ante el bien conocido.",
    "limit": "No convierte preferencias personales en mandatos universales.",
    "section": "hermeneutics",
    "nature": "Libertad, conciencia, autodominio y responsabilidad"
  },
  {
    "id": "SN-001-R37",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "1 S",
      "chapter": 16,
      "verse": 7,
      "chapterVerses": 23,
      "label": "1 Samuel 16:7",
      "chapterUrl": "https://ebible.org/spaRV1909/1SA16.htm",
      "role": "complementary"
    },
    "reason": "Dios corrige el juicio de Samuel basado en apariencia y estatura; mira el corazón.",
    "limit": "No elimina la responsabilidad moral de las acciones externas.",
    "section": "hermeneutics",
    "nature": "Apariencia, modestia, carácter y juicio justo"
  },
  {
    "id": "SN-001-R38",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "1 Ti",
      "chapter": 2,
      "verse": 9,
      "chapterVerses": 15,
      "label": "1 Timoteo 2:9-10",
      "chapterUrl": "https://ebible.org/spaRV1909/1TI02.htm",
      "role": "complementary",
      "endVerse": 10
    },
    "reason": "Decoro, moderación, piedad y buenas obras frente a la ostentación.",
    "limit": "No menciona tatuajes ni demuestra una prohibición general de adornos.",
    "section": "hermeneutics",
    "nature": "Apariencia, modestia, carácter y juicio justo"
  },
  {
    "id": "SN-001-R39",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "1 P",
      "chapter": 3,
      "verse": 3,
      "chapterVerses": 22,
      "label": "1 Pedro 3:3-4",
      "chapterUrl": "https://ebible.org/spaRV1909/1PE03.htm",
      "role": "complementary",
      "endVerse": 4
    },
    "reason": "Prioridad del carácter interior sobre la ornamentación externa.",
    "limit": "La prioridad interior no autoriza cualquier conducta ni prohíbe todo adorno.",
    "section": "hermeneutics",
    "nature": "Apariencia, modestia, carácter y juicio justo"
  },
  {
    "id": "SN-001-R40",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "Mt",
      "chapter": 23,
      "verse": 25,
      "chapterVerses": 39,
      "label": "Mateo 23:25-28",
      "chapterUrl": "https://ebible.org/spaRV1909/MAT23.htm",
      "role": "complementary",
      "endVerse": 28
    },
    "reason": "Jesús denuncia la apariencia de justicia que oculta hipocresía e iniquidad.",
    "limit": "No identifica tatuaje ni ausencia de tatuaje con condición espiritual.",
    "section": "hermeneutics",
    "nature": "Apariencia, modestia, carácter y juicio justo"
  },
  {
    "id": "SN-001-R41",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "Col",
      "chapter": 2,
      "verse": 20,
      "chapterVerses": 23,
      "label": "Colosenses 2:20-23",
      "chapterUrl": "https://ebible.org/spaRV1909/COL02.htm",
      "role": "complementary",
      "endVerse": 23
    },
    "reason": "Crítica de preceptos humanos y trato severo del cuerpo con apariencia de sabiduría.",
    "limit": "No condena toda abstención ni permite calificar de humana una norma divina sin fundamento.",
    "section": "hermeneutics",
    "nature": "Apariencia, modestia, carácter y juicio justo"
  },
  {
    "id": "SN-001-R42",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Lv",
      "chapter": 19,
      "verse": 28,
      "chapterVerses": 37,
      "label": "Levítico 19:28",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "principal"
    },
    "to": {
      "book": "Jn",
      "chapter": 7,
      "verse": 24,
      "chapterVerses": 53,
      "label": "Juan 7:24",
      "chapterUrl": "https://ebible.org/spaRV1909/JHN07.htm",
      "role": "complementary"
    },
    "reason": "Jesús exige juicio justo en lugar de juicio por apariencia.",
    "limit": "No elimina el discernimiento moral de actos concretos.",
    "section": "hermeneutics",
    "nature": "Apariencia, modestia, carácter y juicio justo"
  },
  {
    "id": "SN-001-R43",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 14,
      "verse": 1,
      "chapterVerses": 29,
      "label": "Deuteronomio 14:1",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU14.htm",
      "role": "complementary"
    },
    "to": {
      "book": "Dt",
      "chapter": 14,
      "verse": 2,
      "chapterVerses": 29,
      "label": "Deuteronomio 14:2",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU14.htm",
      "role": "complementary"
    },
    "reason": "El versículo 2 fundamenta las disposiciones del versículo 1 en la identidad santa y elección de Israel; ya fue analizado en la investigación.",
    "limit": "Es una relación contextual dentro de la misma unidad, no una nueva prohibición de marcas corporales.",
    "section": "biblical",
    "nature": "Fundamento contextual de santidad"
  },
  {
    "id": "SN-001-R44",
    "study": "SN-001",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 14,
      "verse": 1,
      "chapterVerses": 29,
      "label": "Deuteronomio 14:1",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU14.htm",
      "role": "complementary"
    },
    "to": {
      "book": "Jer",
      "chapter": 16,
      "verse": 6,
      "chapterVerses": 21,
      "label": "Jeremías 16:6",
      "chapterUrl": "https://ebible.org/spaRV1909/JER16.htm",
      "role": "complementary"
    },
    "reason": "Comparte la raíz גדד (H1413) y las acciones corporales de duelo por los muertos; el texto profético anuncia que no se practicarán esas expresiones de luto.",
    "limit": "Describe la privación de ritos de duelo en un contexto de juicio; no reproduce la prohibición de tatuajes de Levítico 19:28.",
    "section": "historical",
    "nature": "Paralelismo léxico y funerario"
  },
  {
    "id": "SN-001-R45",
    "study": "SN-001",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 14,
      "verse": 1,
      "chapterVerses": 29,
      "label": "Deuteronomio 14:1",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU14.htm",
      "role": "complementary"
    },
    "to": {
      "book": "Jer",
      "chapter": 41,
      "verse": 5,
      "chapterVerses": 18,
      "label": "Jeremías 41:5",
      "chapterUrl": "https://ebible.org/spaRV1909/JER41.htm",
      "role": "complementary"
    },
    "reason": "Describe incisiones (גדד, H1413), barba rasurada y vestiduras rasgadas en hombres que llevan ofrendas a la casa de YHWH.",
    "limit": "Es una descripción narrativa de señales de aflicción; el versículo no formula un mandato ni explicita por quién guardaban duelo.",
    "section": "historical",
    "nature": "Paralelismo léxico y prácticas de aflicción"
  },
  {
    "id": "SN-001-R46",
    "study": "SN-001",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 14,
      "verse": 1,
      "chapterVerses": 29,
      "label": "Deuteronomio 14:1",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU14.htm",
      "role": "complementary"
    },
    "to": {
      "book": "Jer",
      "chapter": 47,
      "verse": 5,
      "chapterVerses": 7,
      "label": "Jeremías 47:5",
      "chapterUrl": "https://ebible.org/spaRV1909/JER47.htm",
      "role": "complementary"
    },
    "reason": "Comparte גדד (H1413) y la imagen de calvicie con las prácticas corporales de Deuteronomio 14:1, en un oráculo de calamidad contra los filisteos.",
    "limit": "El contexto profético no establece un rito funerario idéntico ni una prohibición de tatuajes.",
    "section": "historical",
    "nature": "Paralelismo léxico en contexto profético"
  },
  {
    "id": "SN-001-R47",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 14,
      "verse": 1,
      "chapterVerses": 29,
      "label": "Deuteronomio 14:1",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU14.htm",
      "role": "complementary"
    },
    "to": {
      "book": "Dt",
      "chapter": 21,
      "verse": 10,
      "chapterVerses": 23,
      "label": "Deuteronomio 21:10-14",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU21.htm",
      "role": "complementary",
      "endVerse": 14
    },
    "reason": "En la legislación sobre una cautiva, los versículos 12-13 disponen el rasurado de la cabeza y un mes de llanto por sus padres. El rango ya fue citado como contraste contextual.",
    "limit": "Una situación jurídica distinta; no autoriza incisiones ni anula la prohibición de Deuteronomio 14:1. No se atribuye análisis individual a todos los versículos del rango.",
    "section": "historical",
    "nature": "Contraste de prácticas corporales y duelo"
  },
  {
    "id": "SN-001-R48",
    "study": "SN-001",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "He",
      "chapter": 8,
      "verse": 8,
      "chapterVerses": 13,
      "label": "Hebreos 8:8-12",
      "chapterUrl": "https://ebible.org/spaRV1909/HEB08.htm",
      "role": "complementary",
      "endVerse": 12
    },
    "to": {
      "book": "Jer",
      "chapter": 31,
      "verse": 31,
      "chapterVerses": 40,
      "label": "Jeremías 31:31-34",
      "chapterUrl": "https://ebible.org/spaRV1909/JER31.htm",
      "role": "complementary",
      "endVerse": 34
    },
    "reason": "Hebreos 8:8-12 cita la promesa de un nuevo pacto de Jeremías, incluida la interiorización de la Ley y el perdón. La conexión ya fundamenta el análisis de Hebreos 8:6-13.",
    "limit": "La promesa y su cita no clasifican ni derogan expresamente Levítico 19:28. No se atribuye un cotejo completo de las versiones de Jeremías.",
    "section": "exegesis",
    "nature": "Cita bíblica explícita sobre el nuevo pacto"
  },
  {
    "id": "SN-001-R49",
    "study": "SN-001",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "1 P",
      "chapter": 1,
      "verse": 16,
      "chapterVerses": 25,
      "label": "1 Pedro 1:16",
      "chapterUrl": "https://ebible.org/spaRV1909/1PE01.htm",
      "role": "complementary"
    },
    "to": {
      "book": "Lv",
      "chapter": 11,
      "verse": 44,
      "chapterVerses": 47,
      "label": "Levítico 11:44-45",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV11.htm",
      "role": "complementary",
      "endVerse": 45
    },
    "reason": "Presenta la fórmula de santidad basada en la santidad de Dios, retomada en 1 Pedro 1:16; el contexto levítico incluye distinciones alimentarias y de pureza.",
    "limit": "La relación fundamenta el llamado a la santidad; no equivale a una reafirmación expresa de la prohibición de tatuajes. No se identifica de forma exclusiva la fuente de la cita de 1 Pedro.",
    "section": "exegesis",
    "nature": "Paralelo de la fórmula de santidad"
  },
  {
    "id": "SN-001-R50",
    "study": "SN-001",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "1 P",
      "chapter": 1,
      "verse": 16,
      "chapterVerses": 25,
      "label": "1 Pedro 1:16",
      "chapterUrl": "https://ebible.org/spaRV1909/1PE01.htm",
      "role": "complementary"
    },
    "to": {
      "book": "Lv",
      "chapter": 19,
      "verse": 2,
      "chapterVerses": 37,
      "label": "Levítico 19:2",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV19.htm",
      "role": "complementary"
    },
    "reason": "Presenta la exhortación a la santidad fundada en la santidad de Dios y enmarca el capítulo del pasaje principal.",
    "limit": "La relación fundamenta el llamado a la santidad; no equivale a una reafirmación expresa de la prohibición de tatuajes. No se identifica de forma exclusiva la fuente de la cita de 1 Pedro.",
    "section": "exegesis",
    "nature": "Paralelo de la fórmula de santidad"
  },
  {
    "id": "SN-001-R51",
    "study": "SN-001",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "1 P",
      "chapter": 1,
      "verse": 16,
      "chapterVerses": 25,
      "label": "1 Pedro 1:16",
      "chapterUrl": "https://ebible.org/spaRV1909/1PE01.htm",
      "role": "complementary"
    },
    "to": {
      "book": "Lv",
      "chapter": 20,
      "verse": 7,
      "chapterVerses": 27,
      "label": "Levítico 20:7",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV20.htm",
      "role": "complementary"
    },
    "reason": "Formula la exigencia de santificación del pueblo y su pertenencia a Dios; converge temáticamente con 1 Pedro 1:14-16.",
    "limit": "Es un paralelo temático, no la reproducción literal de la fórmula de 1 Pedro 1:16 ni una prohibición expresa de tatuajes.",
    "section": "exegesis",
    "nature": "Paralelo temático de santificación"
  },
  {
    "id": "SN-001-R52",
    "study": "SN-001",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "1 P",
      "chapter": 1,
      "verse": 16,
      "chapterVerses": 25,
      "label": "1 Pedro 1:16",
      "chapterUrl": "https://ebible.org/spaRV1909/1PE01.htm",
      "role": "complementary"
    },
    "to": {
      "book": "Lv",
      "chapter": 20,
      "verse": 26,
      "chapterVerses": 27,
      "label": "Levítico 20:26",
      "chapterUrl": "https://ebible.org/spaRV1909/LEV20.htm",
      "role": "complementary"
    },
    "reason": "Relaciona la santidad divina con la separación de Israel y su pertenencia a Dios; presenta una fórmula afín a 1 Pedro 1:16.",
    "limit": "La relación fundamenta el llamado a la santidad; no equivale a una reafirmación expresa de la prohibición de tatuajes. No se identifica de forma exclusiva la fuente de la cita de 1 Pedro.",
    "section": "exegesis",
    "nature": "Paralelo de santidad e identidad"
  },
  {
    "id": "SN-001-R53",
    "study": "SN-001",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 14,
      "verse": 1,
      "chapterVerses": 29,
      "label": "Deuteronomio 14:1",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU14.htm",
      "role": "complementary"
    },
    "to": {
      "book": "1 Ts",
      "chapter": 4,
      "verse": 13,
      "chapterVerses": 18,
      "label": "1 Tesalonicenses 4:13",
      "chapterUrl": "https://ebible.org/spaRV1909/1TH04.htm",
      "role": "complementary"
    },
    "reason": "El análisis de la aplicación del comentario de Guzik distingue el duelo cristiano con esperanza de las prácticas corporales de duelo examinadas en Deuteronomio.",
    "limit": "No prohíbe la tristeza, no regula incisiones o tatuajes y no es un paralelo léxico. Se conserva como contraste pastoral ya examinado.",
    "section": "hermeneutics",
    "nature": "Contraste hermenéutico sobre el duelo"
  },
  {
    "id": "SN-002-R01",
    "study": "SN-002",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "Dt",
      "chapter": 1,
      "verse": 41,
      "chapterVerses": 46,
      "label": "Deuteronomio 1:41",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU01.htm",
      "role": "complementary"
    },
    "reason": "Uso de כְּלִי en la expresión de equipo de guerra. Ilustra una acepción del término de Deuteronomio 22:5.",
    "limit": "El contexto de guerra de 1:41 no se explicita en 22:5; no determina el sentido exclusivo del precepto.",
    "section": "linguistic",
    "nature": "Paralelo léxico de כְּלִי"
  },
  {
    "id": "SN-002-R02",
    "study": "SN-002",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "Dt",
      "chapter": 22,
      "verse": 17,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:17",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "complementary"
    },
    "reason": "El sustantivo שִׂמְלָה designa una tela en la disposición sobre una controversia matrimonial.",
    "limit": "La coincidencia léxica no implica equivalencia jurídica ni identifica un diseño de ropa femenino o masculino.",
    "section": "linguistic",
    "nature": "Paralelo léxico de שִׂמְלָה"
  },
  {
    "id": "SN-002-R03",
    "study": "SN-002",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "Gn",
      "chapter": 3,
      "verse": 21,
      "chapterVerses": 24,
      "label": "Génesis 3:21",
      "chapterUrl": "https://ebible.org/spaRV1909/GEN03.htm",
      "role": "complementary"
    },
    "reason": "El relato aplica la misma categoría de túnicas de piel al hombre y a la mujer.",
    "limit": "No especifica el diseño ni elimina distinciones de vestimenta.",
    "section": "historical",
    "nature": "Categoría compartida de prendas"
  },
  {
    "id": "SN-002-R04",
    "study": "SN-002",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "Gn",
      "chapter": 37,
      "verse": 3,
      "chapterVerses": 36,
      "label": "Génesis 37:3",
      "chapterUrl": "https://ebible.org/spaRV1909/GEN37.htm",
      "role": "complementary"
    },
    "reason": "La túnica especial de José ilustra vestimenta masculina y posición familiar; se compara con la de Tamar.",
    "limit": "No identifica el diseño exacto ni determina la aplicación de Deuteronomio 22:5.",
    "section": "historical",
    "nature": "Vestimenta y posición social"
  },
  {
    "id": "SN-002-R05",
    "study": "SN-002",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Gn",
      "chapter": 37,
      "verse": 3,
      "chapterVerses": 36,
      "label": "Génesis 37:3",
      "chapterUrl": "https://ebible.org/spaRV1909/GEN37.htm",
      "role": "complementary"
    },
    "to": {
      "book": "2 S",
      "chapter": 13,
      "verse": 18,
      "chapterVerses": 39,
      "label": "2 Samuel 13:18",
      "chapterUrl": "https://ebible.org/spaRV1909/2SA13.htm",
      "role": "complementary"
    },
    "reason": "Ambos relatos emplean כְּתֹנֶת פַּסִּים, una denominación compartida de prenda especial.",
    "limit": "No prueba que las prendas tuvieran confección idéntica; no es paralelo léxico directo de Deuteronomio 22:5.",
    "section": "historical",
    "nature": "Coincidencia de denominación textil"
  },
  {
    "id": "SN-002-R06",
    "study": "SN-002",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "Ex",
      "chapter": 28,
      "verse": 42,
      "chapterVerses": 43,
      "label": "Éxodo 28:42",
      "chapterUrl": "https://ebible.org/spaRV1909/EXO28.htm",
      "role": "complementary"
    },
    "reason": "Los sacerdotes reciben una prenda inferior de lino con finalidad específica de cobertura corporal.",
    "limit": "No corresponde automáticamente al pantalón exterior moderno ni establece una regla para toda la población.",
    "section": "historical",
    "nature": "Contraste de vestimenta y función ritual"
  },
  {
    "id": "SN-002-R07",
    "study": "SN-002",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "Gn",
      "chapter": 27,
      "verse": 3,
      "chapterVerses": 46,
      "label": "Génesis 27:3",
      "chapterUrl": "https://ebible.org/spaRV1909/GEN27.htm",
      "role": "complementary"
    },
    "reason": "El término kelí (H3627), en plural posesivo, designa equipo de caza especificado mediante el arco y la aljaba.",
    "limit": "No determina que Deuteronomio 22:5 se limite al uso de armas.",
    "section": "linguistic",
    "nature": "Paralelo léxico de kelí"
  },
  {
    "id": "SN-002-R08",
    "study": "SN-002",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "Dt",
      "chapter": 18,
      "verse": 12,
      "chapterVerses": 22,
      "label": "Deuteronomio 18:12",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU18.htm",
      "role": "complementary"
    },
    "reason": "La fórmula hebrea de rechazo divino comparte toavá (H8441) y la expresión de quien hace estas cosas; se refiere aquí a prácticas rituales prohibidas.",
    "limit": "La coincidencia de la fórmula no establece idéntica finalidad histórica en Deuteronomio 22:5.",
    "section": "linguistic",
    "nature": "Paralelo de fórmula de valoración"
  },
  {
    "id": "SN-002-R09",
    "study": "SN-002",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "Dt",
      "chapter": 25,
      "verse": 16,
      "chapterVerses": 19,
      "label": "Deuteronomio 25:16",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU25.htm",
      "role": "complementary"
    },
    "reason": "El segmento inicial de la fórmula hebrea coincide con Deuteronomio 22:5 y califica en este contexto la injusticia relacionada con pesos y medidas.",
    "limit": "Demuestra que la fórmula no es exclusiva de normas rituales; no determina por sí sola la finalidad del precepto sobre vestimenta.",
    "section": "linguistic",
    "nature": "Paralelo textual de fórmula de valoración"
  },
  {
    "id": "SN-002-R10",
    "study": "SN-002",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "Gn",
      "chapter": 1,
      "verse": 27,
      "chapterVerses": 31,
      "label": "Génesis 1:27",
      "chapterUrl": "https://ebible.org/spaRV1909/GEN01.htm",
      "role": "complementary"
    },
    "reason": "La creación de varón y mujer permite contrastar la interpretación que relaciona la prohibición con el orden de la creación.",
    "limit": "No contiene una clasificación de prendas ni establece que toda prenda compartida contradiga la distinción sexual.",
    "section": "exegesis",
    "nature": "Fundamento teológico de una interpretación"
  },
  {
    "id": "SN-002-R11",
    "study": "SN-002",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "Dt",
      "chapter": 22,
      "verse": 9,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:9-11",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "complementary",
      "endVerse": 11
    },
    "reason": "Las disposiciones sobre semillas, animales de tiro y tejidos permiten evaluar la hipótesis de separación de categorías en el contexto del capítulo.",
    "limit": "No explican expresamente la finalidad de 22:5 ni constituyen mandatos idénticos.",
    "section": "exegesis",
    "nature": "Contraste literario y temático"
  },
  {
    "id": "SN-002-R12",
    "study": "SN-002",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "Mt",
      "chapter": 5,
      "verse": 17,
      "chapterVerses": 48,
      "label": "Mateo 5:17-20",
      "chapterUrl": "https://ebible.org/spaRV1909/MAT05.htm",
      "role": "complementary",
      "endVerse": 20
    },
    "reason": "Cumplimiento de la Ley y los Profetas, autoridad y exigencia de justicia.",
    "limit": "No determina la vigencia jurídica particular de Dt 22:5.",
    "section": "hermeneutics",
    "nature": "Relación con la Ley y el nuevo pacto"
  },
  {
    "id": "SN-002-R13",
    "study": "SN-002",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "Hch",
      "chapter": 15,
      "verse": 1,
      "chapterVerses": 41,
      "label": "Hechos 15:1",
      "chapterUrl": "https://ebible.org/spaRV1909/ACT15.htm",
      "role": "complementary"
    },
    "reason": "Plantea la exigencia de circuncisión para la salvación.",
    "limit": "No se refiere directamente a la vestimenta.",
    "section": "hermeneutics",
    "nature": "Relación con la Ley y el nuevo pacto"
  },
  {
    "id": "SN-002-R14",
    "study": "SN-002",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "Hch",
      "chapter": 15,
      "verse": 5,
      "chapterVerses": 41,
      "label": "Hechos 15:5",
      "chapterUrl": "https://ebible.org/spaRV1909/ACT15.htm",
      "role": "complementary"
    },
    "reason": "Expresa la exigencia de guardar la Ley de Moisés en el debate sobre los gentiles.",
    "limit": "Es la postura debatida, no el dictamen apostólico.",
    "section": "hermeneutics",
    "nature": "Relación con la Ley y el nuevo pacto"
  },
  {
    "id": "SN-002-R15",
    "study": "SN-002",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "Hch",
      "chapter": 15,
      "verse": 10,
      "chapterVerses": 41,
      "label": "Hechos 15:10-11",
      "chapterUrl": "https://ebible.org/spaRV1909/ACT15.htm",
      "role": "complementary",
      "endVerse": 11
    },
    "reason": "Pedro contrapone la imposición del yugo y la salvación por gracia.",
    "limit": "No identifica cada norma mosaica como inaplicable.",
    "section": "hermeneutics",
    "nature": "Relación con la Ley y el nuevo pacto"
  },
  {
    "id": "SN-002-R16",
    "study": "SN-002",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "Hch",
      "chapter": 15,
      "verse": 19,
      "chapterVerses": 41,
      "label": "Hechos 15:19-21",
      "chapterUrl": "https://ebible.org/spaRV1909/ACT15.htm",
      "role": "complementary",
      "endVerse": 21
    },
    "reason": "Santiago propone abstenciones y menciona la lectura sabática de Moisés.",
    "limit": "No ordena expresamente una observancia mosaica progresiva.",
    "section": "hermeneutics",
    "nature": "Relación con la Ley y el nuevo pacto"
  },
  {
    "id": "SN-002-R17",
    "study": "SN-002",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "Hch",
      "chapter": 15,
      "verse": 28,
      "chapterVerses": 41,
      "label": "Hechos 15:28-29",
      "chapterUrl": "https://ebible.org/spaRV1909/ACT15.htm",
      "role": "complementary",
      "endVerse": 29
    },
    "reason": "La carta apostólica limita la carga sobre los gentiles a exigencias indicadas.",
    "limit": "No constituye una lista exhaustiva de moral ni deroga expresamente Dt 22:5.",
    "section": "hermeneutics",
    "nature": "Relación con la Ley y el nuevo pacto"
  },
  {
    "id": "SN-002-R18",
    "study": "SN-002",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "Ro",
      "chapter": 3,
      "verse": 31,
      "chapterVerses": 31,
      "label": "Romanos 3:31",
      "chapterUrl": "https://ebible.org/spaRV1909/ROM03.htm",
      "role": "complementary"
    },
    "reason": "La fe no invalida la Ley.",
    "limit": "No demuestra identidad de régimen jurídico.",
    "section": "hermeneutics",
    "nature": "Relación con la Ley y el nuevo pacto"
  },
  {
    "id": "SN-002-R19",
    "study": "SN-002",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "Ro",
      "chapter": 6,
      "verse": 14,
      "chapterVerses": 23,
      "label": "Romanos 6:14-15",
      "chapterUrl": "https://ebible.org/spaRV1909/ROM06.htm",
      "role": "complementary",
      "endVerse": 15
    },
    "reason": "La condición bajo la gracia no autoriza el pecado.",
    "limit": "No define una prenda particular como pecado.",
    "section": "hermeneutics",
    "nature": "Relación con la Ley y el nuevo pacto"
  },
  {
    "id": "SN-002-R20",
    "study": "SN-002",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "Ro",
      "chapter": 7,
      "verse": 4,
      "chapterVerses": 25,
      "label": "Romanos 7:4-6",
      "chapterUrl": "https://ebible.org/spaRV1909/ROM07.htm",
      "role": "complementary",
      "endVerse": 6
    },
    "reason": "Cambio de relación con la Ley mediante Cristo y servicio en el Espíritu.",
    "limit": "No clasifica cada norma mosaica.",
    "section": "hermeneutics",
    "nature": "Relación con la Ley y el nuevo pacto"
  },
  {
    "id": "SN-002-R21",
    "study": "SN-002",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "Gá",
      "chapter": 3,
      "verse": 23,
      "chapterVerses": 29,
      "label": "Gálatas 3:23-25",
      "chapterUrl": "https://ebible.org/spaRV1909/GAL03.htm",
      "role": "complementary",
      "endVerse": 25
    },
    "reason": "Tutela de la Ley y justificación por la fe.",
    "limit": "No declara una derogación particular de Dt 22:5.",
    "section": "hermeneutics",
    "nature": "Relación con la Ley y el nuevo pacto"
  },
  {
    "id": "SN-002-R22",
    "study": "SN-002",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "Gá",
      "chapter": 5,
      "verse": 1,
      "chapterVerses": 26,
      "label": "Gálatas 5:1-6",
      "chapterUrl": "https://ebible.org/spaRV1909/GAL05.htm",
      "role": "complementary",
      "endVerse": 6
    },
    "reason": "Libertad, circuncisión y obligación de toda la Ley en la controversia de justificación.",
    "limit": "No autoriza toda elección de vestimenta.",
    "section": "hermeneutics",
    "nature": "Relación con la Ley y el nuevo pacto"
  },
  {
    "id": "SN-002-R23",
    "study": "SN-002",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "Col",
      "chapter": 2,
      "verse": 14,
      "chapterVerses": 23,
      "label": "Colosenses 2:14-17",
      "chapterUrl": "https://ebible.org/spaRV1909/COL02.htm",
      "role": "complementary",
      "endVerse": 17
    },
    "reason": "Cancelación de deuda y rechazo de juicios por alimentos y días religiosos.",
    "limit": "No clasifica automáticamente toda disposición como sombra.",
    "section": "hermeneutics",
    "nature": "Relación con la Ley y el nuevo pacto"
  },
  {
    "id": "SN-002-R24",
    "study": "SN-002",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "He",
      "chapter": 8,
      "verse": 6,
      "chapterVerses": 13,
      "label": "Hebreos 8:6-13",
      "chapterUrl": "https://ebible.org/spaRV1909/HEB08.htm",
      "role": "complementary",
      "endVerse": 13
    },
    "reason": "Nuevo pacto y declaración de antigüedad del primero.",
    "limit": "No enumera los preceptos aplicables bajo Cristo.",
    "section": "hermeneutics",
    "nature": "Relación con la Ley y el nuevo pacto"
  },
  {
    "id": "SN-002-R25",
    "study": "SN-002",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "1 Co",
      "chapter": 9,
      "verse": 20,
      "chapterVerses": 27,
      "label": "1 Corintios 9:20-21",
      "chapterUrl": "https://ebible.org/spaRV1909/1CO09.htm",
      "role": "complementary",
      "endVerse": 21
    },
    "reason": "Pablo distingue estar bajo la Ley y estar sujeto a Cristo.",
    "limit": "No implica ausencia de responsabilidad moral.",
    "section": "hermeneutics",
    "nature": "Relación con la Ley y el nuevo pacto"
  },
  {
    "id": "SN-002-R26",
    "study": "SN-002",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "Ro",
      "chapter": 13,
      "verse": 8,
      "chapterVerses": 14,
      "label": "Romanos 13:8-10",
      "chapterUrl": "https://ebible.org/spaRV1909/ROM13.htm",
      "role": "complementary",
      "endVerse": 10
    },
    "reason": "El amor cumple la Ley en relación con exigencias morales concretas.",
    "limit": "No determina por sí solo la licitud de una práctica particular.",
    "section": "hermeneutics",
    "nature": "Relación con la Ley y el nuevo pacto"
  },
  {
    "id": "SN-002-R27",
    "study": "SN-002",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "He",
      "chapter": 8,
      "verse": 8,
      "chapterVerses": 13,
      "label": "Hebreos 8:8-12",
      "chapterUrl": "https://ebible.org/spaRV1909/HEB08.htm",
      "role": "complementary",
      "endVerse": 12
    },
    "to": {
      "book": "Jer",
      "chapter": 31,
      "verse": 31,
      "chapterVerses": 40,
      "label": "Jeremías 31:31-34",
      "chapterUrl": "https://ebible.org/spaRV1909/JER31.htm",
      "role": "complementary",
      "endVerse": 34
    },
    "reason": "Hebreos 8:8-12 cita la promesa de Jeremías 31:31-34 sobre el nuevo pacto, ley interiorizada y perdón.",
    "limit": "La relación directa es entre ambos pasajes complementarios, no con Dt 22:5. El informe local SN-002.04.1 confirma la correspondencia con Greek OT+ Jeremías 38:31-34; se conservan las variantes y las reservas de la edición.",
    "section": "hermeneutics",
    "nature": "Cita explícita del nuevo pacto"
  },
  {
    "id": "SN-002-R28",
    "study": "SN-002",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "1 Ti",
      "chapter": 2,
      "verse": 9,
      "chapterVerses": 15,
      "label": "1 Timoteo 2:9-10",
      "chapterUrl": "https://ebible.org/spaRV1909/1TI02.htm",
      "role": "complementary",
      "endVerse": 10
    },
    "reason": "Exhortación sobre atuendo decoroso, pudor, moderación y buenas obras.",
    "limit": "No especifica corte o tipo de prenda moderna.",
    "section": "hermeneutics",
    "nature": "Modestia, presentación y conducta cristiana"
  },
  {
    "id": "SN-002-R29",
    "study": "SN-002",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "1 P",
      "chapter": 3,
      "verse": 3,
      "chapterVerses": 22,
      "label": "1 Pedro 3:3-4",
      "chapterUrl": "https://ebible.org/spaRV1909/1PE03.htm",
      "role": "complementary",
      "endVerse": 4
    },
    "reason": "Contraste entre adorno exterior y carácter interior en la exhortación a esposas.",
    "limit": "No elimina la responsabilidad de presentación ni prohíbe ponerse ropa.",
    "section": "hermeneutics",
    "nature": "Modestia, presentación y conducta cristiana"
  },
  {
    "id": "SN-002-R30",
    "study": "SN-002",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "1 Co",
      "chapter": 11,
      "verse": 2,
      "chapterVerses": 34,
      "label": "1 Corintios 11:2-16",
      "chapterUrl": "https://ebible.org/spaRV1909/1CO11.htm",
      "role": "complementary",
      "endVerse": 16
    },
    "reason": "Presentación diferenciada de varón y mujer en oración y profecía; argumentos de creación, reciprocidad, naturaleza y práctica eclesial.",
    "limit": "No cita Dt 22:5 ni prescribe pantalones o faldas; la cubierta y su alcance se discuten.",
    "section": "hermeneutics",
    "nature": "Modestia, presentación y conducta cristiana"
  },
  {
    "id": "SN-002-R31",
    "study": "SN-002",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "Ro",
      "chapter": 12,
      "verse": 1,
      "chapterVerses": 21,
      "label": "Romanos 12:1-2",
      "chapterUrl": "https://ebible.org/spaRV1909/ROM12.htm",
      "role": "complementary",
      "endVerse": 2
    },
    "reason": "Consagración corporal y renovación del entendimiento.",
    "limit": "No prescribe una estética ni identifica automáticamente una costumbre cultural con el mundo.",
    "section": "hermeneutics",
    "nature": "Modestia, presentación y conducta cristiana"
  },
  {
    "id": "SN-002-R32",
    "study": "SN-002",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "1 Co",
      "chapter": 10,
      "verse": 23,
      "chapterVerses": 33,
      "label": "1 Corintios 10:23-24",
      "chapterUrl": "https://ebible.org/spaRV1909/1CO10.htm",
      "role": "complementary",
      "endVerse": 24
    },
    "reason": "Conveniencia, edificación y búsqueda del bien ajeno.",
    "limit": "El contexto de alimentos e idolatría no convierte toda elección de ropa en asunto indiferente.",
    "section": "hermeneutics",
    "nature": "Modestia, presentación y conducta cristiana"
  },
  {
    "id": "SN-002-R33",
    "study": "SN-002",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "1 Co",
      "chapter": 10,
      "verse": 31,
      "chapterVerses": 33,
      "label": "1 Corintios 10:31",
      "chapterUrl": "https://ebible.org/spaRV1909/1CO10.htm",
      "role": "complementary"
    },
    "reason": "Hacer todo para gloria de Dios.",
    "limit": "Principio general, no norma de corte o tipo de prenda.",
    "section": "hermeneutics",
    "nature": "Modestia, presentación y conducta cristiana"
  },
  {
    "id": "SN-002-R34",
    "study": "SN-002",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "1 Ti",
      "chapter": 2,
      "verse": 9,
      "chapterVerses": 15,
      "label": "1 Timoteo 2:9-10",
      "chapterUrl": "https://ebible.org/spaRV1909/1TI02.htm",
      "role": "complementary",
      "endVerse": 10
    },
    "to": {
      "book": "1 P",
      "chapter": 3,
      "verse": 3,
      "chapterVerses": 22,
      "label": "1 Pedro 3:3-4",
      "chapterUrl": "https://ebible.org/spaRV1909/1PE03.htm",
      "role": "complementary",
      "endVerse": 4
    },
    "reason": "Ambas exhortaciones contrastan adornos exteriores (peinado, oro, vestimenta) con cualidades de la conducta; presentan relación temática y léxica.",
    "limit": "Relación directa entre pasajes complementarios; no supone cita textual ni identidad de destinatarios.",
    "section": "exegesis",
    "nature": "Paralelo temático y léxico de adorno y conducta"
  },
  {
    "id": "SN-003-R01",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Ex",
      "chapter": 32,
      "verse": 2,
      "chapterVerses": 35,
      "label": "Éxodo 32:2-3",
      "chapterUrl": "https://ebible.org/spaRV1909/EXO32.htm",
      "role": "principal",
      "endVerse": 3
    },
    "to": {
      "book": "Gn",
      "chapter": 35,
      "verse": 4,
      "chapterVerses": 29,
      "label": "Génesis 35:4",
      "chapterUrl": "https://ebible.org/spaRV1909/GEN35.htm",
      "role": "complementary"
    },
    "reason": "Ambos relatos mencionan zarcillos en las orejas y su entrega en un contexto religioso.",
    "limit": "Génesis no identifica todos los zarcillos como amuletos; Éxodo condena el culto al becerro.",
    "section": "exegesis",
    "nature": "Paralelo léxico y religioso"
  },
  {
    "id": "SN-003-R02",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Gn",
      "chapter": 35,
      "verse": 2,
      "chapterVerses": 29,
      "label": "Génesis 35:2-3",
      "chapterUrl": "https://ebible.org/spaRV1909/GEN35.htm",
      "role": "complementary",
      "endVerse": 3
    },
    "to": {
      "book": "Gn",
      "chapter": 35,
      "verse": 4,
      "chapterVerses": 29,
      "label": "Génesis 35:4",
      "chapterUrl": "https://ebible.org/spaRV1909/GEN35.htm",
      "role": "complementary"
    },
    "reason": "Jacob pide abandonar los dioses ajenos y purificarse; la familia entrega también sus adornos.",
    "limit": "No se explica por separado el motivo de entregar cada adorno.",
    "section": "exegesis",
    "nature": "Contexto inmediato"
  },
  {
    "id": "SN-003-R03",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Ex",
      "chapter": 32,
      "verse": 2,
      "chapterVerses": 35,
      "label": "Éxodo 32:2-3",
      "chapterUrl": "https://ebible.org/spaRV1909/EXO32.htm",
      "role": "principal",
      "endVerse": 3
    },
    "to": {
      "book": "Jue",
      "chapter": 8,
      "verse": 24,
      "chapterVerses": 35,
      "label": "Jueces 8:24-26",
      "chapterUrl": "https://ebible.org/spaRV1909/JDG08.htm",
      "role": "complementary",
      "endVerse": 26
    },
    "reason": "Los relatos documentan adornos asociados a hijos y a los ismaelitas, respectivamente.",
    "limit": "Jueces no especifica la localización anatómica del adorno; un relato no es una autorización.",
    "section": "exegesis",
    "nature": "Paralelo léxico y cultural"
  },
  {
    "id": "SN-003-R04",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Ex",
      "chapter": 32,
      "verse": 2,
      "chapterVerses": 35,
      "label": "Éxodo 32:2-3",
      "chapterUrl": "https://ebible.org/spaRV1909/EXO32.htm",
      "role": "principal",
      "endVerse": 3
    },
    "to": {
      "book": "Ez",
      "chapter": 16,
      "verse": 11,
      "chapterVerses": 63,
      "label": "Ezequiel 16:11-13",
      "chapterUrl": "https://ebible.org/spaRV1909/EZK16.htm",
      "role": "complementary",
      "endVerse": 13
    },
    "reason": "Éxodo menciona adornos auriculares de la familia; Ezequiel los incluye en la descripción figurada de Jerusalén.",
    "limit": "La metáfora no prescribe el uso de joyas ni aprueba la idolatría del becerro.",
    "section": "exegesis",
    "nature": "Contraste de usos del adorno"
  },
  {
    "id": "SN-003-R05",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Gn",
      "chapter": 24,
      "verse": 22,
      "chapterVerses": 67,
      "label": "Génesis 24:22",
      "chapterUrl": "https://ebible.org/spaRV1909/GEN24.htm",
      "role": "complementary"
    },
    "to": {
      "book": "Gn",
      "chapter": 24,
      "verse": 47,
      "chapterVerses": 67,
      "label": "Génesis 24:47",
      "chapterUrl": "https://ebible.org/spaRV1909/GEN24.htm",
      "role": "complementary"
    },
    "reason": "La entrega y observación del pendiente de Rebeca se precisan en el versículo 47 como adorno nasal.",
    "limit": "No equivale a un arete auricular.",
    "section": "linguistic",
    "nature": "Contexto léxico del pendiente"
  },
  {
    "id": "SN-003-R06",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Gn",
      "chapter": 24,
      "verse": 30,
      "chapterVerses": 67,
      "label": "Génesis 24:30",
      "chapterUrl": "https://ebible.org/spaRV1909/GEN24.htm",
      "role": "complementary"
    },
    "to": {
      "book": "Gn",
      "chapter": 24,
      "verse": 47,
      "chapterVerses": 67,
      "label": "Génesis 24:47",
      "chapterUrl": "https://ebible.org/spaRV1909/GEN24.htm",
      "role": "complementary"
    },
    "reason": "La entrega y observación del pendiente de Rebeca se precisan en el versículo 47 como adorno nasal.",
    "limit": "No equivale a un arete auricular.",
    "section": "linguistic",
    "nature": "Contexto léxico del pendiente"
  },
  {
    "id": "SN-003-R07",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Gn",
      "chapter": 24,
      "verse": 47,
      "chapterVerses": 67,
      "label": "Génesis 24:47",
      "chapterUrl": "https://ebible.org/spaRV1909/GEN24.htm",
      "role": "complementary"
    },
    "to": {
      "book": "Ez",
      "chapter": 16,
      "verse": 12,
      "chapterVerses": 63,
      "label": "Ezequiel 16:12",
      "chapterUrl": "https://ebible.org/spaRV1909/EZK16.htm",
      "role": "complementary"
    },
    "reason": "Ambos textos permiten reconocer el pendiente nasal; Ezequiel distingue además el adorno auricular.",
    "limit": "No toda aparición de nézem designa la misma localización.",
    "section": "linguistic",
    "nature": "Distinción entre nariz y oreja"
  },
  {
    "id": "SN-003-R08",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Ex",
      "chapter": 32,
      "verse": 2,
      "chapterVerses": 35,
      "label": "Éxodo 32:2-3",
      "chapterUrl": "https://ebible.org/spaRV1909/EXO32.htm",
      "role": "principal",
      "endVerse": 3
    },
    "to": {
      "book": "Ex",
      "chapter": 32,
      "verse": 4,
      "chapterVerses": 35,
      "label": "Éxodo 32:4",
      "chapterUrl": "https://ebible.org/spaRV1909/EXO32.htm",
      "role": "complementary"
    },
    "reason": "Los zarcillos entregados se emplean para fabricar el becerro.",
    "limit": "La condena recae sobre la conducta idolátrica, no sobre una prohibición general de los aretes.",
    "section": "exegesis",
    "nature": "Contexto narrativo del becerro"
  },
  {
    "id": "SN-003-R09",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Ex",
      "chapter": 32,
      "verse": 2,
      "chapterVerses": 35,
      "label": "Éxodo 32:2-3",
      "chapterUrl": "https://ebible.org/spaRV1909/EXO32.htm",
      "role": "principal",
      "endVerse": 3
    },
    "to": {
      "book": "Ex",
      "chapter": 32,
      "verse": 6,
      "chapterVerses": 35,
      "label": "Éxodo 32:6",
      "chapterUrl": "https://ebible.org/spaRV1909/EXO32.htm",
      "role": "complementary"
    },
    "reason": "La celebración incluye sacrificios y una comida cultual.",
    "limit": "La condena recae sobre la conducta idolátrica, no sobre una prohibición general de los aretes.",
    "section": "exegesis",
    "nature": "Contexto narrativo del becerro"
  },
  {
    "id": "SN-003-R10",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Ex",
      "chapter": 32,
      "verse": 2,
      "chapterVerses": 35,
      "label": "Éxodo 32:2-3",
      "chapterUrl": "https://ebible.org/spaRV1909/EXO32.htm",
      "role": "principal",
      "endVerse": 3
    },
    "to": {
      "book": "Ex",
      "chapter": 32,
      "verse": 8,
      "chapterVerses": 35,
      "label": "Éxodo 32:8",
      "chapterUrl": "https://ebible.org/spaRV1909/EXO32.htm",
      "role": "complementary"
    },
    "reason": "La reprensión divina identifica la fabricación, adoración y sacrificio a la imagen.",
    "limit": "La condena recae sobre la conducta idolátrica, no sobre una prohibición general de los aretes.",
    "section": "exegesis",
    "nature": "Contexto narrativo del becerro"
  },
  {
    "id": "SN-003-R11",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Ex",
      "chapter": 32,
      "verse": 8,
      "chapterVerses": 35,
      "label": "Éxodo 32:8",
      "chapterUrl": "https://ebible.org/spaRV1909/EXO32.htm",
      "role": "complementary"
    },
    "to": {
      "book": "Ex",
      "chapter": 20,
      "verse": 3,
      "chapterVerses": 26,
      "label": "Éxodo 20:3-5",
      "chapterUrl": "https://ebible.org/spaRV1909/EXO20.htm",
      "role": "complementary",
      "endVerse": 5
    },
    "reason": "La adoración del becerro se contrapone a la prohibición de otros dioses y de su culto.",
    "limit": "No es un catálogo de adornos ilícitos.",
    "section": "exegesis",
    "nature": "Mandamiento e infracción"
  },
  {
    "id": "SN-003-R12",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Ex",
      "chapter": 32,
      "verse": 6,
      "chapterVerses": 35,
      "label": "Éxodo 32:6",
      "chapterUrl": "https://ebible.org/spaRV1909/EXO32.htm",
      "role": "complementary"
    },
    "to": {
      "book": "1 Co",
      "chapter": 10,
      "verse": 7,
      "chapterVerses": 33,
      "label": "1 Corintios 10:7",
      "chapterUrl": "https://ebible.org/spaRV1909/1CO10.htm",
      "role": "complementary"
    },
    "reason": "Pablo cita la comida y celebración del pueblo para advertir contra la idolatría.",
    "limit": "La cita no establece una prohibición de aretes.",
    "section": "exegesis",
    "nature": "Cita apostólica del episodio"
  },
  {
    "id": "SN-003-R13",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "1 Co",
      "chapter": 10,
      "verse": 7,
      "chapterVerses": 33,
      "label": "1 Corintios 10:7",
      "chapterUrl": "https://ebible.org/spaRV1909/1CO10.htm",
      "role": "complementary"
    },
    "to": {
      "book": "1 Co",
      "chapter": 10,
      "verse": 14,
      "chapterVerses": 33,
      "label": "1 Corintios 10:14",
      "chapterUrl": "https://ebible.org/spaRV1909/1CO10.htm",
      "role": "complementary"
    },
    "reason": "La advertencia mediante el ejemplo de Israel se relaciona con el mandato de huir de la idolatría.",
    "limit": "No se deduce una clasificación de todas las joyas.",
    "section": "exegesis",
    "nature": "Continuidad de la prohibición de idolatría"
  },
  {
    "id": "SN-003-R14",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Ex",
      "chapter": 32,
      "verse": 8,
      "chapterVerses": 35,
      "label": "Éxodo 32:8",
      "chapterUrl": "https://ebible.org/spaRV1909/EXO32.htm",
      "role": "complementary"
    },
    "to": {
      "book": "Ex",
      "chapter": 33,
      "verse": 4,
      "chapterVerses": 23,
      "label": "Éxodo 33:4-6",
      "chapterUrl": "https://ebible.org/spaRV1909/EXO33.htm",
      "role": "complementary",
      "endVerse": 6
    },
    "reason": "La orden de retirar los adornos se sitúa tras el episodio del becerro y la reprensión de Israel.",
    "limit": "La orden es explícita, pero su duración y aplicación universal no se establecen en el pasaje.",
    "section": "exegesis",
    "nature": "Rebeldía, duelo y despojo de adornos"
  },
  {
    "id": "SN-003-R15",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Ex",
      "chapter": 32,
      "verse": 2,
      "chapterVerses": 35,
      "label": "Éxodo 32:2-3",
      "chapterUrl": "https://ebible.org/spaRV1909/EXO32.htm",
      "role": "principal",
      "endVerse": 3
    },
    "to": {
      "book": "Ex",
      "chapter": 35,
      "verse": 21,
      "chapterVerses": 35,
      "label": "Éxodo 35:21-22",
      "chapterUrl": "https://ebible.org/spaRV1909/EXO35.htm",
      "role": "complementary",
      "endVerse": 22
    },
    "reason": "Joyas de categorías semejantes se destinan al becerro y a una ofrenda para el tabernáculo.",
    "limit": "La entrega para el tabernáculo no ordena llevar joyas.",
    "section": "exegesis",
    "nature": "Contraste de finalidades religiosas"
  },
  {
    "id": "SN-003-R16",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Ex",
      "chapter": 35,
      "verse": 21,
      "chapterVerses": 35,
      "label": "Éxodo 35:21-22",
      "chapterUrl": "https://ebible.org/spaRV1909/EXO35.htm",
      "role": "complementary",
      "endVerse": 22
    },
    "to": {
      "book": "Ex",
      "chapter": 35,
      "verse": 29,
      "chapterVerses": 35,
      "label": "Éxodo 35:29",
      "chapterUrl": "https://ebible.org/spaRV1909/EXO35.htm",
      "role": "complementary"
    },
    "reason": "La contribución de hombres y mujeres se vincula con la disposición voluntaria para la obra ordenada por Dios.",
    "limit": "No permite identificar cada adorno con un sexo.",
    "section": "exegesis",
    "nature": "Contexto de la ofrenda"
  },
  {
    "id": "SN-003-R17",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Jue",
      "chapter": 8,
      "verse": 24,
      "chapterVerses": 35,
      "label": "Jueces 8:24-26",
      "chapterUrl": "https://ebible.org/spaRV1909/JDG08.htm",
      "role": "complementary",
      "endVerse": 26
    },
    "to": {
      "book": "Jue",
      "chapter": 8,
      "verse": 27,
      "chapterVerses": 35,
      "label": "Jueces 8:27",
      "chapterUrl": "https://ebible.org/spaRV1909/JDG08.htm",
      "role": "complementary"
    },
    "reason": "El efod confeccionado a partir de los bienes recogidos se convierte en tropiezo.",
    "limit": "No se atribuye esa valoración a la forma de los zarcillos.",
    "section": "exegesis",
    "nature": "Botín y tropiezo religioso"
  },
  {
    "id": "SN-003-R18",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Ex",
      "chapter": 35,
      "verse": 21,
      "chapterVerses": 35,
      "label": "Éxodo 35:21-22",
      "chapterUrl": "https://ebible.org/spaRV1909/EXO35.htm",
      "role": "complementary",
      "endVerse": 22
    },
    "to": {
      "book": "Nm",
      "chapter": 31,
      "verse": 50,
      "chapterVerses": 54,
      "label": "Números 31:50-54",
      "chapterUrl": "https://ebible.org/spaRV1909/NUM31.htm",
      "role": "complementary",
      "endVerse": 54
    },
    "reason": "En ambos relatos se reciben objetos de oro destinados a una finalidad religiosa distinta de la idolatría.",
    "limit": "La recepción no constituye una autorización universal de joyería.",
    "section": "exegesis",
    "nature": "Paralelo temático de ofrendas"
  },
  {
    "id": "SN-003-R19",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Ez",
      "chapter": 16,
      "verse": 12,
      "chapterVerses": 63,
      "label": "Ezequiel 16:12",
      "chapterUrl": "https://ebible.org/spaRV1909/EZK16.htm",
      "role": "complementary"
    },
    "to": {
      "book": "Nm",
      "chapter": 31,
      "verse": 50,
      "chapterVerses": 54,
      "label": "Números 31:50",
      "chapterUrl": "https://ebible.org/spaRV1909/NUM31.htm",
      "role": "complementary"
    },
    "reason": "El término agil aparece en la descripción de los adornos y en la enumeración de objetos de oro.",
    "limit": "Números no identifica a los portadores ni precisa en esa enumeración la localización del adorno.",
    "section": "linguistic",
    "nature": "Paralelo léxico: adornos circulares"
  },
  {
    "id": "SN-003-R20",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Ez",
      "chapter": 16,
      "verse": 11,
      "chapterVerses": 63,
      "label": "Ezequiel 16:11-13",
      "chapterUrl": "https://ebible.org/spaRV1909/EZK16.htm",
      "role": "complementary",
      "endVerse": 13
    },
    "to": {
      "book": "Ez",
      "chapter": 16,
      "verse": 15,
      "chapterVerses": 63,
      "label": "Ezequiel 16:15-19",
      "chapterUrl": "https://ebible.org/spaRV1909/EZK16.htm",
      "role": "complementary",
      "endVerse": 19
    },
    "reason": "Los adornos recibidos como bienes se relacionan después con la confianza desviada y el culto infiel.",
    "limit": "La metáfora de Jerusalén no es una ley de joyería.",
    "section": "exegesis",
    "nature": "Contraste dentro de la imagen profética"
  },
  {
    "id": "SN-003-R21",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Ez",
      "chapter": 16,
      "verse": 15,
      "chapterVerses": 63,
      "label": "Ezequiel 16:15-19",
      "chapterUrl": "https://ebible.org/spaRV1909/EZK16.htm",
      "role": "complementary",
      "endVerse": 19
    },
    "to": {
      "book": "Os",
      "chapter": 2,
      "verse": 13,
      "chapterVerses": 23,
      "label": "Oseas 2:13",
      "chapterUrl": "https://ebible.org/spaRV1909/HOS02.htm",
      "role": "complementary"
    },
    "reason": "Los profetas presentan adornos y bienes en el contexto de la infidelidad a Dios.",
    "limit": "No se condena de forma aislada toda joya.",
    "section": "exegesis",
    "nature": "Paralelo profético de infidelidad"
  },
  {
    "id": "SN-003-R22",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "Dt",
      "chapter": 1,
      "verse": 41,
      "chapterVerses": 46,
      "label": "Deuteronomio 1:41",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU01.htm",
      "role": "complementary"
    },
    "reason": "El sustantivo puede designar equipo de guerra cuando el contexto lo especifica.",
    "limit": "No restringe el significado de kelí en Deuteronomio 22:5 a armas.",
    "section": "linguistic",
    "nature": "Paralelo léxico: kelí"
  },
  {
    "id": "SN-003-R23",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "Dt",
      "chapter": 22,
      "verse": 17,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:17",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "complementary"
    },
    "reason": "La expresión se usa para una tela en el mismo capítulo.",
    "limit": "No convierte simlá en el nombre de un adorno auricular.",
    "section": "linguistic",
    "nature": "Paralelo léxico: simlá"
  },
  {
    "id": "SN-003-R24",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "Nm",
      "chapter": 31,
      "verse": 50,
      "chapterVerses": 54,
      "label": "Números 31:50",
      "chapterUrl": "https://ebible.org/spaRV1909/NUM31.htm",
      "role": "complementary"
    },
    "reason": "Kelí introduce objetos de oro en una enumeración de adornos.",
    "limit": "El campo semántico posible no determina el referente concreto del precepto.",
    "section": "linguistic",
    "nature": "Paralelo léxico: objetos ornamentales"
  },
  {
    "id": "SN-003-R25",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "Ex",
      "chapter": 35,
      "verse": 22,
      "chapterVerses": 35,
      "label": "Éxodo 35:22",
      "chapterUrl": "https://ebible.org/spaRV1909/EXO35.htm",
      "role": "complementary"
    },
    "reason": "La expresión relativa a objetos de oro permite examinar el alcance de kelí más allá de prendas textiles.",
    "limit": "No demuestra que todo arete sea exclusivo de un sexo.",
    "section": "linguistic",
    "nature": "Paralelo léxico: bienes de oro"
  },
  {
    "id": "SN-003-R26",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "Ez",
      "chapter": 16,
      "verse": 17,
      "chapterVerses": 63,
      "label": "Ezequiel 16:17",
      "chapterUrl": "https://ebible.org/spaRV1909/EZK16.htm",
      "role": "complementary"
    },
    "reason": "El texto emplea el mismo lema para bienes de oro y plata utilizados en un contexto de infidelidad.",
    "limit": "La coincidencia léxica no prueba identidad de finalidad o norma.",
    "section": "linguistic",
    "nature": "Paralelo léxico: objetos de oro y plata"
  },
  {
    "id": "SN-003-R27",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "Jer",
      "chapter": 4,
      "verse": 30,
      "chapterVerses": 31,
      "label": "Jeremías 4:30",
      "chapterUrl": "https://ebible.org/spaRV1909/JER04.htm",
      "role": "complementary"
    },
    "reason": "El texto profético distingue vestir de escarlata y adornarse con oro.",
    "limit": "El género figurado y el vocabulario no excluyen toda aplicación indirecta a adornos.",
    "section": "linguistic",
    "nature": "Contraste léxico de vestir y adornar"
  },
  {
    "id": "SN-003-R28",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "Is",
      "chapter": 49,
      "verse": 18,
      "chapterVerses": 26,
      "label": "Isaías 49:18",
      "chapterUrl": "https://ebible.org/spaRV1909/ISA49.htm",
      "role": "complementary"
    },
    "reason": "El verbo labash aparece en la comparación de Sion y sus hijos como adornos.",
    "limit": "El uso figurado no identifica simlá con una joya.",
    "section": "linguistic",
    "nature": "Uso figurado del verbo vestir"
  },
  {
    "id": "SN-003-R29",
    "study": "SN-003",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "Ex",
      "chapter": 32,
      "verse": 2,
      "chapterVerses": 35,
      "label": "Éxodo 32:2-3",
      "chapterUrl": "https://ebible.org/spaRV1909/EXO32.htm",
      "role": "principal",
      "endVerse": 3
    },
    "reason": "La mención de adornos de hijos e hijas impide presuponer la exclusividad femenina universal del arete.",
    "limit": "El relato no deroga Deuteronomio ni prueba la licitud de toda práctica.",
    "section": "hermeneutics",
    "nature": "Contraste de la premisa cultural"
  },
  {
    "id": "SN-003-R30",
    "study": "SN-003",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "Jue",
      "chapter": 8,
      "verse": 24,
      "chapterVerses": 35,
      "label": "Jueces 8:24-26",
      "chapterUrl": "https://ebible.org/spaRV1909/JDG08.htm",
      "role": "complementary",
      "endVerse": 26
    },
    "reason": "El contexto masculino ismaelita aporta evidencia cultural sobre el uso de adornos.",
    "limit": "No constituye permiso normativo ni establece su uso en todo Israel.",
    "section": "hermeneutics",
    "nature": "Contraste de la exclusividad femenina"
  },
  {
    "id": "SN-003-R31",
    "study": "SN-003",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal"
    },
    "to": {
      "book": "1 Ti",
      "chapter": 2,
      "verse": 9,
      "chapterVerses": 15,
      "label": "1 Timoteo 2:9-10",
      "chapterUrl": "https://ebible.org/spaRV1909/1TI02.htm",
      "role": "principal",
      "endVerse": 10
    },
    "reason": "La regulación de la presentación exige decoro y moderación, no una clasificación universal de aretes.",
    "limit": "Pablo no cita Deuteronomio 22:5 ni prescribe el uso por sexo.",
    "section": "hermeneutics",
    "nature": "Aplicación mediante principios de conducta"
  },
  {
    "id": "SN-003-R32",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "1 Ti",
      "chapter": 2,
      "verse": 9,
      "chapterVerses": 15,
      "label": "1 Timoteo 2:9-10",
      "chapterUrl": "https://ebible.org/spaRV1909/1TI02.htm",
      "role": "principal",
      "endVerse": 10
    },
    "to": {
      "book": "1 P",
      "chapter": 3,
      "verse": 3,
      "chapterVerses": 22,
      "label": "1 Pedro 3:3-4",
      "chapterUrl": "https://ebible.org/spaRV1909/1PE03.htm",
      "role": "principal",
      "endVerse": 4
    },
    "reason": "Ambas exhortaciones contrastan adornos exteriores con cualidades de la conducta.",
    "limit": "No supone cita textual ni identidad de destinatarios; el alcance de la restricción requiere interpretación.",
    "section": "exegesis",
    "nature": "Paralelo temático y léxico"
  },
  {
    "id": "SN-003-R33",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "1 Ti",
      "chapter": 2,
      "verse": 8,
      "chapterVerses": 15,
      "label": "1 Timoteo 2:8",
      "chapterUrl": "https://ebible.org/spaRV1909/1TI02.htm",
      "role": "complementary"
    },
    "to": {
      "book": "1 Ti",
      "chapter": 2,
      "verse": 9,
      "chapterVerses": 15,
      "label": "1 Timoteo 2:9-10",
      "chapterUrl": "https://ebible.org/spaRV1909/1TI02.htm",
      "role": "principal",
      "endVerse": 10
    },
    "reason": "La instrucción a los varones sobre la oración precede a la exhortación sobre la presentación de las mujeres.",
    "limit": "No prescribe joyería masculina.",
    "section": "exegesis",
    "nature": "Contexto de la exhortación apostólica"
  },
  {
    "id": "SN-003-R34",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "1 P",
      "chapter": 3,
      "verse": 1,
      "chapterVerses": 22,
      "label": "1 Pedro 3:1-2",
      "chapterUrl": "https://ebible.org/spaRV1909/1PE03.htm",
      "role": "complementary",
      "endVerse": 2
    },
    "to": {
      "book": "1 P",
      "chapter": 3,
      "verse": 3,
      "chapterVerses": 22,
      "label": "1 Pedro 3:3-4",
      "chapterUrl": "https://ebible.org/spaRV1909/1PE03.htm",
      "role": "principal",
      "endVerse": 4
    },
    "reason": "El testimonio de las esposas enmarca el contraste del adorno exterior con el interior.",
    "limit": "No identifica un arete concreto.",
    "section": "exegesis",
    "nature": "Contexto de conducta y carácter"
  },
  {
    "id": "SN-003-R35",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "1 P",
      "chapter": 3,
      "verse": 3,
      "chapterVerses": 22,
      "label": "1 Pedro 3:3-4",
      "chapterUrl": "https://ebible.org/spaRV1909/1PE03.htm",
      "role": "principal",
      "endVerse": 4
    },
    "to": {
      "book": "1 P",
      "chapter": 3,
      "verse": 5,
      "chapterVerses": 22,
      "label": "1 Pedro 3:5-7",
      "chapterUrl": "https://ebible.org/spaRV1909/1PE03.htm",
      "role": "complementary",
      "endVerse": 7
    },
    "reason": "El ejemplo de las mujeres santas y la exhortación a los esposos enmarcan el valor del carácter.",
    "limit": "No establece un código universal de joyería.",
    "section": "exegesis",
    "nature": "Contexto de las relaciones matrimoniales"
  },
  {
    "id": "SN-003-R36",
    "study": "SN-003",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "1 Ti",
      "chapter": 2,
      "verse": 9,
      "chapterVerses": 15,
      "label": "1 Timoteo 2:9-10",
      "chapterUrl": "https://ebible.org/spaRV1909/1TI02.htm",
      "role": "principal",
      "endVerse": 10
    },
    "to": {
      "book": "Stg",
      "chapter": 2,
      "verse": 1,
      "chapterVerses": 26,
      "label": "Santiago 2:1-4",
      "chapterUrl": "https://ebible.org/spaRV1909/JAS02.htm",
      "role": "complementary",
      "endVerse": 4
    },
    "reason": "El ejemplo del varón con anillo de oro y vestido distinguido sirve para reprobar el favoritismo.",
    "limit": "No autoriza ni condena toda joya masculina.",
    "section": "hermeneutics",
    "nature": "Adorno, riqueza y parcialidad"
  },
  {
    "id": "SN-003-R37",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Stg",
      "chapter": 2,
      "verse": 1,
      "chapterVerses": 26,
      "label": "Santiago 2:1-4",
      "chapterUrl": "https://ebible.org/spaRV1909/JAS02.htm",
      "role": "complementary",
      "endVerse": 4
    },
    "to": {
      "book": "Stg",
      "chapter": 2,
      "verse": 8,
      "chapterVerses": 26,
      "label": "Santiago 2:8-9",
      "chapterUrl": "https://ebible.org/spaRV1909/JAS02.htm",
      "role": "complementary",
      "endVerse": 9
    },
    "reason": "Santiago califica como pecado la acepción de personas.",
    "limit": "La valoración se refiere a la parcialidad, no al anillo por sí mismo.",
    "section": "exegesis",
    "nature": "Contexto del juicio por apariencia"
  },
  {
    "id": "SN-003-R38",
    "study": "SN-003",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "1 Ti",
      "chapter": 2,
      "verse": 9,
      "chapterVerses": 15,
      "label": "1 Timoteo 2:9-10",
      "chapterUrl": "https://ebible.org/spaRV1909/1TI02.htm",
      "role": "principal",
      "endVerse": 10
    },
    "to": {
      "book": "1 Ti",
      "chapter": 6,
      "verse": 6,
      "chapterVerses": 21,
      "label": "1 Timoteo 6:6-10",
      "chapterUrl": "https://ebible.org/spaRV1909/1TI06.htm",
      "role": "complementary",
      "endVerse": 10
    },
    "reason": "La advertencia contra el deseo de enriquecerse complementa las exigencias de moderación.",
    "limit": "No fija un precio máximo ni prohíbe todo objeto valioso.",
    "section": "hermeneutics",
    "nature": "Contentamiento y riqueza"
  },
  {
    "id": "SN-003-R39",
    "study": "SN-003",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "1 Ti",
      "chapter": 2,
      "verse": 9,
      "chapterVerses": 15,
      "label": "1 Timoteo 2:9-10",
      "chapterUrl": "https://ebible.org/spaRV1909/1TI02.htm",
      "role": "principal",
      "endVerse": 10
    },
    "to": {
      "book": "Ro",
      "chapter": 12,
      "verse": 1,
      "chapterVerses": 21,
      "label": "Romanos 12:1-2",
      "chapterUrl": "https://ebible.org/spaRV1909/ROM12.htm",
      "role": "complementary",
      "endVerse": 2
    },
    "reason": "La entrega corporal y renovación de la mente orientan la conducta.",
    "limit": "No identifica automáticamente un adorno con conformidad al mundo.",
    "section": "hermeneutics",
    "nature": "Consagración y discernimiento"
  },
  {
    "id": "SN-003-R40",
    "study": "SN-003",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "1 Ti",
      "chapter": 2,
      "verse": 9,
      "chapterVerses": 15,
      "label": "1 Timoteo 2:9-10",
      "chapterUrl": "https://ebible.org/spaRV1909/1TI02.htm",
      "role": "principal",
      "endVerse": 10
    },
    "to": {
      "book": "1 Co",
      "chapter": 10,
      "verse": 23,
      "chapterVerses": 33,
      "label": "1 Corintios 10:23-24",
      "chapterUrl": "https://ebible.org/spaRV1909/1CO10.htm",
      "role": "complementary",
      "endVerse": 24
    },
    "reason": "El bien del prójimo complementa la evaluación de decisiones personales.",
    "limit": "El contexto de alimentos y culto no convierte toda joya en asunto indiferente.",
    "section": "hermeneutics",
    "nature": "Edificación y responsabilidad"
  },
  {
    "id": "SN-003-R41",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "1 Co",
      "chapter": 10,
      "verse": 23,
      "chapterVerses": 33,
      "label": "1 Corintios 10:23-24",
      "chapterUrl": "https://ebible.org/spaRV1909/1CO10.htm",
      "role": "complementary",
      "endVerse": 24
    },
    "to": {
      "book": "1 Co",
      "chapter": 10,
      "verse": 31,
      "chapterVerses": 33,
      "label": "1 Corintios 10:31-33",
      "chapterUrl": "https://ebible.org/spaRV1909/1CO10.htm",
      "role": "complementary",
      "endVerse": 33
    },
    "reason": "La edificación y el bien del prójimo se relacionan con actuar para gloria de Dios.",
    "limit": "No establece una clasificación concreta de adornos.",
    "section": "exegesis",
    "nature": "Contexto de libertad y gloria de Dios"
  },
  {
    "id": "SN-003-R42",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Ap",
      "chapter": 17,
      "verse": 4,
      "chapterVerses": 18,
      "label": "Apocalipsis 17:4",
      "chapterUrl": "https://ebible.org/spaRV1909/REV17.htm",
      "role": "complementary"
    },
    "to": {
      "book": "Ap",
      "chapter": 18,
      "verse": 16,
      "chapterVerses": 24,
      "label": "Apocalipsis 18:16",
      "chapterUrl": "https://ebible.org/spaRV1909/REV18.htm",
      "role": "complementary"
    },
    "reason": "Ambos pasajes utilizan materiales preciosos en la descripción de su riqueza.",
    "limit": "El símbolo no constituye una prohibición universal de esos materiales.",
    "section": "exegesis",
    "nature": "Paralelo simbólico de Babilonia"
  },
  {
    "id": "SN-003-R43",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Ap",
      "chapter": 17,
      "verse": 4,
      "chapterVerses": 18,
      "label": "Apocalipsis 17:4",
      "chapterUrl": "https://ebible.org/spaRV1909/REV17.htm",
      "role": "complementary"
    },
    "to": {
      "book": "Ap",
      "chapter": 21,
      "verse": 18,
      "chapterVerses": 27,
      "label": "Apocalipsis 21:18-21",
      "chapterUrl": "https://ebible.org/spaRV1909/REV21.htm",
      "role": "complementary",
      "endVerse": 21
    },
    "reason": "Oro, piedras preciosas y perlas aparecen también en la descripción de la ciudad santa.",
    "limit": "La imagen negativa no condena el material en sí; la positiva no autoriza toda joya.",
    "section": "exegesis",
    "nature": "Contraste simbólico de las dos ciudades"
  },
  {
    "id": "SN-003-R44",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Ez",
      "chapter": 16,
      "verse": 11,
      "chapterVerses": 63,
      "label": "Ezequiel 16:11-13",
      "chapterUrl": "https://ebible.org/spaRV1909/EZK16.htm",
      "role": "complementary",
      "endVerse": 13
    },
    "to": {
      "book": "Ap",
      "chapter": 21,
      "verse": 2,
      "chapterVerses": 27,
      "label": "Apocalipsis 21:2",
      "chapterUrl": "https://ebible.org/spaRV1909/REV21.htm",
      "role": "complementary"
    },
    "reason": "Ambos pasajes emplean la imagen de una ciudad personificada y adornada.",
    "limit": "No implica una cita textual ni prescribe ornamentos personales.",
    "section": "exegesis",
    "nature": "Paralelo temático de ciudad adornada"
  },
  {
    "id": "SN-003-R45",
    "study": "SN-003",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "1 Ti",
      "chapter": 2,
      "verse": 9,
      "chapterVerses": 15,
      "label": "1 Timoteo 2:9-10",
      "chapterUrl": "https://ebible.org/spaRV1909/1TI02.htm",
      "role": "principal",
      "endVerse": 10
    },
    "to": {
      "book": "Ro",
      "chapter": 14,
      "verse": 3,
      "chapterVerses": 23,
      "label": "Romanos 14:3-4",
      "chapterUrl": "https://ebible.org/spaRV1909/ROM14.htm",
      "role": "complementary",
      "endVerse": 4
    },
    "reason": "La exhortación a no menospreciar ni juzgar al hermano orienta la convivencia.",
    "limit": "La analogía con adornos requiere determinar antes si se trata de una conducta prohibida.",
    "section": "hermeneutics",
    "nature": "Convicción y respeto mutuo"
  },
  {
    "id": "SN-003-R46",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Ro",
      "chapter": 14,
      "verse": 13,
      "chapterVerses": 23,
      "label": "Romanos 14:13",
      "chapterUrl": "https://ebible.org/spaRV1909/ROM14.htm",
      "role": "complementary"
    },
    "to": {
      "book": "Ro",
      "chapter": 14,
      "verse": 19,
      "chapterVerses": 23,
      "label": "Romanos 14:19",
      "chapterUrl": "https://ebible.org/spaRV1909/ROM14.htm",
      "role": "complementary"
    },
    "reason": "Pablo exhorta a evitar tropiezos y procurar la paz y edificación.",
    "limit": "El contexto inmediato es alimentos y días, no aretes.",
    "section": "exegesis",
    "nature": "Contexto de edificación y tropiezo"
  },
  {
    "id": "SN-003-R47",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Ro",
      "chapter": 14,
      "verse": 3,
      "chapterVerses": 23,
      "label": "Romanos 14:3-4",
      "chapterUrl": "https://ebible.org/spaRV1909/ROM14.htm",
      "role": "complementary",
      "endVerse": 4
    },
    "to": {
      "book": "Ro",
      "chapter": 14,
      "verse": 22,
      "chapterVerses": 23,
      "label": "Romanos 14:22-23",
      "chapterUrl": "https://ebible.org/spaRV1909/ROM14.htm",
      "role": "complementary",
      "endVerse": 23
    },
    "reason": "La responsabilidad ante el Señor se relaciona con actuar conforme a la fe.",
    "limit": "La conciencia no deroga prohibiciones expresas.",
    "section": "exegesis",
    "nature": "Contexto de conciencia y fe"
  },
  {
    "id": "SN-003-R48",
    "study": "SN-003",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Ro",
      "chapter": 14,
      "verse": 13,
      "chapterVerses": 23,
      "label": "Romanos 14:13",
      "chapterUrl": "https://ebible.org/spaRV1909/ROM14.htm",
      "role": "complementary"
    },
    "to": {
      "book": "Ro",
      "chapter": 14,
      "verse": 22,
      "chapterVerses": 23,
      "label": "Romanos 14:22-23",
      "chapterUrl": "https://ebible.org/spaRV1909/ROM14.htm",
      "role": "complementary",
      "endVerse": 23
    },
    "reason": "La advertencia contra el tropiezo se complementa con no actuar contra la convicción de fe.",
    "limit": "No declara indiferente cualquier práctica.",
    "section": "exegesis",
    "nature": "Contexto de responsabilidad personal"
  },
  {
    "id": "SN-003-R49",
    "study": "SN-003",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "1 Co",
      "chapter": 10,
      "verse": 23,
      "chapterVerses": 33,
      "label": "1 Corintios 10:23-24",
      "chapterUrl": "https://ebible.org/spaRV1909/1CO10.htm",
      "role": "complementary",
      "endVerse": 24
    },
    "to": {
      "book": "Ro",
      "chapter": 14,
      "verse": 19,
      "chapterVerses": 23,
      "label": "Romanos 14:19",
      "chapterUrl": "https://ebible.org/spaRV1909/ROM14.htm",
      "role": "complementary"
    },
    "reason": "Ambas exhortaciones orientan el discernimiento hacia el bien de los demás.",
    "limit": "No convierten los mandatos divinos en preferencias.",
    "section": "hermeneutics",
    "nature": "Paralelo de edificación"
  },
  {
    "id": "SN-004-R01",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "2 R",
      "chapter": 9,
      "verse": 30,
      "chapterVerses": 37,
      "label": "2 Reyes 9:30",
      "chapterUrl": "https://ebible.org/spaRV1909/2KI09.htm",
      "role": "principal",
      "text": "Vino después Jehú á Jezreel: y como Jezabel lo oyó, adornó sus ojos con alcohol, y atavió su cabeza, y asomóse á una ventana.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Jer",
      "chapter": 4,
      "verse": 30,
      "chapterVerses": 31,
      "label": "Jeremías 4:30",
      "chapterUrl": "https://ebible.org/spaRV1909/JER04.htm",
      "role": "principal",
      "text": "Y tú, destruída, ¿qué harás? Bien que te vistas de grana, aunque te adornes con atavíos de oro, aunque pintes con antimonio tus ojos, en vano te engalanas; menospreciáronte los amadores, buscarán tu alma.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Paralelo léxico y temático",
    "reason": "Ambos pasajes mencionan el pigmento ocular pûḵ en contextos narrativos o proféticos negativos.",
    "limit": "La coincidencia no constituye una prohibición universal de la pintura ocular.",
    "section": "linguistic"
  },
  {
    "id": "SN-004-R02",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "2 R",
      "chapter": 9,
      "verse": 30,
      "chapterVerses": 37,
      "label": "2 Reyes 9:30",
      "chapterUrl": "https://ebible.org/spaRV1909/2KI09.htm",
      "role": "principal",
      "text": "Vino después Jehú á Jezreel: y como Jezabel lo oyó, adornó sus ojos con alcohol, y atavió su cabeza, y asomóse á una ventana.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Ez",
      "chapter": 23,
      "verse": 40,
      "chapterVerses": 49,
      "label": "Ezequiel 23:40",
      "chapterUrl": "https://ebible.org/spaRV1909/EZK23.htm",
      "role": "principal",
      "text": "Y cuanto más, que enviaron por hombres que vienen de lejos, á los cuales había sido enviado mensajero: y he aquí vinieron; y por amor de ellos te lavaste, y alcoholaste tus ojos, y te ataviaste con adornos:",
      "version": "Reina-Valera 1909"
    },
    "nature": "Paralelo temático",
    "reason": "Ambos describen pintura de ojos junto con otras acciones de arreglo exterior.",
    "limit": "Los verbos y contextos son diferentes; el relato de Jezabel no identifica expresamente su intención.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R03",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Jer",
      "chapter": 4,
      "verse": 30,
      "chapterVerses": 31,
      "label": "Jeremías 4:30",
      "chapterUrl": "https://ebible.org/spaRV1909/JER04.htm",
      "role": "principal",
      "text": "Y tú, destruída, ¿qué harás? Bien que te vistas de grana, aunque te adornes con atavíos de oro, aunque pintes con antimonio tus ojos, en vano te engalanas; menospreciáronte los amadores, buscarán tu alma.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Ez",
      "chapter": 23,
      "verse": 40,
      "chapterVerses": 49,
      "label": "Ezequiel 23:40",
      "chapterUrl": "https://ebible.org/spaRV1909/EZK23.htm",
      "role": "principal",
      "text": "Y cuanto más, que enviaron por hombres que vienen de lejos, á los cuales había sido enviado mensajero: y he aquí vinieron; y por amor de ellos te lavaste, y alcoholaste tus ojos, y te ataviaste con adornos:",
      "version": "Reina-Valera 1909"
    },
    "nature": "Paralelo profético",
    "reason": "Los profetas utilizan el arreglo de la apariencia en imágenes de relaciones infieles o fallidas.",
    "limit": "El juicio de la imagen no equivale a una prohibición aislada de cada elemento.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R04",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Est",
      "chapter": 2,
      "verse": 3,
      "chapterVerses": 23,
      "label": "Ester 2:3",
      "chapterUrl": "https://ebible.org/spaRV1909/EST02.htm",
      "role": "complementary",
      "text": "Y ponga el rey personas en todas las provincias de su reino, que junten todas las mozas vírgenes de buen parecer en Susán residencia regia, en la casa de las mujeres, al cuidado de Hegai, eunuco del rey, guarda de las mujeres, dándoles sus atavíos;",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Est",
      "chapter": 2,
      "verse": 9,
      "chapterVerses": 23,
      "label": "Ester 2:9",
      "chapterUrl": "https://ebible.org/spaRV1909/EST02.htm",
      "role": "complementary",
      "text": "Y la moza agradó en sus ojos, y halló gracia delante de él; por lo que hizo darle prestamente sus atavíos y sus raciones, dándole también siete convenientes doncellas de la casa del rey; y pasóla con sus doncellas á lo mejor de la casa de las mujeres.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Continuidad narrativa y léxica",
    "reason": "La provisión de tratamientos de belleza prevista para las mujeres se describe luego en el caso de Ester.",
    "limit": "No prescribe el régimen de la corte como norma moral.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R05",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Est",
      "chapter": 2,
      "verse": 9,
      "chapterVerses": 23,
      "label": "Ester 2:9",
      "chapterUrl": "https://ebible.org/spaRV1909/EST02.htm",
      "role": "complementary",
      "text": "Y la moza agradó en sus ojos, y halló gracia delante de él; por lo que hizo darle prestamente sus atavíos y sus raciones, dándole también siete convenientes doncellas de la casa del rey; y pasóla con sus doncellas á lo mejor de la casa de las mujeres.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Est",
      "chapter": 2,
      "verse": 12,
      "chapterVerses": 23,
      "label": "Ester 2:12",
      "chapterUrl": "https://ebible.org/spaRV1909/EST02.htm",
      "role": "complementary",
      "text": "Y como llegaba el tiempo de cada una de las mozas para venir al rey Assuero, al cabo de haber estado ya doce meses conforme á la ley acerca de las mujeres (porque así se cumplía el tiempo de sus atavíos, esto es, seis meses con óleo de mirra, y seis meses con cosas aromáticas y afeites de mujeres),",
      "version": "Reina-Valera 1909"
    },
    "nature": "Precisión contextual",
    "reason": "El relato explica los tratamientos corporales que precedían a la presentación ante el rey.",
    "limit": "No demuestra una aplicación de pigmento ocular en Ester.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R06",
    "study": "SN-004",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Est",
      "chapter": 2,
      "verse": 12,
      "chapterVerses": 23,
      "label": "Ester 2:12",
      "chapterUrl": "https://ebible.org/spaRV1909/EST02.htm",
      "role": "complementary",
      "text": "Y como llegaba el tiempo de cada una de las mozas para venir al rey Assuero, al cabo de haber estado ya doce meses conforme á la ley acerca de las mujeres (porque así se cumplía el tiempo de sus atavíos, esto es, seis meses con óleo de mirra, y seis meses con cosas aromáticas y afeites de mujeres),",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Rt",
      "chapter": 3,
      "verse": 3,
      "chapterVerses": 18,
      "label": "Rut 3:3",
      "chapterUrl": "https://ebible.org/spaRV1909/RUT03.htm",
      "role": "complementary",
      "text": "Te lavarás pues, y te ungirás, y vistiéndote tus vestidos, pasarás á la era; mas no te darás á conocer al varón hasta que él haya acabado de comer y de beber.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Cuidado corporal en contextos distintos",
    "reason": "Los tratamientos de belleza y la unción constituyen formas de preparación personal.",
    "limit": "No son prácticas idénticas ni permisos universales para el maquillaje.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R07",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Job",
      "chapter": 42,
      "verse": 14,
      "chapterVerses": 17,
      "label": "Job 42:14",
      "chapterUrl": "https://ebible.org/spaRV1909/JOB42.htm",
      "role": "complementary",
      "text": "Y llamó el nombre de la una, Jemimah, y el nombre de la segunda, Cesiah, y el nombre de la tercera, Keren-happuch.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "2 R",
      "chapter": 9,
      "verse": 30,
      "chapterVerses": 37,
      "label": "2 Reyes 9:30",
      "chapterUrl": "https://ebible.org/spaRV1909/2KI09.htm",
      "role": "principal",
      "text": "Vino después Jehú á Jezreel: y como Jezabel lo oyó, adornó sus ojos con alcohol, y atavió su cabeza, y asomóse á una ventana.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Relación léxica onomástica",
    "reason": "El nombre Queren-hapuc está relacionado con el término del pigmento ocular pûḵ.",
    "limit": "Un nombre propio no acredita el uso del cosmético por la hija de Job.",
    "section": "linguistic"
  },
  {
    "id": "SN-004-R08",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "1 R",
      "chapter": 18,
      "verse": 4,
      "chapterVerses": 46,
      "label": "1 Reyes 18:4",
      "chapterUrl": "https://ebible.org/spaRV1909/1KI18.htm",
      "role": "complementary",
      "text": "4. Porque cuando Jezabel destruía á los profetas de Jehová, Abdías tomó cien profetas, los cuales escondió de cincuenta en cincuenta por cuevas, y sustentólos á pan y agua.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "2 R",
      "chapter": 9,
      "verse": 7,
      "endVerse": 10,
      "chapterVerses": 37,
      "label": "2 Reyes 9:7-10",
      "chapterUrl": "https://ebible.org/spaRV1909/2KI09.htm",
      "role": "complementary",
      "text": "7. Y herirás la casa de Achâb tu señor, para que yo vengue la sangre de mis siervos los profetas, y la sangre de todos los siervos de Jehová, de la mano de Jezabel.\n8. Y perecerá toda la casa de Achâb, y talaré de Achâb todo meante á la pared, así al guardado como al desamparado en Israel.\n9. Y yo pondré la casa de Achâb como la casa de Jeroboam hijo de Nabat, y como la casa de Baasa hijo de Ahía.\n10. Y á Jezabel comerán perros en el campo de Jezreel, y no habrá quien la sepulte. En seguida abrió la puerta, y echó á huir.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Antecedente narrativo del juicio",
    "reason": "La persecución de profetas se relaciona con el encargo de vengar su sangre.",
    "limit": "No menciona cosméticos.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R09",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "1 R",
      "chapter": 21,
      "verse": 7,
      "endVerse": 16,
      "chapterVerses": 29,
      "label": "1 Reyes 21:7-16",
      "chapterUrl": "https://ebible.org/spaRV1909/1KI21.htm",
      "role": "complementary",
      "text": "7. Y su mujer Jezabel le dijo: ¿Eres tú ahora rey sobre Israel? Levántate, y come pan, y alégrate: yo te daré la viña de Naboth de Jezreel.\n8. Entonces ella escribió cartas en nombre de Achâb, y sellólas con su anillo y enviólas á los ancianos y á los principales que moraban en su ciudad con Naboth.\n9. Y las cartas que escribió decían así: Proclamad ayuno, y poned á Naboth á la cabecera del pueblo;\n10. Y poned dos hombres perversos delante de él, que atestigüen contra él, y digan: Tú has blasfemado á Dios y al rey. Y entonces sacadlo, y apedreadlo, y muera.\n11. Y los de su ciudad, los ancianos y los principales que moraban en su ciudad, lo hicieron como Jezabel les mandó, conforme á lo escrito en las cartas que ella les había enviado.\n12. Y promulgaron ayuno, y asentaron á Naboth á la cabecera del pueblo.\n13. Vinieron entonces dos hombres perversos, y sentáronse delante de él: y aquellos hombres de Belial atestiguaron contra Naboth delante del pueblo, diciendo: Naboth ha blasfemado á Dios y al rey. Y sacáronlo fuera de la ciudad, y apedreáronlo con piedras, y murió.\n14. Después enviaron á decir á Jezabel: Naboth ha sido apedreado y muerto.\n15. Y como Jezabel oyó que Naboth había sido apedreado y muerto, dijo á Achâb: Levántate y posee la viña de Naboth de Jezreel, que no te la quiso dar por dinero; porque Naboth no vive, sino que es muerto.\n16. Y oyendo Achâb que Naboth era muerto, levantóse para descender á la viña de Naboth de Jezreel, para tomar posesión de ella.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "1 R",
      "chapter": 21,
      "verse": 23,
      "endVerse": 25,
      "chapterVerses": 29,
      "label": "1 Reyes 21:23-25",
      "chapterUrl": "https://ebible.org/spaRV1909/1KI21.htm",
      "role": "complementary",
      "text": "23. De Jezabel también ha hablado Jehová, diciendo: Los perros comerán á Jezabel en la barbacana de Jezreel.\n24. El que de Achâb fuere muerto en la ciudad, perros le comerán: y el que fuere muerto en el campo, comerlo han las aves del cielo.\n25. (A la verdad ninguno fué como Achâb, que se vendiese á hacer lo malo á los ojos de Jehová; porque Jezabel su mujer lo incitaba.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Relación entre conducta y anuncio profético",
    "reason": "El asesinato de Nabot antecede al anuncio del juicio.",
    "limit": "No atribuye la maldad a la apariencia.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R10",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "1 R",
      "chapter": 21,
      "verse": 23,
      "endVerse": 25,
      "chapterVerses": 29,
      "label": "1 Reyes 21:23-25",
      "chapterUrl": "https://ebible.org/spaRV1909/1KI21.htm",
      "role": "complementary",
      "text": "23. De Jezabel también ha hablado Jehová, diciendo: Los perros comerán á Jezabel en la barbacana de Jezreel.\n24. El que de Achâb fuere muerto en la ciudad, perros le comerán: y el que fuere muerto en el campo, comerlo han las aves del cielo.\n25. (A la verdad ninguno fué como Achâb, que se vendiese á hacer lo malo á los ojos de Jehová; porque Jezabel su mujer lo incitaba.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "2 R",
      "chapter": 9,
      "verse": 31,
      "endVerse": 37,
      "chapterVerses": 37,
      "label": "2 Reyes 9:31-37",
      "chapterUrl": "https://ebible.org/spaRV1909/2KI09.htm",
      "role": "complementary",
      "text": "31. Y como entraba Jehú por la puerta, ella dijo: ¿Sucedió bien á Zimri, que mató á su señor?\n32. Alzando él entonces su rostro hacia la ventana, dijo: ¿Quién es conmigo? ¿quién? Y miraron hacia él dos ó tres eunucos.\n33. Y él les dijo: Echadla abajo. Y ellos la echaron: y parte de su sangre fué salpicada en la pared, y en los caballos; y él la atropelló.\n34. Entró luego, y después que comió y bebió, dijo: Id ahora á ver aquella maldita, y sepultadla; que es hija de rey.\n35. Empero cuando fueron para sepultarla, no hallaron de ella más que la calavera, y los pies, y las palmas de las manos.\n36. Y volvieron, y dijéronselo. Y él dijo: La palabra de Dios es ésta, la cual él habló por mano de su siervo Elías Thisbita, diciendo: En la heredad de Jezreel comerán los perros las carnes de Jezabel.\n37. Y el cuerpo de Jezabel fué cual estiércol sobre la faz de la tierra en la heredad de Jezreel; de manera que nadie pueda decir: Esta es Jezabel.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Anuncio y cumplimiento",
    "reason": "El desenlace de Jezabel remite expresamente a la palabra de Jehová acerca de ella.",
    "limit": "No convierte el maquillaje en causa del juicio.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R11",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "2 R",
      "chapter": 9,
      "verse": 7,
      "endVerse": 10,
      "chapterVerses": 37,
      "label": "2 Reyes 9:7-10",
      "chapterUrl": "https://ebible.org/spaRV1909/2KI09.htm",
      "role": "complementary",
      "text": "7. Y herirás la casa de Achâb tu señor, para que yo vengue la sangre de mis siervos los profetas, y la sangre de todos los siervos de Jehová, de la mano de Jezabel.\n8. Y perecerá toda la casa de Achâb, y talaré de Achâb todo meante á la pared, así al guardado como al desamparado en Israel.\n9. Y yo pondré la casa de Achâb como la casa de Jeroboam hijo de Nabat, y como la casa de Baasa hijo de Ahía.\n10. Y á Jezabel comerán perros en el campo de Jezreel, y no habrá quien la sepulte. En seguida abrió la puerta, y echó á huir.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "2 R",
      "chapter": 9,
      "verse": 30,
      "chapterVerses": 37,
      "label": "2 Reyes 9:30",
      "chapterUrl": "https://ebible.org/spaRV1909/2KI09.htm",
      "role": "principal",
      "text": "30. Vino después Jehú á Jezreel: y como Jezabel lo oyó, adornó sus ojos con alcohol, y atavió su cabeza, y asomóse á una ventana.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Contexto narrativo del juicio",
    "reason": "El encargo de Jehú precede a la escena del arreglo ocular.",
    "limit": "La causa expresada es el derramamiento de sangre.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R12",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "2 R",
      "chapter": 9,
      "verse": 22,
      "chapterVerses": 37,
      "label": "2 Reyes 9:22",
      "chapterUrl": "https://ebible.org/spaRV1909/2KI09.htm",
      "role": "complementary",
      "text": "22. Y en viendo Joram á Jehú, dijo: ¿Hay paz, Jehú? Y él respondió: ¿Qué paz, con las fornicaciones de Jezabel tu madre, y sus muchas hechicerías?",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "2 R",
      "chapter": 9,
      "verse": 30,
      "chapterVerses": 37,
      "label": "2 Reyes 9:30",
      "chapterUrl": "https://ebible.org/spaRV1909/2KI09.htm",
      "role": "principal",
      "text": "30. Vino después Jehú á Jezreel: y como Jezabel lo oyó, adornó sus ojos con alcohol, y atavió su cabeza, y asomóse á una ventana.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Contexto de caracterización",
    "reason": "La acusación de prostituciones y hechicerías antecede al encuentro.",
    "limit": "No identifica la motivación de la pintura ocular.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R13",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "2 R",
      "chapter": 9,
      "verse": 30,
      "chapterVerses": 37,
      "label": "2 Reyes 9:30",
      "chapterUrl": "https://ebible.org/spaRV1909/2KI09.htm",
      "role": "principal",
      "text": "30. Vino después Jehú á Jezreel: y como Jezabel lo oyó, adornó sus ojos con alcohol, y atavió su cabeza, y asomóse á una ventana.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "2 R",
      "chapter": 9,
      "verse": 31,
      "endVerse": 37,
      "chapterVerses": 37,
      "label": "2 Reyes 9:31-37",
      "chapterUrl": "https://ebible.org/spaRV1909/2KI09.htm",
      "role": "complementary",
      "text": "31. Y como entraba Jehú por la puerta, ella dijo: ¿Sucedió bien á Zimri, que mató á su señor?\n32. Alzando él entonces su rostro hacia la ventana, dijo: ¿Quién es conmigo? ¿quién? Y miraron hacia él dos ó tres eunucos.\n33. Y él les dijo: Echadla abajo. Y ellos la echaron: y parte de su sangre fué salpicada en la pared, y en los caballos; y él la atropelló.\n34. Entró luego, y después que comió y bebió, dijo: Id ahora á ver aquella maldita, y sepultadla; que es hija de rey.\n35. Empero cuando fueron para sepultarla, no hallaron de ella más que la calavera, y los pies, y las palmas de las manos.\n36. Y volvieron, y dijéronselo. Y él dijo: La palabra de Dios es ésta, la cual él habló por mano de su siervo Elías Thisbita, diciendo: En la heredad de Jezreel comerán los perros las carnes de Jezabel.\n37. Y el cuerpo de Jezabel fué cual estiércol sobre la faz de la tierra en la heredad de Jezreel; de manera que nadie pueda decir: Esta es Jezabel.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Secuencia narrativa y desenlace",
    "reason": "El arreglo precede al desafío verbal y al cumplimiento profético.",
    "limit": "No demuestra seducción ni causa cosmética del juicio.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R14",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "1 R",
      "chapter": 16,
      "verse": 31,
      "endVerse": 33,
      "chapterVerses": 34,
      "label": "1 Reyes 16:31-33",
      "chapterUrl": "https://ebible.org/spaRV1909/1KI16.htm",
      "role": "complementary",
      "text": "31. Porque le fué ligera cosa andar en los pecados de Jeroboam hijo de Nabat, y tomó por mujer á Jezabel hija de Ethbaal rey de los Sidonios, y fué y sirvió á Baal, y lo adoró.\n32. E hizo altar á Baal, en el templo de Baal que él edificó en Samaria.\n33. Hizo también Achâb un bosque; y añadió Achâb haciendo provocar á ira á Jehová Dios de Israel, más que todos los reyes de Israel que antes de él habían sido.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "2 R",
      "chapter": 9,
      "verse": 22,
      "chapterVerses": 37,
      "label": "2 Reyes 9:22",
      "chapterUrl": "https://ebible.org/spaRV1909/2KI09.htm",
      "role": "complementary",
      "text": "22. Y en viendo Joram á Jehú, dijo: ¿Hay paz, Jehú? Y él respondió: ¿Qué paz, con las fornicaciones de Jezabel tu madre, y sus muchas hechicerías?",
      "version": "Reina-Valera 1909"
    },
    "nature": "Contexto de infidelidad religiosa",
    "reason": "El culto a Baal contextualiza la acusación posterior de Jehú.",
    "limit": "No identifica todas las acusaciones con una sola conducta.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R15",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Jer",
      "chapter": 4,
      "verse": 14,
      "chapterVerses": 31,
      "label": "Jeremías 4:14",
      "chapterUrl": "https://ebible.org/spaRV1909/JER04.htm",
      "role": "complementary",
      "text": "14. Lava de la malicia tu corazón, oh Jerusalem, para que seas salva. ¿Hasta cuándo dejarás estar en medio de ti los pensamientos de iniquidad?",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Jer",
      "chapter": 4,
      "verse": 30,
      "chapterVerses": 31,
      "label": "Jeremías 4:30",
      "chapterUrl": "https://ebible.org/spaRV1909/JER04.htm",
      "role": "principal",
      "text": "30. Y tú, destruída, ¿qué harás? Bien que te vistas de grana, aunque te adornes con atavíos de oro, aunque pintes con antimonio tus ojos, en vano te engalanas; menospreciáronte los amadores, buscarán tu alma.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Contraste entre corazón y arreglo exterior",
    "reason": "La limpieza interior requerida precede a la imagen del embellecimiento vano.",
    "limit": "No condena toda presentación exterior.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R16",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Jer",
      "chapter": 4,
      "verse": 27,
      "endVerse": 29,
      "chapterVerses": 31,
      "label": "Jeremías 4:27-29",
      "chapterUrl": "https://ebible.org/spaRV1909/JER04.htm",
      "role": "complementary",
      "text": "27. Porque así dijo Jehová: Toda la tierra será asolada; mas no haré consumación.\n28. Por esto se enlutará la tierra, y los cielos arriba se oscurecerán, porque hablé, pensé, y no me arrepentí, ni me tornaré de ello.\n29. Del estruendo de la gente de á caballo y de los flecheros huyó toda la ciudad; entráronse en las espesuras de los bosques, y subiéronse en peñascos; todas las ciudades fueron desamparadas, y no quedó en ellas morador alguno.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Jer",
      "chapter": 4,
      "verse": 30,
      "chapterVerses": 31,
      "label": "Jeremías 4:30",
      "chapterUrl": "https://ebible.org/spaRV1909/JER04.htm",
      "role": "principal",
      "text": "30. Y tú, destruída, ¿qué harás? Bien que te vistas de grana, aunque te adornes con atavíos de oro, aunque pintes con antimonio tus ojos, en vano te engalanas; menospreciáronte los amadores, buscarán tu alma.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Contexto del anuncio de devastación",
    "reason": "El juicio anunciado explica la inutilidad del embellecimiento de la ciudad.",
    "limit": "No es un mandato contra el pigmento.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R17",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Jer",
      "chapter": 4,
      "verse": 30,
      "chapterVerses": 31,
      "label": "Jeremías 4:30",
      "chapterUrl": "https://ebible.org/spaRV1909/JER04.htm",
      "role": "principal",
      "text": "30. Y tú, destruída, ¿qué harás? Bien que te vistas de grana, aunque te adornes con atavíos de oro, aunque pintes con antimonio tus ojos, en vano te engalanas; menospreciáronte los amadores, buscarán tu alma.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Jer",
      "chapter": 4,
      "verse": 31,
      "chapterVerses": 31,
      "label": "Jeremías 4:31",
      "chapterUrl": "https://ebible.org/spaRV1909/JER04.htm",
      "role": "complementary",
      "text": "31. Porque voz oí como de mujer que está de parto, angustia como de primeriza; voz de la hija de Sión que lamenta y extiende sus manos, diciendo: ¡Ay ahora de mí! que mi alma desmaya á causa de los matadores.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Continuidad de la personificación",
    "reason": "La figura de la mujer amenazada continúa como hija de Sion angustiada.",
    "limit": "No es una prescripción sobre maquillaje.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R18",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Ez",
      "chapter": 23,
      "verse": 1,
      "endVerse": 4,
      "chapterVerses": 49,
      "label": "Ezequiel 23:1-4",
      "chapterUrl": "https://ebible.org/spaRV1909/EZK23.htm",
      "role": "complementary",
      "text": "1. Y FUÉ á mí palabra de Jehová, diciendo:\n2. Hijo del hombre, hubo dos mujeres, hijas de una madre,\n3. Las cuales fornicaron en Egipto; en sus mocedades fornicaron. Allí fueron apretados sus pechos, y allí fueron estrujados los pechos de su virginidad.\n4. Y llamábanse, la mayor, Aholah, y su hermana, Aholibah; las cuales fueron mías, y parieron hijos é hijas. Y llamáronse, Samaria, Aholah; y Jerusalem, Aholibah.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Ez",
      "chapter": 23,
      "verse": 40,
      "chapterVerses": 49,
      "label": "Ezequiel 23:40",
      "chapterUrl": "https://ebible.org/spaRV1909/EZK23.htm",
      "role": "principal",
      "text": "40. Y cuanto más, que enviaron por hombres que vienen de lejos, á los cuales había sido enviado mensajero: y he aquí vinieron; y por amor de ellos te lavaste, y alcoholaste tus ojos, y te ataviaste con adornos:",
      "version": "Reina-Valera 1909"
    },
    "nature": "Identificación de la alegoría",
    "reason": "Samaria y Jerusalén son los referentes de la representación femenina.",
    "limit": "No corresponde generalizar el juicio a todas las mujeres.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R19",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Ez",
      "chapter": 23,
      "verse": 36,
      "endVerse": 39,
      "chapterVerses": 49,
      "label": "Ezequiel 23:36-39",
      "chapterUrl": "https://ebible.org/spaRV1909/EZK23.htm",
      "role": "complementary",
      "text": "36. Y díjome Jehová: Hijo del hombre, ¿no juzgarás tú á Aholah, y á Aholibah, y les denunciarás sus abominaciones?\n37. Porque han adulterado, y hay sangre en sus manos, y han fornicado con sus ídolos; y aun sus hijos que me habían engendrado, hicieron pasar por el fuego, quemándolos.\n38. Aun esto más me hicieron: contaminaron mi santuario en aquel día, y profanaron mis sábados;\n39. Pues habiendo sacrificado sus hijos á sus ídolos, entrábanse en mi santuario el mismo día para contaminarlo: y he aquí, así hicieron en medio de mi casa.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Ez",
      "chapter": 23,
      "verse": 40,
      "chapterVerses": 49,
      "label": "Ezequiel 23:40",
      "chapterUrl": "https://ebible.org/spaRV1909/EZK23.htm",
      "role": "principal",
      "text": "40. Y cuanto más, que enviaron por hombres que vienen de lejos, á los cuales había sido enviado mensajero: y he aquí vinieron; y por amor de ellos te lavaste, y alcoholaste tus ojos, y te ataviaste con adornos:",
      "version": "Reina-Valera 1909"
    },
    "nature": "Acusaciones que enmarcan el arreglo",
    "reason": "La infidelidad, la violencia y la idolatría preceden a la descripción de los preparativos.",
    "limit": "El lavado y el cosmético no son condenas independientes.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R20",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Ez",
      "chapter": 23,
      "verse": 40,
      "chapterVerses": 49,
      "label": "Ezequiel 23:40",
      "chapterUrl": "https://ebible.org/spaRV1909/EZK23.htm",
      "role": "principal",
      "text": "40. Y cuanto más, que enviaron por hombres que vienen de lejos, á los cuales había sido enviado mensajero: y he aquí vinieron; y por amor de ellos te lavaste, y alcoholaste tus ojos, y te ataviaste con adornos:",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Ez",
      "chapter": 23,
      "verse": 41,
      "endVerse": 44,
      "chapterVerses": 49,
      "label": "Ezequiel 23:41-44",
      "chapterUrl": "https://ebible.org/spaRV1909/EZK23.htm",
      "role": "complementary",
      "text": "41. Y te sentaste sobre suntuoso estrado, y fué adornada mesa delante de él, y sobre ella pusiste mi perfume y mi óleo.\n42. Y oyóse en ella voz de compañía en holganza: y con los varones fueron traídos de la gente común los Sabeos del desierto; y pusieron manillas sobre sus manos, y coronas de gloria sobre sus cabezas.\n43. Y dije á la envejecida en adulterios: Sus prostituciones cumplirán ellos ahora, y ella con ellos:\n44. Porque han venido á ella como quien viene á mujer ramera: así vinieron á Aholah y á Aholibah, mujeres depravadas.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Continuidad de la escena alegórica",
    "reason": "La llegada de visitantes y el arreglo se integran en la descripción de la infidelidad.",
    "limit": "No establece una norma estética aislada.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R21",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Ez",
      "chapter": 23,
      "verse": 36,
      "endVerse": 39,
      "chapterVerses": 49,
      "label": "Ezequiel 23:36-39",
      "chapterUrl": "https://ebible.org/spaRV1909/EZK23.htm",
      "role": "complementary",
      "text": "36. Y díjome Jehová: Hijo del hombre, ¿no juzgarás tú á Aholah, y á Aholibah, y les denunciarás sus abominaciones?\n37. Porque han adulterado, y hay sangre en sus manos, y han fornicado con sus ídolos; y aun sus hijos que me habían engendrado, hicieron pasar por el fuego, quemándolos.\n38. Aun esto más me hicieron: contaminaron mi santuario en aquel día, y profanaron mis sábados;\n39. Pues habiendo sacrificado sus hijos á sus ídolos, entrábanse en mi santuario el mismo día para contaminarlo: y he aquí, así hicieron en medio de mi casa.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Ez",
      "chapter": 23,
      "verse": 48,
      "endVerse": 49,
      "chapterVerses": 49,
      "label": "Ezequiel 23:48-49",
      "chapterUrl": "https://ebible.org/spaRV1909/EZK23.htm",
      "role": "complementary",
      "text": "48. Y haré cesar la depravación de la tierra, y escarmentarán todas las mujeres, y no harán según vuestra torpeza.\n49. Y sobre vosotras pondrán vuestra obscenidad, y llevaréis los pecados de vuestros ídolos; y sabréis que yo soy el Señor Jehová.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Acusaciones y conclusión del juicio",
    "reason": "El cierre identifica pecados de idolatría y lascivia en consonancia con las acusaciones.",
    "limit": "No atribuye el juicio a todo uso de adornos.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R22",
    "study": "SN-004",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Jer",
      "chapter": 4,
      "verse": 14,
      "chapterVerses": 31,
      "label": "Jeremías 4:14",
      "chapterUrl": "https://ebible.org/spaRV1909/JER04.htm",
      "role": "complementary",
      "text": "14. Lava de la malicia tu corazón, oh Jerusalem, para que seas salva. ¿Hasta cuándo dejarás estar en medio de ti los pensamientos de iniquidad?",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Ez",
      "chapter": 23,
      "verse": 36,
      "endVerse": 39,
      "chapterVerses": 49,
      "label": "Ezequiel 23:36-39",
      "chapterUrl": "https://ebible.org/spaRV1909/EZK23.htm",
      "role": "complementary",
      "text": "36. Y díjome Jehová: Hijo del hombre, ¿no juzgarás tú á Aholah, y á Aholibah, y les denunciarás sus abominaciones?\n37. Porque han adulterado, y hay sangre en sus manos, y han fornicado con sus ídolos; y aun sus hijos que me habían engendrado, hicieron pasar por el fuego, quemándolos.\n38. Aun esto más me hicieron: contaminaron mi santuario en aquel día, y profanaron mis sábados;\n39. Pues habiendo sacrificado sus hijos á sus ídolos, entrábanse en mi santuario el mismo día para contaminarlo: y he aquí, así hicieron en medio de mi casa.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Convergencia profética",
    "reason": "Ambos contextos censuran una conducta contraria a la fidelidad a Dios.",
    "limit": "No constituyen una prohibición específica de cosméticos.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R23",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "1 Ti",
      "chapter": 2,
      "verse": 8,
      "chapterVerses": 15,
      "label": "1 Timoteo 2:8",
      "chapterUrl": "https://ebible.org/spaRV1909/1TI02.htm",
      "role": "complementary",
      "text": "8. Quiero, pues, que los hombres oren en todo lugar, levantando manos limpias, sin ira ni contienda.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "1 Ti",
      "chapter": 2,
      "verse": 9,
      "endVerse": 10,
      "chapterVerses": 15,
      "label": "1 Timoteo 2:9-10",
      "chapterUrl": "https://ebible.org/spaRV1909/1TI02.htm",
      "role": "principal",
      "text": "9. Asimismo también las mujeres, ataviándose en hábito honesto, con vergüenza y modestia; no con cabellos encrespados, ú oro, ó perlas, ó vestidos costosos,\n10. Sino de buenas obras, como conviene á mujeres que profesan piedad.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Contexto de la exhortación apostólica",
    "reason": "Las instrucciones a los varones preceden a las de presentación de las mujeres.",
    "limit": "No se menciona maquillaje masculino.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R24",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "1 Ti",
      "chapter": 2,
      "verse": 9,
      "endVerse": 10,
      "chapterVerses": 15,
      "label": "1 Timoteo 2:9-10",
      "chapterUrl": "https://ebible.org/spaRV1909/1TI02.htm",
      "role": "principal",
      "text": "9. Asimismo también las mujeres, ataviándose en hábito honesto, con vergüenza y modestia; no con cabellos encrespados, ú oro, ó perlas, ó vestidos costosos,\n10. Sino de buenas obras, como conviene á mujeres que profesan piedad.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "1 P",
      "chapter": 3,
      "verse": 3,
      "endVerse": 4,
      "chapterVerses": 22,
      "label": "1 Pedro 3:3-4",
      "chapterUrl": "https://ebible.org/spaRV1909/1PE03.htm",
      "role": "principal",
      "text": "3. El adorno de las cuales no sea exterior con encrespamiento del cabello, y atavío de oro, ni en compostura de ropas;\n4. Sino el hombre del corazón que está encubierto, en incorruptible ornato de espíritu agradable y pacífico, lo cual es de grande estima delante de Dios.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Paralelo temático y lingüístico",
    "reason": "Ambas exhortaciones restringen formas de adorno exterior y destacan la conducta.",
    "limit": "No es cita textual ni establece una regla cosmética específica.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R25",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "1 P",
      "chapter": 3,
      "verse": 1,
      "endVerse": 2,
      "chapterVerses": 22,
      "label": "1 Pedro 3:1-2",
      "chapterUrl": "https://ebible.org/spaRV1909/1PE03.htm",
      "role": "complementary",
      "text": "1. ASIMISMO vosotras, mujeres, sed sujetas á vuestros maridos; para que también los que no creen á la palabra, sean ganados sin palabra por la conversación de sus mujeres,\n2. Considerando vuestra casta conversación, que es en temor.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "1 P",
      "chapter": 3,
      "verse": 3,
      "endVerse": 4,
      "chapterVerses": 22,
      "label": "1 Pedro 3:3-4",
      "chapterUrl": "https://ebible.org/spaRV1909/1PE03.htm",
      "role": "principal",
      "text": "3. El adorno de las cuales no sea exterior con encrespamiento del cabello, y atavío de oro, ni en compostura de ropas;\n4. Sino el hombre del corazón que está encubierto, en incorruptible ornato de espíritu agradable y pacífico, lo cual es de grande estima delante de Dios.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Contexto matrimonial",
    "reason": "La conducta y el testimonio enmarcan el contraste entre adorno exterior e interior.",
    "limit": "No atribuye responsabilidad por el abuso ajeno.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R26",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "1 P",
      "chapter": 3,
      "verse": 3,
      "endVerse": 4,
      "chapterVerses": 22,
      "label": "1 Pedro 3:3-4",
      "chapterUrl": "https://ebible.org/spaRV1909/1PE03.htm",
      "role": "principal",
      "text": "3. El adorno de las cuales no sea exterior con encrespamiento del cabello, y atavío de oro, ni en compostura de ropas;\n4. Sino el hombre del corazón que está encubierto, en incorruptible ornato de espíritu agradable y pacífico, lo cual es de grande estima delante de Dios.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "1 P",
      "chapter": 3,
      "verse": 5,
      "endVerse": 6,
      "chapterVerses": 22,
      "label": "1 Pedro 3:5-6",
      "chapterUrl": "https://ebible.org/spaRV1909/1PE03.htm",
      "role": "complementary",
      "text": "5. Porque así también se ataviaban en el tiempo antiguo aquellas santas mujeres que esperaban en Dios, siendo sujetas á sus maridos:\n6. Como Sara obedecía á Abraham, llamándole señor; de la cual vosotras sois hechas hijas, haciendo bien, y no sois espantadas de ningún pavor.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Contexto del adorno interior",
    "reason": "La esperanza en Dios y la conducta de las mujeres santas desarrollan la exhortación.",
    "limit": "No define un catálogo de productos prohibidos.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R27",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "1 P",
      "chapter": 3,
      "verse": 5,
      "endVerse": 6,
      "chapterVerses": 22,
      "label": "1 Pedro 3:5-6",
      "chapterUrl": "https://ebible.org/spaRV1909/1PE03.htm",
      "role": "complementary",
      "text": "5. Porque así también se ataviaban en el tiempo antiguo aquellas santas mujeres que esperaban en Dios, siendo sujetas á sus maridos:\n6. Como Sara obedecía á Abraham, llamándole señor; de la cual vosotras sois hechas hijas, haciendo bien, y no sois espantadas de ningún pavor.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "1 P",
      "chapter": 3,
      "verse": 7,
      "chapterVerses": 22,
      "label": "1 Pedro 3:7",
      "chapterUrl": "https://ebible.org/spaRV1909/1PE03.htm",
      "role": "complementary",
      "text": "7. Vosotros maridos, semejantemente, habitad con ellas según ciencia, dando honor á la mujer como á vaso más frágil, y como á herederas juntamente de la gracia de la vida; para que vuestras oraciones no sean impedidas.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Continuidad de la exhortación matrimonial",
    "reason": "La instrucción a los esposos exige honra y comprensión.",
    "limit": "No autoriza control coercitivo.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R28",
    "study": "SN-004",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "1 Ti",
      "chapter": 2,
      "verse": 9,
      "endVerse": 10,
      "chapterVerses": 15,
      "label": "1 Timoteo 2:9-10",
      "chapterUrl": "https://ebible.org/spaRV1909/1TI02.htm",
      "role": "principal",
      "text": "9. Asimismo también las mujeres, ataviándose en hábito honesto, con vergüenza y modestia; no con cabellos encrespados, ú oro, ó perlas, ó vestidos costosos,\n10. Sino de buenas obras, como conviene á mujeres que profesan piedad.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Stg",
      "chapter": 2,
      "verse": 1,
      "endVerse": 4,
      "chapterVerses": 26,
      "label": "Santiago 2:1-4",
      "chapterUrl": "https://ebible.org/spaRV1909/JAS02.htm",
      "role": "complementary",
      "text": "1. HERMANOS míos, no tengáis la fe de nuestro Señor Jesucristo glorioso en acepción de personas.\n2. Porque si en vuestra congregación entra un hombre con anillo de oro, y de preciosa ropa, y también entra un pobre con vestidura vil,\n3. Y tuviereis respeto al que trae la vestidura preciosa, y le dijereis: Siéntate tú aquí en buen lugar: y dijereis al pobre: Estáte tú allí en pie; ó siéntate aquí debajo de mi estrado:\n4. ¿No juzgáis en vosotros mismos, y venís á ser jueces de pensamientos malos?",
      "version": "Reina-Valera 1909"
    },
    "nature": "Apariencia y posición social",
    "reason": "La riqueza exterior no justifica trato preferente en la comunidad.",
    "limit": "El caso del anillo no constituye permiso general de joyería.",
    "section": "hermeneutics"
  },
  {
    "id": "SN-004-R29",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Stg",
      "chapter": 2,
      "verse": 1,
      "endVerse": 4,
      "chapterVerses": 26,
      "label": "Santiago 2:1-4",
      "chapterUrl": "https://ebible.org/spaRV1909/JAS02.htm",
      "role": "complementary",
      "text": "1. HERMANOS míos, no tengáis la fe de nuestro Señor Jesucristo glorioso en acepción de personas.\n2. Porque si en vuestra congregación entra un hombre con anillo de oro, y de preciosa ropa, y también entra un pobre con vestidura vil,\n3. Y tuviereis respeto al que trae la vestidura preciosa, y le dijereis: Siéntate tú aquí en buen lugar: y dijereis al pobre: Estáte tú allí en pie; ó siéntate aquí debajo de mi estrado:\n4. ¿No juzgáis en vosotros mismos, y venís á ser jueces de pensamientos malos?",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Stg",
      "chapter": 2,
      "verse": 8,
      "endVerse": 9,
      "chapterVerses": 26,
      "label": "Santiago 2:8-9",
      "chapterUrl": "https://ebible.org/spaRV1909/JAS02.htm",
      "role": "complementary",
      "text": "8. Si en verdad cumplís vosotros la ley real, conforme á la Escritura: Amarás á tu prójimo como á ti mismo, bien hacéis:\n9. Mas si hacéis acepción de personas, cometéis pecado, y sois reconvenidos de la ley como transgresores.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Ejemplo y norma contra la parcialidad",
    "reason": "El amor al prójimo fundamenta la censura de la acepción de personas.",
    "limit": "No se condena el anillo por sí mismo.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R30",
    "study": "SN-004",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "1 Ti",
      "chapter": 2,
      "verse": 9,
      "endVerse": 10,
      "chapterVerses": 15,
      "label": "1 Timoteo 2:9-10",
      "chapterUrl": "https://ebible.org/spaRV1909/1TI02.htm",
      "role": "principal",
      "text": "9. Asimismo también las mujeres, ataviándose en hábito honesto, con vergüenza y modestia; no con cabellos encrespados, ú oro, ó perlas, ó vestidos costosos,\n10. Sino de buenas obras, como conviene á mujeres que profesan piedad.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "1 Ti",
      "chapter": 6,
      "verse": 6,
      "endVerse": 10,
      "chapterVerses": 21,
      "label": "1 Timoteo 6:6-10",
      "chapterUrl": "https://ebible.org/spaRV1909/1TI06.htm",
      "role": "complementary",
      "text": "6. Empero grande granjería es la piedad con contentamiento.\n7. Porque nada hemos traído á este mundo, y sin duda nada podremos sacar.\n8. Así que, teniendo sustento y con qué cubrirnos, seamos contentos con esto.\n9. Porque los que quieren enriquecerse, caen en tentación y lazo, y en muchas codicias locas y dañosas, que hunden á los hombres en perdición y muerte.\n10. Porque el amor del dinero es la raíz de todos los males: el cual codiciando algunos, se descaminaron de la fe, y fueron traspasados de muchos dolores.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Contentamiento y lujo",
    "reason": "La advertencia sobre el afán de riqueza complementa la moderación.",
    "limit": "No fija un precio máximo para cosméticos.",
    "section": "hermeneutics"
  },
  {
    "id": "SN-004-R31",
    "study": "SN-004",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "1 Ti",
      "chapter": 2,
      "verse": 9,
      "endVerse": 10,
      "chapterVerses": 15,
      "label": "1 Timoteo 2:9-10",
      "chapterUrl": "https://ebible.org/spaRV1909/1TI02.htm",
      "role": "principal",
      "text": "9. Asimismo también las mujeres, ataviándose en hábito honesto, con vergüenza y modestia; no con cabellos encrespados, ú oro, ó perlas, ó vestidos costosos,\n10. Sino de buenas obras, como conviene á mujeres que profesan piedad.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Ro",
      "chapter": 12,
      "verse": 1,
      "endVerse": 2,
      "chapterVerses": 21,
      "label": "Romanos 12:1-2",
      "chapterUrl": "https://ebible.org/spaRV1909/ROM12.htm",
      "role": "complementary",
      "text": "1. ASÍ que, hermanos, os ruego por las misericordias de Dios, que presentéis vuestros cuerpos en sacrificio vivo, santo, agradable á Dios, que es vuestro racional culto.\n2. Y no os conforméis á este siglo; mas reformaos por la renovación de vuestro entendimiento, para que experimentéis cuál sea la buena voluntad de Dios, agradable y perfecta.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Consagración y discernimiento",
    "reason": "La presentación personal puede evaluarse mediante la renovación de la mente.",
    "limit": "No identifica cada moda como conformidad al mundo.",
    "section": "hermeneutics"
  },
  {
    "id": "SN-004-R32",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "1 Co",
      "chapter": 10,
      "verse": 23,
      "endVerse": 24,
      "chapterVerses": 33,
      "label": "1 Corintios 10:23-24",
      "chapterUrl": "https://ebible.org/spaRV1909/1CO10.htm",
      "role": "complementary",
      "text": "23. Todo me es lícito, mas no todo conviene: todo me es lícito, mas no todo edifica.\n24. Ninguno busque su propio bien, sino el del otro.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "1 Co",
      "chapter": 10,
      "verse": 31,
      "endVerse": 33,
      "chapterVerses": 33,
      "label": "1 Corintios 10:31-33",
      "chapterUrl": "https://ebible.org/spaRV1909/1CO10.htm",
      "role": "complementary",
      "text": "31. Si pues coméis, ó bebéis, ó hacéis otra cosa, hacedlo todo á gloria de Dios.\n32. Sed sin ofensa á Judíos, y á Gentiles, y á la iglesia de Dios:\n33. Como también yo en todas las cosas complazco á todos, no procurando mi propio beneficio, sino el de muchos, para que sean salvos.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Edificación y gloria de Dios",
    "reason": "La búsqueda del bien ajeno y la gloria de Dios orientan las decisiones en el contexto de alimentos.",
    "limit": "La aplicación cosmética es analógica.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R33",
    "study": "SN-004",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "1 Ti",
      "chapter": 2,
      "verse": 9,
      "endVerse": 10,
      "chapterVerses": 15,
      "label": "1 Timoteo 2:9-10",
      "chapterUrl": "https://ebible.org/spaRV1909/1TI02.htm",
      "role": "principal",
      "text": "9. Asimismo también las mujeres, ataviándose en hábito honesto, con vergüenza y modestia; no con cabellos encrespados, ú oro, ó perlas, ó vestidos costosos,\n10. Sino de buenas obras, como conviene á mujeres que profesan piedad.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "1 Co",
      "chapter": 10,
      "verse": 23,
      "endVerse": 24,
      "chapterVerses": 33,
      "label": "1 Corintios 10:23-24",
      "chapterUrl": "https://ebible.org/spaRV1909/1CO10.htm",
      "role": "complementary",
      "text": "23. Todo me es lícito, mas no todo conviene: todo me es lícito, mas no todo edifica.\n24. Ninguno busque su propio bien, sino el del otro.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Responsabilidad y edificación",
    "reason": "El principio del bien ajeno complementa la evaluación de la presentación.",
    "limit": "No convierte todo uso de cosméticos en asunto indiferente.",
    "section": "hermeneutics"
  },
  {
    "id": "SN-004-R34",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "1 Ti",
      "chapter": 2,
      "verse": 9,
      "endVerse": 10,
      "chapterVerses": 15,
      "label": "1 Timoteo 2:9-10",
      "chapterUrl": "https://ebible.org/spaRV1909/1TI02.htm",
      "role": "principal",
      "text": "9. Asimismo también las mujeres, ataviándose en hábito honesto, con vergüenza y modestia; no con cabellos encrespados, ú oro, ó perlas, ó vestidos costosos,\n10. Sino de buenas obras, como conviene á mujeres que profesan piedad.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Tit",
      "chapter": 2,
      "verse": 11,
      "endVerse": 14,
      "chapterVerses": 15,
      "label": "Tito 2:11-14",
      "chapterUrl": "https://ebible.org/spaRV1909/TIT02.htm",
      "role": "complementary",
      "text": "11. Porque la gracia de Dios que trae salvación á todos los hombres, se manifestó,\n12. Enseñándonos que, renunciando á la impiedad y á los deseos mundanos, vivamos en este siglo templada, y justa, y píamente,\n13. Esperando aquella esperanza bienaventurada, y la manifestación gloriosa del gran Dios y Salvador nuestro Jesucristo,\n14. Que se dió á sí mismo por nosotros para redimirnos de toda iniquidad, y limpiar para sí un pueblo propio, celoso de buenas obras.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Paralelo léxico y moral de sensatez",
    "reason": "La familia de términos de dominio propio y el énfasis en buenas obras conectan ambas exhortaciones.",
    "limit": "No prescriben la misma norma concreta de presentación.",
    "section": "linguistic"
  },
  {
    "id": "SN-004-R35",
    "study": "SN-004",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Tit",
      "chapter": 2,
      "verse": 11,
      "endVerse": 14,
      "chapterVerses": 15,
      "label": "Tito 2:11-14",
      "chapterUrl": "https://ebible.org/spaRV1909/TIT02.htm",
      "role": "complementary",
      "text": "11. Porque la gracia de Dios que trae salvación á todos los hombres, se manifestó,\n12. Enseñándonos que, renunciando á la impiedad y á los deseos mundanos, vivamos en este siglo templada, y justa, y píamente,\n13. Esperando aquella esperanza bienaventurada, y la manifestación gloriosa del gran Dios y Salvador nuestro Jesucristo,\n14. Que se dió á sí mismo por nosotros para redimirnos de toda iniquidad, y limpiar para sí un pueblo propio, celoso de buenas obras.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Gá",
      "chapter": 5,
      "verse": 22,
      "endVerse": 23,
      "chapterVerses": 26,
      "label": "Gálatas 5:22-23",
      "chapterUrl": "https://ebible.org/spaRV1909/GAL05.htm",
      "role": "complementary",
      "text": "22. Mas el fruto del Espíritu es: caridad, gozo, paz, tolerancia, benignidad, bondad, fe,\n23. Mansedumbre, templanza: contra tales cosas no hay ley.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Convergencia sobre dominio propio",
    "reason": "La vida piadosa y el fruto del Espíritu orientan la conducta de todos.",
    "limit": "No establecen un código cosmético por sexo.",
    "section": "hermeneutics"
  },
  {
    "id": "SN-004-R36",
    "study": "SN-004",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Jer",
      "chapter": 4,
      "verse": 14,
      "chapterVerses": 31,
      "label": "Jeremías 4:14",
      "chapterUrl": "https://ebible.org/spaRV1909/JER04.htm",
      "role": "complementary",
      "text": "14. Lava de la malicia tu corazón, oh Jerusalem, para que seas salva. ¿Hasta cuándo dejarás estar en medio de ti los pensamientos de iniquidad?",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "1 P",
      "chapter": 3,
      "verse": 3,
      "endVerse": 4,
      "chapterVerses": 22,
      "label": "1 Pedro 3:3-4",
      "chapterUrl": "https://ebible.org/spaRV1909/1PE03.htm",
      "role": "principal",
      "text": "3. El adorno de las cuales no sea exterior con encrespamiento del cabello, y atavío de oro, ni en compostura de ropas;\n4. Sino el hombre del corazón que está encubierto, en incorruptible ornato de espíritu agradable y pacífico, lo cual es de grande estima delante de Dios.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Interioridad y conducta",
    "reason": "La limpieza del corazón en Jerusalén y el adorno interior en la exhortación a esposas destacan la disposición interior.",
    "limit": "Los contextos profético y apostólico son distintos; no es cita ni abolición de la presentación decorosa.",
    "section": "hermeneutics"
  },
  {
    "id": "SN-004-R37",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal",
      "text": "5. No vestirá la mujer hábito de hombre, ni el hombre vestirá ropa de mujer; porque abominación es á Jehová tu Dios cualquiera que esto hace.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Nm",
      "chapter": 31,
      "verse": 50,
      "chapterVerses": 54,
      "label": "Números 31:50",
      "chapterUrl": "https://ebible.org/spaRV1909/NUM31.htm",
      "role": "complementary",
      "text": "50. Por lo cual hemos ofrecido á Jehová ofrenda, cada uno de lo que ha hallado, vasos de oro, brazaletes, manillas, anillos, zarcillos, y cadenas, para hacer expiación por nuestras almas delante de Jehová.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Paralelo léxico de kelí",
    "reason": "El sustantivo abarca objetos de oro en la enumeración de Números.",
    "limit": "No identifica los cosméticos como artículos exclusivos de un sexo.",
    "section": "linguistic"
  },
  {
    "id": "SN-004-R38",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal",
      "text": "5. No vestirá la mujer hábito de hombre, ni el hombre vestirá ropa de mujer; porque abominación es á Jehová tu Dios cualquiera que esto hace.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Ex",
      "chapter": 35,
      "verse": 22,
      "chapterVerses": 35,
      "label": "Éxodo 35:22",
      "chapterUrl": "https://ebible.org/spaRV1909/EXO35.htm",
      "role": "complementary",
      "text": "22. Y vinieron así hombres como mujeres, todo voluntario de corazón, y trajeron cadenas y zarcillos, sortijas y brazaletes, y toda joya de oro; y cualquiera ofrecía ofrenda de oro á Jehová.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Paralelo léxico de objetos de oro",
    "reason": "La expresión kelí de oro aparece en la contribución colectiva.",
    "limit": "No determina quién llevaba cada adorno ni el referente de Deuteronomio.",
    "section": "linguistic"
  },
  {
    "id": "SN-004-R39",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal",
      "text": "5. No vestirá la mujer hábito de hombre, ni el hombre vestirá ropa de mujer; porque abominación es á Jehová tu Dios cualquiera que esto hace.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Ez",
      "chapter": 16,
      "verse": 17,
      "chapterVerses": 63,
      "label": "Ezequiel 16:17",
      "chapterUrl": "https://ebible.org/spaRV1909/EZK16.htm",
      "role": "complementary",
      "text": "17. Tomaste asimismo los vasos de tu hermosura de mi oro y de mi plata, que yo te había dado, é hicístete imágenes de hombre, y fornicaste con ellas.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Paralelo léxico en la alegoría",
    "reason": "Kelí se utiliza para objetos preciosos en Ezequiel.",
    "limit": "La coincidencia léxica no equivale a igualdad normativa.",
    "section": "linguistic"
  },
  {
    "id": "SN-004-R40",
    "study": "SN-004",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal",
      "text": "5. No vestirá la mujer hábito de hombre, ni el hombre vestirá ropa de mujer; porque abominación es á Jehová tu Dios cualquiera que esto hace.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Jer",
      "chapter": 4,
      "verse": 30,
      "chapterVerses": 31,
      "label": "Jeremías 4:30",
      "chapterUrl": "https://ebible.org/spaRV1909/JER04.htm",
      "role": "principal",
      "text": "Y tú, destruída, ¿qué harás? Bien que te vistas de grana, aunque te adornes con atavíos de oro, aunque pintes con antimonio tus ojos, en vano te engalanas; menospreciáronte los amadores, buscarán tu alma.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Diferenciación y adorno",
    "reason": "El pasaje profético menciona pintura ocular y adorno de una ciudad personificada.",
    "limit": "No demuestra que el pigmento sea simlá ni que toda pintura ocular sea femenina.",
    "section": "hermeneutics"
  },
  {
    "id": "SN-004-R41",
    "study": "SN-004",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal",
      "text": "5. No vestirá la mujer hábito de hombre, ni el hombre vestirá ropa de mujer; porque abominación es á Jehová tu Dios cualquiera que esto hace.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Ez",
      "chapter": 23,
      "verse": 40,
      "chapterVerses": 49,
      "label": "Ezequiel 23:40",
      "chapterUrl": "https://ebible.org/spaRV1909/EZK23.htm",
      "role": "principal",
      "text": "Y cuanto más, que enviaron por hombres que vienen de lejos, á los cuales había sido enviado mensajero: y he aquí vinieron; y por amor de ellos te lavaste, y alcoholaste tus ojos, y te ataviaste con adornos:",
      "version": "Reina-Valera 1909"
    },
    "nature": "Diferenciación y pintura ocular",
    "reason": "Los dos textos pertenecen a géneros distintos y requieren distinguir acto y significado.",
    "limit": "No establece prohibición universal del cosmético.",
    "section": "hermeneutics"
  },
  {
    "id": "SN-004-R42",
    "study": "SN-004",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal",
      "text": "5. No vestirá la mujer hábito de hombre, ni el hombre vestirá ropa de mujer; porque abominación es á Jehová tu Dios cualquiera que esto hace.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Mt",
      "chapter": 5,
      "verse": 17,
      "endVerse": 20,
      "chapterVerses": 48,
      "label": "Mateo 5:17-20",
      "chapterUrl": "https://ebible.org/spaRV1909/MAT05.htm",
      "role": "complementary",
      "text": "17. No penséis que he venido para abrogar la ley ó los profetas: no he venido para abrogar, sino á cumplir.\n18. Porque de cierto os digo, que hasta que perezca el cielo y la tierra, ni una jota ni un tilde perecerá de la ley, hasta que todas las cosas sean hechas.\n19. De manera que cualquiera que infringiere uno de estos mandamientos muy pequeños, y así enseñare á los hombres, muy pequeño será llamado en el reino de los cielos: mas cualquiera que hiciere y enseñare, éste será llamado grande en el reino de los cielos.\n20. Porque os digo, que si vuestra justicia no fuere mayor que la de los escribas y de los Fariseos, no entraréis en el reino de los cielos.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Continuidad y cumplimiento",
    "reason": "La aplicación mosaica debe interpretarse a la luz del cumplimiento en Cristo.",
    "limit": "Mateo no resuelve individualmente la aplicación de Deuteronomio 22:5.",
    "section": "hermeneutics"
  },
  {
    "id": "SN-004-R43",
    "study": "SN-004",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Mt",
      "chapter": 5,
      "verse": 17,
      "endVerse": 20,
      "chapterVerses": 48,
      "label": "Mateo 5:17-20",
      "chapterUrl": "https://ebible.org/spaRV1909/MAT05.htm",
      "role": "complementary",
      "text": "17. No penséis que he venido para abrogar la ley ó los profetas: no he venido para abrogar, sino á cumplir.\n18. Porque de cierto os digo, que hasta que perezca el cielo y la tierra, ni una jota ni un tilde perecerá de la ley, hasta que todas las cosas sean hechas.\n19. De manera que cualquiera que infringiere uno de estos mandamientos muy pequeños, y así enseñare á los hombres, muy pequeño será llamado en el reino de los cielos: mas cualquiera que hiciere y enseñare, éste será llamado grande en el reino de los cielos.\n20. Porque os digo, que si vuestra justicia no fuere mayor que la de los escribas y de los Fariseos, no entraréis en el reino de los cielos.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Hch",
      "chapter": 15,
      "verse": 19,
      "endVerse": 21,
      "chapterVerses": 41,
      "label": "Hechos 15:19-21",
      "chapterUrl": "https://ebible.org/spaRV1909/ACT15.htm",
      "role": "complementary",
      "text": "19. Por lo cual yo juzgo, que los que de los Gentiles se convierten á Dios, no han de ser inquietados;\n20. Sino escribirles que se aparten de las contaminaciones de los ídolos, y de fornicación, y de ahogado, y de sangre.\n21. Porque Moisés desde los tiempos antiguos tiene en cada ciudad quien le predique en las sinagogas, donde es leído cada sábado.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Ley y recepción de gentiles",
    "reason": "Hechos sitúa el conflicto en el marco de la incorporación de gentiles.",
    "limit": "No se deduce derogación o continuidad automática de cada norma.",
    "section": "hermeneutics"
  },
  {
    "id": "SN-004-R44",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Hch",
      "chapter": 15,
      "verse": 19,
      "endVerse": 21,
      "chapterVerses": 41,
      "label": "Hechos 15:19-21",
      "chapterUrl": "https://ebible.org/spaRV1909/ACT15.htm",
      "role": "complementary",
      "text": "19. Por lo cual yo juzgo, que los que de los Gentiles se convierten á Dios, no han de ser inquietados;\n20. Sino escribirles que se aparten de las contaminaciones de los ídolos, y de fornicación, y de ahogado, y de sangre.\n21. Porque Moisés desde los tiempos antiguos tiene en cada ciudad quien le predique en las sinagogas, donde es leído cada sábado.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Hch",
      "chapter": 15,
      "verse": 28,
      "endVerse": 29,
      "chapterVerses": 41,
      "label": "Hechos 15:28-29",
      "chapterUrl": "https://ebible.org/spaRV1909/ACT15.htm",
      "role": "complementary",
      "text": "28. Que ha parecido bien al Espíritu Santo, y á nosotros, no imponeros ninguna carga más que estas cosas necesarias:\n29. Que os abstengáis de cosas sacrificadas á ídolos, y de sangre, y de ahogado, y de fornicación; de las cuales cosas si os guardareis, bien haréis. Pasadlo bien.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Decisión y carta apostólica",
    "reason": "La carta comunica la decisión sobre las abstenciones en el conflicto.",
    "limit": "No constituye un catálogo exhaustivo de ética cristiana.",
    "section": "hermeneutics"
  },
  {
    "id": "SN-004-R45",
    "study": "SN-004",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Dt",
      "chapter": 22,
      "verse": 5,
      "chapterVerses": 30,
      "label": "Deuteronomio 22:5",
      "chapterUrl": "https://ebible.org/spaRV1909/DEU22.htm",
      "role": "principal",
      "text": "5. No vestirá la mujer hábito de hombre, ni el hombre vestirá ropa de mujer; porque abominación es á Jehová tu Dios cualquiera que esto hace.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "1 Co",
      "chapter": 11,
      "verse": 2,
      "endVerse": 6,
      "chapterVerses": 34,
      "label": "1 Corintios 11:2-6",
      "chapterUrl": "https://ebible.org/spaRV1909/1CO11.htm",
      "role": "principal",
      "text": "2. Y os alabo, hermanos, que en todo os acordáis de mí, y retenéis las instrucciones mías, de la manera que os enseñé.\n3. Mas quiero que sepáis, que Cristo es la cabeza de todo varón; y el varón es la cabeza de la mujer; y Dios la cabeza de Cristo.\n4. Todo varón que ora ó profetiza cubierta la cabeza, afrenta su cabeza.\n5. Mas toda mujer que ora ó profetiza no cubierta su cabeza, afrenta su cabeza; porque lo mismo es que si se rayese.\n6. Porque si la mujer no se cubre, trasquílese también: y si es deshonesto á la mujer trasquilarse ó raerse, cúbrase.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Diferenciación y presentación",
    "reason": "Ambos pasajes distinguen aspectos de presentación por sexo en contextos diferentes.",
    "limit": "No se establece equivalencia directa con maquillaje.",
    "section": "hermeneutics"
  },
  {
    "id": "SN-004-R46",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "1 Co",
      "chapter": 11,
      "verse": 2,
      "endVerse": 6,
      "chapterVerses": 34,
      "label": "1 Corintios 11:2-6",
      "chapterUrl": "https://ebible.org/spaRV1909/1CO11.htm",
      "role": "principal",
      "text": "2. Y os alabo, hermanos, que en todo os acordáis de mí, y retenéis las instrucciones mías, de la manera que os enseñé.\n3. Mas quiero que sepáis, que Cristo es la cabeza de todo varón; y el varón es la cabeza de la mujer; y Dios la cabeza de Cristo.\n4. Todo varón que ora ó profetiza cubierta la cabeza, afrenta su cabeza.\n5. Mas toda mujer que ora ó profetiza no cubierta su cabeza, afrenta su cabeza; porque lo mismo es que si se rayese.\n6. Porque si la mujer no se cubre, trasquílese también: y si es deshonesto á la mujer trasquilarse ó raerse, cúbrase.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "1 Co",
      "chapter": 11,
      "verse": 7,
      "endVerse": 12,
      "chapterVerses": 34,
      "label": "1 Corintios 11:7-12",
      "chapterUrl": "https://ebible.org/spaRV1909/1CO11.htm",
      "role": "principal",
      "text": "7. Porque el varón no ha de cubrir la cabeza, porque es imagen y gloria de Dios: mas la mujer es gloria del varón.\n8. Porque el varón no es de la mujer, sino la mujer del varón.\n9. Porque tampoco el varón fué criado por causa de la mujer, sino la mujer por causa del varón.\n10. Por lo cual, la mujer debe tener señal de potestad sobre su cabeza, por causa de los ángeles.\n11. Mas ni el varón sin la mujer, ni la mujer sin el varón, en el Señor.\n12. Porque como la mujer es del varón, así también el varón es por la mujer: empero todo de Dios.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Unidad argumentativa de 1 Corintios 11",
    "reason": "El argumento de presentación en oración y profecía se vincula con creación e interdependencia.",
    "limit": "No enumera productos cosméticos.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R47",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "1 Co",
      "chapter": 11,
      "verse": 7,
      "endVerse": 12,
      "chapterVerses": 34,
      "label": "1 Corintios 11:7-12",
      "chapterUrl": "https://ebible.org/spaRV1909/1CO11.htm",
      "role": "principal",
      "text": "7. Porque el varón no ha de cubrir la cabeza, porque es imagen y gloria de Dios: mas la mujer es gloria del varón.\n8. Porque el varón no es de la mujer, sino la mujer del varón.\n9. Porque tampoco el varón fué criado por causa de la mujer, sino la mujer por causa del varón.\n10. Por lo cual, la mujer debe tener señal de potestad sobre su cabeza, por causa de los ángeles.\n11. Mas ni el varón sin la mujer, ni la mujer sin el varón, en el Señor.\n12. Porque como la mujer es del varón, así también el varón es por la mujer: empero todo de Dios.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "1 Co",
      "chapter": 11,
      "verse": 13,
      "endVerse": 16,
      "chapterVerses": 34,
      "label": "1 Corintios 11:13-16",
      "chapterUrl": "https://ebible.org/spaRV1909/1CO11.htm",
      "role": "principal",
      "text": "13. Juzgad vosotros mismos: ¿es honesto orar la mujer á Dios no cubierta?\n14. La misma naturaleza ¿no os enseña que al hombre sea deshonesto criar cabello?\n15. Por el contrario, á la mujer criar el cabello le es honroso; porque en lugar de velo le es dado el cabello.\n16. Con todo eso, si alguno parece ser contencioso, nosotros no tenemos tal costumbre, ni las iglesias de Dios.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Unidad de creación, honra y costumbre",
    "reason": "Pablo desarrolla su argumentación sobre la presentación de la cabeza.",
    "limit": "Se mantienen las cuestiones interpretativas sobre cabello y cubierta.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R48",
    "study": "SN-004",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "1 Co",
      "chapter": 11,
      "verse": 13,
      "endVerse": 16,
      "chapterVerses": 34,
      "label": "1 Corintios 11:13-16",
      "chapterUrl": "https://ebible.org/spaRV1909/1CO11.htm",
      "role": "principal",
      "text": "13. Juzgad vosotros mismos: ¿es honesto orar la mujer á Dios no cubierta?\n14. La misma naturaleza ¿no os enseña que al hombre sea deshonesto criar cabello?\n15. Por el contrario, á la mujer criar el cabello le es honroso; porque en lugar de velo le es dado el cabello.\n16. Con todo eso, si alguno parece ser contencioso, nosotros no tenemos tal costumbre, ni las iglesias de Dios.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "1 Ti",
      "chapter": 2,
      "verse": 9,
      "endVerse": 10,
      "chapterVerses": 15,
      "label": "1 Timoteo 2:9-10",
      "chapterUrl": "https://ebible.org/spaRV1909/1TI02.htm",
      "role": "principal",
      "text": "9. Asimismo también las mujeres, ataviándose en hábito honesto, con vergüenza y modestia; no con cabellos encrespados, ú oro, ó perlas, ó vestidos costosos,\n10. Sino de buenas obras, como conviene á mujeres que profesan piedad.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Presentación y decoro",
    "reason": "Las exhortaciones sobre presentación se examinan conjuntamente.",
    "limit": "No son reglas idénticas ni contienen un código cosmético.",
    "section": "hermeneutics"
  },
  {
    "id": "SN-004-R49",
    "study": "SN-004",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Ro",
      "chapter": 14,
      "verse": 1,
      "endVerse": 4,
      "chapterVerses": 23,
      "label": "Romanos 14:1-4",
      "chapterUrl": "https://ebible.org/spaRV1909/ROM14.htm",
      "role": "complementary",
      "text": "1. RECIBID al flaco en la fe, pero no para contiendas de disputas.\n2. Porque uno cree que se ha de comer de todas cosas: otro que es débil, come legumbres.\n3. El que come, no menosprecie al que no come: y el que no come, no juzgue al que come; porque Dios le ha levantado.\n4. ¿Tú quién eres que juzgas al siervo ajeno? para su señor está en pie, ó cae: mas se afirmará; que poderoso es el Señor para afirmarle.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Stg",
      "chapter": 2,
      "verse": 8,
      "endVerse": 9,
      "chapterVerses": 26,
      "label": "Santiago 2:8-9",
      "chapterUrl": "https://ebible.org/spaRV1909/JAS02.htm",
      "role": "complementary",
      "text": "8. Si en verdad cumplís vosotros la ley real, conforme á la Escritura: Amarás á tu prójimo como á ti mismo, bien hacéis:\n9. Mas si hacéis acepción de personas, cometéis pecado, y sois reconvenidos de la ley como transgresores.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Rechazo de juicio y parcialidad",
    "reason": "Las exhortaciones orientan el respeto mutuo sin valorar al prójimo por apariencia.",
    "limit": "Romanos trata disputas alimentarias y Santiago la parcialidad.",
    "section": "hermeneutics"
  },
  {
    "id": "SN-004-R50",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Ro",
      "chapter": 14,
      "verse": 1,
      "endVerse": 4,
      "chapterVerses": 23,
      "label": "Romanos 14:1-4",
      "chapterUrl": "https://ebible.org/spaRV1909/ROM14.htm",
      "role": "complementary",
      "text": "1. RECIBID al flaco en la fe, pero no para contiendas de disputas.\n2. Porque uno cree que se ha de comer de todas cosas: otro que es débil, come legumbres.\n3. El que come, no menosprecie al que no come: y el que no come, no juzgue al que come; porque Dios le ha levantado.\n4. ¿Tú quién eres que juzgas al siervo ajeno? para su señor está en pie, ó cae: mas se afirmará; que poderoso es el Señor para afirmarle.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Ro",
      "chapter": 14,
      "verse": 13,
      "chapterVerses": 23,
      "label": "Romanos 14:13",
      "chapterUrl": "https://ebible.org/spaRV1909/ROM14.htm",
      "role": "complementary",
      "text": "13. Así que, no juzguemos más los unos de los otros: antes bien juzgad de no poner tropiezo ó escándalo al hermano.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Contexto de convivencia",
    "reason": "Recibir al hermano se relaciona con evitar tropiezo.",
    "limit": "No transforma el pecado expreso en asunto indiferente.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R51",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Ro",
      "chapter": 14,
      "verse": 13,
      "chapterVerses": 23,
      "label": "Romanos 14:13",
      "chapterUrl": "https://ebible.org/spaRV1909/ROM14.htm",
      "role": "complementary",
      "text": "13. Así que, no juzguemos más los unos de los otros: antes bien juzgad de no poner tropiezo ó escándalo al hermano.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Ro",
      "chapter": 14,
      "verse": 19,
      "chapterVerses": 23,
      "label": "Romanos 14:19",
      "chapterUrl": "https://ebible.org/spaRV1909/ROM14.htm",
      "role": "complementary",
      "text": "19. Así que, sigamos lo que hace á la paz, y á la edificación de los unos á los otros.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Contexto de edificación",
    "reason": "Evitar tropiezo se relaciona con paz y edificación.",
    "limit": "No basta el desacuerdo de otros para imponer una norma.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R52",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Ro",
      "chapter": 14,
      "verse": 19,
      "chapterVerses": 23,
      "label": "Romanos 14:19",
      "chapterUrl": "https://ebible.org/spaRV1909/ROM14.htm",
      "role": "complementary",
      "text": "19. Así que, sigamos lo que hace á la paz, y á la edificación de los unos á los otros.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Ro",
      "chapter": 14,
      "verse": 22,
      "endVerse": 23,
      "chapterVerses": 23,
      "label": "Romanos 14:22-23",
      "chapterUrl": "https://ebible.org/spaRV1909/ROM14.htm",
      "role": "complementary",
      "text": "22. ¿Tienes tú fe? Tenla para contigo delante de Dios. Bienaventurado el que no se condena á sí mismo con lo que aprueba.\n23. Mas el que hace diferencia, si comiere, es condenado, porque no comió por fe: y todo lo que no es de fe, es pecado.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Contexto de conciencia",
    "reason": "La convivencia y responsabilidad ante Dios se desarrollan en el mismo capítulo.",
    "limit": "No autoriza desobediencia a mandatos.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R53",
    "study": "SN-004",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Ro",
      "chapter": 14,
      "verse": 19,
      "chapterVerses": 23,
      "label": "Romanos 14:19",
      "chapterUrl": "https://ebible.org/spaRV1909/ROM14.htm",
      "role": "complementary",
      "text": "19. Así que, sigamos lo que hace á la paz, y á la edificación de los unos á los otros.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "1 Co",
      "chapter": 10,
      "verse": 23,
      "endVerse": 24,
      "chapterVerses": 33,
      "label": "1 Corintios 10:23-24",
      "chapterUrl": "https://ebible.org/spaRV1909/1CO10.htm",
      "role": "complementary",
      "text": "23. Todo me es lícito, mas no todo conviene: todo me es lícito, mas no todo edifica.\n24. Ninguno busque su propio bien, sino el del otro.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Edificación y bien del prójimo",
    "reason": "Ambos textos orientan decisiones en contextos alimentarios.",
    "limit": "Su aplicación cosmética es analógica.",
    "section": "hermeneutics"
  },
  {
    "id": "SN-004-R54",
    "study": "SN-004",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Ef",
      "chapter": 4,
      "verse": 25,
      "chapterVerses": 32,
      "label": "Efesios 4:25",
      "chapterUrl": "https://ebible.org/spaRV1909/EPH04.htm",
      "role": "complementary",
      "text": "25. Por lo cual, dejada la mentira, hablad verdad cada uno con su prójimo; porque somos miembros los unos de los otros.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "1 Ti",
      "chapter": 2,
      "verse": 9,
      "endVerse": 10,
      "chapterVerses": 15,
      "label": "1 Timoteo 2:9-10",
      "chapterUrl": "https://ebible.org/spaRV1909/1TI02.htm",
      "role": "principal",
      "text": "9. Asimismo también las mujeres, ataviándose en hábito honesto, con vergüenza y modestia; no con cabellos encrespados, ú oro, ó perlas, ó vestidos costosos,\n10. Sino de buenas obras, como conviene á mujeres que profesan piedad.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Veracidad y conducta",
    "reason": "La profesión de piedad debe corresponder a una conducta veraz.",
    "limit": "El arreglo visible no constituye automáticamente mentira.",
    "section": "hermeneutics"
  },
  {
    "id": "SN-004-R55",
    "study": "SN-004",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Mr",
      "chapter": 7,
      "verse": 6,
      "endVerse": 9,
      "chapterVerses": 37,
      "label": "Marcos 7:6-9",
      "chapterUrl": "https://ebible.org/spaRV1909/MRK07.htm",
      "role": "principal",
      "text": "6. Y respondiendo él, les dijo: Hipócritas, bien profetizó de vosotros Isaías, como está escrito: Este pueblo con los labios me honra, mas su corazón lejos está de mí.\n7. Y en vano me honran, enseñando como doctrinas mandamientos de hombres.\n8. Porque dejando el mandamiento de Dios, tenéis la tradición de los hombres; las lavaduras de los jarros y de los vasos de beber: y hacéis otras muchas cosas semejantes.\n9. Les decía también: Bien invalidáis el mandamiento de Dios para guardar vuestra tradición.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Col",
      "chapter": 2,
      "verse": 20,
      "endVerse": 23,
      "chapterVerses": 23,
      "label": "Colosenses 2:20-23",
      "chapterUrl": "https://ebible.org/spaRV1909/COL02.htm",
      "role": "complementary",
      "text": "20. Pues si sois muertos con Cristo cuanto á los rudimentos del mundo, ¿por qué como si vivieseis al mundo, os sometéis á ordenanzas,\n21. Tales como, No manejes, ni gustes, ni aun toques,\n22. (Las cuales cosas son todas para destrucción en el uso mismo), en conformidad á mandamientos y doctrinas de hombres?\n23. Tales cosas tienen á la verdad cierta reputación de sabiduría en culto voluntario, y humildad, y en duro trato del cuerpo; no en alguna honra para el saciar de la carne.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Tradiciones y ordenanzas humanas",
    "reason": "Ambos textos cuestionan prácticas humanas que desplazan la realidad de la obediencia a Dios.",
    "limit": "No condenan toda disciplina ni toda abstención voluntaria.",
    "section": "hermeneutics"
  },
  {
    "id": "SN-004-R56",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Mr",
      "chapter": 7,
      "verse": 6,
      "endVerse": 9,
      "chapterVerses": 37,
      "label": "Marcos 7:6-9",
      "chapterUrl": "https://ebible.org/spaRV1909/MRK07.htm",
      "role": "principal",
      "text": "6. Y respondiendo él, les dijo: Hipócritas, bien profetizó de vosotros Isaías, como está escrito: Este pueblo con los labios me honra, mas su corazón lejos está de mí.\n7. Y en vano me honran, enseñando como doctrinas mandamientos de hombres.\n8. Porque dejando el mandamiento de Dios, tenéis la tradición de los hombres; las lavaduras de los jarros y de los vasos de beber: y hacéis otras muchas cosas semejantes.\n9. Les decía también: Bien invalidáis el mandamiento de Dios para guardar vuestra tradición.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Mr",
      "chapter": 7,
      "verse": 20,
      "endVerse": 23,
      "chapterVerses": 37,
      "label": "Marcos 7:20-23",
      "chapterUrl": "https://ebible.org/spaRV1909/MRK07.htm",
      "role": "complementary",
      "text": "20. Mas decía, que lo que del hombre sale, aquello contamina al hombre.\n21. Porque de dentro, del corazón de los hombres, salen los malos pensamientos, los adulterios, las fornicaciones, los homicidios,\n22. Los hurtos, las avaricias, las maldades, el engaño, las desvergüenzas, el ojo maligno, las injurias, la soberbia, la insensatez.\n23. Todas estas maldades de dentro salen, y contaminan al hombre.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Contexto de la controversia sobre pureza",
    "reason": "Jesús distingue mandamientos y tradiciones y explica la contaminación que procede del corazón.",
    "limit": "El contexto no establece permiso cosmético general.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R57",
    "study": "SN-004",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "2 Ti",
      "chapter": 3,
      "verse": 16,
      "endVerse": 17,
      "chapterVerses": 17,
      "label": "2 Timoteo 3:16-17",
      "chapterUrl": "https://ebible.org/spaRV1909/2TI03.htm",
      "role": "complementary",
      "text": "16. Toda Escritura es inspirada divinamente y útil para enseñar, para redargüir, para corregir, para instituir en justicia,\n17. Para que el hombre de Dios sea perfecto, enteramente instruído para toda buena obra.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Hch",
      "chapter": 17,
      "verse": 11,
      "chapterVerses": 34,
      "label": "Hechos 17:11",
      "chapterUrl": "https://ebible.org/spaRV1909/ACT17.htm",
      "role": "complementary",
      "text": "11. Y fueron éstos más nobles que los que estaban en Tesalónica, pues recibieron la palabra con toda solicitud, escudriñando cada día las Escrituras, si estas cosas eran así.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Autoridad y examen de las Escrituras",
    "reason": "La formación por la Escritura y el examen del mensaje ilustran la subordinación de interpretaciones.",
    "limit": "No resuelven automáticamente toda controversia.",
    "section": "hermeneutics"
  },
  {
    "id": "SN-004-R58",
    "study": "SN-004",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "2 Ti",
      "chapter": 3,
      "verse": 16,
      "endVerse": 17,
      "chapterVerses": 17,
      "label": "2 Timoteo 3:16-17",
      "chapterUrl": "https://ebible.org/spaRV1909/2TI03.htm",
      "role": "complementary",
      "text": "16. Toda Escritura es inspirada divinamente y útil para enseñar, para redargüir, para corregir, para instituir en justicia,\n17. Para que el hombre de Dios sea perfecto, enteramente instruído para toda buena obra.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Mr",
      "chapter": 7,
      "verse": 6,
      "endVerse": 9,
      "chapterVerses": 37,
      "label": "Marcos 7:6-9",
      "chapterUrl": "https://ebible.org/spaRV1909/MRK07.htm",
      "role": "principal",
      "text": "6. Y respondiendo él, les dijo: Hipócritas, bien profetizó de vosotros Isaías, como está escrito: Este pueblo con los labios me honra, mas su corazón lejos está de mí.\n7. Y en vano me honran, enseñando como doctrinas mandamientos de hombres.\n8. Porque dejando el mandamiento de Dios, tenéis la tradición de los hombres; las lavaduras de los jarros y de los vasos de beber: y hacéis otras muchas cosas semejantes.\n9. Les decía también: Bien invalidáis el mandamiento de Dios para guardar vuestra tradición.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Autoridad bíblica y tradición",
    "reason": "La autoridad de la Escritura orienta la evaluación de los mandatos humanos.",
    "limit": "No se identifica toda norma eclesial como contraria a la Escritura.",
    "section": "hermeneutics"
  },
  {
    "id": "SN-004-R59",
    "study": "SN-004",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Col",
      "chapter": 2,
      "verse": 20,
      "endVerse": 23,
      "chapterVerses": 23,
      "label": "Colosenses 2:20-23",
      "chapterUrl": "https://ebible.org/spaRV1909/COL02.htm",
      "role": "complementary",
      "text": "20. Pues si sois muertos con Cristo cuanto á los rudimentos del mundo, ¿por qué como si vivieseis al mundo, os sometéis á ordenanzas,\n21. Tales como, No manejes, ni gustes, ni aun toques,\n22. (Las cuales cosas son todas para destrucción en el uso mismo), en conformidad á mandamientos y doctrinas de hombres?\n23. Tales cosas tienen á la verdad cierta reputación de sabiduría en culto voluntario, y humildad, y en duro trato del cuerpo; no en alguna honra para el saciar de la carne.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Ro",
      "chapter": 14,
      "verse": 22,
      "endVerse": 23,
      "chapterVerses": 23,
      "label": "Romanos 14:22-23",
      "chapterUrl": "https://ebible.org/spaRV1909/ROM14.htm",
      "role": "complementary",
      "text": "22. ¿Tienes tú fe? Tenla para contigo delante de Dios. Bienaventurado el que no se condena á sí mismo con lo que aprueba.\n23. Mas el que hace diferencia, si comiere, es condenado, porque no comió por fe: y todo lo que no es de fe, es pecado.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Ascetismo y conciencia",
    "reason": "Se distingue la abstención de conciencia de la imposición de ordenanzas.",
    "limit": "Los contextos son distintos y no autorizan transgredir mandatos.",
    "section": "hermeneutics"
  },
  {
    "id": "SN-004-R60",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Is",
      "chapter": 3,
      "verse": 16,
      "endVerse": 17,
      "chapterVerses": 26,
      "label": "Isaías 3:16-17",
      "chapterUrl": "https://ebible.org/spaRV1909/ISA03.htm",
      "role": "principal",
      "text": "16. Asimismo dice Jehová: Por cuanto las hijas de Sión se ensoberbecen, y andan cuellierguidas y los ojos descompuestos; cuando andan van danzando, y haciendo son con los pies:\n17. Por tanto, pelará el Señor la mollera de las hijas de Sión, y Jehová descubrirá sus vergüenzas.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Is",
      "chapter": 3,
      "verse": 18,
      "endVerse": 23,
      "chapterVerses": 26,
      "label": "Isaías 3:18-23",
      "chapterUrl": "https://ebible.org/spaRV1909/ISA03.htm",
      "role": "complementary",
      "text": "18. Aquel día quitará el Señor el atavío de los calzados, y las redecillas, y las lunetas;\n19. Los collares, y los joyeles, y los brazaletes;\n20. Las escofietas, y los atavíos de las piernas, los partidores del pelo, los pomitos de olor, y los zarcillos;\n21. Los anillos, y los joyeles de las narices;\n22. Las ropas de remuda, los mantoncillos, los velos, y los alfileres;\n23. Los espejos, los pañizuelos, las gasas, y los tocados.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Acusación y juicio profético",
    "reason": "La altivez de las hijas de Sion enmarca la retirada de los adornos.",
    "limit": "No se deduce una prohibición de todos los objetos.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R61",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Is",
      "chapter": 3,
      "verse": 18,
      "endVerse": 23,
      "chapterVerses": 26,
      "label": "Isaías 3:18-23",
      "chapterUrl": "https://ebible.org/spaRV1909/ISA03.htm",
      "role": "complementary",
      "text": "18. Aquel día quitará el Señor el atavío de los calzados, y las redecillas, y las lunetas;\n19. Los collares, y los joyeles, y los brazaletes;\n20. Las escofietas, y los atavíos de las piernas, los partidores del pelo, los pomitos de olor, y los zarcillos;\n21. Los anillos, y los joyeles de las narices;\n22. Las ropas de remuda, los mantoncillos, los velos, y los alfileres;\n23. Los espejos, los pañizuelos, las gasas, y los tocados.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Is",
      "chapter": 3,
      "verse": 24,
      "endVerse": 26,
      "chapterVerses": 26,
      "label": "Isaías 3:24-26",
      "chapterUrl": "https://ebible.org/spaRV1909/ISA03.htm",
      "role": "complementary",
      "text": "24. Y será que en lugar de los perfumes aromáticos vendrá hediondez; y desgarrón en lugar de cinta; y calvez en lugar de la compostura del cabello; y en lugar de faja ceñimiento de saco; y quemadura en vez de hermosura.\n25. Tus varones caerán á cuchillo, y tu fuerza en la guerra.\n26. Sus puertas se entristecerán y enlutarán, y ella, desamparada, sentaráse en tierra.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Continuidad del juicio",
    "reason": "La retirada de prendas y adornos continúa con la descripción de calamidad y duelo.",
    "limit": "No es catálogo de cosméticos prohibidos.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R62",
    "study": "SN-004",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Is",
      "chapter": 3,
      "verse": 16,
      "endVerse": 17,
      "chapterVerses": 26,
      "label": "Isaías 3:16-17",
      "chapterUrl": "https://ebible.org/spaRV1909/ISA03.htm",
      "role": "principal",
      "text": "16. Asimismo dice Jehová: Por cuanto las hijas de Sión se ensoberbecen, y andan cuellierguidas y los ojos descompuestos; cuando andan van danzando, y haciendo son con los pies:\n17. Por tanto, pelará el Señor la mollera de las hijas de Sión, y Jehová descubrirá sus vergüenzas.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "1 Ti",
      "chapter": 2,
      "verse": 9,
      "endVerse": 10,
      "chapterVerses": 15,
      "label": "1 Timoteo 2:9-10",
      "chapterUrl": "https://ebible.org/spaRV1909/1TI02.htm",
      "role": "principal",
      "text": "9. Asimismo también las mujeres, ataviándose en hábito honesto, con vergüenza y modestia; no con cabellos encrespados, ú oro, ó perlas, ó vestidos costosos,\n10. Sino de buenas obras, como conviene á mujeres que profesan piedad.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Soberbia y presentación",
    "reason": "El juicio de Sion y la exhortación apostólica aportan criterios sobre ostentación.",
    "limit": "No son mandatos idénticos ni prohíben expresamente el maquillaje.",
    "section": "hermeneutics"
  },
  {
    "id": "SN-004-R63",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "2 R",
      "chapter": 9,
      "verse": 30,
      "chapterVerses": 37,
      "label": "2 Reyes 9:30",
      "chapterUrl": "https://ebible.org/spaRV1909/2KI09.htm",
      "role": "principal",
      "text": "Vino después Jehú á Jezreel: y como Jezabel lo oyó, adornó sus ojos con alcohol, y atavió su cabeza, y asomóse á una ventana.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Ap",
      "chapter": 2,
      "verse": 20,
      "chapterVerses": 29,
      "label": "Apocalipsis 2:20",
      "chapterUrl": "https://ebible.org/spaRV1909/REV02.htm",
      "role": "complementary",
      "text": "20. Mas tengo unas pocas cosas contra ti: porque permites aquella mujer Jezabel (que se dice profetisa) enseñar, y engañar á mis siervos, á fornicar, y á comer cosas ofrecidas á los ídolos.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Alusión onomástica y temática",
    "reason": "El nombre Jezabel reaparece en la denuncia de inmoralidad e idolatría.",
    "limit": "Apocalipsis 2:20 no menciona cosméticos.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R64",
    "study": "SN-004",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Jer",
      "chapter": 4,
      "verse": 30,
      "chapterVerses": 31,
      "label": "Jeremías 4:30",
      "chapterUrl": "https://ebible.org/spaRV1909/JER04.htm",
      "role": "principal",
      "text": "Y tú, destruída, ¿qué harás? Bien que te vistas de grana, aunque te adornes con atavíos de oro, aunque pintes con antimonio tus ojos, en vano te engalanas; menospreciáronte los amadores, buscarán tu alma.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Ap",
      "chapter": 17,
      "verse": 4,
      "endVerse": 6,
      "chapterVerses": 18,
      "label": "Apocalipsis 17:4-6",
      "chapterUrl": "https://ebible.org/spaRV1909/REV17.htm",
      "role": "principal",
      "text": "4. Y la mujer estaba vestida de púrpura y de escarlata, y dorada con oro, y adornada de piedras preciosas y de perlas, teniendo un cáliz de oro en su mano lleno de abominaciones, y de la suciedad de su fornicación;\n5. Y en su frente un nombre escrito: MISTERIO, BABILONIA LA GRANDE, LA MADRE DE LAS FORNICACIONES Y DE LAS ABOMINACIONES DE LA TIERRA.\n6. Y vi la mujer embriagada de la sangre de los santos, y de la sangre de los mártires de Jesús: y cuando la vi, quedé maravillado de grande admiración.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Imágenes proféticas de infidelidad",
    "reason": "Las ciudades o poderes personificados se describen mediante imágenes de seducción y lujo.",
    "limit": "Los elementos simbólicos no se convierten automáticamente en normas materiales.",
    "section": "hermeneutics"
  },
  {
    "id": "SN-004-R65",
    "study": "SN-004",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Ez",
      "chapter": 23,
      "verse": 40,
      "chapterVerses": 49,
      "label": "Ezequiel 23:40",
      "chapterUrl": "https://ebible.org/spaRV1909/EZK23.htm",
      "role": "principal",
      "text": "Y cuanto más, que enviaron por hombres que vienen de lejos, á los cuales había sido enviado mensajero: y he aquí vinieron; y por amor de ellos te lavaste, y alcoholaste tus ojos, y te ataviaste con adornos:",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Ap",
      "chapter": 17,
      "verse": 4,
      "endVerse": 6,
      "chapterVerses": 18,
      "label": "Apocalipsis 17:4-6",
      "chapterUrl": "https://ebible.org/spaRV1909/REV17.htm",
      "role": "principal",
      "text": "4. Y la mujer estaba vestida de púrpura y de escarlata, y dorada con oro, y adornada de piedras preciosas y de perlas, teniendo un cáliz de oro en su mano lleno de abominaciones, y de la suciedad de su fornicación;\n5. Y en su frente un nombre escrito: MISTERIO, BABILONIA LA GRANDE, LA MADRE DE LAS FORNICACIONES Y DE LAS ABOMINACIONES DE LA TIERRA.\n6. Y vi la mujer embriagada de la sangre de los santos, y de la sangre de los mártires de Jesús: y cuando la vi, quedé maravillado de grande admiración.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Convergencia de imágenes de infidelidad",
    "reason": "La representación de infidelidad y corrupción utiliza adornos y riqueza.",
    "limit": "No prueba que todo adorno sea intrínsecamente malo.",
    "section": "hermeneutics"
  },
  {
    "id": "SN-004-R66",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Ap",
      "chapter": 17,
      "verse": 4,
      "endVerse": 6,
      "chapterVerses": 18,
      "label": "Apocalipsis 17:4-6",
      "chapterUrl": "https://ebible.org/spaRV1909/REV17.htm",
      "role": "principal",
      "text": "4. Y la mujer estaba vestida de púrpura y de escarlata, y dorada con oro, y adornada de piedras preciosas y de perlas, teniendo un cáliz de oro en su mano lleno de abominaciones, y de la suciedad de su fornicación;\n5. Y en su frente un nombre escrito: MISTERIO, BABILONIA LA GRANDE, LA MADRE DE LAS FORNICACIONES Y DE LAS ABOMINACIONES DE LA TIERRA.\n6. Y vi la mujer embriagada de la sangre de los santos, y de la sangre de los mártires de Jesús: y cuando la vi, quedé maravillado de grande admiración.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Ap",
      "chapter": 19,
      "verse": 7,
      "endVerse": 8,
      "chapterVerses": 21,
      "label": "Apocalipsis 19:7-8",
      "chapterUrl": "https://ebible.org/spaRV1909/REV19.htm",
      "role": "complementary",
      "text": "7. Gocémonos y alegrémonos y démosle gloria; porque son venidas las bodas del Cordero, y su esposa se ha aparejado.\n8. Y le fué dado que se vista de lino fino, limpio y brillante: porque el lino fino son las justificaciones de los santos.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Contraste apocalíptico",
    "reason": "Babilonia y la esposa del Cordero representan realidades morales opuestas.",
    "limit": "No se identifica toda apariencia lujosa con Babilonia.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R67",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Ap",
      "chapter": 19,
      "verse": 7,
      "endVerse": 8,
      "chapterVerses": 21,
      "label": "Apocalipsis 19:7-8",
      "chapterUrl": "https://ebible.org/spaRV1909/REV19.htm",
      "role": "complementary",
      "text": "7. Gocémonos y alegrémonos y démosle gloria; porque son venidas las bodas del Cordero, y su esposa se ha aparejado.\n8. Y le fué dado que se vista de lino fino, limpio y brillante: porque el lino fino son las justificaciones de los santos.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Ap",
      "chapter": 21,
      "verse": 2,
      "chapterVerses": 27,
      "label": "Apocalipsis 21:2",
      "chapterUrl": "https://ebible.org/spaRV1909/REV21.htm",
      "role": "complementary",
      "text": "2. Y yo Juan vi la santa ciudad, Jerusalem nueva, que descendía del cielo, de Dios, dispuesta como una esposa ataviada para su marido.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Imagen nupcial",
    "reason": "La esposa del Cordero y la nueva Jerusalén comparten el simbolismo nupcial.",
    "limit": "No prescribe una forma de maquillaje.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R68",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Ap",
      "chapter": 21,
      "verse": 2,
      "chapterVerses": 27,
      "label": "Apocalipsis 21:2",
      "chapterUrl": "https://ebible.org/spaRV1909/REV21.htm",
      "role": "complementary",
      "text": "2. Y yo Juan vi la santa ciudad, Jerusalem nueva, que descendía del cielo, de Dios, dispuesta como una esposa ataviada para su marido.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Ap",
      "chapter": 21,
      "verse": 18,
      "endVerse": 21,
      "chapterVerses": 27,
      "label": "Apocalipsis 21:18-21",
      "chapterUrl": "https://ebible.org/spaRV1909/REV21.htm",
      "role": "complementary",
      "text": "18. Y el material de su muro era de jaspe: mas la ciudad era de oro puro, semejante al vidrio limpio.\n19. Y los fundamentos del muro de la ciudad estaban adornados de toda piedra preciosa. El primer fundamento era jaspe; el segundo, zafiro; el tercero, calcedonia; el cuarto, esmeralda;\n20. El quinto, sardónica; el sexto, sardio; el séptimo, crisólito; el octavo, berilo; el nono, topacio; el décimo, crisopraso; el undécimo, jacinto; el duodécimo, amatista.\n21. Y las doce puertas eran doce perlas, en cada una, una; cada puerta era de una perla. Y la plaza de la ciudad era de oro puro como vidrio trasparente.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Desarrollo de la descripción de la ciudad",
    "reason": "La ciudad adornada se describe mediante materiales preciosos.",
    "limit": "La metáfora no constituye permiso literal para todo adorno.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R69",
    "study": "SN-004",
    "type": "direct",
    "status": "analyzed",
    "from": {
      "book": "Ap",
      "chapter": 17,
      "verse": 4,
      "endVerse": 6,
      "chapterVerses": 18,
      "label": "Apocalipsis 17:4-6",
      "chapterUrl": "https://ebible.org/spaRV1909/REV17.htm",
      "role": "principal",
      "text": "4. Y la mujer estaba vestida de púrpura y de escarlata, y dorada con oro, y adornada de piedras preciosas y de perlas, teniendo un cáliz de oro en su mano lleno de abominaciones, y de la suciedad de su fornicación;\n5. Y en su frente un nombre escrito: MISTERIO, BABILONIA LA GRANDE, LA MADRE DE LAS FORNICACIONES Y DE LAS ABOMINACIONES DE LA TIERRA.\n6. Y vi la mujer embriagada de la sangre de los santos, y de la sangre de los mártires de Jesús: y cuando la vi, quedé maravillado de grande admiración.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "Ap",
      "chapter": 21,
      "verse": 18,
      "endVerse": 21,
      "chapterVerses": 27,
      "label": "Apocalipsis 21:18-21",
      "chapterUrl": "https://ebible.org/spaRV1909/REV21.htm",
      "role": "complementary",
      "text": "18. Y el material de su muro era de jaspe: mas la ciudad era de oro puro, semejante al vidrio limpio.\n19. Y los fundamentos del muro de la ciudad estaban adornados de toda piedra preciosa. El primer fundamento era jaspe; el segundo, zafiro; el tercero, calcedonia; el cuarto, esmeralda;\n20. El quinto, sardónica; el sexto, sardio; el séptimo, crisólito; el octavo, berilo; el nono, topacio; el décimo, crisopraso; el undécimo, jacinto; el duodécimo, amatista.\n21. Y las doce puertas eran doce perlas, en cada una, una; cada puerta era de una perla. Y la plaza de la ciudad era de oro puro como vidrio trasparente.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Contraste de materiales simbólicos",
    "reason": "Oro, piedras y perlas aparecen en representaciones de signo distinto.",
    "limit": "El significado depende del referente; no demuestra licitud universal de joyería o cosméticos.",
    "section": "exegesis"
  },
  {
    "id": "SN-004-R70",
    "study": "SN-004",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "1 Jn",
      "chapter": 2,
      "verse": 15,
      "endVerse": 17,
      "chapterVerses": 29,
      "label": "1 Juan 2:15-17",
      "chapterUrl": "https://ebible.org/spaRV1909/1JN02.htm",
      "role": "complementary",
      "text": "15. No améis al mundo, ni las cosas que están en el mundo. Si alguno ama al mundo, el amor del Padre no está en él.\n16. Porque todo lo que hay en el mundo, la concupiscencia de la carne, y la concupiscencia de los ojos, y la soberbia de la vida, no es del Padre, mas es del mundo.\n17. Y el mundo se pasa, y su concupiscencia; mas el que hace la voluntad de Dios, permanece para siempre.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "1 Ti",
      "chapter": 2,
      "verse": 9,
      "endVerse": 10,
      "chapterVerses": 15,
      "label": "1 Timoteo 2:9-10",
      "chapterUrl": "https://ebible.org/spaRV1909/1TI02.htm",
      "role": "principal",
      "text": "9. Asimismo también las mujeres, ataviándose en hábito honesto, con vergüenza y modestia; no con cabellos encrespados, ú oro, ó perlas, ó vestidos costosos,\n10. Sino de buenas obras, como conviene á mujeres que profesan piedad.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Soberbia y modestia",
    "reason": "La condena de deseos desordenados y soberbia complementa la regulación del adorno.",
    "limit": "No define cada moda o cosmético como mundanalidad.",
    "section": "hermeneutics"
  },
  {
    "id": "SN-004-R71",
    "study": "SN-004",
    "type": "indirect",
    "status": "analyzed",
    "from": {
      "book": "Mr",
      "chapter": 7,
      "verse": 20,
      "endVerse": 23,
      "chapterVerses": 37,
      "label": "Marcos 7:20-23",
      "chapterUrl": "https://ebible.org/spaRV1909/MRK07.htm",
      "role": "complementary",
      "text": "20. Mas decía, que lo que del hombre sale, aquello contamina al hombre.\n21. Porque de dentro, del corazón de los hombres, salen los malos pensamientos, los adulterios, las fornicaciones, los homicidios,\n22. Los hurtos, las avaricias, las maldades, el engaño, las desvergüenzas, el ojo maligno, las injurias, la soberbia, la insensatez.\n23. Todas estas maldades de dentro salen, y contaminan al hombre.",
      "version": "Reina-Valera 1909"
    },
    "to": {
      "book": "1 P",
      "chapter": 3,
      "verse": 3,
      "endVerse": 4,
      "chapterVerses": 22,
      "label": "1 Pedro 3:3-4",
      "chapterUrl": "https://ebible.org/spaRV1909/1PE03.htm",
      "role": "principal",
      "text": "3. El adorno de las cuales no sea exterior con encrespamiento del cabello, y atavío de oro, ni en compostura de ropas;\n4. Sino el hombre del corazón que está encubierto, en incorruptible ornato de espíritu agradable y pacífico, lo cual es de grande estima delante de Dios.",
      "version": "Reina-Valera 1909"
    },
    "nature": "Carácter interior y conducta",
    "reason": "Ambos textos sitúan la vida moral en relación con el corazón.",
    "limit": "No eliminan las exigencias de conducta exterior.",
    "section": "hermeneutics"
  }
];

// Cobertura real: registrar solo versículos efectivamente examinados, no contexto consultado.
// Esquema: {study:"SN-001",book:"Lv",chapter:19,verse:28,endVerse:28,chapterVerses:37,status:"analyzed",section:"exegesis",reason:"Justificación del análisis"}.
// Cada rango corresponde a un solo capítulo; dividir rangos de varios capítulos.
export const verseCoverage = [
  {
    study: "SN-001",
    book: "Lv",
    chapter: 19,
    verse: 28,
    endVerse: 28,
    chapterVerses: 37,
    status: "analyzed",
    section: "exegesis",
    reason: "Análisis textual, lingüístico y exegético preliminar de las dos cláusulas de Levítico 19:28; la finalidad histórica y la aplicación contemporánea siguen abiertas."
  },
  {
    study: "SN-001",
    book: "Lv",
    chapter: 21,
    verse: 5,
    endVerse: 5,
    chapterVerses: 24,
    status: "analyzed",
    section: "exegesis",
    reason: "Análisis textual, lingüístico y comparativo con Levítico 19:28; se examinó la prohibición sacerdotal de incisiones y sus límites respecto de la cláusula sobre marcas corporales. Los versículos 21:1-4 y 21:6 se consultaron solo como contexto."
  },
  {
    "study": "SN-001",
    "book": "Dt",
    "chapter": 14,
    "verse": 1,
    "endVerse": 2,
    "chapterVerses": 29,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Análisis textual, lingüístico, versional y exegético de las dos prohibiciones de duelo y su motivación en la identidad santa y elección de Israel. Se registraron las diferencias de la Septuaginta, Vulgata y Peshitta y el comentario de David Guzik."
  },
  {
    "study": "SN-001",
    "book": "1 R",
    "chapter": 18,
    "verse": 28,
    "endVerse": 28,
    "chapterVerses": 46,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Análisis de la raíz גדד, versiones antiguas, costumbre cultual y comparación con Dt 14:1. Se consultó 18:20-29 como contexto."
  },
  {
    "study": "SN-001",
    "book": "1 Co",
    "chapter": 6,
    "verse": 13,
    "endVerse": 13,
    "chapterVerses": 20,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Análisis lingüístico y exegético provisional con expediente del Interlineal LBLA 09.6.5 de SN; aplicación a los tatuajes evaluada con límites. Contexto circundante no contado."
  },
  {
    "study": "SN-001",
    "book": "1 Co",
    "chapter": 6,
    "verse": 19,
    "endVerse": 20,
    "chapterVerses": 20,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Análisis lingüístico y exegético provisional con expediente del Interlineal LBLA 09.6.5 de SN; aplicación a los tatuajes evaluada con límites. Contexto circundante no contado."
  },
  {
    "study": "SN-001",
    "book": "1 Co",
    "chapter": 3,
    "verse": 16,
    "endVerse": 17,
    "chapterVerses": 23,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Análisis lingüístico y exegético provisional con expediente del Interlineal LBLA 09.6.5 de SN; aplicación a los tatuajes evaluada con límites. Contexto circundante no contado."
  },
  {
    "study": "SN-001",
    "book": "Ro",
    "chapter": 12,
    "verse": 1,
    "endVerse": 1,
    "chapterVerses": 21,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Análisis lingüístico y exegético provisional con expediente del Interlineal LBLA 09.6.5 de SN; aplicación a los tatuajes evaluada con límites. Contexto circundante no contado."
  },
  {
    "study": "SN-001",
    "book": "2 Co",
    "chapter": 6,
    "verse": 16,
    "endVerse": 16,
    "chapterVerses": 18,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Análisis lingüístico y exegético provisional con expediente del Interlineal LBLA 09.6.5 de SN; aplicación a los tatuajes evaluada con límites. Contexto circundante no contado."
  },
  {
    "study": "SN-001",
    "book": "1 Ts",
    "chapter": 5,
    "verse": 23,
    "endVerse": 23,
    "chapterVerses": 28,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Análisis lingüístico y exegético provisional con expediente del Interlineal LBLA 09.6.5 de SN; aplicación a los tatuajes evaluada con límites. Contexto circundante no contado."
  },
  {
    "study": "SN-001",
    "book": "Mt",
    "chapter": 5,
    "verse": 17,
    "endVerse": 20,
    "chapterVerses": 48,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.03. Análisis contextual del rango y cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español de SN: Jesús contrapone abolir y cumplir la Ley y los Profetas; afirma su autoridad y exige justicia. Conclusión provisional y reservas lingüísticas registradas."
  },
  {
    "study": "SN-001",
    "book": "Hch",
    "chapter": 15,
    "verse": 1,
    "endVerse": 29,
    "chapterVerses": 41,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.03. Análisis contextual del rango y cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español de SN: La controversia sobre circuncisión y observancia mosaica para salvarse se resuelve sin imponer la totalidad de la Ley a los gentiles. Conclusión provisional y reservas lingüísticas registradas."
  },
  {
    "study": "SN-001",
    "book": "Ro",
    "chapter": 6,
    "verse": 14,
    "endVerse": 15,
    "chapterVerses": 23,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.03. Análisis contextual del rango y cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español de SN: El creyente no está bajo la Ley sino bajo la gracia, que no autoriza pecar. Conclusión provisional y reservas lingüísticas registradas."
  },
  {
    "study": "SN-001",
    "book": "Ro",
    "chapter": 7,
    "verse": 4,
    "endVerse": 6,
    "chapterVerses": 25,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.03. Análisis contextual del rango y cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español de SN: Muerte a la Ley mediante Cristo, liberación y servicio en la novedad del Espíritu. Conclusión provisional y reservas lingüísticas registradas."
  },
  {
    "study": "SN-001",
    "book": "Ro",
    "chapter": 10,
    "verse": 4,
    "endVerse": 4,
    "chapterVerses": 21,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.03. Análisis contextual del rango y cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español de SN: Cristo como τέλος de la Ley para justicia del creyente. Conclusión provisional y reservas lingüísticas registradas."
  },
  {
    "study": "SN-001",
    "book": "Gá",
    "chapter": 3,
    "verse": 23,
    "endVerse": 25,
    "chapterVerses": 29,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.03. Análisis contextual del rango y cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español de SN: La Ley cumple una función de custodia hasta Cristo; llegada la fe, ya no se permanece bajo el tutor. Conclusión provisional y reservas lingüísticas registradas."
  },
  {
    "study": "SN-001",
    "book": "Gá",
    "chapter": 5,
    "verse": 1,
    "endVerse": 6,
    "chapterVerses": 26,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.03. Análisis contextual del rango y cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español de SN: La búsqueda de justificación mediante la circuncisión compromete con toda la Ley; la fe actúa mediante el amor. Conclusión provisional y reservas lingüísticas registradas."
  },
  {
    "study": "SN-001",
    "book": "Col",
    "chapter": 2,
    "verse": 14,
    "endVerse": 17,
    "chapterVerses": 23,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.03. Análisis contextual del rango y cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español de SN: Cancelación de deuda y rechazo del juicio por alimentos y calendario religioso; sombra y realidad en Cristo. Conclusión provisional y reservas lingüísticas registradas."
  },
  {
    "study": "SN-001",
    "book": "He",
    "chapter": 8,
    "verse": 6,
    "endVerse": 13,
    "chapterVerses": 13,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.03. Análisis contextual del rango y cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español de SN: Cristo media un pacto mejor; el primero se hace anticuado y las leyes divinas se interiorizan. Conclusión provisional y reservas lingüísticas registradas."
  },
  {
    "study": "SN-001",
    "book": "Ro",
    "chapter": 3,
    "verse": 31,
    "endVerse": 31,
    "chapterVerses": 31,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.03. Análisis contextual del rango y cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español de SN: Pablo rechaza invalidar la Ley mediante la fe. Conclusión provisional y reservas lingüísticas registradas."
  },
  {
    "study": "SN-001",
    "book": "Ro",
    "chapter": 13,
    "verse": 8,
    "endVerse": 10,
    "chapterVerses": 14,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.03. Análisis contextual del rango y cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español de SN: El amor cumple la Ley y recapitula mandamientos morales. Conclusión provisional y reservas lingüísticas registradas."
  },
  {
    "study": "SN-001",
    "book": "1 Co",
    "chapter": 9,
    "verse": 20,
    "endVerse": 21,
    "chapterVerses": 27,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.03. Análisis contextual del rango y cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español de SN: Pablo distingue estar bajo la Ley mosaica de estar sujeto a Cristo, sin quedar sin ley de Dios. Conclusión provisional y reservas lingüísticas registradas."
  },
  {
    "study": "SN-001",
    "book": "He",
    "chapter": 7,
    "verse": 11,
    "endVerse": 19,
    "chapterVerses": 28,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.03. Análisis contextual del rango y cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español de SN: El cambio de sacerdocio exige cambio de ley y anulación de un mandamiento anterior en ese contexto. Conclusión provisional y reservas lingüísticas registradas."
  },
  {
    "study": "SN-001",
    "book": "Ro",
    "chapter": 12,
    "verse": 2,
    "endVerse": 2,
    "chapterVerses": 21,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.04. Cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español: Renovación mental y discernimiento frente a los patrones de la época. Conclusión provisional y reservas registradas."
  },
  {
    "study": "SN-001",
    "book": "1 Jn",
    "chapter": 2,
    "verse": 15,
    "endVerse": 17,
    "chapterVerses": 29,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.04. Cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español: Rechazo del amor al mundo caracterizado por deseos y jactancia. Conclusión provisional y reservas registradas."
  },
  {
    "study": "SN-001",
    "book": "1 P",
    "chapter": 1,
    "verse": 14,
    "endVerse": 16,
    "chapterVerses": 25,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.04. Cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español: Santidad en toda conducta, fundada en la santidad divina. Conclusión provisional y reservas registradas."
  },
  {
    "study": "SN-001",
    "book": "2 Co",
    "chapter": 6,
    "verse": 14,
    "endVerse": 15,
    "chapterVerses": 18,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.04. Cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español: Separación de alianzas incompatibles con Cristo e idolatría. Conclusión provisional y reservas registradas."
  },
  {
    "study": "SN-001",
    "book": "2 Co",
    "chapter": 6,
    "verse": 17,
    "endVerse": 18,
    "chapterVerses": 18,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.04. Cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español: Separación de alianzas incompatibles con Cristo e idolatría. Conclusión provisional y reservas registradas."
  },
  {
    "study": "SN-001",
    "book": "2 Co",
    "chapter": 7,
    "verse": 1,
    "endVerse": 1,
    "chapterVerses": 16,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.04. Cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español: Purificación de contaminación de carne y espíritu. Conclusión provisional y reservas registradas."
  },
  {
    "study": "SN-001",
    "book": "Stg",
    "chapter": 4,
    "verse": 4,
    "endVerse": 4,
    "chapterVerses": 17,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.04. Cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español: La amistad con el mundo expresa infidelidad a Dios. Conclusión provisional y reservas registradas."
  },
  {
    "study": "SN-001",
    "book": "Ef",
    "chapter": 4,
    "verse": 17,
    "endVerse": 24,
    "chapterVerses": 32,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.04. Cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español: Abandono de la antigua conducta, renovación y justicia. Conclusión provisional y reservas registradas."
  },
  {
    "study": "SN-001",
    "book": "Ef",
    "chapter": 5,
    "verse": 8,
    "endVerse": 11,
    "chapterVerses": 33,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.04. Cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español: Vivir como hijos de luz, discernir y rechazar obras de tinieblas. Conclusión provisional y reservas registradas."
  },
  {
    "study": "SN-001",
    "book": "Col",
    "chapter": 3,
    "verse": 5,
    "endVerse": 10,
    "chapterVerses": 25,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.04. Cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español: Abandono de vicios y renovación del nuevo hombre. Conclusión provisional y reservas registradas."
  },
  {
    "study": "SN-001",
    "book": "Ro",
    "chapter": 14,
    "verse": 1,
    "endVerse": 23,
    "chapterVerses": 23,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.05. Lectura contextual y cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español: Acogida, convicción ante Dios, amor y edificación en cuestiones discutidas. Conclusión provisional y reservas documentadas."
  },
  {
    "study": "SN-001",
    "book": "1 Co",
    "chapter": 6,
    "verse": 12,
    "endVerse": 12,
    "chapterVerses": 20,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.05. Lectura contextual y cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español: Licitud limitada por provecho, autodominio y pertenencia corporal a Cristo; unidad examinada íntegramente. Conclusión provisional y reservas documentadas."
  },
  {
    "study": "SN-001",
    "book": "1 Co",
    "chapter": 6,
    "verse": 14,
    "endVerse": 18,
    "chapterVerses": 20,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.05. Lectura contextual y cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español: Licitud limitada por provecho, autodominio y pertenencia corporal a Cristo; unidad examinada íntegramente. Conclusión provisional y reservas documentadas."
  },
  {
    "study": "SN-001",
    "book": "1 Co",
    "chapter": 8,
    "verse": 1,
    "endVerse": 13,
    "chapterVerses": 13,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.05. Lectura contextual y cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español: El amor limita el ejercicio de la libertad para no herir la conciencia del hermano. Conclusión provisional y reservas documentadas."
  },
  {
    "study": "SN-001",
    "book": "1 Co",
    "chapter": 10,
    "verse": 23,
    "endVerse": 33,
    "chapterVerses": 33,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.05. Lectura contextual y cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español: Conveniencia, edificación, conciencia y gloria de Dios. Conclusión provisional y reservas documentadas."
  },
  {
    "study": "SN-001",
    "book": "Gá",
    "chapter": 5,
    "verse": 13,
    "endVerse": 26,
    "chapterVerses": 26,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.05. Lectura contextual y cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español: Libertad responsable al servicio del amor y vida según el Espíritu. Conclusión provisional y reservas documentadas."
  },
  {
    "study": "SN-001",
    "book": "1 P",
    "chapter": 2,
    "verse": 16,
    "endVerse": 16,
    "chapterVerses": 25,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.05. Lectura contextual y cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español: La libertad no debe encubrir la maldad; el creyente sirve a Dios. Conclusión provisional y reservas documentadas."
  },
  {
    "study": "SN-001",
    "book": "Stg",
    "chapter": 4,
    "verse": 17,
    "endVerse": 17,
    "chapterVerses": 17,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.05. Lectura contextual y cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español: Responsabilidad ante el bien conocido. Conclusión provisional y reservas documentadas."
  },
  {
    "study": "SN-001",
    "book": "1 S",
    "chapter": 16,
    "verse": 7,
    "endVerse": 7,
    "chapterVerses": 23,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.06. Lectura contextual y cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español: Dios corrige el juicio de Samuel basado en apariencia y estatura; mira el corazón. Conclusión provisional y reservas documentadas."
  },
  {
    "study": "SN-001",
    "book": "1 Ti",
    "chapter": 2,
    "verse": 9,
    "endVerse": 10,
    "chapterVerses": 15,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.06. Lectura contextual y cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español: Decoro, moderación, piedad y buenas obras frente a la ostentación. Conclusión provisional y reservas documentadas."
  },
  {
    "study": "SN-001",
    "book": "1 P",
    "chapter": 3,
    "verse": 3,
    "endVerse": 4,
    "chapterVerses": 22,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.06. Lectura contextual y cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español: Prioridad del carácter interior sobre la ornamentación externa. Conclusión provisional y reservas documentadas."
  },
  {
    "study": "SN-001",
    "book": "Mt",
    "chapter": 23,
    "verse": 25,
    "endVerse": 28,
    "chapterVerses": 39,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.06. Lectura contextual y cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español: Jesús denuncia la apariencia de justicia que oculta hipocresía e iniquidad. Conclusión provisional y reservas documentadas."
  },
  {
    "study": "SN-001",
    "book": "Col",
    "chapter": 2,
    "verse": 20,
    "endVerse": 23,
    "chapterVerses": 23,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.06. Lectura contextual y cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español: Crítica de preceptos humanos y trato severo del cuerpo con apariencia de sabiduría. Conclusión provisional y reservas documentadas."
  },
  {
    "study": "SN-001",
    "book": "Jn",
    "chapter": 7,
    "verse": 24,
    "endVerse": 24,
    "chapterVerses": 53,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "SN-001.06. Lectura contextual y cotejo selectivo con Interlineal LBLA 09.6.5 y Strong español: Jesús exige juicio justo en lugar de juicio por apariencia. Conclusión provisional y reservas documentadas."
  },
  {
    "study": "SN-002",
    "book": "Dt",
    "chapter": 22,
    "verse": 5,
    "endVerse": 5,
    "chapterVerses": 30,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Análisis de las dos prohibiciones, su estructura hebrea y comparación de traducciones."
  },
  {
    "study": "SN-002",
    "book": "Dt",
    "chapter": 1,
    "verse": 41,
    "endVerse": 41,
    "chapterVerses": 46,
    "status": "analyzed",
    "section": "linguistic",
    "reason": "Cotejo selectivo del uso de kelí con especificación de guerra; contexto y límite de la comparación."
  },
  {
    "study": "SN-002",
    "book": "Dt",
    "chapter": 22,
    "verse": 17,
    "endVerse": 17,
    "chapterVerses": 30,
    "status": "analyzed",
    "section": "linguistic",
    "reason": "Cotejo selectivo de simlá como cobertura textil; contexto y límite de la comparación."
  },
  {
    "study": "SN-002",
    "book": "Gn",
    "chapter": 3,
    "verse": 21,
    "endVerse": 21,
    "chapterVerses": 24,
    "status": "analyzed",
    "section": "historical",
    "reason": "Examen de la categoría de túnica compartida en el relato."
  },
  {
    "study": "SN-002",
    "book": "Gn",
    "chapter": 37,
    "verse": 3,
    "endVerse": 3,
    "chapterVerses": 36,
    "status": "analyzed",
    "section": "historical",
    "reason": "Examen de la túnica especial de José y su denominación."
  },
  {
    "study": "SN-002",
    "book": "2 S",
    "chapter": 13,
    "verse": 18,
    "endVerse": 18,
    "chapterVerses": 39,
    "status": "analyzed",
    "section": "historical",
    "reason": "Comparación de la expresión textil con Génesis 37:3 y su contexto real."
  },
  {
    "study": "SN-002",
    "book": "Ex",
    "chapter": 28,
    "verse": 42,
    "endVerse": 42,
    "chapterVerses": 43,
    "status": "analyzed",
    "section": "historical",
    "reason": "Examen de la función y destinatarios de la prenda inferior sacerdotal."
  },
  {
    "study": "SN-002",
    "book": "Gn",
    "chapter": 27,
    "verse": 3,
    "endVerse": 3,
    "chapterVerses": 46,
    "status": "analyzed",
    "section": "linguistic",
    "reason": "El término kelí (H3627), en plural posesivo, designa equipo de caza especificado mediante el arco y la aljaba."
  },
  {
    "study": "SN-002",
    "book": "Dt",
    "chapter": 18,
    "verse": 12,
    "endVerse": 12,
    "chapterVerses": 22,
    "status": "analyzed",
    "section": "linguistic",
    "reason": "La fórmula hebrea de rechazo divino comparte toavá (H8441) y la expresión de quien hace estas cosas; se refiere aquí a prácticas rituales prohibidas."
  },
  {
    "study": "SN-002",
    "book": "Dt",
    "chapter": 25,
    "verse": 16,
    "endVerse": 16,
    "chapterVerses": 19,
    "status": "analyzed",
    "section": "linguistic",
    "reason": "El segmento inicial de la fórmula hebrea coincide con Deuteronomio 22:5 y califica en este contexto la injusticia relacionada con pesos y medidas."
  },
  {
    "study": "SN-002",
    "book": "Gn",
    "chapter": 1,
    "verse": 27,
    "endVerse": 27,
    "chapterVerses": 31,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "La creación de varón y mujer permite contrastar la interpretación que relaciona la prohibición con el orden de la creación."
  },
  {
    "study": "SN-002",
    "book": "Dt",
    "chapter": 22,
    "verse": 9,
    "endVerse": 11,
    "chapterVerses": 30,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Las disposiciones sobre semillas, animales de tiro y tejidos permiten evaluar la hipótesis de separación de categorías en el contexto del capítulo."
  },
  {
    "study": "SN-002",
    "book": "Mt",
    "chapter": 5,
    "verse": 17,
    "endVerse": 20,
    "chapterVerses": 48,
    "status": "analyzed",
    "section": "hermeneutics",
    "reason": "Cumplimiento de la Ley y los Profetas, autoridad y exigencia de justicia."
  },
  {
    "study": "SN-002",
    "book": "Hch",
    "chapter": 15,
    "verse": 1,
    "endVerse": 1,
    "chapterVerses": 41,
    "status": "analyzed",
    "section": "hermeneutics",
    "reason": "Plantea la exigencia de circuncisión para la salvación."
  },
  {
    "study": "SN-002",
    "book": "Hch",
    "chapter": 15,
    "verse": 5,
    "endVerse": 5,
    "chapterVerses": 41,
    "status": "analyzed",
    "section": "hermeneutics",
    "reason": "Expresa la exigencia de guardar la Ley de Moisés en el debate sobre los gentiles."
  },
  {
    "study": "SN-002",
    "book": "Hch",
    "chapter": 15,
    "verse": 10,
    "endVerse": 11,
    "chapterVerses": 41,
    "status": "analyzed",
    "section": "hermeneutics",
    "reason": "Pedro contrapone la imposición del yugo y la salvación por gracia."
  },
  {
    "study": "SN-002",
    "book": "Hch",
    "chapter": 15,
    "verse": 19,
    "endVerse": 21,
    "chapterVerses": 41,
    "status": "analyzed",
    "section": "hermeneutics",
    "reason": "Santiago propone abstenciones y menciona la lectura sabática de Moisés."
  },
  {
    "study": "SN-002",
    "book": "Hch",
    "chapter": 15,
    "verse": 28,
    "endVerse": 29,
    "chapterVerses": 41,
    "status": "analyzed",
    "section": "hermeneutics",
    "reason": "La carta apostólica limita la carga sobre los gentiles a exigencias indicadas."
  },
  {
    "study": "SN-002",
    "book": "Ro",
    "chapter": 3,
    "verse": 31,
    "endVerse": 31,
    "chapterVerses": 31,
    "status": "analyzed",
    "section": "hermeneutics",
    "reason": "La fe no invalida la Ley."
  },
  {
    "study": "SN-002",
    "book": "Ro",
    "chapter": 6,
    "verse": 14,
    "endVerse": 15,
    "chapterVerses": 23,
    "status": "analyzed",
    "section": "hermeneutics",
    "reason": "La condición bajo la gracia no autoriza el pecado."
  },
  {
    "study": "SN-002",
    "book": "Ro",
    "chapter": 7,
    "verse": 4,
    "endVerse": 6,
    "chapterVerses": 25,
    "status": "analyzed",
    "section": "hermeneutics",
    "reason": "Cambio de relación con la Ley mediante Cristo y servicio en el Espíritu."
  },
  {
    "study": "SN-002",
    "book": "Gá",
    "chapter": 3,
    "verse": 23,
    "endVerse": 25,
    "chapterVerses": 29,
    "status": "analyzed",
    "section": "hermeneutics",
    "reason": "Tutela de la Ley y justificación por la fe."
  },
  {
    "study": "SN-002",
    "book": "Gá",
    "chapter": 5,
    "verse": 1,
    "endVerse": 6,
    "chapterVerses": 26,
    "status": "analyzed",
    "section": "hermeneutics",
    "reason": "Libertad, circuncisión y obligación de toda la Ley en la controversia de justificación."
  },
  {
    "study": "SN-002",
    "book": "Col",
    "chapter": 2,
    "verse": 14,
    "endVerse": 17,
    "chapterVerses": 23,
    "status": "analyzed",
    "section": "hermeneutics",
    "reason": "Cancelación de deuda y rechazo de juicios por alimentos y días religiosos."
  },
  {
    "study": "SN-002",
    "book": "He",
    "chapter": 8,
    "verse": 6,
    "endVerse": 13,
    "chapterVerses": 13,
    "status": "analyzed",
    "section": "hermeneutics",
    "reason": "Nuevo pacto y declaración de antigüedad del primero."
  },
  {
    "study": "SN-002",
    "book": "1 Co",
    "chapter": 9,
    "verse": 20,
    "endVerse": 21,
    "chapterVerses": 27,
    "status": "analyzed",
    "section": "hermeneutics",
    "reason": "Pablo distingue estar bajo la Ley y estar sujeto a Cristo."
  },
  {
    "study": "SN-002",
    "book": "Ro",
    "chapter": 13,
    "verse": 8,
    "endVerse": 10,
    "chapterVerses": 14,
    "status": "analyzed",
    "section": "hermeneutics",
    "reason": "El amor cumple la Ley en relación con exigencias morales concretas."
  },
  {
    "study": "SN-002",
    "book": "Jer",
    "chapter": 31,
    "verse": 31,
    "endVerse": 34,
    "chapterVerses": 40,
    "status": "analyzed",
    "section": "hermeneutics",
    "reason": "Promesa del nuevo pacto examinada en seis Biblias españolas recuperadas y texto hebreo público; contraste con Hebreos 8:8-12."
  },
  {
    "study": "SN-002",
    "book": "1 Ti",
    "chapter": 2,
    "verse": 9,
    "endVerse": 10,
    "chapterVerses": 15,
    "status": "analyzed",
    "section": "hermeneutics",
    "reason": "Exhortación sobre atuendo decoroso, pudor, moderación y buenas obras."
  },
  {
    "study": "SN-002",
    "book": "1 P",
    "chapter": 3,
    "verse": 3,
    "endVerse": 4,
    "chapterVerses": 22,
    "status": "analyzed",
    "section": "hermeneutics",
    "reason": "Contraste entre adorno exterior y carácter interior en la exhortación a esposas."
  },
  {
    "study": "SN-002",
    "book": "1 Co",
    "chapter": 11,
    "verse": 2,
    "endVerse": 16,
    "chapterVerses": 34,
    "status": "analyzed",
    "section": "hermeneutics",
    "reason": "Presentación diferenciada de varón y mujer en oración y profecía; argumentos de creación, reciprocidad, naturaleza y práctica eclesial."
  },
  {
    "study": "SN-002",
    "book": "Ro",
    "chapter": 12,
    "verse": 1,
    "endVerse": 2,
    "chapterVerses": 21,
    "status": "analyzed",
    "section": "hermeneutics",
    "reason": "Consagración corporal y renovación del entendimiento."
  },
  {
    "study": "SN-002",
    "book": "1 Co",
    "chapter": 10,
    "verse": 23,
    "endVerse": 24,
    "chapterVerses": 33,
    "status": "analyzed",
    "section": "hermeneutics",
    "reason": "Conveniencia, edificación y búsqueda del bien ajeno."
  },
  {
    "study": "SN-002",
    "book": "1 Co",
    "chapter": 10,
    "verse": 31,
    "endVerse": 31,
    "chapterVerses": 33,
    "status": "analyzed",
    "section": "hermeneutics",
    "reason": "Hacer todo para gloria de Dios."
  },
  {
    "study": "SN-003",
    "book": "Ex",
    "chapter": 32,
    "verse": 2,
    "endVerse": 4,
    "chapterVerses": 35,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Adornos de hijos e hijas y elaboración del becerro."
  },
  {
    "study": "SN-003",
    "book": "Ex",
    "chapter": 32,
    "verse": 6,
    "endVerse": 6,
    "chapterVerses": 35,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Celebración cultual y relación con la cita apostólica."
  },
  {
    "study": "SN-003",
    "book": "Ex",
    "chapter": 32,
    "verse": 8,
    "endVerse": 8,
    "chapterVerses": 35,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Reprensión de la idolatría."
  },
  {
    "study": "SN-003",
    "book": "Jue",
    "chapter": 8,
    "verse": 24,
    "endVerse": 27,
    "chapterVerses": 35,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Zarcillos del botín y efod como tropiezo."
  },
  {
    "study": "SN-003",
    "book": "Ez",
    "chapter": 16,
    "verse": 11,
    "endVerse": 13,
    "chapterVerses": 63,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Adornos de Jerusalén como dones figurados."
  },
  {
    "study": "SN-003",
    "book": "Ez",
    "chapter": 16,
    "verse": 15,
    "endVerse": 19,
    "chapterVerses": 63,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Infidelidad y utilización de los bienes recibidos."
  },
  {
    "study": "SN-003",
    "book": "Ex",
    "chapter": 35,
    "verse": 21,
    "endVerse": 22,
    "chapterVerses": 35,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Disposición voluntaria y entrega de joyas."
  },
  {
    "study": "SN-003",
    "book": "Ex",
    "chapter": 35,
    "verse": 29,
    "endVerse": 29,
    "chapterVerses": 35,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Ofrenda de hombres y mujeres para la obra."
  },
  {
    "study": "SN-003",
    "book": "Gn",
    "chapter": 35,
    "verse": 2,
    "endVerse": 4,
    "chapterVerses": 29,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Purificación y entrega de dioses ajenos y adornos."
  },
  {
    "study": "SN-003",
    "book": "Gn",
    "chapter": 24,
    "verse": 22,
    "endVerse": 22,
    "chapterVerses": 67,
    "status": "analyzed",
    "section": "linguistic",
    "reason": "Pendiente de Rebeca y precisión de su localización nasal."
  },
  {
    "study": "SN-003",
    "book": "Gn",
    "chapter": 24,
    "verse": 30,
    "endVerse": 30,
    "chapterVerses": 67,
    "status": "analyzed",
    "section": "linguistic",
    "reason": "Pendiente de Rebeca y precisión de su localización nasal."
  },
  {
    "study": "SN-003",
    "book": "Gn",
    "chapter": 24,
    "verse": 47,
    "endVerse": 47,
    "chapterVerses": 67,
    "status": "analyzed",
    "section": "linguistic",
    "reason": "Pendiente de Rebeca y precisión de su localización nasal."
  },
  {
    "study": "SN-003",
    "book": "Ex",
    "chapter": 33,
    "verse": 4,
    "endVerse": 6,
    "chapterVerses": 23,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Duelo, orden divina y despojo de adornos en Horeb."
  },
  {
    "study": "SN-003",
    "book": "Nm",
    "chapter": 31,
    "verse": 50,
    "endVerse": 54,
    "chapterVerses": 54,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Ofrenda de objetos de oro y recepción como memoria."
  },
  {
    "study": "SN-003",
    "book": "Os",
    "chapter": 2,
    "verse": 13,
    "endVerse": 13,
    "chapterVerses": 23,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Adornos en la representación profética de infidelidad."
  },
  {
    "study": "SN-003",
    "book": "Ex",
    "chapter": 20,
    "verse": 3,
    "endVerse": 5,
    "chapterVerses": 26,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Prohibición de otros dioses y su culto."
  },
  {
    "study": "SN-003",
    "book": "1 Co",
    "chapter": 10,
    "verse": 7,
    "endVerse": 7,
    "chapterVerses": 33,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Cita del episodio del becerro."
  },
  {
    "study": "SN-003",
    "book": "1 Co",
    "chapter": 10,
    "verse": 14,
    "endVerse": 14,
    "chapterVerses": 33,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Mandato de huir de la idolatría."
  },
  {
    "study": "SN-003",
    "book": "1 Ti",
    "chapter": 2,
    "verse": 8,
    "endVerse": 10,
    "chapterVerses": 15,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Presentación, decoro, moderación y buenas obras."
  },
  {
    "study": "SN-003",
    "book": "1 P",
    "chapter": 3,
    "verse": 1,
    "endVerse": 7,
    "chapterVerses": 22,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Conducta matrimonial y contraste de adorno exterior e interior."
  },
  {
    "study": "SN-003",
    "book": "Stg",
    "chapter": 2,
    "verse": 1,
    "endVerse": 4,
    "chapterVerses": 26,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Ilustración de parcialidad por riqueza y apariencia."
  },
  {
    "study": "SN-003",
    "book": "Stg",
    "chapter": 2,
    "verse": 8,
    "endVerse": 9,
    "chapterVerses": 26,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Ley del amor y pecado de acepción de personas."
  },
  {
    "study": "SN-003",
    "book": "Ro",
    "chapter": 12,
    "verse": 1,
    "endVerse": 2,
    "chapterVerses": 21,
    "status": "analyzed",
    "section": "hermeneutics",
    "reason": "Consagración corporal y renovación del entendimiento."
  },
  {
    "study": "SN-003",
    "book": "1 Co",
    "chapter": 10,
    "verse": 23,
    "endVerse": 24,
    "chapterVerses": 33,
    "status": "analyzed",
    "section": "hermeneutics",
    "reason": "Edificación y búsqueda del bien ajeno."
  },
  {
    "study": "SN-003",
    "book": "1 Co",
    "chapter": 10,
    "verse": 31,
    "endVerse": 33,
    "chapterVerses": 33,
    "status": "analyzed",
    "section": "hermeneutics",
    "reason": "Gloria de Dios y responsabilidad hacia los demás."
  },
  {
    "study": "SN-003",
    "book": "1 Ti",
    "chapter": 6,
    "verse": 6,
    "endVerse": 10,
    "chapterVerses": 21,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Contentamiento y advertencia sobre la riqueza."
  },
  {
    "study": "SN-003",
    "book": "Dt",
    "chapter": 22,
    "verse": 5,
    "endVerse": 5,
    "chapterVerses": 30,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Diferenciación de objetos y prendas en el precepto."
  },
  {
    "study": "SN-003",
    "book": "Dt",
    "chapter": 1,
    "verse": 41,
    "endVerse": 41,
    "chapterVerses": 46,
    "status": "analyzed",
    "section": "linguistic",
    "reason": "Uso de kelí en el contexto de equipo de guerra."
  },
  {
    "study": "SN-003",
    "book": "Dt",
    "chapter": 22,
    "verse": 17,
    "endVerse": 17,
    "chapterVerses": 30,
    "status": "analyzed",
    "section": "linguistic",
    "reason": "Uso de simlá como tela."
  },
  {
    "study": "SN-003",
    "book": "Jer",
    "chapter": 4,
    "verse": 30,
    "endVerse": 30,
    "chapterVerses": 31,
    "status": "analyzed",
    "section": "linguistic",
    "reason": "Distinción de vestir y adornarse."
  },
  {
    "study": "SN-003",
    "book": "Is",
    "chapter": 49,
    "verse": 18,
    "endVerse": 18,
    "chapterVerses": 26,
    "status": "analyzed",
    "section": "linguistic",
    "reason": "Uso figurado de labash en comparación ornamental."
  },
  {
    "study": "SN-003",
    "book": "Ap",
    "chapter": 17,
    "verse": 4,
    "endVerse": 4,
    "chapterVerses": 18,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Adornos y riqueza en la imagen de Babilonia."
  },
  {
    "study": "SN-003",
    "book": "Ap",
    "chapter": 18,
    "verse": 16,
    "endVerse": 16,
    "chapterVerses": 24,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Lujo de Babilonia en contexto de juicio."
  },
  {
    "study": "SN-003",
    "book": "Ap",
    "chapter": 21,
    "verse": 2,
    "endVerse": 2,
    "chapterVerses": 27,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Ciudad santa presentada como esposa adornada."
  },
  {
    "study": "SN-003",
    "book": "Ap",
    "chapter": 21,
    "verse": 18,
    "endVerse": 21,
    "chapterVerses": 27,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Materiales preciosos en la imagen de la ciudad santa."
  },
  {
    "study": "SN-003",
    "book": "Ro",
    "chapter": 14,
    "verse": 3,
    "endVerse": 4,
    "chapterVerses": 23,
    "status": "analyzed",
    "section": "hermeneutics",
    "reason": "Respeto mutuo y responsabilidad ante el Señor."
  },
  {
    "study": "SN-003",
    "book": "Ro",
    "chapter": 14,
    "verse": 13,
    "endVerse": 13,
    "chapterVerses": 23,
    "status": "analyzed",
    "section": "hermeneutics",
    "reason": "Evitar tropiezos y juicios."
  },
  {
    "study": "SN-003",
    "book": "Ro",
    "chapter": 14,
    "verse": 19,
    "endVerse": 19,
    "chapterVerses": 23,
    "status": "analyzed",
    "section": "hermeneutics",
    "reason": "Paz y edificación."
  },
  {
    "study": "SN-003",
    "book": "Ro",
    "chapter": 14,
    "verse": 22,
    "endVerse": 23,
    "chapterVerses": 23,
    "status": "analyzed",
    "section": "hermeneutics",
    "reason": "Convicción de fe y conciencia."
  },
  {
    "study": "SN-004",
    "book": "2 R",
    "chapter": 9,
    "verse": 30,
    "endVerse": 30,
    "chapterVerses": 37,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Pintura de ojos y arreglo de la cabeza de Jezabel antes de recibir a Jehú. El relato no establece una prohibición de los cosméticos ni identifica con certeza su intención."
  },
  {
    "study": "SN-004",
    "book": "Jer",
    "chapter": 4,
    "verse": 30,
    "endVerse": 30,
    "chapterVerses": 31,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "La imagen de la ciudad devastada presenta el arreglo de ojos y la joyería como esfuerzos inútiles ante quienes la rechazan. No convierte todo cuidado exterior en pecado."
  },
  {
    "study": "SN-004",
    "book": "Ez",
    "chapter": 23,
    "verse": 40,
    "endVerse": 40,
    "chapterVerses": 49,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "En la alegoría de las dos hermanas, el lavado, la pintura de ojos y los adornos acompañan la búsqueda de amantes. La denuncia se dirige a la infidelidad representada."
  },
  {
    "study": "SN-004",
    "book": "Est",
    "chapter": 2,
    "verse": 3,
    "endVerse": 3,
    "chapterVerses": 23,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Preparaciones corporales y tratamientos de belleza bajo el régimen de la corte persa. El relato describe esa institución; no prescribe sus prácticas ni menciona necesariamente pintura ocular."
  },
  {
    "study": "SN-004",
    "book": "Est",
    "chapter": 2,
    "verse": 9,
    "endVerse": 9,
    "chapterVerses": 23,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Preparaciones corporales y tratamientos de belleza bajo el régimen de la corte persa. El relato describe esa institución; no prescribe sus prácticas ni menciona necesariamente pintura ocular."
  },
  {
    "study": "SN-004",
    "book": "Est",
    "chapter": 2,
    "verse": 12,
    "endVerse": 12,
    "chapterVerses": 23,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Preparaciones corporales y tratamientos de belleza bajo el régimen de la corte persa. El relato describe esa institución; no prescribe sus prácticas ni menciona necesariamente pintura ocular."
  },
  {
    "study": "SN-004",
    "book": "Rt",
    "chapter": 3,
    "verse": 3,
    "endVerse": 3,
    "chapterVerses": 18,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Noemí indica a Rut lavarse, ungirse y vestirse antes de acudir a la era. La unción no equivale necesariamente al maquillaje pigmentario."
  },
  {
    "study": "SN-004",
    "book": "Job",
    "chapter": 42,
    "verse": 14,
    "endVerse": 14,
    "chapterVerses": 17,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "El nombre de la tercera hija, Queren-hapuc, remite léxicamente a un recipiente o cuerno de cosmético. El nombre no prueba que ella se maquillara."
  },
  {
    "study": "SN-004",
    "book": "1 R",
    "chapter": 16,
    "verse": 31,
    "endVerse": 33,
    "chapterVerses": 34,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Acab toma a Jezabel por esposa y sirve a Baal; el relato censura la idolatría de Acab sin atribuirla a cosméticos."
  },
  {
    "study": "SN-004",
    "book": "1 R",
    "chapter": 18,
    "verse": 4,
    "endVerse": 4,
    "chapterVerses": 46,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "La persecución de los profetas de Jehová por Jezabel constituye un antecedente explícito del juicio."
  },
  {
    "study": "SN-004",
    "book": "1 R",
    "chapter": 21,
    "verse": 7,
    "endVerse": 16,
    "chapterVerses": 29,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Jezabel organiza una acusación falsa contra Nabot que desemboca en su muerte y en la apropiación de la viña por Acab."
  },
  {
    "study": "SN-004",
    "book": "1 R",
    "chapter": 21,
    "verse": 23,
    "endVerse": 25,
    "chapterVerses": 29,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "El anuncio del juicio contra Jezabel y la casa de Acab se relaciona con la maldad narrada; el maquillaje no figura como causa."
  },
  {
    "study": "SN-004",
    "book": "2 R",
    "chapter": 9,
    "verse": 7,
    "endVerse": 10,
    "chapterVerses": 37,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "La comisión de Jehú vincula el juicio con la sangre de los profetas y siervos de Jehová, y anuncia el destino de Jezabel."
  },
  {
    "study": "SN-004",
    "book": "2 R",
    "chapter": 9,
    "verse": 22,
    "endVerse": 22,
    "chapterVerses": 37,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Jehú acusa a Jezabel de prostituciones y hechicerías; la acusación antecede al arreglo ocular y no lo menciona."
  },
  {
    "study": "SN-004",
    "book": "2 R",
    "chapter": 9,
    "verse": 31,
    "endVerse": 37,
    "chapterVerses": 37,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "El desafío verbal y el desenlace se presentan como cumplimiento de la palabra profética. No se declara que la pintura ocular motive el juicio."
  },
  {
    "study": "SN-004",
    "book": "Jer",
    "chapter": 4,
    "verse": 14,
    "endVerse": 14,
    "chapterVerses": 31,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "La exhortación a Jerusalén exige limpiar su corazón de la maldad y abandonar pensamientos perversos."
  },
  {
    "study": "SN-004",
    "book": "Jer",
    "chapter": 4,
    "verse": 27,
    "endVerse": 29,
    "chapterVerses": 31,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "El anuncio de devastación y la huida de los habitantes sitúan el arreglo de la ciudad personificada dentro de una crisis de juicio."
  },
  {
    "study": "SN-004",
    "book": "Jer",
    "chapter": 4,
    "verse": 31,
    "endVerse": 31,
    "chapterVerses": 31,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "La imagen de la hija de Sion angustiada por los homicidas continúa la personificación de la ciudad amenazada."
  },
  {
    "study": "SN-004",
    "book": "Ez",
    "chapter": 23,
    "verse": 1,
    "endVerse": 4,
    "chapterVerses": 49,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "El oráculo identifica a las dos mujeres como Samaria y Jerusalén; su conducta figura la infidelidad colectiva."
  },
  {
    "study": "SN-004",
    "book": "Ez",
    "chapter": 23,
    "verse": 36,
    "endVerse": 39,
    "chapterVerses": 49,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "La acusación enumera adulterio, sangre, idolatría, sacrificio de hijos y profanación del santuario y del sábado."
  },
  {
    "study": "SN-004",
    "book": "Ez",
    "chapter": 23,
    "verse": 41,
    "endVerse": 44,
    "chapterVerses": 49,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "La preparación para los visitantes se integra en la escena alegórica de infidelidad y uso de los bienes de Dios."
  },
  {
    "study": "SN-004",
    "book": "Ez",
    "chapter": 23,
    "verse": 48,
    "endVerse": 49,
    "chapterVerses": 49,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "El cierre del oráculo anuncia el juicio por la lascivia y los pecados de idolatría, sin formular un precepto independiente contra el maquillaje."
  },
  {
    "study": "SN-004",
    "book": "1 Ti",
    "chapter": 2,
    "verse": 8,
    "endVerse": 8,
    "chapterVerses": 15,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "La oración de los varones debe corresponder a una conducta santa, sin ira ni disputas. El contexto de la comunidad no establece un código cosmético masculino."
  },
  {
    "study": "SN-004",
    "book": "1 Ti",
    "chapter": 2,
    "verse": 9,
    "endVerse": 10,
    "chapterVerses": 15,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "La exhortación pide presentación decorosa, pudor y dominio propio, restringe las formas de adorno enumeradas y contrapone las buenas obras. No menciona pigmentos cosméticos."
  },
  {
    "study": "SN-004",
    "book": "1 P",
    "chapter": 3,
    "verse": 1,
    "endVerse": 2,
    "chapterVerses": 22,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "El testimonio de la conducta de las esposas en su relación matrimonial introduce el contraste entre adorno exterior e interior."
  },
  {
    "study": "SN-004",
    "book": "1 P",
    "chapter": 3,
    "verse": 3,
    "endVerse": 4,
    "chapterVerses": 22,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "El adorno no debe definirse por el peinado, el oro o la vestimenta, sino por la persona interior de corazón. La negación es real y no equivale a prohibir toda vestimenta."
  },
  {
    "study": "SN-004",
    "book": "1 P",
    "chapter": 3,
    "verse": 5,
    "endVerse": 6,
    "chapterVerses": 22,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "El ejemplo de las mujeres santas y de Sara relaciona el adorno con esperanza en Dios y conducta, no con una lista exhaustiva de productos prohibidos."
  },
  {
    "study": "SN-004",
    "book": "1 P",
    "chapter": 3,
    "verse": 7,
    "endVerse": 7,
    "chapterVerses": 22,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "La instrucción a los esposos exige comprensión y honra. No autoriza el control coercitivo de la presentación de la esposa."
  },
  {
    "study": "SN-004",
    "book": "Stg",
    "chapter": 2,
    "verse": 1,
    "endVerse": 4,
    "chapterVerses": 26,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "El trato desigual al rico con anillo de oro y al pobre de ropa humilde es el objeto de la reprensión. La presencia del anillo no determina por sí sola la valoración moral del portador."
  },
  {
    "study": "SN-004",
    "book": "Stg",
    "chapter": 2,
    "verse": 8,
    "endVerse": 9,
    "chapterVerses": 26,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "El amor al prójimo y la condena expresa de la parcialidad fundamentan la evaluación del ejemplo anterior."
  },
  {
    "study": "SN-004",
    "book": "1 Ti",
    "chapter": 6,
    "verse": 6,
    "endVerse": 10,
    "chapterVerses": 21,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "El contentamiento y la advertencia contra el deseo de enriquecerse permiten evaluar el consumo y el lujo, sin convertir toda compra estética en avaricia."
  },
  {
    "study": "SN-004",
    "book": "Ro",
    "chapter": 12,
    "verse": 1,
    "endVerse": 2,
    "chapterVerses": 21,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "La entrega del cuerpo y la renovación de la mente orientan el discernimiento. No identifican una moda específica como conformidad con el mundo."
  },
  {
    "study": "SN-004",
    "book": "1 Co",
    "chapter": 10,
    "verse": 23,
    "endVerse": 24,
    "chapterVerses": 33,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "En el contexto de libertad cristiana y alimentos, Pablo distingue lo lícito de lo que conviene y edifica; la aplicación al arreglo personal es analógica."
  },
  {
    "study": "SN-004",
    "book": "1 Co",
    "chapter": 10,
    "verse": 31,
    "endVerse": 33,
    "chapterVerses": 33,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "El bien ajeno y la gloria de Dios orientan la conducta en el contexto de alimentos; no se deduce un veto cosmético particular."
  },
  {
    "study": "SN-004",
    "book": "Tit",
    "chapter": 2,
    "verse": 11,
    "endVerse": 14,
    "chapterVerses": 15,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "La gracia educa a los creyentes para renunciar a la impiedad y vivir con sensatez, justicia y piedad, con celo por buenas obras."
  },
  {
    "study": "SN-004",
    "book": "Gá",
    "chapter": 5,
    "verse": 22,
    "endVerse": 23,
    "chapterVerses": 26,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "El fruto del Espíritu incluye mansedumbre y dominio propio. Su aplicación a decisiones estéticas no equivale a un mandato sobre productos."
  },
  {
    "study": "SN-004",
    "book": "Dt",
    "chapter": 22,
    "verse": 5,
    "endVerse": 5,
    "chapterVerses": 30,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Precepto mosaico que distingue objetos o equipo de varón y vestimenta de mujer; no nombra cosméticos. Su aplicación requiere establecer el referente y la continuidad normativa."
  },
  {
    "study": "SN-004",
    "book": "Nm",
    "chapter": 31,
    "verse": 50,
    "endVerse": 50,
    "chapterVerses": 54,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Kelí puede designar objetos de oro, incluidos adornos enumerados. Su amplitud semántica no convierte todos los cosméticos en artículos de un sexo."
  },
  {
    "study": "SN-004",
    "book": "Ex",
    "chapter": 35,
    "verse": 22,
    "endVerse": 22,
    "chapterVerses": 35,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Hombres y mujeres aportan joyas y objetos de oro para el tabernáculo; no se identifica el portador de cada objeto."
  },
  {
    "study": "SN-004",
    "book": "Ez",
    "chapter": 16,
    "verse": 17,
    "endVerse": 17,
    "chapterVerses": 63,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Kelí designa objetos preciosos en una metáfora de infidelidad; la valoración de su uso no determina el referente de Deuteronomio 22:5."
  },
  {
    "study": "SN-004",
    "book": "Mt",
    "chapter": 5,
    "verse": 17,
    "endVerse": 20,
    "chapterVerses": 48,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Jesús afirma el cumplimiento de la Ley y los Profetas y la exigencia de justicia; la continuidad de cada precepto debe interpretarse en el marco de Cristo."
  },
  {
    "study": "SN-004",
    "book": "Hch",
    "chapter": 15,
    "verse": 19,
    "endVerse": 21,
    "chapterVerses": 41,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "La decisión apostólica sobre los gentiles no impone íntegramente la Ley mosaica como requisito de incorporación; no es un catálogo exhaustivo de obligaciones cristianas."
  },
  {
    "study": "SN-004",
    "book": "Hch",
    "chapter": 15,
    "verse": 28,
    "endVerse": 29,
    "chapterVerses": 41,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "La carta apostólica identifica las abstenciones requeridas en aquel conflicto; su silencio sobre cosméticos no es permiso universal ni derogación expresa de Deuteronomio 22:5."
  },
  {
    "study": "SN-004",
    "book": "1 Co",
    "chapter": 11,
    "verse": 2,
    "endVerse": 6,
    "chapterVerses": 34,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "La oración y profecía en la comunidad se regulan mediante diferencias en la presentación de la cabeza. El pasaje no enumera cosméticos."
  },
  {
    "study": "SN-004",
    "book": "1 Co",
    "chapter": 11,
    "verse": 7,
    "endVerse": 12,
    "chapterVerses": 34,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Pablo apela a la creación y afirma la interdependencia del varón y la mujer en el Señor; no reduce toda diferenciación a mera moda."
  },
  {
    "study": "SN-004",
    "book": "1 Co",
    "chapter": 11,
    "verse": 13,
    "endVerse": 16,
    "chapterVerses": 34,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "El argumento sobre cabello, honra, naturaleza y costumbre debe interpretarse en su unidad; no establece colores o productos cosméticos exclusivos."
  },
  {
    "study": "SN-004",
    "book": "Ro",
    "chapter": 14,
    "verse": 1,
    "endVerse": 4,
    "chapterVerses": 23,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "En disputas sobre alimentos, Pablo pide recibir al hermano sin menosprecio ni juicio. La analogía con cosméticos presupone que no se infringe una norma expresa."
  },
  {
    "study": "SN-004",
    "book": "Ro",
    "chapter": 14,
    "verse": 13,
    "endVerse": 13,
    "chapterVerses": 23,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Evitar tropiezo al hermano; no equivale a convertir toda incomodidad cultural en prohibición universal."
  },
  {
    "study": "SN-004",
    "book": "Ro",
    "chapter": 14,
    "verse": 19,
    "endVerse": 19,
    "chapterVerses": 23,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Procurar paz y edificación mutua; orientación analógica para la convivencia."
  },
  {
    "study": "SN-004",
    "book": "Ro",
    "chapter": 14,
    "verse": 22,
    "endVerse": 23,
    "chapterVerses": 23,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Responsabilidad de la fe y la conciencia; no autoriza desobedecer una obligación bíblica."
  },
  {
    "study": "SN-004",
    "book": "Ef",
    "chapter": 4,
    "verse": 25,
    "endVerse": 25,
    "chapterVerses": 32,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Mandato de abandonar la mentira y decir verdad al prójimo; el arreglo estético no constituye automáticamente falsedad, pero un engaño deliberado debe evaluarse."
  },
  {
    "study": "SN-004",
    "book": "Mr",
    "chapter": 7,
    "verse": 6,
    "endVerse": 9,
    "chapterVerses": 37,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Jesús reprueba el reemplazo de mandamientos divinos por tradiciones humanas en el conflicto sobre pureza ritual. No condena toda disciplina comunitaria."
  },
  {
    "study": "SN-004",
    "book": "Mr",
    "chapter": 7,
    "verse": 20,
    "endVerse": 23,
    "chapterVerses": 37,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "La contaminación moral procede del corazón y se manifiesta en conductas como maldad, engaño y soberbia. El contexto de pureza no constituye permiso irrestricto de adornos."
  },
  {
    "study": "SN-004",
    "book": "Col",
    "chapter": 2,
    "verse": 20,
    "endVerse": 23,
    "chapterVerses": 23,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Pablo cuestiona ordenanzas humanas y la apariencia de sabiduría de prácticas ascéticas; no invalida los mandatos apostólicos de modestia ni toda abstención voluntaria."
  },
  {
    "study": "SN-004",
    "book": "2 Ti",
    "chapter": 3,
    "verse": 16,
    "endVerse": 17,
    "chapterVerses": 17,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "La inspiración y utilidad formativa de las Escrituras fundamentan su autoridad para la enseñanza y corrección."
  },
  {
    "study": "SN-004",
    "book": "Hch",
    "chapter": 17,
    "verse": 11,
    "endVerse": 11,
    "chapterVerses": 34,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "Los bereanos examinan las Escrituras para contrastar el mensaje recibido; ejemplo de examen, no fórmula que por sí sola resuelva una controversia."
  },
  {
    "study": "SN-004",
    "book": "Is",
    "chapter": 3,
    "verse": 16,
    "endVerse": 17,
    "chapterVerses": 26,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "El oráculo acusa a las hijas de Sion de altivez y describe su presentación como parte de esa conducta."
  },
  {
    "study": "SN-004",
    "book": "Is",
    "chapter": 3,
    "verse": 18,
    "endVerse": 23,
    "chapterVerses": 26,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "La retirada de adornos y prendas forma parte del juicio anunciado. La enumeración no es una prohibición universal de cada objeto."
  },
  {
    "study": "SN-004",
    "book": "Is",
    "chapter": 3,
    "verse": 24,
    "endVerse": 26,
    "chapterVerses": 26,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "El contraste entre belleza y calamidad culmina en pérdida, duelo y devastación de Sion; no prescribe una lista cosmética permanente."
  },
  {
    "study": "SN-004",
    "book": "Ap",
    "chapter": 2,
    "verse": 20,
    "endVerse": 20,
    "chapterVerses": 29,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "El nombre Jezabel caracteriza una figura que induce a inmoralidad e idolatría. El texto no menciona pintura ocular."
  },
  {
    "study": "SN-004",
    "book": "Ap",
    "chapter": 17,
    "verse": 4,
    "endVerse": 6,
    "chapterVerses": 18,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "La mujer de Babilonia lleva materiales preciosos en una representación de corrupción, idolatría y violencia. No se atribuye maldad intrínseca al oro, perlas o pigmentos."
  },
  {
    "study": "SN-004",
    "book": "Ap",
    "chapter": 19,
    "verse": 7,
    "endVerse": 8,
    "chapterVerses": 21,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "El lino fino de la esposa del Cordero representa las acciones justas de los santos. La imagen no es una orden de excluir todo adorno."
  },
  {
    "study": "SN-004",
    "book": "Ap",
    "chapter": 21,
    "verse": 2,
    "endVerse": 2,
    "chapterVerses": 27,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "La nueva Jerusalén se presenta como esposa preparada y adornada; el sentido figurado es favorable, sin autorización de todo uso material."
  },
  {
    "study": "SN-004",
    "book": "Ap",
    "chapter": 21,
    "verse": 18,
    "endVerse": 21,
    "chapterVerses": 27,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "La ciudad se describe con oro, piedras preciosas y perlas. La reutilización positiva de estos materiales cuestiona una condena intrínseca derivada de Apocalipsis 17."
  },
  {
    "study": "SN-004",
    "book": "1 Jn",
    "chapter": 2,
    "verse": 15,
    "endVerse": 17,
    "chapterVerses": 29,
    "status": "analyzed",
    "section": "exegesis",
    "reason": "La exhortación contra los deseos desordenados y la soberbia del mundo es normativa; no identifica cada moda o cosmético como mundanalidad por definición."
  }
];
