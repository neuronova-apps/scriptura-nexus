# SN-OPT-BIB-03 · Integración en SN-004, SN-005 y SN-006

Se integra el lector común dentro de los pasajes analizados, los capítulos completos y los pasajes de las conexiones del mapa. Se conservan los grupos temáticos ya documentados, los textos de respaldo RV1909, las explicaciones y los destinos originales; los enlaces de lectura antes externos apuntan al versículo inicial o capítulo completo dentro de la investigación. NBLA es la selección inicial, las otras nueve ediciones privadas y RV1909 se ofrecen mediante el mismo selector. Si no está disponible el acceso recordado, la edición o el rango, se identifica el respaldo público. Los textos privados no se publican ni se persisten en otro almacenamiento.

| Investigación | Versículos examinados | Capítulos completos | Versículos de capítulos completos | Conexiones |
| --- | ---: | ---: | ---: | ---: |
| SN-004 | 167 | 36 | 1084 | 71 |
| SN-005 | 88 | 26 | 820 | 37 |
| SN-006 | 550 | 44 | 1316 | 102 |
| Total | 805 | 106 | 3220 | 210 |

Pertinencia preservada: SN-004 mantiene las tres menciones explícitas de pintura ocular, separadas de los versículos narrativos o proféticos de su contexto, así como adorno, comparaciones y principios complementarios. SN-005 mantiene 1 Corintios 11:2-16 como fundamento principal, los antecedentes de cabello y cobertura, el contexto de Pablo y los principios/contrastes. SN-006 mantiene los cuatro capítulos de mención directa de cerdo, quince de restricciones alimentarias, cinco narrativos y veinte de pacto y principios. Se muestran por separado los versículos que mencionan expresamente el cerdo dentro de los cuatro capítulos clave. No se atribuye análisis individual a los versículos disponibles solo como contexto.

Se cotejaron las coordenadas con `referencias.js`, y cada literal con su capítulo completo RV1909 y con los textos anteriores de la misma página. No se alteraron los 4025 párrafos bíblicos (805 analizados más 3220 en capítulos completos), los rangos, ni las 210 referencias cruzadas. Las 317 referencias que antes enlazaban al lector privado pasan a anclas locales, conservadas al cambiar de versión incluso en versículos unidos. No se modifica el análisis exegético ni el contenido de otras investigaciones, Android o Windows.

Pruebas reproducibles: `node --test tests/sn-opt-bib-01.test.cjs tests/sn-opt-bib-02.test.cjs tests/sn-opt-bib-03.test.cjs` (12 satisfactorias). Las pruebas de traducciones privadas usan datos sintéticos; no equivalen a comprobar las ediciones de la biblioteca personal real ni a confirmar que GitHub Pages haya actualizado su publicación.
