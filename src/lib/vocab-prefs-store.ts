"use client";

import type { VocabStatusFilter } from "@/components/book/vocab/vocab-filter-bar";
import { createPersistedStore } from "./persisted-store";

export type VocabViewMode = "cards" | "table";
export type VocabSortMode = "lesson" | "unlearned-first" | "starred-first" | "alpha" | "due-soon" | "most-errors";
export type VocabPosFilter = "all" | "noun" | "verb" | "adj" | "adv";

export interface VocabPrefs {
  /** null = همه واژگان، -2 = فقط درس‌های اصلی، >=0 = شماره درس */
  lesson: number | null;
  statusFilter: VocabStatusFilter;
  mode: VocabViewMode;
  sortBy: VocabSortMode;
  posFilter: VocabPosFilter;
}

export const DEFAULT_VOCAB_PREFS: VocabPrefs = {
  lesson: null,
  statusFilter: "all",
  mode: "cards",
  sortBy: "lesson",
  posFilter: "all",
};

const VALID_STATUS = new Set<VocabStatusFilter>(["all", "unlearned", "learned", "starred", "shared", "due", "noted", "hard"]);
const VALID_MODE = new Set<VocabViewMode>(["cards", "table"]);
const VALID_SORT = new Set<VocabSortMode>(["lesson", "unlearned-first", "starred-first", "alpha", "due-soon", "most-errors"]);
const VALID_POS = new Set<VocabPosFilter>(["all", "noun", "verb", "adj", "adv"]);

/** پارس و اعتبارسنجی امن تنظیمات ذخیره‌شدهٔ کاوشگر واژگان به تفکیک هر کتاب */
export function parseVocabPrefs(raw: string): VocabPrefs {
  try {
    const obj = JSON.parse(raw) as Partial<Record<keyof VocabPrefs, unknown>> | null;
    if (!obj || typeof obj !== "object") return DEFAULT_VOCAB_PREFS;
    const rawLesson = obj.lesson;
    const lesson =
      typeof rawLesson === "number" && Number.isFinite(rawLesson) && rawLesson >= -2
        ? Math.trunc(rawLesson)
        : null;
    const statusFilter =
      typeof obj.statusFilter === "string" && VALID_STATUS.has(obj.statusFilter as VocabStatusFilter)
        ? (obj.statusFilter as VocabStatusFilter)
        : DEFAULT_VOCAB_PREFS.statusFilter;
    const mode =
      typeof obj.mode === "string" && VALID_MODE.has(obj.mode as VocabViewMode)
        ? (obj.mode as VocabViewMode)
        : DEFAULT_VOCAB_PREFS.mode;
    const sortBy =
      typeof obj.sortBy === "string" && VALID_SORT.has(obj.sortBy as VocabSortMode)
        ? (obj.sortBy as VocabSortMode)
        : DEFAULT_VOCAB_PREFS.sortBy;
    const posFilter =
      typeof obj.posFilter === "string" && VALID_POS.has(obj.posFilter as VocabPosFilter)
        ? (obj.posFilter as VocabPosFilter)
        : DEFAULT_VOCAB_PREFS.posFilter;
    return { lesson, statusFilter, mode, sortBy, posFilter };
  } catch {
    return DEFAULT_VOCAB_PREFS;
  }
}

export const vocabPrefsStore = createPersistedStore<VocabPrefs>({
  key: "vocab-prefs",
  scope: "book",
  initial: DEFAULT_VOCAB_PREFS,
  parse: parseVocabPrefs,
});

export function useVocabPrefs(): VocabPrefs {
  return vocabPrefsStore.useValue();
}

export function updateVocabPrefs(patch: Partial<VocabPrefs>): VocabPrefs {
  return vocabPrefsStore.update((prev) => {
    const next: VocabPrefs = { ...prev, ...patch };
    if (
      next.lesson === prev.lesson &&
      next.statusFilter === prev.statusFilter &&
      next.mode === prev.mode &&
      next.sortBy === prev.sortBy &&
      next.posFilter === prev.posFilter
    ) {
      return prev;
    }
    return next;
  });
}

export function resetVocabPrefs(): VocabPrefs {
  return vocabPrefsStore.set(DEFAULT_VOCAB_PREFS);
}
