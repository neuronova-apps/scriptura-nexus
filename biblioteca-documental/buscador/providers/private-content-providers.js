// SN-INV-01.08.1 · Proveedores privados con búsqueda EFECTIVA dentro del contenido local cifrado.
// Reutiliza los módulos nativos de SN Web (vault.js, SNBDA07*, SNBDA08*, SNGuzik*, SNExpositor*,
// SNBDA10*, SNBDA09*, SNTO04, SNTO05, SNTOCOR04LXX, SNTO08Pilot, SNStrongES) sin duplicar almacenes
// ni persistir jamás texto descifrado fuera de la memoria de la sesión autorizada (SN-SES-02).
import {
  BooleanEvaluationState,
  ProviderAvailability,
  ResultCompleteness,
  SearchDomain,
  SearchLang,
  clipSnippet,
  createBatch,
  createHit,
} from "../core/contracts.js?v=0306-1";
import { normalize, strongTokenMatch, canonicalizeStrongCode } from "../core/normalizer.js?v=0306-1";
import { BOOK_BY_CODE, collectPositiveTerms, evalAst, formatBibleRef } from "../core/query-parser.js?v=0306-1";
import { readEncryptedIndex, writeEncryptedIndex } from "../core/encrypted-index.js?v=0306-1";
import {
  ORIGINAL_EDITIONS_ORDER,
  buildStrongOccIndex,
  loadEncryptedStrongOccIndex,
  queryStrongOccIndex,
  saveEncryptedStrongOccIndex,
} from "../core/strong-occ-index.js?v=0306-1";
import {
  SEMITIC_ONLY_AXES,
  groupLemmaInflectedForms,
  hasActiveLinguisticFilters,
  tokenMatchesLinguisticFilters,
} from "../core/linguistic-research.js?v=0306-1";
import { canonicalAxisName, MorphSystem } from "../core/linguistic-model.js?v=0306-1";
import { MorphCodeRegistry } from "../core/morph-registry.js?v=0306-1";
import { refIntersectsPassage, BibleBookRegistry } from "../passage/passage-contracts.js?v=0306-1";
import { buildDictRefsIndex, loadEncryptedDictRefs, lookupDictRefs, saveEncryptedDictRefs } from "../passage/dict-refs-index.js?v=0306-1";

const DEC = new TextDecoder("utf-8", { fatal: false });
const ENC = new TextEncoder();

const ORIGINAL_EDITIONS = ["TAHOT", "HEB_OT_PLUS", "GRK_OT_PLUS", "TAGNT", "GRK_NT_WH_PLUS"];
const LXX_BOOKS = "GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL".split(" ");
const STRONG_ES_AAD = ENC.encode("SN-BDA-STRONG-ES-1|Editorial Caribe 2002");

function makeAbortErr() {
  return Object.assign(new Error("Consulta cancelada"), { name: "AbortError" });
}

function checkAbort(signal) {
  if (signal?.aborted) throw makeAbortErr();
}

function yieldMainThread() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

export function querySig(query) {
  const f = query.filters || {};
  const axesSig = Object.entries(f.morphAxes || {})
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${Array.isArray(v) ? v.join("+") : v}`)
    .join(";");
  return [
    query.normalizedText || "",
    f.language || "",
    (f.editions || []).join(","),
    (f.bookIds || []).join(","),
    (f.lemmas || []).join(","),
    (f.forms || []).join(","),
    (f.roots || []).join(","),
    (f.strongCodes || []).join(","),
    axesSig,
    query.exactDiacritics ? "1" : "0",
    query.requireCompleteForBoolean ? "1" : "0",
  ].join("|");
}

/**
 * Caché LRU con presupuesto efectivo en BYTES (solo en RAM durante la sesión; se limpia al bloquear).
 */
export class ByteBudgetLruCache {
  constructor(maxBytes = 12 * 1024 * 1024) {
    this.maxBytes = Math.max(1024, maxBytes);
    this.currentBytes = 0;
    this._map = new Map(); // key -> { val, bytes }
  }
  get size() {
    return this._map.size;
  }
  get(key) {
    if (!this._map.has(key)) return undefined;
    const entry = this._map.get(key);
    this._map.delete(key);
    this._map.set(key, entry);
    return entry.val;
  }
  set(key, val, approxBytes = 1024) {
    const bytes = Math.max(1, Math.round(approxBytes));
    if (this._map.has(key)) {
      this.currentBytes -= this._map.get(key).bytes;
      this._map.delete(key);
    }
    this._map.set(key, { val, bytes });
    this.currentBytes += bytes;
    while (this.currentBytes > this.maxBytes && this._map.size > 1) {
      const oldestKey = this._map.keys().next().value;
      const oldest = this._map.get(oldestKey);
      this.currentBytes -= oldest.bytes;
      this._map.delete(oldestKey);
    }
  }
  clear() {
    this._map.clear();
    this.currentBytes = 0;
  }
}

/**
 * Cursor reanudable sin duplicados para que «Continuar pendientes» avance desde la última unidad procesada.
 */
export class ResumableCursor {
  constructor() {
    this.reset("");
  }
  reset(sig = "") {
    this.sig = sig;
    this.nextIdx = 0;
    this.hits = [];
    this.hitIds = new Set();
    this.facets = {};
    this.jfbDone = false;
  }
  prepare(query) {
    const sig = querySig(query);
    if (!query.resume || this.sig !== sig) this.reset(sig);
    return this;
  }
  pushHit(hit, facetKey = null) {
    if (!hit || this.hitIds.has(hit.hitId)) return false;
    this.hitIds.add(hit.hitId);
    this.hits.push(hit);
    if (facetKey) this.facets[facetKey] = (this.facets[facetKey] || 0) + 1;
    return true;
  }
}

/**
 * Caché LRU acotada en memoria (solo durante la sesión autorizada; se limpia al bloquear).
 */
export class BoundedLruCache {
  constructor(maxEntries = 24) {
    this.maxEntries = Math.max(1, maxEntries);
    this._map = new Map();
  }
  get size() {
    return this._map.size;
  }
  get(key) {
    if (!this._map.has(key)) return undefined;
    const val = this._map.get(key);
    this._map.delete(key);
    this._map.set(key, val);
    return val;
  }
  set(key, val) {
    if (this._map.has(key)) this._map.delete(key);
    this._map.set(key, val);
    while (this._map.size > this.maxEntries) {
      const oldest = this._map.keys().next().value;
      this._map.delete(oldest);
    }
  }
  clear() {
    this._map.clear();
  }
}

function bookName(code) {
  return BOOK_BY_CODE[code]?.name || code;
}

/**
 * Lectura estrictamente de solo lectura sobre IndexedDB: nunca crea bases vacías.
 */
export function idbGetReadOnly(dbName, storeName, key) {
  if (typeof indexedDB === "undefined") return Promise.resolve(null);
  return new Promise((resolve) => {
    let aborted = false;
    try {
      const req = indexedDB.open(dbName);
      req.onupgradeneeded = () => {
        aborted = true;
        try { req.transaction?.abort(); } catch {}
        resolve(null);
      };
      req.onsuccess = () => {
        if (aborted) {
          try { req.result.close(); } catch {}
          return resolve(null);
        }
        const db = req.result;
        try {
          if (!db.objectStoreNames.contains(storeName)) {
            db.close();
            return resolve(null);
          }
          const getReq = db.transaction(storeName).objectStore(storeName).get(key);
          getReq.onsuccess = () => {
            db.close();
            resolve(getReq.result ?? null);
          };
          getReq.onerror = () => {
            db.close();
            resolve(null);
          };
        } catch {
          try { db.close(); } catch {}
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export function idbHasReadOnly(dbName, storeName = "data", key = null) {
  if (typeof indexedDB === "undefined") return Promise.resolve(false);
  return new Promise((resolve) => {
    let aborted = false;
    try {
      const req = indexedDB.open(dbName);
      req.onupgradeneeded = () => {
        aborted = true;
        try { req.transaction?.abort(); } catch {}
        resolve(false);
      };
      req.onsuccess = () => {
        if (aborted) {
          try { req.result.close(); } catch {}
          return resolve(false);
        }
        const db = req.result;
        try {
          if (!db.objectStoreNames.contains(storeName)) {
            db.close();
            return resolve(false);
          }
          const os = db.transaction(storeName).objectStore(storeName);
          const q = key != null ? os.count(key) : os.count();
          q.onsuccess = () => {
            db.close();
            resolve(q.result > 0);
          };
          q.onerror = () => {
            db.close();
            resolve(false);
          };
        } catch {
          try { db.close(); } catch {}
          resolve(false);
        }
      };
      req.onerror = () => resolve(false);
      req.onblocked = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

function makeSnippet(rawText, posTerms, maxLen = 220) {
  const clean = String(rawText || "").replace(/\s+/g, " ").trim();
  if (!clean) return "";
  if (!posTerms?.length) return clipSnippet(clean, maxLen);
  const low = clean.toLowerCase();
  let at = -1;
  for (const t of posTerms) {
    const i = low.indexOf(t);
    if (i >= 0 && (at < 0 || i < at)) at = i;
  }
  if (at < 0) return clipSnippet(clean, maxLen);
  const start = Math.max(0, at - 45);
  return clipSnippet((start > 0 ? "…" : "") + clean.slice(start, start + maxLen), maxLen);
}

/**
 * Evaluador común (texto, frase exacta, booleano NOT>AND>OR, Strong, morfología y referencias bíblicas).
 */
export function evaluateEntry(normHay, query, { strongField = "", morphField = "", bookId = "", chapter = null, verse = null } = {}) {
  const matchRef = (ref) => {
    if (bookId && ref.bookId !== bookId) return false;
    if (bookId) {
      if (ref.chapter != null && chapter != null && Number(chapter) !== ref.chapter) {
        if (ref.endChapter != null) {
          const chNum = Number(chapter);
          if (chNum < ref.chapter || chNum > ref.endChapter) return false;
        } else {
          return false;
        }
      }
      if (ref.verseStart != null && verse != null) {
        const vNum = parseInt(String(verse), 10);
        const vEnd = ref.verseEnd ?? ref.verseStart;
        if (Number.isInteger(vNum) && (vNum < ref.verseStart || vNum > vEnd)) return false;
      }
      return true;
    }
    return normHay.includes(normalize(ref.canonicalName, SearchLang.ES, false));
  };

  if (query.requireCompleteForBoolean && query.booleanAst) {
    return evalAst(query.booleanAst, (leaf) => {
      switch (leaf.type) {
        case "TERM":
        case "PHRASE":
          return normHay.includes(leaf.normalized);
        case "STRONG":
          return strongField
            ? strongTokenMatch(strongField, leaf.canonical)
            : strongTokenMatch(normHay.toUpperCase(), leaf.canonical);
        case "MORPH":
          return morphField
            ? morphField.toUpperCase().includes(leaf.normalized.toUpperCase())
            : normHay.includes(leaf.normalized.toLowerCase());
        case "REF":
          return matchRef(leaf.ref);
        default:
          return false;
      }
    });
  }

  const posTerms = collectPositiveTerms(query);
  const strongOk = !query.strongCodes.length || query.strongCodes.every((c) =>
    strongField ? strongTokenMatch(strongField, c) : strongTokenMatch(normHay.toUpperCase(), c)
  );
  const morphOk = !query.morphTerms?.length || query.morphTerms.every((m) =>
    morphField
      ? morphField.toUpperCase().includes(m.toUpperCase())
      : normHay.includes(m.toLowerCase())
  );
  const refOk = !query.bibleRefs.length || query.bibleRefs.some(matchRef);

  if (!posTerms.length && !query.strongCodes.length && !query.morphTerms?.length && !query.bibleRefs.length) {
    return false;
  }
  return strongOk && morphOk && refOk && posTerms.every((t) => normHay.includes(t));
}

function finalizeBatch({ query, domain, hits, facets = {}, elapsedMs, scannedUnits, totalUnits, forcePartial = false, warning = null }) {
  hits.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title, "es"));
  const limited = hits.slice(0, query.limitPerProvider);
  const truncated = limited.length < hits.length;
  const incomplete = forcePartial || (totalUnits > 0 && scannedUnits < totalUnits);
  const emptyZero = !forcePartial && totalUnits === 0 && scannedUnits === 0;
  const completeness = emptyZero
    ? ResultCompleteness.ERROR
    : incomplete
      ? ResultCompleteness.PENDING_SCAN
      : truncated
        ? (query.requireCompleteForBoolean ? ResultCompleteness.PROVISIONAL : ResultCompleteness.TRUNCATED_LIMIT)
        : ResultCompleteness.COMPLETE;
  const booleanState = !query.requireCompleteForBoolean
    ? BooleanEvaluationState.NOT_APPLICABLE
    : completeness === ResultCompleteness.COMPLETE
      ? BooleanEvaluationState.COMPLETE
      : incomplete
        ? BooleanEvaluationState.PENDING_PROCESSING
        : BooleanEvaluationState.PROVISIONAL;

  const pendingUnits = Math.max(0, totalUnits - scannedUnits);
  const unloadedMatches = Math.max(0, hits.length - limited.length);
  return createBatch({
    queryId: query.queryId,
    domain,
    hits: limited,
    totalEstimated: hits.length,
    countByFacet: facets,
    elapsedMs,
    completeness,
    exhausted: completeness === ResultCompleteness.COMPLETE,
    truncated: truncated || incomplete,
    booleanState,
    scannedUnits,
    totalUnits,
    pendingUnits,
    unloadedMatches,
    pendingCount: pendingUnits + unloadedMatches,
    warning,
  });
}

function stripYaml(md) {
  return String(md || "").replace(/^\uFEFF?---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, "").trim();
}

const STRIP_BLOCKS_RE = /<(head|script|style|noscript|template)\b[\s\S]*?<\/\1>/gi;
const STRIP_TAGS_RE = /<[^>]+>/g;
const HTML_ENT_RE = /&(?:nbsp|amp|lt|gt|quot|apos|#39|#(\d+)|#x([0-9a-f]+));/gi;
const ENT_MAP = { nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", "#39": "'" };

export function stripHtmlText(html) {
  return String(html || "")
    .replace(STRIP_BLOCKS_RE, " ")
    .replace(STRIP_TAGS_RE, " ")
    .replace(HTML_ENT_RE, (m, dec, hex) => {
      if (dec) return String.fromCodePoint(parseInt(dec, 10));
      if (hex) return String.fromCodePoint(parseInt(hex, 16));
      return ENT_MAP[m.slice(1, -1).toLowerCase()] || " ";
    })
    .replace(/\s+/g, " ")
    .trim();
}

function extractStrongCodes(text) {
  const out = new Set();
  const re = /\b([HG])0*(\d{1,4})\b/gi;
  let m;
  while ((m = re.exec(String(text || ""))) && out.size < 8) {
    out.add(m[1].toUpperCase() + Number(m[2]));
  }
  return [...out];
}

function isPlainBookAllowed(bookId, query) {
  return !query.filters.bookIds?.length || (bookId && query.filters.bookIds.includes(bookId));
}

function safeUint8(val) {
  if (!val) return null;
  if (val instanceof Uint8Array) return val;
  if (val instanceof ArrayBuffer) return new Uint8Array(val);
  if (ArrayBuffer.isView(val)) return new Uint8Array(val.buffer, val.byteOffset, val.byteLength);
  return null;
}

/**
 * 1. Strong privado en español (Nueva concordancia Strong exhaustiva, Editorial Caribe 2002)
 *    + lectura complementaria del inventario morfológico español STEP (`step-morfologia-es.json`).
 */
export function createStrongEsPrivateProvider(bridge, libraryBaseUrl, indexBuilder) {
  const CACHE_KEY = "sn-priv-strong-es:v1";

  async function ensureEntries() {
    return indexBuilder.getOrBuild(
      CACHE_KEY,
      async () => {
        const key = bridge.docsVault?.sessionKey?.();
        if (!key) throw new Error("Sesión documental cerrada.");
        const raw = await idbGetReadOnly("sn-bda-strong-es-private-v1", "data", "edition");
        const bytes = safeUint8(raw);
        if (!bytes || bytes.length < 29) return [];
        const plain = new Uint8Array(
          await crypto.subtle.decrypt(
            { name: "AES-GCM", iv: bytes.slice(0, 12), additionalData: STRONG_ES_AAD },
            key,
            bytes.slice(12)
          )
        );
        try {
          const pack = JSON.parse(DEC.decode(plain));
          if (globalThis.SNStrongES?.validate) globalThis.SNStrongES.validate(pack);
          const rows = [];
          const byCode = new Map();
          let count = 0;
          for (const [code, variants] of Object.entries(pack?.entries || {})) {
            if (++count % 1000 === 0) await yieldMainThread();
            const lemma = (variants || []).map((v) => v.lemma).filter(Boolean).join(" / ");
            const body = (variants || []).map((v) => v.text).filter(Boolean).join(" ");
            const row = {
              code,
              isHebrew: code.startsWith("H"),
              lemma,
              body,
              normHay: normalize(`${code} ${lemma} ${body}`, SearchLang.AUTO, false),
            };
            rows.push(row);
            byCode.set(code.toUpperCase(), row);
          }
          return { rows, byCode };
        } finally {
          plain.fill(0);
        }
      },
      (v) => Array.isArray(v?.rows)
    );
  }

  return {
    domain: SearchDomain.STRONG,
    displayName: "Strong español (Caribe 2002)",
    scope: "private",
    priority: 1,
    availability() {
      if (!bridge.isDocsUnlocked()) return ProviderAvailability.REQUIRES_UNLOCK;
      return bridge.storePresence.strongEs ? ProviderAvailability.READY : ProviderAvailability.INDEX_MISSING;
    },
    clearCaches: () => indexBuilder.deleteByPrefix("sn-priv-strong-es:"),
    async execute(query, signal) {
      const t0 = performance.now();
      checkAbort(signal);
      if (!bridge.isDocsUnlocked()) {
        return createBatch({ queryId: query.queryId, domain: SearchDomain.STRONG, completeness: ResultCompleteness.REQUIRES_UNLOCK, exhausted: false });
      }
      if (!bridge.storePresence.strongEs) {
        return createBatch({ queryId: query.queryId, domain: SearchDomain.STRONG, completeness: ResultCompleteness.INDEX_MISSING, exhausted: false });
      }
      const { rows, byCode } = await ensureEntries();
      checkAbort(signal);
      const posTerms = collectPositiveTerms(query);
      const hits = [];
      const facets = { "Strong Español (H)": 0, "Strong Español (G)": 0 };
      const qStrong = query.strongCodes;
      const pushHit = (r, exact) => {
        hits.push(createHit({
          hitId: `strong:${r.code}`,
          domain: SearchDomain.STRONG,
          sourceLabel: r.isHebrew ? "Strong Español · Hebreo" : "Strong Español · Griego",
          title: `${r.code} · ${r.lemma || "(sin lema)"}`,
          snippet: makeSnippet(r.body, posTerms, 230),
          strongCodes: [r.code, ...extractStrongCodes(r.body).filter((c) => c !== r.code)].slice(0, 6),
          score: exact ? 1.0 : 0.84,
          matchReasons: [exact ? "exact_code" : "body"],
          url: `${libraryBaseUrl}strong/#${encodeURIComponent(r.code)}`,
          target: { domain: SearchDomain.STRONG, resourceId: r.code },
          langTag: r.isHebrew ? "he" : "grc",
          isPrivate: true,
        }));
        facets[r.isHebrew ? "Strong Español (H)" : "Strong Español (G)"]++;
      };

      // Ruta rápida O(1) para consulta exacta por código Strong (ej. G559, H50)
      if (qStrong.length > 0 && !posTerms.length && !query.requireCompleteForBoolean) {
        for (const c of qStrong) {
          const exactRow = byCode.get(c.toUpperCase());
          if (exactRow) pushHit(exactRow, true);
        }
        return finalizeBatch({
          query,
          domain: SearchDomain.STRONG,
          hits,
          facets,
          elapsedMs: performance.now() - t0,
          scannedUnits: qStrong.length,
          totalUnits: qStrong.length,
        });
      }

      const hasStrongFilter = qStrong.length > 0;
      let idx = 0;
      for (const r of rows) {
        if ((++idx & 511) === 0) checkAbort(signal);
        if (query.filters.language === SearchLang.HE && !r.isHebrew) continue;
        if (query.filters.language === SearchLang.GRC && r.isHebrew) continue;
        const ok = evaluateEntry(r.normHay, query, hasStrongFilter ? { strongField: `${r.code} ${r.body}` } : {});
        if (!ok) continue;
        const exact = hasStrongFilter && qStrong.some((c) => c.toUpperCase() === r.code.toUpperCase());
        pushHit(r, exact);
        if (hits.length >= query.limitPerProvider) break;
      }
      return finalizeBatch({
        query,
        domain: SearchDomain.STRONG,
        hits,
        facets,
        elapsedMs: performance.now() - t0,
        scannedUnits: rows.length,
        totalUnits: rows.length,
      });
    },
  };
}

/**
 * 2. Diccionario bíblico (Lexham + Índice temático de Strong) sobre `sn-bda-diccionario-privado-v1`.
 */
export function createDictionaryProvider(bridge, libraryBaseUrl, indexBuilder) {
  const CACHE_KEY = "sn-priv-dict:v1";
  let dictRefsMem = null;

  async function ensureCatalog() {
    return indexBuilder.getOrBuild(
      CACHE_KEY,
      async () => {
        const key = bridge.docsVault?.sessionKey?.();
        const P = globalThis.SNBDA07Private;
        const C = globalThis.SNBDA07Cache;
        const E = globalThis.SNBDA07Extraction;
        if (!key || !P) throw new Error("Módulo de diccionario no disponible.");
        const colBytes = safeUint8(await idbGetReadOnly("sn-bda-diccionario-privado-v1", "data", "collection"));
        if (!colBytes) return [];

        let records = null;
        // Reutiliza el catálogo derivado cifrado si existe y corresponde a la huella actual
        const cachedBytes = safeUint8(await idbGetReadOnly("sn-bda-diccionario-privado-v1", "data", "catalogue"));
        if (cachedBytes && C?.decode) {
          try {
            const binding = await P.sha(colBytes);
            const cat = await C.decode(key, binding, cachedBytes);
            records = cat?.records || null;
          } catch {
            records = null;
          }
        }
        if (!records) {
          const packed = await P.unseal(key, colBytes);
          const unpacked = await P.unpack(packed);
          const parsedItems = [];
          for (let i = 0; i < unpacked.files.length; i++) {
            const f = unpacked.files[i];
            const meta = unpacked.rows[i];
            const html = await f.text();
            if (E?.parse && typeof DOMParser !== "undefined") {
              const doc = new DOMParser().parseFromString(html, "text/html");
              parsedItems.push({ ...E.parse(doc, meta.work), file: f.name });
            } else {
              parsedItems.push({ work: meta.work, file: f.name, articles: [{ title: f.name.replace(/\.html?$/i, ""), blocks: [{ kind: "paragraph", text: stripHtmlText(html) }] }], fragments: [] });
            }
          }
          if (E?.catalog) {
            records = E.catalog(parsedItems);
          } else {
            records = [];
            for (const p of parsedItems) {
              for (const a of p.articles || []) {
                records.push({ work: p.work, kind: "article", title: a.title, blocks: a.blocks || [], sources: [{ file: p.file }] });
              }
            }
          }
        }
        // Construye/persiste índice inverso compacto cifrado `dict-refs-v1` (ref.ly → entryId, <= 0,5 MiB)
        if (!dictRefsMem) {
          try { dictRefsMem = await loadEncryptedDictRefs(key); } catch { dictRefsMem = null; }
        }
        if (!dictRefsMem && Array.isArray(records)) {
          dictRefsMem = buildDictRefsIndex(records);
          try { await saveEncryptedDictRefs(key, dictRefsMem); } catch {}
        }
        return (records || []).map((r, i) => {
          const body = (r.blocks || []).map((b) => b.text || "").join(" ").replace(/\s+/g, " ").trim();
          const title = String(r.title || "").trim();
          return {
            id: `${r.work}:${i}`,
            work: r.work,
            kind: r.kind || "article",
            title,
            body,
            normTitle: normalize(title, SearchLang.ES, false),
            normHay: normalize(`${title} ${body}`, SearchLang.AUTO, false),
            strongs: extractStrongCodes(`${title} ${body}`),
          };
        });
      },
      (v) => Array.isArray(v)
    );
  }

  return {
    domain: SearchDomain.DICTIONARY,
    displayName: "Diccionario bíblico",
    scope: "private",
    priority: 2,
    availability() {
      if (!bridge.isDocsUnlocked()) return ProviderAvailability.REQUIRES_UNLOCK;
      return bridge.storePresence.dictionary ? ProviderAvailability.READY : ProviderAvailability.INDEX_MISSING;
    },
    clearCaches: () => {
      dictRefsMem = null;
      indexBuilder.deleteByPrefix("sn-priv-dict:");
    },
    async execute(query, signal) {
      const t0 = performance.now();
      checkAbort(signal);
      if (!bridge.isDocsUnlocked()) {
        return createBatch({ queryId: query.queryId, domain: SearchDomain.DICTIONARY, completeness: ResultCompleteness.REQUIRES_UNLOCK, exhausted: false });
      }
      if (!bridge.storePresence.dictionary) {
        return createBatch({ queryId: query.queryId, domain: SearchDomain.DICTIONARY, completeness: ResultCompleteness.INDEX_MISSING, exhausted: false });
      }
      const items = await ensureCatalog();
      checkAbort(signal);
      const posTerms = collectPositiveTerms(query);
      const qNorm = normalize(query.rawText, SearchLang.ES, false);
      const hits = [];
      const facets = { "Diccionario Lexham": 0, "Índice temático de Strong": 0 };
      const isPureRef = query.bibleRefs.length > 0 && !posTerms.length && !query.requireCompleteForBoolean;
      if (isPureRef && dictRefsMem) {
        const seenIds = new Set();
        for (const qRef of query.bibleRefs) {
          const match = lookupDictRefs(dictRefsMem, qRef);
          for (const ei of match.uniqueEntryIds) {
            if (seenIds.has(ei)) continue;
            seenIds.add(ei);
            const r = items[ei];
            if (!r) continue;
            const label = r.work === "thematic" ? "Índice temático de Strong" : "Diccionario Lexham";
            hits.push(createHit({
              hitId: `dict:${r.id}`,
              domain: SearchDomain.DICTIONARY,
              sourceLabel: label,
              title: r.title || (r.kind === "fragment" ? "Fragmento documental" : "Artículo"),
              snippet: makeSnippet(r.body, posTerms, 230),
              canonicalRef: formatBibleRef(qRef),
              strongCodes: r.strongs,
              score: 0.84,
              matchReasons: ["outgoing_ref"],
              url: `${libraryBaseUrl}diccionario/#buscar=${encodeURIComponent(r.title || query.rawText)}`,
              target: { domain: SearchDomain.DICTIONARY, resourceId: r.id },
              langTag: "es",
              isPrivate: true,
            }));
            facets[label]++;
          }
        }
        return finalizeBatch({
          query,
          domain: SearchDomain.DICTIONARY,
          hits,
          facets,
          elapsedMs: performance.now() - t0,
          scannedUnits: items.length,
          totalUnits: items.length,
        });
      }
      for (const r of items) {
        checkAbort(signal);
        if (!evaluateEntry(r.normHay, query, { strongField: r.strongs.join(" ") })) continue;
        const label = r.work === "thematic" ? "Índice temático de Strong" : "Diccionario Lexham";
        const exactTitle = qNorm && r.normTitle === qNorm;
        const titleHit = posTerms.length > 0 && posTerms.every((t) => r.normTitle.includes(t));
        hits.push(createHit({
          hitId: `dict:${r.id}`,
          domain: SearchDomain.DICTIONARY,
          sourceLabel: label,
          title: r.title || (r.kind === "fragment" ? "Fragmento documental" : "Artículo"),
          snippet: makeSnippet(r.body, posTerms, 230),
          strongCodes: r.strongs,
          score: exactTitle ? 0.98 : titleHit ? 0.88 : 0.72,
          matchReasons: [exactTitle ? "exact_title" : titleHit ? "title" : "body"],
          url: `${libraryBaseUrl}diccionario/#buscar=${encodeURIComponent(r.title || query.rawText)}`,
          target: { domain: SearchDomain.DICTIONARY, resourceId: r.id },
          langTag: "es",
          isPrivate: true,
        }));
        facets[label]++;
      }
      return finalizeBatch({
        query,
        domain: SearchDomain.DICTIONARY,
        hits,
        facets,
        elapsedMs: performance.now() - t0,
        scannedUnits: items.length,
        totalUnits: items.length,
      });
    },
  };
}

/**
 * 3. Biblia de estudio (JFB + David Guzik + Expositor) con búsqueda real en las tres colecciones cifradas.
 */
export function createStudyCommentsProvider(bridge, libraryBaseUrl, indexBuilder) {
  const JFB_KEY = "sn-priv-study-jfb:v1";
  const GUZIK_ZIP_KEY = "sn-priv-study-guzik:v1";
  const EXP_ZIP_KEY = "sn-priv-study-exp:v1";
  const zipChapterCache = new ByteBudgetLruCache(6 * 1024 * 1024);
  const cursor = new ResumableCursor();

  async function ensureJfb() {
    return indexBuilder.getOrBuild(
      JFB_KEY,
      async () => {
        const key = bridge.docsVault?.sessionKey?.();
        const P = globalThis.SNBDA08Private;
        const C = globalThis.SNBDA08Cache;
        if (!key || !P) return [];
        const colBytes = safeUint8(await idbGetReadOnly("sn-bda-estudio-privado-v1", "data", "collection"));
        if (!colBytes) return [];
        let rows = null;
        const cachedBytes = safeUint8(await idbGetReadOnly("sn-bda-estudio-privado-v1", "data", "catalogue"));
        if (cachedBytes && C?.decode) {
          try {
            const binding = await P.sha(colBytes);
            const cat = await C.decode(key, binding, cachedBytes);
            rows = cat?.rows || null;
          } catch {
            rows = null;
          }
        }
        if (!rows) {
          const packed = await P.unseal(key, colBytes);
          const unpacked = await P.unpack(packed);
          rows = [];
          for (let i = 0; i < unpacked.files.length; i++) {
            const f = unpacked.files[i];
            const txt = stripHtmlText(await f.text());
            rows.push({ text: txt, loc: null, sources: [{ file: f.name, ordinal: 0 }], reason: "sin-coordenada-confirmada" });
          }
        }
        return rows.map((r, i) => {
          const text = String(r.text || "").replace(/\s+/g, " ").trim();
          const bookId = r.loc?.book || "";
          const ch = r.loc?.chapter || null;
          const v1 = r.loc?.first ? parseInt(r.loc.first, 10) : null;
          return {
            id: `jfb:${i}`,
            bookId,
            chapter: ch,
            endChapter: r.loc?.endChapter || ch,
            verse: Number.isInteger(v1) ? v1 : null,
            refLabel: bookId ? `${bookName(bookId)} ${ch}${r.loc?.first ? ":" + r.loc.first : ""}${r.loc?.last && r.loc.last !== r.loc.first ? "–" + r.loc.last : ""}` : "JFB · fragmento",
            text,
            normHay: normalize(`${bookId ? bookName(bookId) + " " + ch : ""} ${text}`, SearchLang.ES, false),
          };
        });
      },
      (v) => Array.isArray(v)
    );
  }

  async function ensureZip(cacheKey, dbName, privHelper) {
    return indexBuilder.getOrBuild(
      cacheKey,
      async () => {
        const key = bridge.docsVault?.sessionKey?.();
        const Z = globalThis.SNGuzikPackage;
        if (!key || !privHelper?.unseal || !Z?.zip) return null;
        const encBytes = safeUint8(await idbGetReadOnly(dbName, "data", "collection"));
        if (!encBytes) return null;
        const raw = await privHelper.unseal(key, encBytes);
        return Z.zip(raw);
      },
      (v) => v == null || Boolean(v?.entries)
    );
  }

  function extractZipChapterText(obj, isExpositor) {
    const parts = [];
    if (isExpositor) {
      for (const v of obj?.versiculos || []) {
        const segs = (v.segmentos || []).map((s) => s.texto || "").join(" ");
        if (segs) parts.push(`${v.versiculo}. ${segs}`);
      }
    } else {
      const walk = (node) => {
        if (!node) return;
        if (typeof node === "string") { parts.push(node); return; }
        if (Array.isArray(node)) { for (const x of node) walk(x); return; }
        if (typeof node === "object") {
          for (const k of ["titulo", "texto", "comentario", "contenido", "encabezado", "resumen"]) {
            if (typeof node[k] === "string") parts.push(node[k]);
          }
          for (const k of ["secciones", "bloques", "parrafos", "versiculos", "items", "hijos"]) {
            if (Array.isArray(node[k])) walk(node[k]);
          }
        }
      };
      walk(obj);
    }
    return parts.join(" ").replace(/\s+/g, " ").trim();
  }

  return {
    domain: SearchDomain.STUDY_COMMENTS,
    displayName: "Biblia de estudio",
    scope: "private",
    priority: 2,
    availability() {
      if (!bridge.isDocsUnlocked()) return ProviderAvailability.REQUIRES_UNLOCK;
      const any = bridge.storePresence.study || bridge.storePresence.guzik || bridge.storePresence.expositor;
      return any ? ProviderAvailability.READY : ProviderAvailability.INDEX_MISSING;
    },
    clearCaches() {
      zipChapterCache.clear();
      cursor.reset("");
      indexBuilder.deleteByPrefix("sn-priv-study-");
    },
    // Paginación real bajo demanda sobre todas las coincidencias acumuladas de Biblia de estudio (sin tope de 500)
    getPage(offset = 0, limit = 25) {
      const start = Math.max(0, offset);
      return {
        total: cursor.hits.length,
        hits: cursor.hits.slice(start, start + limit),
      };
    },
    async execute(query, signal, onProgress) {
      const t0 = performance.now();
      checkAbort(signal);
      if (!bridge.isDocsUnlocked()) {
        return createBatch({ queryId: query.queryId, domain: SearchDomain.STUDY_COMMENTS, completeness: ResultCompleteness.REQUIRES_UNLOCK, exhausted: false });
      }
      const hasAny = bridge.storePresence.study || bridge.storePresence.guzik || bridge.storePresence.expositor;
      if (!hasAny) {
        return createBatch({ queryId: query.queryId, domain: SearchDomain.STUDY_COMMENTS, completeness: ResultCompleteness.INDEX_MISSING, exhausted: false });
      }

      cursor.prepare(query);
      const posTerms = collectPositiveTerms(query);
      const jfbRows = bridge.storePresence.study ? await ensureJfb() : [];
      if (!cursor.jfbDone) {
        for (const r of jfbRows) {
          checkAbort(signal);
          if (!isPlainBookAllowed(r.bookId, query)) continue;
          if (!evaluateEntry(r.normHay, query, { bookId: r.bookId, chapter: r.chapter, verse: r.verse })) continue;
          const url = r.bookId
            ? `${libraryBaseUrl}estudio/#obra=jfb&libro=${r.bookId}&capitulo=${r.chapter}`
            : `${libraryBaseUrl}estudio/#obra=jfb`;
          cursor.pushHit(createHit({
            hitId: `study:${r.id}`,
            domain: SearchDomain.STUDY_COMMENTS,
            sourceLabel: "Jamieson-Fausset-Brown",
            title: r.refLabel,
            snippet: makeSnippet(r.text, posTerms, 230),
            canonicalRef: r.bookId ? r.refLabel : null,
            score: query.bibleRefs.length ? 0.92 : 0.76,
            matchReasons: [query.bibleRefs.length ? "exact_ref" : "body"],
            url,
            target: { domain: SearchDomain.STUDY_COMMENTS, resourceId: r.id, bookId: r.bookId || null, chapter: r.chapter, verseStart: r.verse },
            langTag: "es",
            isPrivate: true,
          }), "Jamieson-Fausset-Brown");
        }
        cursor.jfbDone = true;
      }

      // Lista plana reanudable de capítulos Guzik + Expositor
      const zipSpecs = [
        { active: bridge.storePresence.guzik, key: GUZIK_ZIP_KEY, db: "sn-bda-guzik-privado-v1", helper: globalThis.SNGuzikPrivate, label: "David Guzik", work: "guzik", isExp: false },
        { active: bridge.storePresence.expositor, key: EXP_ZIP_KEY, db: "sn-bda-expositor-privado-v1", helper: globalThis.SNExpositorPrivate, label: "Expositor", work: "expositor", isExp: true },
      ];
      const zipJobs = [];
      for (const spec of zipSpecs) {
        if (!spec.active) continue;
        const zip = await ensureZip(spec.key, spec.db, spec.helper);
        if (!zip) continue;
        for (const cp of zip.entries.keys()) {
          if (!cp.startsWith("capitulos/") || !cp.endsWith(".json")) continue;
          const m = /^capitulos\/([A-Z0-9]{3})\/[A-Z0-9]{3}_(\d{3})(?:_(\d{3}))?\.json$/i.exec(cp);
          if (!m) continue;
          const b = m[1].toUpperCase();
          const c1 = parseInt(m[2], 10);
          const c2 = m[3] ? parseInt(m[3], 10) : c1;
          if (!isPlainBookAllowed(b, query)) continue;
          if (query.bibleRefs.length > 0 && !posTerms.length && !query.requireCompleteForBoolean) {
            if (!query.bibleRefs.some((r) => r.bookId === b && r.chapter >= c1 && r.chapter <= c2)) continue;
          }
          zipJobs.push({ spec, zip, cp, b, c1 });
        }
      }

      const totalUnits = jfbRows.length + zipJobs.length;
      const budgetMs = query.sliceBudgetMs ?? 4000;
      let forcePartial = false;
      let j = cursor.nextIdx;
      while (j < zipJobs.length) {
        if (signal?.aborted) { forcePartial = true; break; }
        if (j > cursor.nextIdx && (j - cursor.nextIdx) % 20 === 0) await yieldMainThread();
        const { spec, zip, cp, b, c1 } = zipJobs[j++];
        const isPureRef = query.bibleRefs.length > 0 && !posTerms.length && !query.requireCompleteForBoolean;
        const cKey = `${spec.work}:${cp}`;
        let cached = zipChapterCache.get(cKey);
        if (!cached) {
          let obj = null;
          try {
            obj = JSON.parse(DEC.decode(await zip.get(cp)));
          } catch {
            continue;
          }
          const text = extractZipChapterText(obj, spec.isExp);
          const norm = normalize(`${bookName(b)} ${c1} ${text}`, SearchLang.ES, false);
          const expVerses = spec.isExp && Array.isArray(obj?.versiculos)
            ? obj.versiculos.map((v) => ({
                vNum: parseInt(v.versiculo, 10) || 0,
                vLabel: String(v.versiculo || ""),
                text: (v.segmentos || []).map((s) => s.texto || "").join(" ").replace(/\s+/g, " ").trim(),
              })).filter((x) => x.vNum > 0 && x.text)
            : null;
          cached = { text, norm, expVerses };
          const expBytes = expVerses ? expVerses.reduce((a, x) => a + x.text.length * 2 + 24, 0) : 0;
          zipChapterCache.set(cKey, cached, (text.length + norm.length) * 2 + expBytes + 64);
        }
        const { text, norm, expVerses } = cached;
        // Expositor posee anclaje exacto por versículo: devolver únicamente los versículos intersectados
        if (spec.isExp && isPureRef && expVerses && expVerses.length) {
          for (const ev of expVerses) {
            if (!query.bibleRefs.some((r) => refIntersectsPassage(r, b, c1, ev.vNum, c1, ev.vNum))) continue;
            const refLabel = `${bookName(b)} ${c1}:${ev.vLabel}`;
            cursor.pushHit(createHit({
              hitId: `study:expositor:${b}.${c1}.${ev.vLabel}`,
              domain: SearchDomain.STUDY_COMMENTS,
              sourceLabel: spec.label,
              title: `${refLabel} (${spec.label})`,
              snippet: makeSnippet(ev.text, posTerms, 230),
              canonicalRef: refLabel,
              score: 0.94,
              matchReasons: ["exact_ref"],
              url: `${libraryBaseUrl}estudio/#obra=expositor&libro=${b}&capitulo=${c1}&versiculo=${encodeURIComponent(ev.vLabel)}`,
              target: { domain: SearchDomain.STUDY_COMMENTS, resourceId: `expositor:${b}.${c1}.${ev.vLabel}`, bookId: b, chapter: c1, verseStart: ev.vNum },
              langTag: "es",
              isPrivate: true,
            }), spec.label);
          }
        } else if (evaluateEntry(norm, query, { bookId: b, chapter: c1 })) {
          const refLabel = `${bookName(b)} ${c1}`;
          cursor.pushHit(createHit({
            hitId: `study:${spec.work}:${b}.${c1}`,
            domain: SearchDomain.STUDY_COMMENTS,
            sourceLabel: spec.label,
            title: `${refLabel} (${spec.label})`,
            snippet: makeSnippet(text, posTerms, 230),
            canonicalRef: refLabel,
            score: query.bibleRefs.length ? (spec.isExp ? 0.93 : 0.85) : 0.77,
            // Guzik es anclaje de capítulo completo: distinguir explícitamente de exact_ref
            matchReasons: [query.bibleRefs.length ? (spec.isExp ? "exact_ref" : "chapter_ref") : "body"],
            url: `${libraryBaseUrl}estudio/#obra=${spec.work}&libro=${b}&capitulo=${c1}`,
            target: { domain: SearchDomain.STUDY_COMMENTS, resourceId: `${spec.work}:${b}.${c1}`, bookId: b, chapter: c1 },
            langTag: "es",
            isPrivate: true,
          }), spec.label);
        }
        if (typeof onProgress === "function" && j % 60 === 0) {
          onProgress(finalizeBatch({
            query,
            domain: SearchDomain.STUDY_COMMENTS,
            hits: [...cursor.hits],
            facets: { ...cursor.facets },
            elapsedMs: performance.now() - t0,
            scannedUnits: jfbRows.length + j,
            totalUnits,
            forcePartial: true,
          }));
        }
        if (budgetMs > 0 && performance.now() - t0 > budgetMs && j < zipJobs.length) {
          forcePartial = true;
          break;
        }
      }
      cursor.nextIdx = j;
      if (j < zipJobs.length) forcePartial = true;

      return finalizeBatch({
        query,
        domain: SearchDomain.STUDY_COMMENTS,
        hits: [...cursor.hits],
        facets: { ...cursor.facets },
        elapsedMs: performance.now() - t0,
        scannedUnits: jfbRows.length + j,
        totalUnits,
        forcePartial,
      });
    },
  };
}

/**
 * 4. Historia de la fe cristiana: 37 documentos + Diccionario de la Historia de la Iglesia Lexham
 *    + 10 índices temáticos (`sn-bda-hfc-private-v1` + `sn-bda-hfc-indices-v1`).
 */
const ES_DOC_REF_RE = /\b([1-3]?\s*[A-Za-zÁÉÍÓÚáéíóúÑñ]{2,14}\.?)\s+(\d{1,3})\s*:\s*(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?/g;
function extractDocBibleRefs(text, cap = 256) {
  const out = [];
  const seen = new Set();
  const s = String(text || "");
  ES_DOC_REF_RE.lastIndex = 0;
  let m;
  while ((m = ES_DOC_REF_RE.exec(s)) && out.length < cap) {
    const bookId = BibleBookRegistry.normalize(m[1]);
    if (!bookId) continue;
    const ch = Number(m[2]);
    const v1 = Number(m[3]);
    const v2 = m[4] ? Number(m[4]) : v1;
    if (ch < 1 || ch > 150 || v1 < 1 || v2 < v1) continue;
    const key = `${bookId}.${ch}.${v1}-${v2}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ bookId, chapter: ch, verseStart: v1, verseEnd: v2, label: m[0].trim() });
  }
  return out;
}

export function createHistoryProvider(bridge, libraryBaseUrl, indexBuilder) {
  const CACHE_KEY = "sn-priv-history:v1";

  async function ensureHistory() {
    return indexBuilder.getOrBuild(
      CACHE_KEY,
      async () => {
        const key = bridge.docsVault?.sessionKey?.();
        const M = globalThis.SNBDA10;
        const I = globalThis.SNBDA102;
        if (!key) return [];
        const items = [];
        const hfcBlob = await idbGetReadOnly("sn-bda-hfc-private-v1", "data", "collection-accepted")
          || await idbGetReadOnly("sn-bda-hfc-private-v1", "data", "collection");
        if (hfcBlob && M?.open) {
          const pkg = await M.open(key, hfcBlob);
          for (const r of pkg.rows || []) {
            const rawText = M.source(r);
            const isHtml = r.kind === "lexham-historia";
            const clean = isHtml ? stripHtmlText(rawText) : stripYaml(rawText);
            items.push({
              id: r.code || r.name,
              kind: r.kind,
              code: r.code || "",
              title: r.title || r.name,
              body: clean,
              refs: extractDocBibleRefs(clean),
              normTitle: normalize(`${r.code || ""} ${r.title || r.name}`, SearchLang.ES, false),
              normHay: normalize(`${r.code || ""} ${r.title || r.name} ${clean}`, SearchLang.AUTO, false),
            });
          }
        }
        const idxBlob = await idbGetReadOnly("sn-bda-hfc-indices-v1", "data", "indices");
        if (idxBlob && I?.open && I?.sources) {
          const pkg = await I.open(key, idxBlob);
          const map = I.sources(pkg);
          for (const [name, obj] of map.entries()) {
            const clean = JSON.stringify(obj).replace(/[{}[\]"]+/g, " ").replace(/\s+/g, " ").trim();
            items.push({
              id: `idx:${name}`,
              kind: "hfc-indice",
              code: "",
              title: name.replace(/^SN_HFC_RD_0\d_/, "").replace(/\.json$/i, "").replace(/_/g, " "),
              body: clean,
              normTitle: normalize(name, SearchLang.ES, false),
              normHay: normalize(`${name} ${clean}`, SearchLang.AUTO, false),
            });
          }
        }
        return items;
      },
      (v) => Array.isArray(v)
    );
  }

  return {
    domain: SearchDomain.HISTORY,
    displayName: "Historia de la fe cristiana",
    scope: "private",
    priority: 1,
    availability() {
      if (!bridge.isDocsUnlocked()) return ProviderAvailability.REQUIRES_UNLOCK;
      return (bridge.storePresence.history || bridge.storePresence.historyIndices)
        ? ProviderAvailability.READY
        : ProviderAvailability.INDEX_MISSING;
    },
    clearCaches: () => indexBuilder.deleteByPrefix("sn-priv-history:"),
    async execute(query, signal) {
      const t0 = performance.now();
      checkAbort(signal);
      if (!bridge.isDocsUnlocked()) {
        return createBatch({ queryId: query.queryId, domain: SearchDomain.HISTORY, completeness: ResultCompleteness.REQUIRES_UNLOCK, exhausted: false });
      }
      if (!bridge.storePresence.history && !bridge.storePresence.historyIndices) {
        return createBatch({ queryId: query.queryId, domain: SearchDomain.HISTORY, completeness: ResultCompleteness.INDEX_MISSING, exhausted: false });
      }
      const items = await ensureHistory();
      checkAbort(signal);
      const posTerms = collectPositiveTerms(query);
      const hits = [];
      const facets = { "Documentos doctrinales": 0, "Bloques históricos": 0, "Diccionario Lexham H.I.": 0, "Índices temáticos": 0 };
      const isPureRef = query.bibleRefs.length > 0 && !posTerms.length && !query.requireCompleteForBoolean;
      for (const r of items) {
        checkAbort(signal);
        if (isPureRef) {
          const hitRef = (r.refs || []).find((er) => query.bibleRefs.some((qr) => refIntersectsPassage(qr, er.bookId, er.chapter, er.verseStart, er.chapter, er.verseEnd)));
          if (!hitRef) continue;
          const label = r.kind === "lexham-historia"
            ? "Diccionario Lexham H.I."
            : r.kind === "hfc-bloque"
              ? "Bloques históricos"
              : r.kind === "hfc-indice"
                ? "Índices temáticos"
                : "Documentos doctrinales";
          hits.push(createHit({
            hitId: `hfc-ref:${r.id}`,
            domain: SearchDomain.HISTORY,
            sourceLabel: label,
            title: r.code ? `${r.code} · ${r.title}` : r.title,
            snippet: `Estudio histórico que cita ${hitRef.label}`,
            canonicalRef: hitRef.label,
            score: 0.79,
            matchReasons: ["thematic_ref"],
            url: r.code
              ? `${libraryBaseUrl}historia/#doc=${encodeURIComponent(r.code)}`
              : `${libraryBaseUrl}historia/#buscar=${encodeURIComponent(query.rawText)}`,
            target: { domain: SearchDomain.HISTORY, resourceId: r.id },
            langTag: "es",
            isPrivate: true,
          }));
          facets[label]++;
          continue;
        }
        if (!evaluateEntry(r.normHay, query)) continue;
        const label = r.kind === "lexham-historia"
          ? "Diccionario Lexham H.I."
          : r.kind === "hfc-bloque"
            ? "Bloques históricos"
            : r.kind === "hfc-indice"
              ? "Índices temáticos"
              : "Documentos doctrinales";
        const titleHit = posTerms.length > 0 && posTerms.every((t) => r.normTitle.includes(t));
        hits.push(createHit({
          hitId: `hfc:${r.id}`,
          domain: SearchDomain.HISTORY,
          sourceLabel: label,
          title: r.code ? `${r.code} · ${r.title}` : r.title,
          snippet: makeSnippet(r.body, posTerms, 230),
          score: titleHit ? 0.9 : r.kind === "hfc-indice" ? 0.72 : 0.79,
          matchReasons: [titleHit ? "title" : "body"],
          url: r.code
            ? `${libraryBaseUrl}historia/#doc=${encodeURIComponent(r.code)}`
            : `${libraryBaseUrl}historia/#buscar=${encodeURIComponent(query.rawText)}`,
          target: { domain: SearchDomain.HISTORY, resourceId: r.id },
          langTag: "es",
          isPrivate: true,
        }));
        facets[label]++;
      }
      return finalizeBatch({
        query,
        domain: SearchDomain.HISTORY,
        hits,
        facets,
        elapsedMs: performance.now() - t0,
        scannedUnits: items.length,
        totalUnits: items.length,
      });
    },
  };
}

/**
 * 5. Interlineal LBLA (`sn-bda-interlineal-privado-v1` + `sn-bda-interlineal-indice-v1`).
 *    Acceso directo por archivo para referencias bíblicas; escaneo progresivo con cancelación para texto/Strong/morfología.
 */
const NT_BOOKS = new Set([
  "MAT", "MRK", "LUK", "JHN", "ACT", "ROM", "1CO", "2CO", "GAL", "EPH",
  "PHP", "COL", "1TH", "2TH", "1TI", "2TI", "TIT", "PHM", "HEB", "JAS",
  "1PE", "2PE", "1JN", "2JN", "3JN", "JUD", "REV",
]);

function flatStrList(v) {
  if (Array.isArray(v)) {
    const out = [];
    for (const x of v) {
      if (typeof x === "string" && x.trim()) out.push(x.trim());
    }
    return out;
  }
  return typeof v === "string" && v.trim() ? [v.trim()] : [];
}

/**
 * Extrae códigos Strong reales de los HTML del Interlineal LBLA:
 * 1) Códigos explícitos con prefijo H/G (p. ej. G559, H0050).
 * 2) Enteros sin prefijo en nodos `<span>` con `lang="en-US"`/`lang="x-tl"` (formato real del corpus),
 *    asignando prefijo G (≤5624) en NT/griego y H (≤8674) en AT/hebreo-arameo, excluyendo etiquetas `10pt`.
 */
function extractInterlinearStrongCodes(rawHtml, fileCoordHint = "") {
  const found = new Set();
  const html = String(rawHtml || "");
  if (!html) return found;

  // 1) Prefijados explícitos
  const explicitRe = /\b([HG])0*([1-9]\d{0,3})\b/gi;
  let em;
  while ((em = explicitRe.exec(html))) {
    const p = em[1].toUpperCase();
    const num = Number(em[2]);
    if (num <= (p === "G" ? 5624 : 8674)) found.add(`${p}${num}`);
  }

  // 2) Determinar familia lingüística del archivo (G para NT/griego, H para AT/hebreo-arameo)
  const hintBook = fileCoordHint ? fileCoordHint.split(".")[0].toUpperCase() : "";
  let prefix = "";
  if (hintBook && NT_BOOKS.has(hintBook)) {
    prefix = "G";
  } else if (hintBook && BOOK_BY_CODE[hintBook]) {
    prefix = "H";
  } else {
    const grcCount = (html.match(/\p{Script=Greek}/gu) || []).length;
    const heCount = (html.match(/\p{Script=Hebrew}/gu) || []).length;
    if (grcCount > 0 || heCount > 0) prefix = grcCount >= heCount ? "G" : "H";
  }
  if (!prefix) return found;

  const maxCode = prefix === "G" ? 5624 : 8674;
  const hasLangAttrs = /lang\s*=\s*["'](?:en-US|x-tl)["']/i.test(html);
  const spanRe = /<span\b([^>]*)>\s*([1-9]\d{0,3})\s*<\/span>/gi;
  let sm;
  while ((sm = spanRe.exec(html))) {
    const attrs = sm[1] || "";
    const hasStrongLang = /lang\s*=\s*["'](?:en-US|x-tl)["']/i.test(attrs);
    // Las etiquetas de versículo/capítulo NO tienen lang="en-US"/"x-tl"; los códigos Strong reales SÍ tienen font-size:10pt + lang="en-US"|"x-tl".
    if (hasLangAttrs && !hasStrongLang) continue;
    if (!hasLangAttrs && /font-size\s*:\s*10pt/i.test(attrs)) continue;
    const num = Number(sm[2]);
    if (num >= 1 && num <= maxCode) found.add(`${prefix}${num}`);
  }
  return found;
}

export function createInterlinearProvider(bridge, libraryBaseUrl, indexBuilder) {
  const OPEN_KEY = "sn-priv-il-open:v1";
  const IL_IDX_NAME = "il-strong-index-v2";
  const cursor = new ResumableCursor();
  // Índice ligero en RAM + persistencia cifrada compacta (< 4 MiB AES-GCM + gzip): solo Strong por archivo
  const strongIndex = new Map();
  let strongIdxLoaded = false;
  let strongIdxDirty = false;

  async function ensureStrongIndexLoaded() {
    if (strongIdxLoaded) return;
    strongIdxLoaded = true;
    const key = bridge.docsVault?.sessionKey?.();
    if (!key) return;
    const obj = await readEncryptedIndex(key, IL_IDX_NAME);
    if (obj && typeof obj === "object") {
      let validCount = 0;
      const entries = Object.entries(obj);
      for (const [fi, val] of entries) {
        const set = typeof val === "string"
          ? new Set(val ? val.split(",").filter(Boolean).map((c) => canonicalizeStrongCode(c) || c.toUpperCase()) : [])
          : Array.isArray(val)
            ? new Set(val.map((c) => canonicalizeStrongCode(c) || String(c).toUpperCase()))
            : null;
        if (!set) continue;
        // Evita aceptar entradas vacías persistidas por versiones antiguas/corruptas
        if (set.size > 0) {
          strongIndex.set(Number(fi), set);
          validCount++;
        }
      }
      if (entries.length > 0 && validCount === 0) {
        strongIndex.clear();
        strongIdxDirty = true;
      }
    }
  }

  async function persistStrongIndex() {
    if (!strongIdxDirty || !strongIndex.size) return;
    const key = bridge.docsVault?.sessionKey?.();
    if (!key) return;
    const obj = {};
    for (const [fi, set] of strongIndex.entries()) obj[fi] = [...set].join(",");
    const ok = await writeEncryptedIndex(key, IL_IDX_NAME, obj);
    if (ok) strongIdxDirty = false;
  }

  async function ensureOpened() {
    return indexBuilder.getOrBuild(
      OPEN_KEY,
      async () => {
        const key = bridge.docsVault?.sessionKey?.();
        const P = globalThis.SNBDA09Custody;
        const C = globalThis.SNBDA09IndexCache;
        if (!key || !P?.open) return null;
        const blob = await idbGetReadOnly("sn-bda-interlineal-privado-v1", "data", "originals");
        if (!blob) return null;
        const opened = await P.open(key, blob);
        let byCoord = null;
        let firstCoordByFile = new Map();
        if (C?.unseal) {
          const sealed = await idbGetReadOnly("sn-bda-interlineal-indice-v1", "catalog", `${opened.m.id}|09.3-index-3`);
          if (sealed) {
            const rows = await C.unseal(key, `${opened.m.id}|09.3-index-3`, sealed);
            byCoord = new Map();
            for (const r of rows || []) {
              if (!firstCoordByFile.has(r.file) && r.coords?.length) {
                firstCoordByFile.set(r.file, r.coords[0]);
              }
              for (const co of r.coords || []) {
                const list = byCoord.get(co) || [];
                list.push(r.file);
                byCoord.set(co, list);
              }
            }
          }
        }
        return { blob, opened, byCoord, firstCoordByFile };
      },
      (v) => v == null || Boolean(v?.opened?.m?.files?.length)
    );
  }

  return {
    domain: SearchDomain.INTERLINEAR,
    displayName: "Interlineal LBLA",
    scope: "private",
    priority: 2,
    availability() {
      if (!bridge.isDocsUnlocked()) return ProviderAvailability.REQUIRES_UNLOCK;
      return bridge.storePresence.interlinear ? ProviderAvailability.READY : ProviderAvailability.INDEX_MISSING;
    },
    clearCaches() {
      cursor.reset("");
      strongIndex.clear();
      strongIdxLoaded = false;
      strongIdxDirty = false;
      indexBuilder.deleteByPrefix("sn-priv-il-");
    },
    async execute(query, signal, onProgress) {
      const t0 = performance.now();
      checkAbort(signal);
      if (!bridge.isDocsUnlocked()) {
        return createBatch({ queryId: query.queryId, domain: SearchDomain.INTERLINEAR, completeness: ResultCompleteness.REQUIRES_UNLOCK, exhausted: false });
      }
      if (!bridge.storePresence.interlinear) {
        return createBatch({ queryId: query.queryId, domain: SearchDomain.INTERLINEAR, completeness: ResultCompleteness.INDEX_MISSING, exhausted: false });
      }
      const key = bridge.docsVault?.sessionKey?.();
      const P = globalThis.SNBDA09Custody;
      const state = await ensureOpened();
      if (!state || !key) {
        return createBatch({ queryId: query.queryId, domain: SearchDomain.INTERLINEAR, completeness: ResultCompleteness.INDEX_MISSING, exhausted: false });
      }

      await ensureStrongIndexLoaded();
      cursor.prepare(query);
      const posTerms = collectPositiveTerms(query);
      const totalFiles = state.opened.m.files.length;
      const targetFiles = new Set();

      if (state.byCoord && query.bibleRefs.length > 0 && !posTerms.length && !query.requireCompleteForBoolean) {
        // Sin tope `v1 + 30`: soporta capítulos completos (ej. Salmo 119) y rangos intercapítulo
        const hasBroadOrLong = query.bibleRefs.some((ref) =>
          ref.verseStart == null || ref.endChapter != null || ((ref.verseEnd ?? ref.verseStart) - ref.verseStart) > 30
        );
        if (hasBroadOrLong) {
          for (const [coord, list] of state.byCoord.entries()) {
            const parts = String(coord).split(".");
            if (parts.length < 3) continue;
            const cb = parts[0];
            const cc = parseInt(parts[1], 10);
            const cv = parseInt(parts[2], 10);
            if (!Number.isFinite(cc) || !Number.isFinite(cv)) continue;
            if (query.bibleRefs.some((ref) => refIntersectsPassage(ref, cb, cc, cv, cc, cv))) {
              for (const fi of list) targetFiles.add(fi);
            }
          }
        } else {
          for (const ref of query.bibleRefs) {
            const v1 = ref.verseStart;
            const v2 = ref.verseEnd ?? v1;
            for (let v = v1; v <= v2; v++) {
              const list = state.byCoord.get(`${ref.bookId}.${ref.chapter}.${v}`);
              if (list) for (const fi of list) targetFiles.add(fi);
            }
          }
        }
      }
      const fileList = targetFiles.size > 0
        ? [...targetFiles].sort((a, b) => a - b)
        : Array.from({ length: totalFiles }, (_, i) => i);

      const budgetMs = query.sliceBudgetMs ?? 3500;
      let forcePartial = false;
      let pos = cursor.nextIdx;
      const qStrongs = query.strongCodes;
      while (pos < fileList.length) {
        if (signal?.aborted) { forcePartial = true; break; }
        if (pos > cursor.nextIdx && (pos - cursor.nextIdx) % 3 === 0) await yieldMainThread();
        const fi = fileList[pos++];
        // Salto rápido por índice compacto Strong ya aprendido en sesión
        if (qStrongs.length && !posTerms.length && !query.requireCompleteForBoolean && strongIndex.has(fi)) {
          const cachedSet = strongIndex.get(fi);
          if (!qStrongs.every((c) => cachedSet.has((canonicalizeStrongCode(c) || c).toUpperCase()))) continue;
        }
        const fMeta = state.opened.m.files[fi];
        let rawBytes = null;
        try {
          rawBytes = await P.original(key, state.blob, state.opened, fi);
          const rawHtml = DEC.decode(rawBytes);
          const fileCoords = state.firstCoordByFile?.get(fi) || "";
          if (!strongIndex.has(fi)) {
            strongIndex.set(fi, extractInterlinearStrongCodes(rawHtml, fileCoords));
            strongIdxDirty = true;
          }
          const strongSet = strongIndex.get(fi);
          const strongField = strongSet?.size ? [...strongSet].join(" ") : "";
          const text = stripHtmlText(rawHtml);
          const norm = normalize(text, SearchLang.AUTO, false);
          const [fb, fch, fvs] = fileCoords ? fileCoords.split(".") : ["", "", ""];
          const ilPreselected = targetFiles.size > 0 && query.bibleRefs.length > 0 && !posTerms.length && !query.requireCompleteForBoolean;
          if (ilPreselected || evaluateEntry(norm, query, { strongField, bookId: fb, chapter: fch ? parseInt(fch, 10) : null, verse: fvs || null })) {
            const [b, ch, vs] = [fb, fch, fvs];
            if (isPlainBookAllowed(b, query)) {
              const url = fileCoords
                ? `${libraryBaseUrl}interlineal/consulta-0965.html?v=ui9-opt2#pasaje=${encodeURIComponent(fileCoords)}`
                : `${libraryBaseUrl}interlineal/consulta-0965.html?v=ui9-opt2`;
              const matchedCodes = qStrongs.length
                ? [...new Set([...qStrongs.map((c) => c.toUpperCase()), ...extractStrongCodes(strongField)])].slice(0, 8)
                : extractStrongCodes(strongField);
              cursor.pushHit(createHit({
                hitId: `il:${fi}:${fileCoords || fMeta.name}`,
                domain: SearchDomain.INTERLINEAR,
                sourceLabel: "Interlineal LBLA",
                title: fileCoords ? `${bookName(b)} ${ch}:${vs} · ${fMeta.name}` : fMeta.name,
                snippet: makeSnippet(text, posTerms, 230),
                canonicalRef: fileCoords ? `${bookName(b)} ${ch}:${vs}` : null,
                strongCodes: matchedCodes,
                score: query.bibleRefs.length ? 0.94 : qStrongs.length ? 0.88 : 0.75,
                matchReasons: [query.bibleRefs.length ? "exact_ref" : qStrongs.length ? "strong" : "body"],
                url,
                target: { domain: SearchDomain.INTERLINEAR, resourceId: fMeta.name, bookId: b || null, chapter: ch ? Number(ch) : null, verseStart: vs ? Number(vs) : null },
                langTag: "es",
                isPrivate: true,
              }));
            }
          }
          if (typeof onProgress === "function" && (pos - cursor.nextIdx) % 4 === 0 && cursor.hits.length) {
            onProgress(finalizeBatch({
              query,
              domain: SearchDomain.INTERLINEAR,
              hits: [...cursor.hits],
              elapsedMs: performance.now() - t0,
              scannedUnits: pos,
              totalUnits: fileList.length,
              forcePartial: true,
            }));
          }
          if (budgetMs > 0 && performance.now() - t0 > budgetMs && pos < fileList.length) {
            forcePartial = true;
            break;
          }
        } catch {
          // continúa al siguiente archivo sin abortar todo el corpus
        } finally {
          rawBytes?.fill?.(0);
        }
      }
      cursor.nextIdx = pos;
      if (pos < fileList.length) forcePartial = true;
      await persistStrongIndex().catch(() => null);

      return finalizeBatch({
        query,
        domain: SearchDomain.INTERLINEAR,
        hits: [...cursor.hits],
        elapsedMs: performance.now() - t0,
        scannedUnits: pos,
        totalUnits: fileList.length,
        forcePartial,
      });
    },
  };
}

/**
 * 6. Textos originales (las cinco ediciones: `TAHOT`, `HEB_OT_PLUS`, `GRK_OT_PLUS`, `TAGNT`, `GRK_NT_WH_PLUS`) sobre `sn-to-04-originales-v1`.
 */
let sharedMorphRegistryPromise = null;
function loadSharedMorphRegistry(libraryBaseUrl) {
  if (!sharedMorphRegistryPromise) {
    sharedMorphRegistryPromise = fetch(`${libraryBaseUrl}strong/datos/step-morfologia-es.json`, { cache: "force-cache" })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => (json ? MorphCodeRegistry.fromDataset(json, false) : null))
      .catch(() => null);
  }
  return sharedMorphRegistryPromise;
}

export function createOriginalTextsProvider(bridge, libraryBaseUrl, indexBuilder) {
  const origBookCache = new ByteBudgetLruCache(12 * 1024 * 1024);
  const cursor = new ResumableCursor();
  let strongOccMem = null;
  let strongOccChecked = false;
  let strongOccRev = null;

  function expectedStrongOccRev(M) {
    const sig = ORIGINAL_EDITIONS_ORDER.map((id) => `${id}:${M.edition(id)?.books?.length || 0}`).join("|");
    return `sn-to-04:${sig}`;
  }

  return {
    domain: SearchDomain.ORIGINAL_TEXTS,
    displayName: "Textos originales",
    scope: "private",
    priority: 2,
    availability() {
      if (!bridge.isDocsUnlocked()) return ProviderAvailability.REQUIRES_UNLOCK;
      return bridge.storePresence.originals ? ProviderAvailability.READY : ProviderAvailability.INDEX_MISSING;
    },
    clearCaches() {
      origBookCache.clear();
      cursor.reset("");
      strongOccMem = null;
      strongOccChecked = false;
      strongOccRev = null;
      indexBuilder.deleteByPrefix("sn-priv-orig-");
    },
    async execute(query, signal, onProgress) {
      const t0 = performance.now();
      checkAbort(signal);
      if (!bridge.isDocsUnlocked()) {
        return createBatch({ queryId: query.queryId, domain: SearchDomain.ORIGINAL_TEXTS, completeness: ResultCompleteness.REQUIRES_UNLOCK, exhausted: false });
      }
      if (!bridge.storePresence.originals) {
        return createBatch({ queryId: query.queryId, domain: SearchDomain.ORIGINAL_TEXTS, completeness: ResultCompleteness.INDEX_MISSING, exhausted: false });
      }
      const key = bridge.docsVault?.sessionKey?.();
      const T = globalThis.SNTO04;
      const M = globalThis.SNTO05;
      if (!key || !T?.openReader || !M?.load || !M?.edition) {
        return createBatch({ queryId: query.queryId, domain: SearchDomain.ORIGINAL_TEXTS, completeness: ResultCompleteness.ERROR, exhausted: false, warning: "Lector de textos originales no cargado." });
      }

      cursor.prepare(query);
      const posTerms = collectPositiveTerms(query);
      const hasLing = hasActiveLinguisticFilters(query.filters);
      const morphReg = hasLing ? await loadSharedMorphRegistry(libraryBaseUrl) : null;
      const targetRev = expectedStrongOccRev(M);
      const isPureStrongQuery =
        query.strongCodes.length === 1 &&
        !posTerms.length &&
        !hasLing &&
        !query.requireCompleteForBoolean &&
        !query.bibleRefs.length &&
        !query.morphTerms?.length;

      // SN-INV-02.07 · Ruta rápida cifrada local `sn-web-strong-occ-v1` (0 peticiones remotas,
      // 5 ediciones independientes, hidratación solo de la página visible).
      if (isPureStrongQuery) {
        if (!strongOccChecked || strongOccRev !== targetRev) {
          strongOccChecked = true;
          strongOccRev = targetRev;
          strongOccMem = await loadEncryptedStrongOccIndex(key, targetRev).catch(() => null);
          if (!strongOccMem && !signal?.aborted) {
            const buildRdr = await T.openReader(key).catch(() => null);
            if (buildRdr) {
              try {
                if (typeof onProgress === "function") {
                  onProgress(createBatch({
                    queryId: query.queryId,
                    domain: SearchDomain.ORIGINAL_TEXTS,
                    hits: [],
                    totalEstimated: 0,
                    completeness: ResultCompleteness.PENDING_SCAN,
                    exhausted: false,
                    warning: "Construyendo índice local cifrado de apariciones Strong…",
                  }));
                }
                const built = await buildStrongOccIndex({ reader: buildRdr, loader: M, revision: targetRev, signal });
                if (built.complete && !signal?.aborted) {
                  await saveEncryptedStrongOccIndex(key, built).catch(() => false);
                  strongOccMem = built;
                }
              } finally {
                try { buildRdr.close?.(); } catch {}
              }
            }
          }
        }
        if (strongOccMem) {
          const allowedEds = ORIGINAL_EDITIONS_ORDER.filter((edId) => {
            const ed = M.edition(edId);
            if (!ed) return false;
            if (query.filters.language === SearchLang.HE && ed.language !== "he") return false;
            if (query.filters.language === SearchLang.ARC && ed.language !== "he") return false;
            if (query.filters.language === SearchLang.GRC && ed.language !== "gr") return false;
            return true;
          });
          const res = queryStrongOccIndex(strongOccMem, query.strongCodes[0], {
            editions: allowedEds,
            bookIds: query.filters.bookIds || [],
          });
          const offset = query.offset || 0;
          const pageLimit = query.limitPerProvider || 40;
          const slice = res.matches.slice(offset, offset + pageLimit);
          const hits = [];
          if (slice.length) {
            const rdr = await T.openReader(key);
            if (rdr) {
              try {
                const needBooks = new Map();
                for (const m of slice) {
                  const bk = `${m.edition}:${m.book}`;
                  if (!needBooks.has(bk)) needBooks.set(bk, { edId: m.edition, book: m.book, coords: new Set() });
                  needBooks.get(bk).coords.add(`${m.chapter}:${m.verse}`);
                }
                const rowText = new Map();
                for (const item of needBooks.values()) {
                  if (signal?.aborted) break;
                  const ed = M.edition(item.edId);
                  const data = await M.load(rdr, item.edId, item.book);
                  for (const [ch, rows] of data.chapters.entries()) {
                    for (const row of rows) {
                      const ck = `${Number(ch)}:${parseInt(row.verse, 10) || 0}`;
                      if (item.coords.has(ck)) {
                        rowText.set(`${item.edId}:${item.book}:${ck}`, { text: row.text || "", verse: row.verse, ch: String(ch), lang: ed.language });
                      }
                    }
                  }
                }
                for (const m of slice) {
                  const info = rowText.get(`${m.edition}:${m.book}:${m.chapter}:${m.verse}`);
                  const refLabel = `${bookName(m.book)} ${m.chapter}:${info?.verse || m.verse}`;
                  hits.push(createHit({
                    hitId: `orig:${m.edition}:${m.book}.${m.chapter}.${info?.verse || m.verse}`,
                    domain: SearchDomain.ORIGINAL_TEXTS,
                    sourceLabel: m.edition,
                    title: `${refLabel} (${m.edition})`,
                    snippet: clipSnippet(info?.text || "", 220),
                    canonicalRef: refLabel,
                    strongCodes: [m.code],
                    score: 0.88,
                    matchReasons: ["strong"],
                    url: `${libraryBaseUrl}#idioma=${info?.lang || "gr"}&edicion=${m.edition}&libro=${m.book}&capitulo=${m.chapter}&inicio=${encodeURIComponent(info?.verse || m.verse)}`,
                    target: { domain: SearchDomain.ORIGINAL_TEXTS, resourceId: m.edition, bookId: m.book, chapter: m.chapter, verseStart: m.verse },
                    langTag: info?.lang === "he" ? "he" : "grc",
                    isPrivate: true,
                  }));
                }
              } finally {
                try { rdr.close?.(); } catch {}
              }
            }
          }
          const truncated = offset + hits.length < res.total;
          return createBatch({
            queryId: query.queryId,
            domain: SearchDomain.ORIGINAL_TEXTS,
            hits,
            totalEstimated: res.total,
            countByFacet: res.countByEdition,
            elapsedMs: performance.now() - t0,
            completeness: signal?.aborted ? ResultCompleteness.CANCELLED : truncated ? ResultCompleteness.TRUNCATED_LIMIT : ResultCompleteness.COMPLETE,
            exhausted: !truncated && !signal?.aborted,
            truncated,
            scannedUnits: strongOccMem.processedUnits,
            totalUnits: strongOccMem.totalUnits,
            pendingUnits: 0,
            unloadedMatches: Math.max(0, res.total - hits.length - offset),
          });
        }
      }

      const jobs = [];
      const edFilter = Array.isArray(query.filters.editions) ? query.filters.editions.filter(Boolean) : [];
      for (const edId of ORIGINAL_EDITIONS) {
        if (edFilter.length && !edFilter.includes(edId)) continue;
        const ed = M.edition(edId);
        if (query.filters.language === SearchLang.HE && ed.language !== "he") continue;
        if (query.filters.language === SearchLang.ARC && ed.language !== "he") continue;
        if (query.filters.language === SearchLang.GRC && ed.language !== "gr") continue;
        for (const book of ed.books) {
          if (!isPlainBookAllowed(book, query)) continue;
          if (query.bibleRefs.length > 0 && !posTerms.length && !query.requireCompleteForBoolean) {
            if (!query.bibleRefs.some((r) => r.bookId === book)) continue;
          }
          jobs.push({ edId, ed, book });
        }
      }

      const budgetMs = query.sliceBudgetMs ?? 3500;
      let forcePartial = false;
      let pos = cursor.nextIdx;
      // Abre el lector solo durante la pasada y lo cierra en `finally` (libera ~96 MB de RAM inmediatamente)
      const reader = await T.openReader(key);
      if (!reader) {
        return createBatch({ queryId: query.queryId, domain: SearchDomain.ORIGINAL_TEXTS, completeness: ResultCompleteness.INDEX_MISSING, exhausted: false });
      }
      try {
        while (pos < jobs.length) {
          if (signal?.aborted) { forcePartial = true; break; }
          if (pos > cursor.nextIdx && (pos - cursor.nextIdx) % 2 === 0) await yieldMainThread();
          const job = jobs[pos++];
          try {
            const bkKey = `${job.edId}:${job.book}`;
            let compact = origBookCache.get(bkKey);
            if (!compact) {
              const data = await M.load(reader, job.edId, job.book);
              compact = [];
              let approx = 0;
              for (const [ch, rows] of data.chapters.entries()) {
                for (const row of rows) {
                  if (row.omitted) continue;
                  const sSet = new Set();
                  const mSet = new Set();
                  const gParts = [];
                  for (const t of row.tokens || []) {
                    if (!t) continue;
                    for (const v of [
                      ...flatStrList(t.strong_trad),
                      ...flatStrList(t.dStrong),
                      ...flatStrList(t.strong_original),
                      ...flatStrList(t.strong),
                      ...flatStrList(t.strong_orig),
                    ]) sSet.add(v);
                    for (const v of [...flatStrList(t.morph), ...flatStrList(t.morphology), ...flatStrList(t.morph_orig)]) mSet.add(v);
                    if (Array.isArray(t.source_analyses)) {
                      for (const a of t.source_analyses) {
                        for (const v of [...flatStrList(a?.code), ...flatStrList(a?.sourceCode)]) sSet.add(v);
                        for (const v of flatStrList(a?.morph)) mSet.add(v);
                      }
                    }
                    for (const v of [
                      ...flatStrList(t.gloss_es),
                      ...flatStrList(t.gloss_en),
                      ...flatStrList(t.gloss),
                      ...flatStrList(t.transliteration),
                      ...flatStrList(t.surface_nfc),
                      ...flatStrList(t.surface_form),
                      ...flatStrList(t.lemma),
                    ]) gParts.push(v);
                  }
                  const tokenStrongs = [...sSet].join(" ");
                  const tokenMorph = [...mSet].join(" ");
                  const tokenGloss = gParts.join(" ");
                  const text = row.text || tokenGloss;
                  const hay = normalize(`${row.text} ${tokenGloss} ${tokenStrongs} ${tokenMorph}`, SearchLang.AUTO, false);
                  approx += (text.length + hay.length + tokenStrongs.length + tokenMorph.length) * 2 + 64;
                  compact.push({ ch: Number(ch), chStr: String(ch), verse: row.verse, text, tokenStrongs, tokenMorph, hay, tokens: row.tokens || [] });
                }
              }
              origBookCache.set(bkKey, compact, approx);
            }
            const edLang = job.ed.language === "he" ? SearchLang.HE : SearchLang.GRC;
            const hintSys = job.ed.language === "he" ? MorphSystem.TEHMC : MorphSystem.TEGMC;
            const origRefOnly = query.bibleRefs.length > 0 && !posTerms.length && !query.requireCompleteForBoolean;
            for (const row of compact) {
              if (origRefOnly) {
                const vNum = parseInt(row.verse, 10);
                if (!query.bibleRefs.some((r) => refIntersectsPassage(r, job.book, row.ch, Number.isFinite(vNum) ? vNum : null, row.ch, Number.isFinite(vNum) ? vNum : null))) continue;
              }
              if (hasLing) {
                const tokHit = (row.tokens || []).some((tok) =>
                  tokenMatchesLinguisticFilters(tok, query.filters, {
                    lang: edLang,
                    morphRegistry: morphReg,
                    hintSystem: hintSys,
                    exactDiacritics: query.exactDiacritics,
                    foldFinalLetters: query.foldFinalLetters,
                  })
                );
                if (!tokHit) continue;
                if (posTerms.length) {
                  const hay = query.exactDiacritics ? normalize(`${row.text} ${row.tokenStrongs} ${row.tokenMorph}`, SearchLang.AUTO, true) : row.hay;
                  if (!evaluateEntry(hay, query, { strongField: row.tokenStrongs, morphField: row.tokenMorph, bookId: job.book, chapter: row.ch, verse: row.verse })) continue;
                }
              } else {
                const hay = query.exactDiacritics ? normalize(`${row.text} ${row.tokenStrongs} ${row.tokenMorph}`, SearchLang.AUTO, true) : row.hay;
                if (!evaluateEntry(hay, query, { strongField: row.tokenStrongs, morphField: row.tokenMorph, bookId: job.book, chapter: row.ch, verse: row.verse })) continue;
              }
              const refLabel = `${bookName(job.book)} ${row.chStr}:${row.verse}`;
              cursor.pushHit(createHit({
                hitId: `orig:${job.edId}:${job.book}.${row.chStr}.${row.verse}`,
                domain: SearchDomain.ORIGINAL_TEXTS,
                sourceLabel: job.edId,
                title: `${refLabel} (${job.edId})`,
                snippet: clipSnippet(row.text, 220),
                canonicalRef: refLabel,
                strongCodes: extractStrongCodes(row.tokenStrongs),
                score: query.bibleRefs.length ? 0.96 : 0.78,
                matchReasons: [query.bibleRefs.length ? "exact_ref" : query.strongCodes.length ? "strong" : "body"],
                url: `${libraryBaseUrl}#idioma=${job.ed.language}&edicion=${job.edId}&libro=${job.book}&capitulo=${row.chStr}&inicio=${encodeURIComponent(row.verse)}`,
                target: { domain: SearchDomain.ORIGINAL_TEXTS, resourceId: job.edId, bookId: job.book, chapter: row.ch, verseStart: parseInt(row.verse, 10) || null },
                langTag: job.ed.language === "he" ? "he" : "grc",
                isPrivate: true,
              }), job.edId);
            }
          } catch {
            // continúa al siguiente libro
          }
          if (typeof onProgress === "function" && (pos - cursor.nextIdx) % 4 === 0 && cursor.hits.length) {
            onProgress(finalizeBatch({
              query,
              domain: SearchDomain.ORIGINAL_TEXTS,
              hits: [...cursor.hits],
              facets: { ...cursor.facets },
              elapsedMs: performance.now() - t0,
              scannedUnits: pos,
              totalUnits: jobs.length,
              forcePartial: true,
            }));
          }
          if (budgetMs > 0 && performance.now() - t0 > budgetMs && pos < jobs.length) {
            forcePartial = true;
            break;
          }
        }
      } finally {
        try { reader.close?.(); } catch {}
      }
      cursor.nextIdx = pos;
      if (pos < jobs.length) forcePartial = true;

      return finalizeBatch({
        query,
        domain: SearchDomain.ORIGINAL_TEXTS,
        hits: [...cursor.hits],
        facets: { ...cursor.facets },
        elapsedMs: performance.now() - t0,
        scannedUnits: pos,
        totalUnits: jobs.length,
        forcePartial,
      });
    },
  };
}

/**
 * 7. Septuaginta LXX (39 libros, 474.814 registros V3 + `GRK_OT_PLUS`).
 */
export function createLxxProvider(bridge, libraryBaseUrl, indexBuilder) {
  const lxxBookCache = new ByteBudgetLruCache(8 * 1024 * 1024);
  const cursor = new ResumableCursor();

  return {
    domain: SearchDomain.LXX,
    displayName: "Septuaginta LXX",
    scope: "private",
    priority: 2,
    availability() {
      if (!bridge.isDocsUnlocked()) return ProviderAvailability.REQUIRES_UNLOCK;
      if (bridge.storePresence.lxx) return ProviderAvailability.READY;
      if (bridge.storePresence.originals) return ProviderAvailability.READY;
      return ProviderAvailability.INDEX_MISSING;
    },
    clearCaches() {
      lxxBookCache.clear();
      cursor.reset("");
      indexBuilder.deleteByPrefix("sn-priv-lxx-");
    },
    async execute(query, signal, onProgress) {
      const t0 = performance.now();
      checkAbort(signal);
      if (!bridge.isDocsUnlocked()) {
        return createBatch({ queryId: query.queryId, domain: SearchDomain.LXX, completeness: ResultCompleteness.REQUIRES_UNLOCK, exhausted: false, warning: "Biblioteca privada bloqueada: desbloquea la sesión para consultar la Septuaginta LXX." });
      }
      const key = bridge.docsVault?.sessionKey?.();
      const T = globalThis.SNTO04;
      const M = globalThis.SNTO05;
      const L = globalThis.SNTOCOR04LXX;
      const hasV3 = Boolean(bridge.storePresence.lxx && L?.openReader && T);
      const hasBaseOrig = Boolean(bridge.storePresence.originals && T?.openReader && M?.load);
      if (!key || (!hasV3 && !hasBaseOrig)) {
        return createBatch({
          queryId: query.queryId,
          domain: SearchDomain.LXX,
          completeness: ResultCompleteness.INDEX_MISSING,
          exhausted: false,
          warning: "Recurso no instalado en este navegador: ni el complemento LXX V3 ni Textos originales (GRK_OT_PLUS) están disponibles.",
        });
      }

      cursor.prepare(query);
      const posTerms = collectPositiveTerms(query);
      const hasLing = hasActiveLinguisticFilters(query.filters);
      // Anti-colisión: Septuaginta LXX es estrictamente griega.
      const hasSemiticFacet = query.filters.language === SearchLang.HE ||
        query.filters.language === SearchLang.ARC ||
        Boolean(query.filters.roots?.length) ||
        Object.keys(query.filters.morphAxes || {}).some((k) => SEMITIC_ONLY_AXES.has(canonicalAxisName(k)));
      if (hasLing && hasSemiticFacet) {
        return createBatch({
          queryId: query.queryId,
          domain: SearchDomain.LXX,
          hits: [],
          totalEstimated: 0,
          elapsedMs: performance.now() - t0,
          completeness: ResultCompleteness.COMPLETE,
          exhausted: true,
          truncated: false,
        });
      }
      // Si es una referencia estrictamente de NT, LXX no aplica.
      if (query.bibleRefs.length > 0 && !posTerms.length && query.bibleRefs.every((r) => BibleBookRegistry.entry(r.bookId)?.testament === "NT")) {
        return createBatch({
          queryId: query.queryId,
          domain: SearchDomain.LXX,
          hits: [],
          totalEstimated: 0,
          elapsedMs: performance.now() - t0,
          completeness: "NOT_APPLICABLE",
          exhausted: true,
          truncated: false,
          warning: "La Septuaginta LXX solo cubre libros del Antiguo Testamento.",
        });
      }

      const morphReg = hasLing ? await loadSharedMorphRegistry(libraryBaseUrl) : null;
      const targetBooks = LXX_BOOKS.filter((b) => {
        if (!isPlainBookAllowed(b, query)) return false;
        if (query.bibleRefs.length > 0 && !posTerms.length && !query.requireCompleteForBoolean) {
          return query.bibleRefs.some((r) => r.bookId === b);
        }
        return true;
      });

      const budgetMs = query.sliceBudgetMs ?? 3500;
      let forcePartial = false;
      let pos = cursor.nextIdx;
      const bookErrors = [];
      const usingBaseFallback = !hasV3 && hasBaseOrig;
      const baseNote = usingBaseFallback
        ? "Texto base Septuaginta (GRK_OT_PLUS) activo desde Textos originales; el complemento LXX V3 (glosas y análisis OpenScriptorium) no está instalado en este navegador."
        : null;

      // Respaldo honesto al texto base GRK_OT_PLUS dentro de `sn-to-04-originales-v1` cuando el complemento LXX V3 no está instalado.
      if (usingBaseFallback) {
        const reader = await T.openReader(key);
        if (!reader) {
          return createBatch({
            queryId: query.queryId,
            domain: SearchDomain.LXX,
            completeness: ResultCompleteness.INDEX_MISSING,
            exhausted: false,
            warning: "No se pudo abrir Textos originales (GRK_OT_PLUS) en este navegador.",
          });
        }
        try {
          const lxxRefOnly = query.bibleRefs.length > 0 && !posTerms.length && !query.requireCompleteForBoolean;
          while (pos < targetBooks.length) {
            if (signal?.aborted) { forcePartial = true; break; }
            if (pos > cursor.nextIdx && (pos - cursor.nextIdx) % 2 === 0) await yieldMainThread();
            const book = targetBooks[pos++];
            try {
              const bkKey = `base:${book}`;
              let compact = lxxBookCache.get(bkKey);
              if (!compact) {
                const data = await M.load(reader, "GRK_OT_PLUS", book);
                compact = [];
                let approx = 0;
                for (const [ch, rows] of data.chapters.entries()) {
                  for (const row of rows) {
                    if (row.omitted) continue;
                    const sSet = new Set();
                    const mSet = new Set();
                    const gParts = [];
                    for (const t of row.tokens || []) {
                      if (!t) continue;
                      for (const v of [
                        ...flatStrList(t.strong_trad),
                        ...flatStrList(t.dStrong),
                        ...flatStrList(t.strong_original),
                        ...flatStrList(t.strong),
                        ...flatStrList(t.strong_orig),
                      ]) sSet.add(v);
                      for (const v of [...flatStrList(t.morph), ...flatStrList(t.morphology), ...flatStrList(t.morph_orig)]) mSet.add(v);
                      for (const v of [
                        ...flatStrList(t.gloss_es),
                        ...flatStrList(t.gloss_en),
                        ...flatStrList(t.gloss),
                        ...flatStrList(t.transliteration),
                        ...flatStrList(t.surface_nfc),
                        ...flatStrList(t.surface_form),
                        ...flatStrList(t.lemma),
                      ]) gParts.push(v);
                    }
                    const strongs = [...sSet].join(" ");
                    const morphs = [...mSet].join(" ");
                    const forms = row.text || gParts.join(" ");
                    const hay = normalize(`${forms} ${gParts.join(" ")} ${strongs} ${morphs}`, SearchLang.AUTO, false);
                    approx += (forms.length + hay.length + strongs.length + morphs.length) * 2 + 64;
                    compact.push({ coord: `${book}.${ch}.${row.verse}`, ch: Number(ch), chStr: String(ch), vs: row.verse, forms, strongs, morphs, hay, recs: row.tokens || [] });
                  }
                }
                lxxBookCache.set(bkKey, compact, approx);
              }
              for (const row of compact) {
                if (lxxRefOnly) {
                  const vNum = parseInt(row.vs, 10);
                  if (!query.bibleRefs.some((r) => refIntersectsPassage(r, book, row.ch, Number.isFinite(vNum) ? vNum : null, row.ch, Number.isFinite(vNum) ? vNum : null))) continue;
                }
                if (hasLing) {
                  const tokHit = (row.recs || []).some((rec) =>
                    tokenMatchesLinguisticFilters(rec, query.filters, {
                      lang: SearchLang.GRC,
                      morphRegistry: morphReg,
                      hintSystem: MorphSystem.TEGMC,
                      exactDiacritics: query.exactDiacritics,
                      foldFinalLetters: query.foldFinalLetters,
                    })
                  );
                  if (!tokHit) continue;
                  if (posTerms.length) {
                    const hay = query.exactDiacritics ? normalize(`${row.forms} ${row.strongs} ${row.morphs}`, SearchLang.AUTO, true) : row.hay;
                    if (!evaluateEntry(hay, query, { strongField: row.strongs, morphField: row.morphs, bookId: book, chapter: row.ch, verse: row.vs })) continue;
                  }
                } else {
                  const hay = query.exactDiacritics ? normalize(`${row.forms} ${row.strongs} ${row.morphs}`, SearchLang.AUTO, true) : row.hay;
                  if (!evaluateEntry(hay, query, { strongField: row.strongs, morphField: row.morphs, bookId: book, chapter: row.ch, verse: row.vs })) continue;
                }
                const refLabel = `${bookName(book)} ${row.chStr}:${row.vs}`;
                cursor.pushHit(createHit({
                  hitId: `lxx-base:${row.coord}`,
                  domain: SearchDomain.LXX,
                  sourceLabel: "Septuaginta LXX · base GRK_OT_PLUS",
                  title: `${refLabel} (LXX · base)`,
                  snippet: clipSnippet(row.forms, 220),
                  canonicalRef: refLabel,
                  strongCodes: extractStrongCodes(row.strongs),
                  score: query.bibleRefs.length ? 0.94 : 0.76,
                  matchReasons: [query.bibleRefs.length ? "exact_ref" : "body", "base_fallback"],
                  url: `${libraryBaseUrl}#idioma=gr&edicion=GRK_OT_PLUS&libro=${book}&capitulo=${row.chStr}&inicio=${encodeURIComponent(row.vs)}`,
                  target: { domain: SearchDomain.LXX, resourceId: "GRK_OT_PLUS", bookId: book, chapter: row.ch, verseStart: parseInt(row.vs, 10) || null },
                  langTag: "grc",
                  isPrivate: true,
                }));
              }
            } catch (err) {
              bookErrors.push(`${book}: ${err?.message || "error de lectura"}`);
            }
            if (budgetMs > 0 && performance.now() - t0 > budgetMs && pos < targetBooks.length) {
              forcePartial = true;
              break;
            }
          }
        } finally {
          try { reader.close?.(); } catch {}
        }
        cursor.nextIdx = pos;
        if (pos < targetBooks.length) forcePartial = true;
        if (!cursor.hits.length && bookErrors.length) {
          return createBatch({
            queryId: query.queryId,
            domain: SearchDomain.LXX,
            completeness: ResultCompleteness.ERROR,
            exhausted: false,
            scannedUnits: pos,
            totalUnits: targetBooks.length,
            elapsedMs: performance.now() - t0,
            warning: `Error al leer Septuaginta LXX (GRK_OT_PLUS): ${bookErrors[0]}`,
          });
        }
        return finalizeBatch({
          query,
          domain: SearchDomain.LXX,
          hits: [...cursor.hits],
          elapsedMs: performance.now() - t0,
          scannedUnits: pos,
          totalUnits: targetBooks.length,
          forcePartial,
          warning: bookErrors.length ? `${baseNote} (Avisos de lectura: ${bookErrors.length})` : baseNote,
        });
      }

      // Abre el lector solo durante la pasada y lo cierra en `finally` (libera ~96 MB de RAM inmediatamente)
      const reader = await L.openReader(key, T);
      if (!reader) {
        return createBatch({
          queryId: query.queryId,
          domain: SearchDomain.LXX,
          completeness: ResultCompleteness.INDEX_MISSING,
          exhausted: false,
          warning: "Complemento LXX V3 no disponible en este navegador.",
        });
      }
      try {
        while (pos < targetBooks.length) {
          if (signal?.aborted) { forcePartial = true; break; }
          if (pos > cursor.nextIdx && (pos - cursor.nextIdx) % 2 === 0) await yieldMainThread();
          const book = targetBooks[pos++];
          try {
            let compact = lxxBookCache.get(book);
            if (!compact) {
              const idx = await reader.book(book);
              compact = [];
              let approx = 0;
              for (const [coord, recs] of idx.verses.entries()) {
                const [, ch, vs] = coord.split(".");
                const forms = recs.map((r) => r.form).join(" ");
                const strongs = recs.map((r) => r.strong_orig || "").filter(Boolean).join(" ");
                const morphs = recs.map((r) => r.morph_lxx || r.morph_orig || "").filter(Boolean).join(" ");
                const meta = recs.map((r) => `${r.lemma || ""} ${r.translit_form || ""} ${r.gloss_es || ""} ${r.lex_meaning_en || ""}`).join(" ");
                const hay = normalize(`${forms} ${meta} ${strongs} ${morphs}`, SearchLang.AUTO, false);
                approx += (forms.length + hay.length + strongs.length + morphs.length) * 2 + 64;
                compact.push({ coord, ch: Number(ch), chStr: ch, vs, forms, strongs, morphs, hay, recs });
              }
              lxxBookCache.set(book, compact, approx);
            }
            const lxxRefOnly = query.bibleRefs.length > 0 && !posTerms.length && !query.requireCompleteForBoolean;
            for (const row of compact) {
              if (lxxRefOnly) {
                const vNum = parseInt(row.vs, 10);
                if (!query.bibleRefs.some((r) => refIntersectsPassage(r, book, row.ch, Number.isFinite(vNum) ? vNum : null, row.ch, Number.isFinite(vNum) ? vNum : null))) continue;
              }
              if (hasLing) {
                const tokHit = (row.recs || []).some((rec) =>
                  tokenMatchesLinguisticFilters(rec, query.filters, {
                    lang: SearchLang.GRC,
                    morphRegistry: morphReg,
                    hintSystem: MorphSystem.TEGMC,
                    exactDiacritics: query.exactDiacritics,
                    foldFinalLetters: query.foldFinalLetters,
                  })
                );
                if (!tokHit) continue;
                if (posTerms.length) {
                  const hay = query.exactDiacritics ? normalize(`${row.forms} ${row.strongs} ${row.morphs}`, SearchLang.AUTO, true) : row.hay;
                  if (!evaluateEntry(hay, query, { strongField: row.strongs, morphField: row.morphs, bookId: book, chapter: row.ch, verse: row.vs })) continue;
                }
              } else {
                const hay = query.exactDiacritics ? normalize(`${row.forms} ${row.strongs} ${row.morphs}`, SearchLang.AUTO, true) : row.hay;
                if (!evaluateEntry(hay, query, { strongField: row.strongs, morphField: row.morphs, bookId: book, chapter: row.ch, verse: row.vs })) continue;
              }
              const refLabel = `${bookName(book)} ${row.chStr}:${row.vs}`;
              cursor.pushHit(createHit({
                hitId: `lxx:${row.coord}`,
                domain: SearchDomain.LXX,
                sourceLabel: "Septuaginta LXX",
                title: `${refLabel} (LXX)`,
                snippet: clipSnippet(row.forms, 220),
                canonicalRef: refLabel,
                strongCodes: extractStrongCodes(row.strongs),
                score: query.bibleRefs.length ? 0.95 : 0.77,
                matchReasons: [query.bibleRefs.length ? "exact_ref" : "body"],
                url: `${libraryBaseUrl}#idioma=gr&edicion=GRK_OT_PLUS&libro=${book}&capitulo=${row.chStr}&inicio=${encodeURIComponent(row.vs)}`,
                target: { domain: SearchDomain.LXX, resourceId: "GRK_OT_PLUS", bookId: book, chapter: row.ch, verseStart: parseInt(row.vs, 10) || null },
                langTag: "grc",
                isPrivate: true,
              }));
            }
          } catch (err) {
            bookErrors.push(`${book}: ${err?.message || "error de lectura"}`);
          }
          if (typeof onProgress === "function" && (pos - cursor.nextIdx) % 3 === 0 && cursor.hits.length) {
            onProgress(finalizeBatch({
              query,
              domain: SearchDomain.LXX,
              hits: [...cursor.hits],
              elapsedMs: performance.now() - t0,
              scannedUnits: pos,
              totalUnits: targetBooks.length,
              forcePartial: true,
            }));
          }
          if (budgetMs > 0 && performance.now() - t0 > budgetMs && pos < targetBooks.length) {
            forcePartial = true;
            break;
          }
        }
      } finally {
        try { reader.close?.(); } catch {}
      }
      cursor.nextIdx = pos;
      if (pos < targetBooks.length) forcePartial = true;
      if (!cursor.hits.length && bookErrors.length) {
        return createBatch({
          queryId: query.queryId,
          domain: SearchDomain.LXX,
          completeness: ResultCompleteness.ERROR,
          exhausted: false,
          scannedUnits: pos,
          totalUnits: targetBooks.length,
          elapsedMs: performance.now() - t0,
          warning: `Error al leer complemento LXX V3: ${bookErrors[0]}`,
        });
      }

      return finalizeBatch({
        query,
        domain: SearchDomain.LXX,
        hits: [...cursor.hits],
        elapsedMs: performance.now() - t0,
        scannedUnits: pos,
        totalUnits: targetBooks.length,
        forcePartial,
        warning: bookErrors.length ? `Algunos libros LXX no pudieron leerse (${bookErrors.length}).` : null,
      });
    },
  };
}

/**
 * 8. Traducciones de textos originales (TAHOT, Hebrew OT+, Greek OT+) sobre `sn-to-08-pilot-private-v1`.
 */
const PILOT_AAD = ENC.encode("SN-TO-08-PILOT-PRIVATE-1");
const PILOT_COVERED_BOOKS = new Set(["GEN", "EXO", "LEV", "NUM", "DEU", "JOS"]);

export function createPilotTranslationsProvider(bridge, libraryBaseUrl, indexBuilder) {
  const CACHE_KEY = "sn-priv-pilot:v1";

  async function ensureRows() {
    return indexBuilder.getOrBuild(
      CACHE_KEY,
      async () => {
        const key = bridge.docsVault?.sessionKey?.();
        if (!key) throw new Error("Sesión documental cerrada.");
        // Lectura directa + conversión segura de Uint8Array (evita fallos instanceof entre ámbitos y validación referencial lenta en cada búsqueda)
        const rec = await idbGetReadOnly("sn-to-08-pilot-private-v1", "data", "collection");
        let pkg = null;
        const encBytes = safeUint8(rec?.bytes ?? rec);
        if (encBytes && encBytes.length >= 29) {
          const raw = new Uint8Array(
            await crypto.subtle.decrypt(
              { name: "AES-GCM", iv: encBytes.subarray(0, 12), additionalData: PILOT_AAD },
              key,
              encBytes.subarray(12)
            )
          );
          try {
            pkg = JSON.parse(DEC.decode(raw));
          } finally {
            raw.fill(0);
          }
        } else if (globalThis.SNTO08Pilot?.local) {
          const res = await globalThis.SNTO08Pilot.local(key, () => {
            if (!bridge.isDocsUnlocked()) throw new Error("Sesión cerrada.");
          });
          pkg = res?.package || null;
        }
        if (!pkg) return [];
        const out = [];
        for (const r of pkg.rows || []) {
          const literal = typeof r.literal === "string" ? r.literal : (r.literal_es || r.translation || r.text || "");
          const notesStr = Array.isArray(r.notes)
            ? r.notes.join(" ")
            : (typeof r.note === "string" ? r.note : (typeof r.reservation === "string" ? r.reservation : ""));
          const text = `${literal} ${notesStr} ${r.hebrew_coordinate || ""}`.trim();
          out.push({
            id: `${r.edition}:${r.book}.${r.chapter}.${r.verse}`,
            edition: r.edition,
            book: r.book,
            chapter: Number(r.chapter) || null,
            verse: String(r.verse || ""),
            literal,
            normHay: normalize(`${bookName(r.book)} ${r.chapter}:${r.verse} ${r.edition} ${text}`, SearchLang.ES, false),
          });
        }
        for (const c of pkg.contrasts || []) {
          const obs = [
            c?.detail?.specific_observation,
            c?.detail?.spanish_reference_note,
            c?.detail?.interpretation_limits,
            c?.lxx_warning,
          ].filter((s) => typeof s === "string").join(" ");
          if (!obs || !c?.coordinate) continue;
          const [b, ch, vs] = String(c.coordinate).split(".");
          out.push({
            id: `contrast:${c.coordinate}`,
            edition: "CONTRASTE",
            book: b || "",
            chapter: Number(ch) || null,
            verse: String(vs || ""),
            literal: obs,
            normHay: normalize(`${bookName(b)} ${ch}:${vs} contraste ${obs}`, SearchLang.ES, false),
          });
        }
        return out;
      },
      (v) => Array.isArray(v)
    );
  }

  return {
    domain: SearchDomain.PILOT_TRANSLATIONS,
    displayName: "Traducciones originales",
    scope: "private",
    priority: 2,
    availability() {
      if (!bridge.isDocsUnlocked()) return ProviderAvailability.REQUIRES_UNLOCK;
      return bridge.storePresence.pilot ? ProviderAvailability.READY : ProviderAvailability.INDEX_MISSING;
    },
    clearCaches: () => indexBuilder.deleteByPrefix("sn-priv-pilot:"),
    async execute(query, signal) {
      const t0 = performance.now();
      checkAbort(signal);
      if (!bridge.isDocsUnlocked()) {
        return createBatch({ queryId: query.queryId, domain: SearchDomain.PILOT_TRANSLATIONS, completeness: ResultCompleteness.REQUIRES_UNLOCK, exhausted: false, warning: "Biblioteca privada bloqueada: desbloquea la sesión para consultar Traducciones originales." });
      }
      const posTerms = collectPositiveTerms(query);
      if (query.bibleRefs.length > 0 && !posTerms.length && query.bibleRefs.every((r) => BibleBookRegistry.entry(r.bookId)?.testament === "NT")) {
        return createBatch({
          queryId: query.queryId,
          domain: SearchDomain.PILOT_TRANSLATIONS,
          hits: [],
          totalEstimated: 0,
          elapsedMs: performance.now() - t0,
          completeness: "NOT_APPLICABLE",
          exhausted: true,
          truncated: false,
          warning: "Recurso no aplicable al Nuevo Testamento: Traducciones originales (piloto) cubre únicamente 6 libros del Antiguo Testamento (Génesis–Josué).",
        });
      }
      if (!bridge.storePresence.pilot) {
        return createBatch({
          queryId: query.queryId,
          domain: SearchDomain.PILOT_TRANSLATIONS,
          completeness: ResultCompleteness.INDEX_MISSING,
          exhausted: false,
          warning: "Complemento no instalado en este navegador: Traducciones originales (piloto). Recupéralo desde Acceso privado.",
        });
      }
      const rows = await ensureRows();
      if (!rows.length) {
        return createBatch({
          queryId: query.queryId,
          domain: SearchDomain.PILOT_TRANSLATIONS,
          completeness: ResultCompleteness.ERROR,
          exhausted: false,
          scannedUnits: 0,
          totalUnits: 0,
          warning: "Traducciones originales: no se pudieron extraer registros del almacén local.",
        });
      }
      checkAbort(signal);
      const hits = [];
      const facets = {};
      for (const r of rows) {
        checkAbort(signal);
        if (!isPlainBookAllowed(r.book, query)) continue;
        if (!evaluateEntry(r.normHay, query, { bookId: r.book, chapter: r.chapter, verse: r.verse })) continue;
        const refLabel = `${bookName(r.book)} ${r.chapter}:${r.verse}`;
        const lang = r.edition === "GRK_OT_PLUS" ? "gr" : "he";
        const edParam = r.edition === "CONTRASTE" ? "TAHOT" : r.edition;
        hits.push(createHit({
          hitId: `pilot:${r.id}`,
          domain: SearchDomain.PILOT_TRANSLATIONS,
          sourceLabel: r.edition === "CONTRASTE" ? "Contraste textual" : `Traducción · ${r.edition}`,
          title: `${refLabel} (${r.edition})`,
          snippet: makeSnippet(r.literal, posTerms, 230),
          canonicalRef: refLabel,
          score: query.bibleRefs.length ? 0.94 : 0.76,
          matchReasons: [query.bibleRefs.length ? "exact_ref" : "body"],
          url: `${libraryBaseUrl}#idioma=${lang}&edicion=${edParam}&libro=${r.book}&capitulo=${r.chapter}&inicio=${encodeURIComponent(r.verse)}`,
          target: { domain: SearchDomain.PILOT_TRANSLATIONS, resourceId: edParam, bookId: r.book, chapter: r.chapter, verseStart: parseInt(r.verse, 10) || null },
          langTag: "es",
          isPrivate: true,
        }));
        facets[r.edition] = (facets[r.edition] || 0) + 1;
      }
      let absenceNote = null;
      if (!hits.length && query.bibleRefs.length > 0 && !posTerms.length && query.bibleRefs.every((r) => !PILOT_COVERED_BOOKS.has(r.bookId))) {
        absenceNote = "Ausencia documental: este libro aún no forma parte del corpus piloto actual de Traducciones originales (Génesis–Josué).";
      }
      return finalizeBatch({
        query,
        domain: SearchDomain.PILOT_TRANSLATIONS,
        hits,
        facets,
        elapsedMs: performance.now() - t0,
        scannedUnits: rows.length,
        totalUnits: rows.length,
        warning: absenceNote,
      });
    },
  };
}
