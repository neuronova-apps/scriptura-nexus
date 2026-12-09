# SN-BDA-06 — validación de los corpus anotados (corte 081)

Fecha: 9 de diciembre de 2026. Fuente: STEPBible/STEPBible-Data, revisión 02843f07cbb5009e00999a7c0efead6430dbb6e7, TAHOT/TAGNT y TEHMC/TEGMC, CC BY 4.0. Se recuperaron los seis archivos completos mediante GitHub y se examinaron dos veces con las reglas de análisis correspondientes a los cortes 080 y 081. El segundo examen replica las reglas de extracción y expansión del código corregido; no constituye una ejecución de cada consulta en el navegador del propietario.

| Tramo | SHA del blob de fuente | Libros | Registros principales | Posiciones omitidas Qere | Registros sin número admitido | Códigos interpretables |
|---|---|---:|---:|---:|---:|---:|
| Gen-Deu | eb051292f8cee648c4f3eaf1b48cd0f1f30dc1d5 | 5 | 79990 | 0 | 1774 | 79990 |
| Jos-Est | e3824344f6dea1a3f51932d1b0a53537c3c2023e | 12 | 107252 | 7 | 1959 | 107252 |
| Job-Sng | 3d7af689417b54ebc468700b2bd86a8ba5377530 | 5 | 39090 | 0 | 785 | 39090 |
| Isa-Mal | 1cfe6718a1dae0d5d45a57a942d3f7f716ac6342 | 17 | 79306 | 7 | 1572 | 79306 |
| Mat-Jhn | 705c1bc1cf752e013efcef99b8d9a3b7853bf843 | 4 | 66984 | 0 | 169 | 66984 |
| Act-Rev | 4bbea2c14681b01eb889d5a2d1dc0856858a32de | 23 | 75112 | 0 | 205 | 75112 |
| Total | — | 66 | 447734 | 14 | 6464 | 447734 |

En el corte 080 se detectaron 27 registros hebreos con doble barra y 255 griegos con anotaciones compuestas no interpretadas. El corte 081 interpreta los grupos gramaticales sin atribuir morfemas de superficie no documentados; reconoce 14 posiciones Qere sin palabra primaria y con Ketiv en notas alternativas, separándolas de errores de formato. Se exige que los archivos no presenten registros principales inválidos y contengan los libros esperados. No se contabilizan como apariciones principales las etiquetas alternativas. El segundo examen obtiene cero códigos desconocidos, cero registros principales inválidos y cero localizadores completos duplicados en cada archivo. La clave completa incluye posición y testimonio; los totales no representan el recuento de una sola edición.

Hebreo/arameo: 305638 registros principales, 145683 filas con múltiples segmentos en el campo de texto, 145657 con alineación aceptada por las reglas y 26 sin alineación automática. Los 27 registros con doble barra se interpretan por grupos sin forzar equivalencia de segmentos. Griego: 142096 registros, 255 anotaciones de grupos léxicos compuestos interpretadas; no constituyen segmentación morfémica griega. Se cuentan 8511 números H y 5339 G distintos admitidos, 13850/14194 del inventario español; los 344 sin registro en la columna primaria no equivalen a errores ni demuestran ausencia de todas las apariciones alternativas. Se respetan H3400, H4187 y G1685 como ausencias de la edición española, así como numeraciones especiales excluidas por disposición. El corpus sí puede contener sus etiquetas.

Ejemplos, registros primarios con las reglas actuales (no frecuencia de una edición): H20 = 1; H559 = 5309; H7225 = 51; H430 = 2603; G558 = 1; G559 = 1; G3056 = 332; G1080 = 97; G26 = 116. G5209 no se registra en la columna primaria admitida; no se infieren equivalencias. 31272 coordenadas de referencia distintas por archivo, incluyendo marcas de versificación de la fuente; no se certifica correspondencia individual con las diez ediciones españolas.

Pruebas: corte 080, runs 48381990970 y 48381990889, success. Corte 081, commit 738647f084584ab3c549da1861bf2e2e35d41be9, SN-BDA-02 48383230314 y Simplified documentary workspace 48383230159, success. No se publica el corpus, únicamente código y resultados agregados. Pendiente: comprobar despliegue/consulta real, fuente fiable para segmentación morfémica griega, validación de coordenadas y alternativas si se pretende ofrecer concordancia por edición, aceptación del lote consolidado y reservas documentales. No se modifica el respaldo privado ni se inicia SN-BDA-07.
