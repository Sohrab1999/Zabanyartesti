"use client";

import { createPersistedStore } from "../persisted-store";

export interface ExampleStudyPrefs {
  /** حالت خودآزمایی پیش از دیدن ترجمه (Active Recall Blur) */
  recallBlur: boolean;
  /** هایلایت متناظر واژهٔ هدف در ترجمهٔ فارسی (Parallel Focus) */
  parallelFocus: boolean;
}

export const DEFAULT_EXAMPLE_STUDY_PREFS: ExampleStudyPrefs = {
  recallBlur: false,
  parallelFocus: true,
};

export function parseExampleStudyPrefs(raw: string): ExampleStudyPrefs {
  try {
    const obj = JSON.parse(raw) as Partial<Record<keyof ExampleStudyPrefs, unknown>> | null;
    if (!obj || typeof obj !== "object") return DEFAULT_EXAMPLE_STUDY_PREFS;
    return {
      recallBlur: obj.recallBlur === true,
      parallelFocus: obj.parallelFocus !== false,
    };
  } catch {
    return DEFAULT_EXAMPLE_STUDY_PREFS;
  }
}

export const exampleStudyPrefsStore = createPersistedStore<ExampleStudyPrefs>({
  key: "dict-example-study-prefs",
  scope: "global",
  initial: DEFAULT_EXAMPLE_STUDY_PREFS,
  parse: parseExampleStudyPrefs,
});

export function useExampleStudyPrefs(): ExampleStudyPrefs {
  return exampleStudyPrefsStore.useValue();
}

export function updateExampleStudyPrefs(patch: Partial<ExampleStudyPrefs>): ExampleStudyPrefs {
  return exampleStudyPrefsStore.update((prev) => {
    const next = { ...prev, ...patch };
    return next.recallBlur === prev.recallBlur && next.parallelFocus === prev.parallelFocus ? prev : next;
  });
}
