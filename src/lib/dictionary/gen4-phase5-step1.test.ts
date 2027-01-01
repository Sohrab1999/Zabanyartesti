import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import type { CacheLike, CacheStorageLike, FetchLike } from "./tiny-translate-cache";
import { TinyTranslateClient, type TinyWorkerLike } from "./tiny-translate-client";
import {
  TINY_TRANSLATE_EN_FA_PACKS, computeDownloadPercent, describeTinyTranslateErrorFa,
  formatBytesFa, isTinyTranslateEnvironmentSupported,
} from "./tiny-translate-protocol";

const ROOT = process.cwd();
const readSource = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const countLines = (rel: string) => readSource(rel).split(/\r?\n/).length;

function createMemoryCacheStorage(): CacheStorageLike {
  const buckets = new Map<string, Map<string, Response>>();
  return {
    async has(name: string) {
      return buckets.has(name);
    },
    async delete(name: string) {
      return buckets.delete(name);
    },
    async open(name: string): Promise<CacheLike> {
      let store = buckets.get(name);
      if (!store) {
        store = new Map();
        buckets.set(name, store);
      }
      return {
        async match(url: string) {
          const hit = store!.get(url);
          return hit ? hit.clone() : undefined;
        },
        async put(url: string, res: Response) {
          store!.set(url, res.clone());
        },
        async keys() {
          return Array.from(store!.keys()).map((u) => ({ url: u } as Request));
        },
      };
    },
  };
}

function createFakeWorker(): TinyWorkerLike {
  const worker: TinyWorkerLike = {
    onmessage: null,
    onerror: null,
    terminate() {},
    postMessage(raw: unknown) {
      const msg = raw as Record<string, unknown>;
      queueMicrotask(() => {
        if (!worker.onmessage) return;
        if (msg.type === "init") worker.onmessage({ data: { type: "ready", threads: 1 } });
        else if (msg.type === "core") worker.onmessage({ data: { type: "core_loaded", ms: 4 } });
        else if (msg.type === "pack") worker.onmessage({ data: { type: "pack_loaded", kind: msg.kind, lang: msg.lang } });
        else if (msg.type === "translate") {
          const out = msg.src === "en" ? "سلام دنیا" : "Hello world";
          worker.onmessage({ data: { type: "partial", id: msg.id, text: out.slice(0, 4) } });
          worker.onmessage({ data: { type: "done", id: msg.id, text: out, ms: 12 } });
        }
      });
    },
  };
  return worker;
}

function createMockFetch(failFirst = false): { fetchFn: FetchLike; calls: () => number } {
  let count = 0;
  let shouldFail = failFirst;
  const fetchFn: FetchLike = async () => {
    count += 1;
    if (shouldFail) {
      shouldFail = false;
      throw new Error("Failed to fetch");
    }
    const bytes = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8]);
    return new Response(bytes, {
      status: 200,
      headers: { "content-type": "application/octet-stream", "content-length": String(bytes.byteLength) },
    });
  };
  return { fetchFn, calls: () => count };
}

test("protocol helpers compute percentages, format Persian MB, and detect environment support", () => {
  assert.equal(TINY_TRANSLATE_EN_FA_PACKS.length, 7);
  assert.equal(computeDownloadPercent(50, 100), 50);
  assert.equal(computeDownloadPercent(150, 100), 100);
  assert.equal(computeDownloadPercent(0, 0), 0);
  assert.equal(formatBytesFa(0), "۰ مگابایت");
  assert.ok(formatBytesFa(55 * 1024 * 1024).includes("۵۵"));
  assert.equal(isTinyTranslateEnvironmentSupported({ hasWorker: false, hasWebAssembly: true, hasFetch: true }), false);
  assert.equal(isTinyTranslateEnvironmentSupported({ hasWorker: true, hasWebAssembly: true, hasFetch: true }), true);
  assert.ok(describeTinyTranslateErrorFa(new Error("Failed to fetch")).includes("اینترنت"));
});

test("TinyTranslateClient handles idle -> downloading -> ready -> translate -> clearCache and Cache API reuse", async () => {
  const cacheStorage = createMemoryCacheStorage();
  const net1 = createMockFetch();
  const seenStatuses: string[] = [];

  const client = new TinyTranslateClient({
    supported: true,
    cacheStorage,
    fetchFn: net1.fetchFn,
    workerFactory: createFakeWorker,
    wasmValidator: () => true,
    gunzipFn: async (b) => b,
  });
  client.subscribe(() => seenStatuses.push(client.getSnapshot().status));

  assert.equal(client.getSnapshot().status, "idle");
  assert.equal(net1.calls(), 0); // تنبل و اختیاری — هیچ دانلود خودکاری در شروع انجام نمی‌شود

  const ok = await client.enableAndDownload();
  assert.equal(ok, true);
  assert.ok(seenStatuses.includes("downloading"));
  assert.equal(client.getSnapshot().status, "ready");
  assert.equal(client.getSnapshot().progressPct, 100);
  assert.equal(client.getSnapshot().cachedFiles, 8);
  assert.equal(net1.calls(), 8);

  const partials: string[] = [];
  const translated = await client.translate("Hello world", "en", "fa", { onPartial: (t) => partials.push(t) });
  assert.equal(translated, "سلام دنیا");
  assert.equal(partials.length, 1);

  // کلاینت دوم باید تمام ۸ فایل را از Cache API بخواند (۰ درخواست شبکه)
  const net2 = createMockFetch();
  const client2 = new TinyTranslateClient({
    supported: true,
    cacheStorage,
    fetchFn: net2.fetchFn,
    workerFactory: createFakeWorker,
    wasmValidator: () => true,
    gunzipFn: async (b) => b,
  });
  assert.equal(await client2.enableAndDownload(), true);
  assert.equal(net2.calls(), 0);

  await client2.clearCache();
  assert.equal(client2.getSnapshot().status, "idle");
  assert.equal(client2.getSnapshot().cachedBytes, 0);
  assert.equal(client2.getSnapshot().cachedFiles, 0);
});

test("TinyTranslateClient transitions cleanly to error on failure and handles unsupported workerless env", async () => {
  const cacheStorage = createMemoryCacheStorage();
  const flaky = createMockFetch(true);
  const client = new TinyTranslateClient({
    supported: true,
    cacheStorage,
    fetchFn: flaky.fetchFn,
    workerFactory: createFakeWorker,
    wasmValidator: () => false, // باعث می‌شود تمام ۳ نامزد WASM رد شوند و خطا تولید شود
    gunzipFn: async (b) => b,
  });

  const failed = await client.enableAndDownload();
  assert.equal(failed, false);
  assert.equal(client.getSnapshot().status, "error");
  assert.ok(client.getSnapshot().errorFa);

  const unsupportedClient = new TinyTranslateClient({ supported: false, cacheStorage });
  assert.equal(unsupportedClient.getSnapshot().status, "unsupported");
  assert.equal(await unsupportedClient.enableAndDownload(), false);
  await assert.rejects(() => unsupportedClient.translate("test", "en", "fa"), /unsupported/i);
});

test("Step 5.1 guards: single-threaded iframe-safe worker, Zero-Pill UI, >=11px font, and line ceilings", () => {
  const workerSrc = readSource("public/workers/tiny-translate.worker.js");
  const popoverSrc = readSource("src/components/book/dictionary/offline-translator-popover.tsx");
  const dictViewSrc = readSource("src/components/book/dictionary-view.tsx");

  assert.equal(workerSrc.includes("SharedArrayBuffer"), false, "Worker must not require SharedArrayBuffer");
  assert.equal(workerSrc.includes("Atomics"), false, "Worker must remain single-threaded");
  assert.ok(dictViewSrc.includes("<OfflineTranslatorPopover"));
  assert.ok(popoverSrc.includes('role="progressbar"'));
  assert.ok(popoverSrc.includes("پاک‌سازی کش"));
  assert.equal(popoverSrc.includes("rounded-full"), false, "Zero-Pill violated in offline-translator-popover.tsx");
  assert.equal(/text-\[(?:[0-9]|10)px\]/.test(popoverSrc), false, "Font < 11px in offline-translator-popover.tsx");

  assert.ok(countLines("src/components/book/dictionary-view.tsx") <= 155, "dictionary-view.tsx exceeded 155 lines");
  for (const rel of [
    "src/lib/dictionary/tiny-translate-protocol.ts",
    "src/lib/dictionary/tiny-translate-cache.ts",
    "src/lib/dictionary/tiny-translate-worker-bridge.ts",
    "src/lib/dictionary/tiny-translate-client.ts",
    "src/components/book/dictionary/offline-translator-popover.tsx",
    "public/workers/tiny-translate.worker.js",
    "src/lib/dictionary/gen4-phase5-step1.test.ts",
  ]) {
    assert.ok(countLines(rel) <= 200, `${rel} exceeded 200 lines (${countLines(rel)})`);
  }
});
