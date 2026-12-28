// SN-INV-05.02 · Definición canónica de las 4 capas de referencias cruzadas e intertextualidad.
// Evita mezclar citas editoriales, conexiones SN-research, asociaciones indirectas y paralelos textuales.
export const CrossRefLayer = Object.freeze({
  EDITORIAL: "editorial",
  RESEARCH_MAP: "research_map",
  INDIRECT_CONTEXT: "indirect_context",
  TEXTUAL_PARALLEL: "textual_parallel",
});

export const CROSS_REF_LAYERS = Object.freeze([
  {
    id: CrossRefLayer.EDITORIAL,
    title: "1 · Referencias editoriales explícitas (JFB, Guzik, Expositor)",
    sectionIds: ["editorial_refs"],
    note: "Enlaces documentados por comentaristas bíblicos: salientes (→ desde este pasaje) y entrantes (← otros comentarios JFB que remiten aquí).",
  },
  {
    id: CrossRefLayer.RESEARCH_MAP,
    title: "2 · Conexiones documentadas SN-research (mapa bíblico)",
    sectionIds: ["research_sn"],
    note: "Arcos curados en las investigaciones SN (SN-001..SN-009), conservando tipo (directa/indirecta), estado, naturaleza, respaldo y límite interpretativo.",
  },
  {
    id: CrossRefLayer.INDIRECT_CONTEXT,
    title: "3 · Vínculos indirectos y contexto",
    sectionIds: ["dictionary", "documents_history", "strong_lexicon"],
    note: "Diccionario bíblico (ref.ly), Documentos bíblicos, Historia de la fe y remisiones léxicas Strong.",
  },
  {
    id: CrossRefLayer.TEXTUAL_PARALLEL,
    title: "4 · Paralelos textuales documentales",
    sectionIds: ["lxx", "pilot_translations"],
    note: "Paralelos LXX ↔ TM documentales (no implican equivalencia íntegra). Paralelos sinópticos, armonías Samuel–Reyes–Crónicas y tabla explícita AT→NT: sin corpus estructurado autorizado.",
  },
]);

export const CROSS_REF_SECTION_IDS = Object.freeze(
  CROSS_REF_LAYERS.flatMap((l) => l.sectionIds)
);
