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

test("SN-INV-03.06.2: createLxxProvider usa respaldo base GRK_OT_PLUS y distingue estados", async () => {
  const { createLxxProvider } = await import("../biblioteca-documental/buscador/providers/private-content-providers.js");
  const { ExclusiveIndexBuilder } = await import("../biblioteca-documental/buscador/core/contracts.js");
  const prevT = globalThis.SNTO04;
  const prevM = globalThis.SNTO05;
  try {
    let closed = false;
    globalThis.SNTO04 = {
      openReader: async () => ({ close: () => { closed = true; } }),
    };
    globalThis.SNTO05 = {
      load: async (_r, ed, book) => {
        assert.equal(ed, "GRK_OT_PLUS");
        if (book === "GEN") {
          return {
            chapters: new Map([["1", [
              { verse: "1", text: "εν αρχη εποιησεν ο θεος", tokens: [{ strong_trad: ["G1722"], lemma: "ἐν" }, { strong_trad: ["G2316"], lemma: "θεός" }] },
              { verse: "2", text: "η δε γη ην αορατος", tokens: [{ strong_trad: ["G1093"], lemma: "γῆ" }] },
              { verse: "3", text: "γενηθητω φως", tokens: [{ strong_trad: ["G5457"], lemma: "φῶς" }] },
            ]]]),
          };
        }
        throw new Error("fallo simulado de libro");
      },
    };
    const mkBridge = (storePresence) => ({
      isDocsUnlocked: () => true,
      docsVault: { sessionKey: () => ({ mock: true }) },
      storePresence,
    });
    const prov = createLxxProvider(mkBridge({ lxx: false, originals: true }), "../", new ExclusiveIndexBuilder());
    assert.equal(prov.availability(), "READY");

    const genBatch = await prov.execute({
      queryId: 1, rawText: "Génesis 1:1-3", normalizedText: "génesis 1:1-3", modes: ["BIBLE_REF"],
      bibleRefs: [{ bookId: "GEN", chapter: 1, verseStart: 1, verseEnd: 3 }], strongCodes: [], morphTerms: [], filters: {}, limitPerProvider: 50,
    });
    assert.equal(genBatch.completeness, "COMPLETE");
    assert.equal(genBatch.hits.length, 3);
    assert.ok(genBatch.hits[0].strongCodes.includes("G1722"));
    assert.match(genBatch.warning || "", /LXX V3.*no está instalado/i);
    assert.equal(closed, true);

    const ntBatch = await prov.execute({
      queryId: 2, rawText: "Romanos 8:28", normalizedText: "romanos 8:28", modes: ["BIBLE_REF"],
      bibleRefs: [{ bookId: "ROM", chapter: 8, verseStart: 28, verseEnd: 28 }], strongCodes: [], morphTerms: [], filters: {}, limitPerProvider: 50,
    });
    assert.equal(ntBatch.completeness, "NOT_APPLICABLE");
    assert.equal(ntBatch.hits.length, 0);

    const errBatch = await prov.execute({
      queryId: 3, rawText: "Isaías 7:14", normalizedText: "isaías 7:14", modes: ["BIBLE_REF"],
      bibleRefs: [{ bookId: "ISA", chapter: 7, verseStart: 14, verseEnd: 14 }], strongCodes: [], morphTerms: [], filters: {}, limitPerProvider: 50,
    });
    assert.equal(errBatch.completeness, "ERROR");
    assert.match(errBatch.warning || "", /fallo simulado/i);

    const missProv = createLxxProvider(mkBridge({ lxx: false, originals: false }), "../", new ExclusiveIndexBuilder());
    assert.equal(missProv.availability(), "INDEX_MISSING");
    const missBatch = await missProv.execute({
      queryId: 4, rawText: "Génesis 1:1", normalizedText: "génesis 1:1", modes: ["BIBLE_REF"],
      bibleRefs: [{ bookId: "GEN", chapter: 1, verseStart: 1, verseEnd: 1 }], strongCodes: [], morphTerms: [], filters: {}, limitPerProvider: 50,
    });
    assert.equal(missBatch.completeness, "INDEX_MISSING");
    assert.match(missBatch.warning || "", /no instalado/i);
  } finally {
    globalThis.SNTO04 = prevT;
    globalThis.SNTO05 = prevM;
  }
});

test("SN-INV-03.06.2: createPilotTranslationsProvider distingue no instalado, NT, ausencia OT y aciertos", async () => {
  const { createPilotTranslationsProvider } = await import("../biblioteca-documental/buscador/providers/private-content-providers.js");
  const { ExclusiveIndexBuilder } = await import("../biblioteca-documental/buscador/core/contracts.js");
  const prevPilot = globalThis.SNTO08Pilot;
  try {
    globalThis.SNTO08Pilot = {
      local: async () => ({
        package: {
          rows: [
            { edition: "TAHOT", book: "GEN", chapter: "1", verse: "1", literal: "En el principio creó Dios" },
            { edition: "GRK_OT_PLUS", book: "GEN", chapter: "1", verse: "1", literal: "En principio hizo Dios" },
          ],
          contrasts: [],
        },
      }),
    };
    const mkBridge = (pilot) => ({
      isDocsUnlocked: () => true,
      docsVault: { sessionKey: () => ({ mock: true }) },
      storePresence: { pilot },
    });

    const missingProv = createPilotTranslationsProvider(mkBridge(false), "../", new ExclusiveIndexBuilder());
    const missGen = await missingProv.execute({
      queryId: 1, rawText: "Génesis 1:1", normalizedText: "génesis 1:1", modes: ["BIBLE_REF"],
      bibleRefs: [{ bookId: "GEN", chapter: 1, verseStart: 1, verseEnd: 1 }], strongCodes: [], morphTerms: [], filters: {}, limitPerProvider: 50,
    });
    assert.equal(missGen.completeness, "INDEX_MISSING");
    assert.match(missGen.warning || "", /no instalado/i);

    const ntMiss = await missingProv.execute({
      queryId: 2, rawText: "Romanos 8:28", normalizedText: "romanos 8:28", modes: ["BIBLE_REF"],
      bibleRefs: [{ bookId: "ROM", chapter: 8, verseStart: 28, verseEnd: 28 }], strongCodes: [], morphTerms: [], filters: {}, limitPerProvider: 50,
    });
    assert.equal(ntMiss.completeness, "NOT_APPLICABLE");

    const readyProv = createPilotTranslationsProvider(mkBridge(true), "../", new ExclusiveIndexBuilder());
    const genOk = await readyProv.execute({
      queryId: 3, rawText: "Génesis 1:1", normalizedText: "génesis 1:1", modes: ["BIBLE_REF"],
      bibleRefs: [{ bookId: "GEN", chapter: 1, verseStart: 1, verseEnd: 1 }], strongCodes: [], morphTerms: [], filters: {}, limitPerProvider: 50,
    });
    assert.equal(genOk.completeness, "COMPLETE");
    assert.equal(genOk.hits.length, 2);

    const isaAbs = await readyProv.execute({
      queryId: 4, rawText: "Isaías 7:14", normalizedText: "isaías 7:14", modes: ["BIBLE_REF"],
      bibleRefs: [{ bookId: "ISA", chapter: 7, verseStart: 14, verseEnd: 14 }], strongCodes: [], morphTerms: [], filters: {}, limitPerProvider: 50,
    });
    assert.equal(isaAbs.completeness, "COMPLETE");
    assert.equal(isaAbs.hits.length, 0);
    assert.match(isaAbs.warning || "", /Ausencia documental/i);
  } finally {
    globalThis.SNTO08Pilot = prevPilot;
  }
});

test("SN-INV-03.06.2: PassageGuideCoordinator reanuda PENDING_SCAN y ejecuta STUDY_COMMENTS una sola vez", async () => {
  let bibleCalls = 0;
  let studyCalls = 0;
  const coord = new PassageGuideCoordinator({
    providers: {
      BIBLE: {
        availability: () => "READY",
        execute: async (q) => {
          bibleCalls++;
          if (!q.resume) {
            return {
              queryId: q.queryId, domain: "BIBLE", completeness: "PENDING_SCAN", pendingUnits: 1, exhausted: false,
              hits: [{ hitId: "b:1", domain: "BIBLE", sourceLabel: "LBLA", title: "GEN 1:1", snippet: "s1", isPrivate: true }],
            };
          }
          return {
            queryId: q.queryId, domain: "BIBLE", completeness: "COMPLETE", pendingUnits: 0, exhausted: true,
            hits: [
              { hitId: "b:1", domain: "BIBLE", sourceLabel: "LBLA", title: "GEN 1:1", snippet: "s1", isPrivate: true },
              { hitId: "b:2", domain: "BIBLE", sourceLabel: "NBLA", title: "GEN 1:1", snippet: "s2", isPrivate: true },
            ],
          };
        },
      },
      STUDY_COMMENTS: {
        availability: () => "READY",
        execute: async (q) => {
          studyCalls++;
          return {
            queryId: q.queryId, domain: "STUDY_COMMENTS", completeness: "COMPLETE", exhausted: true,
            hits: [
              { hitId: "c:jfb", domain: "STUDY_COMMENTS", sourceLabel: "JFB", title: "JFB GEN 1:1", snippet: "exacto", isPrivate: true },
              { hitId: "c:guz", domain: "STUDY_COMMENTS", sourceLabel: "David Guzik", title: "Guzik GEN 1", snippet: "cap", isPrivate: true },
            ],
          };
        },
      },
    },
  });
  let snap = null;
  await coord.openGuide(coord.resolveReference("ROM 8:28"), (s) => { snap = s; });
  assert.equal(bibleCalls, 2);
  assert.equal(studyCalls, 1);
  assert.equal(snap.sections.find((s) => s.sectionId === "bibles").totalCount, 2);
  assert.equal(snap.sections.find((s) => s.sectionId === "bibles").completeness, "COMPLETE");
  assert.equal(snap.sections.find((s) => s.sectionId === "comments_exact").totalCount, 1);
  assert.equal(snap.sections.find((s) => s.sectionId === "comments_chapter").totalCount, 1);
  assert.equal(snap.sections.find((s) => s.sectionId === "lxx").completeness, "NOT_APPLICABLE");
  assert.equal(snap.sections.find((s) => s.sectionId === "pilot_translations").completeness, "NOT_APPLICABLE");
});

test("SN-INV-03.06.2: getOrStartBibleRun permite reanudar (resume: true) con el mismo queryId", async () => {
  const src = fs.readFileSync(path.join(process.cwd(), "biblioteca-documental/buscador/providers/private-providers.js"), "utf8");
  assert.match(src, /if\s*\(!query\.resume\s*&&\s*query\.queryId\s*>\s*0\s*&&\s*sharedBibleQueryId\s*===\s*query\.queryId/);
});
