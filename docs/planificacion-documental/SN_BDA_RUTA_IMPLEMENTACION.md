# Scriptura Nexus Web — ruta de implementación SN-BDA

Fecha de corte: 8 de diciembre de 2026.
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
| SN-BDA-04 | Cronología y geografía bíblica | Siguiente etapa; pendiente de ejecución |
| SN-BDA-05 | Contexto bíblico | Pendiente |
| SN-BDA-06 | Strong | Pendiente |
| SN-BDA-07 | Diccionario bíblico | Pendiente |
| SN-BDA-08 | Biblia de estudio | Pendiente |
| SN-BDA-09 | Interlineal | Pendiente |
| SN-BDA-10 | Historia de la fe cristiana | Pendiente |
| SN-BDA-11 | Integración global | Pendiente |
| SN-BDA-12 | Verificación integral y cierre | Pendiente |

Las denominaciones de las etapas futuras recuperan la ruta acordada; sus contratos técnicos particulares se definirán al autorizar cada etapa, sin alterar el orden ni introducir nuevas subetapas innecesarias.

## Punto exacto de continuación
SN-BDA-04: cronología y geografía bíblica. Siguiente etapa de la ruta; su ejecución debe mantener la biblioteca central y las etapas anteriores intactas.

Cierre de SN-BDA-03.2 (8 de diciembre de 2026): el propietario comunica que la etapa está completada y solicita continuar. GitHub acredita repositorio dedicado privado con rama main, commit de inicialización de biblioteca cifrada 891456e794ef6704e5af10f3376a303815036b52, manifiesto y 27 fragmentos. El inventario comunicado por el propietario comprende 10 Biblias, 74 documentos y 105,6 MiB cifrados. La corrección r4 está registrada en 60e416948aac46fbfac27d71cb2d42d39adbdd7a. Se distingue aceptación del propietario de una prueba física independiente, que no se ejecutó desde este chat. No se afirma sincronización continua, contraseña única ni verificación de revocación de credenciales; mantener credencial de solo lectura para recuperación y revocar la de escritura tras activación. No publicar paquetes ni credenciales. No repetir SN-BDA-03.2 por falta de acceso a la pantalla del propietario.

## Evidencias de GitHub
- SN-BDA-01, aceptación: https://github.com/neuronova-apps/scriptura-nexus/commit/905431fbae1cfbde3653a6bad7022a12c3bff8c8
- SN-BDA-02: https://github.com/neuronova-apps/scriptura-nexus/commit/8c8e245e4b76e09ce121e5f8294bccb3cc5b6c7d
- SN-BDA-03: https://github.com/neuronova-apps/scriptura-nexus/commit/403c72ea21b16e00620a7bdb7aee78f7ad1ff3b9
- SN-BDA-03.1: https://github.com/neuronova-apps/scriptura-nexus/commit/2de9358bf7fa86c566b7ff19c515deb64a7dbd06 y https://github.com/neuronova-apps/scriptura-nexus/commit/e2238be4979990e634b8907b107195faac667a47
- SN-BDA-03.2: https://github.com/neuronova-apps/scriptura-nexus/commit/2b9197b38b49791440f77b94ad93578ab6b6df19
- SN-BDA-03.2 r4: https://github.com/neuronova-apps/scriptura-nexus/commit/60e416948aac46fbfac27d71cb2d42d39adbdd7a
- Contrato y limitaciones: biblioteca-documental/dispositivos/central/README.md.
- Respaldo histórico W3.3F.9.3: rama backup/sn-w33f93-20261208. Los avances posteriores W3.3F.11 y SN-BDA no deben confundirse con ese punto histórico.

## Continuidad permanente
Antes de cualquier nueva instrucción, consultar este expediente, los commits y las evidencias de aceptación. Actualizar este mismo registro al cerrar una etapa o cambiar una decisión autorizada, conservando el historial Git. Distinguir código implementado, despliegue, prueba técnica y aceptación real. No declarar protección formal de rama ni respaldo íntegro de originales por la sola existencia de este documento.

Estado de corte: SN-BDA-03.2 completada según aceptación del propietario; SN-BDA-04 siguiente etapa, SN-BDA-05 a SN-BDA-12 pendientes.
