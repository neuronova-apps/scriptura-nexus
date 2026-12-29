# SN-OPT-BIB-05 — Auditoría de la lectura bíblica integrada

Fecha: 28 de diciembre de 2026 (Perú). Revisión de referencia: b0b1df1d3b01c4c12f16b3628a16915022baa76c en main. Dictamen: conforme con reservas. Esta auditoría no cambia las investigaciones, la biblioteca privada, Android ni Windows.

## Cobertura documental

| Investigación | Versículos analizados | Versículos contextuales adicionales visibles | Capítulos completos | Coordenadas en capítulos | Conexiones |
|---|---:|---:|---:|---:|---:|
| SN-001 | 202 | 18 | 46 | 1219 | 53 |
| SN-002 | 87 | 0 | 27 | 801 | 34 |
| SN-003 | 86 | 0 | 24 | 753 | 49 |
| SN-004 | 167 | 0 | 36 | 1084 | 71 |
| SN-005 | 88 | 0 | 26 | 820 | 37 |
| SN-006 | 550 | 0 | 44 | 1316 | 102 |
| SN-007 | 509 | 0 | 85 | 2661 | 111 |
| SN-008 | 378 | 0 | 40 | 1271 | 77 |
| SN-009 | 375 | 0 | 45 | 1323 | 57 |
| Total | 2442 | 18 | 373 | 11248 | 591 |

La unidad de recuento es la coordenada por investigación (un versículo citado por dos investigaciones se cuenta dos veces). Se cotejaron todas las coordenadas declaradas como analizadas en referencias.js con los bloques literales RV1909 del HTML, sin faltantes ni bloques de verso vacíos. Los 591 enlaces del mapa tienen sus dos extremos (incluido cada rango) en los textos literales y capítulos. Las 11248 coordenadas incluyen las uniones de numeración de Hechos 19:40–41 en SN-008 y SN-009; no son 11248 filas independientes. 25 archivos locales coincidieron por SHA de blob con main; 15 pruebas de regresión aprobaron.

## Verificación efectiva en la web publicada

Se abrieron las nueve páginas en un navegador conectado con una sesión de biblioteca autorizada. Las nueve mostraron el selector con diez ediciones modernas y RV1909; el primer pasaje directo presentó texto literal NBLA, no un enlace externo. Se abrió un capítulo completo en cada investigación: Levítico 19 (37 filas NBLA), Deuteronomio 22 (30), Génesis 24 (67), 2 Reyes 9 (37), 1 Corintios 11 (34), Levítico 11 (47), Génesis 9 (29 RVC), Hechos 2 (47 RVC), Romanos 12 (21 NBLA). En SN-007 y SN-008 se verificó que RVC persistió al navegar al capítulo; en SN-009 el enlace abrió el capítulo dentro de la investigación. El navegador mostró íntegramente las revisiones nuevas, no las páginas previas.

Prueba de cambio de versión real sobre Hechos 2:1–13 en SN-008: NBLA, LBLA, RVR1960, RVC, RVA2015, NVI, NTV, DHH94I y DHHS94 mostraron 13 filas privadas; TLA mostró 12 filas por la presentación agrupada (la prueba de conteo de filas no es por sí sola una comprobación de cada coordenada); RV1909 mostró 13 filas públicas. El encabezado coincidió con la edición seleccionada y el respaldo público no quedó visible durante la lectura privada. No se transcriben ni publican textos de ediciones privadas.

La prueba de las once ediciones es representativa del lector común; no se abrió cada uno de los 2442 versículos en cada versión moderna. La cobertura documental RV1909 del 100% no debe interpretarse como constatación del 100% de concordancia textual de las diez ediciones modernas. Tampoco se ejecutó cada conexión del mapa en la interfaz: se verificaron todos sus extremos documentalmente.

## Pertinencia y uniformidad

Todas las investigaciones cuentan con grupos temáticos explícitos. SN-001–006 agrupan por capítulo; SN-007–009 por pasaje. Se constataron razones de pertinencia en 38 capítulos analizados de SN-001, los 27 de SN-002, 24 de SN-003, 36 de SN-004, 26 de SN-005 y 44 de SN-006; los 97 pasajes de SN-007, 57 de SN-008 y 48 de SN-009 tienen su aporte indicado. Esto verifica la presencia y organización de las explicaciones, no constituye una nueva revisión exegética de todas las afirmaciones.

Reservas editoriales:
- SN-001 contiene 18 coordenadas adicionales en diez referencias contextuales: Jeremías 16:6, 41:5, 47:5, Deuteronomio 21:10–14, Jeremías 31:31–34, Levítico 11:44–45, 19:2, 20:7, 20:26 y 1 Tesalonicenses 4:13. Están visibles en sus pasajes y capítulos, pero no registradas como analizadas y no tienen explicación individual registrada. No deben añadirse al total analizado sin revisión.
- SN-009 conserva los 48 aportes, pero todos son breves (28–63 caracteres), frente a las explicaciones de aporte y límite desarrolladas en SN-007/008. Conviene explicitar la relación y, cuando corresponda, los límites inferenciales.
- La preferencia de edición entre páginas está implementada en SN-007–009; SN-001–006 no declaran persistencia equivalente. La organización de capítulos también difiere, aunque la lectura y acceso funcionan.

## Ruta de cierre propuesta (no ejecutada)

SN-OPT-BIB-06: armonización editorial selectiva de las reservas constatadas, preservando las clasificaciones y la integridad de cada estudio. Validación exhaustiva de coordenadas por edición moderna mediante una auditoría autorizada de la biblioteca local, sin publicar sus textos. Registrar resultados por edición, incluyendo numeración agrupada, ausencias de la fuente y respaldo explícito. No modificar Android ni Windows.
