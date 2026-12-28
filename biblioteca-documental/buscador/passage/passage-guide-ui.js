// SN-INV-03.05 · Interfaz de la Guía integral de investigación por pasaje bíblico (SN Web).
// Privacidad: sessionStorage guarda EXCLUSIVAMENTE parámetros de navegación/ancla (jamás texto descifrado; SN-SES-02).
import { ExclusiveIndexBuilder } from "../core/contracts.js?v=0306-1";
import {
  createHechosProvider,
  createResearchProvider,
  createStrongPublicProvider,
} from "../providers/public-providers.js?v=0502-1";
import { PrivateSessionBridge, createPrivateProviders } from "../providers/private-providers.js?v=0306-5";
import { BibleBookRegistry, LinkRelationType, PassageScope, parsePassageReference } from "./passage-contracts.js?v=0306-1";
import { PassageGuideCoordinator, formatPassageRangeLabel } from "./passage-guide-coordinator.js?v=0502-1";
import { CROSS_REF_LAYERS, CROSS_REF_SECTION_IDS } from "./cross-refs-layers.js?v=0502-1";
import { createEditorialRefsLoader } from "./jfb-refs-loader.js?v=0503-1";

const ANCHOR_KEY = "sn-inv-passage-anchor-v1";
const THEME_KEY = "sn-buscador-theme";
const FONT_KEY = "sn-buscador-font";
const FONT_MIN = 0.85;
const FONT_MAX = 1.4;
const DEFAULT_OPEN_SECTIONS = new Set(["bibles", "originals", "comments_exact", "strong_lexicon", "editorial_refs", "research_sn"]);
let crossRefsMode = false;

const $ = (id) => document.getElementById(id);
const els = {
  book: $("pgBook"),
  scope: $("pgScope"),
  ch1: $("pgCh1"),
  v1Wrap: $("pgV1Wrap"),
  v1: $("pgV1"),
  ch2Wrap: $("pgCh2Wrap"),
  ch2: $("pgCh2"),
  v2Wrap: $("pgV2Wrap"),
  v2: $("pgV2"),
  raw: $("pgRawInput"),
  form: $("pgForm"),
  runBtn: $("pgRunBtn"),
  cancelBtn: $("pgCancelBtn"),
  privatePill: $("pgPrivatePill"),
  unlockLink: $("pgUnlockLink"),
  lockBtn: $("pgLockBtn"),
  versBanner: $("pgVersificationBanner"),
  status: $("pgStatus"),
  sections: $("pgSections"),
  fontDown: $("pgFontDown"),
  fontUp: $("pgFontUp"),
  themeToggle: $("pgThemeToggle"),
  returnReader: $("pgReturnReader"),
};

let coordinator = null;
let bridge = null;
let expanded = new Set(DEFAULT_OPEN_SECTIONS);
let lastSnap = null;
let currentFont = parseFloat(localStorage.getItem(FONT_KEY) || "1") || 1;
let currentTheme = localStorage.getItem(THEME_KEY) || "auto";

function applyVisualPrefs() {
  currentFont = Math.min(FONT_MAX, Math.max(FONT_MIN, currentFont));
  document.documentElement.style.setProperty("--sn-font-scale", String(currentFont.toFixed(2)));
  localStorage.setItem(FONT_KEY, String(currentFont.toFixed(2)));
  if (currentTheme === "light" || currentTheme === "dark") {
    document.documentElement.setAttribute("data-theme", currentTheme);
  } else {
    document.documentElement.removeAttribute("data-theme");
  }
  localStorage.setItem(THEME_KEY, currentTheme);
  if (els.themeToggle) {
    els.themeToggle.textContent = `Tema: ${currentTheme === "light" ? "Claro" : currentTheme === "dark" ? "Oscuro" : "Auto"}`;
  }
}

function populateBooks() {
  els.book.innerHTML = "";
  for (const b of BibleBookRegistry.BOOKS) {
    const opt = document.createElement("option");
    opt.value = b.usfm;
    opt.textContent = b.nameEs;
    els.book.appendChild(opt);
  }
  els.book.value = "GEN";
}

function syncScopeVisibility() {
  const sc = els.scope.value;
  els.v1Wrap.hidden = sc === PassageScope.FULL_CHAPTER;
  els.ch2Wrap.hidden = sc !== PassageScope.CROSS_CHAPTER_RANGE;
  els.v2Wrap.hidden = sc !== PassageScope.VERSE_RANGE && sc !== PassageScope.CROSS_CHAPTER_RANGE;
}

function buildQueryFromControls() {
  const book = BibleBookRegistry.entry(els.book.value);
  if (!book) return null;
  const sc = els.scope.value;
  const c1 = Math.max(1, parseInt(els.ch1.value, 10) || 1);
  if (sc === PassageScope.FULL_CHAPTER) return parsePassageReference(`${book.usfm}.${c1}`);
  const v1 = Math.max(1, parseInt(els.v1.value, 10) || 1);
  if (sc === PassageScope.SINGLE_VERSE) return parsePassageReference(`${book.usfm}.${c1}.${v1}`);
  if (sc === PassageScope.VERSE_RANGE) {
    const v2 = Math.max(v1, parseInt(els.v2.value, 10) || v1);
    return parsePassageReference(`${book.usfm}.${c1}.${v1}-${v2}`);
  }
  const c2 = Math.max(c1 + 1, parseInt(els.ch2.value, 10) || c1 + 1);
  const v2 = Math.max(1, parseInt(els.v2.value, 10) || 1);
  return parsePassageReference(`${book.usfm}.${c1}.${v1}-${c2}.${v2}`);
}

function syncControlsFromQuery(q) {
  if (!q) return;
  els.book.value = q.bookId;
  els.scope.value = q.scope;
  els.ch1.value = String(q.chapterStart);
  if (q.verseStart != null) els.v1.value = String(q.verseStart);
  els.ch2.value = String(q.chapterEnd);
  if (q.verseEnd != null) els.v2.value = String(q.verseEnd);
  els.raw.value = q.rawInput || formatPassageRangeLabel(q);
  syncScopeVisibility();
}

function saveAnchor(scrollOffset = window.scrollY) {
  const anchor = coordinator?.buildReturnAnchor(null, scrollOffset, [...expanded]);
  if (!anchor) return;
  try {
    sessionStorage.setItem(ANCHOR_KEY, JSON.stringify({
      rawInput: anchor.query.rawInput || formatPassageRangeLabel(anchor.query),
      expandedSectionIds: anchor.expandedSectionIds,
      scrollOffset: anchor.scrollOffset,
    }));
  } catch {}
}

function badgeMeta(rel) {
  if (rel === LinkRelationType.DIRECT) return { cls: "pg-direct", text: "Directa" };
  if (rel === LinkRelationType.INDIRECT) return { cls: "pg-indirect", text: "Indirecta" };
  return { cls: "pg-thematic", text: "Temática documentada" };
}

function resolveTargetUrl(item) {
  const t = item.target || {};
  if (item.domain === "BIBLE" || item.domain === "CONCORDANCE") {
    return `../#libro=${encodeURIComponent(t.bookId || "")}&capitulo=${encodeURIComponent(t.chapter || "")}`;
  }
  if (item.domain === "ORIGINAL_TEXTS" || item.domain === "LXX" || item.domain === "PILOT_TRANSLATIONS") {
    const lang = item.langTag === "grc" || t.resourceId === "GRK_OT_PLUS" || t.resourceId === "TAGNT" || t.resourceId === "GRK_NT_WH_PLUS" ? "gr" : "he";
    const ed = t.resourceId || (item.domain === "LXX" ? "GRK_OT_PLUS" : "TAHOT");
    const params = new URLSearchParams({ idioma: lang, edicion: ed, libro: t.bookId || "", capitulo: String(t.chapter || 1) });
    if (t.verseStart != null) params.set("inicio", String(t.verseStart));
    return `../#${params.toString()}`;
  }
  if (item.domain === "STRONG") return `../strong/#${encodeURIComponent(t.resourceId || "")}`;
  if (item.domain === "DICTIONARY") return `../diccionario/#buscar=${encodeURIComponent(item.title || "")}`;
  if (item.domain === "STUDY_COMMENTS") {
    const work = /guzik/i.test(item.sourceLabel) ? "guzik" : /expositor/i.test(item.sourceLabel) ? "expositor" : "jfb";
    return `../estudio/#obra=${work}&libro=${encodeURIComponent(t.bookId || "")}&capitulo=${encodeURIComponent(t.chapter || "")}`;
  }
  if (item.domain === "INTERLINEAR") return `../interlineal/consulta-0943.html?v=ui9-opt2`;
  if (item.domain === "DOCUMENTS") return `../libros/#buscar=${encodeURIComponent(item.matchedRangeLabel || "")}`;
  if (item.domain === "HISTORY") return `../historia/`;
  if (item.domain === "RESEARCH") return `../../estudios/`;
  return `../`;
}

function renderSnapshot(snap) {
  lastSnap = snap;
  if (snap.versificationNotes?.length) {
    els.versBanner.hidden = false;
    els.versBanner.innerHTML = "";
    const strong = document.createElement("strong");
    strong.textContent = `Avisos de versificación (${snap.versificationNotes.length}): `;
    els.versBanner.appendChild(strong);
    els.versBanner.appendChild(document.createTextNode(
      snap.versificationNotes.slice(0, 5).map((n) => `${n.coordinate} · ${n.messageEs}`).join(" | ")
    ));
  } else {
    els.versBanner.hidden = true;
  }

  const totalItems = snap.sections.reduce((a, s) => a + s.totalCount, 0);
  const expectedCount = crossRefsMode ? CROSS_REF_SECTION_IDS.length : 12;
  const layerSuffix = crossRefsMode ? " · 4 capas · Paralelos sinópticos/AT→NT: sin corpus estructurado autorizado" : "";
  els.status.textContent = `${formatPassageRangeLabel(snap.query)} · ${snap.isComplete ? "Completado" : "Cargando…"} · ${totalItems} elementos (${snap.sections.length}/${expectedCount} secciones · ${snap.elapsedMs} ms)${layerSuffix}`;
  els.cancelBtn.hidden = Boolean(snap.isComplete);

  els.sections.innerHTML = "";
  if (crossRefsMode) {
    const reserve = document.createElement("p");
    reserve.className = "pg-section-note";
    reserve.textContent = "Capas activas: (1) Referencias editoriales explícitas · (2) Conexiones SN-research · (3) Vínculos indirectos y contexto · (4) Paralelos textuales documentales (LXX ↔ TM). Paralelos sinópticos, armonías Samuel–Reyes–Crónicas y tabla explícita AT→NT: sin corpus estructurado autorizado.";
    els.sections.appendChild(reserve);
  }
  const visibleSections = crossRefsMode
    ? CROSS_REF_LAYERS.flatMap((l) => l.sectionIds.map((id) => snap.sections.find((s) => s.sectionId === id)).filter(Boolean))
    : snap.sections;
  for (const sec of visibleSections) {
    const details = document.createElement("details");
    details.className = "pg-section";
    details.dataset.sectionId = sec.sectionId;
    if (expanded.has(sec.sectionId)) details.open = true;
    details.addEventListener("toggle", () => {
      if (details.open) expanded.add(sec.sectionId);
      else expanded.delete(sec.sectionId);
      saveAnchor();
    });

    const summary = document.createElement("summary");
    const bm = badgeMeta(sec.relationType);
    const badge = document.createElement("span");
    badge.className = `pg-badge ${bm.cls}`;
    badge.textContent = bm.text;
    const title = document.createElement("span");
    title.className = "pg-section-title";
    title.textContent = sec.title;
    const count = document.createElement("span");
    count.className = "pg-section-count";
    if (sec.completeness === "NOT_APPLICABLE") {
      count.textContent = `No aplicable · ${sec.elapsedMs} ms`;
    } else if (sec.completeness === "INDEX_MISSING") {
      count.textContent = `No instalado · ${sec.elapsedMs} ms`;
    } else if (sec.completeness === "REQUIRES_UNLOCK") {
      count.textContent = `Requiere desbloqueo`;
    } else if (sec.completeness === "ERROR") {
      count.textContent = `Error de lectura · ${sec.elapsedMs} ms`;
    } else if (sec.completeness === "PENDING_SCAN" && sec.loadedCount === 0) {
      count.textContent = "Buscando…";
    } else if (sec.completeness === "COMPLETE" && sec.totalCount === 0) {
      count.textContent = `0/0 · ausencia documental · ${sec.elapsedMs} ms`;
    } else {
      count.textContent = `${sec.loadedCount}/${sec.totalCount}${sec.completeness === "PENDING_SCAN" ? " (parcial)" : ""} · ${sec.elapsedMs} ms`;
    }
    summary.append(badge, title, count);
    details.appendChild(summary);

    const body = document.createElement("div");
    body.className = "pg-section-body";
    if (sec.warning) {
      const note = document.createElement("p");
      note.className = "pg-section-note";
      note.textContent = sec.warning;
      if (sec.completeness === "INDEX_MISSING" && sec.sectionId === "pilot_translations") {
        note.appendChild(document.createTextNode(" "));
        const recover = document.createElement("a");
        recover.className = "pg-item-link";
        recover.href = "../dispositivos/central/?destino=biblia&v=sync2#pilotPanel";
        recover.textContent = "Recuperar traducciones";
        note.appendChild(recover);
      } else if (sec.completeness === "INDEX_MISSING" && sec.sectionId === "lxx") {
        note.appendChild(document.createTextNode(" "));
        const recover = document.createElement("a");
        recover.className = "pg-item-link";
        recover.href = "../dispositivos/central/?destino=buscador";
        recover.textContent = "Abrir gestión privada";
        note.appendChild(recover);
      }
      body.appendChild(note);
    }
    if (!sec.items.length && !sec.warning) {
      const empty = document.createElement("p");
      empty.className = "pg-section-note";
      empty.textContent = sec.completeness === "NOT_APPLICABLE"
        ? "Este recurso no aplica al testamento o alcance del pasaje seleccionado."
        : sec.completeness === "INDEX_MISSING"
          ? "Este recurso no está instalado en este navegador."
          : sec.completeness === "ERROR"
            ? "Ocurrió un error al recuperar los datos de esta sección."
            : "Ausencia documental: no existen registros para este pasaje en la colección activa.";
      body.appendChild(empty);
    }

    for (const item of sec.items) {
      const card = document.createElement("article");
      card.className = "pg-item";
      const head = document.createElement("div");
      head.className = "pg-item-head";
      const itTitle = document.createElement("span");
      itTitle.className = "pg-item-title";
      itTitle.textContent = item.title;
      const itMeta = document.createElement("span");
      itMeta.className = "pg-item-meta";
      itMeta.textContent = [item.sourceLabel, item.scopeNote].filter(Boolean).join(" · ");
      head.append(itTitle, itMeta);

      const snip = document.createElement("p");
      snip.className = "pg-item-snippet";
      snip.textContent = item.snippet;
      if (item.langTag === "he" || item.langTag === "arc") {
        snip.setAttribute("dir", "rtl");
        snip.setAttribute("lang", item.langTag);
      } else if (item.langTag === "grc") {
        snip.setAttribute("dir", "ltr");
        snip.setAttribute("lang", "grc");
      }

      const foot = document.createElement("div");
      foot.className = "pg-item-foot";
      const link = document.createElement("a");
      link.className = "pg-item-link";
      link.href = resolveTargetUrl(item);
      link.textContent = "Abrir en fuente";
      link.addEventListener("click", () => saveAnchor());
      foot.appendChild(link);
      if (sec.sectionId === "strong_lexicon" && item.strongCodes?.length) {
        const wLink = document.createElement("a");
        wLink.className = "pg-item-link";
        wLink.href = `palabra.html?q=${encodeURIComponent(item.strongCodes[0])}`;
        wLink.textContent = `Guía por palabra (${item.strongCodes[0]})`;
        wLink.addEventListener("click", () => saveAnchor());
        foot.appendChild(wLink);
      }
      if ((sec.sectionId === "editorial_refs" || sec.sectionId === "research_sn") && item.target?.toBookId && item.target?.toChapter) {
        const toRef = `${item.target.toBookId}.${item.target.toChapter}${item.target.toVerseStart ? "." + item.target.toVerseStart : ""}`;
        const toLink = document.createElement("a");
        toLink.className = "pg-item-link";
        toLink.href = `pasaje.html?ref=${encodeURIComponent(toRef)}&vista=referencias`;
        toLink.textContent = `Explorar destino (${item.target.toLabel || toRef})`;
        toLink.addEventListener("click", () => saveAnchor());
        foot.appendChild(toLink);
      }
      if (sec.sectionId === "editorial_refs" && item.target?.bookId && item.target?.chapter && item.domain === "STUDY_COMMENTS") {
        const backRef = `${item.target.bookId}.${item.target.chapter}${item.target.verseStart ? "." + item.target.verseStart : ""}`;
        const bLink = document.createElement("a");
        bLink.className = "pg-item-link";
        bLink.href = `pasaje.html?ref=${encodeURIComponent(backRef)}&vista=referencias`;
        bLink.textContent = `Explorar pasaje origen`;
        bLink.addEventListener("click", () => saveAnchor());
        foot.appendChild(bLink);
      }
      const refTag = document.createElement("span");
      refTag.className = "pg-item-meta";
      refTag.textContent = item.matchedRangeLabel;
      foot.appendChild(refTag);

      card.append(head, snip, foot);
      body.appendChild(card);
    }

    if (sec.hasMore) {
      const moreBtn = document.createElement("button");
      moreBtn.type = "button";
      moreBtn.className = "btn-compact pg-more-btn";
      moreBtn.textContent = `Mostrar más (${sec.totalCount - sec.loadedCount} restantes)`;
      moreBtn.addEventListener("click", () => {
        const updated = coordinator.loadMore(sec.sectionId, sec.loadedCount, 25);
        if (updated && lastSnap) {
          const nextSections = lastSnap.sections.map((s) => (s.sectionId === sec.sectionId ? updated : s));
          renderSnapshot({ ...lastSnap, sections: nextSections });
        }
      });
      body.appendChild(moreBtn);
    }

    details.appendChild(body);
    els.sections.appendChild(details);
  }
}

function updatePrivateBanner() {
  const unlocked = Boolean(bridge?.isDocsUnlocked?.() || bridge?.isBibleUnlocked?.());
  if (unlocked) {
    els.privatePill.textContent = "Biblioteca privada: activa";
    els.privatePill.className = "status-pill status-ready";
    els.unlockLink.hidden = true;
    els.lockBtn.hidden = false;
  } else {
    els.privatePill.textContent = "Biblioteca privada: bloqueada (solo fuentes públicas)";
    els.privatePill.className = "status-pill status-locked";
    els.unlockLink.hidden = false;
    els.lockBtn.hidden = true;
  }
}

async function runGuide(rawOrQuery) {
  const baseQ = typeof rawOrQuery === "string" ? parsePassageReference(rawOrQuery) : rawOrQuery;
  if (!baseQ) {
    els.status.textContent = "No se reconoció la referencia bíblica. Usa p. ej. «Génesis 1:1-3», «Isaías 7:14» o «Salmos 119».";
    return;
  }
  const q = crossRefsMode && !(baseQ.includeSections?.length)
    ? { ...baseQ, includeSections: [...CROSS_REF_SECTION_IDS] }
    : baseQ;
  syncControlsFromQuery(q);
  els.cancelBtn.hidden = false;
  els.status.textContent = `Consultando ${formatPassageRangeLabel(q)}…`;
  saveAnchor(0);
  await coordinator.openGuide(q, (snap) => renderSnapshot(snap));
}

async function init() {
  applyVisualPrefs();
  populateBooks();
  syncScopeVisibility();

  const indexBuilder = new ExclusiveIndexBuilder();
  const baseUrl = new URL("../", window.location.href).href;
  const siteBaseUrl = new URL("../../", window.location.href).href;
  const provMap = {
    RESEARCH: createResearchProvider(siteBaseUrl, indexBuilder),
    STRONG: createStrongPublicProvider(baseUrl, indexBuilder),
  };

  try {
    bridge = new PrivateSessionBridge(baseUrl);
    await bridge.init?.();
    const privList = createPrivateProviders(bridge, baseUrl, indexBuilder) || [];
    for (const p of privList) {
      if (p?.domain && !provMap[p.domain]) provMap[p.domain] = p;
    }
  } catch {
    bridge = null;
  }
  updatePrivateBanner();

  const editorialLoader = createEditorialRefsLoader(bridge);
  coordinator = new PassageGuideCoordinator({
    providers: provMap,
    stepData: globalThis.SNBDAStepCoordinates || null,
    editorialRefsLoader: editorialLoader.loadEditorialRefs,
    // Reutiliza los códigos Strong ya recuperados en Textos originales / LXX / Interlineal (cero descifrados extra)
    lexicalTokenLoader: async () => {
      const tokens = [];
      for (const sid of ["originals", "lxx", "interlinear"]) {
        const items = coordinator?._fullItems?.get(sid) || [];
        for (const it of items) {
          for (const sc of it.strongCodes || []) {
            tokens.push({
              sourceEdition: it.sourceLabel,
              coordinate: it.matchedRangeLabel,
              lang: sc.startsWith("H") ? "HE" : "GRC",
              surfaceForm: "",
              strongCode: sc,
              glossEs: it.snippet ? it.snippet.slice(0, 72) : "",
            });
          }
        }
      }
      return tokens;
    },
  });

  els.scope.addEventListener("change", syncScopeVisibility);
  els.form.addEventListener("submit", (e) => {
    e.preventDefault();
    const raw = els.raw.value.trim();
    const q = raw ? (parsePassageReference(raw) || buildQueryFromControls()) : buildQueryFromControls();
    runGuide(q);
  });
  els.cancelBtn.addEventListener("click", () => {
    coordinator.cancelCurrent();
    els.cancelBtn.hidden = true;
    els.status.textContent = "Consulta cancelada por el usuario.";
  });
  document.querySelectorAll(".pg-example").forEach((btn) => {
    btn.addEventListener("click", () => runGuide(btn.dataset.ref));
  });
  els.fontDown.addEventListener("click", () => { currentFont -= 0.1; applyVisualPrefs(); });
  els.fontUp.addEventListener("click", () => { currentFont += 0.1; applyVisualPrefs(); });
  els.themeToggle.addEventListener("click", () => {
    currentTheme = currentTheme === "auto" ? "light" : currentTheme === "light" ? "dark" : "auto";
    applyVisualPrefs();
  });
  els.lockBtn.addEventListener("click", async () => {
    coordinator.revokePrivateAccess();
    await bridge?.lockAll?.();
    updatePrivateBanner();
    els.status.textContent = "Sesión privada cerrada. Se conservan las secciones públicas.";
    if (lastSnap) renderSnapshot({ ...lastSnap });
  });

  const modeFullBtn = $("pgModeFull");
  const modeRefsBtn = $("pgModeRefs");
  const syncModeUi = () => {
    modeFullBtn?.setAttribute("aria-pressed", String(!crossRefsMode));
    modeRefsBtn?.setAttribute("aria-pressed", String(crossRefsMode));
    if (crossRefsMode) {
      els.status.textContent = "Vista Referencias cruzadas (4 capas) · Paralelos sinópticos / AT→NT: sin corpus estructurado autorizado.";
    }
  };
  modeFullBtn?.addEventListener("click", () => {
    crossRefsMode = false;
    syncModeUi();
    if (lastSnap?.query) runGuide({ ...lastSnap.query, includeSections: [] });
  });
  modeRefsBtn?.addEventListener("click", () => {
    crossRefsMode = true;
    syncModeUi();
    if (lastSnap?.query) runGuide({ ...lastSnap.query, includeSections: [...CROSS_REF_SECTION_IDS] });
  });

  // Restaurar desde parámetro URL (?ref=...&vista=referencias) o ancla de retorno
  const params = new URLSearchParams(window.location.search);
  crossRefsMode = params.get("vista") === "referencias";
  syncModeUi();
  const urlRef = params.get("ref") || new URLSearchParams(window.location.hash.replace(/^#/, "")).get("ref");
  if (urlRef) {
    const pq = parsePassageReference(urlRef);
    await runGuide(pq && crossRefsMode ? { ...pq, includeSections: [...CROSS_REF_SECTION_IDS] } : urlRef);
    return;
  }
  try {
    const saved = JSON.parse(sessionStorage.getItem(ANCHOR_KEY) || "null");
    if (saved?.rawInput) {
      if (Array.isArray(saved.expandedSectionIds)) expanded = new Set(saved.expandedSectionIds);
      await runGuide(saved.rawInput);
      if (saved.scrollOffset) window.scrollTo(0, saved.scrollOffset);
    }
  } catch {}
}

init();
