# SN-OPT-BIB-06 — Cierre de lectura bíblica e insumo para Android

Fecha en Perú: 28 de diciembre de 2026. Revisión funcional web: 1df2cb05571c14cf5caebd3bd17a5103d808bc84. Alcance: SN-001 a SN-009. Dictamen web: conforme, con diferencias de numeración nativa documentadas y respaldo identificado. No se modificaron otras investigaciones, la biblioteca privada ni los binarios Android/Windows.

## Editorial y presentación

- SN-001: se añadió explicación contextual a las diez referencias adicionales (18 versículos, agrupados en nueve fichas); se conserva la distinción respecto de los 202 versículos formalmente examinados.
- SN-009: los 48 aportes se ampliaron para explicar su pertinencia y sus límites, sin alterar los textos, clasificaciones o conclusiones.
- SN-001 a SN-009: selector de edición con preferencia común durante la sesión, conservada entre páginas y capítulos. Se preserva la agrupación temática propia de cada investigación.
- Inventario: 2442 versículos analizados, 18 contextuales adicionales, 373 capítulos completos (11248 coordenadas por investigación) y 591 conexiones bíblicas.

## Auditoría real de cada edición instalada

Se ejecutó la auditoría local en la web publicada, mediante la sesión autorizada de la biblioteca del propietario. No se exportó ni publicó texto de ediciones privadas. Cada coordenada se verificó contra los rótulos nativos y la existencia de texto no vacío, incluyendo las uniones de numeración.

| Edición | Analizados con coordenada nativa / 2442 | Coordenadas de capítulos / 11248 | Capítulos legibles / 373 |
|---|---:|---:|---:|
| NBLA | 2442 | 11248 | 373 |
| LBLA | 2442 | 11248 | 373 |
| RVR1960 | 2442 | 11248 | 373 |
| RVC | 2442 | 11248 | 373 |
| RVA2015 | 2441 | 11245 | 373 |
| NVI | 2440 | 11235 | 373 |
| NTV | 2440 | 11235 | 373 |
| TLA | 2442 | 11246 | 373 |
| DHH94I | 2440 | 11233 | 373 |
| DHHS94 | 2440 | 11233 | 373 |
| Total 10 modernas | 24411 / 24420 | 112419 / 112480 | 3730 / 3730 |

RV1909: 2442/2442 y 11248/11248; 18/18 contextuales presentes en las once ediciones. En SN-006 las dos coordenadas afectadas son Marcos 7:16 y Hechos 15:34; se observaron nueve incidencias en las diez ediciones, no nueve versículos distintos. No se dedujo que deba añadirse una frase a la edición nativa. La cobertura nativa analizada es 99.9631%; las nueve incidencias tienen respaldo público literal por coordenada (100% de disponibilidad funcional con respaldo). Las 61 diferencias de capítulos disponen del mismo respaldo. Hechos 19:40–41 se conserva unido en RV1909; no se divide artificialmente.

El lector se ajustó para utilizar la edición seleccionada en el resto del pasaje y señalar únicamente las coordenadas auditadas sin rótulo nativo mediante la línea RV1909. Se verificaron en la interfaz web los nueve casos de SN-006 en RVA2015, NVI, NTV, DHH94I y DHHS94, más el capítulo completo de Marcos 7, Hechos 19 en TLA y el retorno a NBLA sin respaldo innecesario. Se verificó la persistencia NVI entre SN-006, SN-001 y SN-009. Las demás 61 incidencias de capítulo se cotejaron contra las filas de respaldo público; no se abrió manualmente cada combinación. No se afirma haber contrastado palabra por palabra las traducciones entre sí; la prueba lee su fuente instalada y verifica cobertura y numeración. 19/19 pruebas automatizadas aprobadas.

Resultados sin textos privados: [auditoria-biblica-resultado.json](auditoria-biblica-resultado.json). Inventario por coordenada: [auditoria-biblica-coordenadas.json](auditoria-biblica-coordenadas.json).

## Siguiente paso: sincronización Android (SNP-INV-SYNC)

Insumo fijado: [SN-OPT-BIB-06-android-manifest.json](SN-OPT-BIB-06-android-manifest.json), con 19 archivos identificados y huellas SHA-256. Es un manifiesto de transferencia, no un paquete importable ni un APK.

En el entorno local de SNP donde se generó el paquete activo SN-research:
1. Preservar la rama local, cambios de Codex/Antigravity y el último paquete funcional. Obtener la revisión web fijada sin cambiar la rama local ni sobreescribir cambios ajenos.
2. Ejecutar el generador existente de SN-research sobre esa revisión. Sustituir solo SN-001–009; conservar SN-010 y cualquier otra investigación del catálogo actual, todos sus apartados, fuentes, mapas, vínculos e índices. No introducir una segunda copia de la biblioteca, ni textos modernos privados en el paquete de investigaciones. No reutilizar el HTML web como si fuera un contrato nativo sin comprobar lo que consume el lector Android.
3. Usar el proveedor de Biblia local de Android para las diez versiones; preservar etiquetas nativas, el respaldo RV1909 del paquete y las reglas de identificación por coordenada; no abrir una web externa para leer los versículos sin conexión. Verificar el inventario y las nueve incidencias/61 diferencias antes de activar.
4. Con el APK vigente (el más reciente instalado, no una versión presumida), verificar 2442 coordenadas analizadas, 18 contextuales, 373 capítulos, 591 conexiones, integridad de todas las investigaciones restantes y persistencia de edición. Comprobar apertura de pasajes directos/indirectos/contextuales, mapas, capítulos, retorno y fluidez en modo sin conexión. Comparar huellas y datos personales antes/después. Si no funciona el lector existente, aplicar una modificación exclusivamente Android con pruebas; no generar APK nuevo por defecto ni tocar Windows.
5. Transferir y activar el paquete solo tras validar el candidato, verificar su SHA-256 y conservar la versión estable según NNA-POL-01. Registrar tamaño, revisión y resultados en el entorno de desarrollo local.

En esta intervención no se dispuso del generador local actualizado ni del teléfono mediante ADB. El repositorio remoto Android/Windows no demuestra el estado de la compilación local reciente; no se modificó. Por ello la fuente web queda lista para iniciar la sincronización, pero el paquete SN-research actualizado y la instalación efectiva en Android permanecen pendientes de ejecución local.
