// SN-INV-01.08.2.1 · Proveedores privados de SN Web: preservan `vault.js`, IndexedDB y `SN-SES-02`.
// Optimizaciones clave (estilo APK 52):
// - Deduplicación `_inflightBibles` / `_inflightDocs` (cero descifrados duplicados concurrentes).
// - Caché en RAM de versículos pre-normalizados por edición bíblica (evita 311.030× `fold()` en cada consulta).
// - `CONCORDANCE` reutiliza la ejecución in-flight de `BIBLE` para el mismo `queryId` (2× más rápido, mitad de RAM).
// - Escaneo progresivo con presupuesto de tiempo (`sliceBudgetMs`) y cursor reanudable en `docsProvider`.
import {
  BooleanEvaluationState,
  ExclusiveIndexBuilder,
  ProviderAvailability,
  ResultCompleteness,
  SearchDomain,
  SearchLang,
  clipSnippet,
  createBatch,
  createHit,
} from "../core/contracts.js?v=0306-1";
import { normalize } from "../core/normalizer.js?v=0306-1";
import { collectPositiveTerms, formatBibleRef } from "../core/query-parser.js?v=0306-1";
import { BibleBookRegistry, refIntersectsPassage } from "../passage/passage-contracts.js?v=0306-1";
import {
  ByteBudgetLruCache,
  ResumableCursor,
  createDictionaryProvider,
  createHistoryProvider,
  createInterlinearProvider,
  createLxxProvider,
  createOriginalTextsProvider,
  createPilotTranslationsProvider,
  createStrongEsPrivateProvider,
  createStudyCommentsProvider,
  evaluateEntry,
  idbHasReadOnly,
} from "./private-content-providers.js?v=0306-4";

const BIBLE_CODES = ["LBLA", "NBLA", "RVR1960", "RVC", "RVA2015", "NVI", "NTV", "TLA", "DHH94I", "DHHS94"];

function yieldFrame() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

function buildNormVerses(data, core) {
  const verses = [];
  const textOf = core?.textOf || ((it) => (it.lines || []).join(" "));
  for (const [book, b] of Object.entries(data?.index?.books || {})) {
    const rawBook = data?.raw?.books?.[b.position];
    if (!rawBook) continue;
    for (const ch of b.chapters || []) {
      const rawCh = rawBook.chapters?.[ch.position];
      if (!rawCh?.items) continue;
      const chNum = String(ch.native_ref || "").split(".")[1] || "";
      const chInt = parseInt(chNum, 10) || null;
      for (const item of rawCh.items) {
        const text = textOf(item);
        const vLabel = (item.verse_numbers || [])[0] || "";
        verses.push({
          book,
          chapter: chNum,
          chInt,
          selector: ch.selector,
          labels: item.verse_numbers || [],
          vLabel,
          vInt: parseInt(vLabel, 10) || null,
          text,
          norm: normalize(text, SearchLang.ES, false),
        });
      }
    }
  }
  return verses;
}

/**
 * Administra la sesión privada compartida con SN-SES-02 sin modificar `vault.js` ni `session.js`.
 */
export class PrivateSessionBridge {
  constructor() {
    this.bibleVault = typeof window !== "undefined" && window.SNPBibleVault ? window.SNPBibleVault("biblioteca-local") : null;
    this.docsVault = typeof window !== "undefined" && window.SNPBibleVault ? window.SNPBibleVault("documentos-locales-v1") : null;
    this.bibleEntries = [];
    this.docsEntries = [];
    this.storePresence = {
      dictionary: false,
      study: false,
      guzik: false,
      expositor: false,
      history: false,
      historyIndices: false,
      interlinear: false,
      strongEs: false,
      originals: false,
      lxx: false,
      pilot: false,
    };
    this._loadedBibles = new ByteBudgetLruCache(36 * 1024 * 1024);
    this._inflightBibles = new Map();
    this._loadedDocs = new ByteBudgetLruCache(14 * 1024 * 1024);
    this._inflightDocs = new Map();
    this._onLockCallbacks = new Set();
  }

  onLock(cb) {
    this._onLockCallbacks.add(cb);
    return () => this._onLockCallbacks.delete(cb);
  }

  async init() {
    const session = typeof window !== "undefined" ? window.SNBDASession : null;
    if (session && this.bibleVault) {
      await session.resume(this.bibleVault, "biblioteca-local").catch(() => null);
    }
    if (session && this.docsVault) {
      await session.resume(this.docsVault, "documentos-locales-v1").catch(() => null);
    }
    if (session?.watch) {
      session.watch(() => this.lockAll());
    }
    await this.refreshInventory();
    return this.status();
  }

  async refreshInventory() {
    if (this.bibleVault) {
      try {
        const info = await this.bibleVault.inspect();
        this.bibleEntries = info.entries || [];
      } catch {
        this.bibleEntries = [];
      }
    }
    if (this.docsVault) {
      try {
        const info = await this.docsVault.inspect();
        this.docsEntries = info.entries || [];
      } catch {
        this.docsEntries = [];
      }
    }
    const [
      dictionary,
      study,
      guzik,
      expositor,
      history,
      historyIndices,
      interlinear,
      strongEs,
      originals,
      lxx,
      pilot,
    ] = await Promise.all([
      idbHasReadOnly("sn-bda-diccionario-privado-v1", "data", "collection"),
      idbHasReadOnly("sn-bda-estudio-privado-v1", "data", "collection"),
      idbHasReadOnly("sn-bda-guzik-privado-v1", "data", "collection"),
      idbHasReadOnly("sn-bda-expositor-privado-v1", "data", "collection"),
      idbHasReadOnly("sn-bda-hfc-private-v1", "data"),
      idbHasReadOnly("sn-bda-hfc-indices-v1", "data", "indices"),
      idbHasReadOnly("sn-bda-interlineal-privado-v1", "data", "originals"),
      idbHasReadOnly("sn-bda-strong-es-private-v1", "data", "edition"),
      idbHasReadOnly("sn-to-04-originales-v1", "data", "collection"),
      idbHasReadOnly("sn-to-cor04-lxx-private-v3", "data", "collection"),
      idbHasReadOnly("sn-to-08-pilot-private-v1", "data", "collection"),
    ]);
    this.storePresence = {
      dictionary,
      study,
      guzik,
      expositor,
      history,
      historyIndices,
      interlinear,
      strongEs,
      originals,
      lxx,
      pilot,
    };
  }

  isBibleUnlocked() {
    return Boolean(this.bibleVault?.isUnlocked?.());
  }

  isDocsUnlocked() {
    return Boolean(this.docsVault?.isUnlocked?.());
  }

  status() {
    const bibleCodesPresent = this.bibleEntries.filter((e) => BIBLE_CODES.includes(e.id)).map((e) => e.id);
    const activeStores = Object.values(this.storePresence).filter(Boolean).length;
    return {
      bibleUnlocked: this.isBibleUnlocked(),
      bibleEditions: bibleCodesPresent,
      bibleTotalEntries: this.bibleEntries.length,
      docsUnlocked: this.isDocsUnlocked(),
      docsTotalEntries: this.docsEntries.length,
      activeStores,
      totalStores: Object.keys(this.storePresence).length,
      stores: { ...this.storePresence },
    };
  }

  clearDecryptedMemory() {
    this._loadedBibles.clear();
    this._inflightBibles.clear();
    this._loadedDocs.clear();
    this._inflightDocs.clear();
  }

  lockAll() {
    this.clearDecryptedMemory();
    try { this.bibleVault?.lock?.(); } catch {}
    try { this.docsVault?.lock?.(); } catch {}
    for (const cb of this._onLockCallbacks) {
      try { cb(); } catch {}
    }
  }

  async loadBibleEdition(code) {
    if (!this.isBibleUnlocked()) return null;
    const cached = this._loadedBibles.get(code);
    if (cached) return cached;
    if (this._inflightBibles.has(code)) return this._inflightBibles.get(code);
    const p = (async () => {
      const row = this.bibleEntries.find((e) => e.id === code);
      if (!row || !globalThis.SNBDA) return null;
      const bytes = await this.bibleVault.get(code, row.bytes);
      if (!bytes) return null;
      const packed = globalThis.SNBDA.unpack(bytes);
      if (packed.code !== code) return null;
      const validated = await globalThis.SNBDA.validate(packed.raw, packed.bundle, packed.origin);
      const normVerses = buildNormVerses(validated.data, globalThis.SNPBibleCore);
      let approxBytes = 0;
      for (let i = 0; i < normVerses.length; i++) {
        approxBytes += (normVerses[i].text.length + normVerses[i].norm.length) * 2 + 64;
      }
      // Descarta el árbol JSON crudo (`validated.data`) de inmediato: ahorra ~350+ MB en RAM con 10 Biblias.
      const out = { code, data: null, normVerses };
      if (this.isBibleUnlocked()) this._loadedBibles.set(code, out, approxBytes);
      return out;
    })().finally(() => {
      this._inflightBibles.delete(code);
    });
    this._inflightBibles.set(code, p);
    return p;
  }

  async loadDocRecord(entry) {
    if (!this.isDocsUnlocked()) return null;
    const cached = this._loadedDocs.get(entry.id);
    if (cached) return cached;
    if (this._inflightDocs.has(entry.id)) return this._inflightDocs.get(entry.id);
    const p = (async () => {
      const bytes = await this.docsVault.get(entry.id, entry.bytes);
      if (!bytes) return null;
      const text = new TextDecoder("utf-8", { fatal: false }).decode(bytes);
      const normText = normalize(text, SearchLang.ES, false);
      const val = { id: entry.id, text, normText };
      if (this.isDocsUnlocked()) this._loadedDocs.set(entry.id, val, (text.length + normText.length) * 2 + 64);
      return val;
    })().finally(() => {
      this._inflightDocs.delete(entry.id);
    });
    this._inflightDocs.set(entry.id, p);
    return p;
  }
}

export function createPrivateProviders(bridge, libraryBaseUrl, indexBuilder = new ExclusiveIndexBuilder()) {
  const libPrefix = libraryBaseUrl;
  let sharedBibleQueryId = -1;
  let sharedBiblePromise = null;
  const bibleCursor = new ResumableCursor();
  const docCursor = new ResumableCursor();
  const docRefsCache = new Map();

  function resetCursors() {
    sharedBibleQueryId = -1;
    sharedBiblePromise = null;
    bibleCursor.reset("");
    docCursor.reset("");
  }

  async function runBibleScan(query, signal, onProgress) {
    const t0 = performance.now();
    const editions = bridge.bibleEntries.filter((e) => BIBLE_CODES.includes(e.id));
    if (!bridge.isBibleUnlocked()) {
      return createBatch({ queryId: query.queryId, domain: SearchDomain.BIBLE, completeness: ResultCompleteness.REQUIRES_UNLOCK, exhausted: false });
    }
    bibleCursor.prepare(query);
    const core = globalThis.SNPBibleCore;
    const posTerms = collectPositiveTerms(query);
    const bookFilter = query.filters.bookIds?.length ? new Set(query.filters.bookIds) : null;
    const budgetMs = query.sliceBudgetMs ?? 4500;
    let pos = bibleCursor.nextIdx;

    while (pos < editions.length) {
      if (signal?.aborted) throw Object.assign(new Error("Cancelado"), { name: "AbortError" });
      if (pos > bibleCursor.nextIdx) await yieldFrame();
      const edRow = editions[pos++];
      const loaded = await bridge.loadBibleEdition(edRow.id).catch(() => null);
      if (!loaded || (!core && !loaded.normVerses?.length)) continue;

      if (Array.isArray(loaded.normVerses) && loaded.normVerses.length) {
        // Ruta única compacta pre-normalizada (sirve tanto texto/booleano como referencias bíblicas sin retener `validated.data`)
        for (const v of loaded.normVerses) {
          if (bookFilter && !bookFilter.has(v.book)) continue;
          const hay = query.exactDiacritics ? normalize(v.text, SearchLang.ES, true) : v.norm;
          if (!evaluateEntry(hay, query, { bookId: v.book, chapter: v.chInt, verse: v.vLabel })) continue;
          const isRefOnly = query.bibleRefs.length > 0 && !posTerms.length && !query.requireCompleteForBoolean;
          const hash = new URLSearchParams({
            edicion: edRow.id,
            libro: v.book,
            capitulo: v.chapter,
            ...(v.vLabel ? { inicio: v.vLabel } : {}),
          });
          bibleCursor.pushHit(createHit({
            hitId: `bible:${edRow.id}:${v.selector}:${v.vLabel}`,
            domain: SearchDomain.BIBLE,
            sourceLabel: edRow.id,
            title: `${v.book} ${v.chapter}:${v.labels.join(", ")} (${edRow.id})`,
            snippet: clipSnippet(v.text),
            canonicalRef: isRefOnly ? formatBibleRef(query.bibleRefs[0]) : `${v.book}.${v.chapter}.${v.vLabel}`,
            score: isRefOnly ? 0.99 : 0.78,
            matchReasons: [isRefOnly ? "exact_ref" : "body"],
            url: `${libPrefix}#${hash.toString()}`,
            target: { domain: SearchDomain.BIBLE, resourceId: edRow.id, bookId: v.book, chapter: v.chInt, verseStart: v.vInt },
            langTag: "es",
            isPrivate: true,
          }), edRow.id);
        }
      } else if (loaded.data && query.bibleRefs.length > 0 && !posTerms.length && !query.requireCompleteForBoolean) {
        // Respaldo compatible con mocks que proveen `data.raw.books` sin `normVerses`
        for (const ref of query.bibleRefs) {
          const bk = loaded.data.index?.books?.[ref.bookId];
          if (!bk) continue;
          const chIdxList = bk.chapter_lookup?.[String(ref.chapter)] || [];
          if (!chIdxList.length) continue;
          const chEntry = bk.chapters?.[chIdxList[0]];
          const ch = loaded.data.raw?.books?.[bk.position]?.chapters?.[chEntry?.position ?? chIdxList[0]];
          if (!ch?.items?.length) continue;
          const vStart = ref.verseStart;
          const vEnd = ref.verseEnd ?? vStart;
          const matched = ch.items.filter((it) => {
            if (vStart == null) return true;
            return (it.verse_numbers || []).some((vn) => {
              const n = parseInt(vn, 10);
              return Number.isInteger(n) && n >= vStart && n <= vEnd;
            });
          }).slice(0, 6);
          if (!matched.length) continue;
          const txt = matched.map((it) => `${(it.verse_numbers || []).join(",")} ${core.textOf ? core.textOf(it) : (it.lines || []).join(" ")}`).join(" ");
          const canon = formatBibleRef(ref);
          const hash = new URLSearchParams({
            edicion: edRow.id,
            libro: ref.bookId,
            capitulo: String(ref.chapter),
            ...(vStart != null ? { inicio: String(vStart) } : {}),
            ...(vEnd != null && vEnd !== vStart ? { fin: String(vEnd) } : {}),
          });
          bibleCursor.pushHit(createHit({
            hitId: `bible:${edRow.id}:${ref.bookId}.${ref.chapter}.${vStart ?? 0}`,
            domain: SearchDomain.BIBLE,
            sourceLabel: edRow.id,
            title: `${canon} (${edRow.id})`,
            snippet: clipSnippet(txt),
            canonicalRef: canon,
            score: 0.99,
            matchReasons: ["exact_ref"],
            url: `${libPrefix}#${hash.toString()}`,
            target: { domain: SearchDomain.BIBLE, resourceId: edRow.id, bookId: ref.bookId, chapter: ref.chapter, verseStart: vStart },
            langTag: "es",
            isPrivate: true,
          }), edRow.id);
        }
      } else if (loaded.data && core) {
        const onlyBook = query.filters.bookIds?.length === 1 ? query.filters.bookIds[0] : "";
        const searchTerms = query.requireCompleteForBoolean && posTerms.length
          ? posTerms
          : [posTerms.join(" ") || query.rawText.trim()].filter(Boolean);
        const candidateBySel = new Map();
        for (const term of searchTerms) {
          const res = core.search(loaded.data, term, onlyBook, 400);
          for (const h of res?.found || []) {
            if (!candidateBySel.has(h.selector)) candidateBySel.set(h.selector, h);
          }
        }
        for (const h of candidateBySel.values()) {
          if (bookFilter && !bookFilter.has(h.book)) continue;
          const normT = normalize(h.text || "", SearchLang.ES, query.exactDiacritics);
          const vLabel = (h.labels || [])[0] || "";
          if (!evaluateEntry(normT, query, { bookId: h.book, chapter: parseInt(h.chapter, 10) || null, verse: vLabel })) continue;
          bibleCursor.pushHit(createHit({
            hitId: `bible:${edRow.id}:${h.selector}`,
            domain: SearchDomain.BIBLE,
            sourceLabel: edRow.id,
            title: `${h.book} ${h.chapter}:${(h.labels || []).join(", ")} (${edRow.id})`,
            snippet: clipSnippet(h.text),
            canonicalRef: `${h.book}.${h.chapter}.${vLabel}`,
            score: 0.78,
            matchReasons: ["body"],
            url: `${libPrefix}#${new URLSearchParams({ edicion: edRow.id, libro: h.book, capitulo: String(h.chapter), ...(vLabel ? { inicio: vLabel } : {}) }).toString()}`,
            target: { domain: SearchDomain.BIBLE, resourceId: edRow.id, bookId: h.book, chapter: parseInt(h.chapter, 10) || null, verseStart: parseInt(vLabel, 10) || null },
            langTag: "es",
            isPrivate: true,
          }), edRow.id);
        }
      }

      if (typeof onProgress === "function" && pos < editions.length && bibleCursor.hits.length > 0) {
        const preview = bibleCursor.hits.slice(0, query.limitPerProvider);
        const pUnits = Math.max(0, editions.length - pos);
        const uMatches = Math.max(0, bibleCursor.hits.length - preview.length);
        onProgress(createBatch({
          queryId: query.queryId,
          domain: SearchDomain.BIBLE,
          hits: preview,
          totalEstimated: bibleCursor.hits.length,
          countByFacet: { ...bibleCursor.facets },
          elapsedMs: performance.now() - t0,
          completeness: ResultCompleteness.PENDING_SCAN,
          exhausted: false,
          truncated: true,
          scannedUnits: pos,
          totalUnits: editions.length,
          pendingUnits: pUnits,
          unloadedMatches: uMatches,
          pendingCount: pUnits + uMatches,
        }));
      }
      if (budgetMs > 0 && performance.now() - t0 > budgetMs && pos < editions.length) break;
    }

    bibleCursor.nextIdx = pos;
    const partial = pos < editions.length;
    const limited = bibleCursor.hits.slice(0, query.limitPerProvider);
    const pendingUnits = Math.max(0, editions.length - pos);
    const unloadedMatches = Math.max(0, bibleCursor.hits.length - limited.length);
    const truncated = partial || unloadedMatches > 0;
    return createBatch({
      queryId: query.queryId,
      domain: SearchDomain.BIBLE,
      hits: limited,
      totalEstimated: bibleCursor.hits.length,
      countByFacet: { ...bibleCursor.facets },
      elapsedMs: performance.now() - t0,
      completeness: partial
        ? ResultCompleteness.PENDING_SCAN
        : truncated
          ? (query.requireCompleteForBoolean ? ResultCompleteness.PROVISIONAL : ResultCompleteness.TRUNCATED_LIMIT)
          : ResultCompleteness.COMPLETE,
      exhausted: !truncated,
      truncated,
      booleanState: !query.requireCompleteForBoolean
        ? BooleanEvaluationState.NOT_APPLICABLE
        : partial ? BooleanEvaluationState.PENDING_PROCESSING : truncated ? BooleanEvaluationState.PROVISIONAL : BooleanEvaluationState.COMPLETE,
      scannedUnits: pos,
      totalUnits: editions.length,
      pendingUnits,
      unloadedMatches,
      pendingCount: pendingUnits + unloadedMatches,
    });
  }

  function getOrStartBibleRun(query, signal, onProgress) {
    if (!query.resume && query.queryId > 0 && sharedBibleQueryId === query.queryId && sharedBiblePromise) {
      return sharedBiblePromise;
    }
    const p = runBibleScan(query, signal, onProgress);
    if (query.queryId > 0) {
      sharedBibleQueryId = query.queryId;
      sharedBiblePromise = p;
    }
    return p;
  }

  // 1. Biblias
  const bibleProvider = {
    domain: SearchDomain.BIBLE,
    displayName: "Biblias",
    scope: "private",
    priority: 1,
    availability() {
      const hasEd = bridge.bibleEntries.some((e) => BIBLE_CODES.includes(e.id));
      if (!bridge.isBibleUnlocked()) return ProviderAvailability.REQUIRES_UNLOCK;
      return hasEd ? ProviderAvailability.READY : ProviderAvailability.INDEX_MISSING;
    },
    clearCaches() {
      resetCursors();
      bridge.clearDecryptedMemory();
    },
    execute: (query, signal, onProgress) => getOrStartBibleRun(query, signal, onProgress),
    // Paginación real bajo demanda sobre TODAS las coincidencias encontradas (sin tope de 500)
    getPage(offset = 0, limit = 25) {
      const start = Math.max(0, offset);
      return {
        total: bibleCursor.hits.length,
        hits: bibleCursor.hits.slice(start, start + limit),
      };
    },
  };

  // 2. Concordancia (reutiliza exactamente el mismo escaneo in-flight de Biblias — cero descifrados duplicados)
  const concordanceProvider = {
    domain: SearchDomain.CONCORDANCE,
    displayName: "Concordancia",
    scope: "private",
    priority: 1,
    availability: () => bibleProvider.availability(),
    clearCaches() {
      resetCursors();
      bridge.clearDecryptedMemory();
    },
    getPage(offset = 0, limit = 25) {
      const start = Math.max(0, offset);
      return {
        total: bibleCursor.hits.length,
        hits: bibleCursor.hits.slice(start, start + limit).map((h) => ({
          ...h,
          hitId: `conc:${h.hitId}`,
          domain: SearchDomain.CONCORDANCE,
          sourceLabel: `Concordancia · ${h.sourceLabel}`,
          score: h.score - 0.02,
        })),
      };
    },
    async execute(query, signal, onProgress) {
      const b = await getOrStartBibleRun(query, signal, onProgress);
      const byBook = {};
      for (const h of b.hits) {
        if (h.target?.bookId) byBook[h.target.bookId] = (byBook[h.target.bookId] || 0) + 1;
      }
      return {
        ...b,
        domain: SearchDomain.CONCORDANCE,
        countByFacet: { ...b.countByFacet, ...byBook },
        hits: b.hits.map((h) => ({
          ...h,
          hitId: `conc:${h.hitId}`,
          domain: SearchDomain.CONCORDANCE,
          sourceLabel: `Concordancia · ${h.sourceLabel}`,
          score: h.score - 0.02,
        })),
      };
    },
  };

  // 3. Documentos bíblicos (74 docs con cursor reanudable y emisión progresiva)
  const docsProvider = {
    domain: SearchDomain.DOCUMENTS,
    displayName: "Documentos bíblicos",
    scope: "private",
    priority: 1,
    availability() {
      if (!bridge.isDocsUnlocked()) return ProviderAvailability.REQUIRES_UNLOCK;
      return bridge.docsEntries.length > 0 ? ProviderAvailability.READY : ProviderAvailability.INDEX_MISSING;
    },
    clearCaches() {
      docCursor.reset("");
      docRefsCache.clear();
      bridge.clearDecryptedMemory();
    },
    async execute(query, signal, onProgress) {
      const t0 = performance.now();
      if (!bridge.isDocsUnlocked()) {
        return createBatch({ queryId: query.queryId, domain: SearchDomain.DOCUMENTS, completeness: ResultCompleteness.REQUIRES_UNLOCK, exhausted: false });
      }
      const entries = bridge.docsEntries;
      docCursor.prepare(query);
      const posTerms = collectPositiveTerms(query);
      const catRows = globalThis.SNBDADocs?.cat?.records || [];
      const byId = new Map(catRows.map((d) => [d.identity, d]));
      const budgetMs = query.sliceBudgetMs ?? 4500;
      const isPureRef = query.bibleRefs.length > 0 && !posTerms.length && !query.requireCompleteForBoolean;
      let i = docCursor.nextIdx;

      while (i < entries.length) {
        if (signal?.aborted) throw Object.assign(new Error("Cancelado"), { name: "AbortError" });
        if (i > docCursor.nextIdx && (i - docCursor.nextIdx) % 4 === 0) await yieldFrame();
        const entry = entries[i++];
        const meta = byId.get(entry.id);
        if (query.filters.bookIds?.length && meta?.readerCode && !query.filters.bookIds.includes(meta.readerCode)) {
          continue;
        }
        const doc = await bridge.loadDocRecord(entry).catch(() => null);
        if (!doc) continue;
        if (isPureRef) {
          let refs = docRefsCache.get(entry.id);
          if (!refs) {
            refs = [];
            const seen = new Set();
            const re = /\b([1-3]?\s*[A-Za-zÁÉÍÓÚáéíóúÑñ]{2,14}\.?)\s+(\d{1,3})\s*:\s*(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?/g;
            let m;
            while ((m = re.exec(doc.text)) && refs.length < 256) {
              const bk = BibleBookRegistry.normalize(m[1]);
              if (!bk) continue;
              const ch = Number(m[2]);
              const v1 = Number(m[3]);
              const v2 = m[4] ? Number(m[4]) : v1;
              if (ch < 1 || ch > 150 || v1 < 1 || v2 < v1) continue;
              const k = `${bk}.${ch}.${v1}-${v2}`;
              if (seen.has(k)) continue;
              seen.add(k);
              refs.push({ bookId: bk, chapter: ch, verseStart: v1, verseEnd: v2, label: m[0].trim() });
            }
            docRefsCache.set(entry.id, refs);
          }
          const matched = refs.find((er) => query.bibleRefs.some((qr) => refIntersectsPassage(qr, er.bookId, er.chapter, er.verseStart, er.chapter, er.verseEnd)));
          if (!matched) continue;
          const title = (meta?.name || entry.id).replace(/^#+\s*/, "");
          const groupLabel = meta?.group || "Documentos bíblicos";
          docCursor.pushHit(createHit({
            hitId: `doc-ref:${entry.id}`,
            domain: SearchDomain.DOCUMENTS,
            sourceLabel: groupLabel,
            title,
            snippet: `Menciona la referencia ${matched.label} (${groupLabel})`,
            canonicalRef: matched.label,
            score: 0.80,
            matchReasons: ["thematic_ref"],
            url: `${libPrefix}libros/#buscar=${encodeURIComponent(formatBibleRef(query.bibleRefs[0]))}`,
            target: { domain: SearchDomain.DOCUMENTS, resourceId: entry.id, bookId: meta?.readerCode || null },
            langTag: "es",
            isPrivate: true,
          }), groupLabel);
          continue;
        }
        const normHay = `${normalize(meta?.name || "", SearchLang.ES, false)} ${doc.normText}`;
        if (!evaluateEntry(normHay, query, { bookId: meta?.readerCode || "" })) continue;
        const title = (meta?.name || entry.id).replace(/^#+\s*/, "");
        const groupLabel = meta?.group || "Documentos bíblicos";
        const firstT = posTerms[0] || "";
        const at = firstT ? doc.normText.indexOf(firstT) : 0;
        const rawSlice = doc.text.slice(Math.max(0, at - 40), Math.max(0, at) + 200).replace(/#{1,6}\s+/g, " ");
        docCursor.pushHit(createHit({
          hitId: `doc:${entry.id}`,
          domain: SearchDomain.DOCUMENTS,
          sourceLabel: groupLabel,
          title,
          snippet: clipSnippet(rawSlice),
          score: 0.8,
          matchReasons: ["body"],
          url: `${libPrefix}libros/#buscar=${encodeURIComponent(query.rawText)}`,
          target: { domain: SearchDomain.DOCUMENTS, resourceId: entry.id, bookId: meta?.readerCode || null },
          langTag: "es",
          isPrivate: true,
        }), groupLabel);
        if (typeof onProgress === "function" && docCursor.hits.length % 10 === 0) {
          onProgress(createBatch({
            queryId: query.queryId,
            domain: SearchDomain.DOCUMENTS,
            hits: docCursor.hits.slice(0, query.limitPerProvider),
            totalEstimated: docCursor.hits.length,
            countByFacet: { ...docCursor.facets },
            elapsedMs: performance.now() - t0,
            completeness: ResultCompleteness.PENDING_SCAN,
            exhausted: false,
            truncated: true,
            scannedUnits: i,
            totalUnits: entries.length,
          }));
        }
        if (budgetMs > 0 && performance.now() - t0 > budgetMs && i < entries.length) break;
      }
      docCursor.nextIdx = i;
      const partial = i < entries.length;
      const limited = docCursor.hits.slice(0, query.limitPerProvider);
      const pendingUnits = Math.max(0, entries.length - i);
      const unloadedMatches = Math.max(0, docCursor.hits.length - limited.length);
      return createBatch({
        queryId: query.queryId,
        domain: SearchDomain.DOCUMENTS,
        hits: limited,
        totalEstimated: docCursor.hits.length,
        countByFacet: { ...docCursor.facets },
        elapsedMs: performance.now() - t0,
        completeness: partial
          ? ResultCompleteness.PENDING_SCAN
          : unloadedMatches > 0 ? ResultCompleteness.TRUNCATED_LIMIT : ResultCompleteness.COMPLETE,
        exhausted: !partial && unloadedMatches === 0,
        truncated: partial || unloadedMatches > 0,
        booleanState: !query.requireCompleteForBoolean
          ? BooleanEvaluationState.NOT_APPLICABLE
          : partial ? BooleanEvaluationState.PENDING_PROCESSING : unloadedMatches > 0 ? BooleanEvaluationState.PROVISIONAL : BooleanEvaluationState.COMPLETE,
        scannedUnits: i,
        totalUnits: entries.length,
        pendingUnits,
        unloadedMatches,
        pendingCount: pendingUnits + unloadedMatches,
      });
    },
  };

  return [
    bibleProvider,
    concordanceProvider,
    docsProvider,
    createStrongEsPrivateProvider(bridge, libPrefix, indexBuilder),
    createOriginalTextsProvider(bridge, libPrefix, indexBuilder),
    createLxxProvider(bridge, libPrefix, indexBuilder),
    createPilotTranslationsProvider(bridge, libPrefix, indexBuilder),
    createDictionaryProvider(bridge, libPrefix, indexBuilder),
    createStudyCommentsProvider(bridge, libPrefix, indexBuilder),
    createHistoryProvider(bridge, libPrefix, indexBuilder),
    createInterlinearProvider(bridge, libPrefix, indexBuilder),
  ];
}
