# W3.3E.3.8.5 - Validación funcional de la recuperación documental

## Alcance

Validar la consulta y recuperación de los 13 JSON históricos conservados en W3.3E.3.8.4, sin reprocesar menciones, reconstruir originales, modificar registros ni activar versiones.

## Evidencia comprobada

- La vista autenticada de Gestión documental mostró 13/13 exportaciones conservadas y sus 13 filas correspondientes.
- La consulta directa de los 13 registros de `public.snp_historical_pilot_exports` comprobó que `octet_length(export_bytes) = size_bytes` y que `encode(digest(export_bytes, 'sha256'), 'hex') = export_sha256` en los 13 casos.
- Los 13 registros mantienen `state = conserved_experimental`, `active = false` y `production_authorized = false`.
- La tabla tiene RLS habilitado y forzado. La política de lectura se limita a `authenticated` y `owner_id = auth.uid()`; los clientes autenticados solo tienen privilegio SELECT.
- El módulo `gestion-documental/historical-exports.js` recupera el campo `export_bytes` original y verifica tamaño, SHA-256, JSON UTF-8, identidad, procedencia, manifiesto, 22 productos y estado inactivo antes de iniciar la descarga.
- La batería previa de recuperación web aprobó 61/61 pruebas.

## Corrección preventiva

La inspección de la interfaz detectó que el panel W3.3E.3.8.3 todavía permitía solicitar nuevamente los cuatro maestros del lote C. Se amplió el bloqueo para los 13 maestros históricos ya procesados y conservados. El panel informa que no deben reprocesarse y remite a la sección de exportaciones conservadas.

## Estado de aceptación

La comprobación automatizada de inventario e integridad está satisfecha. La prueba de descarga real desde el navegador queda pendiente de una interacción del propietario: descargar un JSON desde la sección "Exportaciones históricas conservadas" y confirmar el mensaje de verificación SHA-256 y tamaño.

No se declara cerrada la validación funcional completa hasta observar esa descarga real. No se requiere volver a ejecutar las evaluaciones de los lotes A, B o C.

## Límites

Esta etapa no valida equivalencia textual entre ediciones bíblicas ni aprueba las menciones pendientes, ambiguas, ausentes o parciales. Tampoco activa versiones ni escribe en producción.

## Resultado de la corrección preventiva

- La regresión del bloqueo se incorporó y fusionó en `main` mediante el PR #9, commit `96e1a1103cf5d4e0ab7373d2c55465f6b59613f2`.
- La prueba ampliada recorrió los 13 maestros y confirmó que ninguno puede emitir solicitudes al worker desde el panel de procesamiento.
- GitHub Actions aprobó 62/62 pruebas, con 0 fallidas.
- La publicación de GitHub Pages del commit fusionado terminó correctamente.

La aceptación de la descarga real sigue pendiente de confirmación manual desde la sesión del propietario.
