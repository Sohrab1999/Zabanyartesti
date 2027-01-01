import {
  DEFAULT_TEXTS_PREFS,
  normalizeTextsPrefs,
  type ExerciseSelfGrade,
  type TextsStudioPrefs,
} from "./texts-prefs";

export type TextsStudioTab = "readings" | "conversations";

export interface ReadingExerciseEntry {
  drafts: Record<number, string>;
  grades: Record<number, ExerciseSelfGrade>;
  openMap: Record<number, boolean>;
}

export interface TextsStudioState extends TextsStudioPrefs {
  lastTabByBook: Record<string, TextsStudioTab>;
  lastLessonByBook: Record<string, number>;
  completedTextIds: string[];
  exerciseByReadingId: Record<string, ReadingExerciseEntry>;
}

export const MAX_EXERCISE_DRAFT_LENGTH = 500;

export const EMPTY_EXERCISE_ENTRY: ReadingExerciseEntry = {
  drafts: {},
  grades: {},
  openMap: {},
};

export const DEFAULT_TEXTS_STUDIO_STATE: TextsStudioState = {
  ...DEFAULT_TEXTS_PREFS,
  lastTabByBook: {},
  lastLessonByBook: {},
  completedTextIds: [],
  exerciseByReadingId: {},
};

export function clampExerciseDraft(raw: string): string {
  return raw.length > MAX_EXERCISE_DRAFT_LENGTH
    ? raw.slice(0, MAX_EXERCISE_DRAFT_LENGTH)
    : raw;
}

export function normalizeExerciseEntry(raw: unknown): ReadingExerciseEntry {
  if (!raw || typeof raw !== "object") return { drafts: {}, grades: {}, openMap: {} };
  const obj = raw as Record<string, unknown>;
  const drafts: Record<number, string> = {};
  const grades: Record<number, ExerciseSelfGrade> = {};
  const openMap: Record<number, boolean> = {};

  if (obj.drafts && typeof obj.drafts === "object") {
    for (const [k, v] of Object.entries(obj.drafts as Record<string, unknown>)) {
      const idx = Number(k);
      if (Number.isInteger(idx) && idx >= 0 && typeof v === "string" && v.length > 0) {
        drafts[idx] = clampExerciseDraft(v);
      }
    }
  }
  if (obj.grades && typeof obj.grades === "object") {
    for (const [k, v] of Object.entries(obj.grades as Record<string, unknown>)) {
      const idx = Number(k);
      if (Number.isInteger(idx) && idx >= 0 && (v === "correct" || v === "review")) {
        grades[idx] = v;
      }
    }
  }
  if (obj.openMap && typeof obj.openMap === "object") {
    for (const [k, v] of Object.entries(obj.openMap as Record<string, unknown>)) {
      const idx = Number(k);
      if (Number.isInteger(idx) && idx >= 0 && v === true) {
        openMap[idx] = true;
      }
    }
  }
  return { drafts, grades, openMap };
}

export function normalizeTextsStudioState(raw: unknown): TextsStudioState {
  const basePrefs = normalizeTextsPrefs(raw);
  if (!raw || typeof raw !== "object") {
    return { ...DEFAULT_TEXTS_STUDIO_STATE, ...basePrefs };
  }
  const obj = raw as Record<string, unknown>;

  const lastTabByBook: Record<string, TextsStudioTab> = {};
  if (obj.lastTabByBook && typeof obj.lastTabByBook === "object") {
    for (const [book, tab] of Object.entries(obj.lastTabByBook as Record<string, unknown>)) {
      if (book && (tab === "readings" || tab === "conversations")) {
        lastTabByBook[book] = tab;
      }
    }
  }

  const lastLessonByBook: Record<string, number> = {};
  if (obj.lastLessonByBook && typeof obj.lastLessonByBook === "object") {
    for (const [book, lesson] of Object.entries(obj.lastLessonByBook as Record<string, unknown>)) {
      if (book && typeof lesson === "number" && Number.isFinite(lesson) && lesson >= 0) {
        lastLessonByBook[book] = Math.floor(lesson);
      }
    }
  }

  const completedSet = new Set<string>();
  if (Array.isArray(obj.completedTextIds)) {
    for (const item of obj.completedTextIds) {
      if (typeof item === "string" && item.trim().length > 0) completedSet.add(item.trim());
    }
  }

  const exerciseByReadingId: Record<string, ReadingExerciseEntry> = {};
  if (obj.exerciseByReadingId && typeof obj.exerciseByReadingId === "object") {
    for (const [id, entry] of Object.entries(obj.exerciseByReadingId as Record<string, unknown>)) {
      if (!id) continue;
      const normalized = normalizeExerciseEntry(entry);
      if (
        Object.keys(normalized.drafts).length > 0 ||
        Object.keys(normalized.grades).length > 0 ||
        Object.keys(normalized.openMap).length > 0
      ) {
        exerciseByReadingId[id] = normalized;
      }
    }
  }

  return {
    ...basePrefs,
    lastTabByBook,
    lastLessonByBook,
    completedTextIds: [...completedSet],
    exerciseByReadingId,
  };
}
