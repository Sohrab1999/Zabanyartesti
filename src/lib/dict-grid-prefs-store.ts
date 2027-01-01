"use client";

import { createPersistedStore } from "./persisted-store";
import type { DictPosCategory, DictSortMode } from "@/components/book/dictionary/dictionary-helpers";
import type { DictCefrFilter, DictStudyFilter } from "./dictionary/dictionary-filters";

export interface DictGridPrefs {
  lesson: number | "all";
  pos: DictPosCategory;
  sortBy: DictSortMode;
  cefr: DictCefrFilter;
  bilingualOnly: boolean;
  examFreqOnly: boolean;
  studyFilter: DictStudyFilter;
  wordListId: string;
  showExampleFa: boolean;
}

export const DEFAULT_DICT_GRID_PREFS: DictGridPrefs = {
  lesson: "all",
  pos: "all",
  sortBy: "lesson",
  cefr: "all",
  bilingualOnly: false,
  examFreqOnly: false,
  studyFilter: "all",
  wordListId: "all",
  showExampleFa: true,
};

const VALID_POS = new Set<DictPosCategory>(["all", "noun", "verb", "adj", "adv"]);
const VALID_SORT = new Set<DictSortMode>(["lesson", "alpha"]);
const VALID_CEFR = new Set<DictCefrFilter>(["all", "A1", "A2", "B1", "B2", "C1", "C2"]);
const VALID_STUDY = new Set<DictStudyFilter>(["all", "learned", "reviewing", "starred"]);

export function parseDictGridPrefs(raw: string): DictGridPrefs {
  try {
    const obj = JSON.parse(raw) as Partial<Record<keyof DictGridPrefs, unknown>> | null;
    if (!obj || typeof obj !== "object") return DEFAULT_DICT_GRID_PREFS;
    const lesson =
      obj.lesson === "all"
        ? "all"
        : typeof obj.lesson === "number" && Number.isFinite(obj.lesson) && obj.lesson > 0
          ? Math.trunc(obj.lesson)
          : "all";
    const pos =
      typeof obj.pos === "string" && VALID_POS.has(obj.pos as DictPosCategory)
        ? (obj.pos as DictPosCategory)
        : "all";
    const sortBy =
      typeof obj.sortBy === "string" && VALID_SORT.has(obj.sortBy as DictSortMode)
        ? (obj.sortBy as DictSortMode)
        : "lesson";
    const cefr =
      typeof obj.cefr === "string" && VALID_CEFR.has(obj.cefr as DictCefrFilter)
        ? (obj.cefr as DictCefrFilter)
        : "all";
    const bilingualOnly = obj.bilingualOnly === true;
    const examFreqOnly = obj.examFreqOnly === true;
    const studyFilter =
      typeof obj.studyFilter === "string" && VALID_STUDY.has(obj.studyFilter as DictStudyFilter)
        ? (obj.studyFilter as DictStudyFilter)
        : "all";
    const wordListId =
      typeof obj.wordListId === "string" && obj.wordListId.trim().length > 0
        ? obj.wordListId.trim().slice(0, 48)
        : "all";
    const showExampleFa = obj.showExampleFa !== false;
    return { lesson, pos, sortBy, cefr, bilingualOnly, examFreqOnly, studyFilter, wordListId, showExampleFa };
  } catch {
    return DEFAULT_DICT_GRID_PREFS;
  }
}

export const dictGridPrefsStore = createPersistedStore<DictGridPrefs>({
  key: "dict-grid-prefs",
  scope: "book",
  initial: DEFAULT_DICT_GRID_PREFS,
  parse: parseDictGridPrefs,
});

export function useDictGridPrefs(): DictGridPrefs {
  return dictGridPrefsStore.useValue();
}

export function updateDictGridPrefs(patch: Partial<DictGridPrefs>): DictGridPrefs {
  return dictGridPrefsStore.update((prev) => {
    const next: DictGridPrefs = { ...prev, ...patch };
    if (
      next.lesson === prev.lesson &&
      next.pos === prev.pos &&
      next.sortBy === prev.sortBy &&
      next.cefr === prev.cefr &&
      next.bilingualOnly === prev.bilingualOnly &&
      next.examFreqOnly === prev.examFreqOnly &&
      next.studyFilter === prev.studyFilter &&
      next.wordListId === prev.wordListId &&
      next.showExampleFa === prev.showExampleFa
    ) {
      return prev;
    }
    return next;
  });
}

export function resetDictGridPrefs(): DictGridPrefs {
  return dictGridPrefsStore.set(DEFAULT_DICT_GRID_PREFS);
}
