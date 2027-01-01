"use client";

import { useCallback } from "react";
import { createPersistedStore } from "@/lib/persisted-store";
import { normalizeTextsPrefs, type TextsStudioPrefs } from "./texts-prefs";
import {
  DEFAULT_TEXTS_STUDIO_STATE,
  EMPTY_EXERCISE_ENTRY,
  normalizeTextsStudioState,
  type ReadingExerciseEntry,
  type TextsStudioState,
  type TextsStudioTab,
} from "./texts-state-model";

export const LEGACY_TEXTS_PREFS_KEY = "vision_texts_studio_prefs_v1";
export const TEXTS_STUDIO_STORE_KEY = "vision_texts_studio_v2";

interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

/** مهاجرت امن و یک‌بارهٔ ترجیحات نسخهٔ ۱ (`vision_texts_studio_prefs_v1`) به استور نسخهٔ ۲ */
export function migrateLegacyTextsPrefs(storage?: StorageLike | null): TextsStudioState | null {
  const target = storage ?? (typeof localStorage !== "undefined" ? localStorage : null);
  if (!target) return null;
  try {
    if (target.getItem(TEXTS_STUDIO_STORE_KEY) !== null) return null;
    const legacyRaw = target.getItem(LEGACY_TEXTS_PREFS_KEY);
    if (!legacyRaw) return null;
    const migrated: TextsStudioState = {
      ...DEFAULT_TEXTS_STUDIO_STATE,
      ...normalizeTextsPrefs(JSON.parse(legacyRaw)),
    };
    target.setItem(TEXTS_STUDIO_STORE_KEY, JSON.stringify(migrated));
    return migrated;
  } catch {
    return null;
  }
}

migrateLegacyTextsPrefs();

export const textsStudioStore = createPersistedStore<TextsStudioState>({
  key: TEXTS_STUDIO_STORE_KEY,
  scope: "global",
  initial: DEFAULT_TEXTS_STUDIO_STATE,
  serverSnapshot: DEFAULT_TEXTS_STUDIO_STATE,
  parse: (raw) => normalizeTextsStudioState(JSON.parse(raw)),
});

export function getTextsStudioPrefs(): TextsStudioPrefs {
  const s = textsStudioStore.get();
  return {
    translationMode: s.translationMode,
    readingLayout: s.readingLayout,
    highlightTargetWords: s.highlightTargetWords,
    fontScale: s.fontScale,
    rolePlaySpeaker: s.rolePlaySpeaker,
  };
}

export function updateTextsStudioPrefs(patch: Partial<TextsStudioPrefs>): TextsStudioPrefs {
  const next = textsStudioStore.update((prev) => ({
    ...prev,
    ...normalizeTextsPrefs({ ...prev, ...patch }),
  }));
  return {
    translationMode: next.translationMode,
    readingLayout: next.readingLayout,
    highlightTargetWords: next.highlightTargetWords,
    fontScale: next.fontScale,
    rolePlaySpeaker: next.rolePlaySpeaker,
  };
}

export function setBookTextsPosition(
  bookId: string | null | undefined,
  patch: { tab?: TextsStudioTab; lesson?: number },
): void {
  if (!bookId) return;
  textsStudioStore.update((prev) => {
    const nextTab = patch.tab ?? prev.lastTabByBook[bookId];
    const nextLesson = patch.lesson ?? prev.lastLessonByBook[bookId];
    const sameTab = nextTab === prev.lastTabByBook[bookId];
    const sameLesson = nextLesson === prev.lastLessonByBook[bookId];
    if (sameTab && sameLesson) return prev;
    return {
      ...prev,
      lastTabByBook: nextTab ? { ...prev.lastTabByBook, [bookId]: nextTab } : prev.lastTabByBook,
      lastLessonByBook:
        typeof nextLesson === "number" && Number.isFinite(nextLesson)
          ? { ...prev.lastLessonByBook, [bookId]: nextLesson }
          : prev.lastLessonByBook,
    };
  });
}

export function markTextCompleted(textId: string | null | undefined): void {
  const cleanId = textId?.trim();
  if (!cleanId) return;
  textsStudioStore.update((prev) => {
    if (prev.completedTextIds.includes(cleanId)) return prev;
    return { ...prev, completedTextIds: [...prev.completedTextIds, cleanId] };
  });
}

export function updateReadingExerciseEntry(
  readingId: string,
  updater: (entry: ReadingExerciseEntry) => ReadingExerciseEntry,
): void {
  if (!readingId) return;
  textsStudioStore.update((prev) => {
    const current = prev.exerciseByReadingId[readingId] ?? EMPTY_EXERCISE_ENTRY;
    const nextEntry = updater(current);
    const isEmpty =
      Object.keys(nextEntry.drafts).length === 0 &&
      Object.keys(nextEntry.grades).length === 0 &&
      Object.keys(nextEntry.openMap).length === 0;
    const nextMap = { ...prev.exerciseByReadingId };
    if (isEmpty) delete nextMap[readingId];
    else nextMap[readingId] = nextEntry;
    return { ...prev, exerciseByReadingId: nextMap };
  });
}

export function useTextsStudioState(): TextsStudioState {
  return textsStudioStore.useValue();
}

export function useTextsStudioPrefs(): [
  TextsStudioPrefs,
  (patch: Partial<TextsStudioPrefs>) => void,
] {
  const state = textsStudioStore.useValue();
  const update = useCallback((patch: Partial<TextsStudioPrefs>) => {
    updateTextsStudioPrefs(patch);
  }, []);
  return [
    {
      translationMode: state.translationMode,
      readingLayout: state.readingLayout,
      highlightTargetWords: state.highlightTargetWords,
      fontScale: state.fontScale,
      rolePlaySpeaker: state.rolePlaySpeaker,
    },
    update,
  ];
}
