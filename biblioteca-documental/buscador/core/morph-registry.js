// SN-INV-02.03 · Registro exacto de códigos morfológicos (TEHMC + TEGMC) y decodificación
// conservadora de Robinson. Reutiliza directamente datos/step-morfologia-es.json (sin duplicación).

import { SearchLang } from "./contracts.js?v=0306-1";
import { canonicalizeStrongCode } from "./normalizer.js?v=0306-1";
import { MorphSystem, createMorphAnalysis, createMorphPart } from "./linguistic-model.js?v=0306-1";

export const EXPECTED_MORPH_REVISION = "02843f07cbb5009e00999a7c0efead6430dbb6e7";
export const EXPECTED_TEHMC_COUNT = 921;
export const EXPECTED_TEGMC_COUNT = 1644;

const ORIENTATIVE_AXES = new Set([
  "Acción orientativa",
  "Tiempo orientativo",
  "Voz orientativa",
  "Modo orientativo",
]);
const SN_STUDY_ID_RE = /^SN-\d{3,4}(?:\.\d+)?$/i;
const LOWERCASE_ONLY_RE = /^[a-záéíóúüñ]+$/;
const ALNUM_DASH_RE = /^[A-Za-z0-9-]+$/;
const TEGMC_CONSTITUENT_RE = /^(G\d{1,4}[A-Za-z]*)=([A-Za-z0-9-]+)$/;
const ROBINSON_SHAPE_RE = /^[A-Z]{1,3}-[A-Z0-9]{2,5}(?:-[A-Z0-9]{1,3})*$/;
const TRAILING_HE_PUNCT_RE = /^[\s\u05be\u05c0\u05c3\u05c6\u05f3\u05f4]+$/u;
const HE_PARASHAH_RE = /^[פס]$/u;

function pairsToObject(pairs) {
  if (!pairs) return null;
  if (!Array.isArray(pairs)) return { ...pairs };
  const obj = {};
  for (const pair of pairs) {
    if (Array.isArray(pair) && pair.length >= 2) {
      obj[pair[0]] = pair[1];
    }
  }
  return obj;
}

function buildMap(rawGroup) {
  const map = new Map();
  if (!rawGroup) return map;
  for (const [code, val] of Object.entries(rawGroup)) {
    map.set(code, Object.freeze(pairsToObject(val) || {}));
  }
  return map;
}

export class MorphCodeRegistry {
  constructor(revision, hebrewMap, greekMap) {
    this.revision = revision;
    this._h = hebrewMap;
    this._g = greekMap;
  }

  get hebrewCount() { return this._h.size; }
  get greekCount() { return this._g.size; }
  get totalCount() { return this._h.size + this._g.size; }

  lookupHebrew(code) { return this._h.get(code) || null; }
  lookupGreek(code) { return this._g.get(code) || null; }

  isKnownCode(raw) {
    return this.normalizeQueryMorphToken(raw) !== null;
  }

  /**
   * Valida un token de consulta de forma sensible a mayúsculas (`Hc` != `HC`, `HVhaa` != `HVHaa`).
   * Excluye identificadores `SN-xxx` y palabras españolas en minúsculas (`no`, `y`, `con`).
   */
  normalizeQueryMorphToken(raw) {
    const text = String(raw ?? "").trim();
    if (!text) return null;
    if (SN_STUDY_ID_RE.test(text)) return null;
    if (LOWERCASE_ONLY_RE.test(text)) return null;

    if (text.length > 2 && text[1] === ":") {
      const prefix = text[0].toUpperCase();
      const body = text.slice(2).trim();
      if (!body) return null;
      if (prefix === "H" || prefix === "A") {
        const candidate = this._h.has(body) || body.includes("/") ? body : prefix + body;
        return this._isKnownHebrew(candidate) ? `${prefix}:${body}` : null;
      }
      if (prefix === "G") {
        return this._isKnownGreek(body) ? `G:${body}` : null;
      }
      return null;
    }

    if (this._isKnownHebrew(text)) return text;
    if (this._isKnownGreek(text)) return text;
    return null;
  }

  _isKnownHebrew(text) {
    if (this._h.has(text)) return true;
    if (!text.includes("/")) return false;
    const parts = this._decodeHebrewParts(text);
    return parts.length > 1 && parts.every((p) => p.resolved);
  }

  _isKnownGreek(text) {
    if (this._g.has(text)) return true;
    if (!text.includes(" + ")) return false;
    const parts = this._decodeGreekParts(text);
    return parts.length > 1 && parts.every((p) => p.resolved);
  }

  _decodeHebrewParts(text) {
    const rawParts = text.split(/\/{1,2}/);
    if (!rawParts.length) return [];
    const first = rawParts[0];
    if (!first || (first[0] !== "H" && first[0] !== "A") || rawParts.some((p) => !p || !ALNUM_DASH_RE.test(p))) {
      const f = this._h.get(text) || null;
      return [createMorphPart({
        code: text,
        facets: f || {},
        resolved: Boolean(f),
        unmappedReason: f ? null : "sin_equivalencia_exacta",
      })];
    }
    let language = first[0];
    return rawParts.map((p, i) => {
      const hasExplicit = (p[0] === "H" || p[0] === "A") && this._h.has(p);
      if (i === 0 || hasExplicit) language = p[0];
      const code = i === 0 || hasExplicit ? p : language + p;
      const f = this._h.get(code) || null;
      return createMorphPart({
        code,
        facets: f || {},
        resolved: Boolean(f && Object.keys(f).length),
        unmappedReason: f ? null : "sin_equivalencia_exacta",
      });
    });
  }

  _decodeHebrew(rawCode, body, segments = [], form = "") {
    const parts = this._decodeHebrewParts(body);
    const hasDoubleSlash = rawCode.includes("//") || body.includes("//") || String(form).includes("//");
    const complete = parts.length > 0 && parts.every((p) => p.resolved);
    const isOrientative = parts.some((p) => Object.keys(p.facets || {}).some((k) => ORIENTATIVE_AXES.has(k)));
    const lang = parts[0]?.code?.startsWith("A") ? SearchLang.ARC : SearchLang.HE;

    const suffix = String(form).split("\\").slice(1);
    const trailingPunct = suffix.every((x) => TRAILING_HE_PUNCT_RE.test(x) || HE_PARASHAH_RE.test(x));
    const aligned =
      !hasDoubleSlash &&
      Array.isArray(segments) &&
      segments.length === parts.length &&
      parts.length > 1 &&
      trailingPunct &&
      complete &&
      segments.every((x) => /[\u05d0-\u05ea]/u.test(x));

    const facets = parts.length === 1 ? parts[0].facets : {};
    const sourceSystemNote = hasDoubleSlash
      ? "Anotación TEHMC con doble barra (//): segmentos decodificados sin alineación superficial."
      : isOrientative
        ? "En hebreo y arameo acción, voz, tiempo y modo inferidos por STEP son orientativos y dependen del contexto."
        : null;

    return createMorphAnalysis({
      rawCode,
      system: MorphSystem.TEHMC,
      lang,
      facets,
      isOrientative,
      complete,
      aligned,
      unmappedReason: complete ? null : "sin_equivalencia_exacta",
      parts,
      sourceSystemNote,
    });
  }

  _decodeGreekParts(text) {
    const rawParts = text.split(/\s+\+\s+/);
    const head = rawParts[0].trim();
    if (!ALNUM_DASH_RE.test(head)) {
      const f = this._g.get(text) || null;
      return [createMorphPart({
        code: text,
        facets: f || {},
        resolved: Boolean(f),
        unmappedReason: f ? null : "sin_equivalencia_exacta",
      })];
    }
    const headFacets = this._g.get(head) || null;
    const out = [createMorphPart({
      code: head,
      facets: headFacets || {},
      resolved: Boolean(headFacets && Object.keys(headFacets).length),
      unmappedReason: headFacets ? null : "sin_equivalencia_exacta",
    })];
    for (const p of rawParts.slice(1)) {
      const m = TEGMC_CONSTITUENT_RE.exec(p.trim());
      if (!m) {
        const f = this._g.get(text) || null;
        return [createMorphPart({
          code: text,
          facets: f || {},
          resolved: Boolean(f),
          unmappedReason: f ? null : "sin_equivalencia_exacta",
        })];
      }
      const f = this._g.get(m[2]) || null;
      out.push(createMorphPart({
        code: m[2],
        strong: canonicalizeStrongCode(m[1]),
        facets: f || {},
        resolved: Boolean(f && Object.keys(f).length),
        unmappedReason: f ? null : "sin_equivalencia_exacta",
      }));
    }
    return out;
  }

  _decodeGreek(rawCode, body) {
    const parts = this._decodeGreekParts(body);
    const complete = parts.length > 0 && parts.every((p) => p.resolved);
    const facets = parts.length === 1 ? parts[0].facets : {};
    const sourceSystemNote = parts.length > 1
      ? "Anotación TEGMC compuesta: enumera constituyentes léxicos, no morfemas de superficie."
      : null;

    return createMorphAnalysis({
      rawCode,
      system: MorphSystem.TEGMC,
      lang: SearchLang.GRC,
      facets,
      isOrientative: false,
      complete,
      aligned: false,
      unmappedReason: complete ? null : "sin_equivalencia_exacta",
      parts,
      sourceSystemNote,
    });
  }

  _decodeRobinson(rawCode, body) {
    const exact = this._g.get(body) || null;
    if (exact && Object.keys(exact).length) {
      return createMorphAnalysis({
        rawCode,
        system: MorphSystem.ROBINSON,
        lang: SearchLang.GRC,
        facets: exact,
        isOrientative: false,
        complete: true,
        aligned: false,
        unmappedReason: null,
        parts: [createMorphPart({ code: body, facets: exact, resolved: true })],
        sourceSystemNote: "equivalencia_exacta_tegmc",
      });
    }
    return createMorphAnalysis({
      rawCode,
      system: MorphSystem.ROBINSON,
      lang: SearchLang.GRC,
      facets: {},
      isOrientative: false,
      complete: false,
      aligned: false,
      unmappedReason: "sin_equivalencia_exacta",
      parts: [createMorphPart({ code: body, resolved: false, unmappedReason: "sin_equivalencia_exacta" })],
      sourceSystemNote: "Código Robinson sin equivalencia biunívoca exacta en el registro TEGMC.",
    });
  }

  decode(raw, opts = {}) {
    const text = String(raw ?? "").trim();
    const hintSystem = opts.hintSystem || null;
    if (!text) {
      return createMorphAnalysis({
        rawCode: "",
        system: hintSystem || MorphSystem.UNKNOWN,
        lang: SearchLang.AUTO,
        complete: false,
        unmappedReason: "codigo_vacio",
      });
    }
    let effectiveSystem = hintSystem;
    let body = text;
    if (text.length > 2 && text[1] === ":") {
      const p = text[0].toUpperCase();
      const rest = text.slice(2).trim();
      if (p === "H" || p === "A") {
        if (!effectiveSystem) effectiveSystem = MorphSystem.TEHMC;
        body = this._h.has(rest) || rest.includes("/") ? rest : p + rest;
      } else if (p === "G") {
        if (!effectiveSystem) effectiveSystem = MorphSystem.TEGMC;
        body = rest;
      }
    }
    if (!effectiveSystem) {
      if (this._h.has(body) || (body.includes("/") && (body.startsWith("H") || body.startsWith("A")))) {
        effectiveSystem = MorphSystem.TEHMC;
      } else if (this._g.has(body) || body.includes(" + ")) {
        effectiveSystem = MorphSystem.TEGMC;
      } else if (ROBINSON_SHAPE_RE.test(body)) {
        effectiveSystem = MorphSystem.ROBINSON;
      } else {
        effectiveSystem = MorphSystem.UNKNOWN;
      }
    }

    switch (effectiveSystem) {
      case MorphSystem.TEHMC:
        return this._decodeHebrew(text, body, opts.segments || [], opts.form || "");
      case MorphSystem.TEGMC:
        return this._decodeGreek(text, body);
      case MorphSystem.ROBINSON:
        return this._decodeRobinson(text, body);
      case MorphSystem.LXX_OS:
        return createMorphAnalysis({
          rawCode: text,
          system: MorphSystem.LXX_OS,
          lang: SearchLang.GRC,
          complete: false,
          unmappedReason: "sin_equivalencia_exacta",
          sourceSystemNote: "OpenScriptorium/LXX preservado sin mapeo automático.",
        });
      default:
        return createMorphAnalysis({
          rawCode: text,
          system: MorphSystem.UNKNOWN,
          lang: SearchLang.AUTO,
          complete: false,
          unmappedReason: "sin_equivalencia_exacta",
        });
    }
  }

  static fromDataset(dataset, strictCounts = true) {
    const revision = String(dataset?.revision || "");
    const entries = dataset?.entries;
    if (!entries || typeof entries !== "object") {
      throw new Error("Inventario morfológico sin objeto 'entries'.");
    }
    const hMap = buildMap(entries.H);
    const gMap = buildMap(entries.G);
    if (strictCounts) {
      if (revision !== EXPECTED_MORPH_REVISION) {
        throw new Error(`Revisión inesperada de step-morfologia-es: ${revision}`);
      }
      if (hMap.size !== EXPECTED_TEHMC_COUNT) {
        throw new Error(`Conteo TEHMC inesperado: ${hMap.size} (esperado ${EXPECTED_TEHMC_COUNT})`);
      }
      if (gMap.size !== EXPECTED_TEGMC_COUNT) {
        throw new Error(`Conteo TEGMC inesperado: ${gMap.size} (esperado ${EXPECTED_TEGMC_COUNT})`);
      }
    }
    return new MorphCodeRegistry(revision, hMap, gMap);
  }
}

let cachedWebRegistry = null;

/** Reutiliza ../strong/datos/step-morfologia-es.json sin duplicarlo. */
export async function loadWebMorphRegistry(url = "../strong/datos/step-morfologia-es.json?v=080") {
  if (cachedWebRegistry) return cachedWebRegistry;
  cachedWebRegistry = fetch(url, { credentials: "omit" })
    .then((r) => {
      if (!r.ok) throw new Error("Inventario morfológico no disponible.");
      return r.json();
    })
    .then((d) => MorphCodeRegistry.fromDataset(d, true))
    .catch((e) => {
      cachedWebRegistry = null;
      throw e;
    });
  return cachedWebRegistry;
}
