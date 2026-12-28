# SN-OPT-BIB-01: lectura bíblica literal multiversional

Componente común independiente de las investigaciones. No activa ni altera SN-001 a SN-009. Las etapas 02–04 incorporarán el componente a cada investigación, conservarán la clasificación temática y comprobarán sus coordenadas. La etapa 05 comprobará la experiencia completa.

## Contrato de integración

En una página de investigación, cargar los scripts existentes de biblioteca en este orden (defer, rutas relativas ajustadas a la página): `vault.js`, `session.js`, `bible-core.js`, `model.js`, y después `lectura-biblica-integrada.js`. No cargar `app.js` ni iniciar otro gestor de sesión en la misma página. Llamar a `SNResearchBible.mount(container)` una vez tras construir los pasajes. El contenedor debe incluir tanto el selector como los pasajes:

```html
<section id="lectura">
  <label for="edition-study">Versión bíblica</label>
  <select id="edition-study" data-sn-bible-edition></select>
  <button type="button" data-sn-bible-retry>Volver a intentar</button>
  <!-- Ofrecer un enlace opcional a la biblioteca para abrir la sesión local,
       nunca como sustituto del texto de estudio. -->
  <article>
    <h3>Juan 1:1</h3>
    <div data-sn-bible-passage data-book="JHN" data-chapter="1" data-verses="1">
      <div data-sn-bible-public><!-- Texto RV1909 literal recuperado del corpus existente --></div>
    </div>
    <!-- Explicación de pertinencia y relación con la pregunta, fuera del bloque bíblico. -->
  </article>
</section>
```

El respaldo literal de cada bloque es obligatorio: debe provenir del corpus público ya verificado, no de un enlace ni de una paráfrasis. `data-book` usa USFM, `data-chapter` indica el capítulo, `data-verses` permite rangos y listas como `1-3,5`; omitir este atributo para capítulo completo. Si hay capítulos nativos repetidos, se conservan sus apariciones y se puede indicar `data-occurrence` para seleccionar una. Los números unidos y fragmentados se presentan con su etiqueta y texto originales. No se reconstruyen versículos ausentes ni se les atribuye otro nombre de versión.

NBLA es la selección inicial; se ofrecen las diez ediciones españolas locales y RV1909. La selección actualiza el texto en la investigación, no el enlace al lector. Cuando el acceso recordado no existe, la edición está ausente o no cubre el rango, se mantiene el respaldo RV1909 con identificación explícita, sin fragmentos de otra versión mezclados. Las secciones cerradas no se descifran para mostrarse hasta que se abren; se conserva una sola edición validada en memoria. Los textos modernos se leen mediante las API ya existentes de la biblioteca privada; no se suben, exportan, ni guardan en otro almacenamiento. El cierre expreso de sesión elimina la presentación privada y vuelve al respaldo público. Una sesión manual no recordada en otra pestaña no autoriza la lectura: abrir la biblioteca local con el mecanismo de acceso recordado y reintentar.

## Pruebas

Ejecutar `node --test tests/sn-opt-bib-01.test.cjs` desde la raíz. El conjunto usa el núcleo y modelo reales de la biblioteca e inyecta una bóveda y sesión simuladas con textos ficticios. Comprueba rangos, etiquetas, exactitud de cobertura, las diez ediciones, caché, acceso ausente, identidad, carreras y cierre. No constituye verificación visual en un navegador ni prueba de la biblioteca personal real. En las etapas de aplicación deberá comprobarse cada pasaje y capítulo, que su texto público esté visible dentro de la investigación, que el cambio de versión muestre texto literal en el mismo lugar y que no haya contenido duplicado ni regresiones. No se modifica Android ni Windows.
