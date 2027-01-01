"use client";

import { createPersistedStore } from "./persisted-store";

/**
 * استور سؤال‌های ستاره‌دار حین آزمون — کلید scoped هر کتاب: `visionone:book:<id>:qstars`.
 */

const MAX_QSTARS = 400;
const EMPTY: string[] = [];

const questionStarStore = createPersistedStore<string[]>({
  key: "qstars",
  scope: "book",
  initial: EMPTY,
  parse: (raw) => {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : EMPTY;
  },
});

export function toggleQuestionStar(id: string): void {
  const cur = questionStarStore.get();
  const next = cur.includes(id) ? cur.filter((x) => x !== id) : [id, ...cur].slice(0, MAX_QSTARS);
  questionStarStore.set(next);
}

export function clearQuestionStars(): void {
  questionStarStore.set(EMPTY);
}

export function useQuestionStars(): {
  ids: string[];
  has: (id: string) => boolean;
  toggle: (id: string) => void;
  count: number;
  clear: () => void;
} {
  const ids = questionStarStore.useValue();
  const set = new Set(ids);
  return {
    ids,
    has: (id: string) => set.has(id),
    toggle: toggleQuestionStar,
    count: ids.length,
    clear: clearQuestionStars,
  };
}
