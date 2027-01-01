"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  defaultSpeakingStudioPrefs,
  getSpeakingPrefsStorageKey,
  loadSpeakingStudioPrefs,
  notifySpeakingStudioPrefs,
  recordScenarioCompletion,
  recordWordPronunciationScore,
  saveSpeakingStudioPrefs,
  subscribeSpeakingStudioPrefs,
  type SpeakingStudioPrefs,
} from "./speaking-prefs";

const SERVER_SNAPSHOT: SpeakingStudioPrefs = defaultSpeakingStudioPrefs();
const snapshotCache = new Map<string, { raw: string | null; value: SpeakingStudioPrefs }>();

function getBookPrefsSnapshot(bookId: string | null): SpeakingStudioPrefs {
  if (!bookId || typeof window === "undefined") return SERVER_SNAPSHOT;
  const key = getSpeakingPrefsStorageKey(bookId);
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(key);
  } catch {
    return SERVER_SNAPSHOT;
  }
  const cached = snapshotCache.get(key);
  if (cached && cached.raw === raw) return cached.value;
  const parsed = loadSpeakingStudioPrefs(bookId);
  const nextRaw = (() => {
    try { return window.localStorage.getItem(key); } catch { return raw; }
  })();
  snapshotCache.set(key, { raw: nextRaw, value: parsed });
  return parsed;
}

/**
 * هوک واکنشی خواندن پیشرفت استودیو گفتار مبتنی بر `useSyncExternalStore`.
 * به تغییرات محلی، تب‌های دیگر (`storage`) و همگام‌سازی ابری (`visionone:game-data`) آنی واکنش می‌دهد.
 */
export function useSpeakingStudioPrefs(bookId: string | null): SpeakingStudioPrefs {
  useEffect(() => {
    if (!bookId || typeof window === "undefined") return;
    const key = getSpeakingPrefsStorageKey(bookId);
    const refresh = () => {
      snapshotCache.delete(key);
      notifySpeakingStudioPrefs();
    };
    const onStorage = (ev: StorageEvent) => {
      if (!ev.key || ev.key === key) refresh();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("visionone:game-data", refresh);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("visionone:game-data", refresh);
    };
  }, [bookId]);

  return useSyncExternalStore(
    subscribeSpeakingStudioPrefs,
    () => getBookPrefsSnapshot(bookId),
    () => SERVER_SNAPSHOT,
  );
}

/** ثبت امتیاز تلفظ یک واژه و انتشار آنی به تمام مشترکین */
export function updateSpeakingWordScore(
  bookId: string | null,
  word: string,
  score: number,
): SpeakingStudioPrefs {
  const current = loadSpeakingStudioPrefs(bookId);
  const next = recordWordPronunciationScore(current, word, score);
  saveSpeakingStudioPrefs(bookId, next);
  return next;
}

/** ثبت تکمیل یک سناریوی Roleplay یا Shadowing همراه با بهترین امتیاز اختیاری */
export function markSpeakingScenarioDone(
  bookId: string | null,
  mode: "roleplay" | "shadowing",
  scenarioId: string,
  score?: number,
): SpeakingStudioPrefs {
  const current = loadSpeakingStudioPrefs(bookId);
  const next = recordScenarioCompletion(current, mode, scenarioId, score);
  saveSpeakingStudioPrefs(bookId, next);
  return next;
}
