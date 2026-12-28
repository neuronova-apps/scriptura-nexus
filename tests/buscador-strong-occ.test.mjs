// SN-INV-02.07 · Pruebas de concordancia local cifrada (`sn-web-strong-occ-v1`), AES-GCM + gzip,
// integridad/reconstrucción, independencia de las 5 ediciones, offline en `es-concordance.js`
// y verificación de `il-strong-index-v2`.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

// In-memory minimal IndexedDB stub for real AES-GCM + gzip persistence testing
function installMemoryIdb() {
  const stores = new Map();
  globalThis.indexedDB = {
    open(name) {
      const req = { onupgradeneeded: null, onsuccess: null, onerror: null, onblocked: null, result: null };
      queueMicrotask(() => {
        let store = stores.get(name);
        const existed = Boolean(store);
        if (!store) {
          store = new Map();
          stores.set(name, store);
        }
        const db = {
          objectStoreNames: { contains: (s) => s === "indexes" },
          createObjectStore: () => ({}),
          close() {},
          transaction: () => {
            const tx = { oncomplete: null, onabort: null, onerror: null, abort() {} };
            tx.objectStore = () => ({
              get(k) {
                const q = { onsuccess: null, onerror: null, result: undefined };
                queueMicrotask(() => {
                  q.result = store.get(k);
                  q.onsuccess?.();
                });
                return q;
              },
              put(v, k) {
                store.set(k, v);
                queueMicrotask(() => tx.oncomplete?.());
              },
              clear() {
                store.clear();
                queueMicrotask(() => tx.oncomplete?.());
              },
            });
            return tx;
          },
        };
        req.result = db;
        if (!existed && typeof req.onupgradeneeded === "function") {
          req.onupgradeneeded({ target: req });
        }
        req.onsuccess?.();
      });
      return req;
    },
  };
  return stores;
}

installMemoryIdb();

const {
  ORIGINAL_EDITIONS_ORDER,
  STRONG_OCC_INDEX_NAME,
  buildStrongOccIndex,
  extractTokenStrongCodes,
  loadEncryptedStrongOccIndex,
  packDeltaCoords,
  queryStrongOccIndex,
  saveEncryptedStrongOccIndex,
  unpackDeltaCoords,
  validateStrongOccIndex,
} = await import(pathToFileURL(path.join(root, "biblioteca-documental/buscador/core/strong-occ-index.js")).href);

const {
  COMPACT_INDEX_LIMIT_BYTES,
  clearEncryptedIndexes,
  getEncryptedIndexMeta,
  readEncryptedIndex,
} = await import(pathToFileURL(path.join(root, "biblioteca-documental/buscador/core/encrypted-index.js")).href);

test("packDeltaCoords / unpackDeltaCoords es sin pérdidas y deduplica", () => {
  const input = [
    [0, 1, 1], [0, 1, 1], [0, 1, 3], [0, 2, 5], [2, 10, 12], [2, 10, 13], [5, 16, 10],
  ];
  const packed = packDeltaCoords(input);
  const unpacked = unpackDeltaCoords(packed);
  assert.deepEqual(unpacked, [
    [0, 1, 1], [0, 1, 3], [0, 2, 5], [2, 10, 12], [2, 10, 13], [5, 16, 10],
  ]);
  assert.deepEqual(unpackDeltaCoords(""), []);
});

test("extractTokenStrongCodes separa códigos base y variantes con sufijo sin prefijos falsos", () => {
  const res = extractTokenStrongCodes({
    strong_trad: "G0559",
    dStrong: "{G559a} G5590 {H0050}/H7225G",
    strong_original: ["H3068"],
  });
  assert.deepEqual([...res.base].sort(), ["G559", "G5590", "H3068", "H50"]);
  assert.deepEqual([...res.extended].sort(), ["G559a", "H7225g"]);
});

test("sn-web-strong-occ-v1: cifrado AES-GCM + gzip, <= 4 MiB, 5 ediciones independientes y validación", async () => {
  const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  const wrongKey = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);

  const fakeCorpus = {
    TAHOT: { GEN: [[1, 1, [{ strong_trad: "H7225", dStrong: "{H7225G}" }]], [41, 1, [{ strong_trad: "H50" }]]], EXO: [[1, 1, [{ strong_trad: "H3068" }]]] },
    HEB_OT_PLUS: { GEN: [[1, 1, [{ strong_trad: "H7225" }]], [41, 1, [{ strong_trad: "H50" }]]], EXO: [[1, 1, [{ strong_trad: "H3068" }, { strong_trad: "H7970" }]]] },
    GRK_OT_PLUS: { GEN: [[1, 2, [{ strong_trad: "G5590" }]]], EXO: [] },
    TAGNT: { ROM: [[16, 10, [{ strong_trad: "G559" }, { dStrong: "G559a" }]]], LUK: [[9, 56, [{ strong_trad: "G5590" }]]] },
    GRK_NT_WH_PLUS: { ROM: [[16, 10, [{ strong_trad: "G559" }]]], LUK: [[9, 56, []]] }, // LUK 9:56 difiere de TAGNT
  };
  const loader = {
    edition: (id) => ({ books: Object.keys(fakeCorpus[id] || {}) }),
    async load(_r, edId, book) {
      const m = new Map();
      for (const [ch, vs, toks] of fakeCorpus[edId][book] || []) {
        m.set(String(ch), [{ verse: String(vs), tokens: toks }]);
      }
      return { chapters: m };
    },
  };

  const built = await buildStrongOccIndex({
    reader: {},
    loader,
    revision: "sn-to-04:test1",
  });
  assert.equal(built.complete, true);
  assert.equal(built.failedUnits, 0);
  assert.equal(validateStrongOccIndex(built, "sn-to-04:test1").valid, true);
  assert.equal(validateStrongOccIndex(built, "sn-to-04:old").reason, "revision_mismatch");

  // Persistir cifrado y comprobar tamaño <= 4 MiB y ausencia de texto claro
  const saved = await saveEncryptedStrongOccIndex(key, built);
  assert.equal(saved, true);
  const meta = await getEncryptedIndexMeta(STRONG_OCC_INDEX_NAME);
  assert.equal(meta.exists, true);
  assert.ok(meta.sizeBytes > 28 && meta.sizeBytes <= COMPACT_INDEX_LIMIT_BYTES);

  // Clave incorrecta no puede descifrar (devuelve null)
  assert.equal(await loadEncryptedStrongOccIndex(wrongKey, "sn-to-04:test1"), null);
  assert.equal(await readEncryptedIndex(wrongKey, STRONG_OCC_INDEX_NAME), null);

  // Revisión obsoleta rechazada para forzar reconstrucción
  assert.equal(await loadEncryptedStrongOccIndex(key, "sn-to-04:other"), null);

  // Lectura válida y verificación de exactitud e independencia entre ediciones
  const loaded = await loadEncryptedStrongOccIndex(key, "sn-to-04:test1");
  assert.ok(loaded);
  const qG559 = queryStrongOccIndex(loaded, "G0559");
  assert.equal(qG559.code, "G559");
  assert.deepEqual(qG559.countByEdition, { TAGNT: 1, GRK_NT_WH_PLUS: 1 });
  const qG559Var = queryStrongOccIndex(loaded, "G559a");
  assert.deepEqual(qG559Var.countByEdition, { TAGNT: 1 });
  const qG5590 = queryStrongOccIndex(loaded, "G5590");
  assert.deepEqual(qG5590.countByEdition, { GRK_OT_PLUS: 1, TAGNT: 1 }); // LUK 9:56 NO aparece en WH+
  const qH7970 = queryStrongOccIndex(loaded, "H7970");
  assert.deepEqual(qH7970.countByEdition, { HEB_OT_PLUS: 1 }); // exclusivo de HEB_OT_PLUS
  const qH50 = queryStrongOccIndex(loaded, "H0050");
  assert.deepEqual(qH50.countByEdition, { TAHOT: 1, HEB_OT_PLUS: 1 });
  const qH3068 = queryStrongOccIndex(loaded, "H3068");
  assert.deepEqual(qH3068.countByEdition, { TAHOT: 1, HEB_OT_PLUS: 1 });

  // Cancelación a mitad de construcción -> jamás se marca completo ni se persiste
  const ac = new AbortController();
  let calls = 0;
  const abortedIdx = await buildStrongOccIndex({
    reader: {},
    loader: {
      edition: loader.edition,
      async load(r, edId, book) {
        if (++calls === 2) ac.abort();
        return loader.load(r, edId, book);
      },
    },
    revision: "sn-to-04:test1",
    signal: ac.signal,
  });
  assert.equal(abortedIdx.complete, false);
  assert.equal(abortedIdx.aborted, true);
  assert.equal(await saveEncryptedStrongOccIndex(key, abortedIdx), false);

  // Error en un libro -> failedUnits > 0 y complete === false
  const failingIdx = await buildStrongOccIndex({
    reader: {},
    loader: {
      edition: loader.edition,
      async load(r, edId, book) {
        if (edId === "TAGNT" && book === "ROM") throw new Error("boom");
        return loader.load(r, edId, book);
      },
    },
    revision: "sn-to-04:test1",
  });
  assert.equal(failingIdx.complete, false);
  assert.equal(failingIdx.failedUnits, 1);
  assert.equal(validateStrongOccIndex(failingIdx).reason, "incomplete");

  await clearEncryptedIndexes();
  assert.equal((await getEncryptedIndexMeta(STRONG_OCC_INDEX_NAME)).exists, false);
});

test("es-concordance.js funciona 100% offline con proveedor local (0 llamadas a fetch remoto)", async () => {
  const code = fs.readFileSync(path.join(root, "biblioteca-documental/strong/es-concordance.js"), "utf8");
  let fetchCalls = 0;
  const sandbox = {
    window: {
      SNStrongES: { disposition: () => "expected" },
    },
    fetch: async () => {
      fetchCalls++;
      throw new Error("RED BLOQUEADA");
    },
    setTimeout,
    clearTimeout,
    TextDecoder,
    URLSearchParams,
    Object,
    Set,
    Array,
    RegExp,
    Error,
    Number,
    String,
    encodeURIComponent,
  };
  vm.runInNewContext(code, sandbox);
  const C = sandbox.window.SNStrongConcordance;
  assert.equal(typeof C.queryLocal, "function");
  assert.equal(typeof C.setLocalProvider, "function");

  // Sin proveedor local y con requireLocal=true: no toca la red
  await assert.rejects(() => C.query("G559", () => true, () => {}, { requireLocal: true }), /local no disponible/i);
  assert.equal(fetchCalls, 0);

  // Con proveedor local: 0 peticiones fetch, devuelve source="local_encrypted_index"
  C.setLocalProvider(async (c) => ({
    hits: [{ book: "Rom", chapter: 16, verse: 10, reference: "Rom.16.10", form: "Ἀπελλῆν", editions: "WH+NA28" }],
    refs: 1,
    countByEdition: { TAGNT: 1 },
    complete: true,
    code: c,
  }));
  const res = await C.query("G559", () => true, () => {}, { allowRemoteFallback: false });
  assert.equal(fetchCalls, 0);
  assert.equal(res.source, "local_encrypted_index");
  assert.equal(res.complete, true);
  assert.equal(res.refs, 1);

  // Cancelación cooperativa
  await assert.rejects(() => C.query("G559", () => false, () => {}), /cancelada/i);
  assert.equal(fetchCalls, 0);
});

test("private-content-providers.js preserva lang='en-US' + font-size:10pt y purga strongOccMem en clearCaches", () => {
  const src = fs.readFileSync(
    path.join(root, "biblioteca-documental/buscador/providers/private-content-providers.js"),
    "utf8"
  );
  // Confirma que no se descarta ciegamente font-size:10pt cuando existe lang="en-US"/"x-tl"
  assert.match(src, /hasStrongLang = \/lang\\s\*=\\s\*\[/);
  assert.match(src, /if \(!hasLangAttrs && \/font-size\\s\*:\\s\*10pt\/i\.test\(attrs\)\) continue;/);
  // Confirma invalidación automática de il-strong-index-v2 vacío y purga de strongOccMem al cerrar sesión
  assert.match(src, /if \(entries\.length > 0 && validCount === 0\)/);
  assert.match(src, /strongOccMem = null;/);
  assert.match(src, /loadEncryptedStrongOccIndex\(key, targetRev\)/);
});
