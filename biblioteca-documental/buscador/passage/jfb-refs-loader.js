// SN-INV-05.02 · Cargador unificado de referencias editoriales explícitas (JFB salientes+entrantes, Guzik, Expositor).
// Reutiliza `sn-bda-estudio-privado-v1` (descifrado en memoria, cero duplicación) + índice cifrado `jfb-refs-v1`.
import { idbGetReadOnly } from "../providers/private-content-providers.js?v=0306-4";
const safeUint8 = (v) => (v instanceof Uint8Array ? v : v instanceof ArrayBuffer ? new Uint8Array(v) : null);
import {
  AnchorPrecision,
  BibleBookRegistry,
  LinkRelationType,
  createPassageItem,
} from "./passage-contracts.js?v=0306-1";
import {
  buildJfbRefsIndex,
  extractJfbOutboundRefs,
  jfbLocMatchesPassage,
  loadEncryptedJfbRefs,
  lookupJfbInboundRefs,
  parseRefLyTarget,
  saveEncryptedJfbRefs,
} from "./jfb-refs-index.js?v=0502-1";

export function createEditorialRefsLoader(bridge) {
  let cachedRows = null;
  let cachedIndex = null;
  let inflight = null;

  async function ensureJfbCatalogAndIndex() {
    if (cachedRows && cachedIndex) return { rows: cachedRows, index: cachedIndex };
    if (inflight) return inflight;
    inflight = (async () => {
      const key = bridge?.docsVault?.sessionKey?.();
      const P = globalThis.SNBDA08Private;
      const C = globalThis.SNBDA08Cache;
      if (!key || !P) return null;
      const colBytes = safeUint8(await idbGetReadOnly("sn-bda-estudio-privado-v1", "data", "collection"));
      if (!colBytes) return null;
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
      if (!Array.isArray(rows) || !rows.length) return null;
      let index = await loadEncryptedJfbRefs(key).catch(() => null);
      if (!index || index.rowCount !== rows.length) {
        index = buildJfbRefsIndex(rows);
        saveEncryptedJfbRefs(key, index).catch(() => {});
      }
      cachedRows = rows;
      cachedIndex = index;
      return { rows, index };
    })();
    try {
      return await inflight;
    } finally {
      inflight = null;
    }
  }

  function clear() {
    cachedRows = null;
    cachedIndex = null;
    inflight = null;
  }

  bridge?.onLock?.(clear);

  async function loadEditorialRefs(query, signal) {
    if (signal?.aborted) return [];
    if (!bridge?.isDocsUnlocked?.()) return [];
    const bundle = await ensureJfbCatalogAndIndex();
    if (!bundle) return [];
    const { rows, index } = bundle;
    const items = [];
    const rangeLabel = `${query.canonicalBookName} ${query.chapterStart}${query.verseStart != null ? ":" + query.verseStart : ""}`;

    // 1. Referencias salientes (→) registradas en JFB para este pasaje
    const outbound = extractJfbOutboundRefs(rows, query, 200);
    for (const o of outbound) {
      if (signal?.aborted) return items;
      items.push(createPassageItem({
        itemId: `xref:jfb:out:${o.rowIndex}:${o.usfm}.${o.c1}.${o.v1}`,
        sectionId: "editorial_refs",
        domain: "STUDY_COMMENTS",
        relationType: LinkRelationType.DIRECT,
        anchorPrecision: AnchorPrecision.OUTGOING_LINK,
        sourceLabel: "JFB · Saliente (→)",
        editionOrWork: "JFB",
        title: `→ ${o.toLabel}`,
        snippet: `Desde ${o.fromLabel}${o.linkText ? " · «" + o.linkText + "»" : ""}`,
        matchedRangeLabel: o.fromLabel,
        scopeNote: "Referencia editorial saliente",
        provenance: "jfb_outbound",
        isPrivate: true,
        target: {
          domain: "BIBLE",
          bookId: o.usfm,
          chapter: o.c1,
          verseStart: o.v1,
          toBookId: o.usfm,
          toChapter: o.c1,
          toVerseStart: o.v1,
          toLabel: o.toLabel,
          originWork: "jfb",
          originRowIndex: o.rowIndex,
        },
      }));
    }

    // 2. Referencias entrantes (←) desde otros bloques JFB hacia este pasaje (vía `jfb-refs-v1` O(capítulo))
    const inbound = lookupJfbInboundRefs(index, query);
    for (const ri of inbound.rowIndexes) {
      if (signal?.aborted) return items;
      const rec = rows[ri];
      if (!rec || jfbLocMatchesPassage(rec.loc, query)) continue;
      const b = rec.loc?.book ? BibleBookRegistry.entry(rec.loc.book) : null;
      const fromLabel = b
        ? `${b.nameEs} ${rec.loc.chapter}${rec.loc.first ? ":" + rec.loc.first : ""}${rec.loc.last && rec.loc.last !== rec.loc.first ? "–" + rec.loc.last : ""}`
        : `JFB · bloque #${ri}`;
      const excerpt = String(rec.text || "").replace(/\s+/g, " ").trim().slice(0, 180);
      items.push(createPassageItem({
        itemId: `xref:jfb:in:${ri}`,
        sectionId: "editorial_refs",
        domain: "STUDY_COMMENTS",
        relationType: LinkRelationType.DIRECT,
        anchorPrecision: AnchorPrecision.OUTGOING_LINK,
        sourceLabel: "JFB · Entrante (←)",
        editionOrWork: "JFB",
        title: `← ${fromLabel}`,
        snippet: excerpt ? `${excerpt}…` : `Comentario JFB que remite a ${rangeLabel}.`,
        matchedRangeLabel: fromLabel,
        scopeNote: "Referencia editorial entrante (jfb-refs-v1)",
        provenance: "jfb_inbound",
        isPrivate: true,
        target: {
          domain: "STUDY_COMMENTS",
          resourceId: `jfb:${ri}`,
          bookId: b?.usfm || null,
          chapter: rec.loc?.chapter || null,
          verseStart: rec.loc?.first ? parseInt(rec.loc.first, 10) : null,
          toLabel: fromLabel,
        },
      }));
    }

    // 3. Guzik y Expositor (referencias salientes del capítulo activo cuando están en caché del lector)
    try {
      const gzKey = "guzik";
      const exKey = "expositor";
      for (const [work, label, fn] of [
        [gzKey, "David Guzik · Saliente (→)", globalThis.SNGuzikPrivado?.loadChapter],
        [exKey, "Expositor · Saliente (→)", globalThis.SNExpositorPrivado?.loadChapter],
      ]) {
        if (typeof fn !== "function") continue;
        const chData = await fn(query.bookId, query.chapterStart).catch(() => null);
        const refs = chData?.references || chData?.refs || [];
        for (const r of refs.slice(0, 40)) {
          const parsed = parseRefLyTarget(r?.href || "");
          if (parsed.status !== "ok") continue;
          const lbl = parsed.v1 === parsed.v2 ? `${parsed.bookName} ${parsed.c1}:${parsed.v1}` : `${parsed.bookName} ${parsed.c1}:${parsed.v1}–${parsed.v2}`;
          items.push(createPassageItem({
            itemId: `xref:${work}:out:${parsed.usfm}.${parsed.c1}.${parsed.v1}`,
            sectionId: "editorial_refs",
            domain: "STUDY_COMMENTS",
            relationType: LinkRelationType.DIRECT,
            anchorPrecision: AnchorPrecision.OUTGOING_LINK,
            sourceLabel: label,
            editionOrWork: work,
            title: `→ ${lbl}`,
            snippet: r?.label ? `«${r.label}»` : `Referencia desde ${query.canonicalBookName} ${query.chapterStart}.`,
            matchedRangeLabel: `${query.canonicalBookName} ${query.chapterStart}`,
            scopeNote: "Referencia editorial saliente",
            provenance: `${work}_outbound`,
            isPrivate: true,
            target: { domain: "BIBLE", bookId: parsed.usfm, chapter: parsed.c1, verseStart: parsed.v1, toLabel: lbl },
          }));
        }
      }
    } catch {
      // Módulos opcionales de capítulo no cargados en esta página
    }

    return items;
  }

  return { loadEditorialRefs, ensureJfbCatalogAndIndex, clear };
}
