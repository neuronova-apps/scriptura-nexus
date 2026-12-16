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
  }
];
