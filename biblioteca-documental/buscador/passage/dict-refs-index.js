// SN-INV-03.04 · Índice inverso compacto cifrado `dict-refs-v1` (`ref.ly → entryId`) para SN Web.
// Almacena únicamente enteros `[v1, v2, entryId]` agrupados por capítulo (`BOOK.CH`), sin duplicar textos.
// Persistencia opcional AES-GCM + gzip mediante `encrypted-index.js` (presupuesto <= 0,5 MiB).
import { deleteEncryptedIndex, readEncryptedIndex, writeEncryptedIndex } from "../core/encrypted-index.js?v=0306-1";
import { BibleBookRegistry } from "./passage-contracts.js?v=0306-1";

export const DICT_REFS_INDEX_NAME = "dict-refs-v2";
export const LEGACY_DICT_REFS_INDEX_NAME = "dict-refs-v1";
export const MAX_DICT_REFS_BYTES = 512 * 1024; // 0,5 MiB

const REF_LY_HREF_RE = /ref\.ly\/([1-3]?[A-Za-z]+)([0-9][^?#]*)/i;
const SINGLE_VER_RANGE_RE = /^(\d+)(?:\.(\d+)[a-z]?(?:[-–](\d+)[a-z]?)?)?$/;
const CHAPTER_RANGE_RE = /^(\d+)[-–](\d+)$/;
const CROSS_CHAPTER_RE = /^(\d+)\.(\d+)[a-z]?[-–](\d+)\.(\d+)[a-z]?$/;
const SINGLE_CH_VERSE_RE = /^(\d+)[a-z]?(?:[-–](\d+)[a-z]?)?$/;

export function buildDictRefsIndex(records) {
  const byChapter = Object.create(null);
  let linkedPairs = 0;
  let outsideCanon = 0;
  let unsupported = 0;

  const pushEntry = (seen, usfm, ch, v1, v2, ei) => {
    const dedup = `${usfm}.${ch}.${v1}-${v2}`;
    if (seen.has(dedup)) return;
    seen.add(dedup);
    const ck = `${usfm}.${ch}`;
    (byChapter[ck] ||= []).push([v1, v2, ei]);
    linkedPairs++;
  };

  for (let ei = 0; ei < (records?.length || 0); ei++) {
    const rec = records[ei];
    const seen = new Set();
    for (const block of rec?.blocks || []) {
      for (const link of block?.links || []) {
        const href = String(link?.href || "").trim();
        if (!/ref\.ly\//i.test(href)) continue;
        const m = REF_LY_HREF_RE.exec(href);
        if (!m) { unsupported++; continue; }
        const book = BibleBookRegistry.entry(m[1]);
        if (!book) { outsideCanon++; continue; }
        const rawPart = m[2];
        const sv = SINGLE_VER_RANGE_RE.exec(rawPart);
        const cr = !sv ? CHAPTER_RANGE_RE.exec(rawPart) : null;
        const xcr = !sv && !cr ? CROSS_CHAPTER_RE.exec(rawPart) : null;
        const scv = !sv && !cr && !xcr && book.singleChapter ? SINGLE_CH_VERSE_RE.exec(rawPart) : null;

        if (sv) {
          const n1 = Number(sv[1]);
          if (book.singleChapter && !sv[2]) {
            pushEntry(seen, book.usfm, 1, n1, n1, ei);
          } else {
            const v1 = sv[2] ? Number(sv[2]) : 0;
            const v2 = sv[3] ? Number(sv[3]) : v1;
            if (n1 < 1 || (v2 > 0 && v2 < v1)) { unsupported++; continue; }
            pushEntry(seen, book.usfm, n1, v1, v2, ei);
          }
        } else if (scv) {
          const v1 = Number(scv[1]);
          const v2 = scv[2] ? Number(scv[2]) : v1;
          if (v1 < 1 || v2 < v1) { unsupported++; continue; }
          pushEntry(seen, book.usfm, 1, v1, v2, ei);
        } else if (cr && !book.singleChapter) {
          const c1 = Number(cr[1]);
          const c2 = Number(cr[2]);
          if (c1 < 1 || c2 < c1 || c2 > 150) { unsupported++; continue; }
          for (let ch = c1; ch <= c2; ch++) pushEntry(seen, book.usfm, ch, 0, 0, ei);
        } else if (xcr) {
          const c1 = Number(xcr[1]);
          const v1 = Number(xcr[2]);
          const c2 = Number(xcr[3]);
          const v2 = Number(xcr[4]);
          if (c1 < 1 || c2 <= c1 || c2 > 150 || v1 < 1 || v2 < 1) { unsupported++; continue; }
          pushEntry(seen, book.usfm, c1, v1, 999, ei);
          for (let ch = c1 + 1; ch < c2; ch++) pushEntry(seen, book.usfm, ch, 0, 0, ei);
          pushEntry(seen, book.usfm, c2, 1, v2, ei);
        } else {
          unsupported++;
        }
      }
    }
  }

  return {
    schema: DICT_REFS_INDEX_NAME,
    entryCount: records?.length || 0,
    linkedPairs,
    chapterCount: Object.keys(byChapter).length,
    outsideCanon,
    unsupported,
    byChapter,
  };
}

export function lookupDictRefs(index, passageQuery) {
  if (!index?.byChapter || !passageQuery?.bookId) {
    return { hits: [], uniqueEntryIds: [], outsideCanon: index?.outsideCanon || 0, unsupported: index?.unsupported || 0 };
  }
  const c1 = Number(passageQuery.chapterStart ?? passageQuery.chapter);
  const c2 = Number(passageQuery.chapterEnd ?? passageQuery.endChapter ?? c1);
  const vStart = passageQuery.verseStart == null ? null : Number(passageQuery.verseStart);
  const vEnd = vStart == null ? null : Number(passageQuery.verseEnd ?? vStart);

  const hits = [];
  const seen = new Set();
  for (let ch = c1; ch <= c2; ch++) {
    const rows = index.byChapter[`${passageQuery.bookId}.${ch}`];
    if (!rows) continue;
    for (const [tv1, tv2, entryId] of rows) {
      const match = vStart == null || tv1 === 0 || (
        tv1 <= (ch === c2 ? vEnd : 9999) &&
        tv2 >= (ch === c1 ? vStart : 1)
      );
      if (match) {
        hits.push({ entryId, verseStart: tv1, verseEnd: tv2 });
        seen.add(entryId);
      }
    }
  }
  return {
    hits,
    uniqueEntryIds: [...seen],
    outsideCanon: index.outsideCanon || 0,
    unsupported: index.unsupported || 0,
  };
}

export async function loadEncryptedDictRefs(cryptoKey) {
  if (!cryptoKey) return null;
  try { await deleteEncryptedIndex?.(LEGACY_DICT_REFS_INDEX_NAME); } catch {}
  const idx = await readEncryptedIndex(cryptoKey, DICT_REFS_INDEX_NAME);
  return idx?.schema === DICT_REFS_INDEX_NAME && idx?.byChapter ? idx : null;
}

export async function saveEncryptedDictRefs(cryptoKey, index) {
  if (!cryptoKey || !index?.byChapter) return { ok: false, reason: "missing-input" };
  return writeEncryptedIndex(cryptoKey, DICT_REFS_INDEX_NAME, index);
}
