// SN-INV-01.08 · Analizador de consultas (66 libros, rangos intercapítulo, frases exactas, Strong, morfología y AST booleano NOT > AND > OR).
import { SearchLang, SearchMode } from "./contracts.js?v=0306-1";
import { canonicalizeStrongCode, detectLanguage, normalize } from "./normalizer.js?v=0306-1";

export const CANON_BOOKS = Object.freeze([
  ["GEN", "Génesis", ["genesis", "gen", "gn"]],
  ["EXO", "Éxodo", ["exodo", "exo", "ex"]],
  ["LEV", "Levítico", ["levitico", "lev", "lv"]],
  ["NUM", "Números", ["numeros", "num", "nm"]],
  ["DEU", "Deuteronomio", ["deuteronomio", "deu", "dt"]],
  ["JOS", "Josué", ["josue", "jos"]],
  ["JDG", "Jueces", ["jueces", "jue", "jdg"]],
  ["RUT", "Rut", ["rut", "rt"]],
  ["1SA", "1 Samuel", ["1 samuel", "1 sam", "1sa"]],
  ["2SA", "2 Samuel", ["2 samuel", "2 sam", "2sa"]],
  ["1KI", "1 Reyes", ["1 reyes", "1 re", "1ki", "1ry"]],
  ["2KI", "2 Reyes", ["2 reyes", "2 re", "2ki", "2ry"]],
  ["1CH", "1 Crónicas", ["1 cronicas", "1 cro", "1cr", "1ch"]],
  ["2CH", "2 Crónicas", ["2 cronicas", "2 cro", "2cr", "2ch"]],
  ["EZR", "Esdras", ["esdras", "esd", "ezr"]],
  ["NEH", "Nehemías", ["nehemias", "neh", "ne"]],
  ["EST", "Ester", ["ester", "est"]],
  ["JOB", "Job", ["job", "jb"]],
  ["PSA", "Salmos", ["salmos", "salmo", "sal", "psa", "sl"]],
  ["PRO", "Proverbios", ["proverbios", "prov", "pro", "pr"]],
  ["ECC", "Eclesiastés", ["eclesiastes", "ecl", "ecc", "ec"]],
  ["SNG", "Cantares", ["cantares", "cantar", "cant", "cnt", "sng", "ct"]],
  ["ISA", "Isaías", ["isaias", "isa", "is"]],
  ["JER", "Jeremías", ["jeremias", "jer", "jr"]],
  ["LAM", "Lamentaciones", ["lamentaciones", "lam", "lm"]],
  ["EZK", "Ezequiel", ["ezequiel", "eze", "ezk", "ez"]],
  ["DAN", "Daniel", ["daniel", "dan", "dn"]],
  ["HOS", "Oseas", ["oseas", "ose", "hos", "os"]],
  ["JOL", "Joel", ["joel", "joe", "jol", "jl"]],
  ["AMO", "Amós", ["amos", "amo", "am"]],
  ["OBA", "Abdías", ["abdias", "abd", "oba", "ab"]],
  ["JON", "Jonás", ["jonas", "jon"]],
  ["MIC", "Miqueas", ["miqueas", "miq", "mic"]],
  ["NAM", "Nahúm", ["nahum", "nah", "nam", "na"]],
  ["HAB", "Habacuc", ["habacuc", "hab"]],
  ["ZEP", "Sofonías", ["sofonias", "sof", "zep"]],
  ["HAG", "Hageo", ["hageo", "hag", "hg"]],
  ["ZEC", "Zacarías", ["zacarias", "zac", "zec"]],
  ["MAL", "Malaquías", ["malaquias", "mal"]],
  ["MAT", "Mateo", ["mateo", "mat", "mt"]],
  ["MRK", "Marcos", ["marcos", "mar", "mrk", "mc"]],
  ["LUK", "Lucas", ["lucas", "luc", "luk", "lc"]],
  ["JHN", "Juan", ["juan", "jhn", "jn"]],
  ["ACT", "Hechos", ["hechos", "hech", "hch", "act"]],
  ["ROM", "Romanos", ["romanos", "rom", "rm", "ro"]],
  ["1CO", "1 Corintios", ["1 corintios", "1 cor", "1co"]],
  ["2CO", "2 Corintios", ["2 corintios", "2 cor", "2co"]],
  ["GAL", "Gálatas", ["galatas", "gal", "ga"]],
  ["EPH", "Efesios", ["efesios", "efe", "eph", "ef"]],
  ["PHP", "Filipenses", ["filipenses", "fil", "php", "flp"]],
  ["COL", "Colosenses", ["colosenses", "col"]],
  ["1TH", "1 Tesalonicenses", ["1 tesalonicenses", "1 tes", "1ts", "1th"]],
  ["2TH", "2 Tesalonicenses", ["2 tesalonicenses", "2 tes", "2ts", "2th"]],
  ["1TI", "1 Timoteo", ["1 timoteo", "1 tim", "1ti"]],
  ["2TI", "2 Timoteo", ["2 timoteo", "2 tim", "2ti"]],
  ["TIT", "Tito", ["tito", "tit"]],
  ["PHM", "Filemón", ["filemon", "flm", "phm"]],
  ["HEB", "Hebreos", ["hebreos", "heb", "he"]],
  ["JAS", "Santiago", ["santiago", "stg", "jas", "sant"]],
  ["1PE", "1 Pedro", ["1 pedro", "1 ped", "1pe", "1p"]],
  ["2PE", "2 Pedro", ["2 pedro", "2 ped", "2pe", "2p"]],
  ["1JN", "1 Juan", ["1 juan", "1 jn", "1jn"]],
  ["2JN", "2 Juan", ["2 juan", "2 jn", "2jn"]],
  ["3JN", "3 Juan", ["3 juan", "3 jn", "3jn"]],
  ["JUD", "Judas", ["judas", "jud"]],
  ["REV", "Apocalipsis", ["apocalipsis", "apoc", "apo", "ap", "rev"]],
].map(([code, name, aliases]) => ({ code, name, aliases })));

export const BOOK_BY_CODE = Object.freeze(Object.fromEntries(CANON_BOOKS.map((b) => [b.code, b])));

const aliasPairs = CANON_BOOKS
  .flatMap((spec) =>
    [...spec.aliases, normalize(spec.name, SearchLang.ES)].map((a) => [normalize(a, SearchLang.ES).replace(/\./g, ""), spec])
  )
  .filter(([a], i, arr) => arr.findIndex(([x]) => x === a) === i)
  .sort((a, b) => b[0].length - a[0].length);

const BOOK_MAP = new Map(aliasPairs);
const ALIAS_ALT = aliasPairs.map(([a]) => a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
const BIBLE_REF_RE = new RegExp(
  `(?<![A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9])(${ALIAS_ALT})\\.?\\s+(\\d{1,3})(?::(\\d{1,3})(?:\\s*[-–—]\\s*(?:(\\d{1,3}):)?(\\d{1,3}))?)?(?![A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9:])`,
  "gi"
);
const SN_STUDY_ID_RE = /^SN-\d{3,4}(?:\.\d+)?$/i;
const MORPH_RE = /^(?:[HAG]:[A-Za-z0-9/\\-]+|[A-Z]{1,3}-[A-Z0-9]{2,5}(?:-[A-Z0-9]{1,3})*|[HA](?:R[a-z]?|T[acdijmnor]|C|c|D|V[A-Za-z][a-z0-9]{2,5}|N[acgopt][a-z]{1,4}|A[aco][a-z]{3,4}|S(?:[dnh]|p[123][bfm][sp])|P(?:i|p[123][bfm][sp]))(?:\/{1,2}[A-Za-z0-9-]+)*)$/;
const ROBINSON_FALLBACK_RE = /^[A-Z]{1,3}-[A-Z0-9]{2,5}(?:-[A-Z0-9]{1,3})*$/;

function foldPreserveLen(text) {
  let out = "";
  for (const ch of text) {
    switch (ch) {
      case "á": case "à": case "ä": case "â": case "Á": case "À": case "Ä": case "Â": out += "a"; break;
      case "é": case "è": case "ë": case "ê": case "É": case "È": case "Ë": case "Ê": out += "e"; break;
      case "í": case "ì": case "ï": case "î": case "Í": case "Ì": case "Ï": case "Î": out += "i"; break;
      case "ó": case "ò": case "ö": case "ô": case "Ó": case "Ò": case "Ö": case "Ô": out += "o"; break;
      case "ú": case "ù": case "ü": case "û": case "Ú": case "Ù": case "Ü": case "Û": out += "u"; break;
      case "Ñ": out += "ñ"; break;
      default: out += ch.toLowerCase();
    }
  }
  return out;
}

function splitQuotes(input, warnings) {
  const out = [];
  let buf = "", inQ = false;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (ch === "\"" || ch === "“" || ch === "”") {
      if (buf.length) out.push({ text: buf, quoted: inQ });
      buf = "";
      inQ = !inQ;
    } else {
      buf += ch;
    }
  }
  if (inQ) warnings.push("Comillas sin cerrar: se tomó el resto como frase exacta.");
  if (buf.length) out.push({ text: buf, quoted: inQ });
  return out;
}

function tokenizeFragment(frag, hintLang, exactDiacritics, foldFinalLetters, tokens, strongCodes, morphTerms, modes, morphRegistry = null) {
  const spaced = frag.replace(/([()!])/g, " $1 ").replace(/&&/g, " && ").replace(/\|\|/g, " || ");
  for (const rawPiece of spaced.split(/\s+/)) {
    const piece = rawPiece.trim();
    if (!piece) continue;
    if (piece === "(") { tokens.push({ type: "LPAREN" }); continue; }
    if (piece === ")") { tokens.push({ type: "RPAREN" }); continue; }
    if (piece === "&&" || piece === "Y" || /^AND$/i.test(piece)) {
      tokens.push({ type: "OP", op: "AND" }); continue;
    }
    if (piece === "||" || piece === "O" || /^OR$/i.test(piece)) {
      tokens.push({ type: "OP", op: "OR" }); continue;
    }
    if (piece === "!" || piece === "NO" || /^NOT$/i.test(piece)) {
      tokens.push({ type: "OP", op: "NOT" }); continue;
    }
    // Protección frente a autocorrección móvil ("NO" -> "No") exclusivamente tras operador Y/O/AND/OR.
    const prev = tokens[tokens.length - 1];
    if (/^no$/i.test(piece) && prev?.type === "OP" && (prev.op === "AND" || prev.op === "OR")) {
      tokens.push({ type: "OP", op: "NOT" }); continue;
    }
    if (/^(?:morf|morph):/i.test(piece)) {
      const val = piece.slice(piece.indexOf(":") + 1).trim();
      if (val) {
        const norm = normalize(val, SearchLang.ES, exactDiacritics, foldFinalLetters);
        tokens.push({ type: "MORPH", raw: piece, normalized: norm });
        morphTerms.push(norm);
        modes.add(SearchMode.MORPHOLOGICAL);
      }
      continue;
    }
    if (/^(?:lema|lemma|forma|form|raiz|raíz|root|lxx|morf_lxx|morf_orig|tr|translit):/i.test(piece)) {
      const idxColon = piece.indexOf(":");
      const val = piece.slice(idxColon + 1).trim();
      if (val) {
        tokens.push({ type: "TERM", raw: piece, normalized: normalize(val, SearchLang.AUTO, exactDiacritics, foldFinalLetters), lang: detectLanguage(val, hintLang) });
        modes.add(SearchMode.LEXICAL);
      }
      continue;
    }
    if (!SN_STUDY_ID_RE.test(piece)) {
      const regMorph = morphRegistry?.normalizeQueryMorphToken?.(piece) || null;
      if (regMorph) {
        tokens.push({ type: "MORPH", raw: piece, normalized: regMorph });
        morphTerms.push(regMorph);
        modes.add(SearchMode.MORPHOLOGICAL);
        continue;
      }
      const useFallback = morphRegistry
        ? (piece.startsWith("H:") || piece.startsWith("A:") || piece.startsWith("G:") || ROBINSON_FALLBACK_RE.test(piece))
        : MORPH_RE.test(piece);
      if (useFallback) {
        tokens.push({ type: "MORPH", raw: piece, normalized: piece });
        morphTerms.push(piece);
        modes.add(SearchMode.MORPHOLOGICAL);
        continue;
      }
    }
    const strong = canonicalizeStrongCode(piece);
    if (strong) {
      tokens.push({ type: "STRONG", raw: piece, canonical: strong });
      strongCodes.push(strong);
      modes.add(SearchMode.LEXICAL);
      continue;
    }
    const cleaned = piece.replace(/^[,;.:¿?¡[\]]+|[,;.:¿?¡[\]]+$/g, "");
    if (!cleaned) continue;
    const tLang = detectLanguage(cleaned, hintLang);
    const norm = normalize(cleaned, tLang, exactDiacritics, foldFinalLetters);
    if (norm) {
      tokens.push({ type: "TERM", raw: cleaned, normalized: norm, lang: tLang });
      if (tLang === SearchLang.HE || tLang === SearchLang.ARC || tLang === SearchLang.GRC || tLang === SearchLang.TRANSLIT) {
        modes.add(SearchMode.LEXICAL);
      } else {
        modes.add(SearchMode.TEXT);
      }
    }
  }
}

function buildAst(tokens, warnings) {
  if (!tokens.length) return null;
  let pos = 0;
  const peek = () => tokens[pos] || null;
  const isPrimaryStart = (t) => t && ["TERM", "PHRASE", "STRONG", "REF", "MORPH", "LPAREN"].includes(t.type);

  function parseOr() {
    let left = parseAnd();
    while (peek()?.type === "OP" && peek().op === "OR") {
      pos++;
      const right = parseAnd();
      if (left && right) left = { type: "OR", left, right };
      else if (right) left = right;
    }
    return left;
  }

  function parseAnd() {
    let left = parseNot();
    while (true) {
      const p = peek();
      if (p?.type === "OP" && p.op === "AND") {
        pos++;
        const right = parseNot();
        if (left && right) left = { type: "AND", left, right };
        else if (right) left = right;
      } else if (isPrimaryStart(p) || (p?.type === "OP" && p.op === "NOT")) {
        const right = parseNot();
        if (left && right) left = { type: "AND", left, right };
        else if (right) left = right;
      } else {
        break;
      }
    }
    return left;
  }

  function parseNot() {
    if (peek()?.type === "OP" && peek().op === "NOT") {
      pos++;
      const expr = parseNot();
      if (expr) return { type: "NOT", expr };
      warnings.push("Operador NO sin operando.");
      return null;
    }
    return parsePrimary();
  }

  function parsePrimary() {
    const t = peek();
    if (!t) return null;
    if (t.type === "LPAREN") {
      pos++;
      const inner = parseOr();
      if (peek()?.type === "RPAREN") pos++;
      else warnings.push("Paréntesis sin cerrar.");
      return inner;
    }
    if (t.type === "RPAREN") { pos++; return null; }
    pos++;
    if (t.type === "TERM" || t.type === "PHRASE" || t.type === "STRONG" || t.type === "REF" || t.type === "MORPH") {
      return t;
    }
    return null;
  }

  return parseOr();
}

export function evalAst(node, leafFn) {
  if (!node) return false;
  switch (node.type) {
    case "AND": return evalAst(node.left, leafFn) && evalAst(node.right, leafFn);
    case "OR": return evalAst(node.left, leafFn) || evalAst(node.right, leafFn);
    case "NOT": return !evalAst(node.expr, leafFn);
    default: return Boolean(leafFn(node));
  }
}

export function collectPositiveTerms(query) {
  const out = [];
  function walk(node, negated) {
    if (!node) return;
    if (node.type === "NOT") { walk(node.expr, !negated); return; }
    if (node.type === "AND" || node.type === "OR") { walk(node.left, negated); walk(node.right, negated); return; }
    if (!negated && (node.type === "TERM" || node.type === "PHRASE")) out.push(node.normalized);
  }
  walk(query.booleanAst, false);
  return out;
}

export function parseQuery(rawInput, opts = {}) {
  const raw = String(rawInput ?? "").trim();
  const filters = {
    domains: opts.filters?.domains || opts.domains || [],
    editions: opts.filters?.editions || opts.editions || [],
    scope: opts.filters?.scope || opts.scope || "all", // all | public | private
    bookIds: opts.filters?.bookIds || opts.bookIds || [],
    language: opts.filters?.language || opts.language || SearchLang.AUTO,
    includePrivate: (opts.filters?.includePrivate ?? opts.includePrivate) !== false,
    includeTechnical: Boolean(opts.filters?.includeTechnical ?? opts.includeTechnical),
    lemmas: Array.isArray(opts.filters?.lemmas) ? opts.filters.lemmas.map((x) => String(x).trim()).filter(Boolean) : [],
    forms: Array.isArray(opts.filters?.forms) ? opts.filters.forms.map((x) => String(x).trim()).filter(Boolean) : [],
    roots: Array.isArray(opts.filters?.roots) ? opts.filters.roots.map((x) => String(x).trim()).filter(Boolean) : [],
    strongCodes: Array.isArray(opts.filters?.strongCodes) ? opts.filters.strongCodes.map((x) => canonicalizeStrongCode(x)).filter(Boolean) : [],
    morphAxes: opts.filters?.morphAxes && typeof opts.filters.morphAxes === "object" ? opts.filters.morphAxes : {},
    morphSystem: opts.filters?.morphSystem || null,
  };
  const exactDiacritics = Boolean(opts.exactDiacritics);
  const foldFinalLetters = opts.foldFinalLetters !== false;
  const morphRegistry = opts.morphRegistry || null;
  const warnings = [];

  const hasFilterLing =
    filters.lemmas.length > 0 ||
    filters.forms.length > 0 ||
    filters.roots.length > 0 ||
    filters.strongCodes.length > 0 ||
    Object.values(filters.morphAxes).some((v) => (Array.isArray(v) ? v.length > 0 : Boolean(v))) ||
    Boolean(filters.morphSystem);

  if (!raw && !hasFilterLing) {
    return {
      queryId: opts.queryId || 0,
      rawText: "",
      normalizedText: "",
      detectedLang: filters.language,
      modes: [],
      parsedTokens: [],
      booleanAst: null,
      bibleRefs: [],
      strongCodes: [],
      morphTerms: [],
      filters,
      limitPerProvider: opts.limitPerProvider || 40,
      offset: opts.offset || 0,
      pageSize: opts.pageSize || 25,
      exactDiacritics,
      foldFinalLetters,
      requireCompleteForBoolean: false,
      timeoutMs: opts.timeoutMs || 15000,
      warnings,
    };
  }

  const detectedLang = detectLanguage(raw, filters.language);
  const tokens = [];
  const bibleRefs = [];
  const strongCodes = [];
  const morphTerms = [];
  const modes = new Set();

  for (const seg of splitQuotes(raw, warnings)) {
    if (seg.quoted) {
      const norm = normalize(seg.text, detectedLang, exactDiacritics, foldFinalLetters);
      if (norm) {
        tokens.push({ type: "PHRASE", raw: seg.text, normalized: norm });
        modes.add(SearchMode.EXACT_PHRASE);
      }
      continue;
    }
    const folded = foldPreserveLen(seg.text);
    BIBLE_REF_RE.lastIndex = 0;
    let cursor = 0, m;
    while ((m = BIBLE_REF_RE.exec(folded)) !== null) {
      const prefix = seg.text.slice(cursor, m.index);
      if (prefix.trim()) {
        tokenizeFragment(prefix, filters.language, exactDiacritics, foldFinalLetters, tokens, strongCodes, morphTerms, modes, morphRegistry);
      }
      const bookKey = m[1].toLowerCase().replace(/\./g, "");
      const spec = BOOK_MAP.get(bookKey);
      if (spec) {
        const chapter = parseInt(m[2], 10);
        const verseStart = m[3] ? parseInt(m[3], 10) : null;
        const endChapter = m[4] ? parseInt(m[4], 10) : null;
        const verseEnd = m[5] ? parseInt(m[5], 10) : null;
        const ref = { bookId: spec.code, canonicalName: spec.name, chapter, verseStart, endChapter, verseEnd };
        bibleRefs.push(ref);
        tokens.push({ type: "REF", raw: seg.text.slice(m.index, m.index + m[0].length), ref });
        modes.add(SearchMode.BIBLE_REF);
      }
      cursor = m.index + m[0].length;
    }
    const tail = seg.text.slice(cursor);
    if (tail.trim()) {
      tokenizeFragment(tail, filters.language, exactDiacritics, foldFinalLetters, tokens, strongCodes, morphTerms, modes, morphRegistry);
    }
  }

  const hasExplicitBoolean = tokens.some((t) => t.type === "OP" || t.type === "LPAREN" || t.type === "RPAREN");
  if (hasExplicitBoolean) modes.add(SearchMode.BOOLEAN);
  if (filters.strongCodes.length) {
    for (const sc of filters.strongCodes) strongCodes.push(sc);
    modes.add(SearchMode.LEXICAL);
  }
  if (filters.lemmas.length || filters.forms.length || filters.roots.length) {
    modes.add(SearchMode.LEXICAL);
  }
  if (Object.values(filters.morphAxes).some((v) => (Array.isArray(v) ? v.length > 0 : Boolean(v))) || filters.morphSystem) {
    modes.add(SearchMode.MORPHOLOGICAL);
  }
  if (opts.modeOverride && Object.values(SearchMode).includes(opts.modeOverride)) {
    modes.add(opts.modeOverride);
  }
  if (!modes.size && tokens.length) modes.add(SearchMode.TEXT);

  const ast = buildAst(tokens, warnings);
  const normalizedText = normalize(raw, filters.language, exactDiacritics, foldFinalLetters);

  return {
    queryId: opts.queryId || 0,
    rawText: raw,
    normalizedText,
    detectedLang,
    modes: [...modes],
    parsedTokens: tokens,
    booleanAst: ast,
    bibleRefs,
    strongCodes: [...new Set(strongCodes)],
    morphTerms: [...new Set(morphTerms)],
    filters,
    limitPerProvider: opts.limitPerProvider || 40,
    offset: opts.offset || 0,
    pageSize: opts.pageSize || 25,
    exactDiacritics,
    foldFinalLetters,
    requireCompleteForBoolean: hasExplicitBoolean,
    timeoutMs: opts.timeoutMs || 15000,
    warnings,
  };
}

export function formatBibleRef(ref) {
  if (!ref) return "";
  let s = `${ref.canonicalName || ref.bookId} ${ref.chapter}`;
  if (ref.verseStart != null) {
    s += `:${ref.verseStart}`;
    if (ref.endChapter != null && ref.endChapter !== ref.chapter) {
      s += `–${ref.endChapter}:${ref.verseEnd ?? ref.verseStart}`;
    } else if (ref.verseEnd != null && ref.verseEnd !== ref.verseStart) {
      s += `–${ref.verseEnd}`;
    }
  }
  return s;
}

export function matchesBooleanHit(hit, query) {
  if (!query.booleanAst) return true;
  const hay = normalize(`${hit.title} ${hit.snippet} ${hit.canonicalRef || ""}`, query.detectedLang, query.exactDiacritics, query.foldFinalLetters);
  return evalAst(query.booleanAst, (leaf) => {
    switch (leaf.type) {
      case "TERM":
      case "PHRASE":
      case "MORPH":
        return hay.includes(leaf.normalized);
      case "STRONG":
        return (hit.strongCodes || []).some((c) => c.toUpperCase() === leaf.canonical.toUpperCase()) ||
          hit.title.toUpperCase().includes(leaf.canonical.toUpperCase()) ||
          hit.snippet.toUpperCase().includes(leaf.canonical.toUpperCase());
      case "REF":
        return hit.target?.bookId === leaf.ref.bookId &&
          (hit.target?.chapter == null || hit.target.chapter === leaf.ref.chapter);
      default:
        return false;
    }
  });
}
