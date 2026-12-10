# SN-BDA-09. Acta de cierre funcional del interlineal LBLA

Fecha: 2026-12-10.
Dictamen: CONFORME PARA CIERRE FUNCIONAL CON RESERVAS DOCUMENTALES Y LINGÜÍSTICAS.
Alcance: Scriptura Nexus Web, biblioteca documental privada. No corresponde a la aplicación Android/Windows ni a la auditoría RD.

## 1. Línea base aceptada

- Código operativo: d4d61ec826bd40a6a7f6acdc26775af438432cc1, árbol c3772ac50135e78e2371d018be481f1517d7ffa3.
- Consulta: https://neuronova-apps.github.io/scriptura-nexus/biblioteca-documental/interlineal/consulta-0943.html?v=8
- Catálogo 09.3-index-3, perfil lingüístico 09.4-ling-1, cotejo 09.4-cotejo-1, paquete SN-BDA-09-PORTABLE-1, presentación 09.5-ui-3 y consulta-app v=8.
- Repositorio privado: main aa6efcb8f4e86e15fb115c6cea38765ed9848057, árbol f9f81c7b4015a7edd5c1f47c9349fea4d77917e1. No se modificó durante la revisión.

## 2. Revisión técnica final

Se consultó GitHub Actions para la línea base operativa: SN-BDA-09 48560055113, 65 pruebas superadas, 0 fallidas, 0 omitidas y 0 canceladas; incluye pruebas de navegación adyacente y actualización de selectores. SN-BDA-01 48560055349, Simplified documentary workspace 48560055191 y Pages 48560054117 finalizaron success. El despliegue de la línea base está confirmado. La incidencia previa de Pages 503 no afecta este despliegue. La revisión de código compara e03010957...d4d61ec8: únicamente cuatro archivos modificados (HTML y JS de consulta, pruebas y expediente); no se modificaron estilos, perfil, catálogo, Strong, custodia ni criptografía.

Se examinó directamente LBLA_vid_89.json, SHA-256 19847fdb64e0c2b2b659802e910a6ba3c8b9c017115d2e94ea4369d2b3e2bef6: 66 libros, 1.189 capítulos, 31.103 coordenadas únicas, primera GEN.1.1 y última REV.22.21. Todas las coordenadas se ajustan al formato admitido por la consulta; no se hallaron inversiones en el orden nativo, 1.188 transiciones de capítulo y 65 de libro. Navegación anterior/siguiente utiliza este orden, incluidos los casos sin correspondencia documental, sin saltar reservas. Se comprueba por inspección y pruebas que deshabilita controles durante consulta y en los extremos; actualiza selectores y reutiliza showPassage/rememberPassage y enlaces de lector y Strong. No se ejecutaron 31.103 consultas visuales; la comprobación integral se refiere al orden y formato de coordenadas, no a la visualización o semántica individual.

## 3. Resultados documentales y huellas

Se reabrieron y cotejaron los cinco informes reales locales del propietario:

| Informe | SHA-256 |
| --- | --- |
| SN_BDA_09_2_custodia.json | 1ed3f86e08409506c40e50904946e33af5c9489026da8ec3ab3e75f2a3a4523b |
| SN_BDA_09_3_catalogo_09.3-index-3.json | 61cae41813c3959f0645323432866519913aa6dcfdc39305f241f1961064c1bf |
| SN_BDA_09_4_linguistica_09.4-ling-1.json | 2c5bea3de44987a4bc4dbfbb7d3bf21f3aec7ee112d61d6ac3d9259fff8a0b0c |
| SN_BDA_09_4_cotejo_strong_09.4-cotejo-1.json | 648d05ab5e865533a19bd3dabc3ce9ea60680359ed178b9ef0a03fe88388b4ae |
| SN_BDA_09_4_portabilidad_saved.json | 239938a5673e23022912010172f67f2b5d94965cb28d1a397adc8910e7fbbae5 |

Custodia: 188 HTML, 508.816.232 bytes originales, 30.199.349 bytes cifrados, verificación local y remota declarada true, commit original ed96bc5b222657be829fba069b3d12621c96f50b. Catálogo: 31.005/31.103 coordenadas (99,6849 %), 98 reservas, 3.162 solapamientos, 34.411 bloques, 244 sin asignación, 677.840 grupos. Clasificación: 365.082 grupos con campos principales candidatos, 190.140 parciales, 122.618 sin asignación; los 677.840 conservan algún campo reservado. Cotejo: 365.082 ocurrencias con Strong candidato, 312.758 sin candidato, 12.277 códigos distintos; 158.350 exactas y 149.178 normalizadas, 307.528 coincidencias (84,2353 % de candidatos), 53.911 diferencias, 3.632 múltiples y 11 códigos no disponibles (57.554 reservas). No equivale a validación semántica ni cobertura Strong de todo el corpus.

Se revisaron los dos manifiestos privados y el árbol de Git: interlineal/manifest.json con ocho fragmentos (30.199.349 bytes), interlineal/catalogo-0933/manifest.json con dos fragmentos (4.486.196 bytes). Los diez fragmentos coinciden en tamaño y blob Git con sus manifiestos y las cifras de los informes. El respaldo portátil saved acredita verificación de contenido por el navegador. No se realizó descifrado independiente ni descarga binaria en esta revisión.

## 4. Aceptación funcional y límites

Evidencia aportada por el propietario: consulta móvil de GEN.1.1 y GEN.14.1; matriz alineada en escritorio y tercer navegador con mensaje explícito de recuperación completada; corrección del español próximo; enlace Strong H776 con contexto GEN.1.2 y confirmación posterior de que ya puede acceder; aceptación verbal «Ahora si» posterior a incorporación de anterior/siguiente. Se acepta la funcionalidad de uso consultivo y portabilidad sobre estas evidencias, no se presume verificación física independiente por el asistente. Las pruebas de navegación y enlaces son automatizadas/simuladas, complementadas por las capturas y confirmaciones. No se recibió constancia recovered ni evidencia específica de recorrido completo del NT o apertura física de todos los enlaces; se deja registro para SN-BDA-12, sin bloquear este cierre ni exigir nuevas auditorías al propietario.

No se identifica modificación funcional imprescindible en esta revisión. Se conserva la interfaz aprobada y la navegación solicitada. No se cambian datos, versiones, claves, reservas, originales ni código operativo para documentar el cierre.

## 5. Reservas y continuidad

- 98 coordenadas pendientes y 244 bloques sin asignación; no resolver por inferencia ni confundir con ausencia comprobada del original.
- Semántica, alineación española palabra por palabra, distinción lingüística y candidatos léxicos/morfológicos conservan reservas. Las definiciones Strong por código no certifican por sí mismas su sentido contextual.
- SN-BDA-11: recuperación unificada y detección/actualización explícita de nuevas versiones privadas cifradas, preservando las anteriores; no implica sincronización automática ya existente. Las mejoras de presentación se distribuyen por Pages.
- SN-BDA-12: comprobación integral AT/NT, enlaces, constancia de recuperación si se dispone y persistencia entre navegadores. No reimportar ni repetir auditorías sin incidencia nueva.

SN-BDA-09 queda cerrado funcionalmente con reservas. Se levanta la pausa de incorporación documental de SN-BDA-10.1, ya implementada técnicamente. El siguiente paso es inventariar los HFC existentes y la fuente histórica disponible en https://neuronova-apps.github.io/scriptura-nexus/biblioteca-documental/historia/ según SN_BDA_10_HISTORIA_CONTINUIDAD.md. No crear documentos históricos sustitutivos ni afirmar su validación. Este expediente es el estado de cierre vigente; los asientos previos permanecen como historial.
