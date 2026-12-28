// SN-INV-03.04 · Adaptador ES Module de `step-coordinates.js` / `step-coordinates-data.js` (0 B extra en Web).
// Clasifica diferencias de versificación como EXACTA, AGRUPADA, MULTIPLE, AUSENTE, LIBRO_AUSENTE o MARCADA_REVISION.
import {
  BibleBookRegistry,
  VersificationStatus,
  createVersificationNote,
} from "./passage-contracts.js?v=0306-1";

export function isMarkedStepReference(coord, stepData = globalThis.SNBDAStepCoordinates) {
  const marked = stepData?.markedReferences;
  if (!Array.isArray(marked) || !coord) return false;
  if (marked.includes(coord)) return true;
  const parts = String(coord).split(".");
  if (parts.length < 3) return false;
  const usfm = BibleBookRegistry.normalize(parts[0]);
  if (!usfm) return false;
  return marked.some((mk) => {
    const base = String(mk).split("(")[0];
    const mp = base.split(".");
    return mp.length >= 3 && BibleBookRegistry.normalize(mp[0]) === usfm && mp[1] === parts[1] && mp[2] === parts[2];
  });
}

export function checkPassageVersification(passageQuery, editionId, bookIndex, stepData = globalThis.SNBDAStepCoordinates) {
  const revision = stepData?.revision || null;
  const notes = [];
  if (!passageQuery) return notes;
  if (!bookIndex) {
    notes.push(createVersificationNote({
      editionId,
      coordinate: `${passageQuery.bookId}.${passageQuery.chapterStart}`,
      status: VersificationStatus.LIBRO_AUSENTE,
      mappingState: "sin_correspondencia_documentada",
      messageEs: `El libro no está presente en ${editionId}.`,
      sourceRevision: revision,
    }));
    return notes;
  }
  const checker = globalThis.SNBDAStepCheck;
  for (let ch = passageQuery.chapterStart; ch <= passageQuery.chapterEnd; ch++) {
    const chMap = checker?.chapterMap ? checker.chapterMap(bookIndex, passageQuery.bookId, String(ch)) : null;
    const stepVerses = stepData?.books?.[passageQuery.bookId]?.[String(ch)];
    let verses = [];
    if (passageQuery.verseStart == null) {
      verses = Array.isArray(stepVerses) ? stepVerses : (chMap ? [...chMap.keys()].sort((a, b) => a - b) : []);
    } else {
      const v1 = ch === passageQuery.chapterStart ? passageQuery.verseStart : 1;
      const v2 = ch === passageQuery.chapterEnd ? (passageQuery.verseEnd ?? v1) : (Array.isArray(stepVerses) ? Math.max(...stepVerses) : 200);
      for (let v = v1; v <= v2; v++) verses.push(v);
    }
    for (const v of verses) {
      const coord = `${passageQuery.bookId}.${ch}.${v}`;
      if (isMarkedStepReference(coord, stepData)) {
        notes.push(createVersificationNote({
          editionId,
          coordinate: coord,
          status: VersificationStatus.MARCADA_REVISION,
          mappingState: "indeterminada",
          messageEs: "Referencia marcada para cotejo de versificación entre ediciones.",
          sourceRevision: revision,
        }));
        continue;
      }
      if (checker?.classify && chMap) {
        const res = checker.classify(chMap, v);
        if (res.status === "exacta") continue;
        const labels = (res.locations || []).flatMap((l) => l.labels || []);
        const statusMap = {
          agrupada: VersificationStatus.AGRUPADA,
          multiple: VersificationStatus.MULTIPLE,
          ausente: VersificationStatus.AUSENTE,
          libroAusente: VersificationStatus.LIBRO_AUSENTE,
        };
        notes.push(createVersificationNote({
          editionId,
          coordinate: coord,
          status: statusMap[res.status] || VersificationStatus.AUSENTE,
          nativeLabels: labels,
          occurrence: res.locations?.[0]?.occurrence ?? 1,
          mappingState: res.status === "ausente" ? "indeterminada" : "candidata",
          messageEs: res.status === "agrupada"
            ? `Agrupado bajo ${labels.join(", ")} en ${editionId}.`
            : res.status === "multiple"
              ? `Aparece en ${res.locations.length} segmentos físicos en ${editionId}.`
              : `Versículo no localizado con etiqueta propia en ${editionId}.`,
          sourceRevision: revision,
        }));
      }
    }
  }
  return notes;
}
