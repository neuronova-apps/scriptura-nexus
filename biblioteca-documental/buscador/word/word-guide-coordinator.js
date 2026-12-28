// SN-INV-04.04 · Orquestador bajo demanda de la guía por palabra bíblica (SN Web).
// Reutiliza motores e índices existentes (`sn-web-strong-occ-v1`, `il-strong-index-v2`, Strong ES/STEP/Clásico)
// sin duplicar cuerpos ni introducir nuevos índices. Preserva SN-SES-02, cancelación y paginación.
import {
  WORD_SECTION_SPECS,
  WordRelationLayer,
  composeWordUsageSummary,
  createWordItem,
  createWordReturnAnchor,
  createWordSection,
  parseWordQuery,
} from "./word-contracts.js?v=0404-1";

export class WordGuideCoordinator {
  constructor({ sources = {}, morphRegistry = null, maxCacheEntries = 16 } = {}) {
    this.sources = sources;
    this.morphRegistry = morphRegistry;
    this.maxCacheEntries = Math.max(1, maxCacheEntries);
    this._seq = 0;
    this._abort = null;
    this._activeQuery = null;
    this._sections = new Map();
    this._fullItems = new Map();
    this._cache = new Map();
  }

  resolveQuery(rawInput) {
    return parseWordQuery(rawInput, this._seq + 1);
  }

  cancelCurrent() {
    if (this._abort) {
      this._abort.abort();
      this._abort = null;
    }
  }

  clearCache() {
    this._cache.clear();
  }

  revokePrivateAccess() {
    this.cancelCurrent();
    this._cache.clear();
    let removed = 0;
    for (const [sid, sec] of this._sections.entries()) {
      const all = this._fullItems.get(sid) || sec.items;
      const pub = all.filter((i) => !i.isPrivate);
      if (pub.length !== all.length) {
        removed += all.length - pub.length;
        this._fullItems.set(sid, pub);
        const page = pub.slice(0, Math.max(25, sec.loadedCount));
        this._sections.set(sid, createWordSection({
          ...sec,
          items: page,
          totalCount: pub.length,
          loadedCount: page.length,
          hasMore: page.length < pub.length,
          completeness: "REQUIRES_UNLOCK",
          availability: "REQUIRES_UNLOCK",
          warning: "Acceso privado cerrado; se conservan únicamente los datos públicos.",
        }));
      }
    }
    return removed;
  }

  loadMore(sectionId, offset = 0, limit = 25) {
    const sec = this._sections.get(sectionId);
    const all = this._fullItems.get(sectionId);
    if (!sec || !all) return sec || null;
    const safeOff = Math.min(all.length, Math.max(0, offset));
    const slice = all.slice(safeOff, safeOff + Math.max(1, limit));
    const merged = new Map();
    if (safeOff > 0) sec.items.forEach((it) => merged.set(it.itemId, it));
    slice.forEach((it) => merged.set(it.itemId, it));
    const loadedCount = Math.min(all.length, safeOff + slice.length);
    const next = createWordSection({ ...sec, items: [...merged.values()], loadedCount, hasMore: loadedCount < all.length });
    this._sections.set(sectionId, next);
    return next;
  }

  buildReturnAnchor(activeSectionId = null, scrollOffset = 0, expandedSectionIds = [], originEdition = null, originCoordinate = null) {
    if (!this._activeQuery) return null;
    const sectionOffsets = {};
    for (const [k, s] of this._sections.entries()) sectionOffsets[k] = s.loadedCount;
    return createWordReturnAnchor({ query: this._activeQuery, activeSectionId, sectionOffsets, expandedSectionIds, scrollOffset, originEdition, originCoordinate });
  }

  _cacheKey(q) {
    return [q.kind, q.baseStrong || "", q.subcodeStrong || "", q.normalizedText, (q.selectedEditions || []).slice().sort().join(","), q.includePrivate ? "1" : "0", q.includeDocumentaryReserves ? "1" : "0"].join("|");
  }

  _putSection(spec, items, pageSize, elapsedMs, completeness = "COMPLETE", warning = null) {
    const page = items.slice(0, pageSize);
    this._fullItems.set(spec.sectionId, items);
    this._sections.set(spec.sectionId, createWordSection({
      ...spec,
      items: page,
      totalCount: items.length,
      loadedCount: page.length,
      hasMore: page.length < items.length,
      completeness,
      availability: completeness === "REQUIRES_UNLOCK" ? "REQUIRES_UNLOCK" : completeness === "INDEX_MISSING" ? "INDEX_MISSING" : "READY",
      elapsedMs: Math.round(elapsedMs),
      warning,
    }));
  }

  async openGuide(query, onUpdate = () => {}) {
    this.cancelCurrent();
    const qid = ++this._seq;
    const ac = new AbortController();
    this._abort = ac;
    const q = { ...query, queryId: qid };
    this._activeQuery = q;
    const t0 = performance.now();
    const cKey = this._cacheKey(q);

    if (this._cache.has(cKey)) {
      const cached = this._cache.get(cKey);
      this._cache.delete(cKey);
      this._cache.set(cKey, cached);
      this._sections.clear();
      this._fullItems.clear();
      for (const s of cached.sections) this._sections.set(s.sectionId, s);
      const re = { ...cached, query: q, elapsedMs: 0 };
      onUpdate(re);
      return re;
    }

    this._sections.clear();
    this._fullItems.clear();
    const pageSize = Math.max(1, q.pageSize || 25);
    const privateOk = Boolean(q.includePrivate && (this.sources.hasPrivateAccess ? this.sources.hasPrivateAccess() : true));
    const allCrossRefs = [];
    const allAnomalies = [];

    // 1. Definiciones
    const st1 = performance.now();
    const defs = ((await this.sources.loadDefinitions?.(q, ac.signal)) || []).filter((d) => privateOk || !d.isPrivate);
    if (ac.signal.aborted) return null;
    for (const d of defs) {
      if (Array.isArray(d.crossRefs)) allCrossRefs.push(...d.crossRefs);
      if (Array.isArray(d.anomalies)) allAnomalies.push(...d.anomalies);
    }
    const dedupCross = [...new Map(allCrossRefs.map((c) => [`${c.kind}:${c.targetCode}`, c])).values()];
    const defItems = defs.map((d, idx) => createWordItem({
      itemId: `def:${d.sourceId}:${d.code}:${idx}`,
      sectionId: "definitions",
      domain: "STRONG",
      layer: WordRelationLayer.DIRECT_LEXICAL,
      sourceLabel: d.sourceLabel,
      title: [d.code, d.lemma, d.transliteration ? `(${d.transliteration})` : ""].filter(Boolean).join(" · "),
      snippet: d.definitionText,
      langTag: d.lang === "HE" ? "he" : d.lang === "ARC" ? "arc" : d.lang === "GRC" ? "grc" : "en",
      isRtl: d.lang === "HE" || d.lang === "ARC",
      isPrivate: Boolean(d.isPrivate),
      target: { domain: "STRONG", resourceId: d.code },
    }));
    this._putSection(WORD_SECTION_SPECS[0], defItems, pageSize, performance.now() - st1,
      !privateOk && !defs.length ? "REQUIRES_UNLOCK" : "COMPLETE",
      !privateOk && !defs.length ? "Acceso privado cerrado; se omiten definiciones privadas." : null);
    // SN-INV-10.01: emisión progresiva inmediata tras definiciones y remisiones
    if (!ac.signal.aborted) {
      onUpdate({
        query: q,
        sections: WORD_SECTION_SPECS.map((s) => this._sections.get(s.sectionId)).filter(Boolean),
        definitions: defs,
        usageSummary: null,
        crossRefs: dedupCross,
        anomalies: [...new Map(allAnomalies.map((a) => [`${a.code}:${a.source}:${a.originalExcerpt || ""}`, a])).values()],
        isComplete: false,
        elapsedMs: Math.round(performance.now() - t0),
      });
    }

    // 2–5. Tokens -> subcódigos, ediciones, raíces, formas, morfología, glosas y ocurrencias
    const st2 = performance.now();
    const rawTokens = privateOk ? ((await this.sources.loadUsageTokens?.(q, ac.signal)) || []) : [];
    if (ac.signal.aborted) return null;
    const hints = privateOk ? ((await this.sources.loadEditionCoverageHints?.(q, ac.signal)) || []) : [];
    const filtered = rawTokens.filter((t) => {
      if (q.selectedEditions?.length && !q.selectedEditions.includes(t.editionId)) return false;
      if (!q.includeDocumentaryReserves && t.isDocumentaryReserve) return false;
      if (q.subcodeStrong && t.rawStrongCode) return t.rawStrongCode.toLowerCase() === q.subcodeStrong.toLowerCase();
      return true;
    });
    const usage = filtered.length ? composeWordUsageSummary(q.baseStrong || q.rawInput, filtered, this.morphRegistry, hints) : null;
    if (usage?.mismatchCount) {
      allAnomalies.push({ code: "LXX_STRONG_LEMMA_MISMATCH", messageEs: `Se registran ${usage.mismatchCount} ocurrencias LXX con discrepancia entre lema y código Strong original.`, source: "LXX V3" });
    }
    if (usage?.reserveCount) {
      allAnomalies.push({ code: "DOCUMENTARY_RESERVE_COUNT", messageEs: `Se conservan ${usage.reserveCount} ocurrencias marcadas como reserva documental.`, source: "Corpus vigente" });
    }

    const srItems = [];
    if (usage) {
      for (const ec of usage.editionCoverage) {
        srItems.push(createWordItem({
          itemId: `ed:${ec.editionId}`, sectionId: "senses_and_roots", domain: "ORIGINAL_TEXTS", layer: WordRelationLayer.DIRECT_LEXICAL,
          sourceLabel: ec.editionId,
          title: `${ec.editionId} · ${ec.verseCount} vv. (${ec.tokenCount} apariciones)`,
          snippet: `${ec.uniqueForms} formas distintas.${ec.hasSpanishGloss ? "" : " Sin glosa contextual en español en esta edición."}${ec.note ? " " + ec.note : ""}`,
          isPrivate: true,
        }));
      }
      for (const sp of usage.senseSplits) {
        srItems.push(createWordItem({
          itemId: `sense:${sp.subcode}`, sectionId: "senses_and_roots", domain: "ORIGINAL_TEXTS", layer: WordRelationLayer.DIRECT_LEXICAL,
          sourceLabel: sp.provenance, title: `Subcódigo ${sp.subcode} · ${sp.tokenCount} tokens (${sp.verseCount} vv.)`,
          snippet: `Acepción diferenciada en ${sp.editions.join(", ")}.`, subcode: sp.subcode, isPrivate: true,
        }));
      }
      for (const rt of usage.documentedRoots) {
        srItems.push(createWordItem({
          itemId: `root:${rt.sourceEdition}:${rt.rootText}`, sectionId: "senses_and_roots", domain: "INTERLINEAR", layer: WordRelationLayer.DIRECT_LEXICAL,
          sourceLabel: rt.provenance, title: `Raíz documentada: ${rt.rootText} (×${rt.tokenCount})`,
          snippet: `Registrada explícitamente en ${rt.sourceEdition}. No constituye inferencia etimológica.`,
          langTag: q.isRtl ? "he" : "grc", isRtl: q.isRtl, isPrivate: true,
        }));
      }
    } else if (hints.length) {
      for (const h of hints) {
        srItems.push(createWordItem({
          itemId: `ed:${h.editionId}`, sectionId: "senses_and_roots", domain: "ORIGINAL_TEXTS", layer: WordRelationLayer.DIRECT_LEXICAL,
          sourceLabel: h.editionId, title: `${h.editionId} · ${h.status}`, snippet: h.note || "", isPrivate: true,
        }));
      }
    }
    const srElapsed = performance.now() - st2;
    this._putSection(WORD_SECTION_SPECS[1], srItems, pageSize, srElapsed,
      !privateOk ? "REQUIRES_UNLOCK" : "COMPLETE",
      usage && usage.aramaicTokenCount > 0 && usage.hebrewTokenCount > 0
        ? `Incluye ${usage.hebrewTokenCount} apariciones hebreas y ${usage.aramaicTokenCount} arameas (clasificación separada).`
        : null);

    const fmItems = usage ? [
      ...usage.topForms.map((f) => createWordItem({
        itemId: `form:${f.surfaceForm}`, sectionId: "forms_and_morphology", domain: "ORIGINAL_TEXTS", layer: WordRelationLayer.CONTEXTUAL_USAGE,
        sourceLabel: "Forma flexionada", title: `${f.surfaceForm} (×${f.count})`,
        snippet: f.sampleCoord ? `Ejemplo documentado: ${f.sampleCoord}` : "Forma atestiguada en el corpus.",
        coordinate: f.sampleCoord, langTag: f.isRtl ? "he" : "grc", isRtl: f.isRtl, isPrivate: true,
      })),
      ...usage.morphDistribution.map((m) => createWordItem({
        itemId: `morph:${m.morphSystem}:${m.morphCode}`, sectionId: "forms_and_morphology", domain: "ORIGINAL_TEXTS", layer: WordRelationLayer.CONTEXTUAL_USAGE,
        sourceLabel: m.morphSystem, title: `${m.morphCode} (×${m.count})`,
        snippet: `${m.summaryEs}${m.isOrientative ? " [orientativo]" : ""}${m.unmappedReason ? ` [${m.unmappedReason}]` : ""}`,
        isPrivate: true,
      })),
    ] : [];
    this._putSection(WORD_SECTION_SPECS[2], fmItems, pageSize, srElapsed, !privateOk ? "REQUIRES_UNLOCK" : "COMPLETE", null);

    const trItems = usage ? [
      ...usage.spanishGlosses.map((g) => createWordItem({
        itemId: `gl-es:${g.sourceEdition}:${g.text}`, sectionId: "translations_glosses", domain: "INTERLINEAR", layer: WordRelationLayer.CONTEXTUAL_USAGE,
        sourceLabel: g.sourceEdition, title: `${g.text} (×${g.count})`, snippet: g.glossType ? `Glosa española (${g.glossType}).` : "Glosa española documentada.", isPrivate: true,
      })),
      ...usage.englishGlosses.map((g) => createWordItem({
        itemId: `gl-en:${g.sourceEdition}:${g.text}`, sectionId: "translations_glosses", domain: "ORIGINAL_TEXTS", layer: WordRelationLayer.CONTEXTUAL_USAGE,
        sourceLabel: g.sourceEdition, title: `${g.text} (×${g.count})`, snippet: "Glosa inglesa de referencia (STEPBible).", langTag: "en", isPrivate: true,
      })),
    ] : [];
    const missingEsNote = usage && !usage.spanishGlosses.length && usage.englishGlosses.length
      ? "Las ediciones originales base consultadas no incluyen glosa contextual en español (solo en inglés); consulta el Interlineal LBLA o las Biblias españolas."
      : null;
    this._putSection(WORD_SECTION_SPECS[3], trItems, pageSize, srElapsed, !privateOk ? "REQUIRES_UNLOCK" : "COMPLETE", missingEsNote);

    const occItems = filtered.map((t, idx) => createWordItem({
      itemId: `occ:${t.editionId}:${t.coordinate}:${idx}`, sectionId: "occurrences",
      domain: t.editionId === "LXX_V3" ? "LXX" : t.editionId === "IL_LBLA" ? "INTERLINEAR" : "ORIGINAL_TEXTS",
      layer: WordRelationLayer.CONTEXTUAL_USAGE, sourceLabel: t.editionId,
      title: `${t.coordinate} · ${t.surfaceForm}`,
      snippet: [t.glossEs || t.glossEn, t.morphCode, t.isAramaic ? "arameo" : "", t.strongLemmaMismatch ? "discrepancia Strong/lema" : ""].filter(Boolean).join(" · "),
      coordinate: t.coordinate, subcode: t.rawStrongCode,
      langTag: t.lang === "HE" ? "he" : t.lang === "ARC" ? "arc" : "grc",
      isRtl: t.lang === "HE" || t.lang === "ARC", isPrivate: true, isDocumentaryReserve: Boolean(t.isDocumentaryReserve),
      target: { domain: "ORIGINAL_TEXTS", resourceId: t.coordinate, edition: t.editionId },
    }));
    this._putSection(WORD_SECTION_SPECS[4], occItems, pageSize, srElapsed, !privateOk ? "REQUIRES_UNLOCK" : "COMPLETE", null);

    // 6. Diccionario
    const st6 = performance.now();
    const dictItems = privateOk ? ((await this.sources.loadDictionaryItems?.(q, ac.signal)) || []) : [];
    if (ac.signal.aborted) return null;
    this._putSection(WORD_SECTION_SPECS[5], dictItems, pageSize, performance.now() - st6,
      !privateOk ? "REQUIRES_UNLOCK" : "COMPLETE",
      dictItems.length ? "Relación indirecta por título, lema o referencia textual (no implica correspondencia 1:1)." : null);

    // 7. Literatura e investigaciones SN
    const st7 = performance.now();
    const litItems = ((await this.sources.loadLiteratureItems?.(q, ac.signal)) || []).filter((i) => privateOk || !i.isPrivate);
    if (ac.signal.aborted) return null;
    this._putSection(WORD_SECTION_SPECS[6], litItems, pageSize, performance.now() - st7,
      "COMPLETE", litItems.length ? "Menciones y conexiones temáticas documentadas." : null);

    const snap = {
      query: q,
      sections: WORD_SECTION_SPECS.map((s) => this._sections.get(s.sectionId)).filter(Boolean),
      definitions: defs,
      usageSummary: usage,
      crossRefs: dedupCross,
      anomalies: [...new Map(allAnomalies.map((a) => [`${a.code}:${a.source}:${a.originalExcerpt || ""}`, a])).values()],
      isComplete: !ac.signal.aborted,
      elapsedMs: Math.round(performance.now() - t0),
    };
    if (snap.isComplete && privateOk) {
      if (this._cache.size >= this.maxCacheEntries) this._cache.delete(this._cache.keys().next().value);
      this._cache.set(cKey, snap);
    }
    onUpdate(snap);
    return snap;
  }
}
