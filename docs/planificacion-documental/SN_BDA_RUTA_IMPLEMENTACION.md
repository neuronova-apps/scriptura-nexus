# Scriptura Nexus Web — ruta de implementación SN-BDA

Fecha de corte: 9 de diciembre de 2026.
Ámbito: versión web, biblioteca documental autónoma. Este expediente conserva la ruta acordada y su punto de continuidad; no autoriza nuevas etapas ni sustituye los informes técnicos.

## Alcance y límites
- Repositorio web: neuronova-apps/scriptura-nexus. Ruta pública de la aplicación: https://neuronova-apps.github.io/scriptura-nexus/biblioteca-documental/
- Conservar intacta la gestión documental anterior y sus respaldos. La nueva biblioteca tiene ruta independiente.
- No confundir SN-BDA con SNP Android/Windows (P4.0–P4.9) ni con la revisión documental RD de Antigravity. Su planificación se conserva por separado en SNP_VER_P4_0_EXPEDIENTE.md.
- No publicar textos protegidos, archivos originales restringidos, datos personales ni credenciales. El almacenamiento privado requiere autorización aplicable.
- Las etapas cerradas no se reinician; recuperar las evidencias y resolver únicamente las incidencias pendientes.

## Ruta acordada
| Etapa | Actividad | Estado al corte |
| --- | --- | --- |
| SN-BDA-01 | Biblioteca bíblica: ediciones, lectura, búsqueda y comparación | Implementada; aceptación del propietario registrada |
| SN-BDA-02 | Biblioteca de maestros bíblicos y bloques documentales | Implementada; conservar aceptación parcial y verificar recuperación real |
| SN-BDA-03 | Consulta temática y navegación documental | Implementada; observaciones de búsqueda y persistencia entre dispositivos |
| SN-BDA-03.1 | Correcciones de búsqueda y copia portátil cifrada | Implementada; no resolvió por sí sola el acceso sin transferencia manual |
| SN-BDA-03.2 | Acceso privado centralizado entre navegadores y dispositivos | Completada según aceptación del propietario; activación y corrección r4 verificadas en GitHub |
| SN-BDA-04 | Cronología y geografía bíblica | Aceptada por el propietario |
| SN-BDA-04.1 | Navegación bíblica y disponibilidad documental | Aceptada por el propietario |
| SN-BDA-04.2 | Sesión unificada y acceso recordado opcional | Aceptada por el propietario como parte del cierre de SN-BDA-04 |
| SN-BDA-05 | Contexto bíblico | Implementada y pruebas automatizadas conformes; continuidad autorizada por el propietario |
| SN-BDA-06 | Strong | En curso: inventario VER-01/VER-05 acreditado; completar importación web y cotejo lingüístico |
| SN-BDA-07 | Diccionario bíblico | Pendiente |
| SN-BDA-08 | Biblia de estudio | Pendiente |
| SN-BDA-09 | Interlineal | Pendiente |
| SN-BDA-10 | Historia de la fe cristiana | Pendiente |
| SN-BDA-11 | Integración global | Pendiente |
| SN-BDA-12 | Verificación integral y cierre | Pendiente |

Las denominaciones de las etapas futuras recuperan la ruta acordada; sus contratos técnicos particulares se definirán al autorizar cada etapa, sin alterar el orden ni introducir nuevas subetapas innecesarias.

## Punto exacto de continuación
SN-BDA-04 y sus correcciones aceptadas por el propietario. El punto de continuidad actual es SN-BDA-06 (Strong). Edición española priorizada; consulta privada implementada y lote de extracción parcial preparado; cierre condicionado a recuperar y cotejar los 24 originales. SN-BDA-07 no iniciada.

Cierre de SN-BDA-03.2 (8 de diciembre de 2026): el propietario comunica que la etapa está completada y solicita continuar. GitHub acredita repositorio dedicado privado con rama main, commit de inicialización de biblioteca cifrada 891456e794ef6704e5af10f3376a303815036b52, manifiesto y 27 fragmentos. El inventario comunicado por el propietario comprende 10 Biblias, 74 documentos y 105,6 MiB cifrados. La corrección r4 está registrada en 60e416948aac46fbfac27d71cb2d42d39adbdd7a. Se distingue aceptación del propietario de una prueba física independiente, que no se ejecutó desde este chat. No se afirma sincronización continua, contraseña única ni verificación de revocación de credenciales; mantener credencial de solo lectura para recuperación y revocar la de escritura tras activación. No publicar paquetes ni credenciales. No repetir SN-BDA-03.2 por falta de acceso a la pantalla del propietario.

## Evidencia y alcance de SN-BDA-04 (9 de diciembre de 2026)
- SN-BDA-04 reutiliza 66 maestros bíblicos y ocho transversales en la bóveda privada. Consulta apartados originales de periodo, geografía, acontecimientos y cronología, con filtros por libro, categoría y término, tablas, enlaces a coordenadas explícitas y trazabilidad. No constituye un mapa cartográfico interactivo, catálogo geográfico normalizado ni cronología universal ordenada. No se afirma cobertura efectiva de los 74 documentos sin consulta de los originales.
- SN-BDA-04.1 prioriza lectura bíblica, comparación y navegación; muestra disponibilidad de colecciones antes de buscar, evita resultados negativos por bóvedas vacías y conserva recuperación central sin eliminar originales.
- SN-BDA-04.2 conserva sesión de pestaña de 12 horas y opción voluntaria de recordar dispositivo personal por 30 días, con cierre y bloqueo entre pestañas. No requiere nueva descarga por vencimiento de sesión; si se pierde almacenamiento local o se cambia de perfil, procede recuperación central. No almacenar token GitHub en sesión. Las frases y los paquetes permanecen privados.
- Los workflows SN-BDA-01 y SN-BDA-02 del commit 694382268b4920116a89a7ca221ff9d3f4cd8ab1 constan completados con éxito. Prueba de sesión y regresión documentada en https://github.com/neuronova-apps/scriptura-nexus/actions/runs/48227880690. No se realizó una prueba independiente en Android físico desde este chat ni se afirma aceptación global o despliegue verificado de ese último commit.
- Para aceptación, verificar en el dispositivo ya recuperado: lectura y comparación, consulta geográfica (p. ej., Éxodo/Sinaí), consulta cronológica con referencias originales y navegación entre módulos sin repetir recuperación; verificar la opción de sesión recordada si se usa. No introducir datos nuevos ni volver a cargar la biblioteca si ya está completa.

## Evidencias de GitHub
- SN-BDA-01, aceptación: https://github.com/neuronova-apps/scriptura-nexus/commit/905431fbae1cfbde3653a6bad7022a12c3bff8c8
- SN-BDA-02: https://github.com/neuronova-apps/scriptura-nexus/commit/8c8e245e4b76e09ce121e5f8294bccb3cc5b6c7d
- SN-BDA-03: https://github.com/neuronova-apps/scriptura-nexus/commit/403c72ea21b16e00620a7bdb7aee78f7ad1ff3b9
- SN-BDA-03.1: https://github.com/neuronova-apps/scriptura-nexus/commit/2de9358bf7fa86c566b7ff19c515deb64a7dbd06 y https://github.com/neuronova-apps/scriptura-nexus/commit/e2238be4979990e634b8907b107195faac667a47
- SN-BDA-03.2: https://github.com/neuronova-apps/scriptura-nexus/commit/2b9197b38b49791440f77b94ad93578ab6b6df19
- SN-BDA-03.2 r4: https://github.com/neuronova-apps/scriptura-nexus/commit/60e416948aac46fbfac27d71cb2d42d39adbdd7a
- SN-BDA-04: https://github.com/neuronova-apps/scriptura-nexus/commit/9e638c91612c3f09bccbf31b9d0cbbb8896750ae
- SN-BDA-04.1: https://github.com/neuronova-apps/scriptura-nexus/commit/1b96aa92a64c1aab988e65ed32f18b428bd08683
- SN-BDA-04.2: https://github.com/neuronova-apps/scriptura-nexus/commit/694382268b4920116a89a7ca221ff9d3f4cd8ab1
- Informes: biblioteca-documental/libros/SN_BDA_04.md, biblioteca-documental/libros/SN_BDA_04_1.md y biblioteca-documental/SN_BDA_04_2.md.
- Contrato y limitaciones: biblioteca-documental/dispositivos/central/README.md.
- Respaldo histórico W3.3F.9.3: rama backup/sn-w33f93-20261208. Los avances posteriores W3.3F.11 y SN-BDA no deben confundirse con ese punto histórico.

## Continuidad permanente
Antes de cualquier nueva instrucción, consultar este expediente, los commits y las evidencias de aceptación. Actualizar este mismo registro al cerrar una etapa o cambiar una decisión autorizada, conservando el historial Git. Distinguir código implementado, despliegue, prueba técnica y aceptación real. No declarar protección formal de rama ni respaldo íntegro de originales por la sola existencia de este documento.

Estado de corte: SN-BDA-03.2 y SN-BDA-04 aceptadas; SN-BDA-05 implementada y con continuidad autorizada; SN-BDA-06 corrección española en curso; SN-BDA-07 a SN-BDA-12 pendientes.

## Ajuste de presentación solicitado el 9 de diciembre de 2026
Eliminar de las vistas ordinarias los IDs internos, huellas SHA-256, líneas, nombres de archivo y paneles de trazabilidad; mantener los datos originales, validación y auditoría técnica en su ámbito. Conservar referencias bíblicas, reservas históricas, fechas y lugares. Limpiar resultados al cambiar filtros de cronología/geografía. Esta corrección fue aceptada posteriormente por el propietario al autorizar SN-BDA-05.

## Continuidad SN-BDA-05 — 9 de diciembre de 2026
El propietario declaró conforme SN-BDA-04 y autorizó SN-BDA-05. Se conserva la preferencia de no mostrar IDs, trazabilidad ni detalles de auditoría. SN-BDA-05 ofrece una vista de contexto por libro, tema y búsqueda: autoría y composición, destinatarios, contexto histórico/social/cultural, arqueología, propósito, pactos y relaciones bíblicas. Usa los encabezados de los documentos privados existentes, cotejados en ejemplos de Génesis, Éxodo y Juan; no genera nuevos datos ni afirma cobertura semántica exhaustiva de todos los originales. Conserva citas, hipótesis y reservas. No modifica la biblioteca cifrada ni el acceso. Verificación y aceptación pendientes; SN-BDA-06 no iniciada. Este corte sustituye el estado de continuidad anterior, conservado como antecedente.

## Continuidad SN-BDA-06 — 9 de diciembre de 2026
El propietario solicita avanzar con Strong. Los 24 originales privados en español no están disponibles en la web y P4.1 sigue pendiente en su línea independiente. Se incorpora, como edición separada y no sustituta, Strong clásico de Open Scriptures (8.674 entradas H y 5.523 G, definiciones en inglés; 14.197 registros, algunas entradas carecen de definición). Se conserva la licencia CC-BY-SA declarada por el editor, atribución y cabeceras originales. Búsqueda por número, palabra, transliteración o definición; acceso desde Biblia, Documentos y biblioteca central. No se muestran IDs internos; el número Strong es parte del contenido léxico. No se atribuye morfología ni concordancia por pasaje sin evidencia. No se modifica la bóveda privada ni se publica la colección española. SN-BDA-07 no iniciada; falta la integración de los originales españoles y la aceptación funcional de SN-BDA-06.

## Corrección de SN-BDA-06 — edición española prioritaria
El propietario pide usar su edición Nueva concordancia Strong exhaustiva, Editorial Caribe (2002). La referencia inglesa se conserva solo como opción independiente, nunca como sustitución automática. Se recuperaron 16 PDF originales de los 24 recursos verificados en VER-01. El lote privado provisional contiene 8.670 números H y 1.204 números G; nueve números tienen más de una lectura candidata y existen anomalías de extracción, en particular en hebreo. Faltan los PDF T 17–22 y ambos HTML, incluidos los suplementos. No se declaran entradas revisadas por el solo recuento. No se publican las definiciones en el repositorio web; el módulo permite importar el paquete en el navegador, cifrarlo con la clave de la biblioteca documental y guardar o recuperar la copia cifrada en una ruta independiente del repositorio privado. No se modifica el paquete central previo de Biblias y documentos. El paquete provisional se entrega al propietario de forma privada, no se conserva como archivo público. Falta validar y activar la colección completa; SN-BDA-07 no autorizada. Las pruebas de interfaz usan exclusivamente ejemplos sintéticos.

## SN-BDA-06 — importación directa de originales
Se corrige el selector limitado a JSON. Ahora se aceptan PDF con texto seleccionable, HTML y JSON de forma múltiple. PDF.js 5.4.149 se aloja en el mismo sitio (fuente: cdnjs/cdnjs, licencia Apache 2.0; biblioteca y worker del mismo corte). La extracción se ejecuta en el navegador, separa columnas y páginas de los PDF originales de Logos, conserva las lecturas como provisionales y no aplica OCR. Los HTML se analizan sin insertar código en la página. Se detectan duplicados, se conservan variantes y las nuevas entradas se fusionan con la colección cifrada existente sin borrar otras entradas. No se publica ningún original español ni se altera el respaldo de 10 Biblias y 74 documentos. Se admite detección automática o selección de lengua. La cobertura real de los 24 archivos, la corrección de los caracteres y la aceptación siguen pendientes; no se declara cerrada SN-BDA-06 ni se inicia SN-BDA-07. Las pruebas incorporadas usan material sintético.

## SN-BDA-06 — respaldo privado confirmado
El propietario comunicó la importación de los PDF T 17–22 y el guardado de la copia privada. Se verificó en GitHub la visibilidad privada del repositorio dedicado, el archivo strong-es/coleccion.bin en main y el último commit 132788fb4bfe4bf9929f99557b9e55065d8aefea. El manifiesto central conserva 10 Biblias y 74 documentos. El recuento de entradas y la exactitud de la extracción no se certifican a partir de los bytes cifrados; faltan confirmación del inventario real, recuperación en otro dispositivo y aceptación del propietario. No se solicita la clave ni el token por chat. SN-BDA-07 permanece pendiente.

## SN-BDA-06 — ampliación de fichas lingüísticas autorizada
Se conserva literalmente la edición española importada. Las fichas incorporan relaciones numéricas explícitas de Strong, proyección léxica griega de TBESG (STEP Bible, Tyndale House Cambridge, CC BY 4.0, corte 02843f0, 4.870 números clásicos; 4.871 combinaciones de lema, transliteración y categoría), y consulta local de tablas léxicas de los documentos maestros ya importados y validados. En G558, TBESG clasifica el lema como adjetivo masculino; no confundir categoría léxica con función sustantivada contextual. Las referencias de los maestros son seleccionadas y, cuando el encabezado así lo indica, candidatas; no equivalen a una concordancia exhaustiva. No se publica contenido de Caribe ni maestros privados. No se cambia el almacenamiento ni se necesita importar de nuevo la colección. TBESH con restricciones por componente, concordancia por ocurrencia, interlineal LBLA y comentarios todavía pendientes; no se sustituyen por contenido generado. No se inicia SN-BDA-07. Pruebas y aceptación funcional pendientes al registrar este cambio.

## SN-BDA-06 — cobertura de clasificación léxica y nombres propios
La consulta G559 reveló un filtro que excluía los códigos N (nombre propio) de TBESG. Se corrige la proyección y se incorporan las variantes de 5.523 códigos griegos (5.708 filas) y 8.674 códigos hebreos/arameos (11.633 filas), según TBESG/TBESH, corte 02843f07cbb5009e00999a7c0efead6430dbb6e7, STEP Bible CC BY 4.0. Se excluyen definiciones Abridged BDB de Online Bible (permiso adicional requerido). G559: Ἀπελλῆς, Apellēs, N:N-M-P, Romanos 16:10 según cita de la entrada. Las referencias del léxico no certifican una concordancia. Se explicitan lema, transliteración y categoría, sin inferir datos de formas flexionadas o morfemas; los códigos sin traducción verificada se indican como clasificación especializada. Se simplifica el nombre del apartado etimológico y se evita repetir editorial por ficha. La cobertura de códigos de STEP no certifica completitud de los PDF españoles importados; el análisis por ocurrencia, morfemas, LBLA y comentarios siguen pendientes. No se alteran los originales ni el respaldo cifrado. SN-BDA-07 no iniciada.

## SN-BDA-06 — simplificación de las fichas por indicación del propietario
Conservar solo campos con información útil: lema, definición original, transliteración disponible, clasificación gramatical, relaciones etimológicas verificadas, referencias y contexto documentado. Retirar encabezados vacíos, repeticiones editoriales y avisos de recursos aún no integrados de cada ficha. Las fuentes, atribuciones y límites se mantienen en un apartado general plegable. Se conservan las reservas de lectura, la indicación de referencias no exhaustivas y los avisos de fallos reales de consulta. Los datos, originales, almacenamiento cifrado y números Strong no se modifican. Se mantiene SN-BDA-06 abierta, sin iniciar SN-BDA-07.

## SN-BDA-06 — cobertura integral de hebreo, arameo y griego
Se amplía la interpretación de categorías léxicas especiales, nombres propios y pronombres según las convenciones documentadas por STEP y la clasificación Robinson/Dodson. Se conserva la distinción entre clasificación léxica y morfología de una ocurrencia. Se habilita una comprobación local desde Gestionar mi diccionario español: contrasta los números importados con el inventario admitido actualmente por el importador (8.672 H y 5.522 G), detecta ausencias, entradas incompletas, lecturas alternativas y diferencias respecto a STEP. El inventario esperado corresponde a las reglas de importación existentes y debe cotejarse con los originales; no equivale a revisión textual. La proyección STEP tiene 8.674 H y 5.523 G, todas con lema y transliteración; no se usan las diferencias para inventar definiciones. No se modifican los archivos cifrados ni se publican datos privados. El análisis por ocurrencia y morfemas exige corpus anotados; permanece pendiente. No se abre SN-BDA-07.

## SN-BDA-06 — respuesta visible del acceso privado
Ante el reporte de que la página parece restablecerse al introducir el token, se verifica la copia remota existente sin acceder a su contenido cifrado. Se añade confirmación o error junto a los botones de acceso privado, progreso, diagnóstico de conexión y permisos, y se conserva la consulta durante la recuperación. El token se limpia al finalizar la operación privada, no al realizar otras consultas. Se reduce la memoria transitoria al decodificar el respaldo. Se corrige la prueba de navegador por el nuevo panel de cobertura y se añade simulación de recuperación y credencial inválida. No se modifica la biblioteca cifrada ni se requiere un token nuevo si el anterior sigue vigente. El síntoma exacto del dispositivo real queda pendiente de verificación; SN-BDA-07 no iniciada.

## Seguimiento del acceso privado de Strong
La captura del propietario todavía muestra el texto de la versión anterior al mensaje junto a los botones. La prueba de recuperación simulada del corte 068 no concluyó satisfactoriamente; se corrige el patrón de interceptación y CORS del ensayo y se incorpora diagnóstico de fallo. La pantalla 069 muestra una instrucción inicial permanente y mensajes de resultado locales. Se mantiene la copia cifrada anterior y no se sobrescribe por esta corrección. No se certifica el despliegue público ni el acceso real del propietario hasta comprobarlo.

## SN-BDA-06 — completar entradas originales sin reemplazar la colección
El propietario completó la importación de los 22 PDF. El navegador confirmó 8.526 H y 5.518 G (14.044), y el respaldo privado fue actualizado en 60ef0fd6dc963e78b3e69cb3ae75cf604470bbf5. Quedan 146 H y 4 G según las reglas del inventario actual. Se incorpora recuperación selectiva de faltantes, que permite releer originales ya registrados, corrige el reconocimiento de lemas cortos separados y prueba una agrupación alternativa de líneas PDF. Solo se añaden números ausentes, sin reemplazar entradas existentes ni publicar definiciones privadas; los resultados son provisionales. Se habilita disparador CI para cambios de Strong. Los dos HTML originales no se localizaron en la biblioteca de archivos disponible en este turno; no se presume qué aportan. El listado exacto se obtiene mediante comprobación local de cobertura; no puede deducirse de la copia cifrada. El análisis por ocurrencia y morfemas permanece pendiente. SN-BDA-06 no se cierra ni se inicia SN-BDA-07.

## Criterio vinculante de finalización de SN-BDA-06 — VER-01 y VER-05
El propietario confirma utilizar los resultados de Antigravity: 8.672 entradas H y 5.522 G, total 14.194, equivalentes al 100 % de la edición española disponible. H3400, H4187 y G1685 son ausencias documentadas de dicha edición, no tareas pendientes. G2717 es nota sin lema; G3203–G3302 son numeraciones no asignadas. La cobertura web se calcula solo sobre las claves acreditadas, no sobre la numeración máxima ni sobre el catálogo complementario STEP. Se distinguen en consulta las ausencias editoriales, las numeraciones sin entrada léxica y las entradas pendientes de importación. Se exige igualdad de conjuntos, no solo recuento, para cobertura completa; el cotejo textual y las variantes se evalúan por separado, sin declarar revisión automática. La última lectura del navegador confirmó 8.526 H y 5.518 G; faltan 150 entradas web, no originales. Se conservan el respaldo y las entradas importadas. La recuperación selectiva del corte 070 pasó SN-BDA-02 (48333668861). El corte 071 aplica este criterio de forma explícita; no incorpora por sí solo definiciones ausentes ni certifica la colección del propietario. Pendientes: recuperación de faltantes desde originales, verificación de cobertura real, cotejo de extracción, concordancia y morfología por ocurrencia. No se inicia SN-BDA-07.
