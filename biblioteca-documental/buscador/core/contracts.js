// SN-INV-01.08.2.3-FIX · Contratos comunes del buscador bibliográfico integral (ES modules, cero dependencias externas).

export const BUSCADOR_BUILD_VERSION = "SN-INV-01.08.2.3-fix1";
export const BUSCADOR_ASSET_VERSION = "010823-fix1";

export const SearchDomain = Object.freeze({
  BIBLE: "BIBLE",
  CONCORDANCE: "CONCORDANCE",
  STRONG: "STRONG",
  INTERLINEAR: "INTERLINEAR",
  ORIGINAL_TEXTS: "ORIGINAL_TEXTS",
  LXX: "LXX",
  PILOT_TRANSLATIONS: "PILOT_TRANSLATIONS",
  DOCUMENTS: "DOCUMENTS",
  DICTIONARY: "DICTIONARY",
  STUDY_COMMENTS: "STUDY_COMMENTS",
  HISTORY: "HISTORY",
  RESEARCH: "RESEARCH",
  HECHOS: "HECHOS",
  PERSONAL_NOTES: "PERSONAL_NOTES",
});

export const DOMAIN_META = Object.freeze([
  { id: SearchDomain.RESEARCH, label: "Investigaciones SN", scope: "public", priority: 1, owner: null },
  { id: SearchDomain.HECHOS, label: "Hechos y expansión", scope: "public", priority: 1, owner: null },
  { id: SearchDomain.STRONG, label: "Strong (clásico y STEP)", scope: "public", priority: 1, owner: null },
  { id: SearchDomain.BIBLE, label: "Biblias", scope: "private", priority: 1, owner: "biblioteca-local" },
  { id: SearchDomain.CONCORDANCE, label: "Concordancia", scope: "private", priority: 1, owner: "biblioteca-local" },
  { id: SearchDomain.ORIGINAL_TEXTS, label: "Textos originales", scope: "private", priority: 2, owner: "biblioteca-local" },
  { id: SearchDomain.LXX, label: "Septuaginta LXX", scope: "private", priority: 2, owner: "biblioteca-local" },
  { id: SearchDomain.PILOT_TRANSLATIONS, label: "Traducciones originales", scope: "private", priority: 2, owner: "biblioteca-local" },
  { id: SearchDomain.DOCUMENTS, label: "Documentos bíblicos", scope: "private", priority: 1, owner: "documentos-locales-v1" },
  { id: SearchDomain.DICTIONARY, label: "Diccionario bíblico", scope: "private", priority: 2, owner: "documentos-locales-v1" },
  { id: SearchDomain.STUDY_COMMENTS, label: "Biblia de estudio", scope: "private", priority: 2, owner: "documentos-locales-v1" },
  { id: SearchDomain.HISTORY, label: "Historia de la fe cristiana", scope: "private", priority: 1, owner: "documentos-locales-v1" },
  { id: SearchDomain.INTERLINEAR, label: "Interlineal LBLA", scope: "private", priority: 2, owner: "documentos-locales-v1" },
]);

export const DOMAIN_LABEL = Object.freeze(
  Object.fromEntries(DOMAIN_META.map((m) => [m.id, m.label]))
);

export const DOMAIN_ORDER = Object.freeze(
  Object.fromEntries(DOMAIN_META.map((m, i) => [m.id, i]))
);

export const SearchMode = Object.freeze({
  TEXT: "TEXT",
  EXACT_PHRASE: "EXACT_PHRASE",
  BOOLEAN: "BOOLEAN",
  BIBLE_REF: "BIBLE_REF",
  LEXICAL: "LEXICAL",
  MORPHOLOGICAL: "MORPHOLOGICAL",
  THEMATIC: "THEMATIC",
});

export const SearchLang = Object.freeze({
  AUTO: "AUTO",
  ES: "ES",
  HE: "HE",
  ARC: "ARC",
  GRC: "GRC",
  TRANSLIT: "TRANSLIT",
  EN: "EN",
});

export const ResultCompleteness = Object.freeze({
  COMPLETE: "COMPLETE",
  PROVISIONAL: "PROVISIONAL",
  PENDING_SCAN: "PENDING_SCAN",
  TRUNCATED_LIMIT: "TRUNCATED_LIMIT",
  TIMED_OUT: "TIMED_OUT",
  CANCELLED: "CANCELLED",
  ERROR: "ERROR",
  REQUIRES_UNLOCK: "REQUIRES_UNLOCK",
  INDEX_MISSING: "INDEX_MISSING",
});

export const BooleanEvaluationState = Object.freeze({
  NOT_APPLICABLE: "NOT_APPLICABLE",
  COMPLETE: "COMPLETE",
  PROVISIONAL: "PROVISIONAL",
  PENDING_PROCESSING: "PENDING_PROCESSING",
});

export const ProviderAvailability = Object.freeze({
  READY: "READY",
  REQUIRES_UNLOCK: "REQUIRES_UNLOCK",
  INDEX_MISSING: "INDEX_MISSING",
  UNAVAILABLE: "UNAVAILABLE",
});

export const OT_BOOKS = new Set([
  "GEN", "EXO", "LEV", "NUM", "DEU", "JOS", "JDG", "RUT", "1SA", "2SA",
  "1KI", "2KI", "1CH", "2CH", "EZR", "NEH", "EST", "JOB", "PSA", "PRO",
  "ECC", "SNG", "ISA", "JER", "LAM", "EZK", "DAN", "HOS", "JOL", "AMO",
  "OBA", "JON", "MIC", "NAM", "HAB", "ZEP", "HAG", "ZEC", "MAL",
]);

export function isCompleteBatch(batch) {
  return (
    batch.completeness === ResultCompleteness.COMPLETE &&
    batch.exhausted === true &&
    batch.truncated !== true &&
    (batch.pendingCount || 0) === 0
  );
}

export function createHit(fields) {
  return {
    hitId: String(fields.hitId),
    domain: fields.domain,
    sourceLabel: fields.sourceLabel || DOMAIN_LABEL[fields.domain] || fields.domain,
    title: String(fields.title || ""),
    snippet: String(fields.snippet || ""),
    canonicalRef: fields.canonicalRef || null,
    strongCodes: Array.isArray(fields.strongCodes) ? fields.strongCodes : [],
    score: Number.isFinite(fields.score) ? fields.score : 0.7,
    matchReasons: Array.isArray(fields.matchReasons) ? fields.matchReasons : ["body"],
    url: fields.url || null,
    target: fields.target || {},
    langTag: fields.langTag || "es",
    isPrivate: Boolean(fields.isPrivate),
    isDocumentaryReserve: Boolean(fields.isDocumentaryReserve),
  };
}

export function createBatch(fields) {
  const completeness = fields.completeness || ResultCompleteness.COMPLETE;
  const truncated =
    typeof fields.truncated === "boolean"
      ? fields.truncated
      : completeness === ResultCompleteness.TRUNCATED_LIMIT || completeness === ResultCompleteness.PROVISIONAL;
  const exhausted =
    typeof fields.exhausted === "boolean"
      ? fields.exhausted
      : completeness === ResultCompleteness.COMPLETE && !truncated;
  const hits = Array.isArray(fields.hits) ? fields.hits : [];
  const totalEstimated = Number.isFinite(fields.totalEstimated) ? fields.totalEstimated : hits.length;
  const scannedUnits = fields.scannedUnits || 0;
  const totalUnits = fields.totalUnits || 0;
  const pendingUnits = Number.isFinite(fields.pendingUnits)
    ? Math.max(0, fields.pendingUnits)
    : Math.max(0, totalUnits - scannedUnits);
  const unloadedMatches = Number.isFinite(fields.unloadedMatches)
    ? Math.max(0, fields.unloadedMatches)
    : Math.max(0, totalEstimated - hits.length);
  return {
    queryId: fields.queryId,
    domain: fields.domain,
    hits,
    totalEstimated,
    countByFacet: fields.countByFacet || {},
    elapsedMs: Math.max(0, Math.round(fields.elapsedMs || 0)),
    completeness,
    exhausted,
    truncated,
    booleanState: fields.booleanState || BooleanEvaluationState.NOT_APPLICABLE,
    scannedUnits,
    totalUnits,
    pendingUnits,
    unloadedMatches,
    pendingCount: Number.isFinite(fields.pendingCount) ? fields.pendingCount : (pendingUnits + unloadedMatches),
    warning: fields.warning || null,
  };
}

export function clipSnippet(text, maxChars = 240) {
  const clean = String(text ?? "").replace(/\s+/g, " ").trim();
  if (clean.length <= maxChars) return clean;
  return clean.slice(0, maxChars - 1).trimEnd() + "…";
}

/**
 * Constructor exclusivo e íntegro de índices (previene la condición de carrera detectada en SNP Android APK 51):
 * - Serializa en memoria por clave `(resourceId:revision)`.
 * - Usa `navigator.locks` cuando está disponible para exclusividad entre pestañas.
 * - Verifica el resultado con `verify(value)` antes de exponerlo; nunca publica un índice corrupto o parcial.
 */
export class ExclusiveIndexBuilder {
  constructor() {
    this._cache = new Map();
    this._inflight = new Map();
  }

  has(key) {
    return this._cache.has(key);
  }

  get(key) {
    return this._cache.get(key) ?? null;
  }

  deleteByPrefix(prefix) {
    for (const k of [...this._cache.keys()]) {
      if (k.startsWith(prefix)) this._cache.delete(k);
    }
    for (const k of [...this._inflight.keys()]) {
      if (k.startsWith(prefix)) this._inflight.delete(k);
    }
  }

  clear() {
    this._cache.clear();
    this._inflight.clear();
  }

  async getOrBuild(key, buildFn, verifyFn = (v) => v != null) {
    if (this._cache.has(key)) return this._cache.get(key);
    if (this._inflight.has(key)) return this._inflight.get(key);

    const runBuild = async () => {
      if (this._cache.has(key)) return this._cache.get(key);
      const built = await buildFn();
      if (!verifyFn(built)) {
        throw new Error(`Índice inválido o incompleto para ${key}`);
      }
      this._cache.set(key, built);
      return built;
    };

    const promise = (
      typeof navigator !== "undefined" && navigator?.locks?.request
        ? navigator.locks.request(`snp-inv-idx:${key}`, runBuild)
        : runBuild()
    ).finally(() => {
      this._inflight.delete(key);
    });

    this._inflight.set(key, promise);
    return promise;
  }
}

export class SearchCancelledError extends Error {
  constructor(message = "Consulta cancelada") {
    super(message);
    this.name = "SearchCancelledError";
  }
}
