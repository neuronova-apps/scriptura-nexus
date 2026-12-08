---
resource_id: SN-CTX-EXP-001
collection_id: EXP
filename: SN_HECHOS_EXPANSION_CRISTIANA_recurso_maestro_v1_2_2.md
version: '1.2.2'
resource_type: transversal
language: es
encoding: UTF-8
visibility: publica_preliminar
source_resources: [SN-CTX-ACT-001, SN-CTX-LUK-001]
canonical_range: 44-44
books: 1
chapters: 28
verses_reference: 1007
reference_versification: protestante habitual (RVR1960)
status: publicacion_preliminar_pendiente_corroboracion_integral
publication_status: preliminar_consulta
publication_note: Publicado para consulta preliminar; no equivale a aprobacion documental definitiva ni habilita procesamiento experimental o produccion.
review_stage: W3.3F.6.7.5B
review_verdict: B_provisional
experimental_preparation_eligible: false
previous_candidate: SN_HECHOS_EXPANSION_CRISTIANA_recurso_maestro_v1_2_1.md
previous_review: W3.3F.6.7.4
---

> **Publicación preliminar para consulta.** Esta versión 1.2.2 conserva el dictamen B provisional y los pendientes de corroboración integral. Su disponibilidad pública no constituye aprobación definitiva ni autorización para procesamiento experimental o producción.

# Scriptura Nexus: Hechos y expansión cristiana

Paso 7 de la ruta del Nuevo Testamento. Recurso transversal interbibliográfico, complementario a Hechos, con Lucas como antecedente literario. No reproduce traducciones ni notas versiculares de origen. Prepara cronología, itinerarios, redes, comparaciones y relaciones con las cartas para su futura integración. Los localizadores de las 39 relaciones PAU/CON se conciliaron con registros versiculares de los maestros RD disponibles; esa resolución de coordenadas no convierte una afinidad temática en identidad histórica ni resuelve por sí sola la interpretación. Los demás catálogos conservan sus controles pendientes. Certeza: BE dato bíblico explícito; DE documental establecido; ATD atribución tradicional documentada; AA ampliamente aceptado; IP probable; HA hipótesis académica; PD propuesta discutida; II inferencia interpretativa; IN indeterminado; PV pendiente de verificación. BE certifica que el relato afirma algo, no que cada detalle esté confirmado por evidencia externa. No contiene preguntas SN.

## 01. Identidad y delimitación del recurso

Hechos narra la expansión de una comunidad de origen judío hacia otros grupos y regiones. La expresión de 1:8 funciona como programa narrativo y no como descripción exhaustiva de todas las misiones. Roma es el punto final de la narración, no el lugar donde termina históricamente el cristianismo. El recurso integra el testimonio literario de Hechos, Lucas y las cartas sin convertirlos en una única autobiografía. La categoría viaje misionero numerado es convencional. Véanse EXP-FUE-0001–0005.

### Alcance de los vínculos

| ID | Recurso | Función | Estado |
| --- | --- | --- | --- |
| EXP-CAN-0001 | ACT | Fuente principal: historia y expansión | Archivo individual auditado |
| EXP-CAN-0002 | LUK | Antecedente narrativo, teológico y literario | Archivo individual auditado |
| EXP-CAN-0003 | EVG | Marco transversal de los Evangelios | Recurso anterior; no reauditoría en esta ejecución |
| EXP-CAN-0004 | Corpus paulino | Correspondencias con cartas y redes | Localizadores pendientes de IDs maestros |
| EXP-CAN-0005 | Resto del NT | Continuidad y recepción | Localizadores bíblicos, no ingestión |

## 02. Inventario, procedencia y auditoría

En la elaboración original (v1.0) se leyeron físicamente Hechos y Lucas. La cobertura original se comprobó expandiendo las unidades literarias, comparándolas con las extensiones tradicionales por capítulo y verificando el enlace de cada fila versicular. Los números de registros se obtienen de filas de datos, no menciones incidentales. En W3.3F.6.7.1 se recuperaron las diez Biblias JSON registradas y se cotejaron 581 coordenadas en las diez ediciones. Este control confirma integridad y mapeo de referencias, no la equivalencia semántica de todas las afirmaciones. También se realizó un cotejo filológico focalizado con MorphGNT y una revisión selectiva de loci textuales e históricos; no se revisaron íntegramente todos los aparatos críticos ni todas las fuentes primarias.

### Manifiesto histórico de archivos fuente (v1.0)

Las dos filas conservan los hashes de los originales consultados en 2026-12-02, no los de sus versiones RD vigentes.

| ID | Código | Archivo | Bytes | SHA-256 | Capítulos | Localizadores | Unidades | Registros | Notas específicas |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EXP-INV-0001 | ACT | SN_HECHOS_recurso_maestro_v1.md | 377805 | 4b9c81bdbf4ec5b7724f897046b2748f346f60fb31749f4df31621c6ddc40100 | 28 | 1007 | 123 | 3073 | 167 |
| EXP-INV-0002 | LUK | SN_LUCAS_recurso_maestro_v1.md | 419179 | 518e02d3840c62a1284226a2c11703c4e22800574bb0733f21c37e6e59901e20 | 24 | 1151 | 140 | 3362 | 199 |

### Procedencia vigente conciliada (W3.3F.6.2.1)

| Recurso | Versión RD | SHA-256 de manifiesto aceptado | Alcance |
| --- | --- | --- | --- |
| Hechos, SN-CTX-ACT-001 | 1.2.1, RD-49 | `435437c0b3d081e7804aa5efee201a96184513ee26f7415120e8f4eda099ff5e` | Dictamen A; 28 pendientes conservados |
| Lucas, SN-CTX-LUK-001 | 1.2.0, RD-46 | `1f9083a4b1570b0a09eb53a13aa34d4a11949e5a936135f5e6410f9f6d9cec1f` | Dictamen A; 24 pendientes conservados |

Los 347 IDs de origen citados por las filas EXP se localizaron en las versiones RD de Hechos y Lucas. En W3.3F.6.7.4 se preparó una copia de revisión LUK v1.2.1 con tres correcciones focalizadas de localizadores; esta copia no sustituye la versión aceptada RD-46 (v1.2.0), no altera su manifiesto y queda pendiente de aceptación por el flujo correspondiente. La identidad de un ID o coincidencia de columnas no certifica por sí misma la veracidad de todo el contenido asociado.

La revisión focal W3.3F.6.7.5A de Lucas informó 3 331 identificadores conservados, 31 registros técnicos archivados, tres correcciones léxicas verificadas y 24 pendientes originales conservados. Su dictamen focal es B. Quedan pendientes el campo duplicado `status` en YAML y la normalización de fin de línea. La candidata LUK sigue pendiente de su propia aceptación e integración.

### Registro de la revisión W3.3F.6.7.1

El cotejo bíblico, histórico y filológico focalizado se documenta en `RD_EXP_W33F671_cotejo_biblico_historico_filologico.md`. La matriz alineada con esta versión se conserva en `RD_EXP_claims_audit_v1_2_0.csv`; el archivo `RD_EXP_claims_audit.csv` permanece como registro histórico de la candidata v1.1.0. La conciliación de referencias PAU/CON se documenta en `docs/W3_3F_6_7_exp_conciliacion_paulina_parcial.json`.

- Diez ediciones bíblicas recuperadas con tamaños y SHA-256 coincidentes con los registros de SNP.
- 377 coordenadas de Hechos y 204 de las cartas; 581 coordenadas y 5 810 comprobaciones de presencia/mapeo.
- 39 registros PAU/CON, 56 grupos de referencias, 355 ocurrencias y 200 IDs versiculares RD distintos; sin localizadores faltantes en esos grupos.
- 47 pares léxicos y 17 términos semánticos contrastados de forma focalizada con MorphGNT/SBLGNT.
- 31 loci textuales mapeados por edición; siete grupos de loci recibieron revisión crítica prioritaria, sin completar el aparato de los 31.

### Adaptadores

| ID | Código | Unidad | Versículo | Léxico | Regla |
| --- | --- | --- | --- | --- | --- |
| EXP-FMT-0001 | ACT | ACT-LIT | ACT-V | ACT-LEX | Tablas pipe, ID de cuatro dígitos, conservar original |
| EXP-FMT-0002 | LUK | LUK-LIT | LUK-V | LUK-LEX | Tablas pipe, ID de cuatro dígitos, conservar original |
| EXP-FMT-0003 | Cartas | Por determinar | Por determinar | Por determinar | Resolver cuando existan archivos, no inventar IDs |

### Registro de normalización W3.3F.6.7.4

La matriz v1.2.2 separa la escala de consulta documental RD v1.3 (§3.1) de la evidencia E0–E4/NA. El valor heredado 3 corresponde a consulta parcial. La lectura anterior se conserva en la matriz v1.2.1 y su informe histórico.

| Campo | Valor | Definición |
| --- | --- | --- |
| `estado_conciliacion` heredado | `Conservado` | Se mantiene la identidad y el ID del registro; no significa que el texto sea idéntico a v1.0 o v1.2.0. |
| `estado_conciliacion` heredado | `Reformulado` | El registro conserva su ID, pero su formulación o delimitación fue modificada; no implica aprobación semántica. |
| Estado normalizado | `DESAGREGACION_NUEVA` | Fila nueva creada para separar elementos que antes estaban agrupados; se identifica el registro padre y no se inventa una línea original. |
| Diferencia textual | `SIN_CAMBIO` / `CAMBIO_TEXTUAL` / `NUEVO` | Compara cada fila con la candidata v1.2.0, sin inferir por sí sola la importancia semántica del cambio. |
| Nivel de consulta RD | `RD_3_CONSULTA_PARCIAL` | Consulta parcial. Se conserva el valor heredado 3 sin promover la corroboración semántica. |
| Nivel de consulta RD | `NOT_ASSIGNED` | El valor heredado es `no_asignado`. Se conserva sin nivel. |

Para los nuevos cotejos se incorpora `nivel_evidencia_v2`, independiente del valor heredado: E0 = cotejo directo no documentado o pendiente; E1 = ID/ancla interna localizado, sin cotejo semántico directo; E2 = fuente secundaria consultada parcialmente; E3 = texto bíblico, fuente primaria o edición crítica cotejada directamente para el localizador o afirmación delimitada; E4 = corroboración directa mediante dos o más fuentes primarias independientes; NA = no aplica a una afirmación factual (propuesta técnica o definición metodológica). E3 no equivale a verificación histórica externa, geográfica ni semántica integral. E4 no se asigna en esta etapa.

## 03. Formación literaria y programa de expansión

La continuidad entre los prólogos es explícita. La identidad personal de Lucas y su participación en los viajes son cuestiones distintas de la relación literaria de las dos obras. El narrador organiza discursos, conflictos y viajes desde un horizonte teológico. La presentación de un discurso no prueba que conserve literalmente todas las palabras del orador. Las cartas paulinas generalmente preceden a la composición de Hechos en la datación más utilizada, y constituyen fuentes de primera persona para determinados episodios; la cronología de las cartas atribuidas a Pablo no es uniforme.

### Fases narrativas y criterios de lectura

| ID | Ancla | Tramo | Foco | Límite | Unidad ACT inicial |
| --- | --- | --- | --- | --- | --- |
| EXP-EST-0001 | 1:1 | 1–2 | Promesa, ascensión, Pentecostés | No fechar Pentecostés sin fijar cronología de pasión | ACT-LIT-0001 |
| EXP-EST-0002 | 2:42 | 2–7 | Jerusalén, enseñanza y conflicto | No inferir constitución eclesial uniforme | ACT-LIT-0008 |
| EXP-EST-0003 | 8:1 | 8–9 | Dispersión, Felipe y Saulo | No convertir dispersión en itinerario completo | ACT-LIT-0028 |
| EXP-EST-0004 | 9:32 | 9–11 | Pedro, Cornelio, Antioquía | No generalizar una secuencia ritual | ACT-LIT-0036 |
| EXP-EST-0005 | 12:1 | 12 | Agripa I y continuidad comunitaria | Contexto político específico | ACT-LIT-0046 |
| EXP-EST-0006 | 13:1 | 13–14 | Misión de Bernabé y Pablo | Primer viaje convencional | ACT-LIT-0050 |
| EXP-EST-0007 | 15:1 | 15 | Deliberación sobre gentiles | No igualar de modo automático con Gálatas 2 | ACT-LIT-0059 |
| EXP-EST-0008 | 15:36 | 15:36–18:22 | Redes del Egeo | Segundo viaje convencional | ACT-LIT-0063 |
| EXP-EST-0009 | 18:23 | 18:23–21:17 | Éfeso, Macedonia y retorno | Tercer viaje convencional | ACT-LIT-0077 |
| EXP-EST-0010 | 21:18 | 21:18–26:32 | Jerusalén y Cesarea | Relato judicial, no manual legal | ACT-LIT-0090 |
| EXP-EST-0011 | 27:1 | 27–28 | Traslado bajo custodia a Roma | No cuarto viaje misionero en sentido estricto | ACT-LIT-0113 |

## 04. Cronología apostólica y escenarios alternativos

Los intervalos siguientes son reconstrucciones de trabajo en años d. C. Los datos de duración relativos son independientes de las fechas absolutas. La inscripción de Galión permite situar su proconsulado aproximadamente en 51/52, con datación probable de la inscripción en los primeros siete meses de 52; no menciona a Pablo ni confirma por sí misma la audiencia de Hechos 18. La muerte de Agripa I en 44 es un anclaje externo para el contexto de Hechos 12. Josefo sitúa a un Teudas bajo Fado alrededor de 46, después de Agripa; si es el mismo personaje de Hechos 5:36, existe una tensión cronológica que permanece abierta. Véanse EXP-FUE-0002–0005 y el informe W3.3F.6.7.1.

### Hitos cronológicos

| ID | Intervalo | Evento | Referencia | Grado | Reserva |
| --- | --- | --- | --- | --- | --- |
| EXP-CHR-0001 | 30 o 33 | Pasión, resurrección y comienzo narrativo | Lc 23–24; Hch 1–2 | PD | Alternativas de fecha, no año explícito |
| EXP-CHR-0002 | 30–36 aprox. | Vocación de Saulo | Hch 9; Gá 1:15–17 | IP | No fijar día ni año |
| EXP-CHR-0003 | Después de 3 años según Pablo | Primera visita a Jerusalén | Gá 1:18; Hch 9:26–30 | BE/PD | Punto inicial y cómputo debatidos |
| EXP-CHR-0004 | 41–54 | Reinado de Claudio | Hch 11:28; 18:2 | DE | No fecha cada episodio |
| EXP-CHR-0005 | 44 | Muerte de Agripa I | Hch 12:20–23; Josefo Ant. 19.343–350 | DE/AA | Relatos diferentes |
| EXP-CHR-0006 | Década de 40 | Ayuda ante hambre | Hch 11:27–30 | IP | Fecha y relación con Gá 2 debatidas |
| EXP-CHR-0007 | 46–49 aprox. | Primera misión conjunta | Hch 13–14 | IP | Intervalo orientativo |
| EXP-CHR-0008 | 48–50 aprox. | Reunión de Jerusalén | Hch 15 | IP | Alternativas de correspondencia con Gá 2 |
| EXP-CHR-0009 | c. 49 (hipótesis) | Medida de Claudio en Roma | Hch 18:2; Suetonio Claudio 25.4 | HA | Suetonio no proporciona año; la fecha convencional no está expresada en la fuente |
| EXP-CHR-0010 | 49–52 aprox. | Macedonia y Corinto | Hch 16–18 | IP | Galión como anclaje |
| EXP-CHR-0011 | c. 51/52; inscripción probablemente en 52 | Procónsul Galión en Acaya | Hch 18:12; inscripción de Delfos | DE/AA | La inscripción confirma el cargo, no menciona a Pablo ni fecha la audiencia |
| EXP-CHR-0012 | 52–56 aprox. | Éfeso y misión regional | Hch 19; 1 Co 16:8 | IP | Duraciones no se suman automáticamente |
| EXP-CHR-0013 | 55–57 aprox. | Colecta y retorno a Jerusalén | Hch 20–21; Ro 15:25–28 | IP | Cronología relativa de cartas |
| EXP-CHR-0014 | Finales de los 50–60/61 (modelos) | Custodia en Cesarea | Hch 23–26 | IP/HA | Dos años narrados; fecha del relevo Félix/Festo debatida |
| EXP-CHR-0015 | 59–61 aprox. | Traslado marítimo y llegada a Roma | Hch 27–28 | IP | Alternativas según fecha de Festo |
| EXP-CHR-0016 | 61–63 aprox. | Dos años en Roma | Hch 28:30 | IP | No describe sentencia definitiva |
| EXP-CHR-0017 | Después del periodo narrado en Hechos; fecha no fijada | Muerte de Pablo según tradición posterior | 1 Clemente 5; Eusebio HE 2.25 | ATD/IP | 1 Clemente no fija año ni nombra Roma; Eusebio ofrece una localización posterior bajo Nerón |

La fecha de 49 d. C. para la medida de Claudio es una hipótesis convencional, no un dato de Suetonio. La datación de Festo varía en la bibliografía y no debe deducirse como año absoluto únicamente de Hch 24:27. Los escenarios de Gálatas 2 y los modelos norte/sur de Galacia se mantienen como alternativas, sin seleccionar uno como certeza.

### Escenarios para sincronización

| ID | Escenario | Gá 2:1–10 | Consecuencia | Límite |
| --- | --- | --- | --- | --- |
| EXP-ALT-0001 | A: visita de ayuda | Hch 11:27–30 | Permite situar encuentro privado antes de Hch 15; Gálatas temprana posible | Hechos no describe debate de Tito ni pacto de manos aquí |
| EXP-ALT-0002 | B: reunión de Jerusalén | Hch 15:1–29 | Relaciona debate sobre gentiles con encuentro descrito por Pablo | Pablo no menciona decreto, Hechos no menciona Tito; diferencias de audiencia |
| EXP-ALT-0003 | C: encuentro no narrado | No identificar con visita de Hechos | Mantiene independencia documental | No se puede precisar cronología absoluta |
| EXP-ALT-0004 | Cómputo de catorce años | Desde conversión o desde visita previa | Modifica ventana cronológica según cómputo inclusivo | No convertir la cifra relativa en fecha fija |
| EXP-ALT-0005 | Modelo de Galacia meridional | Comunidades del primer viaje | Puede asociar Gálatas a Antioquía de Pisidia, Iconio, Listra, Derbe | Destinatarios exactos discutidos |
| EXP-ALT-0006 | Modelo de Galacia septentrional | Región étnica más al norte | Desplaza marco de destinatarios y cronología | Hechos no enumera cada comunidad |

## 05. Geografía, transporte e itinerarios

El índice registra tramos en orden textual y distingue un lugar mencionado de una visita comprobada en el relato. La red romana de caminos y navegación cambia con el tiempo; ORBIS modela principalmente condiciones de alrededor del año 200 y no ofrece un GPS del siglo I. No se asignan distancias ni tiempos de viaje inventados. Las escalas se conservan por episodio, no como una única ruta continua. En la secuencia, `∥` separa destinos paralelos que el texto no presenta como etapas sucesivas de un mismo viaje; `>` indica sucesión narrativa. Un mismo número de orden en el índice representa destinos paralelos y no una cronología entre ellos. El destino de la misión de Felipe, el punto del bautismo y el lugar preciso del naufragio no se fijan sin evidencia. Véanse EXP-FUE-0006–0007.

### Itinerarios por episodio

| ID | Referencia | Tramo | Secuencia de lugares | Reserva | Unidad ACT inicial |
| --- | --- | --- | --- | --- | --- |
| EXP-RUT-0001 | 8:1–4 | Dispersión | Jerusalén>Judea y Samaria | No recorrido individual | ACT-LIT-0028 |
| EXP-RUT-0002 | 8:5–25 | Felipe/Pedro/Juan | Samaria>Jerusalén (Pedro y Juan) | Ciudad samaritana no identificada con certeza | ACT-LIT-0029 |
| EXP-RUT-0003 | 8:26–40 | Felipe | Camino Jerusalén–Gaza>Azoto>Cesarea | Lugar del bautismo indeterminado | ACT-LIT-0031 |
| EXP-RUT-0004 | 9:1–30 | Saulo | Jerusalén>Damasco>Jerusalén>Cesarea>Tarso | Arabia aparece solo en Gá 1:17 | ACT-LIT-0032 |
| EXP-RUT-0005 | 9:32–11:18 | Pedro | Lida>Jope>Cesarea>Jerusalén | No asignar origen exacto del primer tramo | ACT-LIT-0036 |
| EXP-RUT-0006 | 11:19–26 | Dispersos/Bernabé/Saulo | Fenicia ∥ Chipre ∥ Antioquía (dispersos)>Tarso (Bernabé busca a Saulo)>Antioquía (Bernabé regresa con Saulo) | Destinos iniciales paralelos; viaje posterior de Bernabé separado | ACT-LIT-0044 |
| EXP-RUT-0007 | 13:4–12 | Primer viaje, tramo marítimo | Antioquía de Siria>Seleucia>Salamina>Pafos | Chipre | ACT-LIT-0051 |
| EXP-RUT-0008 | 13:13–52 | Primer viaje | Pafos>Perge>Antioquía de Pisidia | Marcos retorna a Jerusalén desde Perge | ACT-LIT-0052 |
| EXP-RUT-0009 | 14:1–20 | Primer viaje | Antioquía de Pisidia>Iconio>Listra>Derbe | Ruta viaria exacta desconocida | ACT-LIT-0055 |
| EXP-RUT-0010 | 14:21–28 | Primer viaje, regreso | Derbe>Listra>Iconio>Antioquía de Pisidia>Perge>Atalia>Antioquía de Siria | Regreso y consolidación | ACT-LIT-0058 |
| EXP-RUT-0011 | 15:1–35 | Reunión | Antioquía de Siria>Jerusalén>Antioquía de Siria | Correspondencia con Gá 2 discutida | ACT-LIT-0059 |
| EXP-RUT-0012 | 15:36–41 | Equipo de Bernabé | Antioquía de Siria>Chipre | Con Marcos; no narración posterior completa | ACT-LIT-0063 |
| EXP-RUT-0013 | 15:40–16:10 | Equipo de Pablo | Siria y Cilicia>Derbe>Listra>región frigio-gálata>Misia>Troas | Timoteo incorporado; región disputada | ACT-LIT-0063 |
| EXP-RUT-0014 | 16:11–40 | Segundo viaje | Troas>Samotracia>Neápolis>Filipos | Paso a Macedonia | ACT-LIT-0066 |
| EXP-RUT-0015 | 17:1–15 | Segundo viaje | Filipos>Anfípolis>Apolonia>Tesalónica>Berea>Atenas (Pablo) | Silas y Timoteo quedan temporalmente atrás | ACT-LIT-0070 |
| EXP-RUT-0016 | 18:1–17 | Segundo viaje | Atenas>Corinto | Dieciocho meses narrados | ACT-LIT-0075 |
| EXP-RUT-0017 | 18:18–22 | Segundo viaje, retorno | Corinto>Cencrea>Éfeso>Cesarea>Antioquía de Siria | Subida a Jerusalén inferida, no explícita | ACT-LIT-0077 |
| EXP-RUT-0018 | 18:23–19:10 | Tercer viaje | Antioquía de Siria>Galacia y Frigia>Éfeso | No lista completa de comunidades intermedias | ACT-LIT-0077 |
| EXP-RUT-0019 | 20:1–6 | Tercer viaje | Éfeso>Macedonia>Grecia>Macedonia>Filipos>Troas | Corinto probable, Grecia expresa | ACT-LIT-0084 |
| EXP-RUT-0020 | 20:7–38 | Tercer viaje | Troas>Asón>Mitilene>Quío (frente a)>Samos>Mileto | Ancianos de Éfeso convocados a Mileto | ACT-LIT-0085 |
| EXP-RUT-0021 | 21:1–17 | Tercer viaje | Mileto>Cos>Rodas>Pátara>Tiro>Tolemaida>Cesarea>Jerusalén | No confundir costa con desembarco en cada isla | ACT-LIT-0088 |
| EXP-RUT-0022 | 23:23–35 | Traslado judicial | Jerusalén>Antípatris>Cesarea | Custodia provincial | ACT-LIT-0101 |
| EXP-RUT-0023 | 27:1–12 | Traslado a Roma | Cesarea (inferido)>Sidón>Chipre (abrigo)>Mira>Cnido (frente a)>Salmone>Buenos Puertos | Trayecto marítimo; no desembarco en todos | ACT-LIT-0113 |
| EXP-RUT-0024 | 27:13–44 | Traslado a Roma | Buenos Puertos>Cauda (abrigo)>Adria>isla | No reconstrucción exacta de deriva | ACT-LIT-0115 |
| EXP-RUT-0025 | 28:1–16 | Traslado a Roma | Malta>Siracusa>Regio>Puteoli>Foro de Apio>Tres Tabernas>Roma | Identificar escalas y encuentros | ACT-LIT-0119 |

### Índice de menciones y escalas ordenadas

| ID | Itinerario | Orden | Lugar o región | Referencia de episodio | Alcance |
| --- | --- | --- | --- | --- | --- |
| EXP-STP-0001 | EXP-RUT-0001 | 1 | Jerusalén | 8:1–4 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0002 | EXP-RUT-0001 | 2 | Judea y Samaria | 8:1–4 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0003 | EXP-RUT-0002 | 1 | Samaria | 8:5–25 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0004 | EXP-RUT-0002 | 2 | Jerusalén (Pedro y Juan) | 8:5–25 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0005 | EXP-RUT-0003 | 1 | Camino Jerusalén–Gaza | 8:26–40 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0006 | EXP-RUT-0003 | 2 | Azoto | 8:26–40 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0007 | EXP-RUT-0003 | 3 | Cesarea | 8:26–40 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0008 | EXP-RUT-0004 | 1 | Jerusalén | 9:1–30 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0009 | EXP-RUT-0004 | 2 | Damasco | 9:1–30 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0010 | EXP-RUT-0004 | 3 | Jerusalén | 9:1–30 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0011 | EXP-RUT-0004 | 4 | Cesarea | 9:1–30 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0012 | EXP-RUT-0004 | 5 | Tarso | 9:1–30 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0013 | EXP-RUT-0005 | 1 | Lida | 9:32–11:18 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0014 | EXP-RUT-0005 | 2 | Jope | 9:32–11:18 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0015 | EXP-RUT-0005 | 3 | Cesarea | 9:32–11:18 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0016 | EXP-RUT-0005 | 4 | Jerusalén | 9:32–11:18 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0017 | EXP-RUT-0006 | 1 | Fenicia | 11:19 | Destino paralelo mencionado; no coordenada ni prueba de desembarco |
| EXP-STP-0110 | EXP-RUT-0006 | 1 | Chipre | 11:19 | Destino paralelo mencionado; no coordenada ni prueba de desembarco |
| EXP-STP-0111 | EXP-RUT-0006 | 1 | Antioquía (destino de los dispersos) | 11:19–20 | Destino paralelo mencionado; no coordenada ni prueba de desembarco |
| EXP-STP-0018 | EXP-RUT-0006 | 2 | Tarso (Bernabé busca a Saulo) | 11:25 | Viaje de Bernabé; no coordenada ni prueba de desembarco |
| EXP-STP-0019 | EXP-RUT-0006 | 3 | Antioquía (regreso de Bernabé con Saulo) | 11:26 | Regreso narrado; no coordenada ni prueba de desembarco |
| EXP-STP-0020 | EXP-RUT-0007 | 1 | Antioquía de Siria | 13:4–12 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0021 | EXP-RUT-0007 | 2 | Seleucia | 13:4–12 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0022 | EXP-RUT-0007 | 3 | Salamina | 13:4–12 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0023 | EXP-RUT-0007 | 4 | Pafos | 13:4–12 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0024 | EXP-RUT-0008 | 1 | Pafos | 13:13–52 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0025 | EXP-RUT-0008 | 2 | Perge | 13:13–52 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0026 | EXP-RUT-0008 | 3 | Antioquía de Pisidia | 13:13–52 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0027 | EXP-RUT-0009 | 1 | Antioquía de Pisidia | 14:1–20 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0028 | EXP-RUT-0009 | 2 | Iconio | 14:1–20 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0029 | EXP-RUT-0009 | 3 | Listra | 14:1–20 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0030 | EXP-RUT-0009 | 4 | Derbe | 14:1–20 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0031 | EXP-RUT-0010 | 1 | Derbe | 14:21–28 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0032 | EXP-RUT-0010 | 2 | Listra | 14:21–28 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0033 | EXP-RUT-0010 | 3 | Iconio | 14:21–28 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0034 | EXP-RUT-0010 | 4 | Antioquía de Pisidia | 14:21–28 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0035 | EXP-RUT-0010 | 5 | Perge | 14:21–28 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0036 | EXP-RUT-0010 | 6 | Atalia | 14:21–28 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0037 | EXP-RUT-0010 | 7 | Antioquía de Siria | 14:21–28 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0038 | EXP-RUT-0011 | 1 | Antioquía de Siria | 15:1–35 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0039 | EXP-RUT-0011 | 2 | Jerusalén | 15:1–35 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0040 | EXP-RUT-0011 | 3 | Antioquía de Siria | 15:1–35 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0041 | EXP-RUT-0012 | 1 | Antioquía de Siria | 15:36–41 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0042 | EXP-RUT-0012 | 2 | Chipre | 15:36–41 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0043 | EXP-RUT-0013 | 1 | Siria y Cilicia | 15:40–16:10 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0044 | EXP-RUT-0013 | 2 | Derbe | 15:40–16:10 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0045 | EXP-RUT-0013 | 3 | Listra | 15:40–16:10 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0046 | EXP-RUT-0013 | 4 | región frigio-gálata | 15:40–16:10 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0047 | EXP-RUT-0013 | 5 | Misia | 15:40–16:10 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0048 | EXP-RUT-0013 | 6 | Troas | 15:40–16:10 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0049 | EXP-RUT-0014 | 1 | Troas | 16:11–40 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0050 | EXP-RUT-0014 | 2 | Samotracia | 16:11–40 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0051 | EXP-RUT-0014 | 3 | Neápolis | 16:11–40 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0052 | EXP-RUT-0014 | 4 | Filipos | 16:11–40 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0053 | EXP-RUT-0015 | 1 | Filipos | 17:1–15 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0054 | EXP-RUT-0015 | 2 | Anfípolis | 17:1–15 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0055 | EXP-RUT-0015 | 3 | Apolonia | 17:1–15 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0056 | EXP-RUT-0015 | 4 | Tesalónica | 17:1–15 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0057 | EXP-RUT-0015 | 5 | Berea | 17:1–15 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0058 | EXP-RUT-0015 | 6 | Atenas (Pablo) | 17:1–15 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0059 | EXP-RUT-0016 | 1 | Atenas | 18:1–17 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0060 | EXP-RUT-0016 | 2 | Corinto | 18:1–17 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0061 | EXP-RUT-0017 | 1 | Corinto | 18:18–22 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0062 | EXP-RUT-0017 | 2 | Cencrea | 18:18–22 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0063 | EXP-RUT-0017 | 3 | Éfeso | 18:18–22 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0064 | EXP-RUT-0017 | 4 | Cesarea | 18:18–22 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0065 | EXP-RUT-0017 | 5 | Antioquía de Siria | 18:18–22 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0066 | EXP-RUT-0018 | 1 | Antioquía de Siria | 18:23–19:10 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0067 | EXP-RUT-0018 | 2 | Galacia y Frigia | 18:23–19:10 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0068 | EXP-RUT-0018 | 3 | Éfeso | 18:23–19:10 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0069 | EXP-RUT-0019 | 1 | Éfeso | 20:1–6 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0070 | EXP-RUT-0019 | 2 | Macedonia | 20:1–6 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0071 | EXP-RUT-0019 | 3 | Grecia | 20:1–6 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0072 | EXP-RUT-0019 | 4 | Macedonia | 20:1–6 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0073 | EXP-RUT-0019 | 5 | Filipos | 20:1–6 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0074 | EXP-RUT-0019 | 6 | Troas | 20:1–6 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0075 | EXP-RUT-0020 | 1 | Troas | 20:7–38 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0076 | EXP-RUT-0020 | 2 | Asón | 20:7–38 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0077 | EXP-RUT-0020 | 3 | Mitilene | 20:7–38 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0078 | EXP-RUT-0020 | 4 | Quío (frente a) | 20:7–38 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0079 | EXP-RUT-0020 | 5 | Samos | 20:7–38 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0080 | EXP-RUT-0020 | 6 | Mileto | 20:7–38 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0081 | EXP-RUT-0021 | 1 | Mileto | 21:1–17 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0082 | EXP-RUT-0021 | 2 | Cos | 21:1–17 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0083 | EXP-RUT-0021 | 3 | Rodas | 21:1–17 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0084 | EXP-RUT-0021 | 4 | Pátara | 21:1–17 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0085 | EXP-RUT-0021 | 5 | Tiro | 21:1–17 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0086 | EXP-RUT-0021 | 6 | Tolemaida | 21:1–17 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0087 | EXP-RUT-0021 | 7 | Cesarea | 21:1–17 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0088 | EXP-RUT-0021 | 8 | Jerusalén | 21:1–17 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0089 | EXP-RUT-0022 | 1 | Jerusalén | 23:23–35 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0090 | EXP-RUT-0022 | 2 | Antípatris | 23:23–35 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0091 | EXP-RUT-0022 | 3 | Cesarea | 23:23–35 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0092 | EXP-RUT-0023 | 1 | Cesarea (inferido) | 27:1–12 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0093 | EXP-RUT-0023 | 2 | Sidón | 27:1–12 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0094 | EXP-RUT-0023 | 3 | Chipre (abrigo) | 27:1–12 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0095 | EXP-RUT-0023 | 4 | Mira | 27:1–12 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0096 | EXP-RUT-0023 | 5 | Cnido (frente a) | 27:1–12 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0097 | EXP-RUT-0023 | 6 | Salmone | 27:1–12 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0098 | EXP-RUT-0023 | 7 | Buenos Puertos | 27:1–12 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0099 | EXP-RUT-0024 | 1 | Buenos Puertos | 27:13–44 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0100 | EXP-RUT-0024 | 2 | Cauda (abrigo) | 27:13–44 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0101 | EXP-RUT-0024 | 3 | Adria | 27:13–44 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0102 | EXP-RUT-0024 | 4 | isla | 27:13–44 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0103 | EXP-RUT-0025 | 1 | Malta | 28:1–16 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0104 | EXP-RUT-0025 | 2 | Siracusa | 28:1–16 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0105 | EXP-RUT-0025 | 3 | Regio | 28:1–16 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0106 | EXP-RUT-0025 | 4 | Puteoli | 28:1–16 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0107 | EXP-RUT-0025 | 5 | Foro de Apio | 28:1–16 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0108 | EXP-RUT-0025 | 6 | Tres Tabernas | 28:1–16 | Orden de lectura; no coordenada ni prueba de desembarco |
| EXP-STP-0109 | EXP-RUT-0025 | 7 | Roma | 28:1–16 | Orden de lectura; no coordenada ni prueba de desembarco |

## 06. Entidades, colaboradores y redes

Se usa una red dirigida de relaciones explícitas o comparaciones, no una genealogía de líderes. Se preservan los roles, periodos y evidencias de identidad. El Santiago ejecutado en Hch 12:2 y el dirigente de Hch 15:13 son figuras distintas. Los Silas/Silvano y Juan Marcos/Marcos requieren correlación de testimonios, no fusión automática de homónimos.

### Relaciones de cooperación, mediación y conflicto

| ID | Referencia | Origen | Destino | Tipo | Observación | Unidad ACT inicial |
| --- | --- | --- | --- | --- | --- | --- |
| EXP-NET-0001 | 1:13–14 | Apóstoles | María, mujeres y hermanos | Comunidad | Oración compartida | ACT-LIT-0003 |
| EXP-NET-0002 | 1:23–26 | Comunidad | Matías | Selección | Reemplazo de Judas, no sucesión universal | ACT-LIT-0004 |
| EXP-NET-0003 | 3:1–10 | Pedro | Juan | Colaboración | Acción y testimonio en templo | ACT-LIT-0009 |
| EXP-NET-0004 | 4:36–37 | Bernabé | Comunidad de Jerusalén | Apoyo | Entrega de recursos | ACT-LIT-0014 |
| EXP-NET-0005 | 6:1–6 | Los Doce | Los Siete | Distribución de tarea | El texto no llama diáconos a los siete | ACT-LIT-0019 |
| EXP-NET-0006 | 7:58 | Saulo | Esteban | Conflicto | Aprobación de muerte en 8:1 | ACT-LIT-0027 |
| EXP-NET-0007 | 8:14–17 | Pedro y Juan | Felipe y samaritanos | Visita | No confundir Felipe evangelista con apóstol sin cotejo | ACT-LIT-0030 |
| EXP-NET-0008 | 9:10–19 | Ananías de Damasco | Saulo | Acogida | No Ananías de Hch 5 ni sumo sacerdote | ACT-LIT-0033 |
| EXP-NET-0009 | 9:26–27 | Bernabé | Saulo | Mediación | Presentación a apóstoles | ACT-LIT-0035 |
| EXP-NET-0010 | 9:36–43 | Pedro | Tabita y comunidad de Jope | Cuidado | Tabita y Dorcas son nombres equivalentes según relato | ACT-LIT-0037 |
| EXP-NET-0011 | 10:1–48 | Pedro | Cornelio y su casa | Misión | Vínculo con gentiles | ACT-LIT-0038 |
| EXP-NET-0012 | 11:22–26 | Bernabé | Saulo | Colaboración | Enseñanza en Antioquía | ACT-LIT-0044 |
| EXP-NET-0013 | 11:27–30 | Agabo | Comunidad de Antioquía | Profecía | Ayuda a Judea | ACT-LIT-0045 |
| EXP-NET-0014 | 12:12 | María, madre de Juan Marcos | Comunidad | Hospitalidad | No María madre de Jesús | ACT-LIT-0047 |
| EXP-NET-0015 | 13:1–3 | Profetas y maestros | Bernabé y Saulo | Envío | Ayuno y oración | ACT-LIT-0050 |
| EXP-NET-0016 | 13:5 | Bernabé y Saulo | Juan | Asistencia | Retorno de Juan en 13:13 | ACT-LIT-0051 |
| EXP-NET-0017 | 13:7–12 | Sergio Paulo | Bernabé y Saulo | Interlocución | No evidencia independiente de conversión | ACT-LIT-0051 |
| EXP-NET-0018 | 14:23 | Pablo y Bernabé | Ancianos | Organización | Oración y ayuno | ACT-LIT-0058 |
| EXP-NET-0019 | 15:13–21 | Santiago | Asamblea | Discernimiento | No identificar con hijo de Zebedeo | ACT-LIT-0060 |
| EXP-NET-0020 | 15:22–32 | Judas Barsabás y Silas | Antioquía | Envío | Carta y exhortación | ACT-LIT-0061 |
| EXP-NET-0021 | 15:36–41 | Pablo | Bernabé | Separación | Motivo: Juan Marcos; sin atribuir reconciliación posterior | ACT-LIT-0063 |
| EXP-NET-0022 | 16:1–3 | Pablo | Timoteo | Colaboración | Circuncisión por situación local | ACT-LIT-0064 |
| EXP-NET-0023 | 16:14–15 | Lidia | Equipo misionero | Hospitalidad | Casa y bautismo | ACT-LIT-0066 |
| EXP-NET-0024 | 16:25–34 | Pablo y Silas | Carcelero | Testimonio | Casa y cuidado | ACT-LIT-0068 |
| EXP-NET-0025 | 17:5–9 | Jasón | Pablo y Silas | Hospitalidad y conflicto | Garantía ante autoridades | ACT-LIT-0070 |
| EXP-NET-0026 | 17:14–15 | Hermanos de Berea | Pablo, Silas y Timoteo | Protección y coordinación | Separación temporal | ACT-LIT-0071 |
| EXP-NET-0027 | 18:2–3 | Priscila y Aquila | Pablo | Trabajo y hospedaje | Correspondencias con cartas | ACT-LIT-0075 |
| EXP-NET-0028 | 18:8 | Crispo | Comunidad de Corinto | Adhesión | Comparar 1 Co 1:14 | ACT-LIT-0075 |
| EXP-NET-0029 | 18:24–28 | Priscila y Aquila | Apolos | Formación | No inferiorizar por origen | ACT-LIT-0078 |
| EXP-NET-0030 | 19:22 | Pablo | Timoteo y Erasto | Envío | Erasto de Ro 16:23 no identidad segura | ACT-LIT-0082 |
| EXP-NET-0031 | 20:4 | Pablo | Sópater, Aristarco, Segundo, Gayo, Timoteo, Tíquico y Trófimo | Viaje | No asignar función de colecta a todos como hecho expreso | ACT-LIT-0084 |
| EXP-NET-0032 | 20:17–35 | Pablo | Ancianos de Éfeso | Despedida | Responsabilidad comunitaria | ACT-LIT-0087 |
| EXP-NET-0033 | 21:8–9 | Felipe | Cuatro hijas profetisas | Familia y misión | Nombres no indicados | ACT-LIT-0089 |
| EXP-NET-0034 | 21:10–14 | Agabo | Pablo | Advertencia profética | Reacción y decisión de viaje | ACT-LIT-0089 |
| EXP-NET-0035 | 21:18 | Pablo | Santiago y ancianos | Reunión | Relato de misión y consejo | ACT-LIT-0090 |
| EXP-NET-0036 | 23:16–22 | Sobrino de Pablo | Pablo y tribuno | Mediación | Nombre no indicado | ACT-LIT-0100 |
| EXP-NET-0037 | 27:1–3 | Julio | Pablo | Custodia | Trato favorable en Sidón | ACT-LIT-0113 |
| EXP-NET-0038 | 28:7–10 | Publio | Pablo y viajeros | Hospitalidad | Padre enfermo, atención posterior | ACT-LIT-0119 |
| EXP-NET-0039 | 28:15 | Hermanos de Roma | Pablo | Acogida | Comunidad preexistente | ACT-LIT-0120 |

## 07. Comunidades y expansión regional

La primera mención de una comunidad no equivale a fecha exacta de fundación. La narración registra la presencia de creyentes anteriores al arribo de Pablo a Roma y de Ananías en Damasco. Distinguir sinagoga, asamblea doméstica, grupo de discípulos y comunidad urbana; no asignar templos cristianos del siglo I sin evidencia.

### Red de comunidades y testimonio epistolar

| ID | Referencia | Comunidad | Actor o episodio | Carta relacionada o reserva | Unidad ACT inicial |
| --- | --- | --- | --- | --- | --- |
| EXP-COM-0001 | 2:42–47 | Jerusalén | Apóstoles, vida comunitaria | Gá 1:18; 2:1–10; no reconstruir número real | ACT-LIT-0008 |
| EXP-COM-0002 | 8:5–25 | Samaria | Felipe, Pedro y Juan | Sin carta paulina específica | ACT-LIT-0029 |
| EXP-COM-0003 | 9:10–19 | Damasco | Ananías y discípulos | Gá 1:17; 2 Co 11:32–33 | ACT-LIT-0033 |
| EXP-COM-0004 | 9:31 | Judea, Galilea y Samaria | Resumen narrativo | Singular/plural de iglesia según lectura | ACT-LIT-0035 |
| EXP-COM-0005 | 9:32–43 | Lida y Jope | Pedro, Eneas y Tabita | Sin carta específica | ACT-LIT-0036 |
| EXP-COM-0006 | 10:1–48 | Cesarea | Cornelio y casa | Incorporación gentil, no fecha de fundación urbana | ACT-LIT-0038 |
| EXP-COM-0007 | 11:19–26 | Antioquía de Siria | Bernabé y Saulo | Gá 2:11–14 | ACT-LIT-0044 |
| EXP-COM-0008 | 13:5–12 | Chipre | Bernabé, Pablo y Juan | No carta local conservada | ACT-LIT-0051 |
| EXP-COM-0009 | 13:14–52 | Antioquía de Pisidia | Misión conjunta | Gá 1:2 si modelo meridional | ACT-LIT-0052 |
| EXP-COM-0010 | 14:1–23 | Iconio, Listra y Derbe | Misión y ancianos | Gá 1:2 si modelo meridional | ACT-LIT-0055 |
| EXP-COM-0011 | 16:11–40 | Filipos | Lidia, carcelero y hermanos | Flp 1:1; 4:15–16 | ACT-LIT-0066 |
| EXP-COM-0012 | 17:1–9 | Tesalónica | Jasón y hermanos | 1 Ts 1–3; 2 Ts autoría debatida | ACT-LIT-0070 |
| EXP-COM-0013 | 17:10–15 | Berea | Lectura de Escrituras | Sin carta específica | ACT-LIT-0071 |
| EXP-COM-0014 | 17:16–34 | Atenas | Dionisio, Dámaris y otros | 1 Ts 3:1–2 como vínculo de lugar | ACT-LIT-0072 |
| EXP-COM-0015 | 18:1–17 | Corinto | Aquila, Priscila, Crispo y otros | 1–2 Co; Ro 16:1 (Cencrea) | ACT-LIT-0075 |
| EXP-COM-0016 | 18:24–19:10 | Éfeso | Apolos, Pablo y discípulos | 1 Co 16:8,19; Ef destinatarios discutidos | ACT-LIT-0078 |
| EXP-COM-0017 | 20:7–12 | Troas | Reunión y Eutico | 2 Co 2:12–13; no necesariamente misma visita | ACT-LIT-0085 |
| EXP-COM-0018 | 20:17–38 | Éfeso / Mileto | Ancianos efesios | 1 Co 16:8; distinguir lugar de reunión | ACT-LIT-0087 |
| EXP-COM-0019 | 21:4–7 | Tiro y Tolemaida | Discípulos y hermanos | Sin carta específica | ACT-LIT-0088 |
| EXP-COM-0020 | 21:8–14 | Cesarea | Felipe y profetisas | No asumir origen de comunidad en este viaje | ACT-LIT-0089 |
| EXP-COM-0021 | 28:14–15 | Puteoli y Roma | Hermanos preexistentes | Ro 1:7–15; 16:3–16 | ACT-LIT-0120 |

## 08. Discursos, destinatarios y estrategias argumentativas

El discurso de Hechos 7 no es una cronología independiente de todo el AT. Pedro y Pablo presentan argumentos distintos según auditorio. Debe conservarse la diferencia entre narrador, protagonista, adversario y autoridad política. Los discursos judiciales no se utilizan como transcripción literal certificada.

### Comparación de discursos por función

| ID | Referencia | Orador y audiencia | Estrategia | Relación | Unidad ACT inicial |
| --- | --- | --- | --- | --- | --- |
| EXP-DIS-0001 | 2:14–36 | Pedro, multitud de Pentecostés | Joel, Salmos y resurrección | Joel 2:28–32; Sal 16; 110 | ACT-LIT-0006 |
| EXP-DIS-0002 | 3:12–26 | Pedro, asistentes al templo | Patriarcas, Moisés y profetas | Dt 18:15–19; Gn 22:18 | ACT-LIT-0010 |
| EXP-DIS-0003 | 4:8–12 | Pedro, dirigentes | Defensa y piedra rechazada | Sal 118:22 | ACT-LIT-0012 |
| EXP-DIS-0004 | 5:35–39 | Gamaliel, consejo | Prudencia mediante precedentes | Teudas/Judas, dificultad cronológica | ACT-LIT-0018 |
| EXP-DIS-0005 | 7:2–53 | Esteban, consejo | Relectura de historia de Israel | Génesis, Éxodo, Amós, Isaías | ACT-LIT-0021 |
| EXP-DIS-0006 | 10:34–43 | Pedro, casa de Cornelio | Imparcialidad y testimonio | Lc 24:46–48 como tema | ACT-LIT-0041 |
| EXP-DIS-0007 | 13:16–41 | Pablo, sinagoga de Antioquía | Historia de Israel y resurrección | Sal 2; 16; Is 55; Hab 1:5 | ACT-LIT-0053 |
| EXP-DIS-0008 | 14:15–17 | Pablo y Bernabé, Listra | Creador y beneficencia | Tradición creacional, no cita inequívoca de un pasaje | ACT-LIT-0056 |
| EXP-DIS-0009 | 15:7–11 | Pedro, reunión | Experiencia y gracia | Hch 10–11 | ACT-LIT-0060 |
| EXP-DIS-0010 | 15:13–21 | Santiago, reunión | Profetas y decisión práctica | Am 9:11–12, cotejo griego | ACT-LIT-0060 |
| EXP-DIS-0011 | 17:22–31 | Pablo, Areópago | Creador, crítica de imágenes, resurrección | Poesía griega en 17:28; no cita bíblica directa allí | ACT-LIT-0073 |
| EXP-DIS-0012 | 20:18–35 | Pablo, ancianos de Éfeso | Memoria de servicio y cuidado | Dicho de Jesús 20:35, sin paralelo literal canónico | ACT-LIT-0087 |
| EXP-DIS-0013 | 22:1–21 | Pablo, multitud | Biografía y comisión | Comparar Hch 9 y 26 | ACT-LIT-0093 |
| EXP-DIS-0014 | 24:10–21 | Pablo, Félix | Defensa de culto y resurrección | Cargos concretos, no sentencia | ACT-LIT-0103 |
| EXP-DIS-0015 | 26:2–23 | Pablo, Agripa II | Vocación y profetas | Comparar Hch 9 y 22 | ACT-LIT-0109 |
| EXP-DIS-0016 | 28:25–28 | Pablo, dirigentes judíos en Roma | Isaías y respuesta dividida | Is 6:9–10; Lc 8:10 | ACT-LIT-0122 |

## 09. Expansión, inclusión y prácticas comunitarias

Los relatos muestran situaciones diversas. No se deduce una única secuencia universal de arrepentimiento, bautismo y recepción del Espíritu. La deliberación de Hch 15 aborda la incorporación de gentiles y la exigencia de circuncisión; no debe confundirse con cada cuestión de observancia tratada en las cartas. Las categorías étnicas, culturales y religiosas se usan en su contexto antiguo y no justifican prejuicios actuales.

### Secuencias y decisiones comparadas

| ID | Referencia | Grupo | Secuencia o decisión narrada | Precaución | Unidad ACT inicial |
| --- | --- | --- | --- | --- | --- |
| EXP-INC-0001 | 2:1–13 | Discípulos en Pentecostés | Espíritu y lenguas comprensibles para oyentes | Distinguir idiomas reconocidos y otras manifestaciones | ACT-LIT-0005 |
| EXP-INC-0002 | 2:37–41 | Oyentes | Conversión, bautismo, promesa del Espíritu | Promesa en discurso, no cronología de cada individuo | ACT-LIT-0007 |
| EXP-INC-0003 | 6:1–7 | Helenistas y hebreos | Queja por distribución y designación de siete | No definir todas las funciones de diácono a partir de aquí | ACT-LIT-0019 |
| EXP-INC-0004 | 8:12–17 | Samaritanos | Fe, bautismo, oración e imposición de manos | No universalizar separación temporal | ACT-LIT-0029 |
| EXP-INC-0005 | 8:26–40 | Funcionario etíope | Escritura, anuncio, petición de bautismo | 8:37 de presencia variable | ACT-LIT-0031 |
| EXP-INC-0006 | 9:17–19 | Saulo | Imposición de manos, visión recuperada, bautismo | Orden de recepción del Espíritu no detallado en cada momento | ACT-LIT-0033 |
| EXP-INC-0007 | 10:44–48 | Casa de Cornelio | Espíritu antes del bautismo en agua | Contraste con Hch 8 | ACT-LIT-0042 |
| EXP-INC-0008 | 11:15–18 | Comunidad de Jerusalén | Reconocimiento del don a gentiles | Relato retrospectivo de Pedro | ACT-LIT-0043 |
| EXP-INC-0009 | 15:5–11 | Creyentes de origen gentil | Discusión de circuncisión y ley | La voz de algunos creyentes no representa a todos los fariseos | ACT-LIT-0059 |
| EXP-INC-0010 | 15:19–29 | Comunidades gentiles | Carta y cuatro abstenciones en texto habitual | Variantes y fundamento levítico discutidos | ACT-LIT-0060 |
| EXP-INC-0011 | 16:1–3 | Timoteo | Circuncisión por contexto local | Comparar caso de Tito en Gá 2:3–5 | ACT-LIT-0064 |
| EXP-INC-0012 | 16:14–15 | Lidia y casa | Escucha y bautismo | No inferir composición de la casa | ACT-LIT-0066 |
| EXP-INC-0013 | 16:30–34 | Carcelero y casa | Anuncio, cuidado y bautismo | No deducir edades ausentes | ACT-LIT-0068 |
| EXP-INC-0014 | 18:24–28 | Apolos | Enseñanza más precisa por Priscila y Aquila | No narración de nuevo bautismo de Apolos | ACT-LIT-0078 |
| EXP-INC-0015 | 19:1–7 | Discípulos de Éfeso | Bautismo, imposición de manos, lenguas y profecía | Grupo vinculado a bautismo de Juan | ACT-LIT-0079 |
| EXP-INC-0016 | 21:20–26 | Creyentes judíos de Jerusalén | Consejo sobre purificación | No equiparar con obligación de circuncidar gentiles | ACT-LIT-0090 |

### Deliberación de Jerusalén: secuencia

| ID | Referencia | Etapa | Resultado o cuestión | Unidad ACT inicial |
| --- | --- | --- | --- | --- |
| EXP-DEC-0001 | 15:1–5 | Controversia inicial | Exigencia de circuncisión; viaje de delegados | ACT-LIT-0059 |
| EXP-DEC-0002 | 15:6–11 | Intervención de Pedro | Don del Espíritu y gracia | ACT-LIT-0060 |
| EXP-DEC-0003 | 15:12 | Informe de Bernabé y Pablo | Signos entre gentiles | ACT-LIT-0060 |
| EXP-DEC-0004 | 15:13–18 | Intervención de Santiago | Lectura de Amós y restauración | ACT-LIT-0060 |
| EXP-DEC-0005 | 15:19–21 | Propuesta | No imponer dificultad adicional; abstenciones | ACT-LIT-0060 |
| EXP-DEC-0006 | 15:22–29 | Comunicación escrita | Envío a Antioquía, Siria y Cilicia | ACT-LIT-0061 |
| EXP-DEC-0007 | 15:30–35 | Recepción | Lectura, ánimo y enseñanza | ACT-LIT-0062 |
| EXP-DEC-0008 | 21:25 | Reiteración | Referencia posterior al acuerdo | ACT-LIT-0090 |

## 10. Redes domésticas, liderazgo y economía

Hechos presenta hospitalidad, trabajo, distribución y ayuda interregional. Las casas son espacios de reunión, no necesariamente iglesias construidas. La ayuda económica de Hch 11 no se identifica automáticamente con la colecta paulina de Romanos 15; distinguir proyectos, destinatarios y momentos. Los cargos antiguos no deben traducirse de forma automática a jerarquías institucionales contemporáneas.

### Prácticas y mecanismos comunitarios

| ID | Referencia | Práctica | Comparación o límite | Unidad ACT inicial |
| --- | --- | --- | --- | --- |
| EXP-SOC-0001 | 2:42–47 | Enseñanza, comunión, comida y oración | Modelo narrativo, no reglamento exhaustivo | ACT-LIT-0008 |
| EXP-SOC-0002 | 4:32–37 | Bienes y necesidad | No prueba abolición universal de propiedad privada | ACT-LIT-0014 |
| EXP-SOC-0003 | 5:1–11 | Ananías y Safira | Distinguir engaño y propiedad según 5:4 | ACT-LIT-0015 |
| EXP-SOC-0004 | 6:1–6 | Distribución diaria | Conflicto de atención a viudas; solución específica | ACT-LIT-0019 |
| EXP-SOC-0005 | 9:36–39 | Cuidado de viudas | Tabita y labores textiles | ACT-LIT-0037 |
| EXP-SOC-0006 | 11:27–30 | Ayuda por hambre | Delegación a ancianos; no confundir con colecta posterior | ACT-LIT-0045 |
| EXP-SOC-0007 | 12:12 | Casa de María | Reunión y oración | ACT-LIT-0047 |
| EXP-SOC-0008 | 13:1–3 | Envío por comunidad | Profetas, maestros, oración y ayuno | ACT-LIT-0050 |
| EXP-SOC-0009 | 14:23 | Designación de ancianos | No se detalla un procedimiento electoral universal | ACT-LIT-0058 |
| EXP-SOC-0010 | 16:14–15 | Hospitalidad de Lidia | Comercio de púrpura, no estimación de riqueza | ACT-LIT-0066 |
| EXP-SOC-0011 | 17:5–9 | Casa de Jasón | Garantía y conflicto cívico | ACT-LIT-0070 |
| EXP-SOC-0012 | 18:2–3 | Trabajo artesanal | Fabricación de tiendas o trabajo afín, traducción discutida | ACT-LIT-0075 |
| EXP-SOC-0013 | 18:7–8 | Casa de Ticio Justo | Red doméstica cercana a sinagoga | ACT-LIT-0075 |
| EXP-SOC-0014 | 19:9–10 | Escuela de Tirano | Espacio de enseñanza; horarios adicionales en ciertas lecturas | ACT-LIT-0080 |
| EXP-SOC-0015 | 20:17–35 | Ancianos y supervisores | Comparar presbyteroi y episkopoi en contexto | ACT-LIT-0087 |
| EXP-SOC-0016 | 20:33–35 | Trabajo y ayuda | Ética del liderazgo y cuidado de débiles | ACT-LIT-0087 |
| EXP-SOC-0017 | 21:8–9 | Casa de Felipe | Hospitalidad y profecía femenina | ACT-LIT-0089 |
| EXP-SOC-0018 | 24:17 | Limosnas y ofrendas | Comparar Ro 15:25–28; vínculo probable, no idéntica descripción | ACT-LIT-0103 |
| EXP-SOC-0019 | 28:30–31 | Alojamiento alquilado | Enseñanza bajo custodia; no identificar edificio | ACT-LIT-0123 |

## 11. Administración romana, jurisdicciones y evidencia externa

Las ciudades y autoridades tenían estatutos diferentes. Los títulos de los funcionarios ayudan a contextualizar escenas; la existencia de un cargo o monumento no demuestra por sí misma un proceso individual. La ciudadanía romana de Pablo es un dato narrado por Hechos, no confirmado por un registro personal conservado. Se reutilizan los localizadores documentales del recurso original, sin afirmar haber leído íntegramente Josefo, Suetonio o Tácito en esta ejecución.

### Autoridades y contexto institucional

| ID | Referencia | Autoridad o institución | Función narrativa | Límite | Unidad ACT inicial |
| --- | --- | --- | --- | --- | --- |
| EXP-JUR-0001 | 4:5–22 | Consejo de Jerusalén | Interrogatorio y prohibición | No igualar atribuciones en todos los periodos | ACT-LIT-0012 |
| EXP-JUR-0002 | 5:34–39 | Gamaliel | Consejo de prudencia | Cronología de Teudas discutida | ACT-LIT-0018 |
| EXP-JUR-0003 | 12:1–23 | Agripa I | Poder regio y muerte | Josefo ofrece relato diferente | ACT-LIT-0046 |
| EXP-JUR-0004 | 13:7–12 | Sergio Paulo, procónsul | Audiencia de misión | Identificaciones epigráficas discutidas | ACT-LIT-0051 |
| EXP-JUR-0005 | 16:19–40 | Magistrados de Filipos | Detención y ciudadanía | Colonia romana; relato no código jurídico | ACT-LIT-0067 |
| EXP-JUR-0006 | 17:5–9 | Politarcas de Tesalónica | Acusación y garantía | Título atestiguado epigráficamente | ACT-LIT-0070 |
| EXP-JUR-0007 | 17:19–34 | Areópago | Audiencia de Pablo | Lugar o institución según contexto; no sentencia explícita | ACT-LIT-0072 |
| EXP-JUR-0008 | 18:12–17 | Galión, procónsul | Rechaza disputa ante tribunal | Anclaje externo 51–52 | ACT-LIT-0076 |
| EXP-JUR-0009 | 19:23–41 | Escribano de Éfeso | Disuelve tumulto y remite a vías legales | Títulos no prueba del episodio | ACT-LIT-0083 |
| EXP-JUR-0010 | 21:31–40 | Tribuno romano | Intervención militar | Claudio Lisias nombrado después | ACT-LIT-0091 |
| EXP-JUR-0011 | 22:25–29 | Tribuno y centurión | Ciudadanía y azotes | No extrapolar a toda práctica romana | ACT-LIT-0096 |
| EXP-JUR-0012 | 23:23–35 | Félix | Custodia provincial | Dos años de detención después | ACT-LIT-0101 |
| EXP-JUR-0013 | 24:1–27 | Félix y Tértulo | Acusación y defensa | No sentencia de absolución | ACT-LIT-0102 |
| EXP-JUR-0014 | 25:1–12 | Festo | Apelación al César | No reconstruir trámites ausentes | ACT-LIT-0105 |
| EXP-JUR-0015 | 25:13–26:32 | Agripa II y Berenice | Audiencia y valoración de caso | Agripa no sustituye autoridad de Festo | ACT-LIT-0107 |
| EXP-JUR-0016 | 27:1–28:16 | Julio y custodia | Traslado marítimo | No viaje voluntario en su conjunto | ACT-LIT-0113 |
| EXP-JUR-0017 | 28:16–31 | Custodia romana | Proclamación y visitas | No narra desenlace del proceso | ACT-LIT-0120 |

### Índice documental reutilizable

| ID | Registro ACT | Documento | Localizador original | Estado |
| --- | --- | --- | --- | --- |
| EXP-ARC-0001 | ACT-ARC-0001 | Inscripción de Claudio en Delfos | SIG³ 801; cf. Hch 18:12 | Referencia heredada; cotejo primario pendiente |
| EXP-ARC-0002 | ACT-ARC-0002 | Josefo, Antigüedades judías | 19.343–350 | Referencia heredada; cotejo primario pendiente |
| EXP-ARC-0003 | ACT-ARC-0003 | Josefo, Antigüedades judías | 20.51–53,101 | Referencia heredada; cotejo primario pendiente |
| EXP-ARC-0004 | ACT-ARC-0004 | Suetonio, Claudio | 25.4 | Referencia heredada; cotejo primario pendiente |
| EXP-ARC-0005 | ACT-ARC-0005 | Josefo, Antigüedades judías | 18.1–10; 20.97–99 | Referencia heredada; cotejo primario pendiente |
| EXP-ARC-0006 | ACT-ARC-0006 | Josefo, Guerra judía | 2.261–263; Ant. 20.169–172 | Referencia heredada; cotejo primario pendiente |
| EXP-ARC-0007 | ACT-ARC-0007 | Josefo, Antigüedades judías | 20.137–147,182–188 | Referencia heredada; cotejo primario pendiente |
| EXP-ARC-0008 | ACT-ARC-0008 | Tácito, Anales | 15.44 | Referencia heredada; cotejo primario pendiente |
| EXP-ARC-0009 | ACT-ARC-0009 | Inscripciones de politarcas | Macedonia; ejemplo inscripción de Tesalónica, British Museum | Referencia heredada; cotejo primario pendiente |
| EXP-ARC-0010 | ACT-ARC-0010 | Inscripción de Erasto | Corinto, pavimento | Referencia heredada; cotejo primario pendiente. Hch 19:22 menciona a un Erasto; no se identifica automáticamente con el de Ro 16:23 ni con la inscripción. |
| EXP-ARC-0011 | ACT-ARC-0011 | Inscripciones de Sergio Paulo | Chipre y Asia Menor; adscripciones discutidas | Referencia heredada; cotejo primario pendiente |
| EXP-ARC-0012 | ACT-ARC-0012 | Teatro de Éfeso y restos del Artemision | Éfeso | Referencia heredada; cotejo primario pendiente |
| EXP-ARC-0013 | ACT-ARC-0013 | Restos de Cesarea Marítima | Cesarea | Referencia heredada; cotejo primario pendiente |
| EXP-ARC-0014 | ACT-ARC-0014 | Vía Apia | Italia | Referencia heredada; cotejo primario pendiente |
| EXP-ARC-0015 | ACT-ARC-0015 | Inscripciones de prohibición del recinto del templo | Jerusalén; avisos griegos | Referencia heredada; cotejo primario pendiente |

## 12. Relaciones entre Hechos y las cartas del Nuevo Testamento

Las trece cartas atribuidas a Pablo se organizan según la ruta canónica del proyecto, no por fecha. Las siete generalmente consideradas auténticas (Romanos, 1–2 Corintios, Gálatas, Filipenses, 1 Tesalonicenses y Filemón) tienen peso particular para reconstruir su actividad; las restantes presentan debates de autoría de diverso grado. Un escenario de composición no se convierte en dato porque coincida con un lugar de Hechos. En W3.3F.6.7 se conciliaron los localizadores de 39 registros PAU/CON: 56 grupos de referencias, 355 ocurrencias y 200 IDs versiculares RD distintos, sin localizadores faltantes en esos grupos. Esta resolución confirma la existencia de los registros y las coordenadas; la identidad de episodios y la fuerza de cada correspondencia siguen sujetas a evaluación contextual.

### Ventanas de composición y vínculos de trabajo

| ID | Carta | Fecha orientativa | Lugar propuesto | Ancla o marco | Estado |
| --- | --- | --- | --- | --- | --- |
| EXP-LET-0001 | Romanos | 56–58 | Corinto o alrededores | Hch 20:2–3; Ro 15:25–29; 16:1 | IP; Hechos no menciona redacción |
| EXP-LET-0002 | 1 Corintios | 53–55 aprox. | Éfeso | Hch 19; 1 Co 16:8 | IP; lugar indicado en carta |
| EXP-LET-0003 | 2 Corintios | 55–57 aprox. | Macedonia | Hch 20:1–2; 2 Co 2:13; 7:5 | IP; composición y unidad discutidas |
| EXP-LET-0004 | Gálatas | Finales de 40 o década de 50 | Antioquía, Éfeso u otro | Hch 11,13–15; Gá 1–2 | PD; destinatarios y visitas discutidos |
| EXP-LET-0005 | Efesios | 60–62 si paulina; más tardía según otros | Roma u otra ubicación | Ef 3:1; 4:1; 6:20; Hch 28 como posibilidad | PD; autoría y destinatarios discutidos |
| EXP-LET-0006 | Filipenses | Década de 50 o comienzos de 60 | Éfeso, Cesarea o Roma | Hch 16; Flp 1:7,12–14; 4:15–16 | PD; prisión no localizada de modo definitivo |
| EXP-LET-0007 | Colosenses | 60–62 si paulina; fecha posterior posible | Roma u otra prisión | Col 4:3,10; Hch 28 como posibilidad | PD; autoría discutida |
| EXP-LET-0008 | 1 Tesalonicenses | 49–52 aprox. | Corinto probable | Hch 17–18; 1 Ts 3:1–6 | IP |
| EXP-LET-0009 | 2 Tesalonicenses | 51–52 si paulina; fecha posterior posible | Corinto u otro | 2 Ts 1:1; Hch 18 | PD; autoría debatida |
| EXP-LET-0010 | 1 Timoteo | Década de 60 si paulina; posterior según otros | No fijado | 1 Ti 1:3; no encaje seguro en Hch 19–20 | PD |
| EXP-LET-0011 | 2 Timoteo | Década de 60 si paulina; posterior según otros | Roma en marco narrado | 2 Ti 1:16–17; 4:6–18 | PD; no equiparar con Hch 28 |
| EXP-LET-0012 | Tito | Década de 60 si paulina; posterior según otros | No fijado | Tit 1:5; 3:12; Hch 27 no prueba misión cretense | PD |
| EXP-LET-0013 | Filemón | Década de 50 o comienzos de 60 | Éfeso, Cesarea o Roma | Flm 1,9–10,22–24 | PD; prisión indeterminada |

### Índice de correspondencias epistolares de origen

| ID | Registro ACT | Pasaje de Hechos | Pasaje receptor | Tipo original | Unidad ACT inicial | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| EXP-PAU-0001 | ACT-PAU-0001 | 7:58–8:3 | Gá 1:13–14; Flp 3:6 | Memoria biográfica | ACT-LIT-0027 | IDs versiculares RD resueltos; relación contextual no equivale a identidad histórica |
| EXP-PAU-0002 | ACT-PAU-0002 | 9:1–19 | Gá 1:15–17; 1 Co 9:1; 15:8 | Comparación | ACT-LIT-0032 | IDs versiculares RD resueltos; relación contextual no equivale a identidad histórica |
| EXP-PAU-0003 | ACT-PAU-0003 | 9:23–25 | 2 Co 11:32–33 | Comparación fuerte | ACT-LIT-0034 | IDs versiculares RD resueltos; relación contextual no equivale a identidad histórica |
| EXP-PAU-0004 | ACT-PAU-0004 | 9:26–30 | Gá 1:18–24 | Comparación | ACT-LIT-0035 | IDs versiculares RD resueltos; relación contextual no equivale a identidad histórica |
| EXP-PAU-0005 | ACT-PAU-0005 | 11:27–30 | Gá 2:1–10 | Hipótesis de correspondencia | ACT-LIT-0045 | IDs versiculares RD resueltos; relación contextual no equivale a identidad histórica |
| EXP-PAU-0006 | ACT-PAU-0006 | 13–14 | Gá 1:2; 4:13–15 | Contexto posible | ACT-LIT-0050 | IDs versiculares RD resueltos; relación contextual no equivale a identidad histórica |
| EXP-PAU-0007 | ACT-PAU-0007 | 13:39 | Ro 3:21–28; Gá 2:16 | Afinidad | ACT-LIT-0053 | IDs versiculares RD resueltos; relación contextual no equivale a identidad histórica |
| EXP-PAU-0008 | ACT-PAU-0008 | 15:1–29 | Gá 2:1–10 | Comparación | ACT-LIT-0059 | IDs versiculares RD resueltos; relación contextual no equivale a identidad histórica |
| EXP-PAU-0009 | ACT-PAU-0009 | 15:36–41 | Col 4:10; 2 Ti 4:11 | Red de colaboración | ACT-LIT-0063 | IDs versiculares RD resueltos; relación contextual no equivale a identidad histórica |
| EXP-PAU-0010 | ACT-PAU-0010 | 16:1–3 | Gá 2:3–5 | Contraste | ACT-LIT-0064 | IDs versiculares RD resueltos; relación contextual no equivale a identidad histórica |
| EXP-PAU-0011 | ACT-PAU-0011 | 16:11–40 | Flp 1:1–5; 4:15–16 | Contexto | ACT-LIT-0066 | IDs versiculares RD resueltos; relación contextual no equivale a identidad histórica |
| EXP-PAU-0012 | ACT-PAU-0012 | 17:1–9 | 1 Ts 1–3 | Contexto | ACT-LIT-0070 | IDs versiculares RD resueltos; relación contextual no equivale a identidad histórica |
| EXP-PAU-0013 | ACT-PAU-0013 | 17:10–15 | 1 Ts 3:1–6 | Comparación | ACT-LIT-0071 | IDs versiculares RD resueltos; relación contextual no equivale a identidad histórica |
| EXP-PAU-0014 | ACT-PAU-0014 | 18:1–11 | 1 Co 1:10–17; 2:1–5 | Contexto | ACT-LIT-0075 | IDs versiculares RD resueltos; relación contextual no equivale a identidad histórica |
| EXP-PAU-0015 | ACT-PAU-0015 | 18:2–3 | Ro 16:3–5; 1 Co 16:19 | Red | ACT-LIT-0075 | IDs versiculares RD resueltos; relación contextual no equivale a identidad histórica |
| EXP-PAU-0016 | ACT-PAU-0016 | 18:17 | 1 Co 1:1 | Identificación posible | ACT-LIT-0076 | IDs versiculares RD resueltos; relación contextual no equivale a identidad histórica |
| EXP-PAU-0017 | ACT-PAU-0017 | 18:24–28 | 1 Co 3:4–9; 16:12 | Red | ACT-LIT-0078 | IDs versiculares RD resueltos; relación contextual no equivale a identidad histórica |
| EXP-PAU-0018 | ACT-PAU-0018 | 19:1–41 | 1 Co 16:8–9,19 | Contexto | ACT-LIT-0079 | IDs versiculares RD resueltos; relación contextual no equivale a identidad histórica |
| EXP-PAU-0019 | ACT-PAU-0019 | 19:21–22 | Ro 15:22–29 | Planes | ACT-LIT-0082 | IDs versiculares RD resueltos; relación contextual no equivale a identidad histórica |
| EXP-PAU-0020 | ACT-PAU-0020 | 20:1–6 | 2 Co 8–9; Ro 15:25–28 | Contexto posible | ACT-LIT-0084 | IDs versiculares RD resueltos; relación contextual no equivale a identidad histórica |
| EXP-PAU-0021 | ACT-PAU-0021 | 20:4 | Ro 16:21–23; Col 4:10 | Red | ACT-LIT-0084 | IDs versiculares RD resueltos; relación contextual no equivale a identidad histórica |
| EXP-PAU-0022 | ACT-PAU-0022 | 20:17–35 | 1 Ts 2:7–12; 1 Co 4:11–12 | Afinidad | ACT-LIT-0087 | IDs versiculares RD resueltos; relación contextual no equivale a identidad histórica |
| EXP-PAU-0023 | ACT-PAU-0023 | 21:17–26 | Ro 15:25–31 | Comparación | ACT-LIT-0090 | IDs versiculares RD resueltos; relación contextual no equivale a identidad histórica |
| EXP-PAU-0024 | ACT-PAU-0024 | 24:17 | Ro 15:26–28 | Comparación | ACT-LIT-0103 | IDs versiculares RD resueltos; relación contextual no equivale a identidad histórica |
| EXP-PAU-0025 | ACT-PAU-0025 | 27–28 | Flp 1:12–14; Flm 1,9 | Hipótesis contextual | ACT-LIT-0113 | IDs versiculares RD resueltos; relación contextual no equivale a identidad histórica |
| EXP-PAU-0026 | ACT-PAU-0026 | 28:16–31 | Ro 1:10–15; 15:22–29 | Contexto | ACT-LIT-0120 | IDs versiculares RD resueltos; relación contextual no equivale a identidad histórica |
| EXP-PAU-0027 | ACT-PAU-0027 | 28:30–31 | 2 Ti 4:6–18 | Comparación | ACT-LIT-0123 | IDs versiculares RD resueltos; relación contextual no equivale a identidad histórica |

La conciliación se limita a 39 registros PAU/CON. Se resolvieron 56 grupos de referencias en nueve maestros de cartas, con 355 ocurrencias y 200 IDs versiculares RD distintos. Los IDs exactos se conservan en el archivo de conciliación citado en la sección 02. No se extiende este resultado automáticamente a los 13 registros LET ni a otros catálogos, y no convierte afinidad temática, coincidencia de nombres o secuencia narrativa en identidad de acontecimientos.

### Contrastes que no deben armonizarse automáticamente

| ID | Hechos | Carta | Problema | Tratamiento |
| --- | --- | --- | --- | --- |
| EXP-CON-0001 | 9:1–30 | Gá 1:15–24 | Arabia y tres años no se expresan en Hechos | Conservar secuencias propias |
| EXP-CON-0002 | 9:23–25 | 2 Co 11:32–33 | Responsabilidad de la vigilancia y etnarca de Aretas | Relación fuerte sin unificar detalles |
| EXP-CON-0003 | 11:27–30; 15:1–29 | Gá 2:1–10 | Identidad de visita | Escenarios alternativos EXP-ALT |
| EXP-CON-0004 | 15:19–29 | Gá 2:11–14 | Comidas, convivencia y decreto | No deducir orden temporal inequívoco |
| EXP-CON-0005 | 16:1–3 | Gá 2:3–5 | Circuncisión de Timoteo y Tito | Contextos y argumentos diferentes |
| EXP-CON-0006 | 17:14–15; 18:5 | 1 Ts 3:1–6 | Movimientos de Timoteo | No inventar tramos ausentes |
| EXP-CON-0007 | 18:1–17 | 1 Co 1:14–17 | Bautismos y división del trabajo | Crispo como correspondencia; no reconstruir todos los bautismos |
| EXP-CON-0008 | 19:21–22; 20:1–6 | Ro 15:25–29; 2 Co 8–9 | Colecta y desplazamientos | Conservar objetivos de cartas y relato |
| EXP-CON-0009 | 20:4 | 2 Co 8:16–24 | Delegados | No identificar todos los nombres con delegados de colecta |
| EXP-CON-0010 | 21:17–26; 24:17 | Ro 15:30–31 | Recepción de servicio en Jerusalén | No afirmar entrega o aceptación no narrada |
| EXP-CON-0011 | 28:16–31 | Flp 1:12–14; Flm 1 | Prisión de cartas | No identificar prisión por similitud sola |
| EXP-CON-0012 | 28:30–31 | 2 Ti 4:6–18 | Final de actividad y muerte | Hechos no narra desenlace; autoría de carta debatida |

## 13. Continuidad literaria Lucas-Hechos y Escrituras

Se enlazan los 18 registros LKA del documento de Hechos a sus unidades de inicio reales en ambos libros. Los enlaces no sustituyen intervalos completos y no presuponen que una analogía sea una repetición del mismo hecho. Los antecedentes del AT se conservan como referencias del recurso principal; los identificadores de sus libros no se inventan cuando los archivos no están en sesión.

### Relaciones con anclas verificadas en ambos documentos

| ID | Registro ACT | Hechos | Unidad ACT inicial | Lucas | Unidad LUK inicial | Tipo | Observación |
| --- | --- | --- | --- | --- | --- | --- | --- |
| EXP-LKA-0001 | ACT-LKA-0001 | 1:1–2 | ACT-LIT-0001 | 1:1–4 | LUK-LIT-0001 | Prólogo | Teófilo y obra previa |
| EXP-LKA-0002 | ACT-LKA-0002 | 1:4–8 | ACT-LIT-0001 | 24:46–49 | LUK-LIT-0139 | Continuidad | Testimonio y promesa del Espíritu |
| EXP-LKA-0003 | ACT-LKA-0003 | 1:9–12 | ACT-LIT-0002 | 24:50–53 | LUK-LIT-0140 | Paralelo | Ascensión; diferencias de presentación temporal |
| EXP-LKA-0004 | ACT-LKA-0004 | 2:14–36 | ACT-LIT-0006 | 24:25–27,44–47 | LUK-LIT-0138 | Desarrollo | Escrituras, pasión y resurrección |
| EXP-LKA-0005 | ACT-LKA-0005 | 2:38 | ACT-LIT-0007 | 3:3; 24:47 | LUK-LIT-0015 | Tema | Conversión y perdón |
| EXP-LKA-0006 | ACT-LKA-0006 | 3:1–10 | ACT-LIT-0009 | 5:17–26 | LUK-LIT-0028 | Analogía | Sanación y autoridad; episodios distintos |
| EXP-LKA-0007 | ACT-LKA-0007 | 4:24–31 | ACT-LIT-0013 | 11:13; 18:1 | LUK-LIT-0065 | Tema | Oración y Espíritu |
| EXP-LKA-0008 | ACT-LKA-0008 | 7:59–60 | ACT-LIT-0027 | 23:34,46 | LUK-LIT-0134 | Eco narrativo | Oración de Esteban y Jesús; Lc 23:34 textual variable |
| EXP-LKA-0009 | ACT-LKA-0009 | 9:15 | ACT-LIT-0033 | 2:32 | LUK-LIT-0011 | Tema | Luz a gentiles y misión |
| EXP-LKA-0010 | ACT-LKA-0010 | 9:36–42 | ACT-LIT-0037 | 8:49–56 | LUK-LIT-0050 | Analogía | Restauración de vida; no identidad de relatos |
| EXP-LKA-0011 | ACT-LKA-0011 | 10:34–43 | ACT-LIT-0041 | 4:18–19; 7:22 | LUK-LIT-0022 | Desarrollo | Ministerio ungido y anuncio |
| EXP-LKA-0012 | ACT-LKA-0012 | 13:23 | ACT-LIT-0053 | 1:32–33,69 | LUK-LIT-0003 | Tema | Promesa davídica |
| EXP-LKA-0013 | ACT-LKA-0013 | 15:7–11 | ACT-LIT-0060 | 24:47 | LUK-LIT-0139 | Desarrollo | Anuncio a naciones |
| EXP-LKA-0014 | ACT-LKA-0014 | 19:6 | ACT-LIT-0079 | 3:16 | LUK-LIT-0017 | Tema | Bautismo y Espíritu |
| EXP-LKA-0015 | ACT-LKA-0015 | 20:17–35 | ACT-LIT-0087 | 22:24–27 | LUK-LIT-0122 | Tema | Liderazgo como servicio |
| EXP-LKA-0016 | ACT-LKA-0016 | 21:10–14 | ACT-LIT-0089 | 9:51; 18:31–34 | LUK-LIT-0059 | Analogía narrativa | Camino a Jerusalén y sufrimiento; no identificación cristológica de Pablo |
| EXP-LKA-0017 | ACT-LKA-0017 | 23–26 | ACT-LIT-0098 | 23:1–25 | LUK-LIT-0130 | Analogía judicial | Comparecencias; diferencias de cargos y desenlace |
| EXP-LKA-0018 | ACT-LKA-0018 | 28:28–31 | ACT-LIT-0122 | 2:30–32; 4:43 | LUK-LIT-0011 | Tema | Salvación a gentiles y reino |

### Índice de antecedentes bíblicos

| ID | Registro ACT | Pasaje de Hechos | Antecedente | Tipo original | Estado |
| --- | --- | --- | --- | --- | --- |
| EXP-AT-0001 | ACT-REL-0001 | 1:20 | Sal 69:25; 109:8 | Cita compuesta | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0002 | ACT-REL-0002 | 2:16–21 | Jl 2:28–32 | Cita | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0003 | ACT-REL-0003 | 2:25–28 | Sal 16:8–11 | Cita | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0004 | ACT-REL-0004 | 2:30 | Sal 132:11; 2 S 7:12–16 | Eco | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0005 | ACT-REL-0005 | 2:34–35 | Sal 110:1 | Cita | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0006 | ACT-REL-0006 | 3:13 | Ex 3:6,15 | Eco | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0007 | ACT-REL-0007 | 3:13,26 | Is 52:13; 53 | Alusión probable | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0008 | ACT-REL-0008 | 3:22–23 | Dt 18:15–19; Lv 23:29 | Cita adaptada | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0009 | ACT-REL-0009 | 3:25 | Gn 12:3; 22:18; 26:4 | Cita adaptada | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0010 | ACT-REL-0010 | 4:11 | Sal 118:22 | Cita | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0011 | ACT-REL-0011 | 4:24 | Ex 20:11; Sal 146:6 | Eco | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0012 | ACT-REL-0012 | 4:25–26 | Sal 2:1–2 | Cita | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0013 | ACT-REL-0013 | 5:30 | Dt 21:22–23 | Eco | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0014 | ACT-REL-0014 | 7:3 | Gn 12:1 | Cita | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0015 | ACT-REL-0015 | 7:5 | Gn 12:7; 13:15 | Eco | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0016 | ACT-REL-0016 | 7:6–7 | Gn 15:13–14; Ex 3:12 | Cita adaptada | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0017 | ACT-REL-0017 | 7:8 | Gn 17:9–14 | Referencia | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0018 | ACT-REL-0018 | 7:9–16 | Gn 37–50; Jos 24:32 | Recuento | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0019 | ACT-REL-0019 | 7:14 | Gn 46:27; Ex 1:5 | Tradición textual | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0020 | ACT-REL-0020 | 7:20–29 | Ex 2:1–22 | Recuento | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0021 | ACT-REL-0021 | 7:30–34 | Ex 3:1–10 | Recuento y cita | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0022 | ACT-REL-0022 | 7:35 | Ex 2:14 | Cita | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0023 | ACT-REL-0023 | 7:36 | Ex 7–14; Nm 14:33–34 | Recuento | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0024 | ACT-REL-0024 | 7:37 | Dt 18:15 | Cita | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0025 | ACT-REL-0025 | 7:38 | Ex 19–20 | Eco | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0026 | ACT-REL-0026 | 7:40 | Ex 32:1,23 | Cita | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0027 | ACT-REL-0027 | 7:42–43 | Am 5:25–27 | Cita adaptada | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0028 | ACT-REL-0028 | 7:44 | Ex 25:40 | Referencia | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0029 | ACT-REL-0029 | 7:45–47 | Jos 3–4; 2 S 7; 1 R 6–8 | Recuento | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0030 | ACT-REL-0030 | 7:49–50 | Is 66:1–2 | Cita | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0031 | ACT-REL-0031 | 7:51 | Ex 32:9; Jer 6:10 | Eco | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0032 | ACT-REL-0032 | 7:56 | Dn 7:13–14; Sal 110:1 | Alusión | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0033 | ACT-REL-0033 | 8:32–33 | Is 53:7–8 | Cita | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0034 | ACT-REL-0034 | 10:14–15 | Lv 11; Dt 14 | Contexto legal | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0035 | ACT-REL-0035 | 10:34 | Dt 10:17; 2 Cr 19:7 | Eco | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0036 | ACT-REL-0036 | 10:38 | Is 61:1 | Eco | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0037 | ACT-REL-0037 | 13:17–19 | Ex 1–14; Dt 7:1 | Recuento | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0038 | ACT-REL-0038 | 13:21 | 1 S 8–10 | Recuento | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0039 | ACT-REL-0039 | 13:22 | 1 S 13:14; Sal 89:20 | Cita compuesta probable | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0040 | ACT-REL-0040 | 13:23 | 2 S 7:12–16 | Eco | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0041 | ACT-REL-0041 | 13:33 | Sal 2:7 | Cita | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0042 | ACT-REL-0042 | 13:34 | Is 55:3 | Cita | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0043 | ACT-REL-0043 | 13:35 | Sal 16:10 | Cita | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0044 | ACT-REL-0044 | 13:41 | Hab 1:5 | Cita | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0045 | ACT-REL-0045 | 13:47 | Is 49:6 | Cita | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0046 | ACT-REL-0046 | 14:15 | Ex 20:11; Sal 146:6 | Eco | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0047 | ACT-REL-0047 | 14:17 | Sal 104:13–15; Jer 5:24 | Afinidad | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0048 | ACT-REL-0048 | 15:16–18 | Am 9:11–12 | Cita adaptada | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0049 | ACT-REL-0049 | 15:20,29 | Lv 17–18 | Posible marco legal | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0050 | ACT-REL-0050 | 17:24–25 | Is 42:5; 66:1; Sal 50:9–12 | Eco | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0051 | ACT-REL-0051 | 17:26 | Gn 1–2; Dt 32:8 | Eco | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0052 | ACT-REL-0052 | 17:29 | Is 40:18–20; 44:9–20 | Afinidad | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0053 | ACT-REL-0053 | 23:5 | Ex 22:28 | Cita | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0054 | ACT-REL-0054 | 24:14–15 | Dn 12:2 | Eco probable | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0055 | ACT-REL-0055 | 26:18 | Is 42:7; 49:6 | Alusión | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0056 | ACT-REL-0056 | 26:22–23 | Is 53; 49:6 | Afinidad | Resolver con recurso AT cuando se encuentre disponible |
| EXP-AT-0057 | ACT-REL-0057 | 28:26–27 | Is 6:9–10 | Cita | Resolver con recurso AT cuando se encuentre disponible |

## 14. Léxico compartido y categorías semánticas

Se computa la intersección de candidatos Strong G en filas léxicas de Hechos y Lucas. Es una intersección de registros seleccionados, no de ocurrencias exhaustivas del texto griego. W3.3F.6.7.1 contrastó los 47 pares con los datos morfológicos de MorphGNT/SBLGNT: los 47 códigos coinciden entre los maestros de origen, 45 pares comparten la cadena exacta de lema y 44 pares tienen todas las anclas revisadas con forma morfológica coincidente. Esto no sustituye la validación independiente de Strong ni el análisis semántico contextual. Preservar lema, forma, códigos y anclas; no deducir identidad semántica por coincidencia del número.

### Intersección de candidatos griegos

| ID | Strong candidato | Formas registradas | IDs ACT | IDs LUK | Estado |
| --- | --- | --- | --- | --- | --- |
| EXP-LEX-0001 | G32 | ἄγγελος | ACT-LEX-0071 | LUK-LEX-0013 | PV: cotejar forma y contexto |
| EXP-LEX-0002 | G40 | ἅγιος | ACT-LEX-0007 | LUK-LEX-0018 | PV: cotejar forma y contexto |
| EXP-LEX-0003 | G86 | ᾅδης; ἄδης | ACT-LEX-0039 | LUK-LEX-0138 | MorphGNT normaliza ambos lemas como ᾅδης; conservar variante gráfica consignada en LUK |
| EXP-LEX-0004 | G266 | ἁμαρτία | ACT-LEX-0043 | LUK-LEX-0089 | PV: cotejar forma y contexto |
| EXP-LEX-0005 | G386 | ἀνάστασις | ACT-LEX-0025 | LUK-LEX-0150 | PV: cotejar forma y contexto |
| EXP-LEX-0006 | G652 | ἀπόστολος | ACT-LEX-0005 | LUK-LEX-0092 | PV: cotejar forma y contexto |
| EXP-LEX-0007 | G859 | ἄφεσις | ACT-LEX-0042 | LUK-LEX-0060 | PV: cotejar forma y contexto |
| EXP-LEX-0008 | G907 | βαπτίζω | ACT-LEX-0011 | LUK-LEX-0066 | PV: cotejar forma y contexto |
| EXP-LEX-0009 | G932 | βασιλεία | ACT-LEX-0009 | LUK-LEX-0081 | PV: cotejar forma y contexto |
| EXP-LEX-0010 | G1242 | διαθήκη | ACT-LEX-0059 | LUK-LEX-0034 | PV: cotejar forma y contexto |
| EXP-LEX-0011 | G1247 | διακονέω | ACT-LEX-0075 | LUK-LEX-0103 | PV: cotejar forma y contexto |
| EXP-LEX-0012 | G1344 | δικαιόω | ACT-LEX-0104 | LUK-LEX-0144 | PV: cotejar forma y contexto |
| EXP-LEX-0013 | G1391 | δόξα | ACT-LEX-0081 | LUK-LEX-0044 | PV: cotejar forma y contexto |
| EXP-LEX-0014 | G1411 | δύναμις | ACT-LEX-0015 | LUK-LEX-0019 | PV: cotejar forma y contexto |
| EXP-LEX-0015 | G1515 | εἰρήνη | ACT-LEX-0095 | LUK-LEX-0038 | PV: cotejar forma y contexto |
| EXP-LEX-0016 | G1543 | ἑκατοντάρχης; ἑκατόνταρχος | ACT-LEX-0157 | LUK-LEX-0097 | MorphGNT normaliza Lc 7:2 como ἑκατοντάρχης; conservar variante de lema |
| EXP-LEX-0017 | G1654 | ἐλεημοσύνη | ACT-LEX-0052 | LUK-LEX-0124 | PV: cotejar forma y contexto |
| EXP-LEX-0018 | G1849 | ἐξουσία | ACT-LEX-0014 | LUK-LEX-0079 | PV: cotejar forma y contexto |
| EXP-LEX-0019 | G1860 | ἐπαγγελία | ACT-LEX-0010 | LUK-LEX-0162 | PV: cotejar forma y contexto |
| EXP-LEX-0020 | G2097 | εὐαγγελίζω | ACT-LEX-0085 | LUK-LEX-0073 | PV: cotejar forma y contexto |
| EXP-LEX-0021 | G2411 | ἱερόν | ACT-LEX-0050 | LUK-LEX-0055 | MorphGNT lematiza ἱερόν bajo ἱερός; convención morfológica, no diferencia de referente |
| EXP-LEX-0022 | G2511 | καθαρίζω | ACT-LEX-0093 | LUK-LEX-0084;LUK-LEX-0048 | LUK v1.2.1 registra καθαρίζω en 5:12–13 y καθαρισμός en 5:14 (LUK-LEX-0048); cotejo de localizadores realizado, análisis léxico contextual pendiente |
| EXP-LEX-0023 | G2541 | Καῖσαρ | ACT-LEX-0153 | LUK-LEX-0149 | PV: cotejar forma y contexto |
| EXP-LEX-0024 | G2727 | κατηχέω | ACT-LEX-0128 | LUK-LEX-0008 | PV: cotejar forma y contexto |
| EXP-LEX-0025 | G2784 | κηρύσσω | ACT-LEX-0086 | LUK-LEX-0075 | PV: cotejar forma y contexto |
| EXP-LEX-0026 | G2962 | κύριος | ACT-LEX-0038 | LUK-LEX-0046 | Lc 10:40 conserva la forma vocativa Κύριε. En 10:39, κύριος corresponde a la lectura κυρίου de NA27 y Westcott–Hort 1881; SBLGNT 2010, Stephanus TR 1550 y RP 2005 leen Ἰησοῦ. Localizador dependiente de edición; análisis léxico contextual pendiente |
| EXP-LEX-0027 | G3101 | μαθητής | ACT-LEX-0076 | LUK-LEX-0090 | PV: cotejar forma y contexto |
| EXP-LEX-0028 | G3107 | μακάριος | ACT-LEX-0140 | LUK-LEX-0027 | PV: cotejar forma y contexto |
| EXP-LEX-0029 | G3144 | μάρτυς | ACT-LEX-0016 | LUK-LEX-0161 | PV: cotejar forma y contexto |
| EXP-LEX-0030 | G3340 | μετανοέω | ACT-LEX-0040 | LUK-LEX-0091 | PV: cotejar forma y contexto |
| EXP-LEX-0031 | G3341 | μετάνοια | ACT-LEX-0041 | LUK-LEX-0059 | PV: cotejar forma y contexto |
| EXP-LEX-0032 | G3485 | ναός | ACT-LEX-0133 | LUK-LEX-0056 | PV: cotejar forma y contexto |
| EXP-LEX-0033 | G4102 | πίστις | ACT-LEX-0056 | LUK-LEX-0088 | PV: cotejar forma y contexto |
| EXP-LEX-0034 | G4137 | πληρόω | ACT-LEX-0024 | LUK-LEX-0078 | PV: cotejar forma y contexto |
| EXP-LEX-0035 | G4151 | πνεῦμα | ACT-LEX-0006 | LUK-LEX-0017 | PV: cotejar forma y contexto |
| EXP-LEX-0036 | G4396 | προφήτης | ACT-LEX-0142 | LUK-LEX-0101 | PV: cotejar forma y contexto |
| EXP-LEX-0037 | G4442 | πῦρ | ACT-LEX-0029 | LUK-LEX-0067 | PV: cotejar forma y contexto |
| EXP-LEX-0038 | G4678 | σοφία | ACT-LEX-0078 | LUK-LEX-0054 | PV: cotejar forma y contexto |
| EXP-LEX-0039 | G4864 | συναγωγή | ACT-LEX-0080 | LUK-LEX-0071 | PV: cotejar forma y contexto |
| EXP-LEX-0040 | G4982 | σῴζω | ACT-LEX-0035 | LUK-LEX-0102 | PV: cotejar forma y contexto |
| EXP-LEX-0041 | G4991 | σωτηρία | ACT-LEX-0063 | LUK-LEX-0036 | PV: cotejar forma y contexto |
| EXP-LEX-0042 | G5457 | φῶς | ACT-LEX-0106 | LUK-LEX-0051 | PV: cotejar forma y contexto |
| EXP-LEX-0043 | G5485 | χάρις | ACT-LEX-0067 | LUK-LEX-0020 | PV: cotejar forma y contexto |
| EXP-LEX-0044 | G5503 | χήρα | ACT-LEX-0077 | LUK-LEX-0099 | PV: cotejar forma y contexto |
| EXP-LEX-0045 | G5547 | Χριστός | ACT-LEX-0037 | LUK-LEX-0045 | PV: cotejar forma y contexto |
| EXP-LEX-0046 | G5548 | χρίω | ACT-LEX-0066 | LUK-LEX-0072 | PV: cotejar forma y contexto |
| EXP-LEX-0047 | G5590 | ψυχή | ACT-LEX-0162 | LUK-LEX-0029 | PV: cotejar forma y contexto |

### Resultados del cotejo morfológico

- MorphGNT/SBLGNT normaliza ᾅδης en Lc 16:23, aunque el maestro LUK conserva ἄδης como lema; se mantiene la variante registrada y se documenta la normalización.
- Para G1543, MorphGNT usa ἑκατοντάρχης como lema de la forma de Lc 7:2; la diferencia ἑκατοντάρχης/ἑκατόνταρχος no demuestra dos sentidos distintos.
- Para G2411, MorphGNT usa ἱερός como lema de la forma ἱερόν; se trata de una convención de lematización.
- En Lc 5:12–13 aparecen formas verbales de καθαρίζω; en 5:14 aparece el sustantivo καθαρισμός. El rango del registro LUK-LEX-0084 debe separarse por categoría gramatical.
- LUK-LEX-0046 incluye Lc 10:39, pero la forma Κύριε que se pretende registrar aparece en 10:40. No se modifica el maestro LUK en esta etapa; queda como incidencia para su flujo de corrección autorizado.

Los 17 términos semánticos se contrastaron en sus anclas: 16 presentan la forma morfológica esperada. En EXP-SEM-0006, la forma final de ἐκκλησία que las ediciones tradicionales sitúan en Hch 19:41 aparece agrupada bajo 19:40 en MorphGNT y en la segmentación de TLA/DHH94I/DHHS94. No debe registrarse como ausencia léxica.

### Campos semánticos prioritarios

| ID | Término | Strong candidato | Referencias | Precaución |
| --- | --- | --- | --- | --- |
| EXP-SEM-0001 | μάρτυς (testigo) | G3144 | Hch 1:8; Lc 24:48 | Distinguir testigo de mártir en recepción posterior |
| EXP-SEM-0002 | πνεῦμα (espíritu) | G4151 | Hch 2:4; Lc 4:18 | No todas las ocurrencias tienen referente idéntico |
| EXP-SEM-0003 | δύναμις (poder) | G1411 | Hch 1:8; Lc 24:49 | Capacidad, manifestación y autoridad según contexto |
| EXP-SEM-0004 | γλῶσσα (lengua) | G1100 | Hch 2:4; 10:46; 19:6 | Distinguir lo expresado en cada relato |
| EXP-SEM-0005 | διάλεκτος (idioma) | G1258 | Hch 2:6,8 | No inferir que todas las manifestaciones sean idénticas |
| EXP-SEM-0006 | ἐκκλησία (asamblea) | G1577 | Hch 5:11; 19:32,39,41 (cierre integrado en 19:40 en MorphGNT y algunas ediciones) | También asamblea cívica; no aparece en Lucas; respetar segmentación por edición |
| EXP-SEM-0007 | κοινωνία (comunión) | G2842 | Hch 2:42 | No identificar toda comida con misma práctica litúrgica |
| EXP-SEM-0008 | διακονία (servicio) | G1248 | Hch 6:1,4; Lc 10:40 | Servicio material y palabra; no cargo único |
| EXP-SEM-0009 | ἀπόστολος (enviado) | G652 | Hch 14:14; Lc 6:13 | Uso para Pablo y Bernabé en Hch 14 |
| EXP-SEM-0010 | πρεσβύτερος (anciano) | G4245 | Hch 14:23; Lc 7:3 | Distinguir ancianos de diferentes instituciones |
| EXP-SEM-0011 | ἐπίσκοπος (supervisor) | G1985 | Hch 20:28 | Comparar ancianos en 20:17 sin imponer modelo posterior |
| EXP-SEM-0012 | παρρησία (franqueza) | G3954 | Hch 4:29; 28:31 | Libertad de palabra en marco narrativo |
| EXP-SEM-0013 | χάρις (gracia) | G5485 | Hch 15:11; Lc 2:40 | Sentidos relacionales y teológicos |
| EXP-SEM-0014 | μετάνοια (conversión) | G3341 | Hch 5:31; Lc 24:47 | Distinguir proceso, respuesta y proclamación |
| EXP-SEM-0015 | σωτηρία (salvación) | G4991 | Hch 4:12; Lc 1:77 | Alcance narrativo y teológico |
| EXP-SEM-0016 | ἀνάστασις (resurrección) | G386 | Hch 4:2; Lc 20:35 | Resurrección de Jesús y esperanza general |
| EXP-SEM-0017 | ἀκωλύτως (sin impedimento) | G209 | Hch 28:31 | Adverbio final, no ausencia de custodia |

## 15. Manuscritos, variantes y compatibilidad de edición

La versificación tradicional de los 1007 localizadores no garantiza presencia de cada versículo como unidad separada en todas las ediciones. En W3.3F.6.7.1 se mapearon 31 loci en diez ediciones; se realizó revisión crítica prioritaria de Hch 8:37; 15:20,29; 15:34; 20:28; 24:6b–8a; 27:37 y 28:29. Este trabajo no equivale a cotejar íntegramente el aparato de ECM para los 31 loci ni a inspeccionar imágenes de todos los manuscritos. La tradición del códice Bezae contiene diferencias importantes en Hechos; no reducirla a una serie de errores ni adoptar sus expansiones sin aparato crítico.

### Índice de variantes y dificultades del recurso original

| ID | Registro ACT | Localizador | Cuestión original | Estado del cotejo |
| --- | --- | --- | --- | --- |
| EXP-VAR-0001 | ACT-VAR-0001 | 1:2 | Sintaxis | Cuestión sintáctica/textual; aparato completo pendiente |
| EXP-VAR-0002 | ACT-VAR-0002 | 1:18 | Relato paralelo | Paralelo narrativo; no es variante manuscrita por sí mismo |
| EXP-VAR-0003 | ACT-VAR-0003 | 2:30 | Expansión | Expansión textual; aparato completo pendiente |
| EXP-VAR-0004 | ACT-VAR-0004 | 2:47 | Lectura | Variante de lectura; aparato pendiente |
| EXP-VAR-0005 | ACT-VAR-0005 | 4:25 | Sintaxis/lectura | Diferencia de formulación/cita; aparato pendiente |
| EXP-VAR-0006 | ACT-VAR-0006 | 5:36–37 | Cronología | Tensión histórica; no es variante textual por sí misma |
| EXP-VAR-0007 | ACT-VAR-0007 | 7:14 | Tradición de Escritura | Comparación con MT/LXX; tradición de la fuente citada |
| EXP-VAR-0008 | ACT-VAR-0008 | 7:16 | Historia narrativa | Dificultad histórico-narrativa; no es variante por sí misma |
| EXP-VAR-0009 | ACT-VAR-0009 | 8:37 | Versículo variable | Cotejo focalizado: lectura posterior; aparato completo pendiente |
| EXP-VAR-0010 | ACT-VAR-0010 | 9:5–6 | Expansión | Expansión textual; aparato pendiente |
| EXP-VAR-0011 | ACT-VAR-0011 | 9:7 / 22:9 | Comparación | Paralelo narrativo sobre audición/voz; no clasificar automáticamente como variante |
| EXP-VAR-0012 | ACT-VAR-0012 | 9:31 | Número | Singular/plural; aparato y traducciones pendientes |
| EXP-VAR-0013 | ACT-VAR-0013 | 10:6 | Expansión | Expansión textual; aparato pendiente |
| EXP-VAR-0014 | ACT-VAR-0014 | 11:20 | Lectura | Diferencia léxica Helenistas/griegos; aparato pendiente |
| EXP-VAR-0015 | ACT-VAR-0015 | 12:25 | Lectura | Diferencia de lectura/formulación; aparato pendiente |
| EXP-VAR-0016 | ACT-VAR-0016 | 13:33 | Interpretación | Cita e interpretación de Sal 2; no afirmar variante sin aparato |
| EXP-VAR-0017 | ACT-VAR-0017 | 15:20,29 | Lecturas del decreto | Formulación del decreto; cotejo parcial, aparato completo pendiente |
| EXP-VAR-0018 | ACT-VAR-0018 | 15:34 | Versículo variable | Cotejo focalizado: lectura posterior; aparato completo pendiente |
| EXP-VAR-0019 | ACT-VAR-0019 | 16:12 | Lectura y geografía | Cuestión geográfica/administrativa y de traducción; aparato pendiente |
| EXP-VAR-0020 | ACT-VAR-0020 | 18:21 | Expansión | Expansión textual; aparato pendiente |
| EXP-VAR-0021 | ACT-VAR-0021 | 19:9 | Expansión | Expansión textual; aparato pendiente |
| EXP-VAR-0022 | ACT-VAR-0022 | 19:20 | Lectura | Diferencia de lectura; aparato pendiente |
| EXP-VAR-0023 | ACT-VAR-0023 | 20:28 | Lectura y gramática | Cotejo focalizado: "Dios/Señor"; decisión textual debatida |
| EXP-VAR-0024 | ACT-VAR-0024 | 21:25 | Lectura | Formulación del decreto; comparar con 15:29 sin fusionar |
| EXP-VAR-0025 | ACT-VAR-0025 | 23:9 | Expansión | Expansión textual; aparato pendiente |
| EXP-VAR-0026 | ACT-VAR-0026 | 24:6b–8a | Expansión | Cotejo focalizado: expansión occidental; aparato completo pendiente |
| EXP-VAR-0027 | ACT-VAR-0027 | 26:28 | Traducción | Ambigüedad de traducción; no afirmar variante sin aparato |
| EXP-VAR-0028 | ACT-VAR-0028 | 27:37 | Cifra | Cotejo focalizado: 276 es la lectura preferida; alternativas en testigos |
| EXP-VAR-0029 | ACT-VAR-0029 | 28:16 | Expansión | Expansión textual; aparato pendiente |
| EXP-VAR-0030 | ACT-VAR-0030 | 28:29 | Versículo variable | Cotejo focalizado: expansión occidental; aparato completo pendiente |
| EXP-VAR-0031 | ACT-VAR-0031 | 28:31 | Cierre | Cierre literario; no inferir el desenlace judicial |

### Clasificación de las dificultades

El catálogo EXP-VAR conserva los 31 IDs originales, pero sus entradas no pertenecen todas a la crítica textual de manuscritos. Para evitar una clasificación incorrecta, se separan los tipos de problema:

- Variantes de transmisión o lectura que requieren aparato: Hch 1:2; 2:30,47; 4:25; 9:5–6,31; 10:6; 11:20; 12:25; 15:20,29,34; 18:21; 19:9,20; 20:28; 21:25; 23:9; 24:6b–8a; 27:37; 28:16,29.
- Diferencias de versificación y segmentación: Hch 19:41, cuyo cierre aparece integrado en 19:40 en MorphGNT y en TLA/DHH94I/DHHS94; Hch 28:29 tampoco aparece como unidad separada en cuatro de las ediciones revisadas.
- Paralelos narrativos: Hch 1:18 y 9:7/22:9. No deben llamarse variantes manuscritas sin evidencia del aparato.
- Dificultades históricas o cronológicas: Hch 5:36–37 y 7:16. La diferencia no se resuelve alterando el texto.
- Relación con la tradición de las Escrituras: Hch 7:14 y 13:33. Debe distinguirse el texto citado, su tradición de transmisión y la interpretación del autor.
- Cuestiones geográficas, administrativas o de traducción: Hch 16:12 y 26:28. La dificultad de traducción no demuestra por sí sola una variante griega.

La clasificación es provisional cuando el aparato no se ha revisado. Los loci no incluidos en la revisión prioritaria conservan pendiente la comprobación de testigos y ediciones críticas.

### Reglas de interoperabilidad

RD-49 v1.2.1 documentó que la etiqueta Hch 19:41 no figura separadamente en DHH94I, DHHS94 y TLA; para TLA registró el cierre integrado en 19:40. El cotejo de diez ediciones en W3.3F.6.7.1 confirma esa diferencia de segmentación: el cierre se integra en 19:40 en TLA y las dos DHH. Hch 28:29 tampoco aparece como unidad separada en NVI, NTV, DHH94I y DHHS94. No se infiere ausencia de contenido ni se aplica equivalencia automática. Se conserva el carácter discontinuo de P45 (fragmentos entre Hch 4:27 y 17:17) y las lagunas de P74, incluida la pérdida de 1:1 y daños marginales, según las precisiones RD-49. El mapeo de coordenadas no equivale a una nueva inspección de imágenes manuscritas.

| ID | Localizador | Tipo | Regla |
| --- | --- | --- | --- |
| EXP-EDT-0001 | 8:37 | Presencia variable | Mantener ID tradicional; marcar ausencia cuando corresponda |
| EXP-EDT-0002 | 15:34 | Presencia variable | No desplazar versículos siguientes |
| EXP-EDT-0003 | 24:6–8 | Material adicional, incluye localizador 24:7 | Vincular por segmento y edición |
| EXP-EDT-0004 | 28:29 | Presencia variable | No renumerar 28:30–31 |
| EXP-EDT-0005 | 15:20,29 | Formulación del decreto | No fusionar listas de testigos |
| EXP-EDT-0006 | 20:28 | Lectura de Dios/Señor y traducción | Separar variante y decisión sintáctica |
| EXP-EDT-0007 | Todos | Mapa ACT-MAP | Resolver por edition_id y referencia; no inferir presencia desde número |

## 16. Fuentes bibliográficas y documentales

Se registran recursos consultados mediante resultados web en esta sesión y obras recomendadas sin lectura integral. Los documentos maestros de Hechos y Lucas conservan sus bibliografías originales, cuya existencia en el archivo fue constatada; no equivale a comprobar cada fuente. Fecha de consulta original: 2 de diciembre de 2026. La revisión W3.3F.6.2.1 añade contrastes parciales consignados en RD_EXP_verification_and_changes_register.md; no convierte fuentes recomendadas en fuentes consultadas íntegramente.

### Fuentes de trabajo

| ID | Autor o institución | Localizador | Aporte | Estado |
| --- | --- | --- | --- | --- |
| EXP-FUE-0001 | USCCB, Introducción a Hechos | https://bible.usccb.org/bible/acts/0 | Estructura, expansión y continuidad con Lucas | Extracto consultado |
| EXP-FUE-0002 | USCCB, Hechos 18 | https://bible.usccb.org/bible/acts/18 | Nota sobre Galión y cronología | Extracto consultado |
| EXP-FUE-0003 | G. Ogg / cronología NT, referencia original ACT | ACT-FUE-0003 | Marco cronológico heredado | No reconsultado íntegramente |
| EXP-FUE-0004 | Introduction to the New Testament, chronology of Paul | https://www.uecf.net/books/introduction-to-the-new-testament/chapter126.html | Cronología relativa y alternativa de visitas | Extracto consultado |
| EXP-FUE-0005 | Oxford Bible Commentary, Acts | https://www.uecf.net/books/the-oxford-bible-commentary/chapter104.html | Comparación de modelos cronológicos | Extracto consultado |
| EXP-FUE-0006 | Stanford University, ORBIS | https://history.stanford.edu/publications/orbis-stanford-geospatial-network-model-roman-world | Modelo de transporte antiguo | Ficha consultada |
| EXP-FUE-0007 | NYU, Institute for the Study of the Ancient World, ORBIS | https://isaw.nyu.edu/exhibitions/space/orbis.html | Advertencia: red aproximada a 200 d. C. | Ficha consultada |
| EXP-FUE-0008 | USCCB, Hechos 1 | https://bible.usccb.org/bible/acts/1 | Programa narrativo y ascensión | Extracto consultado |
| EXP-FUE-0009 | Fitzmyer, Joseph A. (1998), The Acts of the Apostles | Anchor Bible 31 | Comentario y contexto | Recomendado |
| EXP-FUE-0010 | Barrett, C. K. (1994, 1998), A Critical and Exegetical Commentary on the Acts of the Apostles | ICC, 2 vols. | Exégesis y crítica textual | Recomendado |
| EXP-FUE-0011 | Keener, Craig S. (2012–2015), Acts: An Exegetical Commentary | Baker Academic, 4 vols. | Contexto histórico y social | Recomendado |
| EXP-FUE-0012 | Murphy-O'Connor, Jerome (1996), Paul: A Critical Life | Oxford University Press | Reconstrucción biográfica | Recomendado |
| EXP-FUE-0013 | Riesner, Rainer (1998), Paul's Early Period | Eerdmans | Cronología y misión | Recomendado |
| EXP-FUE-0014 | Jewett, Robert (1979), A Chronology of Paul's Life | Fortress Press | Cronología comparativa | Recomendado |
| EXP-FUE-0015 | Josefo, Antigüedades judías | 19.343–350; 20.2.5; 20.5.1–2 | Agripa I, hambre y Teudas | Consulta parcial; no cierra toda la cronología |
| EXP-FUE-0016 | Suetonio, Vida de Claudio | 25.4 | Expulsión asociada a Chrestus; la fuente no da año | Consulta del pasaje; fecha de 49 sigue como hipótesis |
| EXP-FUE-0017 | Tácito, Anales | 15.44 | Contexto neroniano posterior | Fuente primaria pendiente |
| EXP-FUE-0018 | Inscripción de Delfos | SIG³ 801; ACT-ARC-0001 | Galión como procónsul de Acaya; datación probable en 52 | Dossier epigráfico consultado; no menciona a Pablo ni fecha la audiencia |
| EXP-FUE-0019 | Editio Critica Maior, Acts (2017) | Deutsche Bibelgesellschaft | Marco de crítica textual especializado | Proyecto consultado; aparato de los 31 loci no revisado íntegramente |
| EXP-FUE-0020 | BDAG; Louw-Nida; MorphGNT | Léxicos y datos morfológicos | Validación de candidatos | MorphGNT consultado; cotejo independiente BDAG/Louw-Nida/Strong pendiente |

### Fuentes primarias y recursos consultados en W3.3F.6.7.1

- Josefo, *Antigüedades judías*, libro XIX: https://penelope.uchicago.edu/josephus/ant-19.html.
- Josefo, *Antigüedades judías*, libro XX: https://penelope.uchicago.edu/josephus/ant-20.html.
- Suetonio, *Claudio* 25.4: https://lexundria.com/suet_cl/25.4/r.
- Inscripción de Galión, dossier de evidencia: https://paulineletters.com/es/explore/evidence/gallio-inscription.
- 1 Clemente 5: https://www.newadvent.org/fathers/1010.htm.
- Eusebio, *Historia eclesiástica* II.25: https://www.newadvent.org/fathers/250102.htm.
- MorphGNT/SBLGNT, repositorio y datos morfológicos: https://github.com/morphgnt/sblgnt.
- Editio Critica Maior, proyecto de crítica textual del Nuevo Testamento: https://www.uni-muenster.de/INTF/en/forschung/ecm/index.html.

Estas consultas son parciales y focalizadas. La presencia de una fuente en esta lista no implica que se haya leído íntegramente la obra ni que todas las afirmaciones relacionadas estén corroboradas.

## 17. Diseño funcional y modelo de datos (propuesta histórica, no implementada)

El recurso funciona como grafo relacional y cronología con escenarios. Los filtros de fecha deben permitir intervalos, incertidumbre y alternativas excluyentes. Las rutas son secuencias de menciones, no indicaciones geográficas contemporáneas. Los IDs de los catálogos transversales enlazan los documentos fuente sin modificarlos.

### Componentes de consulta

| ID | Vista | Catálogos | Función |
| --- | --- | --- | --- |
| EXP-UI-0001 | Cronología apostólica | CHR, ALT | Mostrar modelos y anclajes independientes |
| EXP-UI-0002 | Itinerarios | RUT, STP | Ordenar etapas sin imponer distancias |
| EXP-UI-0003 | Red de personas | NET | Relaciones por episodio, papel y sentido |
| EXP-UI-0004 | Comunidades | COM, SOC | Consulta por localidad, rol y carta relacionada |
| EXP-UI-0005 | Discursos | DIS | Filtrar auditorio, voz y estrategia |
| EXP-UI-0006 | Inclusión y discernimiento | INC, DEC | Comparar secuencias y decisiones |
| EXP-UI-0007 | Administración y documentos | JUR, ARC | Separar cargo, testimonio y evidencia |
| EXP-UI-0008 | Cartas | LET, PAU, CON | Vincular localizadores y escenarios |
| EXP-UI-0009 | Lucas-Hechos | LKA | Navegación con anclas verificadas |
| EXP-UI-0010 | AT | AT | Resolver referencias externas al integrar biblioteca |
| EXP-UI-0011 | Léxico | LEX, SEM | Búsqueda compartida y estado de cotejo |
| EXP-UI-0012 | Crítica textual | VAR, EDT | Comparar presencia y lectura según edición |
| EXP-UI-0013 | Fuentes | FUE, INV | Procedencia, hashes y consulta |

### Propuesta de entidades

| ID | Entidad | Clave mínima | Campos o relaciones |
| --- | --- | --- | --- |
| EXP-DB-0001 | resource_manifest | resource_id, sha256 | Archivo, versión, estado y métricas |
| EXP-DB-0002 | source_record | resource_id, local_id | Tipo, fila, localizador, contenido original |
| EXP-DB-0003 | reference | book_id, edition_id, chapter, verse, segment | Presencia, numeración y orden |
| EXP-DB-0004 | chronology_event | event_id | start_year, end_year, certainty, evidence |
| EXP-DB-0005 | chronology_scenario | scenario_id | Hipótesis, condiciones, exclusiones |
| EXP-DB-0006 | scenario_event | scenario_id, event_id | Rango propio y argumento |
| EXP-DB-0007 | route | route_id | Tramo narrativo, actors, source_ref |
| EXP-DB-0008 | route_stop | route_id, sequence | Lugar, tipo de mención, estado de identificación |
| EXP-DB-0009 | entity | entity_id | Persona, grupo, cargo o lugar; alias y homonimia |
| EXP-DB-0010 | relationship | edge_id | Actor, destino, rol, referencia, certeza |
| EXP-DB-0011 | community | community_id | Lugar, primera mención, no fecha inventada |
| EXP-DB-0012 | speech | speech_id | Orador, audiencia, argumento, referencias |
| EXP-DB-0013 | ritual_sequence | event_id, sequence | Acción, agente, destinatario y certeza |
| EXP-DB-0014 | letter_link | edge_id | Ref ACT, ref carta, tipo, resolución de ID |
| EXP-DB-0015 | lexical_candidate | scheme, code, source_record_id | Lema, forma, estado |
| EXP-DB-0016 | witness_reading | witness_id, reference_id | Lectura, presencia, edición |
| EXP-DB-0017 | validation_run | run_id | Hash, errores, métricas, fecha |

## 18. Aspectos pendientes y grados de certeza

La auditoría formal no certifica historia ni exégesis. Los siguientes asuntos permanecen explícitamente abiertos; no se deben promover a datos definitivos por repetición en varios catálogos.

### Agenda de control

| ID | Objeto | Problema | Acción |
| --- | --- | --- | --- |
| EXP-PEN-0001 | Autoría | Nombre del narrador y secciones nosotros | Se confirmó que Lucas-Hechos comparte autor anónimo; la identificación con Lucas pertenece a la tradición, no a una firma explícita |
| EXP-PEN-0002 | Cronología | 30/33 y vocación | Conservar intervalos independientes |
| EXP-PEN-0003 | Gálatas 2 | Visitas de Jerusalén | Mantener escenarios A/B/C; Hechos y Gálatas no resuelven por sí solos la identidad de la visita |
| EXP-PEN-0004 | Galacia | Norte/sur | Mantener ambos modelos como hipótesis; no elegir uno como dato establecido |
| EXP-PEN-0005 | Galión | Fecha de inscripción | Inscripción confirma el proconsulado; datación probable en 52, periodo aproximado 51/52; no menciona a Pablo |
| EXP-PEN-0006 | Félix/Festo | Relevo cronológico | Fechas propuestas varían desde finales de los 50 hasta 60/61; mantener rango y fuentes en contraste |
| EXP-PEN-0007 | Claudio | Expulsión y Chrestus | Suetonio 25.4 no da año; 49 d. C. permanece como hipótesis, no dato de la fuente |
| EXP-PEN-0008 | Teudas | Orden en Hch 5 frente a Josefo | Josefo sitúa a un Teudas bajo Fado c. 46, después de Agripa; si es el mismo, la tensión cronológica permanece abierta |
| EXP-PEN-0009 | Aretas | Etnarca de Damasco | No fijar jurisdicción sin evidencia |
| EXP-PEN-0010 | Itinerarios | Tramos ambiguos y múltiples actores | Normalizar alias y lugares con certeza |
| EXP-PEN-0011 | Malta | Punto preciso de naufragio | No asignar coordenadas sin evidencia |
| EXP-PEN-0012 | Discursos | Literalidad | Separar discurso narrado de fuente histórica independiente |
| EXP-PEN-0013 | Hechos 15 | Decreto y Gá 2 | Comparar testigos y destinatarios |
| EXP-PEN-0014 | Colecta | Relación con Hch 24:17 | No fusionar con ayuda de Hch 11 |
| EXP-PEN-0015 | Prisiones | Cartas de prisión | Conservar alternativas |
| EXP-PEN-0016 | Identidades | Silas/Silvano, Erasto, Sóstenes | Desambiguar antes de fusionar |
| EXP-PEN-0017 | Strong | Lemas y formas | 47 pares contrastados con MorphGNT; falta validación independiente de Strong y de sentidos con léxicos especializados |
| EXP-PEN-0018 | Manuscritos | Lecturas y presencia | 31 loci mapeados por edición; revisión crítica prioritaria focalizada; aparato restante pendiente |
| EXP-PEN-0019 | Cartas | IDs pendientes | 39 registros PAU/CON conciliados con RD; otros catálogos y las 13 fichas LET siguen sujetos a revisión |
| EXP-PEN-0020 | Biblias JSON | Integridad y mapeo parcial verificados | Diez ediciones recuperadas; 581 coordenadas y 5 810 comprobaciones; falta cotejo semántico integral |
| EXP-PEN-0021 | SQLite/Codex | No ejecutados | Validar importación en entorno privado |

### Clasificación

| ID | Código | Definición |
| --- | --- | --- |
| EXP-CER-0001 | BE | Dato bíblico explícito |
| EXP-CER-0002 | DE | Dato documental establecido |
| EXP-CER-0003 | ATD | Atribución tradicional documentada |
| EXP-CER-0004 | AA | Ampliamente aceptado |
| EXP-CER-0005 | IP | Inferencia probable |
| EXP-CER-0006 | HA | Hipótesis académica |
| EXP-CER-0007 | PD | Propuesta discutida |
| EXP-CER-0008 | II | Inferencia interpretativa |
| EXP-CER-0009 | IN | Indeterminado |
| EXP-CER-0010 | PV | Pendiente de verificación |

## 19. Protocolo técnico, integración y validación (propuesta histórica)

Mantener este recurso como capa de integración. No sustituir las fichas originales. Los localizadores de cartas no son claves foráneas válidas hasta que se resuelvan contra un catálogo existente. Los recorridos deben preservar el orden y el carácter de mención, incluidos lugares de paso sin desembarco.

### Instrucciones técnicas para Codex

| ID | Instrucción | Estado |
| --- | --- | --- |
| EXP-REG-0001 | Verificar los SHA-256 de Hechos y Lucas antes de importar. | Pendiente de ejecución |
| EXP-REG-0002 | Leer encabezamiento YAML y versionar esquema. | Pendiente de ejecución |
| EXP-REG-0003 | Preservar UTF-8 y diacríticos griegos. | Pendiente de ejecución |
| EXP-REG-0004 | Parsear tablas sin alterar IDs de cuatro dígitos. | Pendiente de ejecución |
| EXP-REG-0005 | Distinguir filas de datos de menciones incidentales de IDs. | Pendiente de ejecución |
| EXP-REG-0006 | Validar cobertura de unidades contra referencias tradicionales. | Pendiente de ejecución |
| EXP-REG-0007 | Comprobar enlaces versículo-unidad en fuentes. | Pendiente de ejecución |
| EXP-REG-0008 | Mantener recursos originales como solo lectura. | Pendiente de ejecución |
| EXP-REG-0009 | Registrar los vínculos transversales como aristas, no duplicaciones de notas. | Pendiente de ejecución |
| EXP-REG-0010 | Resolver ACT y LUK por claves existentes. | Pendiente de ejecución |
| EXP-REG-0011 | Mantener destinos de cartas como localizadores pendientes de resolución. | Pendiente de ejecución |
| EXP-REG-0012 | Separar fecha del relato, redacción y testimonio externo. | Pendiente de ejecución |
| EXP-REG-0013 | Guardar fechas inciertas como intervalos. | Pendiente de ejecución |
| EXP-REG-0014 | Representar escenarios cronológicos excluyentes y condiciones. | Pendiente de ejecución |
| EXP-REG-0015 | Registrar orden de mención y tipo de escala en itinerarios. | Pendiente de ejecución |
| EXP-REG-0016 | Dejar nulas coordenadas o distancias sin evidencia. | Pendiente de ejecución |
| EXP-REG-0017 | Desambiguar personas y topónimos homónimos. | Pendiente de ejecución |
| EXP-REG-0018 | Conservar actor, audiencia y tipo de discurso. | Pendiente de ejecución |
| EXP-REG-0019 | Registrar orden de prácticas narradas sin universalizar secuencias. | Pendiente de ejecución |
| EXP-REG-0020 | Mantener códigos Strong como candidatos; MorphGNT corrobora formas seleccionadas, pero falta validación lexicográfica independiente. | Pendiente de ejecución |
| EXP-REG-0021 | Separar variantes manuscritas, diferencias de traducción, segmentación y problemas históricos/geográficos. | Pendiente de ejecución |
| EXP-REG-0022 | Resolver referencias mediante edition_id; nunca renumerar en automático. | Pendiente de ejecución |
| EXP-REG-0023 | Registrar fuente, nivel, alcance y límite de consulta para cada afirmación; una consulta parcial no equivale a corroboración integral. | Pendiente de ejecución |
| EXP-REG-0024 | Probar ingestión idempotente con transacciones y reporte de errores. | Pendiente de ejecución |
| EXP-REG-0025 | Respetar privacidad y licencias; no publicar ni modificar repositorios. | Pendiente de ejecución |

### Anexo A. Validación estructural y referencial

| Control | Resultado |
|---|---:|
| Archivos individuales auditados | 2 |
| Capítulos de Hechos | 28 |
| Localizadores de Hechos | 1007 |
| Unidades de Hechos | 123 |
| Registros de Hechos | 3073 |
| Capítulos de Lucas, recurso relacionado | 24 |
| Localizadores de Lucas | 1151 |
| Unidades de Lucas | 140 |
| Registros de Lucas | 3362 |
| Secciones transversales | 19 |
| Catálogos | 31 |
| Registros nuevos | 664 |
| Identificadores locales distintos comprobados | 346 |
| Códigos Strong compartidos candidatos | 47 |
| Pares léxicos contrastados con MorphGNT | 47 |
| Términos semánticos contrastados morfológicamente | 17 |
| Pares con cadena de lema exacta coincidente | 45 |
| Pares cuyas anclas revisadas coinciden en forma morfológica | 44 |
| Biblias JSON recuperadas e integridad SHA-256 verificada | 10 |
| Coordenadas bíblicas distintas cotejadas | 581 |
| Comprobaciones de coordenadas entre diez ediciones | 5810 |
| Registros PAU/CON conciliados con IDs RD | 39 |
| Grupos de referencias resueltos | 56 |
| Ocurrencias de coordenadas en PAU/CON | 355 |
| IDs versiculares RD distintos en PAU/CON | 200 |
| Loci EXP-VAR mapeados por edición | 31 |
| Loci con revisión crítica prioritaria focalizada | 7 |
| Duplicados de IDs nuevos | 0 |
| Vacíos y solapamientos en unidades de ACT y LUK | 0 |
| Errores de vinculación versículo-unidad en ACT y LUK | 0 |

Conteos efectivos por catálogo:

| Catálogo | Registros |
|---|---:|
| EXP-CAN | 5 |
| EXP-INV | 2 |
| EXP-FMT | 3 |
| EXP-EST | 11 |
| EXP-CHR | 17 |
| EXP-ALT | 6 |
| EXP-RUT | 25 |
| EXP-STP | 109 |
| EXP-NET | 39 |
| EXP-COM | 21 |
| EXP-DIS | 16 |
| EXP-INC | 16 |
| EXP-DEC | 8 |
| EXP-SOC | 19 |
| EXP-JUR | 17 |
| EXP-ARC | 15 |
| EXP-LET | 13 |
| EXP-PAU | 27 |
| EXP-CON | 12 |
| EXP-LKA | 18 |
| EXP-AT | 57 |
| EXP-LEX | 47 |
| EXP-SEM | 17 |
| EXP-VAR | 31 |
| EXP-EDT | 7 |
| EXP-FUE | 20 |
| EXP-UI | 13 |
| EXP-DB | 17 |
| EXP-PEN | 21 |
| EXP-CER | 10 |
| EXP-REG | 25 |

Los intervalos, títulos y anclas de ACT/LUK se verificaron sobre archivos físicos en las revisiones RD de origen. W3.3F.6.7.1 recuperó diez Biblias JSON y cotejó 581 coordenadas en diez ediciones; se trata de presencia y segmentación, no de validación semántica completa. Se contrastaron 47 pares léxicos y 17 términos con MorphGNT, sin completar una validación independiente de todos los códigos Strong. Se mapearon 31 loci EXP-VAR, con revisión crítica prioritaria de siete grupos; el aparato de los loci restantes y la inspección integral de testigos siguen pendientes. Las fuentes primarias se consultaron de forma selectiva, no íntegra.

### Anexo B. Continuidad del proyecto

Registro histórico de la elaboración v1.0, no estado actual de Scriptura Nexus. Paso 7 completado. Inventario acumulado de la ruta: 44/66 libros (66,67 %), 1046/1189 capítulos, 51/77 Markdown, 7/11 transversales. No se añaden capítulos ni libros por este recurso. El inventario acumulado no es una nueva auditoría de toda la biblioteca. No se ejecutaron Codex ni SQLite; no se modificaron archivos originales ni repositorios.

Siguiente recurso: `SN_ROMANOS_recurso_maestro_v1.md` (SN-CTX-ROM-001), paso 8.

### Anexo C. Trazabilidad de la revisión W3.3F.6.7.2

| Elemento | Ruta o resultado |
| --- | --- |
| Candidata anterior preservada | `consolidation_inputs/acts/EXP/review/SN_HECHOS_EXPANSION_CRISTIANA_recurso_maestro_v1_1_0.md` |
| Nueva candidata | `consolidation_inputs/acts/EXP/review/SN_HECHOS_EXPANSION_CRISTIANA_recurso_maestro_v1_2_0.md` |
| Informe de cotejo | `consolidation_inputs/acts/EXP/review/RD_EXP_W33F671_cotejo_biblico_historico_filologico.md` |
| Matriz alineada con v1.2.0 | `consolidation_inputs/acts/EXP/review/RD_EXP_claims_audit_v1_2_0.csv` |
| Manifiesto de W3.3F.6.7.1 | `consolidation_inputs/acts/EXP/review/RD_EXP_W33F671_manifest.json` |
| Conciliación PAU/CON | `docs/W3_3F_6_7_exp_conciliacion_paulina_parcial.json` |
| Pendientes vigentes | `consolidation_inputs/acts/EXP/review/RD_EXP_pending_verification.md` |

La nueva versión conserva los 664 IDs originales y los 31 catálogos. Se corrigieron los localizadores y estados de las entradas que cuentan con evidencia focalizada; las observaciones sin aparato completo siguen identificadas como pendientes. El original v1.0, la candidata v1.1.0 y los maestros fuente ACT/LUK no se modifican en esta etapa.

Dictamen: B provisional. No apto para procesamiento experimental, activación ni producción.

Fin de SN-CTX-EXP-001.
