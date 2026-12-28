// SN-INV-01.08.2.3 · Almacén compacto cifrado para índices auxiliares (solo cuando aporta beneficio medible).
// Privacidad: AES-GCM con `documentos-locales-v1` + AAD propio + compresión gzip (máx. 4 MiB por índice).
// Jamás almacena texto plano ni cuerpos documentales completos.

const DB_NAME = "sn-inv-compact-idx-v1";
const STORE_NAME = "indexes";
const MAX_INDEX_BYTES = 4 * 1024 * 1024; // 4 MiB máx. por índice (NNA-POL-01)
const ENC = new TextEncoder();
const DEC = new TextDecoder("utf-8", { fatal: true });

function aadFor(name) {
  return ENC.encode(`SN-INV-COMPACT-IDX-1|${name}`);
}

async function gzipBuf(bytes) {
  if (typeof CompressionStream === "undefined") return bytes;
  const ab = await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer();
  return new Uint8Array(ab);
}

async function gunzipBuf(bytes) {
  if (typeof DecompressionStream === "undefined") return bytes;
  const reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip")).getReader();
  const parts = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_INDEX_BYTES * 8) throw new Error("Índice descomprimido excede el límite.");
      parts.push(value);
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
  const out = new Uint8Array(total);
  let pos = 0;
  for (const p of parts) {
    out.set(p, pos);
    pos += p.byteLength;
  }
  return out;
}

function openDb(create = false) {
  if (typeof indexedDB === "undefined") return Promise.resolve(null);
  return new Promise((resolve) => {
    let aborted = false;
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = (ev) => {
        try {
          if (!create) {
            aborted = true;
            try { req.transaction?.abort(); } catch {}
            resolve(null);
            return;
          }
          const upDb = req.result || ev?.target?.result;
          if (!upDb) {
            aborted = true;
            resolve(null);
            return;
          }
          if (!upDb.objectStoreNames.contains(STORE_NAME)) {
            upDb.createObjectStore(STORE_NAME);
          }
        } catch {
          aborted = true;
          resolve(null);
        }
      };
      req.onsuccess = () => {
        if (aborted) {
          try { req.result.close(); } catch {}
          return resolve(null);
        }
        resolve(req.result);
      };
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function readEncryptedIndex(cryptoKey, name) {
  if (!cryptoKey || !name) return null;
  const db = await openDb(false);
  if (!db) return null;
  try {
    const rec = await new Promise((resolve) => {
      try {
        const q = db.transaction(STORE_NAME).objectStore(STORE_NAME).get(name);
        q.onsuccess = () => resolve(q.result ?? null);
        q.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
    if (!rec?.bytes) return null;
    const raw = rec.bytes instanceof Uint8Array ? rec.bytes : new Uint8Array(rec.bytes);
    if (raw.byteLength < 29 || raw.byteLength > MAX_INDEX_BYTES + 28) return null;
    const decrypted = new Uint8Array(
      await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: raw.subarray(0, 12), additionalData: aadFor(name) },
        cryptoKey,
        raw.subarray(12)
      )
    );
    try {
      const plain = rec.gzip ? await gunzipBuf(decrypted) : decrypted;
      return JSON.parse(DEC.decode(plain));
    } finally {
      decrypted.fill(0);
    }
  } catch {
    return null;
  } finally {
    try { db.close(); } catch {}
  }
}

export async function writeEncryptedIndex(cryptoKey, name, payloadObj) {
  if (!cryptoKey || !name || payloadObj == null) return false;
  const plain = ENC.encode(JSON.stringify(payloadObj));
  const useGzip = typeof CompressionStream !== "undefined";
  const packed = useGzip ? await gzipBuf(plain) : plain;
  plain.fill(0);
  if (packed.byteLength > MAX_INDEX_BYTES) return false;
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = new Uint8Array(
    await crypto.subtle.encrypt(
      { name: "AES-GCM", iv, additionalData: aadFor(name) },
      cryptoKey,
      packed
    )
  );
  const out = new Uint8Array(12 + cipher.length);
  out.set(iv, 0);
  out.set(cipher, 12);

  const db = await openDb(true);
  if (!db) return false;
  try {
    return await new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).put({ gzip: useGzip, bytes: out, updatedAt: Date.now(), sizeBytes: out.byteLength }, name);
        tx.oncomplete = () => resolve(true);
        tx.onabort = () => resolve(false);
        tx.onerror = () => resolve(false);
      } catch {
        resolve(false);
      }
    });
  } finally {
    try { db.close(); } catch {}
  }
}

export async function getEncryptedIndexMeta(name) {
  if (!name) return { exists: false, sizeBytes: 0, gzip: false, updatedAt: null };
  const db = await openDb(false);
  if (!db) return { exists: false, sizeBytes: 0, gzip: false, updatedAt: null };
  try {
    const rec = await new Promise((resolve) => {
      try {
        const q = db.transaction(STORE_NAME).objectStore(STORE_NAME).get(name);
        q.onsuccess = () => resolve(q.result ?? null);
        q.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
    if (!rec?.bytes) return { exists: false, sizeBytes: 0, gzip: false, updatedAt: null };
    return {
      exists: true,
      sizeBytes: rec.sizeBytes ?? (rec.bytes.byteLength || 0),
      gzip: Boolean(rec.gzip),
      updatedAt: rec.updatedAt || null,
    };
  } finally {
    try { db.close(); } catch {}
  }
}

export async function deleteEncryptedIndex(name) {
  if (!name) return false;
  const db = await openDb(false);
  if (!db) return false;
  try {
    return await new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).delete(name);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch {
        resolve(false);
      }
    });
  } finally {
    try { db.close(); } catch {}
  }
}

export async function clearEncryptedIndexes() {
  const db = await openDb(false);
  if (!db) return false;
  try {
    return await new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).clear();
        tx.oncomplete = () => resolve(true);
        tx.onabort = () => resolve(false);
        tx.onerror = () => resolve(false);
      } catch {
        resolve(false);
      }
    });
  } finally {
    try { db.close(); } catch {}
  }
}

export const COMPACT_INDEX_LIMIT_BYTES = MAX_INDEX_BYTES;
