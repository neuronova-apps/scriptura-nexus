// SN-INV-03.04 · Pruebas de dict-refs-v1, versificación STEP, pasaje→Strong y PassageGuideCoordinator (SN Web).
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  DICT_REFS_INDEX_NAME,
  MAX_DICT_REFS_BYTES,
  buildDictRefsIndex,
  lookupDictRefs,
} from "../biblioteca-documental/buscador/passage/dict-refs-index.js";
import { checkPassageVersification, isMarkedStepReference } from "../biblioteca-documental/buscador/passage/step-versification.js";
import {
  PassageGuideCoordinator,
  composePassageLexicon,
} from "../biblioteca-documental/buscador/passage/passage-guide-coordinator.js";
import { LinkRelationType, VersificationStatus, parsePassageReference } from "../biblioteca-documental/buscador/passage/passage-contracts.js";

test("dict-refs-v1 construye índice inverso ref.ly sin duplicar cuerpos y respeta libros de 1 capítulo", () => {
  const recs = [
    {
      title: "Creación",
      blocks: [
        { links: [{ href: "https://ref.ly/Ge1.1-3" }, { href: "https://ref.ly/Ge1.1-3" }, { href: "https://ref.ly/ApocExtra1.1" }] },
      ],
    },
    {
      title: "Abdías",
      blocks: [{ links: [{ href: "https://ref.ly/Ob5" }] }],
    },
    {
      title: "Encarnación",
      blocks: [{ links: [{ href: "https://ref.ly/Is7.14" }, { href: "https://ref.ly/Ro8.28" }] }],
    },
  ];
  const idx = buildDictRefsIndex(recs);
  assert.equal(idx.schema, DICT_REFS_INDEX_NAME);
  assert.equal(idx.linkedPairs, 4);
  assert.equal(idx.outsideCanon, 1);
  assert.ok(JSON.stringify(idx).length < MAX_DICT_REFS_BYTES);

  assert.deepEqual(lookupDictRefs(idx, parsePassageReference("GEN 1:3")).uniqueEntryIds, [0]);
  assert.deepEqual(lookupDictRefs(idx, parsePassageReference("Abdías 1:5")).uniqueEntryIds, [1]);
  assert.deepEqual(lookupDictRefs(idx, parsePassageReference("Isaías 7:14")).uniqueEntryIds, [2]);
  assert.deepEqual(lookupDictRefs(idx, parsePassageReference("Romanos 8:28")).uniqueEntryIds, [2]);
  assert.deepEqual(lookupDictRefs(idx, parsePassageReference("Salmos 119")).uniqueEntryIds, []);
});

test("step-versification reutiliza step-coordinates-data.js real sin duplicar", () => {
  const raw = fs.readFileSync(path.join(process.cwd(), "biblioteca-documental/step-coordinates-data.js"), "utf8");
  const m = /SNBDAStepCoordinates\s*=\s*(\{[\s\S]*\})\s*;?\s*$/.exec(raw);
  assert.ok(m, "Debe localizar SNBDAStepCoordinates");
  const data = JSON.parse(m[1]);
  assert.equal(data.total, 29126);
  assert.equal(data.markedReferences.length, 2146);
  assert.equal(isMarkedStepReference(data.markedReferences[0], data), true);
  assert.equal(isMarkedStepReference("GEN.1.3", data), false);
  const missingBookNotes = checkPassageVersification(parsePassageReference("Salmos 119"), "TEST", null, data);
  assert.equal(missingBookNotes.length, 1);
  assert.equal(missingBookNotes[0].status, VersificationStatus.LIBRO_AUSENTE);
});

test("composePassageLexicon agrupa por Strong canónico, preserva RTL/LTR y no inventa raíces", () => {
  const out = composePassageLexicon([
    { sourceEdition: "TAHOT", coordinate: "GEN.1.1", lang: "HE", surfaceForm: "בָּרָא", lemma: "בָּרָא", strongCode: "H1254", glossEs: "creó", historicalRoot: "ברא", rootSource: "IL-LBLA" },
    { sourceEdition: "TAHOT", coordinate: "GEN.1.3", lang: "HE", surfaceForm: "אוֹר", lemma: "אוֹר", strongCode: "H0216", glossEs: "luz" },
    { sourceEdition: "TAGNT", coordinate: "ROM.8.28", lang: "GRC", surfaceForm: "ἀγαπῶσιν", lemma: "ἀγαπάω", strongCode: "G0025", glossEs: "aman" },
  ]);
  const h1254 = out.find((e) => e.canonicalStrong === "H1254");
  const h216 = out.find((e) => e.canonicalStrong === "H216");
  const g25 = out.find((e) => e.canonicalStrong === "G25");
  assert.equal(h1254.isRtl, true);
  assert.deepEqual(h1254.documentedRoots, ["ברא"]);
  assert.equal(h216.documentedRoots.length, 0);
  assert.equal(g25.isRtl, false);
});

test("PassageGuideCoordinator separa las 3 capas, pagina, conserva ancla y purga privados", async () => {
  const mkProv = (domain, hits) => ({
    availability: () => "READY",
    execute: async (q) => ({ queryId: q.queryId, domain, hits, completeness: "COMPLETE", exhausted: true }),
  });
  const manyBibles = Array.from({ length: 30 }, (_, i) => ({
    hitId: `b:${i}`, domain: "BIBLE", sourceLabel: "LBLA", title: `Génesis 1:${i + 1}`, snippet: "Texto", isPrivate: true,
  }));
  const coord = new PassageGuideCoordinator({
    providers: {
      BIBLE: mkProv("BIBLE", manyBibles),
      STUDY_COMMENTS: mkProv("STUDY_COMMENTS", [
        { hitId: "c:exp", domain: "STUDY_COMMENTS", sourceLabel: "Expositor", title: "Génesis 1:3", snippet: "Exacto", isPrivate: true },
        { hitId: "c:guz", domain: "STUDY_COMMENTS", sourceLabel: "David Guzik", title: "Génesis 1", snippet: "Capítulo", isPrivate: true },
      ]),
      RESEARCH: mkProv("RESEARCH", [
        { hitId: "res-map:SN-001:0", domain: "RESEARCH", sourceLabel: "Mapa · SN-001", title: "GEN 1:3 → ...", snippet: "Mapa", isPrivate: false },
      ]),
    },
    lexicalTokenLoader: async () => [{ sourceEdition: "TAHOT", coordinate: "GEN.1.3", lang: "HE", surfaceForm: "אוֹר", strongCode: "H0216", glossEs: "luz" }],
  });

  let finalSnap = null;
  await coord.openGuide(coord.resolveReference("GEN.1.1-3"), (s) => { finalSnap = s; });
  assert.equal(finalSnap.isComplete, true);
  assert.equal(finalSnap.sections.length, 11);
  assert.equal(finalSnap.sections.find((s) => s.sectionId === "comments_exact").items.length, 1);
  assert.equal(finalSnap.sections.find((s) => s.sectionId === "comments_chapter").relationType, LinkRelationType.INDIRECT);
  assert.equal(finalSnap.sections.find((s) => s.sectionId === "research_sn").relationType, LinkRelationType.THEMATIC_DOCUMENTED);

  const bSec = finalSnap.sections.find((s) => s.sectionId === "bibles");
  assert.equal(bSec.loadedCount, 25);
  assert.equal(bSec.hasMore, true);
  const more = coord.loadMore("bibles", 25, 25);
  assert.equal(more.loadedCount, 30);
  assert.equal(more.hasMore, false);

  const anchor = coord.buildReturnAnchor("bibles", 400, ["bibles"]);
  assert.equal(anchor.scrollOffset, 400);

  const removed = coord.revokePrivateAccess();
  assert.ok(removed > 0);
  assert.equal(coord.loadMore("research_sn", 0, 25).items.length, 1);
});

test("SN-INV-03.05: dict-refs-v1 recupera rangos de capítulos e intercapítulo manteniendo reservas explícitas", () => {
  const recs = [
    {
      title: "Patriarcas",
      blocks: [
        { links: [{ href: "https://ref.ly/Ge12-25" }, { href: "https://ref.ly/Nu5.1-6.21" }, { href: "https://ref.ly/2Ki16.5ff" }, { href: "https://ref.ly/1Ch10.1-2Ch9.31" }] },
      ],
    },
  ];
  const idx = buildDictRefsIndex(recs);
  // Ge12-25 (14 cap.) + Nu5.1-6.21 (2 cap.) = 16 pares recuperados; 2 reservas (ff y entre libros)
  assert.equal(idx.linkedPairs, 16);
  assert.equal(idx.unsupported, 2);
  assert.deepEqual(lookupDictRefs(idx, parsePassageReference("GEN 15:1")).uniqueEntryIds, [0]);
  assert.deepEqual(lookupDictRefs(idx, parsePassageReference("NUM 5:2")).uniqueEntryIds, [0]);
  assert.deepEqual(lookupDictRefs(idx, parsePassageReference("NUM 6:21")).uniqueEntryIds, [0]);
  assert.deepEqual(lookupDictRefs(idx, parsePassageReference("NUM 6:22")).uniqueEntryIds, []);
});

test("SN-INV-03.05: pasaje.html preserva CSP estricta, temas claro/oscuro, A+/A−, RTL/LTR y enlaces", () => {
  const html = fs.readFileSync(path.join(process.cwd(), "biblioteca-documental/buscador/pasaje.html"), "utf8");
  const css = fs.readFileSync(path.join(process.cwd(), "biblioteca-documental/buscador/passage/passage-guide.css"), "utf8");
  const ui = fs.readFileSync(path.join(process.cwd(), "biblioteca-documental/buscador/passage/passage-guide-ui.js"), "utf8");
  const idxHtml = fs.readFileSync(path.join(process.cwd(), "biblioteca-documental/buscador/index.html"), "utf8");
  const bibHtml = fs.readFileSync(path.join(process.cwd(), "biblioteca-documental/index.html"), "utf8");

  assert.match(html, /Content-Security-Policy[^>]*default-src 'none'/);
  assert.match(html, /id="pgFontDown"/);
  assert.match(html, /id="pgFontUp"/);
  assert.match(html, /id="pgThemeToggle"/);
  assert.match(html, /id="pgScope"/);
  assert.match(html, /FULL_CHAPTER/);
  assert.match(html, /CROSS_CHAPTER_RANGE/);
  assert.match(css, /\[dir="rtl"\]/);
  assert.match(css, /\[dir="ltr"\]\[lang="grc"\]/);
  assert.match(ui, /sessionStorage\.setItem/);
  assert.match(ui, /revokePrivateAccess/);
  assert.match(idxHtml, /href="pasaje\.html"/);
  assert.match(bibHtml, /href="buscador\/pasaje\.html"/);
});
