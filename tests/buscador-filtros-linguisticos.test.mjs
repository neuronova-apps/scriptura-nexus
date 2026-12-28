import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

import {
  extractHistoricalRootFromLexAdditional,
  groupLemmaInflectedForms,
  hasActiveLinguisticFilters,
  tokenMatchesLinguisticFilters,
} from "../biblioteca-documental/buscador/core/linguistic-research.js";
import { MorphCodeRegistry } from "../biblioteca-documental/buscador/core/morph-registry.js";
import { parseQuery } from "../biblioteca-documental/buscador/core/query-parser.js";
import { SearchLang } from "../biblioteca-documental/buscador/core/contracts.js";
import { normalize } from "../biblioteca-documental/buscador/core/normalizer.js";
import { querySig } from "../biblioteca-documental/buscador/providers/private-content-providers.js";

const morphJson = JSON.parse(
  fs.readFileSync(path.resolve("biblioteca-documental/strong/datos/step-morfologia-es.json"), "utf8")
);
const morphRegistry = MorphCodeRegistry.fromDataset(morphJson, true);

test("extractHistoricalRootFromLexAdditional sigue evidencia real LBLA sin inventar raíces", () => {
  assert.equal(extractHistoricalRootFromLexAdditional("יוֹסֵף יסף", "יוֹסֵף", SearchLang.HE), normalize("יסף", SearchLang.HE, false, true));
  assert.equal(extractHistoricalRootFromLexAdditional("כֹּל כלל", "כֹּל", SearchLang.HE), normalize("כלל", SearchLang.HE, false, true));
  assert.equal(extractHistoricalRootFromLexAdditional("מִן מנה", "מִן", SearchLang.HE), normalize("מנה", SearchLang.HE, false, true));
  assert.equal(extractHistoricalRootFromLexAdditional("מלך", "מַלְכוּ", SearchLang.ARC), normalize("מלך", SearchLang.ARC, false, true));
  assert.equal(extractHistoricalRootFromLexAdditional("γινομαι", "γένεσις", SearchLang.GRC), normalize("γινομαι", SearchLang.GRC, false, true));
  assert.equal(extractHistoricalRootFromLexAdditional("γινομαι", "γεννάω", SearchLang.GRC), normalize("γινομαι", SearchLang.GRC, false, true));
  // Conservador: variantes consonánticas/sin diacríticos del MISMO lema -> null
  assert.equal(extractHistoricalRootFromLexAdditional("βιβλος", "βίβλος", SearchLang.GRC), null);
  assert.equal(extractHistoricalRootFromLexAdditional("ו", "וְ", SearchLang.HE), null);
  assert.equal(extractHistoricalRootFromLexAdditional("קדם", "קֳדָם", SearchLang.ARC), null);
});

test("tokenMatchesLinguisticFilters exige coincidencia en el mismo token y aplica anti-colisión", () => {
  const tokGrk = {
    surface_nfc: "λόγου",
    lemma: "λόγος",
    strong_trad: "G3056",
    morph: "N-GSM",
  };
  assert.equal(
    tokenMatchesLinguisticFilters(
      tokGrk,
      { strongCodes: ["G3056"], lemmas: ["λόγος"], morphAxes: { Caso: ["Genitivo"], Número: ["Singular"] } },
      { lang: SearchLang.GRC, morphRegistry }
    ),
    true
  );
  // Strong exacto: G559 no debe coincidir con G5590
  assert.equal(
    tokenMatchesLinguisticFilters(
      { surface_nfc: "ψυχῆς", lemma: "ψυχή", strong_trad: "G5590", morph: "N-GSF" },
      { strongCodes: ["G559"] },
      { lang: SearchLang.GRC, morphRegistry }
    ),
    false
  );
  // Anti-colisión: Patrón verbal semítico jamás coincide con griego; Voz griega jamás con hebreo
  assert.equal(
    tokenMatchesLinguisticFilters(
      tokGrk,
      { morphAxes: { "Patrón verbal": ["Qal"] } },
      { lang: SearchLang.GRC, morphRegistry }
    ),
    false
  );
  assert.equal(
    tokenMatchesLinguisticFilters(
      { surface_nfc: "וַיֹּאמֶר", lemma: "אמר", strong_trad: "H559", morph: "HVqrmsa" },
      { morphAxes: { Voz: ["Activa"] } },
      { lang: SearchLang.HE, morphRegistry }
    ),
    false
  );
  assert.equal(
    tokenMatchesLinguisticFilters(
      { surface_nfc: "יִקַּח", lemma: "יוֹסֵף", lexicalAdditional: "יוֹסֵף יסף" },
      { roots: ["יסף"] },
      { lang: SearchLang.HE, morphRegistry }
    ),
    true
  );
});

test("groupLemmaInflectedForms agrupa preservando Unicode NFC y conteos", () => {
  const recs = [
    { form: "λόγον", lemma: "λόγος", ref: "GEN.1.1" },
    { form: "λόγος", lemma: "λόγος", ref: "GEN.1.2" },
    { form: "λόγον", lemma: "λόγος", ref: "GEN.1.3" },
    { form: "λόγου", lemma: "λόγος", ref: "GEN.1.4" },
    { form: "ἀρχῇ", lemma: "ἀρχή", ref: "GEN.1.1" },
  ];
  const groups = groupLemmaInflectedForms(recs, "λόγος", SearchLang.GRC);
  assert.equal(groups.length, 3);
  assert.equal(groups[0].form, "λόγον");
  assert.equal(groups[0].count, 2);
  assert.deepEqual(groups[0].sampleRefs, ["GEN.1.1", "GEN.1.3"]);
});

test("parseQuery y querySig soportan consultas exclusivamente por filtros lingüísticos", () => {
  const filters = {
    language: SearchLang.GRC,
    editions: ["GRK_OT_PLUS"],
    lemmas: ["λόγος"],
    strongCodes: ["G3056"],
    morphAxes: { Caso: ["Genitivo"] },
  };
  assert.equal(hasActiveLinguisticFilters(filters), true);
  const q = parseQuery("", { filters, morphRegistry });
  assert.deepEqual(q.warnings, []);
  assert.ok(q.strongCodes.includes("G3056"));
  assert.ok(q.modes.includes("LEXICAL"));
  assert.ok(q.modes.includes("MORPHOLOGICAL"));

  const sig1 = querySig(q);
  const sig2 = querySig(parseQuery("", { filters: { ...filters, morphAxes: { Caso: ["Dativo"] } }, morphRegistry }));
  assert.notEqual(sig1, sig2);

  // Prefijos inline en la barra de búsqueda
  const qp = parseQuery("lema:λόγος raiz:γινομαι", { morphRegistry });
  assert.equal(qp.parsedTokens.length, 2);
  assert.ok(qp.modes.includes("LEXICAL"));
});

test("buscador/index.html conserva CSP estricta y expone filtros lingüísticos desplegables", () => {
  const html = fs.readFileSync(path.resolve("biblioteca-documental/buscador/index.html"), "utf8");
  assert.match(html, /Content-Security-Policy/i);
  assert.doesNotMatch(html, /unsafe-inline/i);
  for (const id of [
    "lingFiltersPanel", "editionFilter", "lemmaFilter", "formFilter", "rootFilter", "strongFilter",
    "facetPos", "facetGender", "facetNumber", "facetPerson",
    "facetCase", "facetTense", "facetMood", "facetVoice",
    "facetStem", "facetState", "lemmaFormsBtn", "clearLingBtn", "lemmaFormsBox",
  ]) {
    assert.ok(html.includes(`id="${id}"`), `Falta id="${id}" en buscador/index.html`);
  }
});
