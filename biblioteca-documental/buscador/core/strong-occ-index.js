// SN-INV-02.07 · Índice compacto cifrado `sn-web-strong-occ-v1` (AES-GCM + gzip, <= 4 MiB).
// Almacena exclusivamente punteros delta `(bookIdx, chapter, verse)` por edición independiente
// sobre `sn-to-04-originales-v1`, sin duplicar textos bíblicos y sin descargas remotas.

import { readEncryptedIndex, writeEncryptedIndex, getEncryptedIndexMeta } from "./encrypted-index.js?v=0209-1";
import { canonicalizeStrongCode } from "./normalizer.js?v=0209-1";

export const STRONG_OCC_INDEX_NAME = "sn-web-strong-occ-v1";
export const STRONG_OCC_SCHEMA_VERSION = 1;
export const ORIGINAL_EDITIONS_ORDER = Object.freeze([
  "TAHOT",
  "HEB_OT_PLUS",
  "GRK_OT_PLUS",
  "TAGNT",
  "GRK_NT_WH_PLUS",
]);

const STRONG_TOKEN_RE = /(?:^|[^A-Za-z0-9])([HG])0*(\d{1,4})([A-Za-z]*)(?=$|[^A-Za-z0-9])/g;

function flatStrList(val) {
  if (val == null) return [];
  if (typeof val === "string") return val.trim() ? [val.trim()] : [];
  if (Array.isArray(val)) return val.flatMap((x) => flatStrList(x));
  return [];
}

/**
 * Extrae códigos Strong exactos preservando variantes con sufijo por separado (`base` vs `extended`).
 * Nunca convierte `G559a` en `G559` ni `G5590` en `G559`.
 */
export function extractTokenStrongCodes(token) {
  const base = new Set();
  const extended = new Set();
  if (!token || typeof token !== "object") return { base, extended };

  const fields = [
    ...flatStrList(token.strong_trad),
    ...flatStrList(token.dStrong),
    ...flatStrList(token.strong_original),
    ...flatStrList(token.strong),
    ...flatStrList(token.strong_orig),
  ];
  if (Array.isArray(token.source_analyses)) {
    for (const a of token.source_analyses) {
      fields.push(...flatStrList(a?.code), ...flatStrList(a?.sourceCode));
    }
  }
  for (const raw of fields) {
    STRONG_TOKEN_RE.lastIndex = 0;
    let m;
    while ((m = STRONG_TOKEN_RE.exec(raw)) !== null) {
      const prefix = m[1].toUpperCase();
      const num = parseInt(m[2], 10);
      if (!num || num <= 0 || num > 9999) continue;
      const suffix = (m[3] || "").toLowerCase();
      if (suffix) {
        extended.add(`${prefix}${num}${suffix}`);
      } else {
        base.add(`${prefix}${num}`);
      }
    }
  }
  return { base, extended };
}

/** Codificación compacta delta de coordenadas `[bookIdx, chapter, verse]`. */
export function packDeltaCoords(coords) {
  if (!coords || !coords.length) return "";
  const sorted = coords
    .slice()
    .sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
  const out = [];
  let pb = 0;
  let pc = 0;
  let pv = 0;
  let hasPrev = false;
  for (const [bi, ch, vs] of sorted) {
    if (hasPrev && bi === pb && ch === pc && vs === pv) continue;
    if (!hasPrev || bi !== pb) {
      out.push(`${hasPrev ? "|" : ""}${bi - pb}:${ch}:${vs}`);
    } else if (ch !== pc) {
      out.push(`;${ch - pc}:${vs}`);
    } else {
      out.push(`,${vs - pv}`);
    }
    pb = bi;
    pc = ch;
    pv = vs;
    hasPrev = true;
  }
  return out.join("");
}

/** Decodifica una cadena delta en una lista de `[bookIdx, chapter, verse]`. */
export function unpackDeltaCoords(encoded) {
  const s = String(encoded || "");
  if (!s) return [];
  const out = [];
  let pb = 0;
  let pc = 0;
  let pv = 0;
  let i = 0;
  const n = s.length;

  function readInt() {
    let val = 0;
    while (i < n) {
      const c = s.charCodeAt(i);
      if (c < 48 || c > 57) break;
      val = val * 10 + (c - 48);
      i++;
    }
    return val;
  }

  while (i < n) {
    const chCode = s.charCodeAt(i);
    if (chCode === 44) { // ',' -> mismo libro y capítulo
      i++;
      pv += readInt();
      out.push([pb, pc, pv]);
    } else if (chCode === 59) { // ';' -> mismo libro, nuevo capítulo
      i++;
      pc += readInt();
      if (s.charCodeAt(i) === 58) i++; // ':'
      pv = readInt();
      out.push([pb, pc, pv]);
    } else { // nuevo libro
      if (chCode === 124) i++; // '|'
      pb += readInt();
      if (s.charCodeAt(i) === 58) i++; // ':'
      pc = readInt();
      if (s.charCodeAt(i) === 58) i++; // ':'
      pv = readInt();
      out.push([pb, pc, pv]);
    }
  }
  return out;
}

/**
 * Valida integridad, completitud y vigencia de un índice `sn-web-strong-occ-v1`.
 * Nunca acepta como válido un índice parcial, con errores o de una revisión obsoleta.
 */
export function validateStrongOccIndex(obj, expectedRevision = null) {
  if (!obj || typeof obj !== "object") return { valid: false, reason: "absent_or_invalid" };
  if (obj.v !== STRONG_OCC_SCHEMA_VERSION) return { valid: false, reason: "schema_mismatch" };
  if (obj.complete !== true) return { valid: false, reason: "incomplete" };
  if ((obj.failedUnits || 0) !== 0) return { valid: false, reason: "has_failed_units" };
  if (!obj.totalUnits || obj.processedUnits !== obj.totalUnits) {
    return { valid: false, reason: "unit_count_mismatch" };
  }
  if (expectedRevision != null && obj.revision !== expectedRevision) {
    return { valid: false, reason: "revision_mismatch" };
  }
  if (!obj.editions || typeof obj.editions !== "object" || !obj.booksByEdition || typeof obj.booksByEdition !== "object") {
    return { valid: false, reason: "missing_sections" };
  }
  for (const edId of ORIGINAL_EDITIONS_ORDER) {
    if (!obj.editions[edId] || typeof obj.editions[edId] !== "object") {
      return { valid: false, reason: `missing_edition:${edId}` };
    }
    if (!Array.isArray(obj.booksByEdition[edId]) || obj.booksByEdition[edId].length === 0) {
      return { valid: false, reason: `missing_books:${edId}` };
    }
  }
  return { valid: true, reason: null };
}

/**
 * Construye `sn-web-strong-occ-v1` de forma independiente para las 5 ediciones originales.
 * Si cualquier libro falla o se cancela, marca explícitamente `complete = false` (nunca simula cobertura total).
 */
export async function buildStrongOccIndex({
  reader,
  loader,
  editions = ORIGINAL_EDITIONS_ORDER,
  revision = "sn-to-04:v1",
  signal = null,
  onProgress = null,
}) {
  if (!reader || !loader?.load || !loader?.edition) {
    throw new Error("Lector de textos originales no disponible para indexar.");
  }
  const booksByEdition = {};
  const editionsOut = {};
  const extendedOut = {};
  let totalUnits = 0;
  let processedUnits = 0;
  let failedUnits = 0;
  let aborted = false;

  const jobs = [];
  for (const edId of editions) {
    const ed = loader.edition(edId);
    const books = Array.isArray(ed?.books) ? ed.books.slice() : [];
    booksByEdition[edId] = books;
    totalUnits += books.length;
    for (let bi = 0; bi < books.length; bi++) {
      jobs.push({ edId, bi, book: books[bi] });
    }
  }

  const baseMaps = Object.fromEntries(editions.map((e) => [e, new Map()]));
  const extMaps = Object.fromEntries(editions.map((e) => [e, new Map()]));

  for (let ji = 0; ji < jobs.length; ji++) {
    if (signal?.aborted) {
      aborted = true;
      break;
    }
    const { edId, bi, book } = jobs[ji];
    try {
      const data = await loader.load(reader, edId, book);
      const bMap = baseMaps[edId];
      const eMap = extMaps[edId];
      for (const [chKey, rows] of data.chapters.entries()) {
        const ch = parseInt(chKey, 10) || 0;
        for (const row of rows || []) {
          const vs = parseInt(row.verse, 10) || 0;
          if (!ch && !vs) continue;
          const vBase = new Set();
          const vExt = new Set();
          for (const tok of row.tokens || []) {
            const { base, extended } = extractTokenStrongCodes(tok);
            for (const c of base) vBase.add(c);
            for (const c of extended) vExt.add(c);
          }
          for (const c of vBase) {
            let list = bMap.get(c);
            if (!list) { list = []; bMap.set(c, list); }
            list.push([bi, ch, vs]);
          }
          for (const c of vExt) {
            let list = eMap.get(c);
            if (!list) { list = []; eMap.set(c, list); }
            list.push([bi, ch, vs]);
          }
        }
      }
      processedUnits++;
    } catch {
      failedUnits++;
    }
    if (typeof onProgress === "function" && (ji % 5 === 0 || ji === jobs.length - 1)) {
      onProgress({ processedUnits, totalUnits, failedUnits, current: `${edId}/${book}` });
    }
  }

  for (const edId of editions) {
    const bObj = {};
    for (const c of [...baseMaps[edId].keys()].sort()) {
      bObj[c] = packDeltaCoords(baseMaps[edId].get(c));
    }
    editionsOut[edId] = bObj;

    const eObj = {};
    for (const c of [...extMaps[edId].keys()].sort()) {
      eObj[c] = packDeltaCoords(extMaps[edId].get(c));
    }
    extendedOut[edId] = eObj;
  }

  const complete = !aborted && failedUnits === 0 && processedUnits === totalUnits && totalUnits > 0;
  return {
    v: STRONG_OCC_SCHEMA_VERSION,
    revision,
    complete,
    aborted,
    processedUnits,
    totalUnits,
    failedUnits,
    booksByEdition,
    editions: editionsOut,
    extended: extendedOut,
    builtAt: Date.now(),
  };
}

/**
 * Consulta exacta sobre `sn-web-strong-occ-v1` preservando independencia entre las 5 ediciones.
 * - Códigos base (`G559`, `H50`) buscan únicamente en `editions[ed]`.
 * - Variantes con sufijo (`G559a`, `H7225g`) buscan únicamente en `extended[ed]`.
 */
export function queryStrongOccIndex(indexObj, rawCode, opts = {}) {
  const canon = canonicalizeStrongCode(rawCode);
  if (!canon || !indexObj) {
    return { code: rawCode, matches: [], countByEdition: {}, total: 0, complete: false };
  }
  const hasSuffix = /[a-z]$/.test(canon);
  const targetEditions = Array.isArray(opts.editions) && opts.editions.length
    ? opts.editions
    : ORIGINAL_EDITIONS_ORDER;
  const bookFilter = Array.isArray(opts.bookIds) && opts.bookIds.length
    ? new Set(opts.bookIds.map((b) => String(b).toUpperCase()))
    : null;
  const includeVariants = Boolean(opts.includeVariants);

  const matches = [];
  const countByEdition = {};
  for (const edId of targetEditions) {
    const books = indexObj.booksByEdition?.[edId];
    if (!Array.isArray(books)) continue;
    let edCount = 0;

    if (!hasSuffix) {
      const packed = indexObj.editions?.[edId]?.[canon];
      if (packed) {
        for (const [bi, ch, vs] of unpackDeltaCoords(packed)) {
          const book = books[bi];
          if (!book) continue;
          if (bookFilter && !bookFilter.has(book.toUpperCase())) continue;
          matches.push({ edition: edId, book, chapter: ch, verse: vs, code: canon, isVariant: false });
          edCount++;
        }
      }
      if (includeVariants && indexObj.extended?.[edId]) {
        const prefixRe = new RegExp(`^${canon}[a-z]+$`);
        for (const [vCode, vPacked] of Object.entries(indexObj.extended[edId])) {
          if (!prefixRe.test(vCode)) continue;
          for (const [bi, ch, vs] of unpackDeltaCoords(vPacked)) {
            const book = books[bi];
            if (!book) continue;
            if (bookFilter && !bookFilter.has(book.toUpperCase())) continue;
            matches.push({ edition: edId, book, chapter: ch, verse: vs, code: vCode, isVariant: true });
            edCount++;
          }
        }
      }
    } else {
      const packed = indexObj.extended?.[edId]?.[canon];
      if (packed) {
        for (const [bi, ch, vs] of unpackDeltaCoords(packed)) {
          const book = books[bi];
          if (!book) continue;
          if (bookFilter && !bookFilter.has(book.toUpperCase())) continue;
          matches.push({ edition: edId, book, chapter: ch, verse: vs, code: canon, isVariant: true });
          edCount++;
        }
      }
    }

    if (edCount > 0) countByEdition[edId] = edCount;
  }

  return {
    code: canon,
    matches,
    countByEdition,
    total: matches.length,
    complete: Boolean(indexObj.complete),
  };
}

export async function loadEncryptedStrongOccIndex(cryptoKey, expectedRevision = null) {
  if (!cryptoKey) return null;
  const raw = await readEncryptedIndex(cryptoKey, STRONG_OCC_INDEX_NAME);
  const check = validateStrongOccIndex(raw, expectedRevision);
  if (!check.valid) return null;
  return raw;
}

export async function saveEncryptedStrongOccIndex(cryptoKey, payload) {
  if (!cryptoKey || !payload) return false;
  const check = validateStrongOccIndex(payload, null);
  if (!check.valid) return false; // jamás persistir como válido un índice incompleto o dañado
  return writeEncryptedIndex(cryptoKey, STRONG_OCC_INDEX_NAME, payload);
}

export async function getStrongOccIndexMeta() {
  return getEncryptedIndexMeta(STRONG_OCC_INDEX_NAME);
}
