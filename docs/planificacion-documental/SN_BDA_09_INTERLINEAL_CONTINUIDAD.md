# SN-BDA-09 — Interlineal: informe de arranque y continuidad

Fecha de corte: 9 de diciembre de 2026.
Ámbito: Scriptura Nexus Web, biblioteca documental. No es SNP Android/Windows ni RD de Antigravity ni el repositorio worker.
Estado: autorizada por el propietario, preparación documental inicial realizada; no existe módulo interlineal nuevo desplegado en esta intervención.

## Base protegida

- Repositorio de aplicación: https://github.com/neuronova-apps/scriptura-nexus (main).
- Aplicación: https://neuronova-apps.github.io/scriptura-nexus/biblioteca-documental/
- Repositorio cifrado independiente: https://github.com/neuronova-apps/scriptura-nexus-biblioteca-privada (privado; no exponer contenido ni credenciales).
- Línea base funcional anterior al cierre documental: 43ebc3a363e769e43d390509b5f6a0aa7d1ca838. SN-BDA-08 cerrada con aceptación del propietario; catálogo 107, interfaz 108. 48 HTML, 66 libros, 1.189 capítulos, respaldo intacto. No reiniciar SN-BDA-01 a 08.
- Consultar primero SN_BDA_RUTA_IMPLEMENTACION.md, SN_BDA_CONTINUIDAD_20261209.md y SNP_VER_P4_0_EXPEDIENTE.md, en docs/planificacion-documental/.

## Objetivo y antecedentes

Implementar consulta privada interlineal LBLA en español, móvil y escritorio, conservando texto original, idioma, transliteración, lema, morfología, Strong, Louw-Nida cuando exista y orden/alineaciones reales. Vincular Strong y lector existentes, sin sustituir la fuente ni inventar relaciones uno a uno. Mantener la identidad de la edición, los registros sin alineación y las variantes de versificación.

El expediente previo VER-04/VER-05.1 y P4.0 registra 188 HTML de LBLA (Lockman Foundation, 1998, exportación Logos), 66 libros, 1.189 capítulos, 31.103 coordenadas únicas de referencia local. Base de contraste LBLA_vid_89.json: 31.115 segmentos y 31.103 etiquetas únicas. VER-05 recuperó 52 coordenadas: Gn 9:1–29, Is 2:1–22, Jer 28:17; 3.184 etiquetas duplicadas en siete libros. Los archivos 1..148, 150..186 incluyen la variante América8 sin s, y los tres complementos La Biblia de las Américas1-1.html, La Biblia de las Américas-isaias.html y La Biblia de las Américas-jeremias.html. No buscar 149: el salto no genera pérdidas según VER-04. No confundir estos antecedentes con una auditoría nueva del extractor web. Casos a preservar: Cantares 3:1 y 4:1 sin etiqueta impresa, 15 versículos NT entre corchetes críticos sin Louw-Nida, partículas AT sin Strong por diseño. No completar información por inferencia.

En esta intervención se recuperaron en la biblioteca de archivos La Biblia de las Américas1.html, La Biblia de las Américas4.html y LBLA_vid_89.json. Se inspeccionó el inicio de ambos HTML y se identificó marcado de idioma y estilos de exportación; esto no constituye prueba de extracción integral. Se localizaron los informes VER-04 (Texto pegado (2)(20261208-200313).txt) y VER-05.1 (Texto pegado(20261209-020013).txt). No se recuperó aún una muestra original NT ni los 188 originales completos. Buscar primero archivos previos y, solo si faltan, solicitar muestra representativa NT y de las excepciones, no los 188 de nuevo para el diagnóstico.

## Ruta operativa propuesta (agrupada para evitar microetapas)

| Paso | Entrega y criterio de salida |
| --- | --- |
| SN-BDA-09.1 | Perfil de extracción a partir de originales AT/NT, coordenadas LBLA, separación de capas y alineaciones, detección de formatos ambiguos; pruebas sintéticas y muestras reales locales; identificar límites de memoria y permisos. |
| SN-BDA-09.2 | Implementar módulo privado con extractor, inventario SHA-256, almacenamiento cifrado de originales y catálogo versionado desde el primer uso, navegación libro/capítulo/versículo, consulta de tokens, enlace a Strong y lector. Establecer ruta web y publicar solo código y pruebas sintéticas. Seleccionar los 188 HTML una sola vez al habilitar persistencia segura. Si el tamaño requiere fragmentos, diseño acotado y manifestado, no asumir límite de los comentarios. |
| SN-BDA-09.3 | Procesar y conciliar colección real: cotejar contra las 31.103 coordenadas de LBLA, distinguir repeticiones exactas, solapamientos y variantes, conservar procedencia; validar texto, orden, tokens y relaciones, sin forzar equivalencias. Informe estructural sin textos protegidos; reservas explícitas y reconstrucción desde originales guardados. Copia privada cifrada independiente y verificación de huellas. |
| SN-BDA-09.4 | Verificar consulta y enlaces AT/NT, móvil y PC, recuperación en segundo navegador/dispositivo, rendimiento, presentación y aceptación del propietario. Cierre funcional con reservas SN-BDA-12. |

La ruta es propuesta de ejecución técnica, no etapas previamente realizadas. Inicio exacto del siguiente chat: SN-BDA-09.1; el objetivo es construir el extractor con evidencia real y pasar a una implementación coherente, no volver a auditar etapas cerradas ni hacer importaciones repetidas.

## Reglas permanentes

Reutilizar la sesión privada y bóveda documental existentes si son compatibles; no almacenar frases o credenciales sin cifrar, no sobrescribir otras colecciones. Revisar el estado actual de main y los expedientes antes de cada intervención. No force push. No publicar originales restringidos, textos de LBLA, muestras protegidas ni credenciales; verificar permisos de conservación privada. Conservar huellas y procedencias. No usar nombres de archivo como coordenadas. No equiparar coordenadas o Strong con una alineación real. No atribuir etiquetas faltantes ni inventar morfología, transliteración, lema o significado. No asumir las cifras históricas como salida del nuevo extractor. Separar texto bíblico, información lingüística y comentario. Incluir enlace de acceso cuando exista módulo desplegado y comprobar workflows antes de declarar despliegue. Mantener gestión técnica plegada y consulta habitual clara.

## Después de SN-BDA-09

SN-BDA-10 Historia de la fe cristiana; SN-BDA-11 Integración global; SN-BDA-12 Verificación integral y cierre. No iniciar estas tres antes del cierre funcional de Interlineal salvo decisión expresa del propietario.

## SN-BDA-09.1 — avance experimental comprobado (2026-12-09)

Estado: **en curso; perfil estructural inicial AT comprobado; NT y asignación semántica pendientes.** No hay módulo operativo ni despliegue funcional de Interlineal. No iniciar carga de 188 HTML. Base main comprobada: 3e4e06e243b2e2f25f9ef125b2d772c9bb013715. Se revisaron los expedientes permanentes y se recuperaron de archivos del propietario dos HTML originales de la familia Logos, LBLA_vid_89.json, el informe VER-04 y la corroboración VER-05.1. Se trabajó con copias temporales locales, sin publicación de textos ni modificación de originales o bóvedas.

### Evidencia de ejecución

| Muestra | Bytes | Párrafos DOM | Etiqueta candidata | Párrafo lingüístico sin etiqueta candidata | Subíndices | Flechas y puntos |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| La Biblia de las Américas1.html | 3255943 | 629 | 206 | 39 | 4298 | 934 |
| La Biblia de las Américas4.html | 3256652 | 632 | 204 | 26 | 4354 | 1089 |
| Total | 6512595 | 1261 | 410 | 65 | 8652 | 2023 |

SHA-256 muestra 1: 209311cc1e71bbeba5b7cc33b6e63e7e766e7f1756c7c7d29b8427fc8bafb18c.
SHA-256 muestra 4: cca21ee399f75c4be8481c9d9053ec5545c8ead48af90e4f23fad939f58708d3.
JSON de referencia (7165673 bytes): 19847fdb64e0c2b2b659802e910a6ba3c8b9c017115d2e94ea4369d2b3e2bef6. El inventario ejecutado sobre LBLA versión 89 confirmó 66 libros, 1189 capítulos, 31115 segmentos de tipo verse y 31103 etiquetas únicas chapter.usfm + verse_numbers. No se equiparan 12 segmentos adicionales a 12 versículos faltantes.

Prueba local con Chromium sobre ambas muestras completas mediante el perfil JavaScript y sobre el JSON de referencia; Node 22: 10/10 pruebas sintéticas aprobadas. Los 410 candidatos NO son cobertura de versículos y todos los registros mantienen coordinate=null. No se afirma prueba real griega, aramea ni concordancia verso por verso. Se preservan únicamente código, pruebas sintéticas, cifras y huellas en GitHub público.

### Perfil estructural implementado

- biblioteca-documental/interlineal/perfil.js: captura de párrafos y nodos en template DOM separado, sin insertar el original en página activa. Conserva ordinal, texto DOM, idioma, estilo, dirección, sub/sup, hijos y enlaces; no es un archivo original reconstruible byte a byte. La custodia de bytes íntegros corresponde a 09.2.
- La familia AT tiene párrafos con margen izquierdo 45pt o 54pt, etiquetas de tamaño 10pt y marcadores sub numéricos; existen encabezados, notas y continuaciones. Hay archivos que empiezan con capítulo y versículo sin indicar libro. No atribuir por nombre de archivo. Identidad y coordenadas solo después de contraste documentado con la referencia. 
- Se comprobó uso de lang he y en-US, y x-tl en una muestra. Conservar secuencias de diacríticos, superíndices de transliteración, numerales homógrafos, varios subíndices contiguos, formas originales y estilos incluso de bajo contraste. Un campo en-US puede ser transliteración, índice léxico, morfología, Strong u otro. No clasificar por expresión numérica aislada. No identificar arameo solo por escritura hebrea.
- Flechas, puntos y subíndices se preservan como evidencia, no como alineaciones demostradas. El contrato definitivo deberá representar múltiples miembros, cardinalidad, ordinal fuente, localizador, estado y causa de nulidad. No generar lema, morfología, Louw-Nida o transliteración ausentes. No unir fuentes por Strong. Las etiquetas sin coordenada y solapamientos se conciliarán sin descartar diferencias.
- tests/sn-bda-09-profile.test.cjs: 10 pruebas sintéticas. La prueba griega sintética no es evidencia de formato real.
- Se mantienen las excepciones de VER-04/05.1: Cantares 3:1 y 4:1 sin etiqueta impresa, 15 versículos críticos NT sin Louw-Nida, partículas AT sin Strong por diseño, 3184 solapamientos de etiqueta históricos. No buscar 149. No alterar estadísticas previas.

### Bloqueo de salida y acción inmediata

No se recuperó un HTML NT original en búsquedas de biblioteca (incluidos números 150, 151, 160, 176 y 186). Solicitar **un único HTML original LBLA interlineal del NT**, preferentemente con texto griego, transliteración, morfología, Strong y Louw-Nida (Juan o Mateo; cualquier archivo representativo sirve). Si contiene un versículo crítico, mejor, pero no es requisito de la primera muestra. No solicitar nuevamente muestras 1/4, JSON o informes VER. El arameo y las excepciones no presentes se validarán con muestras reales pertinentes cuando estén disponibles, sin bloquear el desarrollo estructural innecesariamente ni declarar conformidad anticipada. No exigir todos los archivos para el diagnóstico.

El perfil semántico final de 09.1 deberá cotejar las capas, secuencia, coordenadas y asociaciones con muestras originales AT/NT. Después implementar persistencia cifrada de originales, catálogo y UI de 09.2 antes de importar la colección completa. No se ha verificado rendimiento de 188 archivos ni licencias externas. No se han modificado otras etapas, originales, repositorio privado o interfaz.

## SN-BDA-09.1 — diagnóstico local de muestra (2026-12-09)

Se publica código de diagnóstico, no biblioteca operativa: https://neuronova-apps.github.io/scriptura-nexus/biblioteca-documental/interlineal/. Se selecciona un solo HTML de hasta 20 MiB, se analiza en memoria del navegador, se descarga SN_BDA_09_1_diagnostico.json con conteos, huella y patrones abstractos. No exige frase ni token, no utiliza almacenes locales o remotos, no incorpora originales a Git ni transmite texto bíblico. Vista de fragmentos solo local y por textContent; CSP connect-src none. La ruta es temporal y no se agrega a la navegación general. Agrupación estructural después de cada subíndice, sin atribuir alineación, lema, morfología, Strong o Louw-Nida por posición o patrón aislado.

Prueba real local de los modelos perfil y diagnostico con Chromium (DOM en página de prueba): muestra 1, 4298 grupos con escritura hebrea; muestra 4, 4354 grupos con escritura hebrea; total 8652, cero grupos vacíos, cero grupos griegos. Muestra griega sintética: un grupo, detectado; no se exporta texto original. Las 10 pruebas previas de perfil pasaron nuevamente en Node. La navegación local por HTTP/HTTPS del navegador de ejecución está bloqueada por política del entorno; no se acreditó prueba integral de interfaz o descarga desde ese servidor local. Se añade workflow independiente para pruebas del perfil y diagnóstico; estado pendiente de verificar tras publicación. Sin muestra real NT, no se cierra 09.1. El informe abstracto ayuda a orientar el cotejo, no acredita semántica por sí solo; puede requerirse inspección de muestra original. No solicitar 188 HTML ni repetir los AT recuperados. No modificar la sesión ni las colecciones existentes.
## SN-BDA-09.1 — aceptación estructural de muestra NT; transición a custodia 09.2

Informe aportado por propietario SN_BDA_09_1_diagnostico.json: 3.892.592 bytes, SHA-256 195f3e43f283c47710ec68fe4f0ee5c3e66c57560baa53c7625ff7ee9c7802a3. 848 párrafos, 273 etiquetas candidatas, 22 párrafos lingüísticos sin etiqueta candidata, 4.867 marcadores y grupos (4.867 griegos, cero hebreos y cero vacíos), 1.076 marcadores de relación, cero sustituciones UTF-8. Los 22 patrones suman 4.867; el patrón más frecuente reúne 3.626 (74,50 %); 439 grupos solo escritura griega. No prueba asignación semántica ni cobertura verso a verso. El diagnóstico 09.1 queda aceptado estructuralmente y el cotejo semántico se traslada al trabajo sobre originales custodiados, sin exigir más diagnósticos individuales. No afirmar cierre semántico. Workflows diagnóstico 48440108457, Pages 48440106088, SN-BDA-01 48440108384 y Simplified documentary workspace 48440108401: success para ca9891b9a9931cf845ec0e04665c3e03b7ecd469.

## SN-BDA-09.2 — custodia inicial implementada

Ruta https://neuronova-apps.github.io/scriptura-nexus/biblioteca-documental/interlineal/custodia.html. Selección múltiple de 188 originales, hasta 20 MiB por archivo y 4 GiB sin comprimir; paquete cifrado máximo 512 MiB. Compresión individual y AES-GCM por original con IV aleatorio, identificador y ordinal autenticados; inventario cifrado, comprobación SHA-256 de cada original antes de guardar; IndexedDB independiente, alta sin sobrescritura. Se reutiliza la sesión documental y su clave no exportable. Respaldo GitHub privado en interlineal/manifest.json y fragmentos de 4 MiB, rama main no forzada, comprobación de privacidad y huellas de fragmentos, descarga y comprobación de los 188 originales; recuperación sin sustituir colección local. No se almacenan tokens. No modificar bibliotecas anteriores. Los límites son decisiones técnicas iniciales, no mediciones de los 188 archivos reales. La persistencia del navegador puede depender de cuota; respaldo remoto es necesario para conservar entre dispositivos. No se publican originales ni derivados protegidos. Pruebas sintéticas de custodia añadidas a workflow SN-BDA-09; resultado y despliegue pendientes de comprobar. No se ha probado la colección real ni la recuperación física. Esta entrega no incluye catálogo de versículos, semántica, enlaces Strong ni lector operativo; 09.2 sigue abierta. Después de verificar custodia, generar catálogo por archivo y reconstruir desde bytes originales, sin repetir selección. No iniciar 09.3 ni cerrar 09.2 hasta validar.
## SN-BDA-09.2 — custodia real conforme y catálogo inicial (2026-12-09)

Informe SN_BDA_09_2_custodia.json: 188 nombres y SHA-256 únicos, 508.816.232 bytes originales, 30.199.349 bytes comprimidos/cifrados; suma comprobada, conjunto esperado exacto (1..186 sin 149, variante América8, tres complementos), muestras 1/4/158 coinciden con huellas previas. verified y remoteVerified true según informe del navegador. Repositorio de almacenamiento confirmado privado, main ed96bc5b222657be829fba069b3d12621c96f50b; interlineal/manifest.json y ocho fragmentos, 7 x 4.194.304 + 839.221 bytes, coinciden en tamaño y blob con árbol Git. No se descifró copia remota independientemente ni se afirma prueba en segundo dispositivo. Workflows de custodia a833aec: 48441752166, 48441752074, 48441752120 y 48441750279 success. No repetir importación.

Catálogo inicial versionado en https://neuronova-apps.github.io/scriptura-nexus/biblioteca-documental/interlineal/consulta.html. Reutiliza sesión documental y LBLA de bóveda bíblica (huella histórica exacta), descifra un original por vez, comprueba SHA-256, conserva grupos contiguos y asigna únicamente coincidencias únicas de texto normalizado y etiqueta; no deduce por archivo. El índice cifrado guarda localizadores y estados, no textos, vinculado a colección y versión. Consulta descifra originales bajo demanda; visualización inicial de campos originales sin denominaciones semánticas concluyentes. Enlaces a lector LBLA y módulo Strong (no enlaces de token todavía). Conserva apariciones solapadas y reservas. La aproximación se estudió en muestras reales AT con análisis local de nodos y texto directo: reconoce texto directo no marcado, excluye notas y capas lingüísticas; prueba exploratoria de párrafos individuales no representa el resultado del nuevo agrupamiento ni cobertura final. Se añaden seis pruebas sintéticas. Pruebas y despliegue pendientes; no declarar cobertura real, semántica final ni cierre de 09.2. El paso operativo siguiente es pulsar Procesar los 188 originales guardados una sola vez y descargar SN_BDA_09_3_catalogo.json (solo localizadores, cifras y reservas). Con ese resultado orientar conciliación y clasificación lingüística y completar 09.2/09.3 sin recargas de originales. La interfaz de consulta es inicial; integración final de Strong por token y excepciones de versificación todavía pendientes.
