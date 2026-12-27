// SN-INV-01.08 · Pruebas unitarias y de integridad para el buscador federado de SN Web.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

const {
  BooleanEvaluationState,
  ExclusiveIndexBuilder,
  ProviderAvailability,
  ResultCompleteness,
  SearchDomain,
  SearchLang,
  createBatch,
  createHit,
} = await import(pathToFileURL(path.join(root, "biblioteca-documental/buscador/core/contracts.js")).href);

const {
  canonicalizeStrongCode,
  detectLanguage,
  normalize,
  strongTokenMatch,
} = await import(pathToFileURL(path.join(root, "biblioteca-documental/buscador/core/normalizer.js")).href);

const {
  CANON_BOOKS,
  evalAst,
  formatBibleRef,
  parseQuery,
} = await import(pathToFileURL(path.join(root, "biblioteca-documental/buscador/core/query-parser.js")).href);

const {
  FederatedSearchCoordinator,
} = await import(pathToFileURL(path.join(root, "biblioteca-documental/buscador/core/coordinator.js")).href);

test("normalizador preserva distinción n vs ñ en español", () => {
  const ano = normalize("ano", SearchLang.ES, false);
  const anio = normalize("año", SearchLang.ES, false);
  assert.notEqual(ano, anio);
  assert.equal(normalize("AÑO", SearchLang.ES, false), anio);
  assert.equal(normalize("Niño", SearchLang.ES, false), normalize("niño", SearchLang.ES, false));
  assert.notEqual(normalize("Niño", SearchLang.ES, false), normalize("nino", SearchLang.ES, false));
  assert.equal(normalize("comunión", SearchLang.ES, false), normalize("comunion", SearchLang.ES, false));
  assert.notEqual(normalize("comunión", SearchLang.ES, true), normalize("comunion", SearchLang.ES, true));
});

test("normalizador maneja hebreo, griego, transliteración y Strong", () => {
  assert.equal(detectLanguage("בְּרֵאשִׁית"), SearchLang.HE);
  assert.equal(detectLanguage("ἀγάπη"), SearchLang.GRC);
  assert.equal(normalize("בְּרֵאשִׁית", SearchLang.HE, false), normalize("בראשית", SearchLang.HE, false));
  assert.equal(normalize("λόγος", SearchLang.GRC, false), normalize("λογοσ", SearchLang.GRC, false));
  assert.equal(canonicalizeStrongCode("g0559"), "G559");
  assert.equal(canonicalizeStrongCode("H0050"), "H50");
  assert.equal(strongTokenMatch("from G559 and G20", "G559"), true);
  assert.equal(strongTokenMatch("from G559 and G20", "G55"), false);
  assert.equal(strongTokenMatch("from H500", "H50"), false);
});

test("parser reconoce 66 libros, rangos, frases, Strong y booleanos seguros frente a teclado", () => {
  assert.equal(CANON_BOOKS.length, 66);

  const qRef = parseQuery("1 Juan 2:15-17");
  assert.equal(qRef.bibleRefs.length, 1);
  assert.equal(qRef.bibleRefs[0].bookId, "1JN");
  assert.equal(qRef.bibleRefs[0].chapter, 2);
  assert.equal(qRef.bibleRefs[0].verseStart, 15);
  assert.equal(qRef.bibleRefs[0].verseEnd, 17);
  assert.equal(formatBibleRef(qRef.bibleRefs[0]), "1 Juan 2:15–17");

  const qStrong = parseQuery("G559");
  assert.deepEqual(qStrong.strongCodes, ["G559"]);

  const qBool1 = parseQuery("gracia Y NO ley");
  assert.equal(qBool1.requireCompleteForBoolean, true);
  assert.equal(evalAst(qBool1.booleanAst, (l) => "gracia y fe".includes(l.normalized)), true);
  assert.equal(evalAst(qBool1.booleanAst, (l) => "gracia y ley".includes(l.normalized)), false);

  const qBool2 = parseQuery("gracia Y No ley");
  assert.equal(qBool2.requireCompleteForBoolean, true);
  assert.equal(evalAst(qBool2.booleanAst, (l) => "gracia pura".includes(l.normalized)), true);
  assert.equal(evalAst(qBool2.booleanAst, (l) => "gracia ley".includes(l.normalized)), false);

  const qPhrase = parseQuery('"no me dejes"');
  assert.equal(qPhrase.requireCompleteForBoolean, false);

  const qStudyId = parseQuery("SN-005");
  assert.deepEqual(qStudyId.morphTerms, []);
  assert.equal(qStudyId.parsedTokens[0].type, "TERM");
  assert.equal(qStudyId.parsedTokens[0].normalized, "sn-005");
});

test("ExclusiveIndexBuilder evita carreras concurrentes y rechaza índices corruptos", async () => {
  const builder = new ExclusiveIndexBuilder();
  let calls = 0;
  const [a, b, c] = await Promise.all([
    builder.getOrBuild("k:1", async () => {
      calls++;
      await new Promise((r) => setTimeout(r, 25));
      return { ok: true, count: 10 };
    }, (v) => v?.count === 10),
    builder.getOrBuild("k:1", async () => { calls++; return { ok: true, count: 10 }; }, (v) => v?.count === 10),
    builder.getOrBuild("k:1", async () => { calls++; return { ok: true, count: 10 }; }, (v) => v?.count === 10),
  ]);
  assert.equal(calls, 1);
  assert.equal(a, b);
  assert.equal(b, c);

  await assert.rejects(
    () => builder.getOrBuild("k:bad", async () => ({ count: 0 }), (v) => v.count > 0),
    /inválido/i
  );
  assert.equal(builder.has("k:bad"), false);

  builder.deleteByPrefix("k:");
  assert.equal(builder.has("k:1"), false);
});

function mockProvider({ domain, scope = "public", priority = 1, availability = ProviderAvailability.READY, execute }) {
  let cleared = 0;
  return {
    domain,
    displayName: domain,
    scope,
    priority,
    availability: () => availability,
    clearCaches: () => { cleared++; },
    get clearedCount() { return cleared; },
    execute,
  };
}

test("coordinador: entrega progresiva, dedup, aislamiento de errores y purga privada", async () => {
  const pFast = mockProvider({
    domain: SearchDomain.STRONG,
    priority: 1,
    execute: async (q) => createBatch({
      queryId: q.queryId,
      domain: SearchDomain.STRONG,
      hits: [
        createHit({ hitId: "dup:1", domain: SearchDomain.STRONG, title: "G559", snippet: "Apeles", score: 0.9, strongCodes: ["G559"], matchReasons: ["exact_code"] }),
      ],
      totalEstimated: 1,
      completeness: ResultCompleteness.COMPLETE,
      exhausted: true,
    }),
  });
  const pErr = mockProvider({
    domain: SearchDomain.HECHOS,
    priority: 1,
    execute: async () => { throw new Error("fallo simulado"); },
  });
  const pPriv = mockProvider({
    domain: SearchDomain.BIBLE,
    scope: "private",
    priority: 1,
    execute: async (q) => createBatch({
      queryId: q.queryId,
      domain: SearchDomain.BIBLE,
      hits: [
        createHit({ hitId: "priv:1", domain: SearchDomain.BIBLE, title: "Rom 16:10", snippet: "texto privado", score: 0.95, isPrivate: true }),
      ],
      totalEstimated: 1,
      completeness: ResultCompleteness.COMPLETE,
      exhausted: true,
    }),
  });
  const coord = new FederatedSearchCoordinator([pFast, pErr, pPriv]);
  let finalSnap = null;
  await new Promise((resolve) => {
    coord.search("G559", { includePrivate: true, timeoutMs: 3000 }, (snap) => {
      finalSnap = snap;
      if (snap.isFinished) resolve();
    });
  });
  assert.equal(finalSnap.hits.length, 2);
  assert.equal(finalSnap.batches[SearchDomain.HECHOS].completeness, ResultCompleteness.ERROR);
  assert.equal(finalSnap.isTimedOut, false);
  assert.equal(finalSnap.isCancelled, false);

  const purged = coord.revokePrivateAccess();
  assert.equal(purged, 1);
  assert.equal(pPriv.clearedCount, 1);
  assert.equal(coord.session.latestSnapshot.hits.some((h) => h.isPrivate), false);
});

test("coordinador distingue timeout de cancelación y marca booleano incompleto", async () => {
  const pSlow = mockProvider({
    domain: SearchDomain.RESEARCH,
    execute: (q, signal) => new Promise((resolve, reject) => {
      const t = setTimeout(() => resolve(createBatch({ queryId: q.queryId, domain: SearchDomain.RESEARCH })), 500);
      signal.addEventListener("abort", () => {
        clearTimeout(t);
        reject(Object.assign(new Error("abort"), { name: "AbortError" }));
      });
    }),
  });
  const coord = new FederatedSearchCoordinator([pSlow]);
  let timedSnap = null;
  await new Promise((resolve) => {
    coord.search("gracia Y NO ley", { includePrivate: false, timeoutMs: 60 }, (snap) => {
      timedSnap = snap;
      if (snap.isFinished) resolve();
    });
  });
  assert.equal(timedSnap.isTimedOut, true);
  assert.equal(timedSnap.isCancelled, false);
  assert.equal(timedSnap.booleanIntegrityOk, false);
  assert.equal(timedSnap.booleanState, BooleanEvaluationState.PENDING_PROCESSING);

  let cancelSnap = null;
  await new Promise((resolve) => {
    coord.search("pacto", { includePrivate: false, timeoutMs: 5000 }, (snap) => {
      cancelSnap = snap;
      if (snap.isFinished) resolve();
    });
    setTimeout(() => coord.cancelCurrent(), 25);
  });
  assert.equal(cancelSnap.isCancelled, true);
  assert.equal(cancelSnap.isTimedOut, false);
});

test("integridad de datos reales públicos y CSP estricto en buscador/index.html", async () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, "biblioteca-documental/strong/datos/manifest.json"), "utf8"));
  assert.equal(manifest.counts.H, 8674);
  assert.equal(manifest.counts.G, 5523);
  let totalEntries = 0;
  let foundG559 = false;
  let foundH50 = false;
  for (const f of manifest.files) {
    const obj = JSON.parse(fs.readFileSync(path.join(root, "biblioteca-documental/strong/datos", f.file), "utf8"));
    const keys = Object.keys(obj);
    assert.equal(keys.length, f.count, f.file);
    totalEntries += keys.length;
    if ("G559" in obj) foundG559 = true;
    if ("H50" in obj) foundH50 = true;
  }
  assert.equal(totalEntries, 14197);
  assert.equal(foundG559, true);
  assert.equal(foundH50, true);

  const refMod = await import(pathToFileURL(path.join(root, "estudios/referencias.js")).href);
  assert.equal(refMod.books.length, 66);
  assert.ok(refMod.references.length >= 396);

  const eqList = JSON.parse(fs.readFileSync(path.join(root, "estudios/equivalencias.json"), "utf8"));
  assert.equal(eqList.length, 118);
  assert.ok(eqList.every((e) => typeof e.current === "string" && e.current.startsWith("SN-")));

  const rootHtml = fs.readFileSync(path.join(root, "index.html"), "utf8");
  assert.equal((rootHtml.match(/<article class="study"/g) || []).length, 118);
  // SN-INV-01.08.3: enlace público al buscador integral habilitado en la portada
  assert.equal(rootHtml.includes('href="biblioteca-documental/buscador/"'), true);

  const hechosHtml = fs.readFileSync(path.join(root, "recursos/hechos-expansion-cristiana/index.html"), "utf8");
  assert.ok(hechosHtml.includes('id="exp-sections"'));

  const buscadorHtml = fs.readFileSync(path.join(root, "biblioteca-documental/buscador/index.html"), "utf8");
  assert.match(buscadorHtml, /Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'"/);
  assert.doesNotMatch(buscadorHtml, /<script(?![^>]*\bsrc=)[^>]*>/i);
  assert.doesNotMatch(buscadorHtml, /<style\b/i);
  assert.match(buscadorHtml, /autocorrect="off"/);
});
