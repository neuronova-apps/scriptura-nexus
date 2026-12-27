// SN-INV-01.08.1 · Pruebas de integración privada end-to-end (cifrado AES-GCM real + gzip + IndexedDB simulado).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const bibDir = path.join(root, "biblioteca-documental");

// Shim mínimo de IndexedDB en memoria (solo lectura/escritura por db/store/key).
const idbStore = new Map(); // dbName -> Map(storeName -> Map(key -> value))
function putIdb(dbName, storeName, key, value) {
  if (!idbStore.has(dbName)) idbStore.set(dbName, new Map());
  const d = idbStore.get(dbName);
  if (!d.has(storeName)) d.set(storeName, new Map());
  d.get(storeName).set(key, value);
}
function resetIdb() {
  idbStore.clear();
}
globalThis.indexedDB = {
  open(dbName) {
    const req = { onupgradeneeded: null, onsuccess: null, onerror: null, onblocked: null };
    queueMicrotask(() => {
      const dbMap = idbStore.get(dbName);
      if (!dbMap) {
        if (req.onupgradeneeded) req.onupgradeneeded({ target: req });
        return;
      }
      const dbObj = {
        objectStoreNames: { contains: (n) => dbMap.has(n) },
        close() {},
        transaction(storeName) {
          const sMap = dbMap.get(storeName) || new Map();
          return {
            objectStore() {
              return {
                get(key) {
                  const r = { onsuccess: null, onerror: null, result: undefined };
                  queueMicrotask(() => {
                    r.result = sMap.get(key);
                    r.onsuccess?.();
                  });
                  return r;
                },
                count(key) {
                  const r = { onsuccess: null, onerror: null, result: 0 };
                  queueMicrotask(() => {
                    r.result = key != null ? (sMap.has(key) ? 1 : 0) : sMap.size;
                    r.onsuccess?.();
                  });
                  return r;
                },
              };
            },
          };
        },
      };
      req.result = dbObj;
      req.onsuccess?.();
    });
    return req;
  },
};
globalThis.window = globalThis;

// Carga real de módulos de producción (sin duplicar criptografía ni formatos).
for (const rel of [
  "bible-core.js",
  "strong/es-model.js",
  "diccionario/privado.js",
  "estudio/privado.js",
  "estudio/guzik-paquete.js",
  "estudio/guzik-privado.js",
  "estudio/expositor-privado.js",
  "historia/modelo.js",
  "historia/indices.js",
  "interlineal/custodia.js",
  "interlineal/catalogo-cache.js",
  "textos-originales/importacion.js",
  "textos-originales/lector.js",
  "textos-originales/lxx-privado.js",
  "textos-originales/pilot.js",
]) {
  const code = fs.readFileSync(path.join(bibDir, rel), "utf8");
  vm.runInThisContext(code, { filename: rel });
}

const {
  ExclusiveIndexBuilder,
  ProviderAvailability,
  ResultCompleteness,
  SearchDomain,
  createBatch,
  createHit,
} = await import(pathToFileURL(path.join(bibDir, "buscador/core/contracts.js")).href);
const { parseQuery } = await import(pathToFileURL(path.join(bibDir, "buscador/core/query-parser.js")).href);
const { FederatedSearchCoordinator } = await import(pathToFileURL(path.join(bibDir, "buscador/core/coordinator.js")).href);
const { createPrivateProviders } = await import(pathToFileURL(path.join(bibDir, "buscador/providers/private-providers.js")).href);
const { BoundedLruCache, ByteBudgetLruCache, ResumableCursor, stripHtmlText } = await import(pathToFileURL(path.join(bibDir, "buscador/providers/private-content-providers.js")).href);
const { readEncryptedIndex, writeEncryptedIndex } = await import(pathToFileURL(path.join(bibDir, "buscador/core/encrypted-index.js")).href);

const ENC = new TextEncoder();

async function makeKey() {
  return crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}

async function gzipBytes(bytes) {
  const ab = await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer();
  return new Uint8Array(ab);
}

// Empaquetador ZIP STORED (método 0) minimalista compatible con SNGuzikPackage.zip
function buildStoredZip(files) {
  const chunks = [];
  const central = [];
  let offset = 0;
  for (const [name, data] of Object.entries(files)) {
    const nb = ENC.encode(name);
    const db = data instanceof Uint8Array ? data : ENC.encode(data);
    const local = new Uint8Array(30 + nb.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true); // UTF-8
    lv.setUint16(8, 0, true);      // STORE
    lv.setUint32(18, db.length, true);
    lv.setUint32(22, db.length, true);
    lv.setUint16(26, nb.length, true);
    local.set(nb, 30);
    chunks.push(local, db);

    const ch = new Uint8Array(46 + nb.length);
    const cv = new DataView(ch.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint32(20, db.length, true);
    cv.setUint32(24, db.length, true);
    cv.setUint16(28, nb.length, true);
    cv.setUint32(42, offset, true);
    ch.set(nb, 46);
    central.push(ch);
    offset += local.length + db.length;
  }
  const centralSize = central.reduce((s, c) => s + c.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, central.length, true);
  ev.setUint16(10, central.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  const total = offset + centralSize + eocd.length;
  const out = new Uint8Array(total);
  let pos = 0;
  for (const c of [...chunks, ...central, eocd]) {
    out.set(c, pos);
    pos += c.length;
  }
  return out;
}

function makeFakeBridge(bibleKey, docsKey) {
  let bibleUnlocked = true;
  let docsUnlocked = true;
  const fakeBibleData = {
    raw: {
      books: [
        {
          code: "ROM",
          chapters: [
            {
              number: "8",
              items: [
                { verse_numbers: ["1"], type: "verse", lines: ["Ahora, pues, no hay condenación para los que están en Cristo Jesús."], rlw_lines: [] },
                { verse_numbers: ["2"], type: "verse", lines: ["Porque la ley del Espíritu de vida te ha librado de la ley del pecado y de la muerte."], rlw_lines: [] },
              ],
            },
            {
              number: "16",
              items: [
                { verse_numbers: ["10"], type: "verse", lines: ["Saludad a Apeles, aprobado en Cristo. Saludad a los de la casa de Aristóbulo."], rlw_lines: [] },
              ],
            },
          ],
        },
        {
          code: "EPH",
          chapters: [
            {
              number: "2",
              items: [
                { verse_numbers: ["8"], type: "verse", lines: ["Porque por gracia habéis sido salvados por medio de la fe."], rlw_lines: [] },
              ],
            },
          ],
        },
      ],
    },
    index: {
      books: {
        ROM: {
          position: 0,
          chapter_lookup: { "8": [0], "16": [1] },
          chapters: [
            { position: 0, native_ref: "ROM.8", selector: "ROM.8" },
            { position: 1, native_ref: "ROM.16", selector: "ROM.16" },
          ],
        },
        EPH: {
          position: 1,
          chapter_lookup: { "2": [0] },
          chapters: [
            { position: 0, native_ref: "EPH.2", selector: "EPH.2" },
          ],
        },
      },
    },
  };
  const fakeDocs = new Map([
    ["DOC_PACTO", { id: "DOC_PACTO", text: "# Estudio del Pacto\nEl nuevo pacto en Cristo supera las sombras ceremoniales de la ley.", normText: "# estudio del pacto\nel nuevo pacto en cristo supera las sombras ceremoniales de la ley." }],
    ["DOC_GRACIA", { id: "DOC_GRACIA", text: "# Gracia\nLa gracia divina transforma el corazón creyente.", normText: "# gracia\nla gracia divina transforma el corazon creyente." }],
  ]);

  globalThis.SNBDADocs = {
    cat: {
      records: [
        { identity: "DOC_PACTO", name: "Estudio del Pacto", group: "Teología", readerCode: "HEB" },
        { identity: "DOC_GRACIA", name: "Gracia soberana", group: "Doctrina", readerCode: "EPH" },
      ],
    },
  };

  return {
    bibleVault: { isUnlocked: () => bibleUnlocked, sessionKey: () => (bibleUnlocked ? bibleKey : null), lock: () => { bibleUnlocked = false; } },
    docsVault: { isUnlocked: () => docsUnlocked, sessionKey: () => (docsUnlocked ? docsKey : null), lock: () => { docsUnlocked = false; } },
    bibleEntries: [{ id: "NBLA", bytes: 100 }],
    docsEntries: [{ id: "DOC_PACTO", bytes: 100 }, { id: "DOC_GRACIA", bytes: 100 }],
    storePresence: {
      dictionary: true,
      study: true,
      guzik: true,
      expositor: true,
      history: true,
      historyIndices: true,
      interlinear: true,
      strongEs: true,
      originals: true,
      lxx: true,
      pilot: true,
    },
    isBibleUnlocked: () => bibleUnlocked,
    isDocsUnlocked: () => docsUnlocked,
    clearDecryptedMemory() {},
    lockAll() {
      bibleUnlocked = false;
      docsUnlocked = false;
    },
    async loadBibleEdition(code) {
      return code === "NBLA" && bibleUnlocked ? { code, data: fakeBibleData } : null;
    },
    async loadDocRecord(entry) {
      return docsUnlocked ? fakeDocs.get(entry.id) || null : null;
    },
  };
}

test("SN-INV-01.08.1: cero proveedores limitados a enlaces-solo (todos realizan búsqueda efectiva)", async () => {
  const bKey = await makeKey();
  const dKey = await makeKey();
  const bridge = makeFakeBridge(bKey, dKey);
  const providers = createPrivateProviders(bridge, "../", new ExclusiveIndexBuilder());
  assert.equal(providers.length, 11);
  for (const p of providers) {
    assert.equal(p.availability(), ProviderAvailability.READY, p.domain);
    assert.notEqual(p.displayName, "");
  }
});

test("SN-INV-01.08.1: Biblias (OR/AND/NOT/ref), Concordancia y Documentos bíblicos con SNBDADocs.cat.records", async () => {
  resetIdb();
  const bKey = await makeKey();
  const dKey = await makeKey();
  const bridge = makeFakeBridge(bKey, dKey);
  const providers = createPrivateProviders(bridge, "../", new ExclusiveIndexBuilder());
  const byDom = Object.fromEntries(providers.map((p) => [p.domain, p]));

  // Boolean OR no debe perder ningún término
  const qOr = parseQuery("Apeles O gracia", { limitPerProvider: 50 });
  const rOr = await byDom[SearchDomain.BIBLE].execute(qOr);
  assert.equal(rOr.hits.length, 2);
  assert.ok(rOr.hits.some((h) => h.title.includes("ROM 16:10")));
  assert.ok(rOr.hits.some((h) => h.title.includes("EPH 2:8")));

  // Boolean NOT excluye correctamente
  const qNot = parseQuery("Cristo Y NO condenacion", { limitPerProvider: 50 });
  const rNot = await byDom[SearchDomain.BIBLE].execute(qNot);
  assert.equal(rNot.hits.length, 1);
  assert.ok(rNot.hits[0].title.includes("ROM 16:10"));

  // Referencia bíblica exacta usando raw.books
  const rRef = await byDom[SearchDomain.BIBLE].execute(parseQuery("Romanos 16:10"));
  assert.equal(rRef.hits.length, 1);
  assert.ok(rRef.hits[0].snippet.includes("Apeles"));

  // Concordancia agrega facetas por libro
  const rConc = await byDom[SearchDomain.CONCORDANCE].execute(qOr);
  assert.equal(rConc.hits.length, 2);
  assert.equal(rConc.countByFacet.ROM, 1);
  assert.equal(rConc.countByFacet.EPH, 1);

  // Documentos usa SNBDADocs.cat.records (no .docs) y devuelve título/grupo reales
  const rDoc = await byDom[SearchDomain.DOCUMENTS].execute(parseQuery("nuevo pacto"));
  assert.equal(rDoc.hits.length, 1);
  assert.equal(rDoc.hits[0].title, "Estudio del Pacto");
  assert.equal(rDoc.hits[0].sourceLabel, "Teología");
});

test("SN-INV-01.08.1: Strong ES privado se fusiona con Strong público y purga solo lo privado al bloquear", async () => {
  resetIdb();
  const bKey = await makeKey();
  const dKey = await makeKey();

  const strongPack = {
    schema: "SN-BDA-STRONG-ES-1",
    edition: "Nueva concordancia Strong exhaustiva, Editorial Caribe (2002)",
    status: "partial-review",
    counts: { H: 1, G: 1 },
    sources: [],
    entries: {
      H50: [{ lemma: "אֲבִישׁוּעַ", text: "padre de plenitud (es decir, próspero); nombre propio." }],
      G559: [{ lemma: "Ἀπελλῆς", text: "Apeles; cristiano en Roma saludado por Pablo." }],
    },
  };
  const plain = ENC.encode(JSON.stringify(strongPack));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const aad = ENC.encode("SN-BDA-STRONG-ES-1|Editorial Caribe 2002");
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: aad }, dKey, plain));
  const sealed = new Uint8Array(12 + cipher.length);
  sealed.set(iv);
  sealed.set(cipher, 12);
  putIdb("sn-bda-strong-es-private-v1", "data", "edition", sealed);

  const bridge = makeFakeBridge(bKey, dKey);
  const privStrong = createPrivateProviders(bridge, "../", new ExclusiveIndexBuilder())
    .find((p) => p.domain === SearchDomain.STRONG);

  const pubStrong = {
    domain: SearchDomain.STRONG,
    displayName: "Strong clásico",
    scope: "public",
    priority: 1,
    availability: () => ProviderAvailability.READY,
    clearCaches() {},
    execute: async (q) => createBatch({
      queryId: q.queryId,
      domain: SearchDomain.STRONG,
      hits: [createHit({ hitId: "strong-pub:G559", domain: SearchDomain.STRONG, sourceLabel: "Strong Griego", title: "G559 · Open Scriptures", snippet: "Apelles", score: 0.9, strongCodes: ["G559"], isPrivate: false })],
      totalEstimated: 1,
      completeness: ResultCompleteness.COMPLETE,
      exhausted: true,
    }),
  };

  const coord = new FederatedSearchCoordinator([pubStrong, privStrong]);
  let snap = null;
  await new Promise((resolve) => {
    coord.search("G559", { includePrivate: true, timeoutMs: 3000 }, (s) => {
      snap = s;
      if (s.isFinished) resolve();
    });
  });
  assert.equal(snap.completedProviders, 2);
  assert.equal(snap.totalProviders, 2);
  assert.equal(snap.hits.length, 2);
  assert.ok(snap.hits.some((h) => h.isPrivate && h.snippet.includes("Apeles")));
  assert.ok(snap.hits.some((h) => !h.isPrivate && h.title.includes("Open Scriptures")));

  const purged = coord.revokePrivateAccess();
  assert.equal(purged, 1);
  assert.equal(coord.session.latestSnapshot.hits.length, 1);
  assert.equal(coord.session.latestSnapshot.hits[0].isPrivate, false);
});

test("SN-INV-01.08.1: Biblia de estudio (Guzik ZIP y Expositor ZIP), Historia HFC e índices", async () => {
  resetIdb();
  const bKey = await makeKey();
  const dKey = await makeKey();

  // Guzik ZIP cifrado (4 entradas requeridas por SNGuzikPackage.zip)
  const guzikZip = buildStoredZip({
    "manifest.json": JSON.stringify({ paquete: "SN_BDA_08_AMP_01_3_PAQUETE_DOCUMENTAL", version: "1.3.0" }),
    "indice_libros.json": JSON.stringify({ libros: [] }),
    "indice_referencias.json": JSON.stringify({ referencias: [] }),
    "capitulos/ROM/ROM_008.json": JSON.stringify({ titulo: "Romanos 8", secciones: [{ texto: "Ninguna condenación para los que están en Cristo Jesús." }] }),
  });
  putIdb("sn-bda-guzik-privado-v1", "data", "collection", await globalThis.SNGuzikPrivate.seal(dKey, guzikZip));

  // Expositor ZIP cifrado (4 entradas requeridas por SNGuzikPackage.zip)
  const expZip = buildStoredZip({
    "manifest.json": JSON.stringify({ paquete: "SN_BDA_08_AMP_02_3_PAQUETE_DOCUMENTAL", version: "2.3.0" }),
    "indice_libros.json": JSON.stringify({ libros: [] }),
    "indice_referencias.json": JSON.stringify({ referencias: [] }),
    "capitulos/PSA/PSA_047.json": JSON.stringify({ versiculos: [{ versiculo: 1, segmentos: [{ tipo: "comentario_expositor", texto: "Exultación universal por el reinado de Dios." }] }] }),
  });
  putIdb("sn-bda-expositor-privado-v1", "data", "collection", await globalThis.SNExpositorPrivate.seal(dKey, expZip));

  // HFC cifrado (modo no-accepted para prueba unitaria sintética: usa `validate` de SNBDA10)
  const docMd = "---\ncode: DOC-001\ntitle: Gracia y Pacto\nstatus: revisado\nversion: v2\n---\n# Gracia y Pacto\nLa reforma reafirmó la justificación solo por gracia mediante la fe.";
  const docBytes = ENC.encode(docMd);
  const docRow = {
    name: "SN_HFC_DOC_001_v2.md",
    bytes: docBytes.length,
    sha256: await globalThis.SNBDA10.sha(docBytes),
    kind: "hfc",
    code: "DOC-001",
    title: "Gracia y Pacto",
    status: "revisado",
    version: "v2",
    data: Buffer.from(docBytes).toString("base64"),
  };
  putIdb("sn-bda-hfc-private-v1", "data", "collection", await globalThis.SNBDA10.seal(dKey, { schema: "SN-BDA-10-HFC-1", rows: [docRow] }));

  const bridge = makeFakeBridge(bKey, dKey);
  bridge.storePresence.study = false; // Solo Guzik + Expositor en esta prueba
  bridge.storePresence.historyIndices = false;
  const byDom = Object.fromEntries(
    createPrivateProviders(bridge, "../", new ExclusiveIndexBuilder()).map((p) => [p.domain, p])
  );

  const rGuzik = await byDom[SearchDomain.STUDY_COMMENTS].execute(parseQuery("condenación"));
  assert.equal(rGuzik.hits.length, 1);
  assert.equal(rGuzik.hits[0].sourceLabel, "David Guzik");
  assert.ok(rGuzik.hits[0].url.includes("obra=guzik&libro=ROM&capitulo=8"));

  const rExp = await byDom[SearchDomain.STUDY_COMMENTS].execute(parseQuery("exultación"));
  assert.equal(rExp.hits.length, 1);
  assert.equal(rExp.hits[0].sourceLabel, "Expositor");

  const rHfc = await byDom[SearchDomain.HISTORY].execute(parseQuery("justificación Y NO indulgencias"));
  assert.equal(rHfc.hits.length, 1);
  assert.ok(rHfc.hits[0].title.includes("DOC-001"));
  assert.equal(rHfc.hits[0].snippet.includes("---"), false);
});

test("SN-INV-01.08.1: Traducciones originales (campo literal + reserva + referencia)", async () => {
  resetIdb();
  const bKey = await makeKey();
  const dKey = await makeKey();

  const pilotPkg = {
    schema: "SN-TO-08-PILOT-1",
    rows: [
      { edition: "TAHOT", book: "GEN", chapter: 1, verse: "1", literal: "En el principio creó Dios los cielos y la tierra.", review: "pendiente_revision_humana", reservation: "bereshit" },
      { edition: "GRK_OT_PLUS", book: "GEN", chapter: 1, verse: "1", literal: "En principio hizo Dios el cielo y la tierra.", review: "pendiente_revision_humana", reservation: "LXX" },
    ],
  };
  // Bypass validate() strict pins in synthetic unit check by sealing directly with pilot AAD
  const raw = ENC.encode(JSON.stringify(pilotPkg));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: ENC.encode("SN-TO-08-PILOT-PRIVATE-1") }, dKey, raw));
  const bytes = new Uint8Array(12 + cipher.length);
  bytes.set(iv);
  bytes.set(cipher, 12);
  putIdb("sn-to-08-pilot-private-v1", "data", "collection", { rev: "rev-1", bytes });

  // Adaptador temporal de prueba para saltar solo el schema-check de 6.510 filas reales
  const origLocal = globalThis.SNTO08Pilot.local;
  globalThis.SNTO08Pilot.local = async () => ({ rev: "rev-1", bytes, package: pilotPkg });
  try {
    const bridge = makeFakeBridge(bKey, dKey);
    const byDom = Object.fromEntries(
      createPrivateProviders(bridge, "../", new ExclusiveIndexBuilder()).map((p) => [p.domain, p])
    );
    const r = await byDom[SearchDomain.PILOT_TRANSLATIONS].execute(parseQuery("bereshit"));
    assert.equal(r.hits.length, 1);
    assert.equal(r.hits[0].sourceLabel, "Traducción · TAHOT");
    assert.ok(r.hits[0].snippet.includes("principio"));
  } finally {
    globalThis.SNTO08Pilot.local = origLocal;
  }
});

test("SN-INV-01.08.1: Diccionario bíblico, Textos originales, LXX V3 e Interlineal LBLA (búsqueda directa en contenido)", async () => {
  resetIdb();
  const bKey = await makeKey();
  const dKey = await makeKey();
  const bridge = makeFakeBridge(bKey, dKey);

  // Diccionario: simula collection + catalogue descifrado vía SNBDA07Private/SNBDA07Cache
  putIdb("sn-bda-diccionario-privado-v1", "data", "collection", new Uint8Array(64));
  const origUnseal = globalThis.SNBDA07Private.unseal;
  const origUnpack = globalThis.SNBDA07Private.unpack;
  globalThis.SNBDA07Private.unseal = async () => new Uint8Array([1]);
  globalThis.SNBDA07Private.unpack = async () => ({
    rows: [{ name: "lex.html", work: "lexham" }, { name: "tem.html", work: "thematic" }],
    files: [
      { name: "lex.html", text: async () => "<p>Pacto eterno de redención y promesa en G1242.</p>" },
      { name: "tem.html", text: async () => "<p>Justificación por fe según Romanos.</p>" },
    ],
  });

  // Textos originales: lector simulado sobre SNTO04/SNTO05
  const origOpenReader = globalThis.SNTO04.openReader;
  const origLoad = globalThis.SNTO05.load;
  globalThis.SNTO04.openReader = async () => ({ list: () => [], json: async () => ({}), close() {} });
  globalThis.SNTO05.load = async (_r, edId, book) => ({
    book,
    chapters: new Map([
      ["1", edId === "TAHOT" && book === "GEN"
        ? [{ id: "GEN.1.1", chapter: "1", verse: "1", text: "בְּרֵאשִׁית בָּרָא אֱלֹהִים", omitted: false, tokens: [{ strong: "H7225", morph: "HNcfsa", gloss: "principio" }] }]
        : edId === "TAGNT" && book === "JHN"
          ? [{ id: "JHN.1.1", chapter: "1", verse: "1", text: "Ἐν ἀρχῇ ἦν ὁ λόγος", omitted: false, tokens: [{ strong: "G3056", morph: "N-NSM", gloss: "verbo" }] }]
          : []],
    ]),
  });

  // LXX V3: lector simulado sobre SNTOCOR04LXX
  const origLxxOpen = globalThis.SNTOCOR04LXX.openReader;
  globalThis.SNTOCOR04LXX.openReader = async () => ({
    async book(book) {
      const verses = new Map();
      if (book === "GEN") {
        verses.set("GEN.1.1", [{ form: "ἐν", lemma: "ἐν", gloss_es: "en", strong_orig: "G1722", morph_lxx: "PREP" }, { form: "ἀρχῇ", lemma: "ἀρχή", gloss_es: "principio", strong_orig: "G746", morph_lxx: "N-DSF" }]);
      }
      return { verses };
    },
    close() {},
  });

  // Interlineal LBLA: archivo cifrado + catálogo de coordenadas simulado
  putIdb("sn-bda-interlineal-privado-v1", "data", "originals", new Blob([new Uint8Array(128)]));
  const origIlOpen = globalThis.SNBDA09Custody.open;
  const origIlFile = globalThis.SNBDA09Custody.original;
  const origIlUnseal = globalThis.SNBDA09IndexCache.unseal;
  putIdb("sn-bda-interlineal-indice-v1", "catalog", "id1|09.3-index-3", new Blob([new Uint8Array(64)]));
  globalThis.SNBDA09Custody.open = async () => ({ m: { id: "id1", files: [{ name: "GEN.html" }] }, offsets: [0] });
  globalThis.SNBDA09Custody.original = async () => ENC.encode("<p>G1242 berit pacto divino en Génesis</p>");
  globalThis.SNBDA09IndexCache.unseal = async () => [{ file: 0, start: 0, end: 1, coords: ["GEN.1.1"] }];

  try {
    const byDom = Object.fromEntries(
      createPrivateProviders(bridge, "../", new ExclusiveIndexBuilder()).map((p) => [p.domain, p])
    );

    const rDict = await byDom[SearchDomain.DICTIONARY].execute(parseQuery("G1242"));
    assert.equal(rDict.hits.length, 1);
    assert.equal(rDict.hits[0].sourceLabel, "Diccionario Lexham");

    const rOrigHe = await byDom[SearchDomain.ORIGINAL_TEXTS].execute(parseQuery("בראשית", { bookIds: ["GEN"] }));
    assert.equal(rOrigHe.hits.length, 1);
    assert.equal(rOrigHe.hits[0].sourceLabel, "TAHOT");

    const rOrigGr = await byDom[SearchDomain.ORIGINAL_TEXTS].execute(parseQuery("G3056", { bookIds: ["JHN"] }));
    assert.equal(rOrigGr.hits.length, 1);
    assert.equal(rOrigGr.hits[0].sourceLabel, "TAGNT");

    const rLxx = await byDom[SearchDomain.LXX].execute(parseQuery("G746", { bookIds: ["GEN"] }));
    assert.equal(rLxx.hits.length, 1);
    assert.ok(rLxx.hits[0].snippet.includes("ἀρχῇ"));

    const rIl = await byDom[SearchDomain.INTERLINEAR].execute(parseQuery("berit"));
    assert.equal(rIl.hits.length, 1);
    assert.ok(rIl.hits[0].url.includes("#pasaje=GEN.1.1"));
  } finally {
    globalThis.SNBDA07Private.unseal = origUnseal;
    globalThis.SNBDA07Private.unpack = origUnpack;
    globalThis.SNTO04.openReader = origOpenReader;
    globalThis.SNTO05.load = origLoad;
    globalThis.SNTOCOR04LXX.openReader = origLxxOpen;
    globalThis.SNBDA09Custody.open = origIlOpen;
    globalThis.SNBDA09Custody.original = origIlFile;
    globalThis.SNBDA09IndexCache.unseal = origIlUnseal;
  }
});

test("SN-INV-01.08.2.1: concurrencia privada acotada (max=2) y preservación de hits parciales en timeout", async () => {
  let active = 0;
  let peak = 0;
  const mkSlow = (domain, delay) => ({
    domain,
    displayName: domain,
    scope: "private",
    priority: 1,
    availability: () => ProviderAvailability.READY,
    clearCaches() {},
    async execute(q, _sig, onProgress) {
      active++;
      peak = Math.max(peak, active);
      onProgress?.(createBatch({
        queryId: q.queryId,
        domain,
        hits: [createHit({ hitId: `p:${domain}`, domain, title: domain, snippet: "parcial", score: 0.7, isPrivate: true })],
        totalEstimated: 1,
        completeness: ResultCompleteness.PENDING_SCAN,
        exhausted: false,
      }));
      await new Promise((r) => setTimeout(r, delay));
      active--;
      return createBatch({ queryId: q.queryId, domain, hits: [createHit({ hitId: `p:${domain}`, domain, title: domain, snippet: "final", score: 0.8, isPrivate: true })], totalEstimated: 1, completeness: ResultCompleteness.COMPLETE, exhausted: true });
    },
  });
  const coord = new FederatedSearchCoordinator([
    mkSlow(SearchDomain.BIBLE, 60),
    mkSlow(SearchDomain.DOCUMENTS, 60),
    mkSlow(SearchDomain.DICTIONARY, 60),
    mkSlow(SearchDomain.HISTORY, 60),
  ], { maxConcurrentPrivate: 2 });
  let snap = null;
  await new Promise((resolve) => {
    coord.search("pacto", { includePrivate: true, timeoutMs: 40 }, (s) => {
      snap = s;
      if (s.isFinished) resolve();
    });
  });
  assert.ok(peak <= 2, `peak=${peak}`);
  assert.equal(snap.isTimedOut, true);
  assert.ok(snap.hits.length >= 2, `hits parciales preservados: ${snap.hits.length}`);
});

test("SN-INV-01.08.2.1: Concordancia reutiliza el escaneo de Biblias (cero descifrados duplicados)", async () => {
  const bKey = await makeKey();
  const dKey = await makeKey();
  const bridge = makeFakeBridge(bKey, dKey);
  let loads = 0;
  const origLoad = bridge.loadBibleEdition;
  bridge.loadBibleEdition = async (code) => {
    loads++;
    await new Promise((r) => setTimeout(r, 15));
    return origLoad(code);
  };
  const providers = createPrivateProviders(bridge, "../", new ExclusiveIndexBuilder());
  const byDom = Object.fromEntries(providers.map((p) => [p.domain, p]));
  const q = parseQuery("gracia", { queryId: 42, limitPerProvider: 50 });
  const [rb, rc] = await Promise.all([
    byDom[SearchDomain.BIBLE].execute(q),
    byDom[SearchDomain.CONCORDANCE].execute(q),
  ]);
  assert.equal(loads, 1);
  assert.equal(rb.hits.length, 1);
  assert.equal(rc.hits.length, 1);
});

test("SN-INV-01.08.2.1: Pilot nunca devuelve COMPLETE con 0/0, lee ArrayBuffer y contrastes; stripHtmlText limpio", async () => {
  resetIdb();
  const bKey = await makeKey();
  const dKey = await makeKey();
  const bridge = makeFakeBridge(bKey, dKey);

  // Caso 0/0 -> ERROR explícito, nunca COMPLETE
  const emptyProv = createPrivateProviders(bridge, "../", new ExclusiveIndexBuilder())
    .find((p) => p.domain === SearchDomain.PILOT_TRANSLATIONS);
  const rEmpty = await emptyProv.execute(parseQuery("pacto"));
  assert.equal(rEmpty.completeness, ResultCompleteness.ERROR);

  // Caso ArrayBuffer real + notes + contrasts
  const pilotPkg = {
    schema: "SN-TO-09-PILOT-1",
    rows: [
      { edition: "TAHOT", book: "GEN", chapter: "1", verse: "1", literal: "En principio creó Dios.", notes: ["nota de prueba"], reservation: false, hebrew_coordinate: "GEN.1.1" },
    ],
    contrasts: [
      { coordinate: "EXO.35.1", detail: { specific_observation: "Transposición temática LXX", spanish_reference_note: "", interpretation_limits: "" }, lxx_warning: "" },
    ],
  };
  const raw = ENC.encode(JSON.stringify(pilotPkg));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: ENC.encode("SN-TO-08-PILOT-PRIVATE-1") }, dKey, raw));
  const buf = new Uint8Array(12 + cipher.length);
  buf.set(iv);
  buf.set(cipher, 12);
  putIdb("sn-to-08-pilot-private-v1", "data", "collection", { rev: "r2", bytes: buf.buffer });

  const prov2 = createPrivateProviders(bridge, "../", new ExclusiveIndexBuilder())
    .find((p) => p.domain === SearchDomain.PILOT_TRANSLATIONS);
  const rContrast = await prov2.execute(parseQuery("transposición"));
  assert.equal(rContrast.completeness, ResultCompleteness.COMPLETE);
  assert.equal(rContrast.hits.length, 1);
  assert.equal(rContrast.hits[0].sourceLabel, "Contraste textual");

  const stripped = stripHtmlText("<html><head><title>X</title><style>.a{}</style></head><body><script>bad()</script><p>Pacto &amp; Gracia</p></body></html>");
  assert.equal(stripped, "Pacto & Gracia");
});

test("SN-INV-01.08.2.3: paginación real getPage() (>limite), pendingUnits vs unloadedMatches e índice compacto cifrado", async () => {
  // 1) Separación explícita pendingUnits vs unloadedMatches
  const b = createBatch({
    queryId: 1,
    domain: SearchDomain.BIBLE,
    hits: [createHit({ hitId: "x1", domain: SearchDomain.BIBLE, title: "t", snippet: "s" })],
    totalEstimated: 1200,
    scannedUnits: 7,
    totalUnits: 10,
    completeness: ResultCompleteness.PENDING_SCAN,
    exhausted: false,
  });
  assert.equal(b.pendingUnits, 3);
  assert.equal(b.unloadedMatches, 1199);

  // 2) getPage() recupera TODAS las coincidencias aunque limitPerProvider sea 1
  const bKey = await makeKey();
  const dKey = await makeKey();
  const bridge = makeFakeBridge(bKey, dKey);
  const providers = createPrivateProviders(bridge, "../", new ExclusiveIndexBuilder());
  const byDom = Object.fromEntries(providers.map((p) => [p.domain, p]));
  const res = await byDom[SearchDomain.BIBLE].execute(parseQuery("Apeles O gracia", { queryId: 99, limitPerProvider: 1 }));
  assert.equal(res.hits.length, 1);
  assert.equal(res.totalEstimated, 2);
  assert.equal(res.unloadedMatches, 1);
  assert.equal(res.pendingUnits, 0);
  const page2 = byDom[SearchDomain.BIBLE].getPage(1, 1);
  assert.equal(page2.total, 2);
  assert.equal(page2.hits.length, 1);
  const concPage = byDom[SearchDomain.CONCORDANCE].getPage(0, 2);
  assert.equal(concPage.total, 2);
  assert.equal(concPage.hits.length, 2);
  assert.ok(concPage.hits[0].hitId.startsWith("conc:"));

  // 3) Índice compacto cifrado: verifica AES-GCM + rechazo con clave distinta
  resetIdb();
  const wrongKey = await makeKey();
  const savedMap = new Map();
  const origOpen = globalThis.indexedDB.open;
  globalThis.indexedDB.open = (dbName) => {
    const req = { onupgradeneeded: null, onsuccess: null, onerror: null, onblocked: null };
    queueMicrotask(() => {
      if (!savedMap.has(dbName)) {
        const sMap = new Map();
        savedMap.set(dbName, sMap);
        req.result = { objectStoreNames: { contains: () => true }, createObjectStore() {}, close() {} };
        req.onupgradeneeded?.({ target: req });
      }
      const sMap = savedMap.get(dbName);
      req.result = {
        objectStoreNames: { contains: () => true },
        close() {},
        transaction() {
          const tx = { oncomplete: null, onabort: null, onerror: null };
          tx.objectStore = () => ({
            put(val, k) { sMap.set(k, val); queueMicrotask(() => tx.oncomplete?.()); },
            get(k) { const r = { onsuccess: null, onerror: null, result: undefined }; queueMicrotask(() => { r.result = sMap.get(k); r.onsuccess?.(); }); return r; },
            clear() { sMap.clear(); queueMicrotask(() => tx.oncomplete?.()); },
          });
          return tx;
        },
      };
      req.onsuccess?.();
    });
    return req;
  };
  try {
    const ok = await writeEncryptedIndex(dKey, "il-strong-index-v1", { 0: ["H7225", "H1254"] });
    assert.equal(ok, true);
    const decoded = await readEncryptedIndex(dKey, "il-strong-index-v1");
    assert.deepEqual(decoded, { 0: ["H7225", "H1254"] });
    const rejected = await readEncryptedIndex(wrongKey, "il-strong-index-v1");
    assert.equal(rejected, null);
  } finally {
    globalThis.indexedDB.open = origOpen;
  }
});

test("SN-INV-01.08.2.2: ByteBudgetLruCache, ResumableCursor, close() de lectores y conciliación de conteos", async () => {
  // 1) LRU acotado por bytes
  const cache = new ByteBudgetLruCache(4096);
  cache.set("a", "uno", 2048);
  cache.set("b", "dos", 2048);
  assert.equal(cache.currentBytes, 4096);
  cache.get("a"); // 'a' es más reciente; debe expulsar 'b'
  cache.set("c", "tres", 2048);
  assert.equal(cache.get("b"), undefined);
  assert.equal(cache.get("a"), "uno");
  assert.equal(cache.currentBytes, 4096);
  cache.clear();
  assert.equal(cache.currentBytes, 0);

  // 2) ResumableCursor sin duplicados y con reinicio al cambiar consulta
  const cur = new ResumableCursor();
  const q1 = parseQuery("pacto");
  cur.prepare(q1);
  assert.equal(cur.pushHit({ hitId: "h1" }, "F1"), true);
  assert.equal(cur.pushHit({ hitId: "h1" }, "F1"), false); // dedup
  cur.nextIdx = 5;
  cur.prepare({ ...q1, resume: true });
  assert.equal(cur.nextIdx, 5);
  assert.equal(cur.hits.length, 1);
  cur.prepare(parseQuery("gracia"));
  assert.equal(cur.nextIdx, 0);
  assert.equal(cur.hits.length, 0);

  // 3) Original Texts y LXX cierran su lector descifrado al terminar cada pasada
  const bKey = await makeKey();
  const dKey = await makeKey();
  const bridge = makeFakeBridge(bKey, dKey);
  let origClosed = 0;
  let lxxClosed = 0;
  const oldOrig = globalThis.SNTO04.openReader;
  const oldLoad = globalThis.SNTO05.load;
  const oldLxx = globalThis.SNTOCOR04LXX.openReader;
  globalThis.SNTO04.openReader = async () => ({ list: () => [], json: async () => ({}), close() { origClosed++; } });
  globalThis.SNTO05.load = async () => ({ book: "GEN", chapters: new Map() });
  globalThis.SNTOCOR04LXX.openReader = async () => ({ book: async () => ({ verses: new Map() }), close() { lxxClosed++; } });
  try {
    const byDom = Object.fromEntries(createPrivateProviders(bridge, "../", new ExclusiveIndexBuilder()).map((p) => [p.domain, p]));
    await byDom[SearchDomain.ORIGINAL_TEXTS].execute(parseQuery("בראשית", { bookIds: ["GEN"] }));
    await byDom[SearchDomain.LXX].execute(parseQuery("ἀρχή", { bookIds: ["GEN"] }));
    assert.equal(origClosed, 1);
    assert.equal(lxxClosed, 1);
  } finally {
    globalThis.SNTO04.openReader = oldOrig;
    globalThis.SNTO05.load = oldLoad;
    globalThis.SNTOCOR04LXX.openReader = oldLxx;
  }

  // 4) Conciliación matemática de conteos internos vs visibles
  const dup = createHit({ hitId: "dup:x", domain: SearchDomain.STRONG, title: "G1", snippet: "a", score: 0.9 });
  const p1 = { domain: SearchDomain.STRONG, displayName: "S1", scope: "public", priority: 1, availability: () => ProviderAvailability.READY, clearCaches() {}, execute: async (q) => createBatch({ queryId: q.queryId, domain: SearchDomain.STRONG, hits: [dup], totalEstimated: 1, completeness: ResultCompleteness.COMPLETE, exhausted: true }) };
  const p2 = { domain: SearchDomain.STRONG, displayName: "S2", scope: "private", priority: 1, availability: () => ProviderAvailability.READY, clearCaches() {}, execute: async (q) => createBatch({ queryId: q.queryId, domain: SearchDomain.STRONG, hits: [dup], totalEstimated: 1, completeness: ResultCompleteness.COMPLETE, exhausted: true }) };
  const coord = new FederatedSearchCoordinator([p1, p2]);
  let snap = null;
  await new Promise((res) => coord.search("G1", { includePrivate: true }, (s) => { snap = s; if (s.isFinished) res(); }));
  assert.equal(snap.reconciliation.rawHitsTotal, 2);
  assert.equal(snap.reconciliation.visibleHits, 1);
  assert.equal(snap.reconciliation.dedupedRemoved, 1);
});

test("SN-INV-01.08.2: BoundedLruCache acota memoria y se vacía al bloquear", () => {
  const lru = new BoundedLruCache(2);
  lru.set("a", 1);
  lru.set("b", 2);
  assert.equal(lru.get("a"), 1); // 'a' pasa a ser reciente; 'b' es la más antigua
  lru.set("c", 3);
  assert.equal(lru.size, 2);
  assert.equal(lru.get("b"), undefined);
  assert.equal(lru.get("a"), 1);
  assert.equal(lru.get("c"), 3);
  lru.clear();
  assert.equal(lru.size, 0);
});

test("SN-INV-01.08.1: cancelación cooperativa inmediata sobre proveedores privados", async () => {
  resetIdb();
  const bKey = await makeKey();
  const dKey = await makeKey();
  const bridge = makeFakeBridge(bKey, dKey);
  const byDom = Object.fromEntries(
    createPrivateProviders(bridge, "../", new ExclusiveIndexBuilder()).map((p) => [p.domain, p])
  );
  const ac = new AbortController();
  ac.abort();
  await assert.rejects(() => byDom[SearchDomain.DOCUMENTS].execute(parseQuery("pacto"), ac.signal), (e) => e.name === "AbortError");
  await assert.rejects(() => byDom[SearchDomain.BIBLE].execute(parseQuery("pacto"), ac.signal), (e) => e.name === "AbortError");
});

test("SN-INV-01.08.3: paginación >500 en Biblia de estudio, índice cifrado Strong de Interlineal (salto sin descifrar) y modalidades restantes", async () => {
  resetIdb();
  const bKey = await makeKey();
  const dKey = await makeKey();

  // 1) Biblia de estudio: 520 entradas JFB -> limitPerProvider 500 devuelve 500, getPage(500, 25) devuelve las 20 restantes
  const fakeJfbRows = Array.from({ length: 520 }, (_, i) => ({
    text: `Comentario bíblico sobre pacto número ${i + 1}`,
    loc: { book: "GEN", chapter: (i % 50) + 1, first: "1", last: "1" },
  }));
  putIdb("sn-bda-estudio-privado-v1", "data", "collection", new Uint8Array([1, 2, 3]));
  putIdb("sn-bda-estudio-privado-v1", "data", "catalogue", new Uint8Array([4, 5, 6]));
  const oldStudyP = globalThis.SNBDA08Private;
  const oldStudyC = globalThis.SNBDA08Cache;
  globalThis.SNBDA08Private = { sha: async () => new Uint8Array([7]), unseal: async () => new Uint8Array([]), unpack: async () => ({ files: [] }) };
  globalThis.SNBDA08Cache = { decode: async () => ({ rows: fakeJfbRows }) };
  try {
    const bridge = makeFakeBridge(bKey, dKey);
    bridge.storePresence.study = true;
    const byDom = Object.fromEntries(createPrivateProviders(bridge, "../", new ExclusiveIndexBuilder()).map((p) => [p.domain, p]));
    const studyProv = byDom[SearchDomain.STUDY_COMMENTS];
    const batch = await studyProv.execute(parseQuery("pacto", { limitPerProvider: 500 }));
    assert.equal(batch.hits.length, 500);
    assert.equal(batch.totalEstimated, 520);
    assert.equal(batch.unloadedMatches, 20);
    assert.equal(batch.pendingUnits, 0);
    const tail = studyProv.getPage(500, 25);
    assert.equal(tail.total, 520);
    assert.equal(tail.hits.length, 20);
    assert.match(tail.hits[0].snippet, /501/);
  } finally {
    globalThis.SNBDA08Private = oldStudyP;
    globalThis.SNBDA08Cache = oldStudyC;
  }

  // 2) Interlineal LBLA: índice Strong cifrado persiste en sn-inv-compact-idx-v1 y evita descifrar no coincidentes en segunda sesión
  const { getEncryptedIndexMeta } = await import(pathToFileURL(path.join(root, "biblioteca-documental/buscador/core/encrypted-index.js")).href);
  const oldIlP = globalThis.SNBDA09Custody;
  const oldIlC = globalThis.SNBDA09IndexCache;
  const origDbOpen = globalThis.indexedDB.open;
  // Permitir createObjectStore para sn-inv-compact-idx-v1 en el shim local
  globalThis.indexedDB.open = (dbName, version) => {
    if (dbName !== "sn-inv-compact-idx-v1") return origDbOpen(dbName, version);
    const req = { onupgradeneeded: null, onsuccess: null, onerror: null, onblocked: null, result: null };
    queueMicrotask(() => {
      let dbMap = idbStore.get(dbName);
      const isNew = !dbMap;
      if (!dbMap) dbMap = new Map();
      const dbObj = {
        objectStoreNames: { contains: (n) => dbMap.has(n) },
        createObjectStore(n) { if (!dbMap.has(n)) dbMap.set(n, new Map()); idbStore.set(dbName, dbMap); },
        close() {},
        transaction(storeName) {
          if (!dbMap.has(storeName)) dbMap.set(storeName, new Map());
          const sMap = dbMap.get(storeName);
          const tx = {
            oncomplete: null, onabort: null, onerror: null,
            objectStore() {
              return {
                get(k) { const r = { onsuccess: null, onerror: null, result: undefined }; queueMicrotask(() => { r.result = sMap.get(k); r.onsuccess?.(); }); return r; },
                put(v, k) { queueMicrotask(() => { sMap.set(k, v); tx.oncomplete?.(); }); return {}; },
                clear() { queueMicrotask(() => { sMap.clear(); tx.oncomplete?.(); }); return {}; },
              };
            },
          };
          return tx;
        },
      };
      req.result = dbObj;
      if (isNew && req.onupgradeneeded) req.onupgradeneeded({ target: req });
      req.onsuccess?.();
    });
    return req;
  };
  let origCalls = 0;
  // Formato HTML real del Interlineal LBLA: enteros sin prefijo en `<span lang="en-US">`; `font-size:10pt` es etiqueta de versículo.
  const htmlFiles = [
    '<p><span style="font-size:10pt">16:10</span> <span>Saludad a Apeles</span> <span lang="el">Ἀπελλῆν</span> <span lang="en-US">559</span></p>',
    '<p><span style="font-size:10pt">559</span> <span>En el principio</span> <span lang="el">λόγος</span> <span lang="en-US">3056</span></p>',
  ];
  putIdb("sn-bda-interlineal-privado-v1", "data", "originals", new Uint8Array([9]));
  globalThis.SNBDA09Custody = {
    open: async () => ({ m: { id: "il-test", files: [{ name: "romanos.html" }, { name: "juan.html" }] } }),
    original: async (_k, _b, _o, fi) => { origCalls++; return new TextEncoder().encode(htmlFiles[fi]); },
  };
  globalThis.SNBDA09IndexCache = null;
  try {
    const bridge = makeFakeBridge(bKey, dKey);
    bridge.storePresence.interlinear = true;
    const il1 = Object.fromEntries(createPrivateProviders(bridge, "../", new ExclusiveIndexBuilder()).map((p) => [p.domain, p]))[SearchDomain.INTERLINEAR];
    const r1 = await il1.execute(parseQuery("G559"));
    assert.equal(r1.hits.length, 1);
    assert.equal(r1.hits[0].target.resourceId, "romanos.html");
    assert.ok(r1.hits[0].strongCodes.includes("G559"));
    assert.equal(origCalls, 2);
    const meta = await getEncryptedIndexMeta("il-strong-index-v2");
    assert.equal(meta.exists, true);
    assert.ok(meta.sizeBytes > 0);
    // Nueva instancia (simula recarga sin RAM) lee el índice cifrado y solo descifra el archivo que contiene G559
    origCalls = 0;
    const il2 = Object.fromEntries(createPrivateProviders(bridge, "../", new ExclusiveIndexBuilder()).map((p) => [p.domain, p]))[SearchDomain.INTERLINEAR];
    const r2 = await il2.execute(parseQuery("G559"));
    assert.equal(r2.hits.length, 1);
    assert.equal(origCalls, 1);
  } finally {
    globalThis.SNBDA09Custody = oldIlP;
    globalThis.SNBDA09IndexCache = oldIlC;
    globalThis.indexedDB.open = origDbOpen;
  }

  // 2b) Textos originales con esquema real SNTO05 (`strong_trad`, `dStrong`, `strong_original`, `morph`, `source_analyses`)
  const oldOrig = globalThis.SNTO04.openReader;
  const oldLoad = globalThis.SNTO05.load;
  const oldEd = globalThis.SNTO05.edition;
  globalThis.SNTO04.openReader = async () => ({ list: () => [], json: async () => ({}), close() {} });
  globalThis.SNTO05.edition = (id) => ({ id, language: id.includes("HEB") || id === "TAHOT" ? "he" : "gr", books: id === "TAGNT" ? ["ROM"] : [] });
  globalThis.SNTO05.load = async () => ({
    book: "ROM",
    chapters: new Map([["16", [
      { verse: "10", text: "ἀσπάσασθε Ἀπελλῆν", omitted: false, tokens: [{ surface_nfc: "Ἀπελλῆν", strong_trad: "G0559", dStrong: ["G0559"], strong_original: "G0559", morph: "N:N-M-P", gloss_es: "Apeles", source_analyses: [{ code: "G0559", sourceCode: "G0559", morph: "N-ASM" }] }] },
      { verse: "11", text: "ἀσπάσασθε Ἡρῳδίωνα", omitted: false, tokens: [{ surface_nfc: "Ἡρῳδίωνα", strong_trad: "G2267", morph: "N:N-M-P" }] },
    ]]]),
  });
  try {
    const bridge = makeFakeBridge(bKey, dKey);
    bridge.storePresence.originals = true;
    const origProv = Object.fromEntries(createPrivateProviders(bridge, "../", new ExclusiveIndexBuilder()).map((p) => [p.domain, p]))[SearchDomain.ORIGINAL_TEXTS];
    const rOrig = await origProv.execute(parseQuery("G559"));
    assert.equal(rOrig.hits.length, 1);
    assert.equal(rOrig.hits[0].target.bookId, "ROM");
    assert.equal(rOrig.hits[0].target.chapter, 16);
    assert.equal(rOrig.hits[0].target.verseStart, 10);
    assert.ok(rOrig.hits[0].strongCodes.includes("G559"));
  } finally {
    globalThis.SNTO04.openReader = oldOrig;
    globalThis.SNTO05.load = oldLoad;
    globalThis.SNTO05.edition = oldEd;
  }

  // 3) Modalidades restantes reconocidas correctamente por parseQuery
  assert.ok(parseQuery('"nuevo pacto"').modes.includes("EXACT_PHRASE"));
  assert.ok(parseQuery("gracia Y NO ley").modes.includes("BOOLEAN"));
  assert.ok(parseQuery("1 Juan 2:15-17").modes.includes("BIBLE_REF"));
  assert.ok(parseQuery("G559").modes.includes("LEXICAL"));
  assert.ok(parseQuery("N-NSM").modes.includes("MORPHOLOGICAL"));
  assert.ok(parseQuery("bautismo", { modeOverride: "THEMATIC" }).modes.includes("THEMATIC"));
  assert.ok(parseQuery("pacto").modes.includes("TEXT"));
});
