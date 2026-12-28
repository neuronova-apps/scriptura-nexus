// SN-INV-03.04 · Composición `pasaje → tokens → Strong` y `PassageGuideCoordinator` para SN Web.
// Paridad exacta con `DefaultPassageGuideCoordinator.kt` y `PassageLexicalResolver.kt` (Android).
import {
  AnchorPrecision,
  BibleBookRegistry,
  LinkRelationType,
  PassageScope,
  createPassageItem,
  createPassageSection,
  createPassageReturnAnchor,
  parsePassageReference,
} from "./passage-contracts.js?v=0306-1";
import { isMarkedStepReference } from "./step-versification.js?v=0306-1";

const STRONG_RE = /^([HG])0*([1-9]\d{0,3})([a-z]?)$/i;
const DEFAULT_PAGE_SIZE = 25;

export const PASSAGE_SECTION_SPECS = Object.freeze([
  { sectionId: "bibles", title: "Textos bíblicos", domain: "BIBLE", relationType: LinkRelationType.DIRECT, order: 1, priority: 1 },
  { sectionId: "originals", title: "Textos originales", domain: "ORIGINAL_TEXTS", relationType: LinkRelationType.DIRECT, order: 2, priority: 1 },
  { sectionId: "lxx", title: "Septuaginta LXX", domain: "LXX", relationType: LinkRelationType.DIRECT, order: 3, priority: 1 },
  { sectionId: "interlinear", title: "Interlineal LBLA", domain: "INTERLINEAR", relationType: LinkRelationType.DIRECT, order: 4, priority: 1 },
  { sectionId: "pilot_translations", title: "Traducciones originales (piloto)", domain: "PILOT_TRANSLATIONS", relationType: LinkRelationType.DIRECT, order: 5, priority: 1 },
  { sectionId: "comments_exact", title: "Comentarios exactos (Expositor y JFB)", domain: "STUDY_COMMENTS", relationType: LinkRelationType.DIRECT, order: 6, priority: 1 },
  { sectionId: "comments_chapter", title: "Comentario por capítulo (David Guzik)", domain: "STUDY_COMMENTS", relationType: LinkRelationType.INDIRECT, order: 7, priority: 1 },
  { sectionId: "strong_lexicon", title: "Strong, lemas, morfología y raíces", domain: "STRONG", relationType: LinkRelationType.INDIRECT, order: 8, priority: 2 },
  { sectionId: "dictionary", title: "Diccionario bíblico (enlaces ref.ly)", domain: "DICTIONARY", relationType: LinkRelationType.INDIRECT, order: 9, priority: 2 },
  { sectionId: "documents_history", title: "Documentos bíblicos e Historia de la fe", domain: "DOCUMENTS", relationType: LinkRelationType.THEMATIC_DOCUMENTED, order: 10, priority: 2 },
  { sectionId: "research_sn", title: "Investigaciones SN y mapa bíblico", domain: "RESEARCH", relationType: LinkRelationType.THEMATIC_DOCUMENTED, order: 11, priority: 2 },
  { sectionId: "editorial_refs", title: "Referencias editoriales explícitas (JFB, Guzik, Expositor)", domain: "STUDY_COMMENTS", relationType: LinkRelationType.DIRECT, order: 12, priority: 2 },
]);

export function formatPassageRangeLabel(q) {
  if (q.scope === PassageScope.FULL_CHAPTER) return `${q.canonicalBookName} ${q.chapterStart} (capítulo completo)`;
  if (q.scope === PassageScope.SINGLE_VERSE) return `${q.canonicalBookName} ${q.chapterStart}:${q.verseStart}`;
  if (q.scope === PassageScope.VERSE_RANGE) return `${q.canonicalBookName} ${q.chapterStart}:${q.verseStart}–${q.verseEnd}`;
  return `${q.canonicalBookName} ${q.chapterStart}:${q.verseStart}–${q.chapterEnd}:${q.verseEnd}`;
}

export function composePassageLexicon(tokens, morphRegistry = null) {
  const byStrong = new Map();
  for (const tok of tokens || []) {
    const m = STRONG_RE.exec(String(tok?.strongCode || "").trim());
    if (!m) continue;
    const canon = `${m[1].toUpperCase()}${m[2]}${m[3].toLowerCase()}`;
    let acc = byStrong.get(canon);
    if (!acc) {
      acc = {
        canonicalStrong: canon,
        lang: tok.lang || (canon.startsWith("H") ? "HE" : "GRC"),
        occurrencesInPassage: 0,
        sourceEditions: new Set(),
        coordinates: new Set(),
        lemmas: new Set(),
        inflectedForms: new Set(),
        morphCodes: new Set(),
        morphLabelsEs: new Set(),
        documentedRoots: new Set(),
        sampleGlossesEs: new Set(),
      };
      byStrong.set(canon, acc);
    }
    acc.occurrencesInPassage++;
    if (tok.sourceEdition) acc.sourceEditions.add(tok.sourceEdition);
    if (tok.coordinate) acc.coordinates.add(tok.coordinate);
    if (tok.lemma) acc.lemmas.add(String(tok.lemma).trim());
    if (tok.surfaceForm) acc.inflectedForms.add(String(tok.surfaceForm).trim());
    if (tok.glossEs) acc.sampleGlossesEs.add(String(tok.glossEs).trim());
    if (tok.historicalRoot && tok.rootSource) acc.documentedRoots.add(String(tok.historicalRoot).trim());
    if (tok.morphCode) {
      acc.morphCodes.add(String(tok.morphCode).trim());
      if (morphRegistry?.decode) {
        const d = morphRegistry.decode(tok.morphCode, tok.morphSystem);
        if (d?.summaryEs) acc.morphLabelsEs.add(d.summaryEs);
      }
    }
  }
  return [...byStrong.values()].map((a) => ({
    canonicalStrong: a.canonicalStrong,
    lang: a.lang,
    occurrencesInPassage: a.occurrencesInPassage,
    sourceEditions: [...a.sourceEditions],
    coordinates: [...a.coordinates],
    lemmas: [...a.lemmas],
    inflectedForms: [...a.inflectedForms],
    morphCodes: [...a.morphCodes],
    morphLabelsEs: [...a.morphLabelsEs],
    documentedRoots: [...a.documentedRoots],
    sampleGlossesEs: [...a.sampleGlossesEs],
    isRtl: a.lang === "HE" || a.lang === "ARC",
  }));
}

export class PassageGuideCoordinator {
  constructor({ providers = {}, lexicalTokenLoader = null, dictionaryRefLoader = null, editorialRefsLoader = null, stepData = null } = {}) {
    this.providers = providers;
    this.lexicalTokenLoader = lexicalTokenLoader;
    this.dictionaryRefLoader = dictionaryRefLoader;
    this.editorialRefsLoader = editorialRefsLoader;
    this.stepData = stepData;
    this._seq = 0;
    this._abort = null;
    this._activeQuery = null;
    this._sections = new Map();
    this._fullItems = new Map();
  }

  resolveReference(rawInput) {
    return parsePassageReference(rawInput, this._seq + 1);
  }

  cancelCurrent() {
    if (this._abort) {
      this._abort.abort();
      this._abort = null;
    }
  }

  revokePrivateAccess() {
    this.cancelCurrent();
    let removed = 0;
    for (const [sid, sec] of this._sections.entries()) {
      const pub = sec.items.filter((i) => !i.isPrivate);
      if (pub.length !== sec.items.length) {
        removed += sec.items.length - pub.length;
        this._fullItems.set(sid, pub);
        this._sections.set(sid, createPassageSection({
          ...sec,
          items: pub,
          totalCount: pub.length,
          loadedCount: pub.length,
          hasMore: false,
          completeness: "REQUIRES_UNLOCK",
          warning: "Acceso privado cerrado.",
        }));
      }
    }
    return removed;
  }

  loadMore(sectionId, offset = 0, limit = DEFAULT_PAGE_SIZE) {
    const sec = this._sections.get(sectionId);
    const all = this._fullItems.get(sectionId);
    if (!sec || !all) return sec || null;
    const slice = all.slice(offset, offset + limit);
    const nextItems = offset === 0 ? slice : [...sec.items, ...slice];
    const dedup = [...new Map(nextItems.map((i) => [i.itemId, i])).values()];
    const next = createPassageSection({
      ...sec,
      items: dedup,
      loadedCount: Math.min(offset + slice.length, all.length),
      hasMore: offset + slice.length < all.length,
    });
    this._sections.set(sectionId, next);
    return next;
  }

  buildReturnAnchor(activeSectionId = null, scrollOffset = 0, expandedSectionIds = []) {
    if (!this._activeQuery) return null;
    const sectionOffsets = {};
    for (const [k, s] of this._sections.entries()) sectionOffsets[k] = s.loadedCount;
    return createPassageReturnAnchor({
      query: this._activeQuery,
      activeSectionId,
      sectionOffsets,
      expandedSectionIds,
      scrollOffset,
    });
  }

  async openGuide(query, onUpdate = () => {}) {
    this.cancelCurrent();
    const qid = ++this._seq;
    const ac = new AbortController();
    this._abort = ac;
    const q = { ...query, queryId: qid };
    this._activeQuery = q;
    this._sections.clear();
    this._fullItems.clear();
    const t0 = performance.now();
    const rangeLabel = formatPassageRangeLabel(q);
    const specs = PASSAGE_SECTION_SPECS.filter((s) => {
      if (q.includeSections?.length) return q.includeSections.includes(s.sectionId);
      if (s.sectionId === "editorial_refs" && !this.editorialRefsLoader) return false;
      return true;
    });

    const versNotes = [];
    const stepD = this.stepData || globalThis.SNBDAStepCoordinates;
    if (q.verseStart != null && stepD) {
      for (let ch = q.chapterStart; ch <= q.chapterEnd; ch++) {
        const v1 = ch === q.chapterStart ? q.verseStart : 1;
        const v2 = ch === q.chapterEnd ? (q.verseEnd ?? v1) : v1;
        for (let v = v1; v <= v2; v++) {
          const coord = `${q.bookId}.${ch}.${v}`;
          if (isMarkedStepReference(coord, stepD)) {
            versNotes.push({ editionId: "STEP", coordinate: coord, status: "MARCADA_REVISION", messageEs: "Referencia marcada para cotejo de versificación." });
          }
        }
      }
    }

    const emit = (isComplete = false) => {
      if (qid !== this._seq || ac.signal.aborted) return;
      onUpdate({
        query: q,
        sections: specs.map((s) => this._sections.get(s.sectionId)).filter(Boolean),
        versificationNotes: versNotes,
        isComplete,
        elapsedMs: Math.round(performance.now() - t0),
      });
    };

    const runSpec = async (spec) => {
      const st0 = performance.now();
      if (spec.sectionId === "strong_lexicon") {
        const tokens = this.lexicalTokenLoader ? await this.lexicalTokenLoader(q, ac.signal) : [];
        const entries = composePassageLexicon(tokens);
        const items = entries.map((e) => createPassageItem({
          itemId: `pg-strong:${e.canonicalStrong}`,
          sectionId: spec.sectionId,
          domain: "STRONG",
          relationType: LinkRelationType.INDIRECT,
          anchorPrecision: AnchorPrecision.TOKEN_COMPOSED,
          sourceLabel: `Strong (${e.sourceEditions.join(", ")})`,
          editionOrWork: e.sourceEditions[0] || null,
          title: `${e.canonicalStrong}${e.lemmas[0] ? " · " + e.lemmas[0] : ""} (×${e.occurrencesInPassage})`,
          snippet: [e.sampleGlossesEs.slice(0, 3).join(", "), e.documentedRoots.length ? `Raíz: ${e.documentedRoots.join(", ")}` : ""].filter(Boolean).join(" · "),
          matchedRangeLabel: rangeLabel,
          scopeNote: "Compuesto desde los tokens del pasaje",
          provenance: e.sourceEditions.join("+"),
          strongCodes: [e.canonicalStrong],
          langTag: e.isRtl ? "he" : "grc",
          isPrivate: false,
          target: { domain: "STRONG", resourceId: e.canonicalStrong, bookId: q.bookId, chapter: q.chapterStart, verseStart: q.verseStart },
        }));
        this._fullItems.set(spec.sectionId, items);
        const page = items.slice(0, DEFAULT_PAGE_SIZE);
        this._sections.set(spec.sectionId, createPassageSection({ ...spec, items: page, totalCount: items.length, loadedCount: page.length, elapsedMs: Math.round(performance.now() - st0) }));
        emit(false);
        return;
      }

      if (spec.sectionId === "editorial_refs") {
        if (!this.editorialRefsLoader) {
          this._sections.set(spec.sectionId, createPassageSection({
            ...spec,
            items: [],
            totalCount: 0,
            completeness: "INDEX_MISSING",
            availability: "INDEX_MISSING",
            warning: "Desbloquea la biblioteca privada para consultar referencias editoriales (JFB, Guzik, Expositor).",
            elapsedMs: Math.round(performance.now() - st0),
          }));
          emit(false);
          return;
        }
        try {
          const items = await this.editorialRefsLoader(q, ac.signal);
          this._fullItems.set(spec.sectionId, items);
          const page = items.slice(0, DEFAULT_PAGE_SIZE);
          this._sections.set(spec.sectionId, createPassageSection({
            ...spec,
            items: page,
            totalCount: items.length,
            loadedCount: page.length,
            completeness: "COMPLETE",
            availability: "READY",
            elapsedMs: Math.round(performance.now() - st0),
          }));
        } catch (err) {
          this._sections.set(spec.sectionId, createPassageSection({
            ...spec,
            items: [],
            totalCount: 0,
            completeness: "ERROR",
            availability: "READY",
            warning: err?.message || "No se pudieron cargar las referencias editoriales.",
            elapsedMs: Math.round(performance.now() - st0),
          }));
        }
        emit(false);
        return;
      }

      if (spec.sectionId === "dictionary" && this.dictionaryRefLoader) {
        const items = await this.dictionaryRefLoader(q, ac.signal);
        this._fullItems.set(spec.sectionId, items);
        const page = items.slice(0, DEFAULT_PAGE_SIZE);
        this._sections.set(spec.sectionId, createPassageSection({ ...spec, items: page, totalCount: items.length, loadedCount: page.length, elapsedMs: Math.round(performance.now() - st0) }));
        emit(false);
        return;
      }

      if (spec.sectionId === "lxx" && BibleBookRegistry.entry(q.bookId)?.testament === "NT") {
        this._sections.set(spec.sectionId, createPassageSection({
          ...spec,
          items: [],
          totalCount: 0,
          completeness: "NOT_APPLICABLE",
          availability: "READY",
          warning: "Recurso no aplicable al Nuevo Testamento: la Septuaginta LXX solo cubre libros del Antiguo Testamento.",
          elapsedMs: Math.round(performance.now() - st0),
        }));
        emit(false);
        return;
      }

      if (spec.sectionId === "pilot_translations" && BibleBookRegistry.entry(q.bookId)?.testament === "NT") {
        this._sections.set(spec.sectionId, createPassageSection({
          ...spec,
          items: [],
          totalCount: 0,
          completeness: "NOT_APPLICABLE",
          availability: "READY",
          warning: "Recurso no aplicable al Nuevo Testamento: Traducciones originales (piloto) cubre únicamente 6 libros del Antiguo Testamento (Génesis–Josué).",
          elapsedMs: Math.round(performance.now() - st0),
        }));
        emit(false);
        return;
      }

      const prov = this.providers[spec.domain];
      if (!prov) {
        this._sections.set(spec.sectionId, createPassageSection({ ...spec, items: [], totalCount: 0, completeness: "INDEX_MISSING", availability: "INDEX_MISSING", warning: "Proveedor no disponible." }));
        emit(false);
        return;
      }
      const avail = prov.availability?.() || "READY";
      if (avail === "REQUIRES_UNLOCK" && !q.includePrivate) {
        this._sections.set(spec.sectionId, createPassageSection({ ...spec, items: [], totalCount: 0, completeness: "REQUIRES_UNLOCK", availability: avail, warning: "Acceso privado cerrado." }));
        emit(false);
        return;
      }
      const baseSq = {
        queryId: qid,
        rawText: q.rawInput,
        normalizedText: q.rawInput.toLowerCase(),
        modes: ["BIBLE_REF"],
        parsedTokens: [],
        bibleRefs: [{ bookId: q.bookId, canonicalName: q.canonicalBookName, chapter: q.chapterStart, verseStart: q.verseStart, verseEnd: q.verseEnd, endChapter: q.chapterEnd !== q.chapterStart ? q.chapterEnd : null, raw: q.rawInput }],
        strongCodes: [],
        morphTerms: [],
        filters: {},
        limitPerProvider: 500,
        requireCompleteForBoolean: false,
      };
      const buildSectionFromBatch = (targetSpec, batch, elapsed) => {
        const hits = (batch?.hits || []).filter((h) => {
          if (targetSpec.sectionId === "comments_exact") return !/guzik/i.test(h.sourceLabel || "");
          if (targetSpec.sectionId === "comments_chapter") return /guzik/i.test(h.sourceLabel || "");
          return true;
        });
        const items = hits.map((h) => createPassageItem({
          itemId: `pg:${targetSpec.sectionId}:${h.hitId}`,
          sectionId: targetSpec.sectionId,
          domain: h.domain,
          relationType: targetSpec.relationType,
          anchorPrecision: targetSpec.sectionId === "comments_chapter"
            ? AnchorPrecision.CHAPTER_GROUPED
            : targetSpec.sectionId === "dictionary" || targetSpec.sectionId === "documents_history"
              ? AnchorPrecision.OUTGOING_LINK
              : targetSpec.sectionId === "research_sn"
                ? AnchorPrecision.THEMATIC_CONNECTION
                : AnchorPrecision.EXACT_VERSE,
          sourceLabel: h.sourceLabel,
          title: h.title,
          snippet: h.snippet,
          matchedRangeLabel: h.canonicalRef || rangeLabel,
          scopeNote: targetSpec.sectionId === "comments_chapter"
            ? "Anclaje de capítulo completo"
            : targetSpec.sectionId === "documents_history"
              ? "Mención documental"
              : targetSpec.sectionId === "research_sn"
                ? "Conexión temática documentada"
                : null,
          provenance: (h.matchReasons || []).join(","),
          evidenceRef: h.hitId,
          strongCodes: h.strongCodes || [],
          langTag: h.langTag || "es",
          isPrivate: Boolean(h.isPrivate),
          target: h.target || {},
        }));
        this._fullItems.set(targetSpec.sectionId, items);
        const page = items.slice(0, DEFAULT_PAGE_SIZE);
        const completeness = batch?.completeness || "COMPLETE";
        const defaultWarn =
          completeness === "INDEX_MISSING"
            ? `Recurso no instalado en este navegador: ${targetSpec.title}.`
            : completeness === "REQUIRES_UNLOCK"
              ? `Acceso privado cerrado: desbloquea la biblioteca para consultar ${targetSpec.title}.`
              : completeness === "ERROR"
                ? `Error de recuperación en ${targetSpec.title}.`
                : null;
        this._sections.set(targetSpec.sectionId, createPassageSection({
          ...targetSpec,
          items: page,
          totalCount: items.length,
          loadedCount: page.length,
          completeness,
          availability: completeness === "INDEX_MISSING" ? "INDEX_MISSING" : avail,
          elapsedMs: Math.round(elapsed),
          warning: batch?.warnings?.[0] || batch?.warning || defaultWarn,
        }));
      };
      const execComplete = async (targetSpecs) => {
        let batch = await prov.execute(baseSq, ac.signal);
        let slices = 0;
        while (
          !ac.signal.aborted &&
          batch?.completeness === "PENDING_SCAN" &&
          (batch.pendingUnits || 0) > 0 &&
          slices < 12
        ) {
          slices++;
          const elapsedSoFar = performance.now() - st0;
          for (const ts of targetSpecs) buildSectionFromBatch(ts, batch, elapsedSoFar);
          emit(false);
          batch = await prov.execute({ ...baseSq, resume: true }, ac.signal);
        }
        return batch;
      };
      try {
        const groupedSpecs = Array.isArray(spec.groupedSpecs) ? spec.groupedSpecs : [spec];
        const batch = await execComplete(groupedSpecs);
        const elapsed = performance.now() - st0;
        for (const ts of groupedSpecs) buildSectionFromBatch(ts, batch, elapsed);
      } catch (err) {
        const groupedSpecs = Array.isArray(spec.groupedSpecs) ? spec.groupedSpecs : [spec];
        for (const ts of groupedSpecs) {
          this._sections.set(ts.sectionId, createPassageSection({
            ...ts,
            items: [],
            totalCount: 0,
            completeness: "ERROR",
            availability: avail,
            elapsedMs: Math.round(performance.now() - st0),
            warning: err?.message || `Error al consultar ${ts.title}.`,
          }));
        }
      }
      emit(false);
    };

    const p1Raw = specs.filter((s) => s.priority === 1);
    const p1Jobs = [];
    const studyExact = p1Raw.find((s) => s.sectionId === "comments_exact");
    const studyChapter = p1Raw.find((s) => s.sectionId === "comments_chapter");
    for (const s of p1Raw) {
      if (studyExact && studyChapter && s.sectionId === "comments_chapter") continue;
      if (studyExact && studyChapter && s.sectionId === "comments_exact") {
        // Evita carrera sobre el cursor compartido de STUDY_COMMENTS y duplica menos lecturas.
        p1Jobs.push({ ...s, groupedSpecs: [studyExact, studyChapter] });
      } else {
        p1Jobs.push(s);
      }
    }
    const p2 = specs.filter((s) => s.priority !== 1);
    await Promise.all(p1Jobs.map((s) => runSpec(s).catch(() => {})));
    // P2 (incluye strong_lexicon) corre tras P1 para reutilizar sin descifrado extra los Strong/tokens ya recuperados
    await Promise.all(p2.map((s) => runSpec(s).catch(() => {})));
    emit(true);
    return q;
  }
}
