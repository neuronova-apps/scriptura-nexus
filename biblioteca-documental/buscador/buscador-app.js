// SN-INV-01.08 · Interfaz del buscador bibliográfico integral de SN Web.
// Privacidad: sessionStorage guarda EXCLUSIVAMENTE parámetros de consulta/filtros/página/scrollY (jamás resultados descifrados).
import {
  BUSCADOR_ASSET_VERSION,
  BUSCADOR_BUILD_VERSION,
  BooleanEvaluationState,
  DOMAIN_LABEL,
  DOMAIN_META,
  ExclusiveIndexBuilder,
  ResultCompleteness,
} from "./core/contracts.js?v=0209-1";
import { FederatedSearchCoordinator } from "./core/coordinator.js?v=0209-1";
import { CANON_BOOKS } from "./core/query-parser.js?v=0209-1";
import {
  createHechosProvider,
  createResearchProvider,
  createStrongPublicProvider,
} from "./providers/public-providers.js?v=0209-1";
import { PrivateSessionBridge, createPrivateProviders } from "./providers/private-providers.js?v=0209-1";
import { clearEncryptedIndexes, getEncryptedIndexMeta } from "./core/encrypted-index.js?v=0209-1";
import { FACET_OPTIONS, groupLemmaInflectedForms, hasActiveLinguisticFilters } from "./core/linguistic-research.js?v=0209-1";

const PAGE_SIZE = 25;
const ANCHOR_KEY = "sn-inv-buscador-anchor-v1";
const THEME_KEY = "sn-buscador-theme";
const FONT_KEY = "sn-buscador-font";
const FONT_MIN = 0.85;
const FONT_MAX = 1.4;

const $ = (id) => document.getElementById(id);

const els = {
  form: $("searchForm"),
  input: $("queryInput"),
  searchBtn: $("searchBtn"),
  cancelBtn: $("cancelBtn"),
  clearBtn: $("clearBtn"),
  continueBtn: $("continueBtn"),
  filtersPanel: $("filtersPanel"),
  scopeFilter: $("scopeFilter"),
  domainFilter: $("domainFilter"),
  langFilter: $("langFilter"),
  bookFilter: $("bookFilter"),
  modeFilter: $("modeFilter"),
  diacriticsFilter: $("diacriticsFilter"),
  sortFilter: $("sortFilter"),
  includeTechFilter: $("includeTechFilter"),
  lingFiltersPanel: $("lingFiltersPanel"),
  editionFilter: $("editionFilter"),
  lemmaFilter: $("lemmaFilter"),
  formFilter: $("formFilter"),
  rootFilter: $("rootFilter"),
  strongFilter: $("strongFilter"),
  facetPos: $("facetPos"),
  facetGender: $("facetGender"),
  facetNumber: $("facetNumber"),
  facetPerson: $("facetPerson"),
  facetCase: $("facetCase"),
  facetTense: $("facetTense"),
  facetMood: $("facetMood"),
  facetVoice: $("facetVoice"),
  facetStem: $("facetStem"),
  facetState: $("facetState"),
  lemmaFormsBtn: $("lemmaFormsBtn"),
  clearLingBtn: $("clearLingBtn"),
  lemmaFormsBox: $("lemmaFormsBox"),
  publicStatusPill: $("publicStatusPill"),
  privateStatusPill: $("privateStatusPill"),
  unlockLink: $("unlockLink"),
  lockPrivateBtn: $("lockPrivateBtn"),
  statusLine: $("statusLine"),
  elapsedMeta: $("elapsedMeta"),
  booleanBanner: $("booleanBanner"),
  warningBanner: $("warningBanner"),
  domainChips: $("domainChips"),
  coverageStrip: $("coverageStrip"),
  resultsList: $("resultsList"),
  paginationBar: $("paginationBar"),
  firstPageBtn: $("firstPageBtn"),
  prevPageBtn: $("prevPageBtn"),
  nextPageBtn: $("nextPageBtn"),
  lastPageBtn: $("lastPageBtn"),
  backToTopBtn: $("backToTopBtn"),
  pageInfo: $("pageInfo"),
  themeToggle: $("themeToggle"),
  fontDown: $("fontDown"),
  fontUp: $("fontUp"),
  diagRefreshBtn: $("diagRefreshBtn"),
  diagCopyBtn: $("diagCopyBtn"),
  clearCompactIdxBtn: $("clearCompactIdxBtn"),
  reloadCodeBtn: $("reloadCodeBtn"),
  buildVersionLabel: $("buildVersionLabel"),
  diagOutput: $("diagOutput"),
};

const indexBuilder = new ExclusiveIndexBuilder();
const bridge = new PrivateSessionBridge();
const publicProviders = [
  createResearchProvider("../../", indexBuilder),
  createHechosProvider("../../", indexBuilder),
  createStrongPublicProvider("../strong/", indexBuilder),
];
const privateProviders = createPrivateProviders(bridge, "../", indexBuilder);
const coordinator = new FederatedSearchCoordinator([...publicProviders, ...privateProviders]);

let latestSnapshot = null;
let selectedChipDomain = "";
let currentPage = 0;
let renderTimer = null;
let pendingRender = false;
let currentTimeoutMs = 0;
let activeQueryText = "";
let scrollToRestore = null;
let autoContinueTimer = null;
let autoContinueStopped = false;
let lastScannedSum = -1;
const IL_COMPACT_IDX_NAME = "il-strong-index-v2";
const STRONG_OCC_IDX_NAME = "sn-web-strong-occ-v1";
let lastCompactIdxMeta = {
  [IL_COMPACT_IDX_NAME]: { exists: false, sizeBytes: 0, gzip: false, updatedAt: null },
  [STRONG_OCC_IDX_NAME]: { exists: false, sizeBytes: 0, gzip: false, updatedAt: null },
};
const providerByDomain = new Map(privateProviders.map((p) => [p.domain, p]));

async function refreshCompactIndexMeta() {
  try {
    const [ilMeta, occMeta] = await Promise.all([
      getEncryptedIndexMeta(IL_COMPACT_IDX_NAME),
      getEncryptedIndexMeta(STRONG_OCC_IDX_NAME),
    ]);
    lastCompactIdxMeta = {
      [IL_COMPACT_IDX_NAME]: ilMeta,
      [STRONG_OCC_IDX_NAME]: occMeta,
    };
  } catch {
    // conserva el último valor conocido
  }
}

function applyTheme(mode) {
  if (mode === "light" || mode === "dark") {
    document.documentElement.setAttribute("data-theme", mode);
  } else {
    document.documentElement.removeAttribute("data-theme");
    mode = "auto";
  }
  const labels = { auto: "Tema: Auto", light: "Tema: Claro", dark: "Tema: Oscuro" };
  els.themeToggle.textContent = labels[mode] || "Tema: Auto";
  try { localStorage.setItem(THEME_KEY, mode); } catch {}
}

function applyFontScale(scale) {
  const clamped = Math.max(FONT_MIN, Math.min(FONT_MAX, Math.round(scale * 100) / 100));
  document.documentElement.style.setProperty("--sn-font-scale", String(clamped));
  try { localStorage.setItem(FONT_KEY, String(clamped)); } catch {}
  return clamped;
}

function populateFilters() {
  for (const meta of DOMAIN_META) {
    const opt = document.createElement("option");
    opt.value = meta.id;
    opt.textContent = meta.scope === "public" ? `${meta.label} (público)` : `${meta.label} (privado)`;
    els.domainFilter.appendChild(opt);
  }
  for (const { code, name } of CANON_BOOKS) {
    const opt = document.createElement("option");
    opt.value = code;
    opt.textContent = name;
    els.bookFilter.appendChild(opt);
  }
  const fillSelect = (selectEl, values) => {
    if (!selectEl) return;
    for (const v of values) {
      const opt = document.createElement("option");
      opt.value = v;
      opt.textContent = v;
      selectEl.appendChild(opt);
    }
  };
  fillSelect(els.facetPos, FACET_OPTIONS.pos);
  fillSelect(els.facetGender, FACET_OPTIONS.gender);
  fillSelect(els.facetNumber, FACET_OPTIONS.number);
  fillSelect(els.facetPerson, FACET_OPTIONS.person);
  fillSelect(els.facetCase, FACET_OPTIONS.case);
  fillSelect(els.facetTense, FACET_OPTIONS.tense);
  fillSelect(els.facetMood, FACET_OPTIONS.mood);
  fillSelect(els.facetVoice, FACET_OPTIONS.voice);
  fillSelect(els.facetStem, FACET_OPTIONS.stem);
  fillSelect(els.facetState, FACET_OPTIONS.state);
}

function updateFacetVisibility() {
  const lang = els.langFilter?.value || "AUTO";
  const ed = els.editionFilter?.value || "";
  const isSemitic = lang === "HE" || lang === "ARC" || ed === "TAHOT" || ed === "HEB_OT_PLUS";
  const isGreek = lang === "GRC" || ed === "GRK_OT_PLUS" || ed === "TAGNT" || ed === "GRK_NT_WH_PLUS";
  for (const node of document.querySelectorAll(".facet-greek")) {
    node.classList.toggle("ling-hidden", isSemitic && !isGreek);
  }
  for (const node of document.querySelectorAll(".facet-semitic")) {
    node.classList.toggle("ling-hidden", isGreek && !isSemitic);
  }
}

function readMorphAxes() {
  const axes = {};
  const add = (axis, elNode) => {
    const val = elNode?.value?.trim();
    if (val) axes[axis] = [val];
  };
  add("Categoría", els.facetPos);
  add("Género", els.facetGender);
  add("Número", els.facetNumber);
  add("Persona", els.facetPerson);
  const lang = els.langFilter?.value || "AUTO";
  const ed = els.editionFilter?.value || "";
  const isSemitic = lang === "HE" || lang === "ARC" || ed === "TAHOT" || ed === "HEB_OT_PLUS";
  const isGreek = lang === "GRC" || ed === "GRK_OT_PLUS" || ed === "TAGNT" || ed === "GRK_NT_WH_PLUS";
  if (!isSemitic || isGreek) {
    add("Caso", els.facetCase);
    add("Tiempo", els.facetTense);
    add("Modo", els.facetMood);
    add("Voz", els.facetVoice);
  }
  if (!isGreek || isSemitic) {
    add("Patrón verbal", els.facetStem);
    add("Estado", els.facetState);
  }
  return axes;
}

function clearLinguisticControls() {
  if (els.editionFilter) els.editionFilter.value = "";
  if (els.lemmaFilter) els.lemmaFilter.value = "";
  if (els.formFilter) els.formFilter.value = "";
  if (els.rootFilter) els.rootFilter.value = "";
  if (els.strongFilter) els.strongFilter.value = "";
  for (const sel of [
    els.facetPos, els.facetGender, els.facetNumber, els.facetPerson,
    els.facetCase, els.facetTense, els.facetMood, els.facetVoice,
    els.facetStem, els.facetState,
  ]) {
    if (sel) sel.value = "";
  }
  if (els.lemmaFormsBox) {
    els.lemmaFormsBox.hidden = true;
    els.lemmaFormsBox.replaceChildren();
  }
  updateFacetVisibility();
}

function readUiOptions({ timeoutMs = 0, sliceBudgetMs = 4500, resume = false } = {}) {
  const domainVal = els.domainFilter.value;
  const bookVal = els.bookFilter.value;
  const modeVal = els.modeFilter.value;
  const edVal = els.editionFilter?.value || "";
  const lemVal = els.lemmaFilter?.value?.trim() || "";
  const frmVal = els.formFilter?.value?.trim() || "";
  const rtVal = els.rootFilter?.value?.trim() || "";
  const stVal = els.strongFilter?.value?.trim() || "";
  return {
    filters: {
      scope: els.scopeFilter.value,
      domains: domainVal ? [domainVal] : [],
      editions: edVal ? [edVal] : [],
      language: els.langFilter.value,
      bookIds: bookVal ? [bookVal] : [],
      includePrivate: els.scopeFilter.value !== "public",
      includeTechnical: els.includeTechFilter.checked,
      lemmas: lemVal ? [lemVal] : [],
      forms: frmVal ? [frmVal] : [],
      roots: rtVal ? [rtVal] : [],
      strongCodes: stVal ? [stVal] : [],
      morphAxes: readMorphAxes(),
    },
    modeOverride: modeVal || null,
    exactDiacritics: els.diacriticsFilter.value === "1",
    sortMode: els.sortFilter.value,
    timeoutMs,
    sliceBudgetMs,
    resume,
    limitPerProvider: domainVal ? 2000 : 500,
  };
}

function saveUiAnchor(scrollY = window.scrollY) {
  // SOLO metadatos de UI — jamás texto descifrado ni resultados privados.
  const payload = {
    q: els.input.value.trim(),
    scope: els.scopeFilter.value,
    domain: els.domainFilter.value,
    chipDomain: selectedChipDomain,
    lang: els.langFilter.value,
    book: els.bookFilter.value,
    mode: els.modeFilter.value,
    diacritics: els.diacriticsFilter.value,
    sort: els.sortFilter.value,
    includeTech: els.includeTechFilter.checked,
    edition: els.editionFilter?.value || "",
    lemma: els.lemmaFilter?.value?.trim() || "",
    form: els.formFilter?.value?.trim() || "",
    root: els.rootFilter?.value?.trim() || "",
    strong: els.strongFilter?.value?.trim() || "",
    morphAxes: readMorphAxes(),
    page: currentPage,
    scrollY: Math.max(0, Math.round(scrollY)),
  };
  try { sessionStorage.setItem(ANCHOR_KEY, JSON.stringify(payload)); } catch {}
}

function readUiAnchor() {
  try {
    const raw = sessionStorage.getItem(ANCHOR_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw);
    return p && typeof p === "object" ? p : null;
  } catch {
    return null;
  }
}

function updateSessionBanner() {
  const st = bridge.status();
  els.publicStatusPill.textContent = "Fuentes públicas disponibles";

  const anyUnlocked = st.bibleUnlocked || st.docsUnlocked;
  if (st.bibleUnlocked && st.docsUnlocked) {
    els.privateStatusPill.textContent = "Biblioteca privada abierta";
  } else if (st.bibleUnlocked) {
    els.privateStatusPill.textContent = "Biblias abiertas · Documentos cerrados";
  } else if (st.docsUnlocked) {
    els.privateStatusPill.textContent = "Documentos abiertos · Biblias cerradas";
  } else {
    els.privateStatusPill.textContent = "Biblioteca privada cerrada";
  }
  els.privateStatusPill.className = `status-pill ${anyUnlocked ? "status-ready" : "status-locked"}`;
  els.unlockLink.hidden = st.bibleUnlocked && st.docsUnlocked;
  els.lockPrivateBtn.hidden = !anyUnlocked;
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function completenessLabel(comp) {
  const map = {
    [ResultCompleteness.COMPLETE]: "completo",
    [ResultCompleteness.PROVISIONAL]: "provisional",
    [ResultCompleteness.PENDING_SCAN]: "pendiente",
    [ResultCompleteness.TRUNCATED_LIMIT]: "límite aplicado",
    [ResultCompleteness.TIMED_OUT]: "tiempo límite",
    [ResultCompleteness.CANCELLED]: "cancelado",
    [ResultCompleteness.ERROR]: "error",
    [ResultCompleteness.REQUIRES_UNLOCK]: "requiere sesión",
    [ResultCompleteness.INDEX_MISSING]: "no importado",
  };
  return map[comp] || comp;
}

function renderHitCard(hit) {
  const card = el("article", "hit-card");
  if (hit.langTag === "he" || hit.langTag === "arc") {
    card.setAttribute("dir", "auto");
  }

  const meta = el("div", "hit-meta-row");
  meta.appendChild(el("span", "hit-source", hit.sourceLabel));
  if (hit.canonicalRef) {
    meta.appendChild(el("span", "hit-badge", hit.canonicalRef));
  }
  if (hit.isPrivate) {
    meta.appendChild(el("span", "hit-badge hit-badge-private", "Privado"));
  }
  card.appendChild(meta);

  const title = el("h4", "hit-title");
  if (hit.url) {
    const link = el("a", "", hit.title);
    link.href = hit.url;
    link.addEventListener("click", () => saveUiAnchor(window.scrollY));
    title.appendChild(link);
  } else {
    title.textContent = hit.title;
  }
  card.appendChild(title);

  if (hit.snippet) {
    const snip = el("p", "hit-snippet", hit.snippet);
    if (hit.langTag === "he" || hit.langTag === "arc") snip.setAttribute("dir", "auto");
    card.appendChild(snip);
  }

  if (hit.strongCodes?.length) {
    const foot = el("div", "hit-foot");
    foot.appendChild(el("span", "", "Strong:"));
    for (const code of hit.strongCodes.slice(0, 6)) {
      const strongLink = el("a", "hit-badge", code);
      strongLink.href = `../strong/#${encodeURIComponent(code)}`;
      strongLink.addEventListener("click", () => saveUiAnchor(window.scrollY));
      foot.appendChild(strongLink);
    }
    card.appendChild(foot);
  }

  return card;
}

function getFilteredHits(snap) {
  if (!snap) return [];
  if (!selectedChipDomain) return snap.hits;
  return snap.hits.filter((h) => h.domain === selectedChipDomain);
}

function getPagedView(snap) {
  if (!snap) return { total: 0, hits: [], onDemand: false };
  const activeDomain = selectedChipDomain || els.domainFilter.value || "";
  const prov = activeDomain ? providerByDomain.get(activeDomain) : null;
  if (prov && typeof prov.getPage === "function") {
    const start = currentPage * PAGE_SIZE;
    const pg = prov.getPage(start, PAGE_SIZE);
    if (pg.total > 0) return { total: pg.total, hits: pg.hits, onDemand: true };
  }
  const filtered = getFilteredHits(snap);
  const start = currentPage * PAGE_SIZE;
  return { total: filtered.length, hits: filtered.slice(start, start + PAGE_SIZE), onDemand: false };
}

function renderDomainChips(snap) {
  els.domainChips.replaceChildren();
  if (!snap || !snap.hits.length) return;

  const allBtn = el("button", "domain-chip", `Todos (${snap.hits.length})`);
  allBtn.type = "button";
  allBtn.setAttribute("aria-pressed", String(!selectedChipDomain));
  allBtn.addEventListener("click", () => {
    selectedChipDomain = "";
    currentPage = 0;
    saveUiAnchor(0);
    renderSnapshot(latestSnapshot);
  });
  els.domainChips.appendChild(allBtn);

  for (const meta of DOMAIN_META) {
    const count = snap.facetCountsByDomain[meta.id] || 0;
    if (!count) continue;
    const b = snap.batches?.[meta.id];
    const est = b?.totalEstimated || count;
    const pUnits = b?.pendingUnits || 0;
    const suffix = pUnits > 0 ? "…" : "";
    const label = est > count
      ? `${meta.label} (${count} de ${est}${suffix})`
      : `${meta.label} (${count}${suffix})`;
    const btn = el("button", "domain-chip", label);
    btn.type = "button";
    btn.setAttribute("aria-pressed", String(selectedChipDomain === meta.id));
    btn.addEventListener("click", () => {
      selectedChipDomain = selectedChipDomain === meta.id ? "" : meta.id;
      currentPage = 0;
      saveUiAnchor(0);
      renderSnapshot(latestSnapshot);
    });
    els.domainChips.appendChild(btn);
  }
}

function renderSnapshot(snap) {
  if (!snap) return;

  const paged = getPagedView(snap);
  const totalPages = Math.max(1, Math.ceil(paged.total / PAGE_SIZE));
  if (currentPage >= totalPages) currentPage = totalPages - 1;
  if (currentPage < 0) currentPage = 0;

  const pendingUnitsSum = Object.values(snap.batches || {}).reduce((s, b) => s + (b.pendingUnits || 0), 0);
  const unloadedSum = Object.values(snap.batches || {}).reduce((s, b) => s + (b.unloadedMatches || 0), 0);
  const willAutoContinue = snap.isFinished && !snap.isCancelled && !autoContinueStopped && pendingUnitsSum > 0;

  // Estado principal limpio para lectura e investigación
  const hitLabel = `${snap.hits.length} ${snap.hits.length === 1 ? "coincidencia" : "coincidencias"}`;
  if (!snap.isFinished || willAutoContinue) {
    els.statusLine.textContent = `Buscando en los recursos pendientes… ${hitLabel} hasta ahora.`;
  } else if (snap.isTimedOut) {
    els.statusLine.textContent = `La búsqueda alcanzó el tiempo límite · ${hitLabel} obtenidas.`;
  } else if (snap.isCancelled) {
    els.statusLine.textContent = `Consulta cancelada · ${hitLabel} previas.`;
  } else if (unloadedSum > 0) {
    els.statusLine.textContent = `${snap.reconciliation?.matchedTotal || snap.hits.length} coincidencias totales · mostrando las primeras ${snap.hits.length} (selecciona el recurso para paginar todas).`;
  } else {
    els.statusLine.textContent = `${hitLabel} encontradas.`;
  }
  els.elapsedMeta.textContent = `${snap.totalElapsedMs} ms`;
  els.cancelBtn.hidden = snap.isFinished && !willAutoContinue;

  els.continueBtn.hidden = !(pendingUnitsSum > 0 && (autoContinueStopped || snap.isCancelled));

  // Aviso booleano explícito
  if (snap.query?.requireCompleteForBoolean && !snap.booleanIntegrityOk) {
    const label = snap.booleanState === BooleanEvaluationState.PENDING_PROCESSING
      ? "pendiente de procesamiento"
      : "provisional";
    els.booleanBanner.textContent = `Consulta booleana ${label}: algunos recursos no terminaron o están bloqueados, por lo que no se afirma exhaustividad total.`;
    els.booleanBanner.hidden = false;
  } else {
    els.booleanBanner.hidden = true;
    els.booleanBanner.textContent = "";
  }

  // Avisos secundarios (bloqueados / no importados / errores aislados)
  const visibleWarnings = (snap.warnings || []).filter((w) => !w.startsWith("Resultado booleano incompleto"));
  if (visibleWarnings.length) {
    els.warningBanner.textContent = visibleWarnings.slice(0, 4).join(" · ");
    els.warningBanner.hidden = false;
  } else {
    els.warningBanner.hidden = true;
    els.warningBanner.textContent = "";
  }

  // Resumen de cobertura por recurso
  const batchEntries = Object.values(snap.batches || {});
  if (batchEntries.length) {
    els.coverageStrip.textContent = batchEntries
      .map((b) => `${DOMAIN_LABEL[b.domain] || b.domain}: ${b.hits?.length || 0} (${completenessLabel(b.completeness)})`)
      .join(" · ");
    els.coverageStrip.hidden = false;
  } else {
    els.coverageStrip.hidden = true;
  }

  renderDomainChips(snap);

  // Lista paginada (bajo demanda para Biblias/Concordancia cuando se filtra por ese recurso)
  els.resultsList.replaceChildren();
  const pageHits = paged.hits;

  if (!pageHits.length) {
    const msg = snap.isFinished
      ? "No se encontraron coincidencias con los filtros actuales."
      : "Esperando resultados de los recursos disponibles…";
    els.resultsList.appendChild(el("div", "empty-state", msg));
  } else if (els.sortFilter.value === "BY_DOMAIN" && !selectedChipDomain) {
    let lastDomain = null;
    for (const hit of pageHits) {
      if (hit.domain !== lastDomain) {
        lastDomain = hit.domain;
        const head = el("div", "result-group-head");
        head.appendChild(el("h3", "", DOMAIN_LABEL[hit.domain] || hit.domain));
        const totalDom = snap.facetCountsByDomain[hit.domain] || 0;
        const batch = snap.batches?.[hit.domain];
        head.appendChild(el(
          "span",
          "result-group-meta",
          `${totalDom} ${totalDom === 1 ? "coincidencia" : "coincidencias"}`
        ));
        els.resultsList.appendChild(head);
      }
      els.resultsList.appendChild(renderHitCard(hit));
    }
  } else {
    for (const hit of pageHits) {
      els.resultsList.appendChild(renderHitCard(hit));
    }
  }

  // Paginación
  if (paged.total > PAGE_SIZE) {
    els.paginationBar.hidden = false;
    els.pageInfo.textContent = `Página ${currentPage + 1} de ${totalPages} (${paged.total} resultados)`;
    els.firstPageBtn.disabled = currentPage === 0;
    els.prevPageBtn.disabled = currentPage === 0;
    els.nextPageBtn.disabled = currentPage >= totalPages - 1;
    els.lastPageBtn.disabled = currentPage >= totalPages - 1;
  } else {
    els.paginationBar.hidden = true;
  }

  if (snap.isFinished && scrollToRestore != null) {
    const y = scrollToRestore;
    scrollToRestore = null;
    requestAnimationFrame(() => window.scrollTo(0, y));
  }
  updateDiagnostics();
}

function buildDiagnosticSummary() {
  const st = bridge.status();
  const snap = latestSnapshot;
  const mem = performance?.memory;
  const domainStats = {};
  for (const [dom, b] of Object.entries(snap?.batches || {})) {
    domainStats[dom] = {
      hits: b.hits?.length || 0,
      totalEstimated: b.totalEstimated || 0,
      completeness: b.completeness,
      elapsedMs: Math.round(b.elapsedMs || 0),
      scannedUnits: b.scannedUnits || 0,
      totalUnits: b.totalUnits || 0,
      pendingUnits: b.pendingUnits ?? Math.max(0, (b.totalUnits || 0) - (b.scannedUnits || 0)),
      unloadedMatches: b.unloadedMatches ?? Math.max(0, (b.totalEstimated || 0) - (b.hits?.length || 0)),
      hasWarning: Boolean(b.warning),
    };
  }
  return {
    schema: "SN-INV-01-08-1-VAL-METRICS",
    buildVersion: BUSCADOR_BUILD_VERSION,
    assetVersion: BUSCADOR_ASSET_VERSION,
    origin: location.origin,
    timestamp: new Date().toISOString(),
    compactIndexes: lastCompactIdxMeta,
    vaults: {
      bibleUnlocked: st.bibleUnlocked,
      bibleEditionsCount: st.bibleEditions.length,
      bibleEditions: st.bibleEditions,
      docsUnlocked: st.docsUnlocked,
      docsEntriesCount: st.docsTotalEntries,
      activeStores: st.activeStores,
      totalStores: st.totalStores,
      stores: st.stores,
    },
    memory: mem ? {
      usedJSHeapMB: Math.round((mem.usedJSHeapSize / 1048576) * 10) / 10,
      totalJSHeapMB: Math.round((mem.totalJSHeapSize / 1048576) * 10) / 10,
    } : null,
    lastQuery: snap ? {
      modes: snap.query?.modes || [],
      totalElapsedMs: snap.totalElapsedMs,
      completedProviders: snap.completedProviders,
      totalProviders: snap.totalProviders,
      isFinished: snap.isFinished,
      isTimedOut: snap.isTimedOut,
      isCancelled: snap.isCancelled,
      booleanIntegrityOk: snap.booleanIntegrityOk,
      booleanState: snap.booleanState,
      totalHits: snap.hits?.length || 0,
      reconciliation: snap.reconciliation || null,
      domains: domainStats,
    } : null,
  };
}

function updateDiagnostics() {
  if (!els.diagOutput) return;
  els.diagOutput.textContent = JSON.stringify(buildDiagnosticSummary(), null, 2);
}

function stopAutoContinue() {
  if (autoContinueTimer) {
    clearTimeout(autoContinueTimer);
    autoContinueTimer = null;
  }
}

function scheduleRender(snap) {
  latestSnapshot = snap;
  if (snap.isFinished) {
    if (renderTimer) {
      clearTimeout(renderTimer);
      renderTimer = null;
    }
    pendingRender = false;
    renderSnapshot(snap);

    // Continuación automática y progresiva mientras haya unidades pendientes y avance real
    const pendingUnitsSum = Object.values(snap.batches || {}).reduce((s, b) => s + (b.pendingUnits || 0), 0);
    const scannedSum = Object.values(snap.batches || {}).reduce((s, b) => s + (b.scannedUnits || 0), 0);
    if (!snap.isCancelled && !autoContinueStopped && pendingUnitsSum > 0 && activeQueryText) {
      if (scannedSum > lastScannedSum) {
        lastScannedSum = scannedSum;
        stopAutoContinue();
        autoContinueTimer = setTimeout(() => {
          autoContinueTimer = null;
          if (!autoContinueStopped && activeQueryText) {
            runSearch({ resetPage: false, timeoutMs: 0, sliceBudgetMs: 6500, resume: true });
          }
        }, 120);
      } else {
        // Sin avance en la última pasada: detiene automáticamente para evitar ciclos infinitos
        autoContinueStopped = true;
        renderSnapshot(snap);
      }
    }
    return;
  }
  pendingRender = true;
  if (!renderTimer) {
    renderTimer = setTimeout(() => {
      renderTimer = null;
      if (pendingRender && latestSnapshot) {
        pendingRender = false;
        renderSnapshot(latestSnapshot);
      }
    }, 100);
  }
}

function runSearch({ resetPage = true, timeoutMs = 0, sliceBudgetMs = 4500, resume = false } = {}) {
  const raw = els.input.value.trim();
  const opts = readUiOptions({ timeoutMs, sliceBudgetMs, resume });
  const hasLing = hasActiveLinguisticFilters(opts.filters);
  if (!raw && !hasLing) {
    coordinator.cancelCurrent();
    latestSnapshot = null;
    selectedChipDomain = "";
    els.resultsList.replaceChildren();
    els.domainChips.replaceChildren();
    els.coverageStrip.hidden = true;
    els.booleanBanner.hidden = true;
    els.warningBanner.hidden = true;
    els.paginationBar.hidden = true;
    els.cancelBtn.hidden = true;
    els.continueBtn.hidden = true;
    els.elapsedMeta.textContent = "";
    els.statusLine.textContent = "Escribe una palabra, frase, referencia bíblica o código Strong para comenzar.";
    saveUiAnchor(0);
    return;
  }
  if (!resume) {
    stopAutoContinue();
    autoContinueStopped = false;
    lastScannedSum = -1;
  }
  activeQueryText = raw || "(filtros lingüísticos)";
  currentTimeoutMs = timeoutMs;
  if (resetPage) currentPage = 0;
  saveUiAnchor(scrollToRestore ?? 0);
  coordinator.search(raw, opts, scheduleRender);
}

function bindEvents() {
  els.form.addEventListener("submit", (e) => {
    e.preventDefault();
    selectedChipDomain = "";
    scrollToRestore = null;
    runSearch({ resetPage: true, timeoutMs: 0, sliceBudgetMs: 4500, resume: false });
  });

  els.cancelBtn.addEventListener("click", () => {
    autoContinueStopped = true;
    stopAutoContinue();
    coordinator.cancelCurrent();
  });

  els.clearBtn.addEventListener("click", () => {
    autoContinueStopped = true;
    stopAutoContinue();
    els.input.value = "";
    els.scopeFilter.value = "all";
    els.domainFilter.value = "";
    els.langFilter.value = "AUTO";
    els.bookFilter.value = "";
    els.modeFilter.value = "";
    els.diacriticsFilter.value = "0";
    els.sortFilter.value = "BY_DOMAIN";
    els.includeTechFilter.checked = false;
    clearLinguisticControls();
    selectedChipDomain = "";
    scrollToRestore = null;
    try { sessionStorage.removeItem(ANCHOR_KEY); } catch {}
    runSearch({ resetPage: true });
    els.input.focus();
  });

  els.continueBtn.addEventListener("click", () => {
    autoContinueStopped = false;
    lastScannedSum = -1;
    runSearch({ resetPage: false, timeoutMs: 0, sliceBudgetMs: 12000, resume: true });
  });

  for (const chip of document.querySelectorAll(".chip-btn[data-insert]")) {
    chip.addEventListener("click", () => {
      const ins = chip.getAttribute("data-insert") || "";
      const offset = parseInt(chip.getAttribute("data-cursor") || "0", 10);
      const start = els.input.selectionStart ?? els.input.value.length;
      const end = els.input.selectionEnd ?? start;
      const before = els.input.value.slice(0, start);
      const after = els.input.value.slice(end);
      els.input.value = before + ins + after;
      const caret = start + ins.length + offset;
      els.input.focus();
      els.input.setSelectionRange(caret, caret);
    });
  }

  for (const ex of document.querySelectorAll(".chip-btn[data-query]")) {
    ex.addEventListener("click", () => {
      els.input.value = ex.getAttribute("data-query") || "";
      selectedChipDomain = "";
      scrollToRestore = null;
      runSearch({ resetPage: true });
    });
  }

  const reRunOnChange = [
    els.scopeFilter,
    els.domainFilter,
    els.langFilter,
    els.bookFilter,
    els.modeFilter,
    els.diacriticsFilter,
    els.sortFilter,
    els.includeTechFilter,
    els.editionFilter,
    els.facetPos,
    els.facetGender,
    els.facetNumber,
    els.facetPerson,
    els.facetCase,
    els.facetTense,
    els.facetMood,
    els.facetVoice,
    els.facetStem,
    els.facetState,
  ].filter(Boolean);
  for (const ctrl of reRunOnChange) {
    ctrl.addEventListener("change", () => {
      if (ctrl === els.domainFilter) selectedChipDomain = "";
      if (ctrl === els.langFilter || ctrl === els.editionFilter) updateFacetVisibility();
      const optsNow = readUiOptions();
      if (els.input.value.trim() || hasActiveLinguisticFilters(optsNow.filters)) {
        runSearch({ resetPage: true });
      } else {
        saveUiAnchor(0);
      }
    });
  }

  els.clearLingBtn?.addEventListener("click", () => {
    clearLinguisticControls();
    if (els.input.value.trim()) runSearch({ resetPage: true });
  });

  els.lemmaFormsBtn?.addEventListener("click", async () => {
    const lemma = els.lemmaFilter?.value?.trim() || els.input.value.trim();
    if (!els.lemmaFormsBox) return;
    els.lemmaFormsBox.hidden = false;
    if (!lemma) {
      els.lemmaFormsBox.textContent = "Escribe un lema en el campo «Lema» o en la barra superior para consultar sus formas flexionadas documentadas.";
      return;
    }
    const st = bridge.status();
    if (!st.docsUnlocked) {
      els.lemmaFormsBox.textContent = "Inicia tu sesión privada para consultar las formas flexionadas documentadas en la biblioteca local.";
      return;
    }
    els.lemmaFormsBox.textContent = `Buscando formas flexionadas documentadas de «${lemma}»…`;
    const key = bridge.docsVault?.sessionKey?.();
    const L = globalThis.SNTOCOR04LXX;
    const T = globalThis.SNTO04;
    if (!key || !L?.openReader || !T) {
      els.lemmaFormsBox.textContent = "El lector local de la Septuaginta no está disponible en esta página.";
      return;
    }
    const edSel = els.editionFilter?.value || "";
    const isGrk = !edSel || edSel === "GRK_OT_PLUS" || edSel === "TAGNT" || edSel === "GRK_NT_WH_PLUS";
    if (!isGrk) {
      els.lemmaFormsBox.textContent = "Consulta de formas flexionadas desde textos originales disponible en el buscador para lemas griegos (LXX/NT); usa el campo Lema para filtrar cualquier edición.";
      return;
    }
    try {
      const reader = await L.openReader(key, T);
      try {
        const books = els.bookFilter.value ? [els.bookFilter.value] : "GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL".split(" ");
        const records = [];
        for (const b of books) {
          const idx = await reader.book(b);
          for (const [coord, recs] of idx.verses.entries()) {
            for (const r of recs) {
              if (r.lemma && r.form) records.push({ form: r.form, lemma: r.lemma, ref: coord });
            }
          }
        }
        const groups = groupLemmaInflectedForms(records, lemma, "GRC", 40, 2);
        els.lemmaFormsBox.replaceChildren();
        if (!groups.length) {
          els.lemmaFormsBox.textContent = `Sin formas flexionadas documentadas para el lema «${lemma}» en los libros revisados de LXX.`;
          return;
        }
        els.lemmaFormsBox.appendChild(el("strong", "", `Formas flexionadas documentadas de «${lemma}» (${groups.length}):`));
        const list = el("div", "lemma-forms-list");
        for (const g of groups) {
          const sample = g.sampleRefs[0] || "";
          const [b, ch, vs] = sample ? sample.split(".") : ["", "", ""];
          const chip = el("a", "lemma-form-chip", `${g.form} (${g.count})`);
          chip.setAttribute("dir", "auto");
          chip.href = sample ? `../#idioma=gr&edicion=GRK_OT_PLUS&libro=${b}&capitulo=${ch}&inicio=${encodeURIComponent(vs)}` : "#";
          chip.addEventListener("click", (ev) => {
            if (!sample) ev.preventDefault();
            else saveUiAnchor(window.scrollY);
          });
          list.appendChild(chip);
        }
        els.lemmaFormsBox.appendChild(list);
      } finally {
        try { reader?.close?.(); } catch {}
      }
    } catch {
      els.lemmaFormsBox.textContent = "No fue posible consultar las formas flexionadas en este momento.";
    }
  });

  const gotoPage = (p) => {
    currentPage = p;
    saveUiAnchor(0);
    renderSnapshot(latestSnapshot);
    els.resultsList.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  els.firstPageBtn.addEventListener("click", () => gotoPage(0));
  els.prevPageBtn.addEventListener("click", () => gotoPage(currentPage - 1));
  els.nextPageBtn.addEventListener("click", () => gotoPage(currentPage + 1));
  els.lastPageBtn.addEventListener("click", () => {
    const paged = getPagedView(latestSnapshot);
    gotoPage(Math.max(0, Math.ceil(paged.total / PAGE_SIZE) - 1));
  });
  els.backToTopBtn?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  els.lockPrivateBtn.addEventListener("click", () => {
    autoContinueStopped = true;
    stopAutoContinue();
    bridge.lockAll();
    const purged = coordinator.revokePrivateAccess();
    updateSessionBanner();
    if (latestSnapshot) {
      latestSnapshot = coordinator.session.latestSnapshot;
      renderSnapshot(latestSnapshot);
    }
    els.statusLine.textContent = `Sesión privada cerrada. ${purged > 0 ? `Se retiraron ${purged} resultados privados de la pantalla.` : "Los contenidos privados permanecen protegidos."}`;
    updateDiagnostics();
  });

  let fontScale = 1;
  try {
    const savedFont = parseFloat(localStorage.getItem(FONT_KEY) || "1");
    if (Number.isFinite(savedFont)) fontScale = applyFontScale(savedFont);
  } catch {}
  els.fontDown.addEventListener("click", () => { fontScale = applyFontScale(fontScale - 0.1); });
  els.fontUp.addEventListener("click", () => { fontScale = applyFontScale(fontScale + 0.1); });

  let themeMode = "auto";
  try { themeMode = localStorage.getItem(THEME_KEY) || "auto"; } catch {}
  applyTheme(themeMode);
  els.themeToggle.addEventListener("click", () => {
    const order = ["auto", "light", "dark"];
    const next = order[(order.indexOf(themeMode) + 1) % order.length];
    themeMode = next;
    applyTheme(next);
  });

  els.diagRefreshBtn?.addEventListener("click", async () => {
    await bridge.refreshInventory().catch(() => null);
    await refreshCompactIndexMeta();
    updateSessionBanner();
    updateDiagnostics();
  });

  els.diagCopyBtn?.addEventListener("click", async () => {
    await refreshCompactIndexMeta();
    const text = JSON.stringify(buildDiagnosticSummary(), null, 2);
    if (els.diagOutput) els.diagOutput.textContent = text;
    try {
      await navigator.clipboard.writeText(text);
      els.diagCopyBtn.textContent = "Resumen copiado";
      setTimeout(() => { els.diagCopyBtn.textContent = "Copiar resumen técnico"; }, 2000);
    } catch {
      els.diagCopyBtn.textContent = "Selecciona el texto abajo";
    }
  });

  els.clearCompactIdxBtn?.addEventListener("click", async () => {
    const ok = await clearEncryptedIndexes();
    await refreshCompactIndexMeta();
    updateDiagnostics();
    els.clearCompactIdxBtn.textContent = ok ? "Índices limpiados" : "Sin índices locales";
    setTimeout(() => { els.clearCompactIdxBtn.textContent = "Limpiar índices auxiliares"; }, 2200);
  });

  els.reloadCodeBtn?.addEventListener("click", async () => {
    // Limpieza selectiva SOLO de CacheStorage de /buscador/ — jamás toca IndexedDB, bibliotecas privadas ni SN-SES-02.
    try {
      if (typeof caches !== "undefined" && caches.keys) {
        const names = await caches.keys();
        for (const name of names) {
          const cache = await caches.open(name);
          const reqs = await cache.keys();
          for (const req of reqs) {
            if (req.url.includes("/biblioteca-documental/buscador/")) {
              await cache.delete(req);
            }
          }
        }
      }
    } catch {
      // ignora si CacheStorage no está disponible
    }
    saveUiAnchor(window.scrollY);
    const nextUrl = new URL(location.href);
    nextUrl.searchParams.set("v", BUSCADOR_ASSET_VERSION);
    nextUrl.searchParams.set("_r", String(Date.now()));
    location.replace(nextUrl.toString());
  });

  bridge.onLock(() => {
    autoContinueStopped = true;
    stopAutoContinue();
    coordinator.revokePrivateAccess();
    updateSessionBanner();
    if (coordinator.session.latestSnapshot) {
      latestSnapshot = coordinator.session.latestSnapshot;
      renderSnapshot(latestSnapshot);
    }
    updateDiagnostics();
  });
}

async function init() {
  if (els.buildVersionLabel) {
    els.buildVersionLabel.textContent = `Versión desplegada: ${BUSCADOR_BUILD_VERSION} (${BUSCADOR_ASSET_VERSION})`;
  }
  populateFilters();
  updateFacetVisibility();
  bindEvents();

  // Inicializar estado de sesión privada (SN-SES-02) sin bloquear el buscador público
  updateSessionBanner();
  await bridge.init().catch(() => null);
  await refreshCompactIndexMeta();
  updateSessionBanner();
  updateDiagnostics();

  // Restauración de consulta desde URL (#q= o ?q=) o ancla de retorno UI-only en sessionStorage
  const params = new URLSearchParams(location.search);
  const hashParams = new URLSearchParams(location.hash.replace(/^#/, ""));
  const urlQ = params.get("q") || hashParams.get("q") || hashParams.get("buscar") || "";
  const saved = readUiAnchor();

  if (urlQ) {
    els.input.value = urlQ;
    runSearch({ resetPage: true });
  } else if (saved?.q || saved?.lemma || saved?.form || saved?.root || saved?.strong || (saved?.morphAxes && Object.keys(saved.morphAxes).length)) {
    els.input.value = saved.q || "";
    els.scopeFilter.value = saved.scope || "all";
    els.domainFilter.value = saved.domain || "";
    selectedChipDomain = saved.chipDomain || "";
    els.langFilter.value = saved.lang || "AUTO";
    els.bookFilter.value = saved.book || "";
    els.modeFilter.value = saved.mode || "";
    els.diacriticsFilter.value = saved.diacritics || "0";
    els.sortFilter.value = saved.sort || "BY_DOMAIN";
    els.includeTechFilter.checked = Boolean(saved.includeTech);
    if (els.editionFilter) els.editionFilter.value = saved.edition || "";
    if (els.lemmaFilter) els.lemmaFilter.value = saved.lemma || "";
    if (els.formFilter) els.formFilter.value = saved.form || "";
    if (els.rootFilter) els.rootFilter.value = saved.root || "";
    if (els.strongFilter) els.strongFilter.value = saved.strong || "";
    if (saved.morphAxes && typeof saved.morphAxes === "object") {
      const pick = (elNode, axis) => {
        if (!elNode) return;
        const arr = saved.morphAxes[axis];
        elNode.value = Array.isArray(arr) ? (arr[0] || "") : (arr || "");
      };
      pick(els.facetPos, "Categoría");
      pick(els.facetGender, "Género");
      pick(els.facetNumber, "Número");
      pick(els.facetPerson, "Persona");
      pick(els.facetCase, "Caso");
      pick(els.facetTense, "Tiempo");
      pick(els.facetMood, "Modo");
      pick(els.facetVoice, "Voz");
      pick(els.facetStem, "Patrón verbal");
      pick(els.facetState, "Estado");
    }
    updateFacetVisibility();
    currentPage = Number.isInteger(saved.page) ? saved.page : 0;
    scrollToRestore = Number.isFinite(saved.scrollY) ? saved.scrollY : null;
    runSearch({ resetPage: false });
  }
}

init();
