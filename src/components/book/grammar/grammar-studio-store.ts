"use client";

import { useCallback } from "react";
import { createPersistedStore } from "@/lib/persisted-store";
import {
  DEFAULT_GRAMMAR_STUDIO_STATE,
  mapLegacyCompletedIdsToBooks,
  markVerbStatus,
  normalizeGrammarPrefs,
  normalizeGrammarStudioState,
  removePracticeRecord,
  toggleBookLessonCompleted,
  upsertPracticeRecord,
  type GrammarStudioPrefs,
  type GrammarStudioState,
  type GrammarTopicPracticeRecord,
  type StudyViewMode,
  type VerbMasteryStatus,
} from "./grammar-state-model";

export const LEGACY_GRAMMAR_PREFS_KEY = "vision_grammar_studio_prefs_v1";
export const GRAMMAR_STUDIO_STORE_KEY = "vision_grammar_studio_v2";

interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

/** مهاجرت ایمن و یک‌باره از `vision_grammar_studio_prefs_v1` به استور کتاب‌محور `v2` */
export function migrateLegacyGrammarPrefs(storage?: StorageLike | null): GrammarStudioState | null {
  const target = storage ?? (typeof localStorage !== "undefined" ? localStorage : null);
  if (!target) return null;
  try {
    if (target.getItem(GRAMMAR_STUDIO_STORE_KEY) !== null) return null;
    const legacyRaw = target.getItem(LEGACY_GRAMMAR_PREFS_KEY);
    if (!legacyRaw) return null;
    const legacyPrefs = normalizeGrammarPrefs(JSON.parse(legacyRaw));
    const migrated: GrammarStudioState = {
      ...DEFAULT_GRAMMAR_STUDIO_STATE,
      ...legacyPrefs,
      completedByBook: mapLegacyCompletedIdsToBooks(legacyPrefs.completedLessonIds),
    };
    target.setItem(GRAMMAR_STUDIO_STORE_KEY, JSON.stringify(migrated));
    return migrated;
  } catch {
    return null;
  }
}

migrateLegacyGrammarPrefs();

export const grammarStudioStore = createPersistedStore<GrammarStudioState>({
  key: GRAMMAR_STUDIO_STORE_KEY,
  scope: "global",
  initial: DEFAULT_GRAMMAR_STUDIO_STATE,
  serverSnapshot: DEFAULT_GRAMMAR_STUDIO_STATE,
  parse: (raw) => normalizeGrammarStudioState(JSON.parse(raw)),
});

function pickPrefs(s: GrammarStudioState): GrammarStudioPrefs {
  return {
    completedLessonIds: s.completedLessonIds,
    hideExampleTranslations: s.hideExampleTranslations,
    verbMaskMode: s.verbMaskMode,
    verbPatternFilter: s.verbPatternFilter,
    studyViewMode: s.studyViewMode,
  };
}

export function getGrammarStudioPrefs(): GrammarStudioPrefs {
  return pickPrefs(grammarStudioStore.get());
}

export function updateGrammarStudioPrefs(patch: Partial<GrammarStudioPrefs>): GrammarStudioPrefs {
  const next = grammarStudioStore.update((prev) => ({
    ...prev,
    ...normalizeGrammarPrefs({ ...prev, ...patch }),
  }));
  return pickPrefs(next);
}

export function setGrammarStudyViewMode(mode: StudyViewMode): void {
  updateGrammarStudioPrefs({ studyViewMode: mode });
}

export function toggleGrammarLessonForBook(
  bookId: string | null | undefined,
  lessonId: string,
): void {
  if (!bookId || !lessonId) return;
  grammarStudioStore.update((prev) => ({
    ...prev,
    completedByBook: toggleBookLessonCompleted(prev.completedByBook, bookId, lessonId),
  }));
}

export function setLastGrammarLessonForBook(
  bookId: string | null | undefined,
  lessonId: string | null | undefined,
): void {
  const cleanBook = bookId?.trim();
  const cleanLesson = lessonId?.trim();
  if (!cleanBook || !cleanLesson) return;
  grammarStudioStore.update((prev) => {
    if (prev.lastLessonByBook[cleanBook] === cleanLesson) return prev;
    return {
      ...prev,
      lastLessonByBook: { ...prev.lastLessonByBook, [cleanBook]: cleanLesson },
    };
  });
}

export function recordVerbMastery(verbBase: string, status: VerbMasteryStatus): void {
  if (!verbBase.trim()) return;
  grammarStudioStore.update((prev) => {
    const next = markVerbStatus(prev, verbBase, status);
    return { ...prev, ...next };
  });
}

export function saveGrammarPracticeProgress(
  bookId: string | null | undefined,
  lessonId: string,
  record: GrammarTopicPracticeRecord,
): void {
  if (!bookId || !lessonId) return;
  grammarStudioStore.update((prev) => ({
    ...prev,
    practiceProgressByBook: upsertPracticeRecord(prev.practiceProgressByBook, bookId, lessonId, record),
  }));
}

export function resetGrammarPracticeProgress(
  bookId: string | null | undefined,
  lessonId: string,
): void {
  if (!bookId || !lessonId) return;
  grammarStudioStore.update((prev) => ({
    ...prev,
    practiceProgressByBook: removePracticeRecord(prev.practiceProgressByBook, bookId, lessonId),
  }));
}

export function useGrammarStudioState(): GrammarStudioState {
  return grammarStudioStore.useValue();
}

export function useGrammarStudioPrefs(): [
  GrammarStudioPrefs,
  (patch: Partial<GrammarStudioPrefs>) => void,
] {
  const state = grammarStudioStore.useValue();
  const update = useCallback((patch: Partial<GrammarStudioPrefs>) => {
    updateGrammarStudioPrefs(patch);
  }, []);
  return [pickPrefs(state), update];
}
