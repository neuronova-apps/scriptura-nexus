# SN-TO-04 — Recepción de paquetes definitivos

Estado: importador candidato, pendiente de pruebas con los paquetes reales. No es un lector ni certifica la identidad textual. Referencia: informe definitivo SN_TO_04_INFORME_CONTINUIDAD_WEB_GITHUB. 171 libros en cinco colecciones. El lector español y su bóveda 10/74 no cambian. Las reservas, ausencias y omisiones se conservan byte a byte en los paquetes. No se distribuye ningún recurso restringido. No hay nuevos servidores. Se usa la clave de sesión de documentos de la biblioteca existente (AES-GCM) y un prefijo remoto separado textos-originales/; la credencial fina existente no se guarda. La importación inicial se realiza desde Acceso privado, seleccionando la carpeta SN-TO-03, sin DOCX. La aplicación exige manifiesto, catálogo, inventario e índices definitivos fijados por SHA-256 y prefiere gzip. Se conserva únicamente una representación de cada JSON; no reconstruye contenido. La validación efectiva del formato del manifiesto, del esquema de libros y del contenido requiere los paquetes reales. No se declara cerrada SN-TO-04 por publicar código. Los recursos permitidos pueden publicarse separadamente tras revisar licencias y contratos reales; la primera recepción es privada para todas las colecciones. No se solicita una nueva frase. Las colecciones restringidas solo pueden guardarse en remoto previa autorización. Recuperación global opcional hasta que exista la copia; copia ya presente se autentica. Se conserva la biblioteca base intacta.


## SN-TO-05: base de lectura privada

`SNTO04.openReader(key, guard, progress)` abre en memoria la colección ya importada, autentica el cifrado y valida el manifiesto y los archivos. `list()` devuelve el inventario de rutas y `json(path)` recupera un JSON sellado sin escribir en disco; `close()` libera el paquete en memoria. La interfaz deberá cerrar el lector y descartar los resultados al terminar la sesión compartida. La capa de adaptación de capítulos y versículos requiere comprobar el esquema documental SN-TO-03 real; no se presupone la estructura interna de los libros. Esta etapa no altera el lector español ni los datos privados.


### Integración del lector (esquema documental 1.0.0)
La pestaña Biblia añade un selector de idioma. Las diez versiones españolas y sus funciones permanecen en su vista original; las cinco colecciones originales se consultan en la misma sección. Se reutiliza la sesión documental, sin nuevas credenciales o almacenamiento. Se usan `verse_id`, `book`, `chapter_orig`, `verse_orig`, `text_nfc`, `text_original`, `status`, `tokens` tal como se declaran en SN_TO_03_ESQUEMA_IMPORTACION.json. Los contenedores pueden estar anidados; no se infieren coordenadas ni equivalencias, y no se reconstruye texto desde tokens. La prueba con libros cifrados reales en el navegador queda pendiente. La presentación de Strong y análisis de palabras pertenece a SN-TO-06.


## SN-TO-06: consulta lingüística por palabra

La vista de originales ofrece selección de palabras, consulta Strong tradicional mediante `strong/#buscar=`, dStrong sin reducción inferida, transliteración, glosas, morfología y variantes tal como estén registradas. La alineación exige coincidencia literal de toda la secuencia; si no se cumple, se mantiene el texto bíblico y se muestran las anotaciones en una lista separada. Las omisiones no se rellenan. El catálogo morfológico privado solo aporta descripciones cuando sistema y código coinciden explícitamente y sin ambigüedad; no se traducen ni inventan campos ausentes. Los datos y el panel se descartan al cambiar idioma, pasaje o cerrar sesión. No se modifican los paquetes ni el diccionario Strong existente. Las pruebas unitarias usan ejemplos sintéticos del esquema 1.0.0; falta comprobación con los datos cifrados reales.


## SN-TO-06: optimización de cambio de idioma

El lector autenticado se reutiliza en la misma página mientras la sesión común sigue activa, incluso al alternar español, hebreo y griego. Cambiar idioma descarta los resultados y el análisis anterior, no la colección autenticada en memoria. El lector valida el cifrado AES-GCM, el manifiesto fijado y la estructura completa del inventario al abrir; cada JSON consultado se verifica con su SHA-256 y se descomprime una sola vez. La importación, auditoría y recuperación conservan la comprobación completa de cada recurso. El cierre de sesión y la salida de la página eliminan la vista privada. No se modifica ninguna copia existente ni se requieren nuevos archivos.


## SN-TO-07: verificación local de lectura

Dentro de la gestión técnica existente de Biblia se comprueban los 171 libros originales con el mismo lector autenticado y las huellas de cada recurso. Se contrastan 3305 capítulos y 85272 coordenadas con los recuentos documentales, se distinguen omisiones de registros sin texto y se contabiliza Strong y morfología disponibles. Las muestras permiten abrir Génesis 1:1, Éxodo 1:1 y Zacarías 1:1 (Greek OT+) y Juan 1:1, según edición. El informe no contiene textos, credenciales ni claves. La auditoría local no acredita presentación visual ni recuperación en otro dispositivo. No modifica las copias existentes.


## SN-TO-07: rectificación de lectura de las ediciones DOCX

La captura del usuario mostró Greek OT+ con etiquetas Strong y morfológicas anexas a la palabra. La presentación separa los grupos reconocidos de las tres ediciones DOCX sin alterar la cadena custodiada: palabra seleccionable en el texto, anotaciones en su análisis. Los números sin prefijo solo se separan si están unidos a una palabra y seguidos de una etiqueta morfológica explícita; no se inventa prefijo Strong. Se conserva la puntuación y no se asocian glosas de tokens incompatibles. Los formatos no reconocidos conservan el original y se contabilizan para revisión; no se declaran resueltos sin examinar los datos locales. La auditoría registra proyecciones, no alineados y conflictos. No se publican los textos restringidos ni se solicitan nuevos archivos.


### Rectificación de anotaciones mixtas
La proyección admite palabras con Strong y morfología, solo Strong, solo morfología (adjunta o separada) y palabras sin anotaciones en el mismo versículo. No se deduce ningún número ausente. Se preservan los signos y el original cifrado. La aceptación de las tres ediciones DOCX exige cero versículos sin resolver y cero conflictos de anotación, no solamente muestras conformes.


## SN-TO-07: variantes y auditoría por coordenada

Se preservan los corchetes y barras editoriales, incluso cuando Strong aparece inmediatamente después de un corchete de cierre. No se elige una lectura principal ni se eliminan alternativas. El informe local 2 examina la proyección que se muestra, registra referencias con códigos visibles, letras latinas, desalineaciones, conflictos, escritura inesperada o caracteres de reemplazo, y contiene recuentos por libro. Incluye muestras de Mateo 1:24–25 y Génesis 1:2–6. Los formatos desconocidos no se declaran corregidos; el informe de coordenadas no exporta texto ni credenciales. La auditoría de datos reales se ejecuta en el navegador del propietario.


## SN-TO-07: revisión 3, omisiones y segmentación

A partir del informe LOCAL-1 (171 libros, 3305 capítulos, 85272 coordenadas, 3805 registros no alineados; WH+ 0 omisiones reconocidas frente a 16 esperadas), se añade reconocimiento conservador de marcas literales de omisión y segmentación STEP solo cuando la secuencia completa coincide con la fuente, incluyendo equivalencia NFC. No se infieren omisiones por falta de Strong. El informe LOCAL-3 distingue referencias de omisión, referencias sin anotación, segmentaciones y diagnósticos enmascarados por categoría de caracteres, sin texto ni valores de códigos. Las referencias del informe LOCAL-1 no están disponibles; no se certifica la resolución de todas las incidencias hasta revisar la salida local nueva. Se conservan los paquetes, sus huellas y el resto de los módulos.


## SN-TO-07: revisión 4, perfiles de idioma

Evidencia LOCAL-3: 171 libros, 3305 capítulos, 85272 coordenadas; WH+ 16 omisiones reconocidas, 830 no alineados (antes 1552). Hebrew OT+ sufrió una regresión de 1 a 23183 no alineados tras restringir el grupo de caracteres de escritura a letras. Se restaura la expresión hebrea anterior, conservando los signos propios del alfabeto hebreo; el tratamiento griego de variantes permanece independiente. Se admiten signos de puntuación antes de Strong griego, localizadores de versificación de Greek OT+ y códigos morfológicos explícitos de la misma fuente que cumplan el formato limitado. Los diagnósticos separan las clases de escritura y no exportan los textos ni los números de Strong. No se certifica una disminución de incidencias sin la nueva auditoría privada.


## SN-TO-07: revisión 5, prueba con corpus real

LOCAL-4: 3083 registros no alineados; 930 muestran anotaciones visibles (Hebrew OT+ 1, Greek OT+ 99, WH+ 830), 2153 STEP tienen texto limpio y anotaciones sin alineación directa. Se restauró Hebrew OT+ y se conservaron las 16 omisiones WH+. De los 99 registros Greek OT+, 63 presentan la forma enmascarada [#:#G] dentro de los primeros 320 caracteres; se añade reconocimiento de localizadores con sufijo griego y se preserva su posición exacta, sin interpretarlos como palabras. Para WH+ se admite localizador parentético documentado en el patrón. No se afirma que todos esos registros queden resueltos. El script scripts/sn-to-07-audit-local.cjs utiliza los mismos módulos sobre los paquetes gzip originales de SN-TO-03 y registra regresiones respecto a LOCAL-4. Ejecutar con Node 22 y ruta de salida nueva fuera del repositorio y corpus. No publica ni modifica el corpus. La prueba de fuentes reales debe preceder a nuevas correcciones; los datos enmascarados no permiten decidir todas las correspondencias. Las variantes STEP no se reasignan por semejanza.


## SN-TO-07.5: conciliación e integración

La entrega local sobre el PR #42 acredita conformidad en las cinco ediciones, 171 libros, 3305 capítulos, 85272 coordenadas, 16 omisiones, cero anotaciones visibles y cero conflictos; quedan 36 reservas TAHOT y 2117 TAGNT de aparato textual. Se transfieren las correcciones sin alterar paquetes ni sesión. La integración conserva todos los pares Strong/morfología (el parche recibido retenía solo el primero), restringe los 18 encabezados a Zacarías y conserva su texto como encabezado separado; restringe el residuo RTF a Salmos 59:17. La auditoría 5.1 comprueba la salida real con el perfil de coordenada y cuenta encabezados y análisis múltiples. La evidencia de conformidad del corpus corresponde al parche local recibido, no a una ejecución independiente de esta integración; se requiere comprobar la salida web cifrada. No se publica el ZIP, textos ni informes privados.


## Cierre funcional vigente — 2026-12-13

SN-TO-03 a SN-TO-07 aceptadas con reservas en su alcance web implementado. Informe real LOCAL-5.1 conforme en las cinco ediciones (171 libros, 3305 capítulos, 85272 coordenadas, 16 omisiones, cero anotaciones visibles, cero conflictos). Acta: [SN_TO_07_CIERRE_20261213.md](../../docs/planificacion-documental/SN_TO_07_CIERRE_20261213.md). Este asiento prevalece sobre los estados pendientes históricos anteriores. No volver a importar, reprocesar ni iniciar otra etapa SN-TO por este cierre. Las reservas y límites de la aceptación se mantienen.


## SN-TO-OPT-01 — auditoría de cobertura lingüística

Autorizada por el propietario después del cierre SN-TO-07. Añade auditoría local de registros lingüísticos por edición, libro y campo. Denominadores separados: tokens originales de escritura esperada y tokens de la proyección del lector; se excluyen localizadores y registros sin forma en el idioma esperado y se contabilizan por separado. Omisiones no entran en denominadores. Los campos se cuentan sin afirmar exactitud filológica. Se mide disponibilidad de descripción morfológica exacta por catálogo, y candidatos léxicos por Strong explícito único en Strong clásico, léxicos STEP y Strong español privado si existe en el navegador y se autentica con la sesión común. No se proyecta información de lema como transliteración de forma, ni definición léxica como traducción contextual. Variantes/ocurrencias y equivalencias interedición se reservan para OPT-03. Los recursos inaccesibles se declaran no disponibles y sus recuentos no significan ausencia en la fuente. Informe agregado sin formas, códigos, definiciones, secretos ni textos; no modifica paquetes, almacenamiento o fichas existentes. Estado: auditoría implementada, resultado real pendiente. No iniciar OPT-02 hasta recibir informe local.


## SN-TO-OPT-03 — correspondencia morfológica y contextual

Autorizada expresamente por el propietario. OPT-02 aún no consta integrada en main; esta intervención es independiente y no la declara cerrada. Añade consulta por palabra en Hebrew OT+ hacia TAHOT y Greek NT WH+ hacia TAGNT. Exige coordenada simple y única, secuencia completa de formas NFC coincidente (solo tolera signos griegos externos delimitados), proyecciones alineadas sin conflicto, Strong tradicional único coincidente y ausencia de variantes registradas o análisis múltiples de la palabra. No sustituye anotaciones de la edición seleccionada; los campos faltantes se muestran con procedencia de la edición paralela y sistema morfológico original. No afirma equivalencia filológica definitiva. Greek OT+ no tiene corpus paralelo homólogo en las cinco ediciones; LBLA interlineal conserva su propia consulta y no se usa para transferir información sin cotejo específico de versificación y ocurrencias. Auditoría local agregada de los dos pares, sin textos ni códigos, sin escritura de datos ni cambios en la sesión. Estado: implementación candidata, validación real pendiente.


### SN-TO-OPT-03.2 — respuesta al informe real LOCAL-1

LOCAL-1 (2026-12-13): 66 pares de libros, 31148 coordenadas, cero complementos; 22975 diferencias de secuencia hebreas, 5823 griegas, 182 referencias no disponibles, 2152 no alineadas y 16 omisiones. El criterio inicial no consiguió enriquecer las fichas. Revisión 2 mantiene la ruta exacta y agrega normalización de comparación (sin cambiar textos), correspondencia uno a uno por intervalo idéntico del flujo normalizado completo, y anclas de tres ocurrencias con forma normalizada y Strong explícito, únicas en ambos versículos, no cruzadas ni con variantes o análisis múltiples. No se asignan anotaciones a tokens fusionados o segmentados incompatibles. Los resultados se muestran como datos de la edición paralela, con método explícito; no se afirman equivalencias filológicas. Diagnósticos agregados sin texto y recuentos separados por método. No se declara mejora efectiva hasta la auditoría real LOCAL-2; OPT-02 permanece pendiente.


## SN-TO-OPT-02 — enriquecimiento léxico de las cinco ediciones

OPT-03 LOCAL-2 aceptada con reservas: 345874 registros complementarios (268221 hebreos y 77653 griegos), 26901 versículos con complementos; todos normalizados o por contexto local, ninguno exacto. No altera fuentes ni certifica equivalencia crítica. OPT-01 mostró Strong clásico y STEP no disponibles; se detectó la política CSP connect-src 'none' que impedía sus solicitudes. Se limita a 'self' en la página bíblica para cargar exclusivamente recursos públicos de rutas fijas del sitio, sin credenciales, redirecciones, números consultados, formas ni coordenadas en solicitudes. No hay conexión con APIs ni cambios de sesión. Las pruebas de autonomía se actualizan solo para permitir recursos estáticos propios. Se reutilizan 14197 códigos Strong clásico, 14197 grupos STEP, diccionario español privado y catálogo STEP de 921 códigos hebreos/arameos y 1644 griegos. La ficha distingue definición léxica, transliteración del lema y glosa contextual; conserva lecturas múltiples y usa dStrong explícito para seleccionar variante exacta, sin deducir Strong tradicional. Las descripciones son consultas al catálogo por código explícito (Robinson-like como referencia, no equivalencia de sistemas). Reutiliza auditoría de cobertura para medir disponibilidad real por edición y campo; el informe SN_TO_OPT_02_ENRIQUECIMIENTO.json no exporta texto ni datos privados. La UI original y correspondencia OPT-03 se conservan; la presentación unificada corresponde a OPT-04. Resultado real pendiente.


## SN-TO-OPT-04 — ficha lingüística unificada

OPT-02 LOCAL-1 confirmó disponibilidad de los cinco recursos e inventario completo; OPT-03 LOCAL-2 recuperó 345874 registros complementarios, con procedencia de edición paralela. OPT-04 conserva los dos motores y sus condiciones sin ampliar la transferencia. Una ficha por palabra, estructura común en las cinco ediciones: palabra y glosas del pasaje, información léxica de referencia y análisis gramatical. Consulta de recursos y correspondencia automática en la misma selección, sin botones adicionales. Lema y transliteración del lema idénticos se deduplican por NFC y espacios dentro de cada Strong, preservando las fuentes y variantes; se mantienen alternativas no resueltas y no se convierten definiciones en glosas. Datos propios prevalecen; los complementos de edición paralela están identificados, con método de cotejo, y se describen mediante el catálogo correspondiente al donante. Códigos internos, sistemas, definiciones inglesas de diccionario y variantes se conservan en detalles contraídos. Si falta un recurso se conserva la información disponible; no se alteran textos, almacenes, sesión, ni otros módulos. Se preservan los verificadores anteriores. Validación visual sobre corpus reales y cierre integral corresponden a OPT-05.


## Cierre funcional SN-TO-OPT-01 a OPT-05 — 2026-12-13

Se registra el [acta de verificación y cierre](../../docs/planificacion-documental/SN_TO_OPT_05_CIERRE_20261213.md), que prevalece sobre los estados pendientes históricos de OPT-01 a OPT-04. Aceptación con reservas documentales, condicionada a la regresión satisfactoria del PR de cierre. No se alteran recursos privados ni lectores. La evidencia local y visual es muestral en presentación, no certificación filológica ni prueba de recuperación multidispositivo. No volver a importar ni repetir auditorías por este cierre.


## SN-TO-COR-01 — lectura parcial segura de TAGNT

Nueva intervención autorizada después de OPT-05. Evidencia local SN-TO-07 LOCAL-5.1: 2117/7958 versículos TAGNT no alineados; 2 Juan 1:3, 9 y 13 documentados. El README oficial de STEPBible (https://github.com/STEPBible/STEPBible-Data/blob/02843f07cbb5009e00999a7c0efead6430dbb6e7/README.md) describe TAGNT como conjunto amalgamado con pertenencia a ediciones y variantes de posición y significado. No se ha verificado que ese commit sea la revisión de extracción del corpus privado ni cotejado sus dos archivos originales contra cada registro. La documentación local previa conserva 138 reordenamientos con reserva. El lector anterior descartaba todos los vínculos cuando fallaba la alineación completa. Se añade una proyección exclusivamente de presentación TAGNT: palabras completas en NFC exacto, emparejamiento monotónico máximo y solo pares obligatorios en todas las alineaciones óptimas; texto literal conservado, registros no vinculados accesibles aparte, ninguna inserción de variantes ni elección de edición. No modifica L.project, OPT-02/03, fichas, datos privados, otras ediciones ni sesión. Informe local SN_TO_COR_01_TAGNT.json mide los 27 libros, 7958 coordenadas, recuperación, reservas e integridad literal. No certifica integridad de extracción contra STEP original. Resultado real pendiente; si se sospecha pérdida textual, cotejo del original y paquete local en Antigravity, sin publicar fuentes privadas.
