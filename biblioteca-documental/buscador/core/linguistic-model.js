// SN-INV-02.03 · Modelo lingüístico normalizado (ES modules, cero dependencias externas).
// Espejo contractual exacto de LinguisticModel.kt (Android).
// Preserva la independencia documental de cada edición y no deduce equivalencias no verificadas.

import { SearchLang } from "./contracts.js?v=0306-1";
import { normalize } from "./normalizer.js?v=0306-1";

export const MorphSystem = Object.freeze({
  TEHMC: "TEHMC",
  TEGMC: "TEGMC",
  ROBINSON: "ROBINSON",
  LXX_OS: "LXX_OS",
  UNKNOWN: "UNKNOWN",
});

export const StrongMatchKind = Object.freeze({
  EXACT: "EXACT",
  EXTENDED: "EXTENDED",
  ABSENT: "ABSENT",
});

const SEMITIC_LANGS = new Set([SearchLang.HE, SearchLang.ARC]);
const GREEK_ONLY_AXES = new Set([
  "Caso",
  "Tiempo",
  "Voz",
  "Modo",
  "Flexión",
  "Numeral",
  "Tipo de nombre",
  "Origen del nombre",
  "Origen",
  "Rasgo adicional",
]);
const SEMITIC_ONLY_AXES = new Set([
  "Estado",
  "Patrón verbal",
  "Acción orientativa",
  "Tiempo orientativo",
  "Voz orientativa",
  "Modo orientativo",
]);

const AXIS_ALIASES = Object.freeze({
  pos: "Categoría",
  categoria: "Categoría",
  "categoría": "Categoría",
  gender: "Género",
  genero: "Género",
  "género": "Género",
  number: "Número",
  numero: "Número",
  "número": "Número",
  person: "Persona",
  persona: "Persona",
  case: "Caso",
  caso: "Caso",
  state: "Estado",
  estado: "Estado",
  stem: "Patrón verbal",
  patron: "Patrón verbal",
  "patrón verbal": "Patrón verbal",
  tense: "Tiempo",
  tiempo: "Tiempo",
  voice: "Voz",
  voz: "Voz",
  mood: "Modo",
  modo: "Modo",
  action_orientative: "Acción orientativa",
  "acción orientativa": "Acción orientativa",
  tense_orientative: "Tiempo orientativo",
  "tiempo orientativo": "Tiempo orientativo",
  voice_orientative: "Voz orientativa",
  "voz orientativa": "Voz orientativa",
  mood_orientative: "Modo orientativo",
  "modo orientativo": "Modo orientativo",
  form: "Forma",
  forma: "Forma",
  propertype: "Tipo de nombre",
  "tipo de nombre": "Tipo de nombre",
  extra: "Rasgo adicional",
  "rasgo adicional": "Rasgo adicional",
  origin: "Origen",
  origen: "Origen",
  inflection: "Flexión",
  "flexión": "Flexión",
  numeral: "Numeral",
});

export function canonicalAxisName(raw) {
  const trimmed = String(raw ?? "").trim();
  if (!trimmed) return null;
  return AXIS_ALIASES[trimmed.toLowerCase()] || trimmed;
}

export function createStrongRef(fields = {}) {
  const traditional = Array.isArray(fields.traditional) ? Object.freeze([...fields.traditional]) : Object.freeze([]);
  const extended = Array.isArray(fields.extended) ? Object.freeze([...fields.extended]) : Object.freeze([]);
  const original = Array.isArray(fields.original) ? Object.freeze([...fields.original]) : Object.freeze([]);
  const matchKind =
    fields.matchKind ||
    (traditional.length
      ? StrongMatchKind.EXACT
      : extended.length
        ? StrongMatchKind.EXTENDED
        : StrongMatchKind.ABSENT);
  if (matchKind === StrongMatchKind.EXACT && !traditional.length) {
    throw new Error("StrongMatchKind.EXACT requiere al menos un código tradicional explícito.");
  }
  return Object.freeze({ traditional, extended, original, matchKind });
}

export function createTranslitField(value, system, isLemma = false) {
  if (!value || !String(value).trim()) return null;
  return Object.freeze({
    value: String(value),
    system: String(system || "unspecified"),
    isLemma: Boolean(isLemma),
  });
}

export function createProvenanceRef(fields) {
  return Object.freeze({
    edition: String(fields.edition || ""),
    book: String(fields.book || ""),
    chapter: Number(fields.chapter || 0),
    verse: Number(fields.verse || 0),
    position: fields.position != null ? Number(fields.position) : null,
    witness: fields.witness ? String(fields.witness) : null,
    sourceFile: fields.sourceFile ? String(fields.sourceFile) : null,
    isReserve: Boolean(fields.isReserve),
  });
}

export function createMorphPart(fields) {
  return Object.freeze({
    code: String(fields.code || ""),
    strong: fields.strong ? String(fields.strong) : null,
    facets: Object.freeze({ ...(fields.facets || {}) }),
    resolved: Boolean(fields.resolved),
    unmappedReason: fields.unmappedReason ? String(fields.unmappedReason) : null,
  });
}

export function createMorphAnalysis(fields) {
  const facets = Object.freeze({ ...(fields.facets || {}) });
  const parts = Object.freeze(Array.isArray(fields.parts) ? fields.parts : []);
  const pos =
    facets["Categoría"] ||
    parts.find((p) => p.facets && p.facets["Categoría"])?.facets["Categoría"] ||
    null;
  return Object.freeze({
    rawCode: String(fields.rawCode || ""),
    system: fields.system || MorphSystem.UNKNOWN,
    lang: fields.lang || SearchLang.AUTO,
    facets,
    pos,
    isOrientative: Boolean(fields.isOrientative),
    complete: Boolean(fields.complete),
    aligned: Boolean(fields.aligned),
    unmappedReason: fields.unmappedReason ? String(fields.unmappedReason) : null,
    parts,
    sourceSystemNote: fields.sourceSystemNote ? String(fields.sourceSystemNote) : null,
  });
}

/**
 * Crea un LinguisticToken preservando `surface` intacto (Unicode NFC, niqqud/politónico y RTL)
 * y calculando `surfaceFolded` por separado para búsqueda. Los campos ausentes son `null`.
 */
export function createLinguisticToken(fields) {
  const surface = String(fields.surface ?? "").normalize("NFC");
  const lang = fields.lang || SearchLang.AUTO;
  const surfaceFolded = normalize(
    surface,
    lang,
    Boolean(fields.exactDiacritics),
    fields.foldFinalLetters !== false
  );
  const lemma = fields.lemma && String(fields.lemma).trim() ? String(fields.lemma) : null;
  const root = fields.root && String(fields.root).trim() ? String(fields.root) : null;
  const morphology = fields.morphology || null;
  const pos = fields.pos && String(fields.pos).trim() ? String(fields.pos) : morphology?.pos || null;
  return Object.freeze({
    surface,
    surfaceFolded,
    lemma,
    root,
    rootIsHistorical: Boolean(fields.rootIsHistorical && root),
    transliteration: fields.transliteration || null,
    lemmaTransliteration: fields.lemmaTransliteration || null,
    strong: fields.strong || createStrongRef(),
    pos,
    morphology,
    provenance: createProvenanceRef(fields.provenance || {}),
  });
}

/**
 * Evalúa un filtro facetado combinable:
 * - AND entre ejes distintos.
 * - OR dentro de un mismo eje.
 * - Anti-colisión: `voice` solo aplica a `"Voz"` (griego), nunca a `"Patrón verbal"` ni `"Voz orientativa"`.
 */
export function matchesFacetFilter(analysis, filter = {}) {
  if (filter.lang) {
    if (!analysis) return false;
    if (filter.lang === SearchLang.HE || filter.lang === SearchLang.ARC) {
      if (analysis.lang !== SearchLang.HE && analysis.lang !== SearchLang.ARC) return false;
    } else if (analysis.lang !== filter.lang) {
      return false;
    }
  }
  const axes = filter.axes || {};
  const axisEntries = Object.entries(axes);
  if (!axisEntries.length) return true;
  if (!analysis) return false;

  for (const [rawAxis, rawAllowed] of axisEntries) {
    const allowed = Array.isArray(rawAllowed) ? rawAllowed : rawAllowed ? [rawAllowed] : [];
    if (!allowed.length) continue;
    const axis = canonicalAxisName(rawAxis);
    if (!axis) return false;
    if (GREEK_ONLY_AXES.has(axis) && SEMITIC_LANGS.has(analysis.lang)) return false;
    if (SEMITIC_ONLY_AXES.has(axis) && analysis.lang === SearchLang.GRC) return false;

    const allowedLower = allowed.map((v) => String(v).toLowerCase());
    let actual = analysis.facets?.[axis] ?? null;
    if (actual == null && Array.isArray(analysis.parts) && analysis.parts.length > 1) {
      const hitPart = analysis.parts.find(
        (p) => p.facets?.[axis] != null && allowedLower.includes(String(p.facets[axis]).toLowerCase())
      );
      actual = hitPart ? hitPart.facets[axis] : null;
    }
    if (actual == null || !allowedLower.includes(String(actual).toLowerCase())) {
      return false;
    }
  }
  return true;
}
