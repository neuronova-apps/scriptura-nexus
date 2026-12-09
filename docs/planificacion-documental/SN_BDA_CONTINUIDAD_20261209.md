# Scriptura Nexus Web — expediente de continuidad SN-BDA
Fecha de corte: 9 de diciembre de 2026. Versión funcional: 085 (Strong); 083 (coordenadas bíblicas). Etapa vigente: SN-BDA-06 (Strong). No autoriza reiniciar etapas ni abrir SN-BDA-07.

## Objetivo
Construir una biblioteca bíblica y documental de estudio en español, con consulta desde móvil y escritorio mediante navegador, diez ediciones bíblicas privadas, 66 maestros y ocho bloques documentales, consulta contextual, cronología, geografía, léxicos, concordancia, morfología, interlineal y recursos de estudio. Reutilizar las fuentes originales y revisadas. Mantener cada fuente diferenciada y las reservas expresas; no inventar definiciones ni equiparar versificación o variantes sin evidencia. Interfaz clara, sin identificadores internos ni trazabilidad técnica en la lectura ordinaria. Conservar la numeración Strong y referencias bíblicas porque son contenido de estudio.

## Repositorios y rutas
- Web pública: https://github.com/neuronova-apps/scriptura-nexus — main. Aplicación: https://neuronova-apps.github.io/scriptura-nexus/biblioteca-documental/
- Strong: https://neuronova-apps.github.io/scriptura-nexus/biblioteca-documental/strong/?v=085
- Biblioteca cifrada: https://github.com/neuronova-apps/scriptura-nexus-biblioteca-privada — main, visibilidad privada comprobada. Última copia Strong confirmada: 65f07dc1d0b05df50e0182d2a8649c58d622cf75. El contenido cifrado no se ha descifrado externamente.
- Ruta permanente: docs/planificacion-documental/SN_BDA_RUTA_IMPLEMENTACION.md. Consultarla antes de cada intervención. Informe de corpus: SN_BDA_06_VERIFICACION_CORPUS_STEP.md (referenciado en la ruta permanente).
- Android/Windows (SNP) y revisión RD de Antigravity son líneas independientes. No modificarlas ni confundir sus estados con SN-BDA Web.

## Estado de la ruta
| Etapa | Estado |
| --- | --- |
| SN-BDA-01 Biblioteca bíblica y comparación | Implementada y aceptación registrada |
| SN-BDA-02 Maestros y bloques documentales | Implementada; aceptación parcial, recuperación real por verificar |
| SN-BDA-03 Consulta temática | Implementada |
| SN-BDA-03.1 Copia portátil cifrada | Implementada |
| SN-BDA-03.2 Acceso privado centralizado | Aceptada por el propietario |
| SN-BDA-04 Cronología y geografía, 04.1 navegación, 04.2 sesión | Aceptadas |
| SN-BDA-05 Contexto bíblico | Implementada, pruebas conformes y continuidad autorizada |
| SN-BDA-06 Strong | En verificación final, versión 085 |
| SN-BDA-07 Diccionario bíblico | No iniciada |
| SN-BDA-08 Biblia de estudio | Pendiente |
| SN-BDA-09 Interlineal | Pendiente |
| SN-BDA-10 Historia de la fe cristiana | Pendiente |
| SN-BDA-11 Integración global | Pendiente |
| SN-BDA-12 Verificación integral y cierre | Pendiente |

## Strong: avances comprobados y límites
Edición principal: Nueva concordancia Strong exhaustiva en español, Editorial Caribe (2002), importación local de PDF con texto seleccionable, HTML y JSON. Cobertura numérica registrada: 14.194 números (8.672 H y 5.522 G). Referencia clásica inglesa separada, no sustituta. Cifrado local y copia privada; no publicar originales restringidos. Fichas con lemas, transliteraciones, clasificación léxica y relaciones etimológicas documentadas, STEP TBESG/TBESH, contraste de lecturas y documentos maestros, concordancia por aparición y análisis morfológico contextual. Los recuentos numéricos no equivalen a exactitud textual integral.

Cotejo hebreo: 8.672 examinados; 7.825 coincidencias consonánticas iniciales; inventario selectivo de 847 números. Cuatro lotes: 763 decisiones, 753 números resueltos, 94 pendientes y 97 lecturas pendientes, confirmados por el propietario y con copia cifrada posterior comprobada. JSON integral adicional: 39 decisiones (38 normalizaciones y 1 conservación), aplicado según comunicación del propietario; resultado previsto 802 decisiones, 791 resueltos, 56 pendientes, 58 lecturas en reserva. No se ha confirmado el recuento local final ni un respaldo posterior al cuarto lote. No reaplicar automáticamente. Reservas documentales: 58 lecturas, incluida ausencia del HTML original H3672 y falta de forma STEP H5300. No forzar 100 % ni alterar definiciones españolas. Los JSON y facsímiles privados se referencian por nombre y huella en la ruta permanente; no se publican en este expediente.

Corpus STEP: revisión 02843f07cbb5009e00999a7c0efead6430dbb6e7. 66 libros, 447.734 registros principales (305.638 H y 142.096 G); cero códigos morfológicos sin interpretar, cero registros inválidos y cero localizadores completos duplicados en el examen registrado. Inventario de 2.565 códigos (921 hebreo/arameo, 1.644 griego). 145.683 filas hebreas multisegmento: 145.657 alineadas, 26 reservadas. 6.464 filas sin número clásico admitido; 13.850 claves clásicas distintas (8.511 H, 5.339 G). No equivale a cobertura de todas las variantes o apariciones en traducciones españolas. Las etiquetas griegas de ocho ediciones (NA28, NA27, Tyn, SBL, WH, Treg, TR, Byz) permiten filtrar filas del corpus amalgamado, no reconstruir textos independientes ni certificar frecuencias de cada traducción. Morfología flexiva no equivale a segmentación morfémica griega.

Versión 083: 31.272 referencias distintas, 29.126 simples y 2.146 alternativas. Se compara la etiqueta nativa de cada versión local y se distinguen exacta única, agrupada/fragmentada, múltiple, ausente y libro no disponible. Solo lectura de etiqueta exacta única; no se equiparan automáticamente versificaciones. Revisión integral local y exportación de informe sin texto bíblico. Pruebas automatizadas SN-BDA-02 y Simplified documentary workspace en a0ca81c86d1eebdb1882c05f2ad248e8f3ff52df: completadas con success (verificación GitHub 9 de diciembre). Último corte documental anterior a este expediente: daf042f77af1cc153ea7d5617f9cd5a5454c81ef. Las pruebas usan datos sintéticos; no constituyen aceptación física ni revisión de las diez Biblias reales.

## Siguiente paso exacto (no reiniciar)
1. Verificar que el corte 085 de Strong y el corte 083 de coordenadas estén desplegados y funcione en el navegador del propietario. En la biblioteca bíblica abrir Lectura bíblica > Correspondencia con los textos originales > Comprobar referencias en mis Biblias. Exportar el informe de verificación sin texto bíblico, revisar los resultados de las diez ediciones (29.126 referencias simples por edición; 291.260 comprobaciones si están disponibles las diez). No se requiere token ni importación para esta comprobación. Clasificar las divergencias; no resolverlas por similitud de numeración.
2. En paralelo confirmar el resumen Strong 791/56/58 del JSON integral que el propietario comunicó haber aplicado. Guardar la copia privada solo si se confirma el estado local y aún no existe respaldo posterior. No recuperar una copia anterior ni borrar almacenamiento local. No solicitar token o clave en el chat.
3. Revisar la cobertura y las reservas de la segmentación hebrea/aramea, las referencias alternativas y los límites de la concordancia. Para segmentación morfémica griega, utilizar una fuente explícita comprobada y autorizada, o conservarla como limitación documentada; no inferir morfemas de etiquetas flexivas. No convertir la falta de fuente en una cadena indefinida de subetapas.
4. Consolidar aceptación integral de SN-BDA-06, con límites documentados y aceptación del propietario. Luego continuar SN-BDA-07 (diccionario bíblico) según la ruta, sin repetir lo ya concluido.

## Protocolo de protección
Conservar historial Git, rutas y archivos existentes; no realizar force-push, borrados, sustituciones de archivos privados, publicación de material restringido ni cambios a Android/Windows o Antigravity. Separar implementación, pruebas, despliegue y aceptación real. Actualizar el expediente permanente al concluir cada etapa y recuperar el estado desde GitHub antes de trabajar en otro chat. Mantener las cifras previstas diferenciadas de las confirmadas. Cada instrucción al propietario debe incluir el enlace directo del módulo correspondiente. Los identificadores y huellas se conservan solo para auditoría, no en las vistas ordinarias.

## SN-BDA-06 — presentación de lecturas (corte 084)
El propietario informó que una consulta aleatoria mostraba «Lectura pendiente de cotejo». Se confirma que el corte 083 generaba el aviso por mera pluralidad de lecturas. En 084 se presentan las variantes sin inferir su estado documental; se reconocen decisiones válidas, y el aviso de reserva solo se emite para lecturas del inventario selectivo hebreo cuya comparación con STEP resulta pendiente según el criterio existente. Un fallo de consulta no equivale a discrepancia. Para griego y números fuera del inventario no se inventa un estado de revisión. Se conservan definiciones, variantes y respaldos; no se modifica la bóveda, no se requiere importar de nuevo. Se añade prueba unitaria y de navegador con datos sintéticos. El despliegue y pruebas del nuevo corte deben comprobarse; queda pendiente la prueba real de coordenadas, la confirmación y respaldo 791/56/58 y la aceptación del propietario. La segmentación morfémica griega se conserva como limitación documental, sin inferir morfemas de etiquetas flexivas. SN-BDA-07 no iniciada.

## SN-BDA-06 — presentación general de fichas (corte 085)
El propietario acepta aplicar reglas generales de presentación y verificación, no correcciones aisladas por número. Se mantiene la lógica 084, cuyas pruebas SN-BDA-01 (48393886371), SN-BDA-02 (48393886357), Simplified documentary workspace (48393886359) y despliegue Pages (48393884860) concluyeron con success. En 085 la ficha presenta lema con procedencia cuando hay normalización o recuperación, definición original y reserva comprobada si corresponde. Las lecturas extraídas, decisiones documentadas, motivos y límites de vocalización se agrupan en «Consultar información del cotejo», cerrado inicialmente, después de la definición. Se conservan las variantes y el estudio ampliado. La evidencia de revisión se muestra solo cuando cumple la validación existente; no se modifica la colección cifrada ni se requiere importación. Se amplían pruebas de navegador con lecturas sintéticas normalizadas, múltiples, pendientes y resueltas. El ajuste es global de interfaz, no una certificación textual de todos los lemas. Pendientes: comprobar pruebas y despliegue 085, aceptación real, informe de correspondencia de las diez Biblias y confirmar respaldo 791/56/58. Las reservas y la limitación de segmentación morfémica griega se mantienen. SN-BDA-07 no iniciada.
