// SN-INV-02.09 · Puente offline-first entre Strong web (`SNStrongConcordance`) y `sn-web-strong-occ-v1`.
// Reutiliza la sesión documental persistente (SN-SES-02) y nunca descarga archivos remotos por su cuenta.
import {
  ORIGINAL_EDITIONS_ORDER,
  buildStrongOccIndex,
  loadEncryptedStrongOccIndex,
  queryStrongOccIndex,
  saveEncryptedStrongOccIndex,
} from "./strong-occ-index.js?v=0306-1";

function expectedRev(M) {
  const sig = ORIGINAL_EDITIONS_ORDER.map((id) => `${id}:${M.edition(id)?.books?.length || 0}`).join("|");
  return `sn-to-04:${sig}`;
}

function getDocsSessionKey() {
  try {
    const v = globalThis.SNVault;
    if (v?.sessionKey && typeof v.sessionKey === "function") return v.sessionKey();
  } catch {}
  try {
    const s = globalThis.SNSession;
    if (s?.key && typeof s.key === "function") return s.key();
    if (s?.vault?.sessionKey) return s.vault.sessionKey();
  } catch {}
  return null;
}

const BOOK_TO_STEP = Object.freeze({
  GEN: "Gen", EXO: "Exo", LEV: "Lev", NUM: "Num", DEU: "Deu", JOS: "Jos", JDG: "Jdg", RUT: "Rut",
  "1SA": "1Sa", "2SA": "2Sa", "1KI": "1Ki", "2KI": "2Ki", "1CH": "1Ch", "2CH": "2Ch", EZR: "Ezr", NEH: "Neh",
  EST: "Est", JOB: "Job", PSA: "Psa", PRO: "Pro", ECC: "Ecc", SNG: "Sng", ISA: "Isa", JER: "Jer",
  LAM: "Lam", EZK: "Ezk", DAN: "Dan", HOS: "Hos", JOL: "Jol", AMO: "Amo", OBA: "Oba", JON: "Jon",
  MIC: "Mic", NAM: "Nam", HAB: "Hab", ZEP: "Zep", HAG: "Hag", ZEC: "Zec", MAL: "Mal",
  MAT: "Mat", MRK: "Mrk", LUK: "Luk", JHN: "Jhn", ACT: "Act", ROM: "Rom", "1CO": "1Co", "2CO": "2Co",
  GAL: "Gal", EPH: "Eph", PHP: "Php", COL: "Col", "1TH": "1Th", "2TH": "2Th", "1TI": "1Ti", "2TI": "2Ti",
  TIT: "Tit", PHM: "Phm", HEB: "Heb", JAS: "Jas", "1PE": "1Pe", "2PE": "2Pe", "1JN": "1Jn", "2JN": "2Jn",
  "3JN": "3Jn", JUD: "Jud", REV: "Rev",
});

function installStrongLocalBridge() {
  const C = globalThis.SNStrongConcordance;
  if (!C?.setLocalProvider) return false;
  let cachedIdx = null;
  let cachedRev = null;

  C.setLocalProvider(async (code, active = () => true, progress = () => {}) => {
    const key = getDocsSessionKey();
    const T = globalThis.SNTO04;
    const M = globalThis.SNTO05;
    if (!key || !T?.openReader || !M?.edition || !M?.load) return null;
    if (!active()) throw new Error("Consulta cancelada.");

    const rev = expectedRev(M);
    if (!cachedIdx || cachedRev !== rev) {
      progress("Comprobando índice local cifrado", 0, 1);
      cachedIdx = await loadEncryptedStrongOccIndex(key, rev).catch(() => null);
      cachedRev = rev;
    }
    if (!cachedIdx) {
      const rdr = await T.openReader(key).catch(() => null);
      if (!rdr) return null;
      try {
        const built = await buildStrongOccIndex({
          reader: rdr,
          loader: M,
          revision: rev,
          onProgress: (st) => progress("Indexando biblioteca local", st.processedUnits, st.totalUnits),
        });
        if (!active()) throw new Error("Consulta cancelada.");
        if (built.complete) {
          await saveEncryptedStrongOccIndex(key, built).catch(() => false);
          cachedIdx = built;
          cachedRev = rev;
        } else {
          return { hits: [], reports: [], refs: 0, countByEdition: {}, complete: false, revision: rev };
        }
      } finally {
        try { rdr.close?.(); } catch {}
      }
    }

    const prefix = String(code || "")[0];
    const allowedEds = prefix === "H" ? ["TAHOT", "HEB_OT_PLUS"] : ["TAGNT", "GRK_NT_WH_PLUS", "GRK_OT_PLUS"];
    const res = queryStrongOccIndex(cachedIdx, code, { editions: allowedEds });
    const hits = res.matches.map((m) => {
      const bStep = BOOK_TO_STEP[m.book] || m.book;
      return {
        book: bStep,
        chapter: m.chapter,
        verse: m.verse,
        reference: `${bStep}.${m.chapter}.${m.verse}`,
        position: "1",
        witness: m.edition,
        ids: [m.code],
        extended: m.isVariant ? m.code : "",
        morphology: "",
        form: `${m.book} ${m.chapter}:${m.verse}`,
        translit: "",
        editions: m.edition === "GRK_NT_WH_PLUS" ? "WH" : "",
        segments: [],
      };
    });
    return {
      hits,
      reports: Object.entries(res.countByEdition).map(([ed, count]) => ({
        title: ed,
        rows: count,
        invalid: 0,
        omitted: 0,
        untagged: 0,
        books: cachedIdx.booksByEdition?.[ed] || [],
      })),
      refs: new Set(hits.map((h) => h.reference)).size,
      countByEdition: res.countByEdition,
      complete: res.complete,
      revision: rev,
    };
  });
  return true;
}

installStrongLocalBridge();
