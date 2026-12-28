// SN-INV-04.02–04.03 · Contratos comunes de la guía de investigación por palabra bíblica (SN Web).
// Espejo exacto de `WordContracts.kt` (Android). Cero dependencias externas, cero índices nuevos.
import { SearchLang } from "../core/contracts.js?v=0306-1";
import { detectLanguage, normalize } from "../core/normalizer.js?v=0306-1";

export const WordQueryKind = Object.freeze({
  STRONG_EXACT: "STRONG_EXACT",
  STRONG_SUBCODE: "STRONG_SUBCODE",
  LEMMA: "LEMMA",
  INFLECTED_FORM: "INFLECTED_FORM",
  ROOT_DOCUMENTED: "ROOT_DOCUMENTED",
  TRANSLITERATION: "TRANSLITERATION",
  SPANISH_TERM: "SPANISH_TERM",
});

export const WordRelationLayer = Object.freeze({
  DIRECT_LEXICAL: "DIRECT_LEXICAL",
  CONTEXTUAL_USAGE: "CONTEXTUAL_USAGE",
  INDIRECT_REFERENCE: "INDIRECT_REFERENCE",
  THEMATIC_DOCUMENTED: "THEMATIC_DOCUMENTED",
});

export const WordCrossRefKind = Object.freeze({
  ARAMAIC_HEBREW_CORRESP: "ARAMAIC_HEBREW_CORRESP",
  DERIVATION_FROM: "DERIVATION_FROM",
  SUBCODE_SENSE: "SUBCODE_SENSE",
  SEE_ALSO: "SEE_ALSO",
});

export const WORD_SECTION_SPECS = Object.freeze([
  { sectionId: "definitions", title: "Definiciones léxicas y remisiones", layer: WordRelationLayer.DIRECT_LEXICAL, order: 1 },
  { sectionId: "senses_and_roots", title: "Subcódigos, ediciones y raíces documentadas", layer: WordRelationLayer.DIRECT_LEXICAL, order: 2 },
  { sectionId: "forms_and_morphology", title: "Formas flexionadas y morfología", layer: WordRelationLayer.CONTEXTUAL_USAGE, order: 3 },
  { sectionId: "translations_glosses", title: "Traducciones y glosas contextuales", layer: WordRelationLayer.CONTEXTUAL_USAGE, order: 4 },
  { sectionId: "occurrences", title: "Ocurrencias por edición", layer: WordRelationLayer.CONTEXTUAL_USAGE, order: 5 },
  { sectionId: "dictionary_related", title: "Diccionario bíblico relacionado", layer: WordRelationLayer.INDIRECT_REFERENCE, order: 6 },
  { sectionId: "literature_and_research", title: "Documentos, historia, comentarios e investigaciones SN", layer: WordRelationLayer.THEMATIC_DOCUMENTED, order: 7 },
]);

const STRONG_SUB_RE = /^([HG])0*([1-9]\d{0,3})([a-z])$/i;
const STRONG_BASE_RE = /^([HG])0*([1-9]\d{0,3})$/i;
const ROOT_PREFIX_RE = /^(?:raiz|raíz|root)\s*:\s*(.+)$/i;
const LEMMA_PREFIX_RE = /^(?:lema|lemma)\s*:\s*(.+)$/i;
const FORM_PREFIX_RE = /^(?:forma|form)\s*:\s*(.+)$/i;
const TRANSLIT_PREFIX_RE = /^(?:translit|tr)\s*:\s*(.+)$/i;
const CORRESP_RE = /corresp\.?\s*a\s*([HG]?)\s*0*([1-9]\d{0,3})([a-z]?)/gi;
const DERIV_RE = /(?:^|[;\s(])(?:de|from)\s+([HG]?)\s*0*([1-9]\d{0,3})([a-z]?)(?=$|[\s;,.)])/gi;
const PDF_BANG_REVERSAL_RE = /![\u0591-\u05C7\u05D0-\u05EA]+/;

export function parseWordQuery(rawInput, queryId = 0, pageSize = 25) {
  const raw = String(rawInput || "").trim();
  if (!raw) return null;

  let m = STRONG_SUB_RE.exec(raw);
  if (m) {
    const fam = m[1].toUpperCase();
    const base = `${fam}${m[2]}`;
    const sub = `${base}${m[3].toLowerCase()}`;
    return Object.freeze({
      queryId, rawInput: raw, kind: WordQueryKind.STRONG_SUBCODE,
      normalizedText: sub.toLowerCase(), baseStrong: base, subcodeStrong: sub,
      lang: fam === "H" ? SearchLang.HE : SearchLang.GRC,
      isRtl: fam === "H", selectedEditions: [], includePrivate: true, includeDocumentaryReserves: true, pageSize,
    });
  }
  m = STRONG_BASE_RE.exec(raw);
  if (m) {
    const fam = m[1].toUpperCase();
    const base = `${fam}${m[2]}`;
    return Object.freeze({
      queryId, rawInput: raw, kind: WordQueryKind.STRONG_EXACT,
      normalizedText: base.toLowerCase(), baseStrong: base, subcodeStrong: null,
      lang: fam === "H" ? SearchLang.HE : SearchLang.GRC,
      isRtl: fam === "H", selectedEditions: [], includePrivate: true, includeDocumentaryReserves: true, pageSize,
    });
  }

  for (const [re, kind] of [
    [ROOT_PREFIX_RE, WordQueryKind.ROOT_DOCUMENTED],
    [LEMMA_PREFIX_RE, WordQueryKind.LEMMA],
    [FORM_PREFIX_RE, WordQueryKind.INFLECTED_FORM],
    [TRANSLIT_PREFIX_RE, WordQueryKind.TRANSLITERATION],
  ]) {
    m = re.exec(raw);
    if (m) {
      const body = m[1].trim();
      const lang = kind === WordQueryKind.TRANSLITERATION ? SearchLang.TRANSLIT : detectLanguage(body, SearchLang.AUTO);
      return Object.freeze({
        queryId, rawInput: raw, kind,
        normalizedText: normalize(body, lang, false), baseStrong: null, subcodeStrong: null,
        lang, isRtl: lang === SearchLang.HE || lang === SearchLang.ARC,
        selectedEditions: [], includePrivate: true, includeDocumentaryReserves: true, pageSize,
      });
    }
  }

  const detected = detectLanguage(raw, SearchLang.AUTO);
  const kind = detected === SearchLang.HE || detected === SearchLang.ARC || detected === SearchLang.GRC
    ? WordQueryKind.LEMMA
    : detected === SearchLang.TRANSLIT ? WordQueryKind.TRANSLITERATION : WordQueryKind.SPANISH_TERM;
  return Object.freeze({
    queryId, rawInput: raw, kind,
    normalizedText: normalize(raw, detected, false), baseStrong: null, subcodeStrong: null,
    lang: detected, isRtl: detected === SearchLang.HE || detected === SearchLang.ARC,
    selectedEditions: [], includePrivate: true, includeDocumentaryReserves: true, pageSize,
  });
}

export function extractStrongCrossRefs(definitionText, baseCode, source = "Strong") {
  const fam = String(baseCode || "")[0]?.toUpperCase();
  if (fam !== "H" && fam !== "G") return [];
  const txt = String(definitionText || "");
  const seen = new Set();
  const out = [];
  for (const m of txt.matchAll(CORRESP_RE)) {
    const pfx = (m[1] || fam).toUpperCase();
    const target = `${pfx}${m[2]}`;
    if (target !== baseCode && !seen.has(`C:${target}`)) {
      seen.add(`C:${target}`);
      out.push({
        targetCode: target,
        kind: WordCrossRefKind.ARAMAIC_HEBREW_CORRESP,
        labelEs: `Correspondencia hebreo/arameo documentada: ${target}`,
        source,
        verifiedDocumentary: true,
      });
    }
  }
  for (const m of txt.matchAll(DERIV_RE)) {
    const pfx = (m[1] || fam).toUpperCase();
    const target = `${pfx}${m[2]}`;
    if (target !== baseCode && !seen.has(`D:${target}`)) {
      seen.add(`D:${target}`);
      out.push({
        targetCode: target,
        kind: WordCrossRefKind.DERIVATION_FROM,
        labelEs: `Derivación citada en fuente léxica: ${target}`,
        source,
        verifiedDocumentary: true,
      });
    }
  }
  return out;
}

export function detectWordAnomalies(definitionText, source = "Strong ES", { lemmaOriginal = null, hasLemmaReview = false } = {}) {
  const out = [];
  const m = PDF_BANG_REVERSAL_RE.exec(String(definitionText || ""));
  if (m) {
    out.push({
      code: "PDF_RTL_ARTIFACT",
      messageEs: "El texto original conserva un artefacto tipográfico de extracción PDF (sin alterarlo).",
      source,
      originalExcerpt: m[0],
    });
  }
  if (hasLemmaReview) {
    out.push({
      code: "LEMMA_REVIEW_NORMALIZED",
      messageEs: "Lema normalizado bajo revisión documental; se conserva la lectura extraída original.",
      source,
      originalExcerpt: lemmaOriginal,
    });
  }
  return out;
}

export function createWordItem(fields) {
  return Object.freeze({
    itemId: String(fields.itemId),
    sectionId: String(fields.sectionId),
    domain: fields.domain || "STRONG",
    layer: fields.layer || WordRelationLayer.CONTEXTUAL_USAGE,
    sourceLabel: fields.sourceLabel || "",
    title: String(fields.title || ""),
    snippet: String(fields.snippet || ""),
    coordinate: fields.coordinate ?? null,
    subcode: fields.subcode ?? null,
    langTag: fields.langTag || "es",
    isRtl: Boolean(fields.isRtl),
    isPrivate: Boolean(fields.isPrivate),
    isDocumentaryReserve: Boolean(fields.isDocumentaryReserve),
    target: fields.target || {},
  });
}

export function createWordSection(fields) {
  const items = Array.isArray(fields.items) ? [...fields.items] : [];
  const totalCount = Number.isFinite(fields.totalCount) ? fields.totalCount : items.length;
  const loadedCount = Number.isFinite(fields.loadedCount) ? fields.loadedCount : items.length;
  return Object.freeze({
    sectionId: String(fields.sectionId),
    title: String(fields.title || ""),
    layer: fields.layer || WordRelationLayer.CONTEXTUAL_USAGE,
    order: fields.order ?? 0,
    items,
    totalCount,
    loadedCount,
    hasMore: typeof fields.hasMore === "boolean" ? fields.hasMore : loadedCount < totalCount,
    completeness: fields.completeness || "COMPLETE",
    availability: fields.availability || "READY",
    elapsedMs: fields.elapsedMs ?? 0,
    warning: fields.warning ?? null,
  });
}

export function createWordReturnAnchor(fields) {
  return Object.freeze({
    query: fields.query,
    activeSectionId: fields.activeSectionId ?? null,
    sectionOffsets: { ...(fields.sectionOffsets || {}) },
    expandedSectionIds: Array.isArray(fields.expandedSectionIds) ? [...fields.expandedSectionIds] : [],
    scrollOffset: fields.scrollOffset ?? 0,
    originEdition: fields.originEdition ?? null,
    originCoordinate: fields.originCoordinate ?? null,
  });
}

export function composeWordUsageSummary(baseStrong, tokens, morphRegistry = null, hints = []) {
  const byEd = new Map();
  const bySub = new Map();
  const rootCounts = new Map();
  const formCounts = new Map();
  const morphCounts = new Map();
  const glEsCounts = new Map();
  const glEnCounts = new Map();
  let mismatchCount = 0;
  let reserveCount = 0;
  let aramaicTokenCount = 0;
  let hebrewTokenCount = 0;

  for (const t of tokens || []) {
    if (!byEd.has(t.editionId)) byEd.set(t.editionId, []);
    byEd.get(t.editionId).push(t);
    if (t.strongLemmaMismatch) mismatchCount++;
    if (t.isDocumentaryReserve) reserveCount++;
    if (t.isAramaic || t.lang === SearchLang.ARC) aramaicTokenCount++;
    else if (t.lang === SearchLang.HE) hebrewTokenCount++;

    const raw = String(t.rawStrongCode || "");
    if (baseStrong && raw.length > baseStrong.length && raw.toLowerCase().startsWith(baseStrong.toLowerCase())) {
      if (!bySub.has(raw)) bySub.set(raw, []);
      bySub.get(raw).push(t);
    }

    if (t.rootCodeOrText && t.rootSource) {
      const rk = `${t.rootSource}\0${String(t.rootCodeOrText).trim()}`;
      rootCounts.set(rk, (rootCounts.get(rk) || 0) + 1);
    }

    if (t.surfaceForm) {
      const prev = formCounts.get(t.surfaceForm);
      const isRtl = t.lang === SearchLang.HE || t.lang === SearchLang.ARC;
      formCounts.set(t.surfaceForm, prev ? { count: prev.count + 1, sampleCoord: prev.sampleCoord, isRtl } : { count: 1, sampleCoord: t.coordinate || null, isRtl });
    }

    if (t.morphCode) {
      const sys = t.morphSystem || (t.lang === SearchLang.HE || t.lang === SearchLang.ARC ? "HE_MORPH" : "GRC_MORPH");
      const mk = `${sys}\0${String(t.morphCode).trim()}`;
      morphCounts.set(mk, (morphCounts.get(mk) || 0) + 1);
    }

    if (t.glossEs) {
      const gk = `${t.editionId}\0${String(t.glossEs).trim()}`;
      const prev = glEsCounts.get(gk);
      glEsCounts.set(gk, { count: (prev?.count || 0) + 1, glossType: prev?.glossType || t.glossType || null });
    }

    if (t.glossEn) {
      const gk = `${t.editionId}\0${String(t.glossEn).trim()}`;
      glEnCounts.set(gk, (glEnCounts.get(gk) || 0) + 1);
    }
  }

  const editionCoverage = [...byEd.entries()].map(([editionId, list]) => ({
    editionId,
    language: list[0]?.lang || SearchLang.AUTO,
    tokenCount: list.length,
    verseCount: new Set(list.map((x) => x.coordinate)).size,
    uniqueForms: new Set(list.map((x) => x.surfaceForm)).size,
    hasSpanishGloss: list.some((x) => Boolean(x.glossEs)),
    status: "COMPLETE",
    note: null,
  }));
  for (const h of hints || []) {
    if (!byEd.has(h.editionId)) editionCoverage.push(h);
  }

  const senseSplits = [...bySub.entries()]
    .sort((a, b) => b[1].length - a[1].length)
    .map(([subcode, list]) => ({
      subcode,
      baseStrong,
      tokenCount: list.length,
      verseCount: new Set(list.map((x) => x.coordinate)).size,
      editions: [...new Set(list.map((x) => x.editionId))],
      provenance: [...new Set(list.map((x) => x.editionId))].join("+"),
    }));

  const documentedRoots = [...rootCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([k, tokenCount]) => {
      const [sourceEdition, rootText] = k.split("\0");
      return { rootText, sourceEdition, provenance: sourceEdition, isDocumented: true, tokenCount };
    });

  const topForms = [...formCounts.entries()]
    .sort((a, b) => b[1].count - a[1].count)
    .map(([surfaceForm, v]) => ({ surfaceForm, count: v.count, sampleCoord: v.sampleCoord, isRtl: v.isRtl }));

  const morphDistribution = [...morphCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([k, count]) => {
      const [morphSystem, morphCode] = k.split("\0");
      const d = morphRegistry?.decode ? morphRegistry.decode(morphCode) : null;
      const facetVals = d?.facets ? Object.values(d.facets).filter(Boolean) : [];
      return {
        morphCode,
        morphSystem,
        summaryEs: facetVals.length ? facetVals.join(" · ") : morphCode,
        count,
        isOrientative: Boolean(d?.isOrientative),
        unmappedReason: d?.unmappedReason || null,
      };
    });

  const spanishGlosses = [...glEsCounts.entries()]
    .sort((a, b) => b[1].count - a[1].count)
    .map(([k, v]) => {
      const [sourceEdition, text] = k.split("\0");
      return { text, lang: "es", sourceEdition, count: v.count, glossType: v.glossType };
    });

  const englishGlosses = [...glEnCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([k, count]) => {
      const [sourceEdition, text] = k.split("\0");
      return { text, lang: "en", sourceEdition, count, glossType: null };
    });

  return {
    baseStrong,
    editionCoverage,
    senseSplits,
    documentedRoots,
    topForms,
    morphDistribution,
    spanishGlosses,
    englishGlosses,
    mismatchCount,
    reserveCount,
    aramaicTokenCount,
    hebrewTokenCount,
  };
}
