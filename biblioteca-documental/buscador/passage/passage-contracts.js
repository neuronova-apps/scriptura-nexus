// SN-INV-03.03 · Contratos comunes y normalizador unificado de referencias para la guía por pasaje bíblico.
// ES Module puro (cero dependencias externas). Paridad exacta con `PassageContracts.kt` de SNP Android.

export const PassageScope = Object.freeze({
  SINGLE_VERSE: "SINGLE_VERSE",
  VERSE_RANGE: "VERSE_RANGE",
  CROSS_CHAPTER_RANGE: "CROSS_CHAPTER_RANGE",
  FULL_CHAPTER: "FULL_CHAPTER",
});

export const LinkRelationType = Object.freeze({
  DIRECT: "DIRECT",
  INDIRECT: "INDIRECT",
  THEMATIC_DOCUMENTED: "THEMATIC_DOCUMENTED",
});

export const AnchorPrecision = Object.freeze({
  EXACT_VERSE: "EXACT_VERSE",
  EXACT_RANGE: "EXACT_RANGE",
  CHAPTER_GROUPED: "CHAPTER_GROUPED",
  TOKEN_COMPOSED: "TOKEN_COMPOSED",
  OUTGOING_LINK: "OUTGOING_LINK",
  THEMATIC_CONNECTION: "THEMATIC_CONNECTION",
});

export const VersificationStatus = Object.freeze({
  EXACTA: "EXACTA",
  AGRUPADA: "AGRUPADA",
  MULTIPLE: "MULTIPLE",
  AUSENTE: "AUSENTE",
  LIBRO_AUSENTE: "LIBRO_AUSENTE",
  MARCADA_REVISION: "MARCADA_REVISION",
});

const BOOKS = Object.freeze([
  ["GEN", "Génesis", "OT", false, ["gen", "genesis", "gn", "ge"]],
  ["EXO", "Éxodo", "OT", false, ["exo", "exodo", "ex"]],
  ["LEV", "Levítico", "OT", false, ["lev", "levitico", "lv", "le"]],
  ["NUM", "Números", "OT", false, ["num", "numeros", "nm", "nu"]],
  ["DEU", "Deuteronomio", "OT", false, ["deu", "deut", "deuteronomio", "dt"]],
  ["JOS", "Josué", "OT", false, ["jos", "josue"]],
  ["JDG", "Jueces", "OT", false, ["jdg", "jue", "jueces", "jc"]],
  ["RUT", "Rut", "OT", false, ["rut", "rt", "ru"]],
  ["1SA", "1 Samuel", "OT", false, ["1sa", "1s", "1 sam", "1 samuel"]],
  ["2SA", "2 Samuel", "OT", false, ["2sa", "2s", "2 sam", "2 samuel"]],
  ["1KI", "1 Reyes", "OT", false, ["1ki", "1r", "1re", "1 rey", "1 reyes"]],
  ["2KI", "2 Reyes", "OT", false, ["2ki", "2r", "2re", "2 rey", "2 reyes"]],
  ["1CH", "1 Crónicas", "OT", false, ["1ch", "1cr", "1 cro", "1 cronicas"]],
  ["2CH", "2 Crónicas", "OT", false, ["2ch", "2cr", "2 cro", "2 cronicas"]],
  ["EZR", "Esdras", "OT", false, ["ezr", "esd", "esdras"]],
  ["NEH", "Nehemías", "OT", false, ["neh", "ne", "nehemias"]],
  ["EST", "Ester", "OT", false, ["est", "es", "ester"]],
  ["JOB", "Job", "OT", false, ["job", "jb"]],
  ["PSA", "Salmos", "OT", false, ["psa", "ps", "sal", "sl", "salmo", "salmos"]],
  ["PRO", "Proverbios", "OT", false, ["pro", "pr", "prov", "proverbios"]],
  ["ECC", "Eclesiastés", "OT", false, ["ecc", "ec", "ecl", "eclesiastes"]],
  ["SNG", "Cantares", "OT", false, ["sng", "so", "cnt", "ct", "cant", "cantares", "cantar de los cantares"]],
  ["ISA", "Isaías", "OT", false, ["isa", "is", "isaias"]],
  ["JER", "Jeremías", "OT", false, ["jer", "je", "jr", "jeremias"]],
  ["LAM", "Lamentaciones", "OT", false, ["lam", "la", "lm", "lamentaciones"]],
  ["EZK", "Ezequiel", "OT", false, ["ezk", "eze", "ez", "ezeq", "ezequiel"]],
  ["DAN", "Daniel", "OT", false, ["dan", "da", "dn", "daniel"]],
  ["HOS", "Oseas", "OT", false, ["hos", "ho", "os", "oseas"]],
  ["JOL", "Joel", "OT", false, ["jol", "joe", "jl", "joel"]],
  ["AMO", "Amós", "OT", false, ["amo", "am", "amos"]],
  ["OBA", "Abdías", "OT", true, ["oba", "ob", "abd", "abdias"]],
  ["JON", "Jonás", "OT", false, ["jon", "jonas"]],
  ["MIC", "Miqueas", "OT", false, ["mic", "mi", "miq", "miqueas"]],
  ["NAM", "Nahúm", "OT", false, ["nam", "na", "nah", "nahum"]],
  ["HAB", "Habacuc", "OT", false, ["hab", "habacuc"]],
  ["ZEP", "Sofonías", "OT", false, ["zep", "sof", "sofonias"]],
  ["HAG", "Hageo", "OT", false, ["hag", "hg", "hageo"]],
  ["ZEC", "Zacarías", "OT", false, ["zec", "zac", "zacarias"]],
  ["MAL", "Malaquías", "OT", false, ["mal", "malaquias"]],
  ["MAT", "Mateo", "NT", false, ["mat", "mt", "mateo"]],
  ["MRK", "Marcos", "NT", false, ["mrk", "mk", "mr", "mc", "mar", "marcos"]],
  ["LUK", "Lucas", "NT", false, ["luk", "lk", "lc", "luc", "lucas"]],
  ["JHN", "Juan", "NT", false, ["jhn", "jn", "juan"]],
  ["ACT", "Hechos", "NT", false, ["act", "ac", "hch", "hech", "hechos"]],
  ["ROM", "Romanos", "NT", false, ["rom", "ro", "rm", "romanos"]],
  ["1CO", "1 Corintios", "NT", false, ["1co", "1 cor", "1 corintios"]],
  ["2CO", "2 Corintios", "NT", false, ["2co", "2 cor", "2 corintios"]],
  ["GAL", "Gálatas", "NT", false, ["gal", "ga", "galatas"]],
  ["EPH", "Efesios", "NT", false, ["eph", "ef", "efe", "efesios"]],
  ["PHP", "Filipenses", "NT", false, ["php", "fil", "flp", "filipenses"]],
  ["COL", "Colosenses", "NT", false, ["col", "colosenses"]],
  ["1TH", "1 Tesalonicenses", "NT", false, ["1th", "1ts", "1 tes", "1 tesalonicenses"]],
  ["2TH", "2 Tesalonicenses", "NT", false, ["2th", "2ts", "2 tes", "2 tesalonicenses"]],
  ["1TI", "1 Timoteo", "NT", false, ["1ti", "1 tim", "1 timoteo"]],
  ["2TI", "2 Timoteo", "NT", false, ["2ti", "2 tim", "2 timoteo"]],
  ["TIT", "Tito", "NT", false, ["tit", "tt", "tito"]],
  ["PHM", "Filemón", "NT", true, ["phm", "flm", "filemon"]],
  ["HEB", "Hebreos", "NT", false, ["heb", "he", "hebreos"]],
  ["JAS", "Santiago", "NT", false, ["jas", "stg", "sant", "santiago"]],
  ["1PE", "1 Pedro", "NT", false, ["1pe", "1p", "1 ped", "1 pedro"]],
  ["2PE", "2 Pedro", "NT", false, ["2pe", "2p", "2 ped", "2 pedro"]],
  ["1JN", "1 Juan", "NT", false, ["1jn", "1j", "1 jn", "1 juan"]],
  ["2JN", "2 Juan", "NT", true, ["2jn", "2j", "2 jn", "2 juan"]],
  ["3JN", "3 Juan", "NT", true, ["3jn", "3j", "3 jn", "3 juan"]],
  ["JUD", "Judas", "NT", true, ["jud", "judas"]],
  ["REV", "Apocalipsis", "NT", false, ["rev", "re", "ap", "apoc", "apocalipsis"]],
].map(([usfm, nameEs, testament, singleChapter, aliases]) => Object.freeze({
  usfm,
  nameEs,
  testament,
  singleChapter,
  aliases: Object.freeze(aliases),
})));

function foldAlias(raw) {
  return String(raw || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[.º°]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const BY_USFM = new Map();
const ALIAS_MAP = new Map();
for (const b of BOOKS) {
  BY_USFM.set(b.usfm, b);
  for (const key of [b.usfm, b.nameEs, ...b.aliases]) {
    const f = foldAlias(key);
    ALIAS_MAP.set(f, b);
    ALIAS_MAP.set(f.replace(/\s+/g, ""), b);
  }
}

export const BibleBookRegistry = Object.freeze({
  BOOKS,
  normalize(raw) {
    if (!raw) return null;
    const f = foldAlias(raw);
    if (!f) return null;
    return (ALIAS_MAP.get(f) || ALIAS_MAP.get(f.replace(/\s+/g, "")))?.usfm || null;
  },
  entry(rawOrUsfm) {
    const code = this.normalize(rawOrUsfm);
    return code ? BY_USFM.get(code) || null : null;
  },
  displayName(rawOrUsfm) {
    return this.entry(rawOrUsfm)?.nameEs || String(rawOrUsfm || "").trim();
  },
  isSingleChapter(rawOrUsfm) {
    return Boolean(this.entry(rawOrUsfm)?.singleChapter);
  },
});

const REF_LY_RE = /(?:https?:\/\/)?ref\.ly\/([1-3]?[A-Za-z]{2,4})(\d+)(?:\.(\d+)[a-z]?(?:[-–](?:(\d+)\.)?(\d+)[a-z]?)?)?/i;
const DOTTED_RE = /^([1-3]?[A-Za-z]{2,4})\.(\d+)(?:\.(\d+)[a-z]?(?:[-–](?:([1-3]?[A-Za-z]{2,4})\.)?(?:(\d+)\.)?(\d+)[a-z]?)?)?$/;
const ES_REF_RE = /^([1-3]?\s*[º°]?\s*[A-Za-zÁÉÍÓÚáéíóúÜüÑñ.]+(?:\s+de\s+los\s+[A-Za-zÁÉÍÓÚáéíóú]+)?)\s+(\d+)(?:\s*[:.]\s*(\d+)[a-z]?(?:\s*[-–]\s*(?:(\d+)\s*[:.]\s*)?(\d+)[a-z]?)?)?$/;

export function createPassageQuery(fields) {
  const chapterStart = Number(fields.chapterStart);
  const verseStart = fields.verseStart == null ? null : Number(fields.verseStart);
  const chapterEnd = verseStart == null ? chapterStart : Number(fields.chapterEnd ?? chapterStart);
  const verseEnd = verseStart == null ? null : Number(fields.verseEnd ?? verseStart);
  const scope = fields.scope || (
    verseStart == null
      ? PassageScope.FULL_CHAPTER
      : chapterEnd > chapterStart
        ? PassageScope.CROSS_CHAPTER_RANGE
        : verseEnd > verseStart
          ? PassageScope.VERSE_RANGE
          : PassageScope.SINGLE_VERSE
  );
  return Object.freeze({
    queryId: fields.queryId ?? 0,
    rawInput: String(fields.rawInput || ""),
    bookId: String(fields.bookId),
    canonicalBookName: String(fields.canonicalBookName || BibleBookRegistry.displayName(fields.bookId)),
    scope,
    chapterStart,
    verseStart,
    chapterEnd,
    verseEnd,
    selectedEditions: Array.isArray(fields.selectedEditions) ? [...fields.selectedEditions] : [],
    includeSections: Array.isArray(fields.includeSections) ? [...fields.includeSections] : [],
    includePrivate: fields.includePrivate !== false,
    includeDocumentaryReserves: fields.includeDocumentaryReserves !== false,
    preferStrictOverlay: fields.preferStrictOverlay !== false,
    timeoutMs: fields.timeoutMs ?? 5000,
    sliceBudgetMs: fields.sliceBudgetMs ?? 2500,
  });
}

export function createVersificationNote(fields) {
  return Object.freeze({
    editionId: String(fields.editionId || ""),
    coordinate: String(fields.coordinate || ""),
    status: fields.status || VersificationStatus.EXACTA,
    nativeLabels: Array.isArray(fields.nativeLabels) ? [...fields.nativeLabels] : [],
    occurrence: fields.occurrence ?? 1,
    mappingState: fields.mappingState ?? null,
    messageEs: String(fields.messageEs || ""),
    sourceRevision: fields.sourceRevision ?? null,
  });
}

export function createPassageItem(fields) {
  return Object.freeze({
    itemId: String(fields.itemId),
    sectionId: String(fields.sectionId),
    domain: fields.domain,
    relationType: fields.relationType,
    anchorPrecision: fields.anchorPrecision,
    sourceLabel: String(fields.sourceLabel || ""),
    editionOrWork: fields.editionOrWork ?? null,
    title: String(fields.title || ""),
    snippet: String(fields.snippet || ""),
    matchedRangeLabel: String(fields.matchedRangeLabel || ""),
    scopeNote: fields.scopeNote ?? null,
    provenance: String(fields.provenance || ""),
    evidenceRef: fields.evidenceRef ?? null,
    strongCodes: Array.isArray(fields.strongCodes) ? [...fields.strongCodes] : [],
    langTag: fields.langTag || "es",
    isPrivate: Boolean(fields.isPrivate),
    isDocumentaryReserve: Boolean(fields.isDocumentaryReserve),
    versificationNotes: Array.isArray(fields.versificationNotes) ? [...fields.versificationNotes] : [],
    target: fields.target || {},
  });
}

export function createPassageSection(fields) {
  const items = Array.isArray(fields.items) ? [...fields.items] : [];
  const totalCount = Number.isFinite(fields.totalCount) ? fields.totalCount : items.length;
  const loadedCount = Number.isFinite(fields.loadedCount) ? fields.loadedCount : items.length;
  return Object.freeze({
    sectionId: String(fields.sectionId),
    title: String(fields.title || ""),
    domain: fields.domain,
    relationType: fields.relationType,
    order: fields.order ?? 0,
    items,
    totalCount,
    loadedCount,
    hasMore: typeof fields.hasMore === "boolean" ? fields.hasMore : loadedCount < totalCount,
    completeness: fields.completeness || "COMPLETE",
    availability: fields.availability || "READY",
    versificationSummary: Array.isArray(fields.versificationSummary) ? [...fields.versificationSummary] : [],
    elapsedMs: fields.elapsedMs ?? 0,
    warning: fields.warning ?? null,
  });
}

export function createPassageReturnAnchor(fields) {
  return Object.freeze({
    query: fields.query,
    activeSectionId: fields.activeSectionId ?? null,
    sectionOffsets: { ...(fields.sectionOffsets || {}) },
    expandedSectionIds: Array.isArray(fields.expandedSectionIds) ? [...fields.expandedSectionIds] : [],
    scrollOffset: fields.scrollOffset ?? 0,
  });
}

export function parsePassageReference(rawInput, queryId = 0) {
  const raw = String(rawInput || "").trim();
  if (!raw) return null;

  const mk = (book, c1, v1, c2, v2) => {
    if (!book || c1 < 1 || c1 > 150 || c2 < c1 || c2 > 150) return null;
    const normV2 = v1 == null ? null : Math.max(v2 ?? v1, c2 === c1 ? v1 : 1);
    return createPassageQuery({
      queryId,
      rawInput: raw,
      bookId: book.usfm,
      canonicalBookName: book.nameEs,
      chapterStart: c1,
      verseStart: v1,
      chapterEnd: v1 == null ? c1 : c2,
      verseEnd: normV2,
    });
  };

  if (/ref\.ly\//i.test(raw)) {
    const m = REF_LY_RE.exec(raw);
    if (!m) return null;
    const book = BibleBookRegistry.entry(m[1]);
    if (!book) return null;
    const n1 = Number(m[2]);
    if (book.singleChapter && !m[3]) return mk(book, 1, n1, 1, n1);
    const v1 = m[3] ? Number(m[3]) : null;
    const c2 = m[4] ? Number(m[4]) : n1;
    const v2 = m[5] ? Number(m[5]) : v1;
    return mk(book, n1, v1, c2, v2);
  }

  let m = DOTTED_RE.exec(raw);
  if (m) {
    const book = BibleBookRegistry.entry(m[1]);
    const c1 = Number(m[2]);
    const v1 = m[3] ? Number(m[3]) : null;
    const c2 = m[5] ? Number(m[5]) : c1;
    const v2 = m[6] ? Number(m[6]) : v1;
    return mk(book, c1, v1, c2, v2);
  }

  m = ES_REF_RE.exec(raw.replace(/\s+/g, " "));
  if (m) {
    const book = BibleBookRegistry.entry(m[1]);
    const c1 = Number(m[2]);
    const v1 = m[3] ? Number(m[3]) : null;
    const c2 = m[4] ? Number(m[4]) : c1;
    const v2 = m[5] ? Number(m[5]) : v1;
    return mk(book, c1, v1, c2, v2);
  }

  return null;
}

export function refIntersectsPassage(ref, rawBook, chapterStart, verseStart = null, chapterEnd = chapterStart, verseEnd = verseStart) {
  const normBook = BibleBookRegistry.normalize(rawBook);
  if (!normBook || !ref || normBook !== ref.bookId) return false;
  const qC1 = Number(ref.chapter ?? ref.chapterStart);
  const qC2 = Math.max(qC1, Number(ref.endChapter ?? ref.chapterEnd ?? qC1));
  const tC1 = Number(chapterStart);
  const tC2 = Math.max(tC1, Number(chapterEnd ?? tC1));
  if (qC2 < tC1 || qC1 > tC2) return false;
  const qV1 = ref.verseStart == null ? null : Number(ref.verseStart);
  if (qV1 == null || verseStart == null) return true;
  const qV2 = ref.verseEnd == null ? qV1 : Number(ref.verseEnd);
  const tV1 = Number(verseStart);
  const tV2 = verseEnd == null ? tV1 : Number(verseEnd);
  return (qC1 * 1000 + qV1) <= (tC2 * 1000 + tV2) && (qC2 * 1000 + qV2) >= (tC1 * 1000 + tV1);
}
