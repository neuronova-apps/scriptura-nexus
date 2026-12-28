// SN-INV-05.02 · Índice inverso compacto cifrado `jfb-refs-v1` (ref.ly → rowIndex de JFB).
// Autorizado tras medición real: escanear 4.262 bloques (16,6 MiB) sin índice supera 530 ms en PC
// (>1.500 ms en móvil/descifrado). Comprimido ocupa ~220 KiB (<= 0,5 MiB), sin SQLite ni duplicación.
import { deleteEncryptedIndex, readEncryptedIndex, writeEncryptedIndex } from "../core/encrypted-index.js?v=0306-1";
import { BibleBookRegistry } from "./passage-contracts.js?v=0306-1";

export const JFB_REFS_INDEX_NAME = "jfb-refs-v1";
export const MAX_JFB_REFS_BYTES = 512 * 1024; // 0,5 MiB

const REF_LY_HREF_RE = /ref\.ly\/([1-3]?[A-Za-z]+)([0-9][^?#]*)/i;
const SINGLE_VER_RANGE_RE = /^(\d+)(?:\.(\d+)[a-z]?(?:[-–](\d+)[a-z]?)?)?$/;
const CROSS_CHAPTER_RE = /^(\d+)\.(\d+)[a-z]?[-–](\d+)\.(\d+)[a-z]?$/;
const SINGLE_CH_VERSE_RE = /^(\d+)[a-z]?(?:[-–](\d+)[a-z]?)?$/;

export function parseRefLyTarget(href) {
  const s = String(href || "").trim();
  if (!/ref\.ly\//i.test(s)) return { status: "unsupported" };
  const m = REF_LY_HREF_RE.exec(s);
  if (!m) return { status: "unsupported" };
  const book = BibleBookRegistry.entry(m[1]);
  if (!book) return { status: "outside_canon" };
  const part = m[2];
  const sv = SINGLE_VER_RANGE_RE.exec(part);
  if (sv) {
    const ch = Number(sv[1]);
    if (book.singleChapter && !sv[2]) {
      return { status: "ok", usfm: book.usfm, bookName: book.nameEs, c1: 1, v1: ch, c2: 1, v2: ch };
    }
    const v1 = sv[2] ? Number(sv[2]) : 1;
    const v2 = sv[3] ? Number(sv[3]) : (sv[2] ? v1 : 999);
    if (ch < 1 || v1 < 1 || v2 < v1) return { status: "unsupported" };
    return { status: "ok", usfm: book.usfm, bookName: book.nameEs, c1: ch, v1, c2: ch, v2 };
  }
  const xc = CROSS_CHAPTER_RE.exec(part);
  if (xc) {
    const c1 = Number(xc[1]), v1 = Number(xc[2]), c2 = Number(xc[3]), v2 = Number(xc[4]);
    if (c1 < 1 || c2 <= c1 || v1 < 1 || v2 < 1) return { status: "unsupported" };
    return { status: "ok", usfm: book.usfm, bookName: book.nameEs, c1, v1, c2, v2 };
  }
  const scv = book.singleChapter ? SINGLE_CH_VERSE_RE.exec(part) : null;
  if (scv) {
    const v1 = Number(scv[1]), v2 = scv[2] ? Number(scv[2]) : v1;
    if (v1 < 1 || v2 < v1) return { status: "unsupported" };
    return { status: "ok", usfm: book.usfm, bookName: book.nameEs, c1: 1, v1, c2: 1, v2 };
  }
  return { status: "unsupported" };
}

export function jfbLocMatchesPassage(loc, q) {
  if (!loc?.book || !q?.bookId) return false;
  const book = BibleBookRegistry.entry(loc.book);
  if (!book || book.usfm !== q.bookId) return false;
  const c1 = Number(loc.chapter) || 1;
  const c2 = Number(loc.endChapter) || c1;
  const qC1 = Number(q.chapterStart ?? q.chapter) || 1;
  const qC2 = Number(q.chapterEnd ?? q.endChapter) || qC1;
  if (c2 < qC1 || c1 > qC2) return false;
  const qV1 = q.verseStart == null ? null : Number(q.verseStart);
  if (qV1 == null) return true;
  const qV2 = Number(q.verseEnd ?? qV1);
  const fNum = loc.first ? parseInt(loc.first, 10) : 1;
  const lNum = loc.last ? parseInt(loc.last, 10) : (loc.first ? fNum : 999);
  for (let ch = Math.max(c1, qC1); ch <= Math.min(c2, qC2); ch++) {
    const e1 = ch === c1 ? fNum : 1;
    const e2 = ch === c2 ? lNum : 999;
    const r1 = ch === qC1 ? qV1 : 1;
    const r2 = ch === qC2 ? qV2 : 999;
    if (e1 <= r2 && e2 >= r1) return true;
  }
  return false;
}

export function buildJfbRefsIndex(records) {
  const byChapter = Object.create(null);
  let totalLinks = 0;
  let linkedPairs = 0;
  let outsideCanon = 0;
  let unsupported = 0;

  for (let ri = 0; ri < (records?.length || 0); ri++) {
    const rec = records[ri];
    const seen = new Set();
    for (const link of rec?.links || []) {
      totalLinks++;
      const parsed = parseRefLyTarget(link?.href);
      if (parsed.status === "outside_canon") { outsideCanon++; continue; }
      if (parsed.status !== "ok") { unsupported++; continue; }
      const push = (ch, v1, v2) => {
        const dedup = `${parsed.usfm}.${ch}.${v1}-${v2}`;
        if (seen.has(dedup)) return;
        seen.add(dedup);
        (byChapter[`${parsed.usfm}.${ch}`] ||= []).push([v1, v2, ri]);
        linkedPairs++;
      };
      if (parsed.c1 === parsed.c2) {
        push(parsed.c1, parsed.v1, parsed.v2);
      } else {
        push(parsed.c1, parsed.v1, 999);
        for (let ch = parsed.c1 + 1; ch < parsed.c2; ch++) push(ch, 1, 999);
        push(parsed.c2, 1, parsed.v2);
      }
    }
  }

  return {
    schema: JFB_REFS_INDEX_NAME,
    rowCount: records?.length || 0,
    totalLinks,
    linkedPairs,
    chapterCount: Object.keys(byChapter).length,
    outsideCanon,
    unsupported,
    byChapter,
  };
}

export function lookupJfbInboundRefs(index, passageQuery) {
  if (!index?.byChapter || !passageQuery?.bookId) {
    return { rowIndexes: [], outsideCanon: index?.outsideCanon || 0, unsupported: index?.unsupported || 0 };
  }
  const c1 = Number(passageQuery.chapterStart ?? passageQuery.chapter) || 1;
  const c2 = Number(passageQuery.chapterEnd ?? passageQuery.endChapter) || c1;
  const vStart = passageQuery.verseStart == null ? null : Number(passageQuery.verseStart);
  const vEnd = vStart == null ? null : Number(passageQuery.verseEnd ?? vStart);
  const seen = new Set();
  for (let ch = c1; ch <= c2; ch++) {
    const rows = index.byChapter[`${passageQuery.bookId}.${ch}`];
    if (!rows) continue;
    for (const [tv1, tv2, ri] of rows) {
      const ok = vStart == null || (
        tv1 <= (ch === c2 ? vEnd : 9999) &&
        tv2 >= (ch === c1 ? vStart : 1)
      );
      if (ok) seen.add(ri);
    }
  }
  return {
    rowIndexes: [...seen],
    outsideCanon: index.outsideCanon || 0,
    unsupported: index.unsupported || 0,
  };
}

export function extractJfbOutboundRefs(records, passageQuery, cap = 200) {
  const out = [];
  const seen = new Set();
  for (let ri = 0; ri < (records?.length || 0) && out.length < cap; ri++) {
    const rec = records[ri];
    if (!jfbLocMatchesPassage(rec?.loc, passageQuery)) continue;
    const fromLabel = `${BibleBookRegistry.entry(rec.loc.book)?.nameEs || rec.loc.book} ${rec.loc.chapter}${rec.loc.first ? ":" + rec.loc.first : ""}${rec.loc.last && rec.loc.last !== rec.loc.first ? "–" + rec.loc.last : ""}`;
    for (const link of rec?.links || []) {
      const parsed = parseRefLyTarget(link?.href);
      if (parsed.status !== "ok") continue;
      // Omitir auto-referencia del mismo pasaje de partida
      if (parsed.usfm === passageQuery.bookId && parsed.c1 === passageQuery.chapterStart && parsed.v1 === passageQuery.verseStart && parsed.c2 === passageQuery.chapterEnd && parsed.v2 === (passageQuery.verseEnd ?? passageQuery.verseStart)) continue;
      const key = `${parsed.usfm}.${parsed.c1}.${parsed.v1}-${parsed.c2}.${parsed.v2}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const toLabel = parsed.c1 === parsed.c2
        ? (parsed.v2 === 999 ? `${parsed.bookName} ${parsed.c1}` : parsed.v1 === parsed.v2 ? `${parsed.bookName} ${parsed.c1}:${parsed.v1}` : `${parsed.bookName} ${parsed.c1}:${parsed.v1}–${parsed.v2}`)
        : `${parsed.bookName} ${parsed.c1}:${parsed.v1}–${parsed.c2}:${parsed.v2}`;
      out.push({ direction: "outbound", rowIndex: ri, fromLabel, toLabel, ...parsed, linkText: String(link?.text || "").trim() });
      if (out.length >= cap) break;
    }
  }
  return out;
}

export async function loadEncryptedJfbRefs(cryptoKey) {
  if (!cryptoKey) return null;
  const idx = await readEncryptedIndex(cryptoKey, JFB_REFS_INDEX_NAME);
  return idx?.schema === JFB_REFS_INDEX_NAME && idx?.byChapter ? idx : null;
}

export async function saveEncryptedJfbRefs(cryptoKey, index) {
  if (!cryptoKey || !index?.byChapter) return { ok: false, reason: "missing-input" };
  return writeEncryptedIndex(cryptoKey, JFB_REFS_INDEX_NAME, index);
}

export async function clearEncryptedJfbRefs() {
  try { await deleteEncryptedIndex?.(JFB_REFS_INDEX_NAME); } catch {}
}
