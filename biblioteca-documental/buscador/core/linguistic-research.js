// SN-INV-02.08 · Utilidades de investigación lingüística (ES modules, cero dependencias externas).
// Espejo exacto de Android (`InterlinearMorphIndex.extractHistoricalRootFromLexAdditional` y `lemmaToForms`).
// Garantías:
// - Raíz histórica extraída SOLO cuando está documentada en `lexicalAdditional` y difiere del lema plegado.
// - Nunca mezcla `Voz`/`Tiempo`/`Modo`/`Caso` (griego) con `Patrón verbal`/`Estado` (hebreo/arameo).
// - Cada filtro combinado (`lemma`, `form`, `root`, `strong`, `morphAxes`) se evalúa sobre el MISMO token.

import { SearchLang } from "./contracts.js?v=0209-1";
import { matchesFacetFilter, MorphSystem } from "./linguistic-model.js?v=0209-1";
import { canonicalizeStrongCode, detectLanguage, normalize } from "./normalizer.js?v=0209-1";
import { extractTokenStrongCodes } from "./strong-occ-index.js?v=0209-1";

const WS_SPLIT_RE = /\s+/;
const PURE_NUM_OR_PUNCT_RE = /^[\d\p{P}]+$/u;
const HAS_LETTER_RE = /\p{L}/u;

export const SEMITIC_ONLY_AXES = new Set(["Patrón verbal", "Estado", "Acción orientativa", "Tiempo orientativo", "Voz orientativa", "Modo orientativo"]);
export const GREEK_ONLY_AXES = new Set(["Caso", "Tiempo", "Voz", "Modo", "Flexión", "Numeral", "Tipo de nombre"]);

export const FACET_OPTIONS = Object.freeze({
  pos: Object.freeze(["Verbo", "Sustantivo", "Adjetivo", "Pronombre", "Preposición", "Conjunción", "Adverbio", "Artículo", "Partícula", "Numeral", "Interjección", "Nombre propio"]),
  gender: Object.freeze(["Masculino", "Femenino", "Neutro", "Común"]),
  number: Object.freeze(["Singular", "Plural", "Dual"]),
  person: Object.freeze(["Primera", "Segunda", "Tercera"]),
  // Griego exclusivamente
  case: Object.freeze(["Nominativo", "Genitivo", "Dativo", "Acusativo", "Vocativo"]),
  tense: Object.freeze(["Presente", "Imperfecto", "Futuro", "Aoristo", "Perfecto", "Pluscuamperfecto"]),
  mood: Object.freeze(["Indicativo", "Subjuntivo", "Optativo", "Imperativo", "Infinitivo", "Participio"]),
  voice: Object.freeze(["Activa", "Media", "Pasiva", "Media o pasiva"]),
  // Hebreo/arameo exclusivamente
  stem: Object.freeze(["Qal", "Niphal", "Piel", "Pual", "Hiphil", "Hophal", "Hithpael", "Peal", "Pael", "Haphel", "Aphel"]),
  state: Object.freeze(["Absoluto", "Constructo", "Determinado"]),
});

export function hasActiveLinguisticFilters(filters = {}) {
  if (!filters) return false;
  if (filters.lemmas?.length || filters.forms?.length || filters.roots?.length || filters.strongCodes?.length) return true;
  if (filters.morphSystem) return true;
  const axes = filters.morphAxes || {};
  return Object.values(axes).some((v) => (Array.isArray(v) ? v.length > 0 : Boolean(v)));
}

/**
 * Extrae de manera conservadora la raíz histórica documentada en `lexicalAdditional` del Interlineal LBLA.
 * - `יוֹסֵף יסף` (lema `יוֹסֵף`) -> `יסף` (raíz histórica documentada).
 * - `מַלְכוּ` / `מלך` -> `מלך`.
 * - `γένεσις` / `γινομαι` -> `γινομαι`.
 * - `βίβλος` / `βιβλος` -> `null` (solo grafía sin acentos del mismo lema).
 * - `וְ` / `ו` -> `null`.
 */
export function extractHistoricalRootFromLexAdditional(rawLexAdditional, rawLemma, lang = SearchLang.AUTO) {
  const cleaned = String(rawLexAdditional ?? "").trim();
  if (!cleaned) return null;
  const tokens = cleaned
    .split(WS_SPLIT_RE)
    .map((t) => t.trim())
    .filter((t) => t && !PURE_NUM_OR_PUNCT_RE.test(t));
  if (!tokens.length) return null;

  const effLang = lang === SearchLang.AUTO ? detectLanguage(cleaned, SearchLang.AUTO) : lang;
  const lemmaFold = normalize(String(rawLemma ?? ""), effLang, false, true);
  if (!lemmaFold) return null;

  const candidateRaw = tokens.length >= 2 ? tokens[tokens.length - 1] : tokens[0];
  const candFold = normalize(candidateRaw, effLang, false, true);
  if (!candFold || candFold === lemmaFold || !HAS_LETTER_RE.test(candFold)) return null;
  return candFold;
}

function flatVals(v) {
  if (v == null) return [];
  if (typeof v === "string") return v.trim() ? [v.trim()] : [];
  if (Array.isArray(v)) return v.flatMap((x) => flatVals(x));
  return [];
}

/**
 * Evalúa si un único token/marcador lingüístico satisface simultáneamente todos los filtros activos
 * (`strong`, `lemma`, `form`, `root`, `morphAxes`, `language`). Cero falsos positivos entre palabras distintas.
 */
export function tokenMatchesLinguisticFilters(tok, filters = {}, opts = {}) {
  if (!tok || typeof tok !== "object") return false;
  const lang = opts.lang || SearchLang.AUTO;
  const morphRegistry = opts.morphRegistry || null;
  const hintSystem = opts.hintSystem || (lang === SearchLang.GRC ? MorphSystem.TEGMC : MorphSystem.TEHMC);
  const exactDiacritics = Boolean(opts.exactDiacritics);
  const foldFinalLetters = opts.foldFinalLetters !== false;

  // 1) Strong exacto (sin confundir G559 con G5590)
  const reqStrongs = (filters.strongCodes || []).map((c) => canonicalizeStrongCode(c)).filter(Boolean);
  if (reqStrongs.length) {
    const { base, extended } = extractTokenStrongCodes(tok);
    const all = new Set([...base, ...extended].map((c) => c.toUpperCase()));
    if (!reqStrongs.every((c) => all.has(c.toUpperCase()))) return false;
  }

  // 2) Lema
  const reqLemmas = (filters.lemmas || []).map((l) => normalize(l, lang, exactDiacritics, foldFinalLetters)).filter(Boolean);
  if (reqLemmas.length) {
    const tokLemmas = flatVals(tok.lemma).concat(flatVals(tok.lexeme)).map((v) => normalize(v, lang, exactDiacritics, foldFinalLetters));
    if (!reqLemmas.some((l) => tokLemmas.includes(l))) return false;
  }

  // 3) Forma flexionada / superficie
  const reqForms = (filters.forms || []).map((f) => normalize(f, lang, exactDiacritics, foldFinalLetters)).filter(Boolean);
  if (reqForms.length) {
    const tokForms = [
      ...flatVals(tok.surface_nfc),
      ...flatVals(tok.surface_form),
      ...flatVals(tok.surface),
      ...flatVals(tok.form),
    ].map((v) => normalize(v, lang, exactDiacritics, foldFinalLetters));
    if (!reqForms.some((f) => tokForms.includes(f))) return false;
  }

  // 4) Raíz histórica documentada (solo explícita o extraída de `lexicalAdditional`)
  const reqRoots = (filters.roots || []).map((r) => normalize(r, lang, false, true)).filter(Boolean);
  if (reqRoots.length) {
    const explicitRoots = [...flatVals(tok.root), ...flatVals(tok.historical_root)]
      .map((v) => normalize(v, lang, false, true))
      .filter(Boolean);
    const lexAdd = flatVals(tok.lexicalAdditional || tok.lexical_additional);
    const tokLemma = flatVals(tok.lemma)[0] || "";
    const derived = lexAdd.map((la) => extractHistoricalRootFromLexAdditional(la, tokLemma, lang)).filter(Boolean);
    const allRoots = new Set([...explicitRoots, ...derived]);
    if (!reqRoots.some((r) => allRoots.has(r))) return false;
  }

  // 5) Facetas morfológicas (con anti-colisión griego vs semítico)
  const axesEntries = Object.entries(filters.morphAxes || {}).filter(([, v]) => (Array.isArray(v) ? v.length > 0 : Boolean(v)));
  if (axesEntries.length) {
    if (!morphRegistry?.decode) return false;
    const rawMorphs = [
      ...flatVals(tok.morph),
      ...flatVals(tok.morphology),
      ...flatVals(tok.morph_orig),
    ];
    if (!rawMorphs.length) return false;
    const normalizedAxes = {};
    for (const [k, v] of axesEntries) {
      normalizedAxes[k] = Array.isArray(v) ? v : [v];
    }
    const filterObj = {
      axes: normalizedAxes,
      lang: filters.language && filters.language !== SearchLang.AUTO && filters.language !== SearchLang.ES ? filters.language : undefined,
    };
    const ok = rawMorphs.some((code) => matchesFacetFilter(morphRegistry.decode(code, hintSystem), filterObj));
    if (!ok) return false;
  }

  return true;
}

/**
 * Búsqueda inversa `lema -> formas flexionadas documentadas` sobre un iterable de registros `{ form, lemma, ref }`.
 * Agrupa por forma preservando diacríticos y Unicode original (NFC), con conteos y muestras de versículos.
 */
export function groupLemmaInflectedForms(records, targetLemma, lang = SearchLang.AUTO, maxForms = 60, samplePerForm = 3) {
  const normTarget = normalize(String(targetLemma ?? ""), lang, false, true);
  if (!normTarget) return [];
  const counts = new Map();
  const displayForm = new Map();
  const samples = new Map();

  for (const r of records || []) {
    if (!r || !r.lemma || !r.form) continue;
    if (normalize(r.lemma, lang, false, true) !== normTarget) continue;
    const formRaw = String(r.form).normalize("NFC").trim();
    const formKey = normalize(formRaw, lang, false, true);
    if (!formKey) continue;
    counts.set(formKey, (counts.get(formKey) || 0) + 1);
    if (!displayForm.has(formKey)) displayForm.set(formKey, formRaw);
    if (r.ref) {
      let sList = samples.get(formKey);
      if (!sList) { sList = []; samples.set(formKey, sList); }
      if (sList.length < samplePerForm && !sList.includes(r.ref)) sList.push(r.ref);
    }
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, Math.max(1, maxForms))
    .map(([k, count]) => ({
      form: displayForm.get(k),
      count,
      sampleRefs: samples.get(k) || [],
    }));
}
