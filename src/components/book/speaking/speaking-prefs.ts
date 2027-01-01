import type { VocabEntry } from "@/data/types";
import { similarityScore } from "@/lib/similarity";

export type SpeakingTargetMode = "word" | "sentence";
export type SpeakingStatusFilter = "all" | "unpracticed" | "weak" | "mastered" | "due";

export interface SpeakingStudioPrefs {
  wordScores: Record<string, number>;
  completedRoleplays: string[];
  completedShadowings: string[];
  scenarioScores: Record<string, number>;
  totalPracticedCount: number;
}

export interface PronunciationTokenDiff {
  token: string;
  status: "exact" | "close" | "missing";
}

export interface SpeakingStudioSummary {
  totalWords: number;
  practicedWords: number;
  masteredWords: number;
  weakWords: number;
  avgScore: number | null;
}

export const SPEAKING_ATTEMPT_BATCH_SIZE = 5;
const LEGACY_STORAGE_PREFIX = "fluent_speaking_studio_v1_";
const prefsListeners = new Set<() => void>();

/** کلید همگام‌سازی‌شده در زیرفضای `visionone:` برای Sync، Backup و /api/export */
export function getSpeakingPrefsStorageKey(bookId: string): string {
  return `visionone:book:${bookId}:speaking`;
}

export function subscribeSpeakingStudioPrefs(listener: () => void): () => void {
  prefsListeners.add(listener);
  return () => { prefsListeners.delete(listener); };
}

export function notifySpeakingStudioPrefs(): void {
  prefsListeners.forEach((fn) => fn());
}

export function normalizeWordKey(word: string): string {
  return word.trim().toLowerCase();
}

export function scenarioScoreKey(mode: "roleplay" | "shadowing", scenarioId: string): string {
  return `${mode}:${scenarioId.trim()}`;
}

export function isSrsDueWord(
  item: { dueAt: number; reps: number } | undefined,
  now: number = Date.now(),
): boolean {
  return Boolean(item && item.reps > 0 && item.dueAt <= now);
}

export function defaultSpeakingStudioPrefs(): SpeakingStudioPrefs {
  return { wordScores: {}, completedRoleplays: [], completedShadowings: [], scenarioScores: {}, totalPracticedCount: 0 };
}

function sanitizeScoreRecord(raw: unknown, normalizeKey: (k: string) => string): Record<string, number> {
  const out: Record<string, number> = {};
  if (!raw || typeof raw !== "object") return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const key = normalizeKey(k);
    if (key && typeof v === "number" && Number.isFinite(v)) out[key] = Math.max(0, Math.min(100, Math.round(v)));
  }
  return out;
}

export function sanitizeSpeakingStudioPrefs(raw: unknown): SpeakingStudioPrefs {
  if (!raw || typeof raw !== "object") return defaultSpeakingStudioPrefs();
  const obj = raw as Record<string, unknown>;
  const wordScores = sanitizeScoreRecord(obj.wordScores, normalizeWordKey);
  const scenarioScores = sanitizeScoreRecord(obj.scenarioScores, (k) => k.trim());
  const completedRoleplays = Array.isArray(obj.completedRoleplays) ? obj.completedRoleplays.filter((x): x is string => typeof x === "string") : [];
  const completedShadowings = Array.isArray(obj.completedShadowings) ? obj.completedShadowings.filter((x): x is string => typeof x === "string") : [];
  const totalPracticedCount =
    typeof obj.totalPracticedCount === "number" && Number.isFinite(obj.totalPracticedCount)
      ? Math.max(0, Math.floor(obj.totalPracticedCount))
      : Object.keys(wordScores).length;
  return { wordScores, completedRoleplays, completedShadowings, scenarioScores, totalPracticedCount };
}

export function loadSpeakingStudioPrefs(bookId: string | null): SpeakingStudioPrefs {
  if (!bookId || typeof window === "undefined") return defaultSpeakingStudioPrefs();
  try {
    const canonicalKey = getSpeakingPrefsStorageKey(bookId);
    const raw = window.localStorage.getItem(canonicalKey);
    if (raw) return sanitizeSpeakingStudioPrefs(JSON.parse(raw));
    const legacyRaw = window.localStorage.getItem(`${LEGACY_STORAGE_PREFIX}${bookId}`);
    if (legacyRaw) {
      const migrated = sanitizeSpeakingStudioPrefs(JSON.parse(legacyRaw));
      window.localStorage.setItem(canonicalKey, JSON.stringify(migrated));
      return migrated;
    }
    return defaultSpeakingStudioPrefs();
  } catch {
    return defaultSpeakingStudioPrefs();
  }
}

export function saveSpeakingStudioPrefs(bookId: string | null, prefs: SpeakingStudioPrefs): void {
  if (!bookId || typeof window === "undefined") return;
  try {
    window.localStorage.setItem(getSpeakingPrefsStorageKey(bookId), JSON.stringify(prefs));
  } catch { /* ignore quota errors */ }
  notifySpeakingStudioPrefs();
}

export function recordWordPronunciationScore(prefs: SpeakingStudioPrefs, word: string, score: number): SpeakingStudioPrefs {
  const key = normalizeWordKey(word);
  if (!key) return prefs;
  const bounded = Math.max(0, Math.min(100, Math.round(score)));
  const prevBest = prefs.wordScores[key] ?? -1;
  return {
    ...prefs,
    wordScores: { ...prefs.wordScores, [key]: Math.max(prevBest, bounded) },
    totalPracticedCount: prefs.totalPracticedCount + 1,
  };
}

export function recordScenarioCompletion(
  prefs: SpeakingStudioPrefs,
  mode: "roleplay" | "shadowing",
  scenarioId: string,
  score?: number | null,
): SpeakingStudioPrefs {
  const id = scenarioId.trim();
  if (!id) return prefs;
  const nextScores = { ...prefs.scenarioScores };
  if (typeof score === "number" && Number.isFinite(score)) {
    const k = scenarioScoreKey(mode, id);
    nextScores[k] = Math.max(nextScores[k] ?? -1, Math.max(0, Math.min(100, Math.round(score))));
  }
  if (mode === "roleplay") {
    const completedRoleplays = prefs.completedRoleplays.includes(id) ? prefs.completedRoleplays : [...prefs.completedRoleplays, id];
    return { ...prefs, completedRoleplays, scenarioScores: nextScores };
  }
  const completedShadowings = prefs.completedShadowings.includes(id) ? prefs.completedShadowings : [...prefs.completedShadowings, id];
  return { ...prefs, completedShadowings, scenarioScores: nextScores };
}

function tokenizeEn(text: string): string[] {
  return text.trim().split(/\s+/).map((t) => t.replace(/^[^a-zA-Z0-9']+|[^a-zA-Z0-9']+$/g, "")).filter(Boolean);
}

export function diffPronunciationTokens(targetText: string, saidText: string): PronunciationTokenDiff[] {
  const targetTokens = tokenizeEn(targetText), saidTokens = tokenizeEn(saidText);
  if (targetTokens.length === 0) return [];
  const usedSaid = new Set<number>();
  return targetTokens.map((token) => {
    let bestScore = 0, bestIdx = -1;
    for (let i = 0; i < saidTokens.length; i++) {
      if (usedSaid.has(i)) continue;
      const s = similarityScore(token, saidTokens[i]);
      if (s > bestScore) { bestScore = s; bestIdx = i; }
    }
    if (bestIdx !== -1 && bestScore >= 55) usedSaid.add(bestIdx);
    const status: PronunciationTokenDiff["status"] = bestScore >= 85 ? "exact" : bestScore >= 55 ? "close" : "missing";
    return { token, status };
  });
}

export function filterSpeakingVocab(
  pool: VocabEntry[],
  statusFilter: SpeakingStatusFilter,
  query: string,
  wordScores: Record<string, number>,
  dueWordKeys?: ReadonlySet<string>,
): VocabEntry[] {
  const q = query.trim().toLowerCase();
  return pool.filter((item) => {
    const key = normalizeWordKey(item.word);
    const score = wordScores[key];
    if (statusFilter === "due" && !dueWordKeys?.has(key)) return false;
    if (statusFilter === "unpracticed" && typeof score === "number") return false;
    if (statusFilter === "weak" && (typeof score !== "number" || score >= 80)) return false;
    if (statusFilter === "mastered" && (typeof score !== "number" || score < 80)) return false;
    if (!q) return true;
    return item.word.toLowerCase().includes(q) || item.meaning.toLowerCase().includes(q) || (item.example?.toLowerCase().includes(q) ?? false);
  });
}

export function computeSpeakingStudioSummary(allVocab: VocabEntry[], prefs: SpeakingStudioPrefs): SpeakingStudioSummary {
  let practicedWords = 0, masteredWords = 0, weakWords = 0, scoreSum = 0;
  for (const v of allVocab) {
    const s = prefs.wordScores[normalizeWordKey(v.word)];
    if (typeof s === "number") {
      practicedWords += 1; scoreSum += s;
      if (s >= 80) masteredWords += 1; else weakWords += 1;
    }
  }
  return { totalWords: allVocab.length, practicedWords, masteredWords, weakWords, avgScore: practicedWords > 0 ? Math.round(scoreSum / practicedWords) : null };
}
