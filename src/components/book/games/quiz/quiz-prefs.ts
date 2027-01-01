"use client";

import { createPersistedStore } from "@/lib/persisted-store";
import { CATEGORY_OPTIONS, COUNT_OPTIONS, LEVEL_OPTIONS, TIMED_OPTIONS } from "./constants";
import type { FeedbackMode } from "./types";

export interface QuizPrefs {
  category: string;
  lesson: string;
  count: number;
  level: string;
  timed: number;
  feedbackMode: FeedbackMode;
}

export const DEFAULT_QUIZ_PREFS: QuizPrefs = {
  category: "all",
  lesson: "all",
  count: 10,
  level: "all",
  timed: 0,
  feedbackMode: "instant",
};

const VALID_CATEGORIES = new Set(CATEGORY_OPTIONS.map((o) => o.value));
const VALID_LEVELS = new Set(LEVEL_OPTIONS.map((o) => o.value));
const VALID_COUNTS = new Set(COUNT_OPTIONS);
const VALID_TIMED = new Set(TIMED_OPTIONS.map((o) => o.value));

export function sanitizeQuizPrefs(raw: unknown): QuizPrefs {
  if (!raw || typeof raw !== "object") return DEFAULT_QUIZ_PREFS;
  const o = raw as Record<string, unknown>;
  const category =
    typeof o.category === "string" && VALID_CATEGORIES.has(o.category)
      ? o.category
      : DEFAULT_QUIZ_PREFS.category;
  const lesson =
    typeof o.lesson === "string" && (/^(all|\d{1,2})$/.test(o.lesson.trim()))
      ? o.lesson.trim()
      : DEFAULT_QUIZ_PREFS.lesson;
  const count =
    typeof o.count === "number" && VALID_COUNTS.has(o.count)
      ? o.count
      : DEFAULT_QUIZ_PREFS.count;
  const level =
    typeof o.level === "string" && VALID_LEVELS.has(o.level)
      ? o.level
      : DEFAULT_QUIZ_PREFS.level;
  const timed =
    typeof o.timed === "number" && VALID_TIMED.has(o.timed)
      ? o.timed
      : DEFAULT_QUIZ_PREFS.timed;
  const feedbackMode: FeedbackMode = o.feedbackMode === "exam" ? "exam" : "instant";

  return { category, lesson, count, level, timed, feedbackMode };
}

const quizPrefsStore = createPersistedStore<QuizPrefs>({
  key: "quiz-prefs",
  scope: "book",
  initial: DEFAULT_QUIZ_PREFS,
  parse: (raw) => sanitizeQuizPrefs(JSON.parse(raw)),
});

export function getQuizPrefs(): QuizPrefs {
  return quizPrefsStore.get();
}

export function updateQuizPrefs(patch: Partial<QuizPrefs>): QuizPrefs {
  return quizPrefsStore.update((prev) => sanitizeQuizPrefs({ ...prev, ...patch }));
}

export function useQuizPrefs(): [QuizPrefs, (patch: Partial<QuizPrefs>) => void] {
  const prefs = quizPrefsStore.useValue();
  return [prefs, updateQuizPrefs];
}
