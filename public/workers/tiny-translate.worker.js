/**
 * Web Worker تک‌نخی موتور TinyTranslate (سازگار با iframe و بدون نیاز به حافظهٔ مشترک چندنخی).
 * هستهٔ مدل را یک‌بار در حافظهٔ WASM نگه می‌دارد و هنگام تغییر جهت (EN↔FA) فقط بستهٔ زبان را تعویض می‌کند.
 */

let x = null;
let memBuf = null;
let corePtr = 0;
let trPtr = 0;
let activePair = "";

const langBufs = Object.create(null);
const inBufs = Object.create(null);
const outBufs = Object.create(null);

const decoder = new TextDecoder();
const encoder = new TextEncoder();

function mem() {
  return new Uint8Array(memBuf.buffer);
}

function readCString(ptr) {
  if (!ptr) return "";
  const m = mem();
  let end = ptr;
  while (m[end]) end++;
  return decoder.decode(m.slice(ptr, end));
}

function putBytes(bytes) {
  const ptr = x.tinytranslate_alloc(bytes.length);
  if (!ptr) throw new Error("WASM allocation failed (" + bytes.length + " bytes)");
  mem().set(bytes, ptr);
  return [ptr, bytes.length];
}

function freeBytes(pair) {
  x.tinytranslate_dealloc(pair[0], pair[1]);
}

function ensureCore(buf) {
  if (corePtr) return 0;
  const t0 = performance.now();
  const a = putBytes(new Uint8Array(buf));
  const errPtr = x.tinytranslate_alloc(256);
  mem()[errPtr] = 0;
  const ptr = x.tinytranslate_core_load(a[0], a[1], errPtr, 256);
  freeBytes(a);
  const errMsg = ptr ? "" : readCString(errPtr);
  x.tinytranslate_dealloc(errPtr, 256);
  if (!ptr) throw new Error(errMsg || "Could not load TinyTranslate core");
  corePtr = ptr;
  return performance.now() - t0;
}

function ensurePair(src, tgt) {
  const key = src + "->" + tgt;
  if (activePair === key && trPtr) return 0;
  if (!corePtr) throw new Error("TinyTranslate core is not loaded");
  const sl = langBufs[src];
  const ib = inBufs[src];
  const tl = langBufs[tgt];
  const ob = outBufs[tgt];
  if (!sl || !ib || !tl || !ob) {
    throw new Error("Language packs missing for " + key);
  }
  const t0 = performance.now();
  if (trPtr) {
    x.tinytranslate_free(trPtr);
    trPtr = 0;
    activePair = "";
  }
  const a = putBytes(sl);
  const b = putBytes(ib);
  const c = putBytes(tl);
  const d = putBytes(ob);
  const errPtr = x.tinytranslate_alloc(256);
  mem()[errPtr] = 0;
  const ptr = x.tinytranslate_load(corePtr, a[0], a[1], b[0], b[1], c[0], c[1], d[0], d[1], errPtr, 256);
  freeBytes(a);
  freeBytes(b);
  freeBytes(c);
  freeBytes(d);
  const errMsg = ptr ? "" : readCString(errPtr);
  x.tinytranslate_dealloc(errPtr, 256);
  if (!ptr) throw new Error(errMsg || "Could not load pair " + key);
  trPtr = ptr;
  activePair = key;
  return performance.now() - t0;
}

self.onmessage = (ev) => {
  const m = ev.data;
  try {
    if (m.type === "init") {
      const mod = new WebAssembly.Module(m.wasm);
      const instance = new WebAssembly.Instance(mod, {});
      x = instance.exports;
      memBuf = x.memory;
      self.postMessage({ type: "ready", threads: 1 });
      return;
    }
    if (m.type === "core") {
      const ms = ensureCore(m.buf);
      self.postMessage({ type: "core_loaded", ms });
      return;
    }
    if (m.type === "pack") {
      const bytes = new Uint8Array(m.buf);
      if (m.kind === "lang") langBufs[m.lang] = bytes;
      else if (m.kind === "in") inBufs[m.lang] = bytes;
      else outBufs[m.lang] = bytes;
      self.postMessage({ type: "pack_loaded", kind: m.kind, lang: m.lang });
      return;
    }
    if (m.type === "translate") {
      const loadMs = ensurePair(m.src, m.tgt);
      const inp = putBytes(encoder.encode(m.text));
      const t0 = performance.now();
      try {
        const stream = x.tinytranslate_stream_new(trPtr, inp[0], inp[1], 1, 4, m.ctrl || 0);
        if (!stream) throw new Error("Could not start translation stream");
        let last = "";
        let lastEmit = 0;
        let steps = 0;
        try {
          for (;;) {
            const p = x.tinytranslate_stream_next(stream);
            if (!p) break;
            const txt = readCString(p);
            const now = performance.now();
            steps++;
            if (txt !== last) {
              last = txt;
              if (steps === 1 || now - lastEmit >= 24) {
                lastEmit = now;
                self.postMessage({ type: "partial", id: m.id, text: last });
              }
            }
          }
        } finally {
          x.tinytranslate_stream_free(stream);
        }
        self.postMessage({ type: "done", id: m.id, text: last, ms: performance.now() - t0, loadMs, steps });
      } finally {
        freeBytes(inp);
      }
      return;
    }
    if (m.type === "reset") {
      if (trPtr && x) x.tinytranslate_free(trPtr);
      trPtr = 0;
      activePair = "";
      self.postMessage({ type: "reset_done" });
    }
  } catch (err) {
    self.postMessage({
      type: "error",
      id: m && m.id ? m.id : null,
      text: err && err.message ? err.message : String(err),
    });
  }
};
