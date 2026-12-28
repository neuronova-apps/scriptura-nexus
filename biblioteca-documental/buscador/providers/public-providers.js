// SN-INV-01.08 · Proveedores públicos de SN Web (siempre disponibles sin sesión privada).
import {
  BooleanEvaluationState,
  ExclusiveIndexBuilder,
  ProviderAvailability,
  ResultCompleteness,
  SearchDomain,
  SearchLang,
  clipSnippet,
  createBatch,
  createHit,
} from "../core/contracts.js?v=0306-1";
import { normalize, strongTokenMatch } from "../core/normalizer.js?v=0306-1";
import { CANON_BOOKS, collectPositiveTerms, evalAst } from "../core/query-parser.js?v=0306-1";

const RESEARCH_CACHE_KEY = "sn-research:v1";
const HECHOS_CACHE_KEY = "sn-hechos:v1";
const STRONG_MANIFEST_KEY = "sn-strong-manifest:v1";

function extractTextFromBlocks(studyObj) {
  if (!studyObj || typeof studyObj !== "object") return "";
  const parts = [];
  if (studyObj.title) parts.push(studyObj.title);
  if (studyObj.question) parts.push(studyObj.question);
  if (studyObj.blocks && typeof studyObj.blocks === "object") {
    for (const list of Object.values(studyObj.blocks)) {
      if (!Array.isArray(list)) continue;
      for (const b of list) {
        if (typeof b === "string") parts.push(b);
        else if (b && typeof b === "object") {
          if (b.label) parts.push(b.label);
          if (b.text) parts.push(b.text);
          if (Array.isArray(b.items)) parts.push(b.items.map((x) => (typeof x === "string" ? x : x?.text || "")).join(" "));
          if (Array.isArray(b.rows)) {
            for (const row of b.rows) {
              if (Array.isArray(row)) parts.push(row.join(" "));
            }
          }
        }
      }
    }
  }
  if (Array.isArray(studyObj.subquestions)) {
    for (const sq of studyObj.subquestions) {
      if (sq?.question) parts.push(sq.question);
      if (sq?.answer) parts.push(sq.answer);
    }
  }
  return parts.join(" ");
}

function matchEntryAst(normHay, query, extraStrong = "", bookSet = null) {
  if (query.requireCompleteForBoolean && query.booleanAst) {
    return evalAst(query.booleanAst, (leaf) => {
      switch (leaf.type) {
        case "TERM":
        case "PHRASE":
        case "MORPH":
          return normHay.includes(leaf.normalized);
        case "STRONG":
          return extraStrong ? strongTokenMatch(extraStrong, leaf.canonical) : normHay.includes(leaf.canonical.toLowerCase());
        case "REF":
          return bookSet ? bookSet.has(leaf.ref.bookId) : normHay.includes(leaf.ref.bookId.toLowerCase());
        default:
          return false;
      }
    });
  }
  const posTerms = collectPositiveTerms(query);
  const morphOk = !query.morphTerms?.length || query.morphTerms.every((m) => normHay.includes(m.toLowerCase()));
  const strongOk = !query.strongCodes.length || query.strongCodes.every((c) =>
    extraStrong ? strongTokenMatch(extraStrong, c) : normHay.includes(c.toLowerCase())
  );
  const refOk = !query.bibleRefs.length || query.bibleRefs.some((r) =>
    bookSet ? bookSet.has(r.bookId) : normHay.includes(normalize(r.canonicalName, SearchLang.ES))
  );
  if (query.bibleRefs.length && !posTerms.length && !query.strongCodes.length && !query.morphTerms?.length) return refOk;
  if (query.strongCodes.length && !posTerms.length && !query.morphTerms?.length) return strongOk;
  return strongOk && refOk && morphOk && posTerms.every((t) => normHay.includes(t));
}

function parseStudiesFromHtml(htmlText) {
  const cleanHtml = String(htmlText || "").replace(/<style\b[\s\S]*?<\/style>/gi, "");
  const doc = new DOMParser().parseFromString(cleanHtml, "text/html");
  const out = [];
  for (const el of doc.querySelectorAll("#catalog article.study")) {
    const id = el.id || el.querySelector(".study-id")?.textContent?.trim();
    if (!id) continue;
    const axis = parseInt(el.closest("section.axis")?.dataset?.axis || "0", 10) || 0;
    const title = el.querySelector(".study-title")?.textContent?.trim() || id;
    const question = el.querySelector(".question")?.textContent?.trim() || "";
    const href = el.querySelector("a.study-link")?.getAttribute("href") || `estudios/${id.toLowerCase()}/`;
    out.push({ id, axis, title, question, href });
  }
  return out;
}

function epIntersects(ep, br) {
  if (!ep?.bookId || !br?.bookId || ep.bookId !== br.bookId) return false;
  const qC1 = Number(br.chapter);
  if (!Number.isInteger(qC1) || qC1 < 1) return true;
  const qC2 = Number(br.endChapter) || qC1;
  const eC1 = ep.chapter || 1;
  const eC2 = ep.endChapter || eC1;
  if (eC2 < qC1 || eC1 > qC2) return false;
  const qV1 = br.verseStart == null ? null : Number(br.verseStart);
  if (qV1 == null) return true;
  const qV2 = Number(br.verseEnd) || qV1;
  const eV1 = ep.verse || 1;
  const eV2 = ep.endVerse || eV1;
  const overlapStart = Math.max(eC1, qC1);
  const overlapEnd = Math.min(eC2, qC2);
  for (let ch = overlapStart; ch <= overlapEnd; ch++) {
    const minE = ch === eC1 ? eV1 : 1;
    const maxE = ch === eC2 ? eV2 : 999;
    const minQ = ch === qC1 ? qV1 : 1;
    const maxQ = ch === qC2 ? qV2 : 999;
    if (minE <= maxQ && maxE >= minQ) return true;
  }
  return false;
}

export function createResearchProvider(baseUrl, indexBuilder) {
  const rootPrefix = baseUrl; // Ej: "../../" desde biblioteca-documental/buscador/

  async function ensureIndex() {
    return indexBuilder.getOrBuild(
      RESEARCH_CACHE_KEY,
      async () => {
        const refsUrl = new URL(`${rootPrefix}estudios/referencias.js`, globalThis.location?.href || import.meta.url).href;
        const [htmlRes, eqRes, refMod] = await Promise.all([
          fetch(`${rootPrefix}index.html`, { cache: "no-cache" }).then((r) => (r.ok ? r.text() : "")),
          fetch(`${rootPrefix}estudios/equivalencias.json`, { cache: "no-cache" }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
          import(refsUrl).catch(() => ({ references: [], verseCoverage: [] })),
        ]);
        const studiesMeta = parseStudiesFromHtml(htmlRes);
        const fullStudies = typeof window !== "undefined" && window.SN_STUDIES ? window.SN_STUDIES : {};
        const eqList = Array.isArray(eqRes) ? eqRes : (eqRes?.equivalencias || eqRes?.items || []);
        const eqByNew = new Map();
        for (const eq of eqList) {
          const nid = eq?.current || eq?.nuevo || eq?.new || eq?.id;
          if (nid) eqByNew.set(nid, eq);
        }
        const abbrevToOsis = new Map();
        (refMod.books || []).forEach((b, i) => {
          const abbr = Array.isArray(b) ? b[0] : null;
          const osis = CANON_BOOKS[i]?.code;
          if (abbr && osis) abbrevToOsis.set(abbr, osis);
        });
        const toOsis = (abbr) => abbrevToOsis.get(abbr) || abbr || "";
        const parseEp = (ep) => {
          const bookId = toOsis(ep?.book);
          const chapter = Number(ep?.chapter) || null;
          const verse = Number(ep?.verse) || null;
          const endChapter = Number(ep?.endChapter) || chapter;
          const endVerse = Number(ep?.endVerse) || verse;
          const label = ep?.label || (chapter ? `${ep?.book || ""} ${chapter}${verse ? ":" + verse : ""}` : "");
          return { bookId, chapter, verse, endChapter, endVerse, label };
        };
        const booksByStudy = new Map();
        for (const ref of refMod.references || []) {
          if (!ref?.study) continue;
          if (!booksByStudy.has(ref.study)) booksByStudy.set(ref.study, new Set());
          if (ref.from?.book) booksByStudy.get(ref.study).add(toOsis(ref.from.book));
          if (ref.to?.book) booksByStudy.get(ref.study).add(toOsis(ref.to.book));
        }
        const studies = studiesMeta.map((sm) => {
          const full = fullStudies[sm.id] || null;
          const eq = eqByNew.get(sm.id);
          const extra = extractTextFromBlocks(full);
          const eqText = eq ? JSON.stringify(eq) : "";
          const rawHay = `${sm.id} ${sm.title} ${sm.question} ${extra} ${eqText}`;
          return {
            ...sm,
            hasFull: Boolean(full),
            status: full?.status || "indexado",
            bookSet: booksByStudy.get(sm.id) || new Set(),
            normHay: normalize(rawHay, SearchLang.ES, false),
            normTitle: normalize(`${sm.id} ${sm.title}`, SearchLang.ES, false),
          };
        });
        const refs = (refMod.references || []).map((r, i) => {
          const fromEp = parseEp(r.from);
          const toEp = parseEp(r.to);
          return {
            idx: i,
            id: r.id || "",
            study: r.study || "",
            type: r.type || "direct",
            status: r.status || "analyzed",
            reason: r.reason || "",
            limit: r.limit || "",
            nature: r.nature || "",
            support: Number.isInteger(r.support) ? r.support : null,
            supportReason: r.supportReason || "",
            section: r.section || "biblical",
            from: fromEp,
            to: toEp,
            fromBook: fromEp.bookId,
            fromLabel: fromEp.label,
            toBook: toEp.bookId,
            toLabel: toEp.label,
            fromCh: fromEp.chapter,
            fromVs: fromEp.verse,
            bookSet: new Set([fromEp.bookId, toEp.bookId].filter(Boolean)),
            normHay: normalize(`${r.id || ""} ${r.study || ""} ${fromEp.label} ${toEp.label} ${r.reason || ""} ${r.limit || ""} ${r.nature || ""}`, SearchLang.ES, false),
          };
        });
        return { studies, refs };
      },
      (v) => Array.isArray(v?.studies) && v.studies.length > 0
    );
  }

  return {
    domain: SearchDomain.RESEARCH,
    displayName: "Investigaciones SN",
    scope: "public",
    priority: 1,
    availability: () => ProviderAvailability.READY,
    clearCaches: () => indexBuilder.deleteByPrefix("sn-research:"),
    async execute(query, signal) {
      const t0 = performance.now();
      if (signal?.aborted) throw Object.assign(new Error("Cancelado"), { name: "AbortError" });
      const idx = await ensureIndex();
      if (signal?.aborted) throw Object.assign(new Error("Cancelado"), { name: "AbortError" });

      const hits = [];
      const facets = { "Estudios": 0, "Mapa bíblico": 0 };
      const rawLower = query.rawText.trim().toLowerCase();

      for (const s of idx.studies) {
        if (signal?.aborted) throw Object.assign(new Error("Cancelado"), { name: "AbortError" });
        if (query.filters.bookIds?.length && !query.filters.bookIds.some((b) => s.bookSet.has(b))) continue;
        if (!matchEntryAst(s.normHay, query, "", s.bookSet)) continue;
        const exactId = rawLower === s.id.toLowerCase();
        const titleHit = s.normTitle.includes(normalize(query.rawText, SearchLang.ES, false));
        hits.push(createHit({
          hitId: `res-study:${s.id}`,
          domain: SearchDomain.RESEARCH,
          sourceLabel: `Investigaciones · Eje ${s.axis}`,
          title: `${s.id} · ${s.title}`,
          snippet: clipSnippet(s.question || s.title),
          score: exactId ? 1.0 : titleHit ? 0.9 : s.hasFull ? 0.8 : 0.72,
          matchReasons: [exactId ? "exact_code" : titleHit ? "title" : "body"],
          url: `${rootPrefix}${s.href}?retorno=buscador`,
          target: { domain: SearchDomain.RESEARCH, resourceId: s.id },
          langTag: "es",
          isPrivate: false,
        }));
        facets["Estudios"]++;
      }

      for (const r of idx.refs) {
        if (signal?.aborted) throw Object.assign(new Error("Cancelado"), { name: "AbortError" });
        if (query.filters.bookIds?.length && !query.filters.bookIds.some((b) => r.bookSet.has(b))) continue;
        // SN-INV-05.02 (D1): intersección exacta de capítulo, versículo y rango en AMBOS extremos (`from` y `to`).
        const refMatch = query.bibleRefs.length > 0 && query.bibleRefs.some((br) => epIntersects(r.from, br) || epIntersects(r.to, br));
        const textMatch = query.bibleRefs.length === 0 && matchEntryAst(r.normHay, query, "", r.bookSet);
        if (!refMatch && !textMatch) continue;
        const typeLabel = r.type === "direct" ? "Directa" : "Indirecta";
        const supLabel = r.support != null ? `Respaldo ${r.support}/5` : "Respaldo no asignado";
        hits.push(createHit({
          hitId: `res-map:${r.study}:${r.idx}`,
          domain: SearchDomain.RESEARCH,
          sourceLabel: `Mapa bíblico · ${r.study} · ${typeLabel}`,
          title: `${r.fromLabel} ↔ ${r.toLabel}`,
          snippet: clipSnippet(`${r.nature ? r.nature + " · " : ""}${r.reason} · ${supLabel}${r.limit ? " · Límite: " + r.limit : ""}`),
          canonicalRef: r.fromLabel,
          score: refMatch ? 0.86 : 0.7,
          // Conexión documental/hermenéutica: jamás etiquetar como `exact_ref` textual.
          matchReasons: [refMatch ? "thematic_ref" : "thematic"],
          url: `${rootPrefix}estudios/${r.study.toLowerCase()}/#${r.section || "mapa-biblico"}`,
          target: {
            domain: SearchDomain.RESEARCH,
            resourceId: r.study,
            bookId: r.fromBook || null,
            chapter: r.fromCh,
            verseStart: r.fromVs,
            toBookId: r.toBook || null,
            toChapter: r.to?.chapter || null,
            toVerseStart: r.to?.verse || null,
            toLabel: r.toLabel || null,
            sectionKey: `mapa:${r.section || "biblical"}`,
            connectionType: r.type,
            connectionStatus: r.status,
            support: r.support,
            limit: r.limit,
          },
          langTag: "es",
          isPrivate: false,
        }));
        facets["Mapa bíblico"]++;
      }

      const finalHits = hits;
      finalHits.sort((a, b) => b.score - a.score);
      const limited = finalHits.slice(0, query.limitPerProvider);
      const truncated = limited.length < finalHits.length;
      return createBatch({
        queryId: query.queryId,
        domain: SearchDomain.RESEARCH,
        hits: limited,
        totalEstimated: finalHits.length,
        countByFacet: facets,
        elapsedMs: performance.now() - t0,
        completeness: truncated
          ? (query.requireCompleteForBoolean ? ResultCompleteness.PROVISIONAL : ResultCompleteness.TRUNCATED_LIMIT)
          : ResultCompleteness.COMPLETE,
        exhausted: !truncated,
        truncated,
        booleanState: !query.requireCompleteForBoolean
          ? BooleanEvaluationState.NOT_APPLICABLE
          : truncated ? BooleanEvaluationState.PROVISIONAL : BooleanEvaluationState.COMPLETE,
        scannedUnits: idx.studies.length + idx.refs.length,
        totalUnits: idx.studies.length + idx.refs.length,
        pendingCount: Math.max(0, finalHits.length - limited.length),
      });
    },
  };
}

export function createHechosProvider(baseUrl, indexBuilder) {
  const rootPrefix = baseUrl;
  const TECH_SECTIONS = new Set(["seccion-2", "seccion-17", "seccion-18", "seccion-19"]);

  async function ensureIndex() {
    return indexBuilder.getOrBuild(
      HECHOS_CACHE_KEY,
      async () => {
        const html = await fetch(`${rootPrefix}recursos/hechos-expansion-cristiana/index.html`, { cache: "no-cache" }).then((r) => (r.ok ? r.text() : ""));
        const cleanHtml = String(html || "").replace(/<style\b[\s\S]*?<\/style>/gi, "");
        const doc = new DOMParser().parseFromString(cleanHtml, "text/html");
        const sections = [...doc.querySelectorAll("#exp-sections > section")];
        return sections.map((sec) => {
          const id = sec.id || "";
          const heading = sec.querySelector("h2")?.textContent?.trim() || id;
          const text = sec.textContent?.replace(/\s+/g, " ").trim() || "";
          return {
            id,
            heading,
            isTech: TECH_SECTIONS.has(id),
            snippetBase: clipSnippet(text, 220),
            normHay: normalize(`${heading} ${text}`, SearchLang.ES, false),
            rawText: text,
          };
        }).filter((s) => s.id && s.rawText);
      },
      (v) => Array.isArray(v) && v.length > 0
    );
  }

  return {
    domain: SearchDomain.HECHOS,
    displayName: "Hechos y expansión",
    scope: "public",
    priority: 1,
    availability: () => ProviderAvailability.READY,
    clearCaches: () => indexBuilder.deleteByPrefix("sn-hechos:"),
    async execute(query, signal) {
      const t0 = performance.now();
      if (signal?.aborted) throw Object.assign(new Error("Cancelado"), { name: "AbortError" });
      const items = await ensureIndex();
      if (signal?.aborted) throw Object.assign(new Error("Cancelado"), { name: "AbortError" });

      const hits = [];
      const includeTech = Boolean(query.filters.includeTechnical);
      const posTerms = collectPositiveTerms(query);
      for (const sec of items) {
        if (sec.isTech && !includeTech) continue;
        if (!matchEntryAst(sec.normHay, query)) continue;
        const firstTerm = posTerms[0] || "";
        const idx = firstTerm ? sec.normHay.indexOf(firstTerm) : 0;
        const start = Math.max(0, idx - 50);
        const rawSlice = idx >= 0 && firstTerm ? sec.rawText.slice(start, start + 220) : sec.snippetBase;
        hits.push(createHit({
          hitId: `hechos:${sec.id}`,
          domain: SearchDomain.HECHOS,
          sourceLabel: "Hechos y expansión",
          title: sec.heading,
          snippet: clipSnippet((start > 0 ? "…" : "") + rawSlice, 220),
          score: 0.74,
          matchReasons: ["body"],
          url: `${rootPrefix}recursos/hechos-expansion-cristiana/#${encodeURIComponent(sec.id)}`,
          target: { domain: SearchDomain.HECHOS, resourceId: sec.id },
          langTag: "es",
          isPrivate: false,
        }));
      }
      const limited = hits.slice(0, query.limitPerProvider);
      const truncated = limited.length < hits.length;
      return createBatch({
        queryId: query.queryId,
        domain: SearchDomain.HECHOS,
        hits: limited,
        totalEstimated: hits.length,
        elapsedMs: performance.now() - t0,
        completeness: truncated ? ResultCompleteness.TRUNCATED_LIMIT : ResultCompleteness.COMPLETE,
        exhausted: !truncated,
        truncated,
        booleanState: !query.requireCompleteForBoolean
          ? BooleanEvaluationState.NOT_APPLICABLE
          : truncated ? BooleanEvaluationState.PROVISIONAL : BooleanEvaluationState.COMPLETE,
        scannedUnits: items.length,
        totalUnits: items.length,
      });
    },
  };
}

export function createStrongPublicProvider(strongBaseUrl, indexBuilder) {
  async function loadManifest() {
    return indexBuilder.getOrBuild(
      STRONG_MANIFEST_KEY,
      async () => {
        const res = await fetch(`${strongBaseUrl}datos/manifest.json`, { cache: "no-cache" });
        if (!res.ok) throw new Error(`Strong manifest HTTP ${res.status}`);
        return res.json();
      },
      (v) => Array.isArray(v?.files) && v.files.length > 0
    );
  }

  async function loadShard(file) {
    return indexBuilder.getOrBuild(
      `sn-strong-shard:${file}`,
      async () => {
        const res = await fetch(`${strongBaseUrl}datos/${file}`, { cache: "no-cache" });
        if (!res.ok) throw new Error(`Strong ${file} HTTP ${res.status}`);
        const obj = await res.json();
        const rows = [];
        for (const [code, entry] of Object.entries(obj || {})) {
          const lemma = entry?.lemma || "";
          const translit = entry?.translit || "";
          const def = entry?.strongs_def || "";
          const kjv = entry?.kjv_def || "";
          const deriv = entry?.derivation || "";
          rows.push({
            code,
            isHebrew: code.startsWith("H"),
            lemma,
            translit,
            def,
            kjv,
            deriv,
            normHay: normalize(`${code} ${lemma} ${translit} ${def} ${kjv} ${deriv}`, SearchLang.AUTO, false),
          });
        }
        return rows;
      },
      (v) => Array.isArray(v) && v.length > 0
    );
  }

  async function loadMorphInventory() {
    return indexBuilder.getOrBuild(
      "sn-strong-morph:v1",
      async () => {
        const res = await fetch(`${strongBaseUrl}datos/step-morfologia-es.json?v=080`, { cache: "no-cache" });
        if (!res.ok) return [];
        const data = await res.json();
        const rows = [];
        for (const prefix of ["H", "G"]) {
          for (const [code, fields] of Object.entries(data?.entries?.[prefix] || {})) {
            const desc = (fields || []).map(([k, v]) => `${k}: ${v}`).join(" · ");
            rows.push({
              code,
              isHebrew: prefix === "H",
              desc,
              normHay: normalize(`${code} ${desc}`, SearchLang.ES, false),
            });
          }
        }
        return rows;
      },
      (v) => Array.isArray(v)
    );
  }

  return {
    domain: SearchDomain.STRONG,
    displayName: "Strong (clásico y STEP)",
    scope: "public",
    priority: 1,
    availability: () => ProviderAvailability.READY,
    clearCaches: () => indexBuilder.deleteByPrefix("sn-strong-"),
    async execute(query, signal) {
      const t0 = performance.now();
      if (signal?.aborted) throw Object.assign(new Error("Cancelado"), { name: "AbortError" });
      const manifest = await loadManifest();

      // Enrutamiento inteligente por prefijo Strong o idioma (evita cargar los 13 JSON si no corresponde)
      const qStrong = query.strongCodes;
      const wantH = qStrong.some((c) => c.startsWith("H")) || query.filters.language === SearchLang.HE || query.filters.language === SearchLang.ARC;
      const wantG = qStrong.some((c) => c.startsWith("G")) || query.filters.language === SearchLang.GRC;
      const targetFiles = manifest.files.filter((f) => {
        if (wantH && !wantG) return f.prefix === "H";
        if (wantG && !wantH) return f.prefix === "G";
        return true;
      });

      const hits = [];
      let scanned = 0;
      let total = targetFiles.length;
      if (!query.morphTerms?.length) {
        for (const fMeta of targetFiles) {
          if (signal?.aborted) throw Object.assign(new Error("Cancelado"), { name: "AbortError" });
          const rows = await loadShard(fMeta.file);
          scanned++;
          let rowIdx = 0;
          for (const r of rows) {
            if ((++rowIdx & 255) === 0 && signal?.aborted) {
              throw Object.assign(new Error("Cancelado"), { name: "AbortError" });
            }
            let ok = false;
            let exact = false;
            if (qStrong.length && !collectPositiveTerms(query).length) {
              exact = qStrong.some((c) => c.toUpperCase() === r.code.toUpperCase());
              ok = exact || qStrong.some((c) => strongTokenMatch(r.deriv, c));
            } else {
              ok = matchEntryAst(r.normHay, query, r.code);
              exact = qStrong.some((c) => c.toUpperCase() === r.code.toUpperCase());
            }
            if (!ok) continue;
            hits.push(createHit({
              hitId: `strong:${r.code}`,
              domain: SearchDomain.STRONG,
              sourceLabel: r.isHebrew ? "Strong Hebreo" : "Strong Griego",
              title: `${r.code} · ${r.lemma}${r.translit ? ` (${r.translit})` : ""}`,
              snippet: clipSnippet(r.def || r.kjv || r.deriv),
              strongCodes: [r.code],
              score: exact ? 1.0 : 0.76,
              matchReasons: [exact ? "exact_code" : "lemma"],
              url: `${strongBaseUrl}#${encodeURIComponent(r.code)}`,
              target: { domain: SearchDomain.STRONG, resourceId: r.code },
              langTag: r.isHebrew ? "he" : "grc",
              isPrivate: false,
            }));
          }
        }
      }

      // Complemento morfológico español STEP (TEHMC / TEGMC) para consultas morfológicas o términos en español
      if (query.morphTerms?.length || query.modes?.includes("MORPHOLOGICAL")) {
        const morphRows = await loadMorphInventory();
        total += 1;
        scanned += 1;
        for (const m of morphRows) {
          if (signal?.aborted) throw Object.assign(new Error("Cancelado"), { name: "AbortError" });
          if (wantH && !wantG && !m.isHebrew) continue;
          if (wantG && !wantH && m.isHebrew) continue;
          const exactCode = query.morphTerms.some((t) => t.toUpperCase() === m.code.toUpperCase());
          const ok = exactCode || matchEntryAst(m.normHay, query, m.code);
          if (!ok) continue;
          hits.push(createHit({
            hitId: `strong-morph:${m.code}`,
            domain: SearchDomain.STRONG,
            sourceLabel: m.isHebrew ? "Morfología STEP · Hebreo/Arameo" : "Morfología STEP · Griego",
            title: `${m.code} · Análisis morfológico`,
            snippet: clipSnippet(m.desc, 220),
            score: exactCode ? 0.96 : 0.74,
            matchReasons: [exactCode ? "exact_code" : "morph"],
            url: `${strongBaseUrl}#morfologia=${encodeURIComponent(m.code)}`,
            target: { domain: SearchDomain.STRONG, resourceId: m.code },
            langTag: "es",
            isPrivate: false,
          }));
        }
      }
      hits.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
      const limited = hits.slice(0, query.limitPerProvider);
      const truncated = limited.length < hits.length;
      return createBatch({
        queryId: query.queryId,
        domain: SearchDomain.STRONG,
        hits: limited,
        totalEstimated: hits.length,
        elapsedMs: performance.now() - t0,
        completeness: truncated
          ? (query.requireCompleteForBoolean ? ResultCompleteness.PROVISIONAL : ResultCompleteness.TRUNCATED_LIMIT)
          : ResultCompleteness.COMPLETE,
        exhausted: !truncated,
        truncated,
        booleanState: !query.requireCompleteForBoolean
          ? BooleanEvaluationState.NOT_APPLICABLE
          : truncated ? BooleanEvaluationState.PROVISIONAL : BooleanEvaluationState.COMPLETE,
        scannedUnits: scanned,
        totalUnits: total,
        pendingCount: Math.max(0, hits.length - limited.length),
      });
    },
  };
}
