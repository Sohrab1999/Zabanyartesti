import type { VocabEntry } from "@/data/types";
import type { PassageVocabResult } from "./passage-vocab";

export type WarmupStatus = "known" | "review";

export interface WarmupRecord {
  collapsed: boolean;
  statuses: Record<string, WarmupStatus>;
}

const WARMUP_EVENT = "visionone:warmup-store";
const WARMUP_PREFIX = "visionone:reading-warmup:";
const CACHE = new Map<string, { raw: string | null; value: WarmupRecord }>();
const EMPTY_RECORD: WarmupRecord = { collapsed: true, statuses: {} };

/**
 * Selects 3 to 6 key vocabulary entries for the 30-second pre-reading warmup,
 * prioritizing current-lesson target words before other matched book vocabulary.
 */
export function pickWarmupWords(
  passageVocab: PassageVocabResult,
  max = 6,
): VocabEntry[] {
  const picked: VocabEntry[] = [];
  const seen = new Set<string>();
  const combined = [
    ...passageVocab.lessonVocabMatches,
    ...passageVocab.otherBookVocabMatches,
  ];
  for (const entry of combined) {
    const key = entry.word.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    picked.push(entry);
    if (picked.length >= max) break;
  }
  return picked;
}

export function subscribeWarmupStore(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(WARMUP_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(WARMUP_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

function normalizeWarmupRecord(raw: unknown): WarmupRecord {
  if (!raw || typeof raw !== "object") return EMPTY_RECORD;
  const obj = raw as Record<string, unknown>;
  const collapsed = typeof obj.collapsed === "boolean" ? obj.collapsed : true;
  const statuses: Record<string, WarmupStatus> = {};
  if (obj.statuses && typeof obj.statuses === "object") {
    for (const [k, v] of Object.entries(obj.statuses as Record<string, unknown>)) {
      if (k && (v === "known" || v === "review")) statuses[k] = v;
    }
  }
  return { collapsed, statuses };
}

export function readWarmupRecord(readingId: string): WarmupRecord {
  if (typeof window === "undefined" || !readingId) return EMPTY_RECORD;
  try {
    const raw = window.localStorage.getItem(`${WARMUP_PREFIX}${readingId}`);
    const cached = CACHE.get(readingId);
    if (cached && cached.raw === raw) return cached.value;
    const parsed = raw ? (JSON.parse(raw) as unknown) : null;
    const value = normalizeWarmupRecord(parsed);
    CACHE.set(readingId, { raw, value });
    return value;
  } catch {
    return EMPTY_RECORD;
  }
}

export function saveWarmupRecord(readingId: string, record: WarmupRecord): void {
  if (!readingId) return;
  try {
    const raw = JSON.stringify(record);
    CACHE.set(readingId, { raw, value: record });
    window.localStorage.setItem(`${WARMUP_PREFIX}${readingId}`, raw);
    window.dispatchEvent(new Event(WARMUP_EVENT));
  } catch { /* ignore storage errors */ }
}
