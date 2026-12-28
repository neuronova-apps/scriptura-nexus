// SN-INV-04.05 · Interfaz de la Guía de investigación por palabra bíblica (SN Web).
// Privacidad: sessionStorage guarda exclusivamente parámetros de navegación (jamás texto descifrado; SN-SES-02).
import { ExclusiveIndexBuilder } from "../core/contracts.js?v=0306-1";
import { createResearchProvider } from "../providers/public-providers.js?v=0306-1";
import { PrivateSessionBridge, createPrivateProviders } from "../providers/private-providers.js?v=0306-5";
import { WordCrossRefKind, WordRelationLayer } from "./word-contracts.js?v=0404-1";
import { WordGuideCoordinator } from "./word-guide-coordinator.js?v=0404-1";
import { createWebWordGuideSources } from "./word-guide-sources.js?v=0405-1";

const ANCHOR_KEY = "sn-inv-word-anchor-v1";
const THEME_KEY = "sn-buscador-theme";
const FONT_KEY = "sn-buscador-font";
const FONT_MIN = 0.85;
const FONT_MAX = 1.4;
const DEFAULT_OPEN = new Set(["definitions", "senses_and_roots", "forms_and_morphology", "translations_glosses"]);

const $ = (id) => document.getElementById(id);
const els = {
  form: $("wgForm"),
  input: $("wgInput"),
  runBtn: $("wgRunBtn"),
  cancelBtn: $("wgCancelBtn"),
  privatePill: $("wgPrivatePill"),
  unlockLink: $("wgUnlockLink"),
  lockBtn: $("wgLockBtn"),
  xrefsBanner: $("wgCrossRefsBanner"),
  anomBanner: $("wgAnomaliesBanner"),
  status: $("wgStatus"),
  sections: $("wgSections"),
  fontDown: $("wgFontDown"),
  fontUp: $("wgFontUp"),
  themeToggle: $("wgThemeToggle"),
};

let coordinator = null;
let bridge = null;
let sourceBundle = null;
let expanded = new Set(DEFAULT_OPEN);
let lastSnap = null;
let currentFont = parseFloat(localStorage.getItem(FONT_KEY) || "1") || 1;
let currentTheme = localStorage.getItem(THEME_KEY) || "auto";

function applyVisualPrefs() {
  currentFont = Math.min(FONT_MAX, Math.max(FONT_MIN, currentFont));
  document.documentElement.style.setProperty("--sn-font-scale", String(currentFont.toFixed(2)));
  localStorage.setItem(FONT_KEY, String(currentFont.toFixed(2)));
  if (currentTheme === "light" || currentTheme === "dark") document.documentElement.setAttribute("data-theme", currentTheme);
  else document.documentElement.removeAttribute("data-theme");
  localStorage.setItem(THEME_KEY, currentTheme);
  if (els.themeToggle) els.themeToggle.textContent = `Tema: ${currentTheme === "light" ? "Claro" : currentTheme === "dark" ? "Oscuro" : "Auto"}`;
}

function saveAnchor(scrollOffset = window.scrollY) {
  const anchor = coordinator?.buildReturnAnchor(null, scrollOffset, [...expanded]);
  if (!anchor) return;
  try {
    sessionStorage.setItem(ANCHOR_KEY, JSON.stringify({
      rawInput: anchor.query.rawInput,
      expandedSectionIds: anchor.expandedSectionIds,
      scrollOffset: anchor.scrollOffset,
    }));
  } catch {}
}

function layerBadge(layer) {
  if (layer === WordRelationLayer.DIRECT_LEXICAL) return { cls: "pg-direct", text: "Léxica" };
  if (layer === WordRelationLayer.CONTEXTUAL_USAGE) return { cls: "pg-indirect", text: "Uso" };
  if (layer === WordRelationLayer.INDIRECT_REFERENCE) return { cls: "pg-indirect", text: "Indirecta" };
  return { cls: "pg-thematic", text: "Temática" };
}

function resolveTargetUrl(item) {
  const t = item.target || {};
  if (item.domain === "STRONG") return `../strong/#${encodeURIComponent(t.resourceId || item.title.split(" ")[0] || "")}`;
  if (item.domain === "DICTIONARY") return `../diccionario/#buscar=${encodeURIComponent(item.title || "")}`;
  if (item.domain === "DOCUMENTS") return `../libros/`;
  if (item.domain === "HISTORY") return `../historia/`;
  if (item.domain === "RESEARCH") return `../../estudios/`;
  if (item.domain === "STUDY_COMMENTS") return `../estudio/`;
  if (item.coordinate && /^[A-Z0-9]{3}\.\d+\.\d+/.test(item.coordinate)) {
    const [b, ch, v] = item.coordinate.split(".");
    const lang = item.isRtl ? "he" : "gr";
    const ed = t.edition || (item.isRtl ? "TAHOT" : "TAGNT");
    return `../#${new URLSearchParams({ idioma: lang, edicion: ed, libro: b, capitulo: ch, inicio: v }).toString()}`;
  }
  return `../`;
}

function renderSnapshot(snap) {
  lastSnap = snap;
  if (!snap) return;

  if (snap.crossRefs?.length) {
    els.xrefsBanner.hidden = false;
    els.xrefsBanner.innerHTML = "";
    const lbl = document.createElement("strong");
    lbl.textContent = "Remisiones documentadas: ";
    els.xrefsBanner.appendChild(lbl);
    for (const xr of snap.crossRefs.slice(0, 10)) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "wg-xref-chip";
      btn.textContent = `${xr.targetCode} (${xr.kind === WordCrossRefKind.ARAMAIC_HEBREW_CORRESP ? "arameo/hebreo" : "deriv."})`;
      btn.addEventListener("click", () => runWord(xr.targetCode));
      els.xrefsBanner.appendChild(btn);
    }
  } else {
    els.xrefsBanner.hidden = true;
  }

  if (snap.anomalies?.length) {
    els.anomBanner.hidden = false;
    els.anomBanner.textContent = snap.anomalies.map((a) => `Nota documental (${a.source}): ${a.messageEs}`).join(" | ");
  } else {
    els.anomBanner.hidden = true;
  }

  const totalItems = snap.sections.reduce((a, s) => a + s.totalCount, 0);
  els.status.textContent = `${snap.query.rawInput} · ${snap.isComplete ? "Completado" : "Cargando…"} · ${totalItems} elementos (${snap.sections.length}/7 secciones · ${snap.elapsedMs} ms)`;
  els.cancelBtn.hidden = Boolean(snap.isComplete);

  els.sections.innerHTML = "";
  for (const sec of snap.sections) {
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
    const bm = layerBadge(sec.layer);
    const badge = document.createElement("span");
    badge.className = `pg-badge ${bm.cls}`;
    badge.textContent = bm.text;
    const title = document.createElement("span");
    title.className = "pg-section-title";
    title.textContent = sec.title;
    const count = document.createElement("span");
    count.className = "pg-section-count";
    count.textContent = sec.completeness === "REQUIRES_UNLOCK"
      ? "Requiere desbloqueo"
      : `${sec.loadedCount}/${sec.totalCount} · ${sec.elapsedMs} ms`;
    summary.append(badge, title, count);
    details.appendChild(summary);

    const body = document.createElement("div");
    body.className = "pg-section-body";
    if (sec.warning) {
      const note = document.createElement("p");
      note.className = "pg-section-note";
      note.textContent = sec.warning;
      body.appendChild(note);
    }
    if (!sec.items.length && !sec.warning) {
      const empty = document.createElement("p");
      empty.className = "pg-section-note";
      empty.textContent = "Ausencia documental: sin registros para esta consulta en la colección activa.";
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
      if (item.isRtl) itTitle.setAttribute("dir", "rtl");
      else if (item.langTag === "grc") { itTitle.setAttribute("dir", "ltr"); itTitle.setAttribute("lang", "grc"); }
      const itMeta = document.createElement("span");
      itMeta.className = "pg-item-meta";
      itMeta.textContent = item.sourceLabel || "";
      head.append(itTitle, itMeta);

      const snip = document.createElement("p");
      snip.className = "pg-item-snippet";
      snip.textContent = item.snippet;
      if (item.isRtl) snip.setAttribute("dir", "rtl");
      else if (item.langTag === "grc") { snip.setAttribute("dir", "ltr"); snip.setAttribute("lang", "grc"); }

      const foot = document.createElement("div");
      foot.className = "pg-item-foot";
      const link = document.createElement("a");
      link.className = "pg-item-link";
      link.href = resolveTargetUrl(item);
      link.textContent = "Abrir en fuente";
      link.addEventListener("click", () => saveAnchor());
      foot.appendChild(link);
      if (item.coordinate) {
        const refTag = document.createElement("span");
        refTag.className = "pg-item-meta";
        refTag.textContent = item.coordinate;
        foot.appendChild(refTag);
      }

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
          renderSnapshot({ ...lastSnap, sections: lastSnap.sections.map((s) => (s.sectionId === sec.sectionId ? updated : s)) });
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
  els.privatePill.textContent = unlocked ? "Biblioteca privada: activa" : "Biblioteca privada: bloqueada (solo fuentes públicas)";
  els.privatePill.className = `status-pill ${unlocked ? "status-ready" : "status-locked"}`;
  els.unlockLink.hidden = unlocked;
  els.lockBtn.hidden = !unlocked;
}

async function runWord(raw) {
  const q = coordinator?.resolveQuery(raw);
  if (!q) {
    els.status.textContent = "Introduce un código Strong (p. ej. H2617, G3056), lema o término en español.";
    return;
  }
  els.input.value = q.rawInput;
  els.cancelBtn.hidden = false;
  els.status.textContent = `Consultando «${q.rawInput}»…`;
  saveAnchor(0);
  const snap = await coordinator.openGuide(q, (s) => renderSnapshot(s));
  if (snap) renderSnapshot(snap);
}

async function init() {
  applyVisualPrefs();
  const indexBuilder = new ExclusiveIndexBuilder();
  const baseUrl = new URL("../", window.location.href).href;
  const siteBaseUrl = new URL("../../", window.location.href).href;
  const provMap = { RESEARCH: createResearchProvider(siteBaseUrl, indexBuilder) };

  try {
    bridge = new PrivateSessionBridge(baseUrl);
    await bridge.init?.();
    for (const p of createPrivateProviders(bridge, baseUrl, indexBuilder) || []) {
      if (p?.domain && !provMap[p.domain]) provMap[p.domain] = p;
    }
  } catch {
    bridge = null;
  }
  updatePrivateBanner();

  sourceBundle = await createWebWordGuideSources({ bridge, providers: provMap, baseUrl });
  coordinator = new WordGuideCoordinator({ sources: sourceBundle.sources, morphRegistry: sourceBundle.morphRegistry });

  els.form.addEventListener("submit", (e) => {
    e.preventDefault();
    runWord(els.input.value.trim());
  });
  els.cancelBtn.addEventListener("click", () => {
    coordinator.cancelCurrent();
    els.cancelBtn.hidden = true;
    els.status.textContent = "Consulta cancelada por el usuario.";
  });
  document.querySelectorAll(".wg-example").forEach((btn) => {
    btn.addEventListener("click", () => runWord(btn.dataset.word));
  });
  els.fontDown.addEventListener("click", () => { currentFont -= 0.1; applyVisualPrefs(); });
  els.fontUp.addEventListener("click", () => { currentFont += 0.1; applyVisualPrefs(); });
  els.themeToggle.addEventListener("click", () => {
    currentTheme = currentTheme === "auto" ? "light" : currentTheme === "light" ? "dark" : "auto";
    applyVisualPrefs();
  });
  els.lockBtn.addEventListener("click", async () => {
    sourceBundle?.sources?.clearPrivateCaches?.();
    coordinator.revokePrivateAccess();
    await bridge?.lockAll?.();
    updatePrivateBanner();
    els.status.textContent = "Sesión privada cerrada. Se conservan las definiciones públicas.";
    if (lastSnap) renderSnapshot({ ...lastSnap });
  });

  const params = new URLSearchParams(window.location.search);
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const qParam = params.get("q") || hashParams.get("q");
  if (qParam) {
    await runWord(qParam);
    return;
  }
  try {
    const saved = JSON.parse(sessionStorage.getItem(ANCHOR_KEY) || "null");
    if (saved?.rawInput) {
      if (Array.isArray(saved.expandedSectionIds)) expanded = new Set(saved.expandedSectionIds);
      await runWord(saved.rawInput);
      if (saved.scrollOffset) window.scrollTo(0, saved.scrollOffset);
    }
  } catch {}
}

init();
