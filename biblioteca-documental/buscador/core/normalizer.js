// SN-INV-01.08 · Normalización Unicode multilingüe fiel (ES con distinción estricta `n` vs `ñ`, HE/ARC RTL, GRC politónico, transliteración y códigos Strong).
import { SearchLang } from "./contracts.js?v=010823-fix1";

const ENYE_SENTINEL = "\uE001";
const COMBINING_MARKS_RE = /\p{M}+/gu;
const HEBREW_NIQQUD_RE = /[\u0591-\u05C7]/g;
const HEBREW_FINAL_MAP = new Map([
  ["ך", "כ"],
  ["ם", "מ"],
  ["ן", "נ"],
  ["ף", "פ"],
  ["ץ", "צ"],
]);
const TRANSLIT_MAP = new Map([
  ["ā", "a"], ["ē", "e"], ["ī", "i"], ["ō", "o"], ["ū", "u"],
  ["ḥ", "h"], ["ṭ", "t"], ["ṣ", "s"], ["ś", "s"], ["š", "s"],
  ["ḏ", "d"], ["ṯ", "t"], ["ḫ", "h"], ["ġ", "g"],
  ["ʾ", ""], ["ʿ", ""], ["’", ""], ["‘", ""], ["ʼ", ""],
]);
const TRANSLIT_HINT_RE = /[āēīōūĀĒĪŌŪḥḤṭṬṣṢśŚšŠḏḎṯṮḫḪġĠʾʿʼ]/;
const SPANISH_HINT_RE = /[áéíóúüñÁÉÍÓÚÜÑ¿¡]/;
const STRONG_RE = /^([HGhg])0*(\d{1,5})([A-Za-z]?)$/;

export function detectLanguage(text, hint = SearchLang.AUTO) {
  if (hint && hint !== SearchLang.AUTO) return hint;
  const s = String(text ?? "").normalize("NFC");
  let he = 0, gr = 0, lat = 0, tr = 0, es = 0;
  for (const ch of s) {
    const cp = ch.codePointAt(0);
    if (cp >= 0x0590 && cp <= 0x05ff) he++;
    else if ((cp >= 0x0370 && cp <= 0x03ff) || (cp >= 0x1f00 && cp <= 0x1fff)) gr++;
    else if (TRANSLIT_HINT_RE.test(ch)) { lat++; tr++; }
    else if (SPANISH_HINT_RE.test(ch)) { lat++; es++; }
    else if ((cp >= 0x41 && cp <= 0x5a) || (cp >= 0x61 && cp <= 0x7a)) lat++;
  }
  if (he > 0 && he >= gr) return SearchLang.HE;
  if (gr > 0) return SearchLang.GRC;
  if (tr > 0) return SearchLang.TRANSLIT;
  if (es > 0) return SearchLang.ES;
  if (lat > 0) return SearchLang.ES;
  return SearchLang.AUTO;
}

export function normalize(input, lang = SearchLang.AUTO, exactDiacritics = false, foldFinalLetters = true) {
  const raw = String(input ?? "").normalize("NFC").trim();
  if (!raw) return "";
  const effective = lang === SearchLang.AUTO ? detectLanguage(raw) : lang;

  let out;
  if (effective === SearchLang.HE || effective === SearchLang.ARC) {
    out = raw.replace(/\u05BE/g, " "); // maqaf -> espacio
    if (!exactDiacritics) out = out.replace(HEBREW_NIQQUD_RE, "");
    if (foldFinalLetters) {
      let mapped = "";
      for (const ch of out) mapped += HEBREW_FINAL_MAP.get(ch) || ch;
      out = mapped;
    }
    return out.replace(/\s+/g, " ").trim();
  }

  if (effective === SearchLang.GRC) {
    out = raw.toLowerCase();
    if (!exactDiacritics) {
      out = out.normalize("NFD").replace(COMBINING_MARKS_RE, "").normalize("NFC");
    }
    if (foldFinalLetters) out = out.replace(/ς/g, "σ");
    return out.replace(/\s+/g, " ").trim();
  }

  if (effective === SearchLang.TRANSLIT) {
    out = raw.toLowerCase();
    if (!exactDiacritics) {
      let mapped = "";
      for (const ch of out) mapped += TRANSLIT_MAP.has(ch) ? TRANSLIT_MAP.get(ch) : ch;
      out = mapped.normalize("NFD").replace(COMBINING_MARKS_RE, "").normalize("NFC");
    }
    return out.replace(/\s+/g, " ").trim();
  }

  // Español / texto latino: SIEMPRE preserva distinción `ñ` vs `n` (tanto NFC como NFD).
  if (exactDiacritics) {
    return raw.toLowerCase().replace(/\s+/g, " ").trim();
  }
  out = raw.toLowerCase()
    .replace(/n\u0303/g, ENYE_SENTINEL)
    .replace(/ñ/g, ENYE_SENTINEL)
    .normalize("NFD")
    .replace(COMBINING_MARKS_RE, "")
    .normalize("NFC")
    .replace(new RegExp(ENYE_SENTINEL, "g"), "ñ");
  return out.replace(/\s+/g, " ").trim();
}

export function canonicalizeStrongCode(raw) {
  const clean = String(raw ?? "").trim();
  const m = STRONG_RE.exec(clean);
  if (!m) return null;
  const prefix = m[1].toUpperCase();
  const num = parseInt(m[2], 10);
  const max = prefix === "H" ? 8674 : 5624;
  if (!Number.isInteger(num) || num < 1 || num > max) return null;
  const suffix = (m[3] || "").toLowerCase();
  return `${prefix}${num}${suffix}`;
}

export function strongTokenMatch(rawField, targetCanonical) {
  if (!rawField || !targetCanonical) return false;
  const target = String(targetCanonical).toUpperCase();
  const tokens = String(rawField).toUpperCase().split(/[\s,;|/]+/);
  for (const tok of tokens) {
    const canon = canonicalizeStrongCode(tok);
    if (canon && canon.toUpperCase() === target) return true;
  }
  return false;
}
