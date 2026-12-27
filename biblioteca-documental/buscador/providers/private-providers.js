// SN-INV-01.08.1 · Proveedores privados de SN Web: preservan `vault.js`, IndexedDB y sesión persistente `SN-SES-02`.
// Todos los recursos realizan búsqueda EFECTIVA dentro del contenido local cifrado (cero stubs/enlaces-solo).
// Privacidad: descifrado exclusivamente en memoria mientras la sesión esté abierta; purga inmediata al bloquear.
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
} from "../core/contracts.js";
import { normalize } from "../core/normalizer.js";
import { collectPositiveTerms, evalAst, formatBibleRef } from "../core/query-parser.js";
import {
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
} from "./private-content-providers.js";

const BIBLE_CODES = ["LBLA", "NBLA", "RVR1960", "RVC", "RVA2015", "NVI", "NTV", "TLA", "DHH94I", "DHHS94"];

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
    this._loadedBibles = new Map();
    this._loadedDocs = new Map();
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
    this._loadedDocs.clear();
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
    if (this._loadedBibles.has(code)) return this._loadedBibles.get(code);
    const row = this.bibleEntries.find((e) => e.id === code);
    if (!row || !window.SNBDA) return null;
    const bytes = await this.bibleVault.get(code, row.bytes);
    if (!bytes) return null;
    const packed = window.SNBDA.unpack(bytes);
    if (packed.code !== code) return null;
    const validated = await window.SNBDA.validate(packed.raw, packed.bundle, packed.origin);
    const out = { code, data: validated.data };
    this._loadedBibles.set(code, out);
    return out;
  }

  async loadDocRecord(entry) {
    if (!this.isDocsUnlocked()) return null;
    if (this._loadedDocs.has(entry.id)) return this._loadedDocs.get(entry.id);
    const bytes = await this.docsVault.get(entry.id, entry.bytes);
    if (!bytes) return null;
    const text = new TextDecoder("utf-8", { fatal: false }).decode(bytes);
    const val = {
      id: entry.id,
      text,
      normText: normalize(text, SearchLang.ES, false),
    };
    this._loadedDocs.set(entry.id, val);
    return val;
  }
}

export function createPrivateProviders(bridge, libraryBaseUrl, indexBuilder = new ExclusiveIndexBuilder()) {
  const libPrefix = libraryBaseUrl; // "../" desde biblioteca-documental/buscador/

  // 1. Biblias (hasta 10 ediciones descifradas en RAM con soporte booleano completo OR/AND/NOT)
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
    clearCaches: () => bridge.clearDecryptedMemory(),
    async execute(query, signal) {
      const t0 = performance.now();
      const editions = bridge.bibleEntries.filter((e) => BIBLE_CODES.includes(e.id));
      if (!bridge.isBibleUnlocked()) {
        return createBatch({ queryId: query.queryId, domain: SearchDomain.BIBLE, completeness: ResultCompleteness.REQUIRES_UNLOCK, exhausted: false });
      }
      const hits = [];
      const facets = {};
      const core = globalThis.SNPBibleCore;
      const posTerms = collectPositiveTerms(query);
      const onlyBook = query.filters.bookIds?.length === 1 ? query.filters.bookIds[0] : "";

      for (const edRow of editions) {
        if (signal?.aborted) throw Object.assign(new Error("Cancelado"), { name: "AbortError" });
        const loaded = await bridge.loadBibleEdition(edRow.id).catch(() => null);
        if (!loaded || !core) continue;

        if (query.bibleRefs.length > 0 && !posTerms.length && !query.requireCompleteForBoolean) {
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
            hits.push(createHit({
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
            }));
            facets[edRow.id] = (facets[edRow.id] || 0) + 1;
          }
          continue;
        }

        // Recolecta candidatos por cada término positivo (garantiza que OR no pierda resultados)
        const candidateBySel = new Map();
        const searchTerms = query.requireCompleteForBoolean && posTerms.length
          ? posTerms
          : [posTerms.join(" ") || query.rawText.trim()].filter(Boolean);
        const perTermCap = query.requireCompleteForBoolean ? 400 : 120;
        let coreTruncated = false;

        for (const term of searchTerms) {
          if (signal?.aborted) throw Object.assign(new Error("Cancelado"), { name: "AbortError" });
          const res = core.search(loaded.data, term, onlyBook, perTermCap);
          if ((res?.total || 0) > (res?.found?.length || 0)) coreTruncated = true;
          for (const h of res?.found || []) {
            if (!candidateBySel.has(h.selector)) candidateBySel.set(h.selector, h);
          }
        }

        for (const h of candidateBySel.values()) {
          if (query.filters.bookIds?.length && !query.filters.bookIds.includes(h.book)) continue;
          const normT = normalize(h.text || "", SearchLang.ES, query.exactDiacritics);
          const vLabel = (h.labels || [])[0] || "";
          const ok = evaluateEntry(normT, query, {
            bookId: h.book,
            chapter: parseInt(h.chapter, 10) || null,
            verse: vLabel,
          });
          if (!ok) continue;
          const hash = new URLSearchParams({
            edicion: edRow.id,
            libro: h.book,
            capitulo: String(h.chapter),
            ...(vLabel ? { inicio: vLabel } : {}),
          });
          hits.push(createHit({
            hitId: `bible:${edRow.id}:${h.selector}`,
            domain: SearchDomain.BIBLE,
            sourceLabel: edRow.id,
            title: `${h.book} ${h.chapter}:${(h.labels || []).join(", ")} (${edRow.id})`,
            snippet: clipSnippet(h.text),
            canonicalRef: `${h.book}.${h.chapter}.${vLabel}`,
            score: 0.78,
            matchReasons: ["body"],
            url: `${libPrefix}#${hash.toString()}`,
            target: { domain: SearchDomain.BIBLE, resourceId: edRow.id, bookId: h.book, chapter: parseInt(h.chapter, 10) || null, verseStart: parseInt(vLabel, 10) || null },
            langTag: "es",
            isPrivate: true,
          }));
          facets[edRow.id] = (facets[edRow.id] || 0) + 1;
        }
        if (coreTruncated && query.requireCompleteForBoolean) {
          facets.__truncated = 1;
        }
      }

      const wasTruncated = Boolean(facets.__truncated);
      delete facets.__truncated;
      const limited = hits.slice(0, query.limitPerProvider);
      const truncated = wasTruncated || limited.length < hits.length;
      return createBatch({
        queryId: query.queryId,
        domain: SearchDomain.BIBLE,
        hits: limited,
        totalEstimated: hits.length,
        countByFacet: facets,
        elapsedMs: performance.now() - t0,
        completeness: truncated
          ? (query.requireCompleteForBoolean ? ResultCompleteness.PROVISIONAL : ResultCompleteness.TRUNCATED_LIMIT)
          : ResultCompleteness.COMPLETE,
        exhausted: !truncated,
        truncated,
        booleanState: !query.requireCompleteForBoolean
          ? BooleanEvaluationState.NOT_APPLICABLE
          : truncated ? BooleanEvaluationState.PROVISIONAL : BooleanEvaluationState.COMPLETE,
        scannedUnits: editions.length,
        totalUnits: editions.length,
        pendingCount: Math.max(0, hits.length - limited.length),
      });
    },
  };

  // 2. Concordancia (reutiliza el motor descifrado de Biblias + facetas por libro y edición)
  const concordanceProvider = {
    domain: SearchDomain.CONCORDANCE,
    displayName: "Concordancia",
    scope: "private",
    priority: 1,
    availability: () => bibleProvider.availability(),
    clearCaches: () => bridge.clearDecryptedMemory(),
    async execute(query, signal) {
      const b = await bibleProvider.execute(query, signal);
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

  // 3. Documentos bíblicos (74 docs descifrados en memoria con `documentos-locales-v1` + `SNBDADocs.cat.records`)
  const docsProvider = {
    domain: SearchDomain.DOCUMENTS,
    displayName: "Documentos bíblicos",
    scope: "private",
    priority: 1,
    availability() {
      if (!bridge.isDocsUnlocked()) return ProviderAvailability.REQUIRES_UNLOCK;
      return bridge.docsEntries.length > 0 ? ProviderAvailability.READY : ProviderAvailability.INDEX_MISSING;
    },
    clearCaches: () => bridge.clearDecryptedMemory(),
    async execute(query, signal) {
      const t0 = performance.now();
      if (!bridge.isDocsUnlocked()) {
        return createBatch({ queryId: query.queryId, domain: SearchDomain.DOCUMENTS, completeness: ResultCompleteness.REQUIRES_UNLOCK, exhausted: false });
      }
      const hits = [];
      const facets = {};
      const posTerms = collectPositiveTerms(query);
      const catRows = globalThis.SNBDADocs?.cat?.records || [];
      const byId = new Map(catRows.map((d) => [d.identity, d]));
      let scanned = 0;

      for (const entry of bridge.docsEntries) {
        if (signal?.aborted) throw Object.assign(new Error("Cancelado"), { name: "AbortError" });
        const meta = byId.get(entry.id);
        if (query.filters.bookIds?.length && meta?.readerCode && !query.filters.bookIds.includes(meta.readerCode)) {
          scanned++;
          continue;
        }
        const doc = await bridge.loadDocRecord(entry).catch(() => null);
        if (!doc) {
          scanned++;
          continue;
        }
        scanned++;
        const normHay = `${normalize(meta?.name || "", SearchLang.ES, false)} ${doc.normText}`;
        const ok = evaluateEntry(normHay, query, { bookId: meta?.readerCode || "" });
        if (!ok) continue;
        const title = (meta?.name || entry.id).replace(/^#+\s*/, "");
        const groupLabel = meta?.group || "Documentos bíblicos";
        const firstT = posTerms[0] || "";
        const at = firstT ? doc.normText.indexOf(firstT) : 0;
        const rawSlice = doc.text.slice(Math.max(0, at - 40), Math.max(0, at) + 200).replace(/#{1,6}\s+/g, " ");
        hits.push(createHit({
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
        }));
        facets[groupLabel] = (facets[groupLabel] || 0) + 1;
        if (hits.length >= query.limitPerProvider) break;
      }
      const partial = scanned < bridge.docsEntries.length;
      return createBatch({
        queryId: query.queryId,
        domain: SearchDomain.DOCUMENTS,
        hits,
        totalEstimated: hits.length,
        countByFacet: facets,
        elapsedMs: performance.now() - t0,
        completeness: partial
          ? (query.requireCompleteForBoolean ? ResultCompleteness.PENDING_SCAN : ResultCompleteness.TRUNCATED_LIMIT)
          : ResultCompleteness.COMPLETE,
        exhausted: !partial,
        truncated: partial,
        booleanState: !query.requireCompleteForBoolean
          ? BooleanEvaluationState.NOT_APPLICABLE
          : partial ? BooleanEvaluationState.PENDING_PROCESSING : BooleanEvaluationState.COMPLETE,
        scannedUnits: scanned,
        totalUnits: bridge.docsEntries.length,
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
