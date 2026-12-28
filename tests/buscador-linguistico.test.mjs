// SN-INV-02.03 · Pruebas del modelo lingüístico normalizado, MorphCodeRegistry (921 TEHMC + 1.644 TEGMC) y QueryParser v2.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

const { SearchLang, SearchMode } = await import(
  pathToFileURL(path.join(root, "biblioteca-documental/buscador/core/contracts.js")).href
);
const {
  MorphSystem,
  StrongMatchKind,
  createLinguisticToken,
  createStrongRef,
  createTranslitField,
  matchesFacetFilter,
} = await import(
  pathToFileURL(path.join(root, "biblioteca-documental/buscador/core/linguistic-model.js")).href
);
const {
  EXPECTED_MORPH_REVISION,
  MorphCodeRegistry,
} = await import(
  pathToFileURL(path.join(root, "biblioteca-documental/buscador/core/morph-registry.js")).href
);
const { parseQuery } = await import(
  pathToFileURL(path.join(root, "biblioteca-documental/buscador/core/query-parser.js")).href
);

const datasetPath = path.join(root, "biblioteca-documental/strong/datos/step-morfologia-es.json");
const dataset = JSON.parse(fs.readFileSync(datasetPath, "utf8"));
const registry = MorphCodeRegistry.fromDataset(dataset, true);

test("MorphCodeRegistry valida los 921 TEHMC + 1.644 TEGMC = 2.565 códigos reales", () => {
  assert.equal(registry.revision, EXPECTED_MORPH_REVISION);
  assert.equal(registry.hebrewCount, 921);
  assert.equal(registry.greekCount, 1644);
  assert.equal(registry.totalCount, 2565);

  const allCodes = [...Object.keys(dataset.entries.H), ...Object.keys(dataset.entries.G)];
  for (const code of allCodes) {
    assert.equal(registry.isKnownCode(code), true, `No reconocido en registry: ${code}`);
    const q = parseQuery(code, { morphRegistry: registry });
    assert.ok(q.modes.includes(SearchMode.MORPHOLOGICAL), `No detectado MORPHOLOGICAL: ${code}`);
    assert.ok(q.morphTerms.includes(code), `Falta en morphTerms: ${code}`);
  }
});

test("QueryParser v2 detecta códigos compactos y protege prosa española y SN-xxx", () => {
  for (const code of ["HRd", "HTd", "HVqrmsa", "HNcmsa", "Hc", "HC", "V-PAI-3S", "N-NSM", "V-2AAI-3S"]) {
    const qWith = parseQuery(code, { morphRegistry: registry });
    const qWithout = parseQuery(code);
    assert.ok(qWith.modes.includes(SearchMode.MORPHOLOGICAL), `withReg ${code}`);
    assert.ok(qWith.morphTerms.includes(code), `withReg term ${code}`);
    assert.ok(qWithout.modes.includes(SearchMode.MORPHOLOGICAL), `withoutReg ${code}`);
    assert.ok(qWithout.morphTerms.includes(code), `withoutReg term ${code}`);
  }

  assert.deepEqual(parseQuery("H:Ncmsa", { morphRegistry: registry }).morphTerms, ["H:Ncmsa"]);
  assert.deepEqual(parseQuery("G:N-NSM", { morphRegistry: registry }).morphTerms, ["G:N-NSM"]);
  assert.deepEqual(parseQuery("morf:aoristo", { morphRegistry: registry }).morphTerms, ["aoristo"]);

  for (const nonMorph of ["no", "y", "o", "con", "en", "de", "la", "SN-005", "SN-118.2", "no me dejes", "la ley no salva"]) {
    const q = parseQuery(nonMorph, { morphRegistry: registry });
    assert.equal(q.modes.includes(SearchMode.MORPHOLOGICAL), false, `Falso positivo: ${nonMorph}`);
    assert.deepEqual(q.morphTerms, [], `morphTerms no vacío: ${nonMorph}`);
  }

  const qBool = parseQuery("gracia Y No ley", { morphRegistry: registry });
  assert.equal(qBool.requireCompleteForBoolean, true);
  assert.equal(qBool.modes.includes(SearchMode.MORPHOLOGICAL), false);
});

test("Decodificación sensible a mayúsculas, compuestos TEHMC (/ vs //) y TEGMC (+ Gxxxx=...)", () => {
  assert.equal(registry.decode("Hc").facets["Forma"], "Consecutivo");
  assert.equal(registry.decode("HC").facets["Forma"], undefined);
  assert.equal(registry.decode("HVhaa").facets["Patrón verbal"], "Hiphil");
  assert.equal(registry.decode("HVHaa").facets["Patrón verbal"], "Hophal");

  const single = registry.decode("HRd/Ncmsa", { segments: ["ה", "ארץ"], form: "הָ/אָרֶץ" });
  assert.equal(single.system, MorphSystem.TEHMC);
  assert.equal(single.complete, true);
  assert.equal(single.aligned, true);
  assert.deepEqual(single.parts.map((p) => p.code), ["HRd", "HNcmsa"]);

  const dbl = registry.decode("HC/HRd//HNcmsa", { segments: ["ו", "ב", "ארץ"], form: "וְ/בַ//אָרֶץ" });
  assert.equal(dbl.system, MorphSystem.TEHMC);
  assert.equal(dbl.complete, true);
  assert.equal(dbl.aligned, false);
  assert.equal(dbl.parts.length, 3);
  assert.match(dbl.sourceSystemNote || "", /\/\//);

  const compG = registry.decode("V-PAI-3S + G1234=N-NSM");
  assert.equal(compG.system, MorphSystem.TEGMC);
  assert.equal(compG.complete, true);
  assert.equal(compG.aligned, false);
  assert.equal(compG.parts.length, 2);
  assert.equal(compG.parts[1].strong, "G1234");
  assert.equal(compG.parts[1].code, "N-NSM");
});

test("Robinson biunívoco vs sin_equivalencia_exacta y rasgos orientativos HE/ARC", () => {
  const robOk = registry.decode("N-NSM", { hintSystem: MorphSystem.ROBINSON });
  assert.equal(robOk.system, MorphSystem.ROBINSON);
  assert.equal(robOk.complete, true);
  assert.equal(robOk.unmappedReason, null);
  assert.equal(robOk.sourceSystemNote, "equivalencia_exacta_tegmc");
  assert.equal(robOk.facets["Caso"], "Nominativo");

  const robMiss = registry.decode("V-PAI-3S-ATT", { hintSystem: MorphSystem.ROBINSON });
  assert.equal(robMiss.system, MorphSystem.ROBINSON);
  assert.equal(robMiss.complete, false);
  assert.equal(robMiss.unmappedReason, "sin_equivalencia_exacta");
  assert.equal(parseQuery("V-PAI-3S-ATT", { morphRegistry: registry }).modes.includes(SearchMode.MORPHOLOGICAL), true);

  const lxxOs = registry.decode("N-NSM-OS", { hintSystem: MorphSystem.LXX_OS });
  assert.equal(lxxOs.system, MorphSystem.LXX_OS);
  assert.equal(lxxOs.complete, false);
  assert.equal(lxxOs.unmappedReason, "sin_equivalencia_exacta");

  const heVerb = registry.decode("HVqrmsa");
  assert.equal(heVerb.lang, SearchLang.HE);
  assert.equal(heVerb.isOrientative, true);
  const arcVerb = registry.decode("AVacc");
  assert.equal(arcVerb.lang, SearchLang.ARC);
  assert.equal(arcVerb.isOrientative, true);
  const arcNoun = registry.decode("ANcmsa");
  assert.equal(arcNoun.lang, SearchLang.ARC);
  assert.equal(arcNoun.isOrientative, false);
});

test("LinguisticToken preserva independencia documental, StrongRef y anti-colisión en facetas", () => {
  const heVerb = registry.decode("HVqrmsa");
  const heHiphil = registry.decode("HVhaa");
  const grcVerb = registry.decode("V-PAI-3S");
  const grcNoun = registry.decode("N-NSM");

  const tok = createLinguisticToken({
    surface: "\u05D1\u05B0\u05BC\u05E8\u05B5\u05D0\u05E9\u05C1\u05B4\u05D9\u05EA",
    lang: SearchLang.HE,
    strong: createStrongRef({ extended: ["H7225G"], original: ["H7225G"] }),
    transliteration: createTranslitField("bərēʾšîṯ", "STEP"),
    morphology: heVerb,
    provenance: { edition: "TAHOT", book: "GEN", chapter: 1, verse: 1, position: 1 },
  });
  assert.ok(tok.surface.includes("\u05B0"));
  assert.equal(tok.surfaceFolded, "בראשית");
  assert.equal(tok.lemma, null);
  assert.equal(tok.root, null);
  assert.equal(tok.strong.traditional.length, 0);
  assert.equal(tok.strong.matchKind, StrongMatchKind.EXTENDED);
  assert.equal(tok.provenance.edition, "TAHOT");

  assert.throws(() => createStrongRef({ traditional: [], extended: ["G559a"], matchKind: StrongMatchKind.EXACT }));

  assert.equal(matchesFacetFilter(heVerb, { axes: { voice: ["Activa"] } }), false);
  assert.equal(matchesFacetFilter(grcVerb, { axes: { voice: ["Activa"] } }), true);
  assert.equal(matchesFacetFilter(heVerb, { axes: { stem: ["Qal", "Hiphil"] } }), true);
  assert.equal(matchesFacetFilter(heHiphil, { axes: { stem: ["Qal", "Hiphil"] } }), true);
  assert.equal(matchesFacetFilter(grcVerb, { axes: { stem: ["Qal"] } }), false);
  assert.equal(
    matchesFacetFilter(grcVerb, {
      lang: SearchLang.GRC,
      axes: { pos: ["Verbo"], tense: ["Presente", "Aoristo"], voice: ["Activa"], mood: ["Indicativo"] },
    }),
    true
  );
  assert.equal(
    matchesFacetFilter(grcNoun, { lang: SearchLang.GRC, axes: { pos: ["Verbo"] } }),
    false
  );
});
