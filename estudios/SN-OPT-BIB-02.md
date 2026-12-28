# SN-OPT-BIB-02 · Integración en SN-001, SN-002 y SN-003

Las investigaciones incorporan el selector común de las diez Biblias locales más RV1909 al lector estático, las tablas de fundamentos y las tarjetas de pasajes del mapa. Se mantiene RV1909 literal como respaldo público y el cambio de versión consulta la biblioteca privada local, sin publicar versiones restringidas. El primer capítulo de mayor pertinencia queda abierto inicialmente. Los capítulos se agrupan según su relación principal; los rangos de un capítulo mixto se distinguen internamente. Los textos, razones y enlaces preexistentes se preservan. Las referencias contextuales sin análisis individual no se contabilizan como examinadas.

| Investigación | Corpus analizado | Directo | Indirecto | Contextual analizado | Capítulos completos | Versículos completos |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| SN-001 | 202 | 1 | 201 | 0 | 46 | 1219 |
| SN-002 | 87 | 3 | 76 | 8 | 27 | 801 |
| SN-003 | 86 | 24 | 51 | 11 | 24 | 753 |
| Total | 375 | 28 | 328 | 19 | 97 | 2773 |

SN-001 conserva además 18 versículos de referencias relacionadas sin análisis individual, en grupos contextuales separados del corpus examinado. Los rangos se clasifican por la pertinencia principal de su unidad, no como afirmación de que cada versículo individual contiene una mención expresa. En SN-002, la relación directa corresponde a Deuteronomio 22:5 y 1 Timoteo 2:9-10 (vestimenta, no pantalones modernos). En SN-003, los rangos directos incluyen menciones de pendientes o adornos asociados al tema. No se modificó el corpus, la exégesis ni las relaciones del mapa.

Comprobación reproducible: `node --test tests/sn-opt-bib-01.test.cjs tests/sn-opt-bib-02.test.cjs` (9 pruebas, 9 satisfactorias). El cotejo usa las cuatro partes del corpus RV1909 y el registro de cobertura real. Las pruebas de traducciones privadas son sintéticas, no verifican el acceso cifrado real del propietario. Los cambios del componente compartido conservan la API del componente inicial y solo se activan en las tres páginas que lo cargan. No se modifica SN-004 a SN-009 ni Android o Windows.
