"use strict";
(function(root){const data={
  "groups": [
    {
      "id": "PENTATEUCO",
      "name": "Pentateuco",
      "testament": "AT"
    },
    {
      "id": "HISTORICOS",
      "name": "Históricos",
      "testament": "AT"
    },
    {
      "id": "POETICOS_SAPIENCIALES",
      "name": "Poéticos y sapienciales",
      "testament": "AT"
    },
    {
      "id": "PROFETAS_MAYORES",
      "name": "Profetas mayores",
      "testament": "AT"
    },
    {
      "id": "PROFETAS_MENORES",
      "name": "Profetas menores",
      "testament": "AT"
    },
    {
      "id": "EVANGELIOS",
      "name": "Evangelios",
      "testament": "NT"
    },
    {
      "id": "HECHOS_EXPANSION_CRISTIANA",
      "name": "Hechos y expansión cristiana",
      "testament": "NT"
    },
    {
      "id": "EPISTOLAS_PAULINAS",
      "name": "Cartas paulinas",
      "testament": "NT"
    },
    {
      "id": "HEBREOS_RELACIONES_SACERDOTALES",
      "name": "Hebreos y relaciones sacerdotales",
      "testament": "NT"
    },
    {
      "id": "EPISTOLAS_GENERALES",
      "name": "Cartas generales",
      "testament": "NT"
    },
    {
      "id": "APOCALIPSIS",
      "name": "Apocalipsis",
      "testament": "NT"
    }
  ],
  "records": [
    {
      "identity": "GENESIS",
      "group": "PENTATEUCO",
      "kind": "book",
      "position": 1,
      "readerCode": "GEN",
      "name": "Génesis"
    },
    {
      "identity": "EXODO",
      "group": "PENTATEUCO",
      "kind": "book",
      "position": 2,
      "readerCode": "EXO",
      "name": "Éxodo"
    },
    {
      "identity": "LEVITICO",
      "group": "PENTATEUCO",
      "kind": "book",
      "position": 3,
      "readerCode": "LEV",
      "name": "Levítico"
    },
    {
      "identity": "NUMEROS",
      "group": "PENTATEUCO",
      "kind": "book",
      "position": 4,
      "readerCode": "NUM",
      "name": "Números"
    },
    {
      "identity": "DEUTERONOMIO",
      "group": "PENTATEUCO",
      "kind": "book",
      "position": 5,
      "readerCode": "DEU",
      "name": "Deuteronomio"
    },
    {
      "identity": "PENTATEUCO",
      "group": "PENTATEUCO",
      "kind": "block",
      "position": null,
      "readerCode": null,
      "name": "Pentateuco"
    },
    {
      "identity": "JOSUE",
      "group": "HISTORICOS",
      "kind": "book",
      "position": 6,
      "readerCode": "JOS",
      "name": "Josué"
    },
    {
      "identity": "JUECES",
      "group": "HISTORICOS",
      "kind": "book",
      "position": 7,
      "readerCode": "JDG",
      "name": "Jueces"
    },
    {
      "identity": "RUT",
      "group": "HISTORICOS",
      "kind": "book",
      "position": 8,
      "readerCode": "RUT",
      "name": "Rut"
    },
    {
      "identity": "1_SAMUEL",
      "group": "HISTORICOS",
      "kind": "book",
      "position": 9,
      "readerCode": "1SA",
      "name": "1 Samuel"
    },
    {
      "identity": "2_SAMUEL",
      "group": "HISTORICOS",
      "kind": "book",
      "position": 10,
      "readerCode": "2SA",
      "name": "2 Samuel"
    },
    {
      "identity": "1_REYES",
      "group": "HISTORICOS",
      "kind": "book",
      "position": 11,
      "readerCode": "1KI",
      "name": "1 Reyes"
    },
    {
      "identity": "2_REYES",
      "group": "HISTORICOS",
      "kind": "book",
      "position": 12,
      "readerCode": "2KI",
      "name": "2 Reyes"
    },
    {
      "identity": "1_CRONICAS",
      "group": "HISTORICOS",
      "kind": "book",
      "position": 13,
      "readerCode": "1CH",
      "name": "1 Crónicas"
    },
    {
      "identity": "2_CRONICAS",
      "group": "HISTORICOS",
      "kind": "book",
      "position": 14,
      "readerCode": "2CH",
      "name": "2 Crónicas"
    },
    {
      "identity": "ESDRAS",
      "group": "HISTORICOS",
      "kind": "book",
      "position": 15,
      "readerCode": "EZR",
      "name": "Esdras"
    },
    {
      "identity": "NEHEMIAS",
      "group": "HISTORICOS",
      "kind": "book",
      "position": 16,
      "readerCode": "NEH",
      "name": "Nehemías"
    },
    {
      "identity": "ESTER",
      "group": "HISTORICOS",
      "kind": "book",
      "position": 17,
      "readerCode": "EST",
      "name": "Ester"
    },
    {
      "identity": "HISTORICOS",
      "group": "HISTORICOS",
      "kind": "block",
      "position": null,
      "readerCode": null,
      "name": "Históricos"
    },
    {
      "identity": "JOB",
      "group": "POETICOS_SAPIENCIALES",
      "kind": "book",
      "position": 18,
      "readerCode": "JOB",
      "name": "Job"
    },
    {
      "identity": "SALMOS",
      "group": "POETICOS_SAPIENCIALES",
      "kind": "book",
      "position": 19,
      "readerCode": "PSA",
      "name": "Salmos"
    },
    {
      "identity": "PROVERBIOS",
      "group": "POETICOS_SAPIENCIALES",
      "kind": "book",
      "position": 20,
      "readerCode": "PRO",
      "name": "Proverbios"
    },
    {
      "identity": "ECLESIASTES",
      "group": "POETICOS_SAPIENCIALES",
      "kind": "book",
      "position": 21,
      "readerCode": "ECC",
      "name": "Eclesiastés"
    },
    {
      "identity": "CANTAR_DE_LOS_CANTARES",
      "group": "POETICOS_SAPIENCIALES",
      "kind": "book",
      "position": 22,
      "readerCode": "SNG",
      "name": "Cantar de los Cantares"
    },
    {
      "identity": "POETICOS_SAPIENCIALES",
      "group": "POETICOS_SAPIENCIALES",
      "kind": "block",
      "position": null,
      "readerCode": null,
      "name": "Poéticos y sapienciales"
    },
    {
      "identity": "ISAIAS",
      "group": "PROFETAS_MAYORES",
      "kind": "book",
      "position": 23,
      "readerCode": "ISA",
      "name": "Isaías"
    },
    {
      "identity": "JEREMIAS",
      "group": "PROFETAS_MAYORES",
      "kind": "book",
      "position": 24,
      "readerCode": "JER",
      "name": "Jeremías"
    },
    {
      "identity": "LAMENTACIONES",
      "group": "PROFETAS_MAYORES",
      "kind": "book",
      "position": 25,
      "readerCode": "LAM",
      "name": "Lamentaciones"
    },
    {
      "identity": "EZEQUIEL",
      "group": "PROFETAS_MAYORES",
      "kind": "book",
      "position": 26,
      "readerCode": "EZK",
      "name": "Ezequiel"
    },
    {
      "identity": "DANIEL",
      "group": "PROFETAS_MAYORES",
      "kind": "book",
      "position": 27,
      "readerCode": "DAN",
      "name": "Daniel"
    },
    {
      "identity": "PROFETAS_MAYORES",
      "group": "PROFETAS_MAYORES",
      "kind": "block",
      "position": null,
      "readerCode": null,
      "name": "Profetas mayores"
    },
    {
      "identity": "OSEAS",
      "group": "PROFETAS_MENORES",
      "kind": "book",
      "position": 28,
      "readerCode": "HOS",
      "name": "Oseas"
    },
    {
      "identity": "JOEL",
      "group": "PROFETAS_MENORES",
      "kind": "book",
      "position": 29,
      "readerCode": "JOL",
      "name": "Joel"
    },
    {
      "identity": "AMOS",
      "group": "PROFETAS_MENORES",
      "kind": "book",
      "position": 30,
      "readerCode": "AMO",
      "name": "Amós"
    },
    {
      "identity": "ABDIAS",
      "group": "PROFETAS_MENORES",
      "kind": "book",
      "position": 31,
      "readerCode": "OBA",
      "name": "Abdías"
    },
    {
      "identity": "JONAS",
      "group": "PROFETAS_MENORES",
      "kind": "book",
      "position": 32,
      "readerCode": "JON",
      "name": "Jonás"
    },
    {
      "identity": "MIQUEAS",
      "group": "PROFETAS_MENORES",
      "kind": "book",
      "position": 33,
      "readerCode": "MIC",
      "name": "Miqueas"
    },
    {
      "identity": "NAHUM",
      "group": "PROFETAS_MENORES",
      "kind": "book",
      "position": 34,
      "readerCode": "NAM",
      "name": "Nahúm"
    },
    {
      "identity": "HABACUC",
      "group": "PROFETAS_MENORES",
      "kind": "book",
      "position": 35,
      "readerCode": "HAB",
      "name": "Habacuc"
    },
    {
      "identity": "SOFONIAS",
      "group": "PROFETAS_MENORES",
      "kind": "book",
      "position": 36,
      "readerCode": "ZEP",
      "name": "Sofonías"
    },
    {
      "identity": "HAGEO",
      "group": "PROFETAS_MENORES",
      "kind": "book",
      "position": 37,
      "readerCode": "HAG",
      "name": "Hageo"
    },
    {
      "identity": "ZACARIAS",
      "group": "PROFETAS_MENORES",
      "kind": "book",
      "position": 38,
      "readerCode": "ZEC",
      "name": "Zacarías"
    },
    {
      "identity": "MALAQUIAS",
      "group": "PROFETAS_MENORES",
      "kind": "book",
      "position": 39,
      "readerCode": "MAL",
      "name": "Malaquías"
    },
    {
      "identity": "PROFETAS_MENORES",
      "group": "PROFETAS_MENORES",
      "kind": "block",
      "position": null,
      "readerCode": null,
      "name": "Profetas menores"
    },
    {
      "identity": "MATEO",
      "group": "EVANGELIOS",
      "kind": "book",
      "position": 40,
      "readerCode": "MAT",
      "name": "Mateo"
    },
    {
      "identity": "MARCOS",
      "group": "EVANGELIOS",
      "kind": "book",
      "position": 41,
      "readerCode": "MRK",
      "name": "Marcos"
    },
    {
      "identity": "LUCAS",
      "group": "EVANGELIOS",
      "kind": "book",
      "position": 42,
      "readerCode": "LUK",
      "name": "Lucas"
    },
    {
      "identity": "JUAN",
      "group": "EVANGELIOS",
      "kind": "book",
      "position": 43,
      "readerCode": "JHN",
      "name": "Juan"
    },
    {
      "identity": "EVANGELIOS",
      "group": "EVANGELIOS",
      "kind": "block",
      "position": null,
      "readerCode": null,
      "name": "Evangelios"
    },
    {
      "identity": "HECHOS",
      "group": "HECHOS_EXPANSION_CRISTIANA",
      "kind": "book",
      "position": 44,
      "readerCode": "ACT",
      "name": "Hechos"
    },
    {
      "identity": "HECHOS_EXPANSION_CRISTIANA",
      "group": "HECHOS_EXPANSION_CRISTIANA",
      "kind": "block",
      "position": null,
      "readerCode": null,
      "name": "Hechos y expansión cristiana"
    },
    {
      "identity": "ROMANOS",
      "group": "EPISTOLAS_PAULINAS",
      "kind": "book",
      "position": 45,
      "readerCode": "ROM",
      "name": "Romanos"
    },
    {
      "identity": "1_CORINTIOS",
      "group": "EPISTOLAS_PAULINAS",
      "kind": "book",
      "position": 46,
      "readerCode": "1CO",
      "name": "1 Corintios"
    },
    {
      "identity": "2_CORINTIOS",
      "group": "EPISTOLAS_PAULINAS",
      "kind": "book",
      "position": 47,
      "readerCode": "2CO",
      "name": "2 Corintios"
    },
    {
      "identity": "GALATAS",
      "group": "EPISTOLAS_PAULINAS",
      "kind": "book",
      "position": 48,
      "readerCode": "GAL",
      "name": "Gálatas"
    },
    {
      "identity": "EFESIOS",
      "group": "EPISTOLAS_PAULINAS",
      "kind": "book",
      "position": 49,
      "readerCode": "EPH",
      "name": "Efesios"
    },
    {
      "identity": "FILIPENSES",
      "group": "EPISTOLAS_PAULINAS",
      "kind": "book",
      "position": 50,
      "readerCode": "PHP",
      "name": "Filipenses"
    },
    {
      "identity": "COLOSENSES",
      "group": "EPISTOLAS_PAULINAS",
      "kind": "book",
      "position": 51,
      "readerCode": "COL",
      "name": "Colosenses"
    },
    {
      "identity": "1_TESALONICENSES",
      "group": "EPISTOLAS_PAULINAS",
      "kind": "book",
      "position": 52,
      "readerCode": "1TH",
      "name": "1 Tesalonicenses"
    },
    {
      "identity": "2_TESALONICENSES",
      "group": "EPISTOLAS_PAULINAS",
      "kind": "book",
      "position": 53,
      "readerCode": "2TH",
      "name": "2 Tesalonicenses"
    },
    {
      "identity": "1_TIMOTEO",
      "group": "EPISTOLAS_PAULINAS",
      "kind": "book",
      "position": 54,
      "readerCode": "1TI",
      "name": "1 Timoteo"
    },
    {
      "identity": "2_TIMOTEO",
      "group": "EPISTOLAS_PAULINAS",
      "kind": "book",
      "position": 55,
      "readerCode": "2TI",
      "name": "2 Timoteo"
    },
    {
      "identity": "TITO",
      "group": "EPISTOLAS_PAULINAS",
      "kind": "book",
      "position": 56,
      "readerCode": "TIT",
      "name": "Tito"
    },
    {
      "identity": "FILEMON",
      "group": "EPISTOLAS_PAULINAS",
      "kind": "book",
      "position": 57,
      "readerCode": "PHM",
      "name": "Filemón"
    },
    {
      "identity": "EPISTOLAS_PAULINAS",
      "group": "EPISTOLAS_PAULINAS",
      "kind": "block",
      "position": null,
      "readerCode": null,
      "name": "Cartas paulinas"
    },
    {
      "identity": "HEBREOS",
      "group": "HEBREOS_RELACIONES_SACERDOTALES",
      "kind": "book",
      "position": 58,
      "readerCode": "HEB",
      "name": "Hebreos"
    },
    {
      "identity": "HEBREOS_RELACIONES_SACERDOTALES",
      "group": "HEBREOS_RELACIONES_SACERDOTALES",
      "kind": "block",
      "position": null,
      "readerCode": null,
      "name": "Hebreos y relaciones sacerdotales"
    },
    {
      "identity": "SANTIAGO",
      "group": "EPISTOLAS_GENERALES",
      "kind": "book",
      "position": 59,
      "readerCode": "JAS",
      "name": "Santiago"
    },
    {
      "identity": "1_PEDRO",
      "group": "EPISTOLAS_GENERALES",
      "kind": "book",
      "position": 60,
      "readerCode": "1PE",
      "name": "1 Pedro"
    },
    {
      "identity": "2_PEDRO",
      "group": "EPISTOLAS_GENERALES",
      "kind": "book",
      "position": 61,
      "readerCode": "2PE",
      "name": "2 Pedro"
    },
    {
      "identity": "1_JUAN",
      "group": "EPISTOLAS_GENERALES",
      "kind": "book",
      "position": 62,
      "readerCode": "1JN",
      "name": "1 Juan"
    },
    {
      "identity": "2_JUAN",
      "group": "EPISTOLAS_GENERALES",
      "kind": "book",
      "position": 63,
      "readerCode": "2JN",
      "name": "2 Juan"
    },
    {
      "identity": "3_JUAN",
      "group": "EPISTOLAS_GENERALES",
      "kind": "book",
      "position": 64,
      "readerCode": "3JN",
      "name": "3 Juan"
    },
    {
      "identity": "JUDAS",
      "group": "EPISTOLAS_GENERALES",
      "kind": "book",
      "position": 65,
      "readerCode": "JUD",
      "name": "Judas"
    },
    {
      "identity": "EPISTOLAS_GENERALES",
      "group": "EPISTOLAS_GENERALES",
      "kind": "block",
      "position": null,
      "readerCode": null,
      "name": "Cartas generales"
    },
    {
      "identity": "APOCALIPSIS",
      "group": "APOCALIPSIS",
      "kind": "book",
      "position": 66,
      "readerCode": "REV",
      "name": "Apocalipsis"
    }
  ]
};
if(typeof module!=="undefined"&&module.exports)module.exports=data;else root.SNPVisualCatalog=data;
})(typeof window!=="undefined"?window:globalThis);
