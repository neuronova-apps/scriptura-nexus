// SN-INV-01.08.2.1 · Orquestador federado optimizado (estilo APK 52):
// - Proveedores públicos inmediatos en paralelo; proveedores privados pesados con concurrencia acotada (maxConcurrent = 2).
// - Emisión progresiva (`onProgress`) para mostrar resultados parciales antes de completar escaneos extensos.
// - Nunca descarta resultados parciales en límite de tiempo ni en cancelación; distingue timeout/pending/cancel/error.
// - Purga inmediata de resultados y cachés privados al bloquear o cerrar sesión (`SN-SES-02`).
import {
  BooleanEvaluationState,
  DOMAIN_LABEL,
  DOMAIN_ORDER,
  ProviderAvailability,
  ResultCompleteness,
  createBatch,
  isCompleteBatch,
} from "./contracts.js?v=0209-1";
import { parseQuery } from "./query-parser.js?v=0209-1";

export class SearchSessionState {
  constructor() {
    this.currentQuery = null;
    this.latestSnapshot = null;
    this.sortMode = "BY_DOMAIN"; // BY_DOMAIN | RELEVANCE | CANONICAL_ORDER
    this.page = 0;
    this.scrollY = 0;
  }

  recordQuery(query) {
    this.currentQuery = query;
    this.page = 0;
    this.scrollY = 0;
  }

  updateSnapshot(snapshot) {
    if (this.currentQuery && snapshot.queryId < this.currentQuery.queryId) return;
    this.latestSnapshot = snapshot;
  }

  purgePrivateResults() {
    const snap = this.latestSnapshot;
    if (!snap) return 0;
    const before = snap.hits.length;
    const publicHits = snap.hits.filter((h) => !h.isPrivate);
    const nextBatches = {};
    for (const [dom, b] of Object.entries(snap.batches || {})) {
      if (b.hits.some((h) => h.isPrivate)) {
        const remaining = b.hits.filter((h) => !h.isPrivate);
        nextBatches[dom] = {
          ...b,
          hits: remaining,
          totalEstimated: remaining.length,
          completeness: ResultCompleteness.REQUIRES_UNLOCK,
          exhausted: false,
          warning: remaining.length ? "Parte privada cerrada; se conservan resultados públicos." : "Acceso privado cerrado.",
        };
      } else {
        nextBatches[dom] = b;
      }
    }
    this.latestSnapshot = {
      ...snap,
      hits: publicHits,
      batches: nextBatches,
      facetCountsByDomain: countBy(publicHits, (h) => h.domain),
      facetCountsBySource: countBy(publicHits, (h) => h.sourceLabel),
    };
    return before - publicHits.length;
  }
}

function countBy(items, keyFn) {
  const out = {};
  for (const item of items) {
    const k = keyFn(item);
    out[k] = (out[k] || 0) + 1;
  }
  return out;
}

function mergeDomainBatches(providerBatches) {
  const merged = new Map();
  for (const b of providerBatches.values()) {
    const prev = merged.get(b.domain);
    if (!prev) {
      merged.set(b.domain, b);
      continue;
    }
    const bothComplete = isCompleteBatch(prev) && isCompleteBatch(b);
    const hasPending = (x) => [
      ResultCompleteness.TIMED_OUT,
      ResultCompleteness.CANCELLED,
      ResultCompleteness.ERROR,
      ResultCompleteness.PENDING_SCAN,
      ResultCompleteness.REQUIRES_UNLOCK,
      ResultCompleteness.INDEX_MISSING,
    ].includes(x.completeness);
    const completeness = bothComplete
      ? ResultCompleteness.COMPLETE
      : hasPending(b) ? b.completeness : hasPending(prev) ? prev.completeness : ResultCompleteness.PROVISIONAL;
    const facets = { ...(prev.countByFacet || {}) };
    for (const [k, v] of Object.entries(b.countByFacet || {})) {
      facets[k] = (facets[k] || 0) + v;
    }
    const warn = [prev.warning, b.warning].filter(Boolean).join(" · ") || null;
    merged.set(b.domain, {
      ...prev,
      hits: [...(prev.hits || []), ...(b.hits || [])],
      totalEstimated: (prev.totalEstimated || 0) + (b.totalEstimated || 0),
      countByFacet: facets,
      elapsedMs: Math.max(prev.elapsedMs || 0, b.elapsedMs || 0),
      completeness,
      exhausted: bothComplete,
      truncated: Boolean(prev.truncated || b.truncated || !bothComplete),
      scannedUnits: (prev.scannedUnits || 0) + (b.scannedUnits || 0),
      totalUnits: (prev.totalUnits || 0) + (b.totalUnits || 0),
      pendingUnits: (prev.pendingUnits || 0) + (b.pendingUnits || 0),
      unloadedMatches: (prev.unloadedMatches || 0) + (b.unloadedMatches || 0),
      pendingCount: (prev.pendingCount || 0) + (b.pendingCount || 0),
      warning: warn,
    });
  }
  return merged;
}

export class FederatedSearchCoordinator {
  constructor(providers, opts = {}) {
    this.providers = [...providers];
    this.session = opts.session || new SearchSessionState();
    this.maxConcurrentPrivate = Math.max(1, opts.maxConcurrentPrivate ?? 2);
    this._querySeq = 0;
    this._controller = null;
    this._closed = false;
  }

  cancelCurrent() {
    if (this._controller) {
      try { this._controller.abort(); } catch {}
      this._controller = null;
    }
  }

  revokePrivateAccess() {
    this.cancelCurrent();
    for (const p of this.providers) {
      if (p.scope === "private" || p.domain === "PERSONAL_NOTES") {
        try { p.clearCaches?.(); } catch {}
      }
    }
    return this.session.purgePrivateResults();
  }

  availabilityReport() {
    const report = {};
    for (const p of this.providers) {
      try { report[p.domain] = p.availability(); }
      catch { report[p.domain] = ProviderAvailability.UNAVAILABLE; }
    }
    return report;
  }

  search(rawQuery, opts = {}, onUpdate = () => {}) {
    const parsed = parseQuery(rawQuery, {
      ...opts,
      queryId: ++this._querySeq,
    });
    // Preserva parámetros de presupuesto progresivo y continuación
    parsed.sliceBudgetMs = opts.sliceBudgetMs ?? 4000;
    parsed.resume = Boolean(opts.resume);
    this.execute(parsed, opts.sortMode || this.session.sortMode, onUpdate);
    return parsed;
  }

  execute(query, sortMode = this.session.sortMode, onUpdate = () => {}) {
    if (this._closed) throw new Error("FederatedSearchCoordinator cerrado.");
    this.cancelCurrent();

    const controller = new AbortController();
    this._controller = controller;
    this.session.sortMode = sortMode;
    this.session.recordQuery(query);

    const startMs = performance.now();
    const eligible = this._selectEligible(query);
    const providerKeys = eligible.map((p, i) => `${p.domain}:${p.scope}:${i}`);
    const providerBatches = new Map();
    const settled = new Set();
    const warnings = [...(query.warnings || [])];
    let finalized = false;
    let timedOut = false;

    const emit = (forceFinal = false) => {
      if (controller.signal.aborted && !forceFinal) return;
      const allDone = settled.size >= eligible.length;
      if (allDone && finalized && !forceFinal) return;
      if (allDone) finalized = true;
      const batches = mergeDomainBatches(providerBatches);
      const snap = this._buildSnapshot({
        query,
        batches,
        completedCount: settled.size,
        totalProviders: eligible.length,
        finished: allDone || forceFinal,
        cancelled: controller.signal.aborted && !timedOut,
        timedOut,
        warnings,
        elapsedMs: Math.round(performance.now() - startMs),
        sortMode,
      });
      if (this.session.currentQuery?.queryId !== query.queryId) return;
      this.session.updateSnapshot(snap);
      onUpdate(snap);
    };

    const hasLingFilters = Boolean(
      query.filters?.lemmas?.length ||
      query.filters?.forms?.length ||
      query.filters?.roots?.length ||
      query.filters?.strongCodes?.length ||
      query.filters?.morphSystem ||
      Object.values(query.filters?.morphAxes || {}).some((v) => (Array.isArray(v) ? v.length > 0 : Boolean(v)))
    );
    if (!eligible.length || (!query.parsedTokens.length && !hasLingFilters)) {
      emit(true);
      return controller;
    }

    const runnablePublic = [];
    const runnablePrivate = [];
    for (let i = 0; i < eligible.length; i++) {
      const p = eligible[i];
      const pKey = providerKeys[i];
      let avail = ProviderAvailability.UNAVAILABLE;
      try { avail = p.availability(); } catch {}
      if (avail === ProviderAvailability.READY) {
        if (p.scope === "private") runnablePrivate.push({ provider: p, pKey });
        else runnablePublic.push({ provider: p, pKey });
      } else {
        const comp =
          avail === ProviderAvailability.REQUIRES_UNLOCK
            ? ResultCompleteness.REQUIRES_UNLOCK
            : avail === ProviderAvailability.INDEX_MISSING
              ? ResultCompleteness.INDEX_MISSING
              : ResultCompleteness.ERROR;
        const msg =
          avail === ProviderAvailability.REQUIRES_UNLOCK
            ? `${p.displayName}: requiere iniciar sesión privada.`
            : avail === ProviderAvailability.INDEX_MISSING
              ? `${p.displayName}: recurso no importado localmente.`
              : `${p.displayName}: recurso no disponible.`;
        providerBatches.set(pKey, createBatch({
          queryId: query.queryId,
          domain: p.domain,
          hits: [],
          totalEstimated: 0,
          elapsedMs: 0,
          completeness: comp,
          exhausted: false,
          truncated: false,
          warning: msg,
        }));
        settled.add(pKey);
      }
    }

    const runnable = [...runnablePublic, ...runnablePrivate];
    if (!runnable.length) {
      emit(true);
      return controller;
    }

    const timer = query.timeoutMs > 0
      ? setTimeout(() => {
          if (finalized || controller.signal.aborted) return;
          timedOut = true;
          controller.abort();
          for (const { provider: p, pKey } of runnable) {
            if (!settled.has(pKey)) {
              const prev = providerBatches.get(pKey);
              const msg = `${p.displayName}: tiempo límite alcanzado (${query.timeoutMs} ms).`;
              warnings.push(msg);
              // Conserva resultados parciales ya emitidos por el proveedor
              providerBatches.set(pKey, createBatch({
                ...(prev || {}),
                queryId: query.queryId,
                domain: p.domain,
                hits: prev?.hits || [],
                totalEstimated: prev?.totalEstimated || prev?.hits?.length || 0,
                elapsedMs: Math.round(performance.now() - startMs),
                completeness: ResultCompleteness.TIMED_OUT,
                exhausted: false,
                truncated: true,
                warning: msg,
              }));
              settled.add(pKey);
            }
          }
          finalized = true;
          emit(true);
        }, query.timeoutMs)
      : null;

    controller.signal.addEventListener("abort", () => {
      if (timer) clearTimeout(timer);
      if (!timedOut && !finalized) {
        finalized = true;
        emit(true);
      }
    }, { once: true });

    const runOne = ({ provider, pKey }) => {
      const pStart = performance.now();
      const onProgress = (partialBatch) => {
        if (controller.signal.aborted || settled.has(pKey)) return;
        const sanitized = this._sanitizeBatch(partialBatch, query);
        providerBatches.set(pKey, sanitized);
        emit(false);
      };
      return Promise.resolve()
        .then(() => {
          if (controller.signal.aborted) {
            throw Object.assign(new Error("Consulta cancelada"), { name: "SearchCancelledError" });
          }
          return provider.execute(query, controller.signal, onProgress);
        })
        .then((rawBatch) => {
          if (settled.has(pKey)) return;
          const sanitized = this._sanitizeBatch(rawBatch, query);
          if (sanitized.warning) warnings.push(sanitized.warning);
          providerBatches.set(pKey, sanitized);
          settled.add(pKey);
          if (settled.size >= eligible.length && timer) clearTimeout(timer);
          emit(false);
        })
        .catch((err) => {
          if (settled.has(pKey)) return;
          const isAbort = err?.name === "AbortError" || err?.name === "SearchCancelledError" || controller.signal.aborted;
          const prev = providerBatches.get(pKey);
          const comp = isAbort ? ResultCompleteness.CANCELLED : ResultCompleteness.ERROR;
          const msg = isAbort
            ? `${provider.displayName}: consulta cancelada.`
            : `${provider.displayName}: error aislado (${err?.message || err}).`;
          if (!isAbort) warnings.push(msg);
          providerBatches.set(pKey, createBatch({
            ...(prev || {}),
            queryId: query.queryId,
            domain: provider.domain,
            hits: prev?.hits || [],
            totalEstimated: prev?.totalEstimated || prev?.hits?.length || 0,
            elapsedMs: Math.round(performance.now() - pStart),
            completeness: comp,
            exhausted: false,
            truncated: Boolean(prev?.hits?.length),
            warning: msg,
          }));
          settled.add(pKey);
          if (settled.size >= eligible.length && timer) clearTimeout(timer);
          emit(false);
        });
    };

    // 1) Proveedores públicos inmediatos en paralelo (sin esperar descifrados)
    for (const item of runnablePublic) runOne(item);

    // 2) Proveedores privados pesados en cola con concurrencia acotada (evita inanición de CPU/RAM)
    const queue = [...runnablePrivate].sort((a, b) => (a.provider.priority || 2) - (b.provider.priority || 2));
    let activeWorkers = 0;
    const pump = () => {
      while (activeWorkers < this.maxConcurrentPrivate && queue.length && !controller.signal.aborted) {
        const next = queue.shift();
        activeWorkers++;
        runOne(next).finally(() => {
          activeWorkers--;
          pump();
        });
      }
    };
    pump();

    emit(false);
    return controller;
  }

  _selectEligible(query) {
    const f = query.filters || {};
    return this.providers.filter((p) => {
      if (f.domains?.length && !f.domains.includes(p.domain)) return false;
      if (f.scope === "public" && p.scope === "private") return false;
      if (f.scope === "private" && p.scope !== "private") return false;
      if (!f.includePrivate && p.scope === "private") return false;
      return true;
    });
  }

  _sanitizeBatch(batch, query) {
    const f = query.filters || {};
    const filtered = (batch.hits || []).filter((h) => {
      if (!f.includePrivate && h.isPrivate) return false;
      if (f.bookIds?.length && h.target?.bookId && !f.bookIds.includes(h.target.bookId)) return false;
      return true;
    });
    return filtered.length === (batch.hits || []).length ? batch : { ...batch, hits: filtered };
  }

  _buildSnapshot({ query, batches, completedCount, totalProviders, finished, cancelled, timedOut, warnings, elapsedMs, sortMode }) {
    const dedup = new Map();
    const batchObj = {};
    let rawHitsTotal = 0;
    let matchedTotal = 0;
    let pendingUnitsTotal = 0;
    let unloadedMatchesTotal = 0;
    for (const [dom, b] of batches.entries()) {
      batchObj[dom] = b;
      rawHitsTotal += (b.hits || []).length;
      matchedTotal += Math.max(b.totalEstimated || 0, (b.hits || []).length);
      pendingUnitsTotal += b.pendingUnits ?? Math.max(0, (b.totalUnits || 0) - (b.scannedUnits || 0));
      unloadedMatchesTotal += b.unloadedMatches ?? Math.max(0, (b.totalEstimated || 0) - (b.hits || []).length);
      for (const h of b.hits || []) {
        if (!query.filters.includePrivate && h.isPrivate) continue;
        const prev = dedup.get(h.hitId);
        if (!prev) {
          dedup.set(h.hitId, h);
        } else {
          const best = h.score >= prev.score ? h : prev;
          dedup.set(h.hitId, {
            ...best,
            matchReasons: [...new Set([...(prev.matchReasons || []), ...(h.matchReasons || [])])],
            strongCodes: [...new Set([...(prev.strongCodes || []), ...(h.strongCodes || [])])],
          });
        }
      }
    }

    const ranked = [...dedup.values()].sort((a, b) => {
      if (sortMode === "BY_DOMAIN") {
        const d = (DOMAIN_ORDER[a.domain] ?? 99) - (DOMAIN_ORDER[b.domain] ?? 99);
        if (d !== 0) return d;
        if (b.score !== a.score) return b.score - a.score;
        return a.title.localeCompare(b.title, "es");
      }
      if (sortMode === "CANONICAL_ORDER") {
        const ba = a.target?.bookId || "ZZZ", bb = b.target?.bookId || "ZZZ";
        if (ba !== bb) return ba.localeCompare(bb);
        const ca = a.target?.chapter ?? 9999, cb = b.target?.chapter ?? 9999;
        if (ca !== cb) return ca - cb;
        const va = a.target?.verseStart ?? 9999, vb = b.target?.verseStart ?? 9999;
        if (va !== vb) return va - vb;
        return b.score - a.score;
      }
      if (b.score !== a.score) return b.score - a.score;
      const d = (DOMAIN_ORDER[a.domain] ?? 99) - (DOMAIN_ORDER[b.domain] ?? 99);
      return d !== 0 ? d : a.title.localeCompare(b.title, "es");
    });

    const allWarnings = [...new Set(warnings)];
    let booleanIntegrityOk = true;
    let booleanState = query.requireCompleteForBoolean ? BooleanEvaluationState.COMPLETE : BooleanEvaluationState.NOT_APPLICABLE;

    if (query.requireCompleteForBoolean) {
      if ((completedCount ?? batches.size) < totalProviders && finished) {
        booleanIntegrityOk = false;
        booleanState = BooleanEvaluationState.PENDING_PROCESSING;
        allWarnings.push("Consulta booleana incompleta: no respondieron todos los recursos elegibles.");
      }
      for (const b of batches.values()) {
        if (!isCompleteBatch(b)) {
          booleanIntegrityOk = false;
          const isPending = [
            ResultCompleteness.TIMED_OUT,
            ResultCompleteness.CANCELLED,
            ResultCompleteness.ERROR,
            ResultCompleteness.PENDING_SCAN,
            ResultCompleteness.REQUIRES_UNLOCK,
            ResultCompleteness.INDEX_MISSING,
          ].includes(b.completeness);
          if (isPending || b.booleanState === BooleanEvaluationState.PENDING_PROCESSING) {
            booleanState = BooleanEvaluationState.PENDING_PROCESSING;
          } else if (booleanState === BooleanEvaluationState.COMPLETE) {
            booleanState = BooleanEvaluationState.PROVISIONAL;
          }
          const name = DOMAIN_LABEL[b.domain] || b.domain;
          allWarnings.push(
            `Resultado booleano incompleto (${isPending ? "pendiente de procesamiento" : "provisional"}) en ${name}.`
          );
        }
      }
    }

    return {
      queryId: query.queryId,
      query,
      hits: ranked,
      batches: batchObj,
      reconciliation: {
        rawHitsTotal,
        visibleHits: ranked.length,
        dedupedRemoved: Math.max(0, rawHitsTotal - ranked.length),
        matchedTotal,
        pendingUnitsTotal,
        unloadedMatchesTotal,
      },
      facetCountsByDomain: countBy(ranked, (h) => h.domain),
      facetCountsBySource: countBy(ranked, (h) => h.sourceLabel),
      completedProviders: completedCount ?? batches.size,
      totalProviders,
      isFinished: finished,
      isCancelled: cancelled,
      isTimedOut: timedOut,
      booleanIntegrityOk,
      booleanState,
      warnings: [...new Set(allWarnings)],
      totalElapsedMs: elapsedMs,
    };
  }

  close() {
    this._closed = true;
    this.cancelCurrent();
  }
}
