// SN-INV-04.02–04.04 · Pruebas del motor WordGuide (SN Web): contratos, remisiones, anomalías,
// subcódigos dStrong, arameo/hebreo, raíces documentadas, paginación, caché, cancelación y revocación.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { MorphCodeRegistry } from "../biblioteca-documental/buscador/core/morph-registry.js";
import {
  WordCrossRefKind,
  WordQueryKind,
  WordRelationLayer,
  detectWordAnomalies,
  extractStrongCrossRefs,
  parseWordQuery,
} from "../biblioteca-documental/buscador/word/word-contracts.js";
import { WordGuideCoordinator } from "../biblioteca-documental/buscador/word/word-guide-coordinator.js";

function loadRealMorphRegistry() {
  const raw = fs.readFileSync(path.join(process.cwd(), "biblioteca-documental/strong/datos/step-morfologia-es.json"), "utf8");
  return MorphCodeRegistry.fromDataset(JSON.parse(raw), true);
}

test("parseWordQuery reconoce Strong base/subcódigo, prefijos, lemas, transliteración y términos ES", () => {
  const h = parseWordQuery("H02617");
  assert.equal(h.kind, WordQueryKind.STRONG_EXACT);
  assert.equal(h.baseStrong, "H2617");
  assert.equal(h.isRtl, true);

  const g = parseWordQuery("G4151g");
  assert.equal(g.kind, WordQueryKind.STRONG_SUBCODE);
  assert.equal(g.baseStrong, "G4151");
  assert.equal(g.subcodeStrong, "G4151g");
  assert.equal(g.isRtl, false);

  assert.equal(parseWordQuery("raíz: ברך").kind, WordQueryKind.ROOT_DOCUMENTED);
  assert.equal(parseWordQuery("lema: λόγος").kind, WordQueryKind.LEMMA);
  assert.equal(parseWordQuery("forma: ἀγάπην").kind, WordQueryKind.INFLECTED_FORM);
  assert.equal(parseWordQuery("translit: chesed").kind, WordQueryKind.TRANSLITERATION);
  assert.equal(parseWordQuery("misericordia").kind, WordQueryKind.SPANISH_TERM);
  assert.equal(parseWordQuery("   "), null);
});

test("extractStrongCrossRefs y detectWordAnomalies preservan remisiones y anomalías reales", () => {
  const xrArc = extractStrongCrossRefs("!ּור rúakj (cald.); corresp. a7307 :—espíritu, viento.", "H7308", "Strong ES");
  assert.ok(xrArc.some((x) => x.kind === WordCrossRefKind.ARAMAIC_HEBREW_CORRESP && x.targetCode === "H7307"));

  const xrHes = extractStrongCrossRefs("kjésed; de 2616; bondad", "H2617", "Strong ES");
  assert.ok(xrHes.some((x) => x.kind === WordCrossRefKind.DERIVATION_FROM && x.targetCode === "H2616"));

  const xrLog = extractStrongCrossRefs("lógos; de 3004; algo dicho", "G3056", "Strong ES");
  assert.ok(xrLog.some((x) => x.kind === WordCrossRefKind.DERIVATION_FROM && x.targetCode === "G3004"));

  const anom = detectWordAnomalies("!ּור rúakj (cald.)", "Strong ES", { lemmaOriginal: "ַ", hasLemmaReview: true });
  assert.ok(anom.some((a) => a.code === "PDF_RTL_ARTIFACT"));
  assert.ok(anom.some((a) => a.code === "LEMMA_REVIEW_NORMALIZED"));
  assert.equal(detectWordAnomalies("agápe; de 25; amor", "Strong ES").length, 0);
});

test("WordGuideCoordinator cubre las 5 palabras (H2617, H7307, G26, G3056, G4151), subcódigos, morfología real, paginación y revocación", async () => {
  const morphReg = loadRealMorphRegistry();
  const sampleByCode = {
    H2617: [
      ...Array.from({ length: 28 }, (_, i) => ({
        editionId: "TAHOT", coordinate: `PSA.${i + 1}.1`, lang: "HE", surfaceForm: "חֶסֶד",
        baseStrong: "H2617", rawStrongCode: "H2617a", morphCode: "HNcmsa", morphSystem: "ETCBC_OSHB",
        glossEn: "covenant loyalty", rootCodeOrText: "H2617A", rootSource: "TAHOT",
      })),
      { editionId: "TAHOT", coordinate: "LEV.20.17", lang: "HE", surfaceForm: "חֶסֶד", baseStrong: "H2617", rawStrongCode: "H2617b", morphCode: "HNcmsa", morphSystem: "ETCBC_OSHB", glossEn: "reproach" },
    ],
    H7307: [
      { editionId: "TAHOT", coordinate: "GEN.1.2", lang: "HE", surfaceForm: "רוּחַ", baseStrong: "H7307", rawStrongCode: "H7307g", morphCode: "HNcfsc", morphSystem: "ETCBC_OSHB", glossEn: "Spirit" },
      { editionId: "TAHOT", coordinate: "DAN.2.35", lang: "ARC", surfaceForm: "רוּחָא", baseStrong: "H7308", rawStrongCode: "H7308", morphCode: "ANcbsd", morphSystem: "ETCBC_OSHB", glossEn: "wind", isAramaic: true },
    ],
    G26: [
      { editionId: "TAGNT", coordinate: "1JN.4.8", lang: "GRC", surfaceForm: "ἀγάπη", baseStrong: "G26", rawStrongCode: "G26", morphCode: "N-NSF", morphSystem: "TAGNT_Tauber_Robinson", glossEs: "amor", glossEn: "love" },
    ],
    G3056: [
      { editionId: "TAGNT", coordinate: "JHN.1.1", lang: "GRC", surfaceForm: "λόγος", baseStrong: "G3056", rawStrongCode: "G3056", morphCode: "N-NSM", morphSystem: "TAGNT_Tauber_Robinson", glossEs: "palabra", glossEn: "word" },
      { editionId: "LXX_V3", coordinate: "GEN.15.1", lang: "GRC", surfaceForm: "ρημα", baseStrong: "G3056", rawStrongCode: "G3056", morphCode: "N-NSN", morphSystem: "OpenScriptorium", glossEs: "palabra", strongLemmaMismatch: true },
    ],
    G4151: [
      { editionId: "TAGNT", coordinate: "ROM.8.9", lang: "GRC", surfaceForm: "πνεῦμα", baseStrong: "G4151", rawStrongCode: "G4151g", morphCode: "N-NSN", morphSystem: "TAGNT_Tauber_Robinson", glossEs: "espíritu", glossEn: "Spirit" },
      { editionId: "TAGNT", coordinate: "JHN.3.8", lang: "GRC", surfaceForm: "πνεῦμα", baseStrong: "G4151", rawStrongCode: "G4151h", morphCode: "N-NSN", morphSystem: "TAGNT_Tauber_Robinson", glossEs: "viento", glossEn: "wind" },
    ],
  };

  const coord = new WordGuideCoordinator({
    morphRegistry: morphReg,
    sources: {
      loadDefinitions: async (q) => [
        { sourceId: "strong-es", sourceLabel: "Strong ES", code: q.baseStrong, lemma: "lema", lang: q.lang, definitionText: q.baseStrong === "H7307" ? "!ּור rúakj; de 7306" : "def", crossRefs: extractStrongCrossRefs(q.baseStrong === "H2617" ? "de 2616" : "", q.baseStrong), anomalies: detectWordAnomalies(q.baseStrong === "H7307" ? "!ּור rúakj" : "def"), isPrivate: true },
        { sourceId: "strong-classic", sourceLabel: "Strong clásico", code: q.baseStrong, lemma: "lema", lang: "EN", definitionText: "classic def", isPrivate: false },
      ],
      loadUsageTokens: async (q) => sampleByCode[q.baseStrong] || [],
      loadDictionaryItems: async () => [{ itemId: "d:1", sectionId: "dictionary_related", domain: "DICTIONARY", layer: WordRelationLayer.INDIRECT_REFERENCE, sourceLabel: "Lexham", title: "Amor", snippet: "Tema", isPrivate: true }],
      loadLiteratureItems: async () => [{ itemId: "r:1", sectionId: "literature_and_research", domain: "RESEARCH", layer: WordRelationLayer.THEMATIC_DOCUMENTED, sourceLabel: "SN-research", title: "SN-001", snippet: "Mención", isPrivate: false }],
    },
  });

  const sH2617 = await coord.openGuide(coord.resolveQuery("H2617"));
  assert.equal(sH2617.sections.length, 7);
  assert.deepEqual(sH2617.usageSummary.senseSplits.map((x) => x.subcode).sort(), ["H2617a", "H2617b"]);
  assert.match(sH2617.sections.find((s) => s.sectionId === "translations_glosses").warning || "", /inglés/i);
  const occ = sH2617.sections.find((s) => s.sectionId === "occurrences");
  assert.equal(occ.loadedCount, 25);
  assert.equal(occ.totalCount, 29);
  assert.equal(coord.loadMore("occurrences", 25, 25).loadedCount, 29);

  const sH7307 = await coord.openGuide(coord.resolveQuery("H7307"));
  assert.equal(sH7307.usageSummary.aramaicTokenCount, 1);
  assert.ok(sH7307.anomalies.some((a) => a.code === "PDF_RTL_ARTIFACT"));

  const sG3056 = await coord.openGuide(coord.resolveQuery("G3056"));
  assert.ok(sG3056.anomalies.some((a) => a.code === "LXX_STRONG_LEMMA_MISMATCH"));

  const sG4151 = await coord.openGuide(coord.resolveQuery("G4151"));
  assert.deepEqual(sG4151.usageSummary.senseSplits.map((x) => x.subcode).sort(), ["G4151g", "G4151h"]);

  const sG26 = await coord.openGuide(coord.resolveQuery("G26"));
  assert.equal(sG26.usageSummary.spanishGlosses[0].text, "amor");

  const anchor = coord.buildReturnAnchor("occurrences", 120, ["definitions"], "TAGNT", "1JN.4.8");
  assert.equal(anchor.scrollOffset, 120);
  const cached = await coord.openGuide(coord.resolveQuery("G26"));
  assert.equal(cached.elapsedMs, 0);

  const removed = coord.revokePrivateAccess();
  assert.ok(removed > 0);
  assert.equal(coord.loadMore("definitions", 0, 25).items.length, 1);
  assert.equal(coord.loadMore("literature_and_research", 0, 25).items.length, 1);
});

test("WordGuideCoordinator respeta cancelación cooperativa", async () => {
  const coord = new WordGuideCoordinator({
    sources: {
      loadDefinitions: async (_q, signal) => {
        await new Promise((r) => setTimeout(r, 40));
        return signal.aborted ? [] : [{ sourceId: "s", sourceLabel: "S", code: "G26", lang: "GRC", definitionText: "x" }];
      },
    },
  });
  const p = coord.openGuide(coord.resolveQuery("G26"));
  coord.cancelCurrent();
  const res = await p;
  assert.equal(res, null);
});

test("SN-INV-04.05: palabra.html preserva CSP estricta, A+/A−, tema, RTL/LTR y enlaces de entrada", () => {
  const html = fs.readFileSync(path.join(process.cwd(), "biblioteca-documental/buscador/palabra.html"), "utf8");
  const css = fs.readFileSync(path.join(process.cwd(), "biblioteca-documental/buscador/word/word-guide.css"), "utf8");
  const ui = fs.readFileSync(path.join(process.cwd(), "biblioteca-documental/buscador/word/word-guide-ui.js"), "utf8");
  const idxHtml = fs.readFileSync(path.join(process.cwd(), "biblioteca-documental/buscador/index.html"), "utf8");
  const pgHtml = fs.readFileSync(path.join(process.cwd(), "biblioteca-documental/buscador/pasaje.html"), "utf8");
  const pgUi = fs.readFileSync(path.join(process.cwd(), "biblioteca-documental/buscador/passage/passage-guide-ui.js"), "utf8");
  const stHtml = fs.readFileSync(path.join(process.cwd(), "biblioteca-documental/strong/index.html"), "utf8");

  assert.match(html, /Content-Security-Policy[^>]*default-src 'none'/);
  assert.match(html, /id="wgFontDown"/);
  assert.match(html, /id="wgFontUp"/);
  assert.match(html, /id="wgThemeToggle"/);
  for (const w of ["H2617", "H7307", "H7308", "G26", "G3056", "G4151"]) {
    assert.match(html, new RegExp(`data-word="${w}"`));
  }
  assert.match(css, /\[dir="rtl"\]/);
  assert.match(css, /\[dir="ltr"\]\[lang="grc"\]/);
  assert.match(ui, /sessionStorage\.setItem/);
  assert.match(ui, /revokePrivateAccess/);
  assert.match(idxHtml, /href="palabra\.html"/);
  assert.match(pgHtml, /href="palabra\.html"/);
  assert.match(pgUi, /palabra\.html\?q=/);
  assert.match(stHtml, /buscador\/palabra\.html/);
});
