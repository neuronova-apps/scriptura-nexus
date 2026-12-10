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
