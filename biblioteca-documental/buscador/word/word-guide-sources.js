// SN-INV-04.05 · Fuentes reales de datos para WordGuideCoordinator en SN Web.
// Reutiliza fragmentos públicos (`strong/datos/*.json`), bóveda documental (`SN-SES-02`),
// `SNTO04`/`SNTO05`, `sn-to-cor04-lxx-private-v3` (si está instalado), `createPrivateProviders` y `createResearchProvider`.
// Sin descargas externas, sin nuevos índices, sin SQLite y sin persistir jamás texto descifrado.
import { MorphCodeRegistry } from "../core/morph-registry.js?v=0306-1";
import { parseQuery } from "../core/query-parser.js?v=0306-1";
import { normalize } from "../core/normalizer.js?v=0306-1";
import { idbGetReadOnly } from "../providers/private-content-providers.js?v=0306-4";
import { detectWordAnomalies, extractStrongCrossRefs } from "./word-contracts.js?v=0404-1";

const STRONG_ES_AAD = new TextEncoder().encode("SN-BDA-STRONG-ES-1|Editorial Caribe 2002");
const CODE_RE = /([HG])0*([1-9]\d{0,3})([a-z]?)/gi;

function shardForCode(code) {
  const m = /^([HG])(\d+)$/i.exec(String(code || ""));
  if (!m) return null;
  const fam = m[1].toUpperCase();
  const num = parseInt(m[2], 10);
  if (!Number.isFinite(num) || num < 1) return null;
  const idx = Math.floor((num - 1) / 1200) + 1;
  return `${fam === "H" ? "h" : "g"}-${idx}.json`;
}

export async function createWebWordGuideSources({ bridge, providers, baseUrl }) {
  const shardCache = new Map();
  // SN-INV-10.01: caché LRU en memoria acotada (solo durante sesión desbloqueada; se purga al bloquear)
  const bookTokenCache = new Map();
  const MAX_BOOK_CACHE = 30;
  let strongEsEntries = null;
  let morphReg = null;

  try {
    const resp = await fetch(`${baseUrl}strong/datos/step-morfologia-es.json`);
    if (resp.ok) morphReg = MorphCodeRegistry.fromDataset(await resp.json(), false);
  } catch {
    morphReg = null;
  }

  async function loadClassicEntry(code) {
    const shard = shardForCode(code);
    if (!shard) return null;
    if (!shardCache.has(shard)) {
      const resp = await fetch(`${baseUrl}strong/datos/${shard}`);
      if (!resp.ok) return null;
      shardCache.set(shard, await resp.json());
    }
    const map = shardCache.get(shard);
    const padded = code[0] + code.slice(1).padStart(4, "0");
    return map?.[code] || map?.[padded] || null;
  }

  async function ensureStrongEs() {
    if (strongEsEntries) return strongEsEntries;
    if (!bridge?.isDocsUnlocked?.()) return null;
    const key = bridge.docsVault?.sessionKey?.();
    if (!key) return null;
    try {
      const rec = await idbGetReadOnly("sn-bda-strong-es-private-v1", "data", "edition");
      const bytes = rec?.bytes ?? rec;
      const u8 = bytes instanceof Uint8Array ? bytes : (bytes?.buffer ? new Uint8Array(bytes.buffer, bytes.byteOffset || 0, bytes.byteLength) : null);
      if (!u8 || u8.length < 29) return null;
      const raw = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: u8.subarray(0, 12), additionalData: STRONG_ES_AAD }, key, u8.subarray(12)));
      try {
        const obj = JSON.parse(new TextDecoder("utf-8").decode(raw));
        strongEsEntries = obj?.entries || null;
        return strongEsEntries;
      } finally {
        raw.fill(0);
      }
    } catch {
      return null;
    }
  }

  async function resolveBaseStrong(query) {
    if (query.baseStrong) return query.baseStrong;
    const es = await ensureStrongEs();
    const needle = normalize(query.rawInput, query.lang, false);
    if (es && needle) {
      for (const [k, rows] of Object.entries(es)) {
        const arr = Array.isArray(rows) ? rows : [rows];
        for (const r of arr) {
          if (!r) continue;
          const lm = normalize(r.lemma || "", query.lang, false);
          if (lm && lm === needle) return k;
        }
      }
      for (const [k, rows] of Object.entries(es)) {
        const arr = Array.isArray(rows) ? rows : [rows];
        for (const r of arr) {
          if (!r) continue;
          const hay = normalize(`${r.lemma || ""} ${r.text || ""}`, "ES", false);
          if (hay.includes(needle)) return k;
        }
      }
    }
    return null;
  }

  const sources = {
    hasPrivateAccess: () => Boolean(bridge?.isDocsUnlocked?.() || bridge?.isBibleUnlocked?.()),
    clearPrivateCaches: () => { strongEsEntries = null; bookTokenCache.clear(); },

    async loadDefinitions(query, signal) {
      const code = await resolveBaseStrong(query);
      if (!code || signal?.aborted) return [];
      const isHeb = code.startsWith("H");
      const out = [];

      // 1. Privado: Strong español (Editorial Caribe 2002)
      if (bridge?.isDocsUnlocked?.()) {
        const esMap = await ensureStrongEs();
        const rows = esMap?.[code];
        const list = Array.isArray(rows) ? rows : rows ? [rows] : [];
        for (const r of list) {
          if (!r) continue;
          const txt = String(r.text || "");
          out.push({
            sourceId: "strong-es",
            sourceLabel: "Strong español (Editorial Caribe)",
            code,
            lemma: r.lemma || null,
            transliteration: r.translit || null,
            lang: isHeb ? "HE" : "GRC",
            definitionText: txt,
            crossRefs: extractStrongCrossRefs(txt, code, "Strong ES"),
            anomalies: detectWordAnomalies(txt, "Strong ES", { lemmaOriginal: r.lemmaOriginal || null, hasLemmaReview: Boolean(r.lemmaReview) }),
            isPrivate: true,
          });
        }
      }

      // 2. Público: Strong clásico (EN · Open Scriptures)
      const classic = await loadClassicEntry(code);
      if (classic && !signal?.aborted) {
        const txt = [classic.derivation, classic.strongs_def, classic.kjv_def ? `KJV: ${classic.kjv_def}` : ""].filter(Boolean).join(" · ");
        out.push({
          sourceId: "strong-classic",
          sourceLabel: "Strong clásico (EN · Open Scriptures)",
          code,
          lemma: classic.lemma || null,
          transliteration: classic.translit || classic.xlit || null,
          lang: "EN",
          definitionText: txt,
          crossRefs: extractStrongCrossRefs(txt, code, "Strong clásico"),
          anomalies: [],
          isPrivate: false,
        });
      }
      return out;
    },

    async loadUsageTokens(query, signal) {
      if (!bridge?.isDocsUnlocked?.() || !bridge.storePresence?.originals) return [];
      const baseCode = await resolveBaseStrong(query);
      if (!baseCode || signal?.aborted) return [];
      const key = bridge.docsVault?.sessionKey?.();
      const T = globalThis.SNTO04;
      const M = globalThis.SNTO05;
      if (!key || !T?.openReader || !M?.edition || !M?.load) return [];

      const isHeb = baseCode.startsWith("H");
      const edId = isHeb ? "TAHOT" : "TAGNT";
      const ed = M.edition(edId);
      const out = [];
      const reader = await T.openReader(key).catch(() => null);
      if (!reader) return [];
      try {
        for (const book of ed?.books || []) {
          if (signal?.aborted) break;
          const bKey = `${edId}:${book}`;
          let indexedBook = bookTokenCache.get(bKey);
          if (!indexedBook) {
            const data = await M.load(reader, edId, book).catch(() => null);
            if (!data?.chapters) continue;
            // Indexa una sola vez por libro los tokens por código Strong base (evita re-descifrar 39/27 libros por consulta)
            indexedBook = new Map();
            for (const [ch, rows] of data.chapters.entries()) {
              for (const row of rows) {
                if (row.omitted) continue;
                const coord = `${book}.${ch}.${row.verse}`;
                for (const tok of row.tokens || []) {
                  const rawFields = [tok?.strong_trad, tok?.dStrong].filter((x) => typeof x === "string").join(" ");
                  if (!rawFields) continue;
                  const seenInTok = new Map();
                  CODE_RE.lastIndex = 0;
                  let m;
                  while ((m = CODE_RE.exec(rawFields))) {
                    const b = `${m[1].toUpperCase()}${m[2]}`;
                    const sub = m[3].toLowerCase();
                    const prev = seenInTok.get(b);
                    if (!prev || sub) seenInTok.set(b, `${b}${sub}`);
                  }
                  for (const [b, hitSub] of seenInTok.entries()) {
                    const mp = tok.morph || null;
                    const isArc = isHeb && typeof mp === "string" && mp.startsWith("A");
                    let bucket = indexedBook.get(b);
                    if (!bucket) { bucket = []; indexedBook.set(b, bucket); }
                    bucket.push({
                      editionId: edId,
                      coordinate: coord,
                      lang: isArc ? "ARC" : isHeb ? "HE" : "GRC",
                      surfaceForm: tok.surface_nfc || tok.surface_form || "",
                      baseStrong: b,
                      rawStrongCode: hitSub,
                      morphCode: mp,
                      morphSystem: isHeb ? "ETCBC_OSHB" : "TAGNT_Tauber_Robinson",
                      glossEs: tok.gloss_es || null,
                      glossEn: tok.gloss_en || null,
                      rootCodeOrText: tok.root_dStrong || null,
                      rootSource: tok.root_dStrong ? edId : null,
                      isAramaic: isArc,
                    });
                  }
                }
              }
            }
            if (bookTokenCache.size >= MAX_BOOK_CACHE) {
              const oldest = bookTokenCache.keys().next().value;
              bookTokenCache.delete(oldest);
            }
            bookTokenCache.set(bKey, indexedBook);
          } else {
            // Refrescar orden LRU
            bookTokenCache.delete(bKey);
            bookTokenCache.set(bKey, indexedBook);
          }
          const matches = indexedBook.get(baseCode);
          if (matches) {
            for (const item of matches) out.push(item);
          }
        }
      } finally {
        try { reader.close?.(); } catch {}
      }
      return out;
    },

    async loadEditionCoverageHints(query) {
      const code = await resolveBaseStrong(query);
      if (!code) return [];
      const hints = [];
      if (!bridge?.storePresence?.originals) {
        hints.push({ editionId: "TEXTOS_ORIGINALES", language: "AUTO", tokenCount: 0, verseCount: 0, uniqueForms: 0, status: "INDEX_MISSING", note: "Textos originales no instalados en este navegador." });
      }
      if (code.startsWith("G") && !bridge?.storePresence?.lxx) {
        hints.push({ editionId: "LXX_V3", language: "GRC", tokenCount: 0, verseCount: 0, uniqueForms: 0, status: "INDEX_MISSING", note: "Complemento LXX V3 no instalado en este navegador (se conserva cobertura NT)." });
      }
      if (code.startsWith("H") && !bridge?.storePresence?.pilot) {
        hints.push({ editionId: "PILOTO_ES", language: "ES", tokenCount: 0, verseCount: 0, uniqueForms: 0, status: "INDEX_MISSING", note: "Traducciones originales (piloto) no instaladas en este navegador." });
      }
      return hints;
    },

    async loadDictionaryItems(query, signal) {
      const prov = providers?.DICTIONARY;
      if (!prov || !bridge?.isDocsUnlocked?.()) return [];
      const code = await resolveBaseStrong(query);
      let term = query.rawInput;
      if (code) {
        const esMap = await ensureStrongEs();
        const r = Array.isArray(esMap?.[code]) ? esMap[code][0] : esMap?.[code];
        const m = /:—\s*([^.,;]+)/.exec(String(r?.text || ""));
        if (m?.[1]?.trim()) term = m[1].trim();
      }
      const sq = { ...parseQuery(term), queryId: 9101, limitPerProvider: 12 };
      const batch = await prov.execute(sq, signal).catch(() => null);
      return (batch?.hits || []).map((h) => ({
        itemId: `wg-dict:${h.hitId}`,
        sectionId: "dictionary_related",
        domain: "DICTIONARY",
        layer: "INDIRECT_REFERENCE",
        sourceLabel: h.sourceLabel,
        title: h.title,
        snippet: h.snippet,
        coordinate: h.canonicalRef,
        isPrivate: true,
        target: h.target || {},
      }));
    },

    async loadLiteratureItems(query, signal) {
      const qText = (await resolveBaseStrong(query)) || query.rawInput;
      const out = [];
      for (const dom of ["RESEARCH", "DOCUMENTS", "HISTORY", "STUDY_COMMENTS"]) {
        if (signal?.aborted) break;
        const prov = providers?.[dom];
        if (!prov) continue;
        if (dom !== "RESEARCH" && !bridge?.isDocsUnlocked?.()) continue;
        const sq = { ...parseQuery(qText), queryId: 9102, limitPerProvider: 8 };
        const batch = await prov.execute(sq, signal).catch(() => null);
        for (const h of batch?.hits || []) {
          out.push({
            itemId: `wg-lit:${dom}:${h.hitId}`,
            sectionId: "literature_and_research",
            domain: dom,
            layer: "THEMATIC_DOCUMENTED",
            sourceLabel: h.sourceLabel,
            title: h.title,
            snippet: h.snippet,
            coordinate: h.canonicalRef,
            isPrivate: dom !== "RESEARCH",
            target: h.target || {},
          });
        }
      }
      return out;
    },
  };

  return { sources, morphRegistry: morphReg };
}
