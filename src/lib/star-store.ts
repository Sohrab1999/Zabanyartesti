"use client";

import { createPersistedStore } from "./persisted-store";

/**
 * استور واژه‌های نشان‌شده (ستاره‌دار) — کلید scoped هر کتاب: `visionone:book:<id>:starred`.
 */

const MAX_STARS = 600;
const EMPTY: string[] = [];

const starStore = createPersistedStore<string[]>({
  key: "starred",
  scope: "book",
  initial: EMPTY,
  parse: (raw) => {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : EMPTY;
  },
});

export function toggleStar(word: string): void {
  const cur = starStore.get();
  const next = cur.includes(word) ? cur.filter((w) => w !== word) : [word, ...cur].slice(0, MAX_STARS);
  starStore.set(next);
}

export function clearStars(): void {
  starStore.set(EMPTY);
}

export function useStarredWords(): {
  starred: string[];
  has: (w: string) => boolean;
  toggle: (w: string) => void;
  count: number;
  clear: () => void;
} {
  const starred = starStore.useValue();
  const set = new Set(starred);
  return {
    starred,
    has: (w: string) => set.has(w),
    toggle: toggleStar,
    count: starred.length,
    clear: clearStars,
  };
}
