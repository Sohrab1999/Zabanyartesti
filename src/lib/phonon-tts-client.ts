"use client";

import { useSyncExternalStore } from "react";
import type { LoadProgress, ModelSpec, PhononTTS } from "phonon-tts";
import { findPhononCatalogVoice } from "./phonon-voice-catalog";
import type { VoiceAccent } from "./voice-helpers";

/** کلاینت اختیاری (Opt-in) موتور تلفظ عصبی آفلاین Phonon در مرورگر با انتخاب گوینده. */

export const PHONON_CACHE_NAME = "phonon-tts-v1";
export const PHONON_ENABLED_KEY = "visionone:phonon-enabled";
export const PHONON_VOICE_KEY = "visionone:phonon-voice";
export const PHONON_DEFAULT_MODEL = "hf://gradium/phonon-31m-en@92741c5b07d085ff840e26fea8ce43110b87852f";

export type PhononPhase = "idle" | "loading" | "ready" | "error";

export interface PhononSnapshot {
  status: PhononPhase; enabled: boolean; cached: boolean; percent: number;
  loadedBytes: number; totalBytes: number; device: "webgpu" | "cpu" | null;
  selectedVoice: string; modelVoices: string[]; error: string | null;
}

const DEFAULT_SNAPSHOT: PhononSnapshot = {
  status: "idle", enabled: false, cached: false, percent: 0, loadedBytes: 0, totalBytes: 0,
  device: null, selectedVoice: "auto", modelVoices: [], error: null,
};

function readStorage(key: string): string | null {
  if (typeof window === "undefined") return null;
  try { return window.localStorage.getItem(key); } catch { return null; }
}

let snapshot: PhononSnapshot = {
  ...DEFAULT_SNAPSHOT,
  enabled: readStorage(PHONON_ENABLED_KEY) === "1",
  selectedVoice: readStorage(PHONON_VOICE_KEY) || "auto",
};
let instance: PhononTTS | null = null;
let loadPromise: Promise<PhononTTS | null> | null = null;
const registeredCatalogVoices = new Set<string>();
const fileProgress = new Map<string, { loaded: number; total: number }>();
const listeners = new Set<() => void>();

function emit(patch: Partial<PhononSnapshot>): void {
  snapshot = { ...snapshot, ...patch };
  for (const cb of listeners) cb();
}

export function getPhononSnapshot(): PhononSnapshot { return snapshot; }
export function subscribePhononStatus(cb: () => void): () => void {
  listeners.add(cb);
  return () => { listeners.delete(cb); };
}
export function usePhononStatus(): PhononSnapshot {
  return useSyncExternalStore(subscribePhononStatus, getPhononSnapshot, () => DEFAULT_SNAPSHOT);
}

export async function probePhononCache(): Promise<boolean> {
  if (typeof caches === "undefined") return false;
  try {
    const keys = await (await caches.open(PHONON_CACHE_NAME)).keys();
    const cached = keys.length > 0;
    if (snapshot.cached !== cached) emit({ cached });
    return cached;
  } catch {
    return false;
  }
}

export function setPhononEnabled(enabled: boolean): void {
  try {
    if (typeof window !== "undefined") {
      if (enabled) window.localStorage.setItem(PHONON_ENABLED_KEY, "1");
      else window.localStorage.removeItem(PHONON_ENABLED_KEY);
    }
  } catch { /* noop */ }
  emit({ enabled });
}

export function setPhononVoice(voiceId: string): void {
  const next = voiceId.trim() || "auto";
  try {
    if (typeof window !== "undefined") window.localStorage.setItem(PHONON_VOICE_KEY, next);
  } catch { /* noop */ }
  emit({ selectedVoice: next });
}

export function isPhononEnabled(): boolean { return snapshot.enabled || readStorage(PHONON_ENABLED_KEY) === "1"; }
export async function isPhononEligibleForSpeech(): Promise<boolean> {
  if (!isPhononEnabled()) return false;
  return instance ? true : probePhononCache();
}

function handleProgress(p: LoadProgress): void {
  const prev = fileProgress.get(p.file);
  fileProgress.set(p.file, { loaded: p.loaded, total: p.total ?? prev?.total ?? p.loaded });
  let loadedSum = 0;
  let totalSum = 0;
  for (const entry of fileProgress.values()) {
    loadedSum += entry.loaded;
    totalSum += Math.max(entry.total, entry.loaded);
  }
  const percent = totalSum > 0 ? Math.min(99, Math.round((loadedSum / totalSum) * 100)) : 0;
  emit({ status: "loading", loadedBytes: loadedSum, totalBytes: totalSum, percent, error: null });
}

function describePhononError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  if (/simd|wasm/i.test(msg)) return "مرورگر شما از WebAssembly SIMD پشتیبانی نمی‌کند؛ صدای قبلی فعال می‌ماند.";
  if (/network|fetch|reach/i.test(msg)) return "دانلود مدل انجام نشد؛ اتصال اینترنت را بررسی کن و دوباره تلاش کن.";
  return "بارگذاری موتور آفلاین Phonon ممکن نشد؛ صدای فعلی بدون تغییر کار می‌کند.";
}

export async function loadPhononModel(modelSpec?: ModelSpec | string): Promise<PhononTTS | null> {
  if (instance) { setPhononEnabled(true); return instance; }
  if (loadPromise) return loadPromise;

  fileProgress.clear();
  registeredCatalogVoices.clear();
  emit({ status: "loading", percent: 0, loadedBytes: 0, totalBytes: 0, error: null });
  loadPromise = (async () => {
    try {
      const { PhononTTS: PhononCls } = await import("phonon-tts");
      const tts = await PhononCls.load({
        lang: "en", quant: "q8", device: "auto", cache: true,
        model: modelSpec ?? PHONON_DEFAULT_MODEL, onProgress: handleProgress,
      });
      instance = tts;
      setPhononEnabled(true);
      emit({ status: "ready", cached: true, percent: 100, device: tts.device, modelVoices: [...tts.voices], error: null });
      return tts;
    } catch (err) {
      emit({ status: "error", percent: 0, error: describePhononError(err) });
      return null;
    } finally {
      loadPromise = null;
    }
  })();
  return loadPromise;
}

async function resolveSelectedVoice(tts: PhononTTS, accent: VoiceAccent): Promise<string | undefined> {
  const selected = snapshot.selectedVoice || readStorage(PHONON_VOICE_KEY) || "auto";
  if (selected !== "auto") {
    if (tts.voices.includes(selected)) return selected;
    const cat = findPhononCatalogVoice(selected);
    if (cat) {
      if (!registeredCatalogVoices.has(cat.id)) {
        try {
          await tts.addVoice(cat.id, cat.url);
          registeredCatalogVoices.add(cat.id);
          emit({ modelVoices: [...tts.voices] });
        } catch {
          return tts.voices[0];
        }
      }
      return cat.id;
    }
  }
  const rx = accent === "uk" ? /uk|gb|brit|daniel|oliver|kate|sonia|serena/i : /us|amer|jenny|aria|alex|emma|guy/i;
  return tts.voices.find((v) => rx.test(v)) ?? tts.voices[0];
}

export async function synthPhononWavBlob(text: string, accent: VoiceAccent, signal?: AbortSignal): Promise<Blob | null> {
  const tts = instance ?? (await loadPhononModel());
  if (!tts || signal?.aborted) return null;
  try {
    const voice = await resolveSelectedVoice(tts, accent);
    if (signal?.aborted) return null;
    const wav = await tts.synthWav(text, { voice, signal });
    return signal?.aborted ? null : wav;
  } catch {
    return null;
  }
}

export async function clearPhononOfflineModel(): Promise<boolean> {
  try { instance?.dispose(); } catch { /* noop */ }
  instance = null;
  loadPromise = null;
  registeredCatalogVoices.clear();
  fileProgress.clear();
  setPhononEnabled(false);
  let deleted = false;
  try {
    deleted = await (await import("phonon-tts")).clearCache();
  } catch {
    if (typeof caches !== "undefined") deleted = await caches.delete(PHONON_CACHE_NAME);
  }
  emit({ ...DEFAULT_SNAPSHOT, enabled: false, cached: false, selectedVoice: snapshot.selectedVoice });
  return deleted;
}
