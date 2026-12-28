// SN-INV-05.02 · Pruebas de corrección D1 (intersección exacta), índice inverso jfb-refs-v1,
// referencias salientes/entrantes y separación de las 4 capas en SN Web.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { ExclusiveIndexBuilder } from "../biblioteca-documental/buscador/core/contracts.js";
import { createResearchProvider } from "../biblioteca-documental/buscador/providers/public-providers.js";
import { parsePassageReference } from "../biblioteca-documental/buscador/passage/passage-contracts.js";
import {
  buildJfbRefsIndex,
  extractJfbOutboundRefs,
  lookupJfbInboundRefs,
  parseRefLyTarget,
} from "../biblioteca-documental/buscador/passage/jfb-refs-index.js";
import { CROSS_REF_LAYERS, CROSS_REF_SECTION_IDS } from "../biblioteca-documental/buscador/passage/cross-refs-layers.js";
import { PassageGuideCoordinator } from "../biblioteca-documental/buscador/passage/passage-guide-coordinator.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_ROOT = path.resolve(__dirname, "..");

test("SN-INV-05.02 (D1): createResearchProvider intersecta cap/vers exactos en ambos extremos y etiqueta thematic_ref", async () => {
  const origFetch = globalThis.fetch;
  const origDomParser = globalThis.DOMParser;
  globalThis.DOMParser = class {
    parseFromString() {
      return {
        querySelectorAll: (sel) => sel === "#catalog article.study" ? [{
          id: "SN-001",
          closest: () => ({ dataset: { axis: "1" } }),
          querySelector: (s) => s === ".study-title" ? { textContent: "Tatuajes" } : s === ".question" ? { textContent: "Pregunta" } : s === "a.study-link" ? { getAttribute: () => "estudios/sn-001/" } : null,
        }] : [],
      };
    }
  };
  globalThis.fetch = async (url) => {
    const filePath = fileURLToPath(url);
    const body = fs.readFileSync(filePath, "utf8");
    return new Response(body, { status: 200 });
  };
  try {
    const siteBaseUrl = new URL(`file://${WEB_ROOT.replace(/\\/g, "/")}/`).href;
    const prov = createResearchProvider(siteBaseUrl, new ExclusiveIndexBuilder());

    const makeQ = (refStr) => {
      const pq = parsePassageReference(refStr);
      return {
        queryId: 1,
        rawText: refStr,
        normalizedText: refStr.toLowerCase(),
        modes: ["BIBLE_REF"],
        parsedTokens: [],
        bibleRefs: [{
          bookId: pq.bookId,
          canonicalName: pq.canonicalBookName,
          chapter: pq.chapterStart,
          verseStart: pq.verseStart,
          verseEnd: pq.verseEnd,
          endChapter: pq.chapterEnd !== pq.chapterStart ? pq.chapterEnd : null,
          raw: refStr,
        }],
        strongCodes: [],
        morphTerms: [],
        filters: {},
        limitPerProvider: 500,
      };
    };

    // Levítico 19:28 debe encontrar conexiones de SN-001 etiquetadas como thematic_ref (NO exact_ref)
    const lev19 = await prov.execute(makeQ("Levítico 19:28"));
    const mapLev = lev19.hits.filter((h) => h.hitId.startsWith("res-map:"));
    assert.ok(mapLev.length > 0, "Lev 19:28 debe devolver conexiones reales de SN-001");
    assert.ok(mapLev.every((h) => h.matchReasons.includes("thematic_ref")), "Debe etiquetar thematic_ref");
    assert.ok(mapLev.every((h) => !h.matchReasons.includes("exact_ref")), "No debe etiquetar exact_ref");
    assert.ok(mapLev.some((h) => h.target?.toBookId && h.target?.toChapter), "Debe incluir destino bilateral");

    // Negativo estricto (D1): un versículo de Génesis SIN conexión registrada (Gn 36:15) NO debe heredar todo Génesis
    const gn36 = await prov.execute(makeQ("Génesis 36:15"));
    const mapGn36 = gn36.hits.filter((h) => h.hitId.startsWith("res-map:"));
    assert.equal(mapGn36.length, 0, "Gn 36:15 no debe devolver conexiones ajenas de otros capítulos de Génesis");
  } finally {
    globalThis.fetch = origFetch;
    globalThis.DOMParser = origDomParser;
  }
});

test("SN-INV-05.02: jfb-refs-index parsea ref.ly, salientes/entrantes, fuera del canon y omitiendo auto-referencia", () => {
  assert.equal(parseRefLyTarget("https://ref.ly/Is7.14").usfm, "ISA");
  assert.equal(parseRefLyTarget("https://ref.ly/Mt9.35-10.5").c2, 10);
  assert.equal(parseRefLyTarget("https://ref.ly/Ob5").v1, 5);
  assert.equal(parseRefLyTarget("https://ref.ly/Tob1.1").status, "outside_canon");

  const fakeJfb = [
    {
      loc: { book: "ISA", chapter: 7, first: "14", last: "14", endChapter: 7 },
      text: "Profecía de Emanuel.",
      links: [
        { href: "https://ref.ly/Is7.14", text: "7:14" }, // auto-ref
        { href: "https://ref.ly/Mt1.23", text: "Mt. 1:23" },
        { href: "https://ref.ly/Tob1.1", text: "Tobías 1:1" }, // fuera del canon
      ],
    },
    {
      loc: { book: "MAT", chapter: 1, first: "22", last: "23", endChapter: 1 },
      text: "Cumplimiento citado por Mateo.",
      links: [{ href: "https://ref.ly/Is7.14", text: "Is. 7:14" }],
    },
  ];
  const idx = buildJfbRefsIndex(fakeJfb);
  assert.equal(idx.rowCount, 2);
  assert.equal(idx.outsideCanon, 1);

  const qIsa = parsePassageReference("Isaías 7:14");
  const out = extractJfbOutboundRefs(fakeJfb, qIsa);
  assert.equal(out.length, 1);
  assert.equal(out[0].usfm, "MAT");
  assert.equal(out[0].c1, 1);
  assert.equal(out[0].v1, 23);

  const inbound = lookupJfbInboundRefs(idx, qIsa);
  assert.ok(inbound.rowIndexes.includes(1), "Mateo 1:22-23 debe aparecer como entrante hacia Isaías 7:14");
});

test("SN-INV-05.02: PassageGuideCoordinator respeta las 4 capas y la sección editorial_refs", async () => {
  assert.equal(CROSS_REF_LAYERS.length, 4);
  assert.ok(CROSS_REF_SECTION_IDS.includes("editorial_refs"));
  assert.ok(CROSS_REF_SECTION_IDS.includes("research_sn"));

  const coord = new PassageGuideCoordinator({
    editorialRefsLoader: async () => [
      { itemId: "xref:1", sectionId: "editorial_refs", domain: "STUDY_COMMENTS", relationType: "DIRECT", title: "→ Mateo 1:23", snippet: "Desde Isaías 7:14", matchedRangeLabel: "Isaías 7:14", isPrivate: true },
    ],
  });
  let last = null;
  await coord.openGuide(
    { ...parsePassageReference("Isaías 7:14"), includeSections: ["editorial_refs"] },
    (snap) => { last = snap; }
  );
  assert.equal(last.sections.length, 1);
  assert.equal(last.sections[0].sectionId, "editorial_refs");
  assert.equal(last.sections[0].totalCount, 1);
  coord.revokePrivateAccess();
  assert.equal(last.sections[0].items.length, 1); // snapshot anterior inmutable
});

test("SN-INV-05.02: pasaje.html y biblioteca-documental/index.html preservan CSP y acceso Referencias cruzadas", () => {
  const pasajeHtml = fs.readFileSync(path.join(WEB_ROOT, "biblioteca-documental/buscador/pasaje.html"), "utf8");
  const bibHtml = fs.readFileSync(path.join(WEB_ROOT, "biblioteca-documental/index.html"), "utf8");
  assert.match(pasajeHtml, /default-src 'none'/);
  assert.match(pasajeHtml, /id="pgModeRefs"/);
  assert.match(bibHtml, /href="buscador\/pasaje\.html\?vista=referencias"/);
});
