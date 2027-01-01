"use client";

import { useSyncExternalStore } from "react";
import {
  clearTinyTranslateCache, fetchCachedAssetBuffer, gunzipBuffer, inspectTinyTranslateCache,
  type CacheStorageLike, type FetchLike,
} from "./tiny-translate-cache";
import {
  TINY_TRANSLATE_EN_FA_PACKS, TINY_TRANSLATE_TOTAL_EST_BYTES, TINY_TRANSLATE_WASM_CANDIDATES,
  TINY_TRANSLATE_WASM_EST_BYTES, buildTinyTranslateModelUrl, buildTinyTranslateWasmUrl,
  computeDownloadPercent, createInitialTinyTranslateSnapshot, describeTinyTranslateErrorFa,
  isTinyTranslateEnvironmentSupported, type TinyTranslateLang, type TinyTranslateSnapshot,
} from "./tiny-translate-protocol";
import { TinyTranslateWorkerBridge, type TinyWorkerLike } from "./tiny-translate-worker-bridge";

export type { TinyWorkerLike };

export interface TinyTranslateClientDeps {
  supported?: boolean;
  cacheStorage?: CacheStorageLike | null;
  fetchFn?: FetchLike;
  workerFactory?: () => TinyWorkerLike;
  wasmValidator?: (buf: ArrayBuffer) => boolean;
  gunzipFn?: (buf: ArrayBuffer) => Promise<ArrayBuffer>;
}

const SSR_SNAPSHOT: TinyTranslateSnapshot = createInitialTinyTranslateSnapshot(true);

export class TinyTranslateClient {
  private readonly deps: TinyTranslateClientDeps;
  private readonly bridge: TinyTranslateWorkerBridge;
  private snapshot: TinyTranslateSnapshot;
  private readonly listeners = new Set<() => void>();
  private inflightDownload: Promise<boolean> | null = null;
  private abortCtrl: AbortController | null = null;

  constructor(deps: TinyTranslateClientDeps = {}) {
    this.deps = deps;
    this.bridge = new TinyTranslateWorkerBridge(deps.workerFactory);
    const supported = deps.supported ?? isTinyTranslateEnvironmentSupported();
    this.snapshot = createInitialTinyTranslateSnapshot(supported);
  }

  getSnapshot = (): TinyTranslateSnapshot => this.snapshot;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };

  private setSnapshot(patch: Partial<TinyTranslateSnapshot>): void {
    this.snapshot = { ...this.snapshot, ...patch };
    for (const fn of this.listeners) fn();
  }

  async refreshCacheStatus(): Promise<TinyTranslateSnapshot> {
    if (!this.snapshot.supported) return this.snapshot;
    const info = await inspectTinyTranslateCache(this.deps.cacheStorage);
    this.setSnapshot({ cachedBytes: info.cachedBytes, cachedFiles: info.cachedFiles });
    return this.snapshot;
  }

  cancelDownload(): void {
    if (this.abortCtrl) {
      this.abortCtrl.abort();
      this.abortCtrl = null;
    }
  }

  async enableAndDownload(): Promise<boolean> {
    if (!this.snapshot.supported) {
      this.setSnapshot({ status: "unsupported", errorFa: "مرورگر فعلی از Web Worker یا WebAssembly پشتیبانی نمی‌کند." });
      return false;
    }
    if (this.snapshot.status === "ready" && this.bridge.isActive) return true;
    if (this.inflightDownload) return this.inflightDownload;

    const ac = new AbortController();
    this.abortCtrl = ac;
    this.inflightDownload = this.runBootstrap(ac.signal).finally(() => {
      this.inflightDownload = null;
      if (this.abortCtrl === ac) this.abortCtrl = null;
    });
    return this.inflightDownload;
  }

  private async runBootstrap(signal: AbortSignal): Promise<boolean> {
    let completedBytes = 0;
    const totalEst = TINY_TRANSLATE_TOTAL_EST_BYTES;
    const updateProgress = (currentFileLabel: string, fileLoaded: number) => {
      const done = Math.min(totalEst, completedBytes + fileLoaded);
      this.setSnapshot({
        status: "downloading", currentFileLabel, downloadedBytes: done, totalBytes: totalEst,
        progressPct: computeDownloadPercent(done, totalEst), errorFa: null,
      });
    };

    try {
      updateProgress("موتور WebAssembly", 0);
      const wasmBuf = await this.loadCompatibleWasm(signal, (n) => updateProgress("موتور WebAssembly", n));
      completedBytes += wasmBuf.byteLength || TINY_TRANSLATE_WASM_EST_BYTES;
      this.bridge.start();
      await this.bridge.sendControl({ type: "init", wasm: wasmBuf }, [wasmBuf], "ready");

      const unpack = this.deps.gunzipFn ?? gunzipBuffer;
      for (const pack of TINY_TRANSLATE_EN_FA_PACKS) {
        updateProgress(pack.labelFa, 0);
        const { buffer } = await fetchCachedAssetBuffer(buildTinyTranslateModelUrl(pack.file), {
          cacheStorage: this.deps.cacheStorage, fetchFn: this.deps.fetchFn,
          fallbackBytes: pack.estimatedBytes, signal,
          onProgress: (loaded) => updateProgress(pack.labelFa, loaded),
        });
        completedBytes += buffer.byteLength || pack.estimatedBytes;
        const raw = await unpack(buffer);
        if (pack.kind === "core") {
          await this.bridge.sendControl({ type: "core", buf: raw }, [raw], "core_loaded");
        } else {
          await this.bridge.sendControl({ type: "pack", kind: pack.kind, lang: pack.lang, buf: raw }, [raw], "pack_loaded");
        }
      }

      const info = await inspectTinyTranslateCache(this.deps.cacheStorage);
      this.setSnapshot({
        status: "ready", progressPct: 100, downloadedBytes: totalEst, totalBytes: totalEst,
        cachedBytes: info.cachedBytes || completedBytes,
        cachedFiles: info.cachedFiles || TINY_TRANSLATE_EN_FA_PACKS.length + 1,
        currentFileLabel: null, errorFa: null, readyPairs: ["en->fa", "fa->en"],
      });
      return true;
    } catch (err) {
      this.bridge.terminate();
      const aborted = err instanceof Error && err.name === "AbortError";
      const info = await inspectTinyTranslateCache(this.deps.cacheStorage);
      this.setSnapshot({
        status: aborted ? "idle" : "error", progressPct: 0, downloadedBytes: 0,
        cachedBytes: info.cachedBytes, cachedFiles: info.cachedFiles,
        currentFileLabel: null, errorFa: aborted ? null : describeTinyTranslateErrorFa(err), readyPairs: [],
      });
      return false;
    }
  }

  private async loadCompatibleWasm(signal: AbortSignal, onProgress: (n: number) => void): Promise<ArrayBuffer> {
    const validate = this.deps.wasmValidator ?? ((b: ArrayBuffer) => WebAssembly.validate(b));
    let lastErr: unknown = new Error("No compatible WebAssembly build found");
    for (const file of TINY_TRANSLATE_WASM_CANDIDATES) {
      try {
        const { buffer } = await fetchCachedAssetBuffer(buildTinyTranslateWasmUrl(file), {
          cacheStorage: this.deps.cacheStorage, fetchFn: this.deps.fetchFn,
          fallbackBytes: TINY_TRANSLATE_WASM_EST_BYTES, signal, onProgress,
        });
        if (validate(buffer)) return buffer;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") throw err;
        lastErr = err;
      }
    }
    throw lastErr;
  }

  async translate(
    text: string, src: TinyTranslateLang, tgt: TinyTranslateLang,
    opts?: { ctrl?: number; onPartial?: (txt: string) => void },
  ): Promise<string> {
    const clean = text.trim();
    if (!clean || src === tgt) return clean;
    if (!this.snapshot.supported) throw new Error("Web Worker or WebAssembly is unsupported");
    if (this.snapshot.status !== "ready" || !this.bridge.isActive) throw new Error("TinyTranslate offline engine is not enabled");
    return this.bridge.translate(clean, src, tgt, opts);
  }

  async clearCache(): Promise<void> {
    this.cancelDownload();
    this.bridge.terminate();
    await clearTinyTranslateCache(this.deps.cacheStorage);
    this.setSnapshot({
      status: this.snapshot.supported ? "idle" : "unsupported",
      progressPct: 0, downloadedBytes: 0, cachedBytes: 0, cachedFiles: 0,
      currentFileLabel: null, errorFa: null, readyPairs: [],
    });
  }

  dispose(): void { this.cancelDownload(); this.bridge.terminate(); }
}

export const tinyTranslateClient = new TinyTranslateClient();

export function useTinyTranslateState(): TinyTranslateSnapshot {
  return useSyncExternalStore(tinyTranslateClient.subscribe, tinyTranslateClient.getSnapshot, () => SSR_SNAPSHOT);
}
