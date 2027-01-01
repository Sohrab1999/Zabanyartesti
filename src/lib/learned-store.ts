"use client";

import { recordWordLearned } from "./goal-store";
import { awardLearnedWord } from "./gamification";
import { createPersistedStore } from "./persisted-store";

/**
 * استور واژه‌های یادگرفته‌شده (scoped به تفکیک هر کتاب: `visionone:book:<id>:learned`).
 */

const EMPTY: Set<string> = new Set();

const learnedStore = createPersistedStore<Set<string>>({
  key: "learned",
  scope: "book",
  initial: EMPTY,
  parse: (raw) => {
    const parsed = JSON.parse(raw) as unknown;
    return new Set(Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : []);
  },
  serialize: (set) => JSON.stringify([...set]),
});

export function toggleLearned(word: string): void {
  const next = new Set(learnedStore.get());
  const wasNew = !next.has(word);
  if (next.has(word)) next.delete(word);
  else next.add(word);
  learnedStore.set(next);
  if (wasNew) {
    recordWordLearned(word);
    awardLearnedWord();
  }
}

export function setManyLearned(words: readonly string[], markLearned: boolean): number {
  const current = learnedStore.get();
  const next = new Set(current);
  const newlyLearned: string[] = [];
  let changed = 0;
  for (const word of words) {
    if (markLearned) {
      if (!next.has(word)) {
        next.add(word);
        newlyLearned.push(word);
        changed += 1;
      }
    } else if (next.delete(word)) {
      changed += 1;
    }
  }
  if (changed === 0) return 0;
  learnedStore.set(next);
  for (const w of newlyLearned) {
    recordWordLearned(w);
    awardLearnedWord();
  }
  return changed;
}

export function useLearnedWords(): {
  learned: Set<string>;
  toggle: (w: string) => void;
  count: number;
} {
  const learned = learnedStore.useValue();
  return { learned, toggle: toggleLearned, count: learned.size };
}
