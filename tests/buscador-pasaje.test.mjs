// SN-INV-03.03 · Pruebas unitarias de contratos, normalización unificada y rangos bíblicos (SN Web).
import assert from "node:assert/strict";
import test from "node:test";
import {
  BibleBookRegistry,
  LinkRelationType,
  PassageScope,
  createPassageItem,
  createPassageQuery,
  createPassageReturnAnchor,
  createPassageSection,
  createVersificationNote,
  parsePassageReference,
  refIntersectsPassage,
} from "../biblioteca-documental/buscador/passage/passage-contracts.js";

test("BibleBookRegistry normaliza los 66 libros entre USFM, STEP, ref.ly y abreviaturas ES", () => {
  assert.equal(BibleBookRegistry.BOOKS.length, 66);
  const cases = [
    ["GEN", "GEN"], ["Gen", "GEN"], ["Ge", "GEN"], ["Gn", "GEN"], ["Génesis", "GEN"],
    ["LEV", "LEV"], ["Lev", "LEV"], ["Le", "LEV"], ["Lv", "LEV"], ["Levítico", "LEV"],
    ["1CO", "1CO"], ["1Co", "1CO"], ["1 Co", "1CO"], ["1 Cor", "1CO"], ["1 Corintios", "1CO"],
    ["GAL", "GAL"], ["Ga", "GAL"], ["Gá", "GAL"], ["Gálatas", "GAL"],
    ["PSA", "PSA"], ["Ps", "PSA"], ["Sal", "PSA"], ["Salmos", "PSA"],
    ["JDG", "JDG"], ["Jdg", "JDG"], ["Jue", "JDG"],
    ["JAS", "JAS"], ["Jas", "JAS"], ["Stg", "JAS"],
    ["ACT", "ACT"], ["Ac", "ACT"], ["Hch", "ACT"],
    ["PHP", "PHP"], ["Php", "PHP"], ["Flp", "PHP"],
    ["PHM", "PHM"], ["Phm", "PHM"], ["Flm", "PHM"],
    ["REV", "REV"], ["Re", "REV"], ["Ap", "REV"], ["Apocalipsis", "REV"],
    ["SNG", "SNG"], ["So", "SNG"], ["Cantar de los Cantares", "SNG"],
    ["EZK", "EZK"], ["Eze", "EZK"], ["Ez", "EZK"],
    ["OBA", "OBA"], ["Ob", "OBA"], ["Abd", "OBA"],
  ];
  for (const [raw, want] of cases) {
    assert.equal(BibleBookRegistry.normalize(raw), want, `Alias inesperado: ${raw}`);
  }
  assert.equal(BibleBookRegistry.normalize("XYZ"), null);
  assert.equal(BibleBookRegistry.normalize("GenX"), null);
  assert.equal(BibleBookRegistry.normalize(""), null);
});

test("parsePassageReference resuelve los 5 pasajes obligatorios, intercapítulo, capítulo completo y ref.ly", () => {
  const g = parsePassageReference("GEN.1.1-3");
  assert.equal(g.bookId, "GEN");
  assert.equal(g.scope, PassageScope.VERSE_RANGE);
  assert.equal(g.chapterStart, 1);
  assert.equal(g.verseStart, 1);
  assert.equal(g.verseEnd, 3);

  const i = parsePassageReference("Isaías 7:14");
  assert.equal(i.bookId, "ISA");
  assert.equal(i.scope, PassageScope.SINGLE_VERSE);
  assert.equal(i.chapterStart, 7);
  assert.equal(i.verseStart, 14);

  const r = parsePassageReference("https://ref.ly/Ro8.28");
  assert.equal(r.bookId, "ROM");
  assert.equal(r.chapterStart, 8);
  assert.equal(r.verseStart, 28);

  const c = parsePassageReference("1 Co 12:4–11");
  assert.equal(c.bookId, "1CO");
  assert.equal(c.scope, PassageScope.VERSE_RANGE);
  assert.equal(c.verseStart, 4);
  assert.equal(c.verseEnd, 11);

  const ap = parsePassageReference("Ap 22:18-19");
  assert.equal(ap.bookId, "REV");
  assert.equal(ap.verseStart, 18);
  assert.equal(ap.verseEnd, 19);

  const cross = parsePassageReference("Mateo 9:35-10:5");
  assert.equal(cross.bookId, "MAT");
  assert.equal(cross.scope, PassageScope.CROSS_CHAPTER_RANGE);
  assert.equal(cross.chapterStart, 9);
  assert.equal(cross.verseStart, 35);
  assert.equal(cross.chapterEnd, 10);
  assert.equal(cross.verseEnd, 5);

  const fullCh = parsePassageReference("Salmos 119");
  assert.equal(fullCh.bookId, "PSA");
  assert.equal(fullCh.scope, PassageScope.FULL_CHAPTER);
  assert.equal(fullCh.verseStart, null);
  assert.equal(fullCh.verseEnd, null);

  const singleCh = parsePassageReference("ref.ly/Ob5");
  assert.equal(singleCh.bookId, "OBA");
  assert.equal(singleCh.chapterStart, 1);
  assert.equal(singleCh.verseStart, 5);
});

test("refIntersectsPassage normaliza códigos españoles y descarta falsos positivos de libro completo", () => {
  const ref = { bookId: "1CO", chapter: 12, verseStart: 4, verseEnd: 11 };
  assert.equal(refIntersectsPassage(ref, "1 Co", 12, 5, 12, 5), true);
  assert.equal(refIntersectsPassage(ref, "1 Co", 12, 1, 12, 3), false);
  assert.equal(refIntersectsPassage(ref, "1 Co", 13, 1, 13, 13), false);
  assert.equal(refIntersectsPassage(ref, "1CO", 11, 30, 12, 4), true);

  const cross = { bookId: "MAT", chapter: 9, verseStart: 35, endChapter: 10, verseEnd: 5 };
  assert.equal(refIntersectsPassage(cross, "Mt", 9, 36, 9, 36), true);
  assert.equal(refIntersectsPassage(cross, "Mt", 10, 1, 10, 1), true);
  assert.equal(refIntersectsPassage(cross, "Mt", 10, 6, 10, 6), false);

  const chRef = { bookId: "PSA", chapter: 119, verseStart: null, verseEnd: null };
  assert.equal(refIntersectsPassage(chRef, "Sal", 119, 176, 119, 176), true);
  assert.equal(refIntersectsPassage(chRef, "Sal", 120, 1, 120, 1), false);
});

test("Contratos congelados de Passage* preservan separación DIRECT / INDIRECT / THEMATIC_DOCUMENTED", () => {
  const q = createPassageQuery({ rawInput: "Génesis 1:1-3", bookId: "GEN", chapterStart: 1, verseStart: 1, verseEnd: 3 });
  const v = createVersificationNote({ editionId: "LBLA", coordinate: "GEN.1.3", status: "EXACTA", messageEs: "Coincidencia exacta." });
  const item = createPassageItem({
    itemId: "res-map:SN-001-R01",
    sectionId: "research_sn",
    domain: "RESEARCH",
    relationType: LinkRelationType.THEMATIC_DOCUMENTED,
    anchorPrecision: "THEMATIC_CONNECTION",
    sourceLabel: "Mapa bíblico · SN-001",
    title: "Lv 19:28 → ...",
    snippet: "Conexión documentada",
    matchedRangeLabel: "Levítico 19:28",
    provenance: "references_map:SN-001-R01",
    versificationNotes: [v],
  });
  const sec = createPassageSection({
    sectionId: "research_sn",
    title: "Investigaciones SN",
    domain: "RESEARCH",
    relationType: LinkRelationType.THEMATIC_DOCUMENTED,
    order: 11,
    items: [item],
    totalCount: 1,
  });
  const anchor = createPassageReturnAnchor({ query: q, activeSectionId: "research_sn", expandedSectionIds: ["bibles"], scrollOffset: 240 });
  assert.equal(sec.relationType, LinkRelationType.THEMATIC_DOCUMENTED);
  assert.equal(sec.hasMore, false);
  assert.equal(anchor.scrollOffset, 240);
  assert.equal(Object.isFrozen(sec), true);
});
