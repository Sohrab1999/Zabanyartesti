import test from "node:test";
import assert from "node:assert/strict";
import {
  buildForecast,
  buildQueue,
  collectLeeches,
  countNew,
  formatSessionDuration,
} from "./review-engine";
import type { IrregularVerb, VocabEntry } from "@/data/types";
import type { SrsItem } from "@/lib/srs-store";

const words: VocabEntry[] = [
  { word: "endangered", meaning: "در خطر انقراض", lesson: 1, lessonLabel: "درس ۱" },
  { word: "habitat", meaning: "زیستگاه", lesson: 1, lessonLabel: "درس ۱" },
];
const verbs: IrregularVerb[] = [
  { base: "go", past: "went", participle: "gone", meaning: "رفتن" },
];

test("countNew and buildQueue prioritize due cards and respect daily new limit", () => {
  const now = 1_700_000_000_000;
  const srs: Record<string, SrsItem> = {
    endangered: { box: 2, seen: 2, wrong: 0, ease: 2.5, interval: 1, reps: 2, lapses: 0, streak: 2, dueAt: now - 1000, lastGrade: 2 },
  };
  assert.equal(countNew(srs, words, verbs), 2);
  const queue = buildQueue(srs, words, verbs, now, 1, 0);
  assert.equal(queue.length, 2);
  assert.equal(queue[0]?.key, "endangered");
  assert.equal(queue[0]?.isNewCard, false);
  assert.equal(queue[1]?.isNewCard, true);
});

test("collectLeeches returns cards with high lapses sorted descending", () => {
  const srs: Record<string, SrsItem> = {
    endangered: { box: 1, seen: 5, wrong: 4, ease: 1.8, interval: 1, reps: 5, lapses: 4, streak: 0, dueAt: 100, lastGrade: 0 },
    "v:go": { box: 1, seen: 6, wrong: 6, ease: 1.6, interval: 1, reps: 6, lapses: 6, streak: 0, dueAt: 100, lastGrade: 0 },
  };
  const leeches = collectLeeches(srs, words, verbs);
  assert.equal(leeches.length, 2);
  assert.equal(leeches[0]?.key, "v:go");
  assert.equal(leeches[1]?.key, "endangered");
});

test("buildForecast and formatSessionDuration produce valid Persian output", () => {
  const now = 1_700_000_000_000;
  const forecast = buildForecast({}, now);
  assert.equal(forecast.length, 7);
  assert.equal(forecast[0]?.label, "امروز");
  assert.equal(forecast[1]?.label, "فردا");
  assert.ok(formatSessionDuration(125_000).includes("دقیقه"));
});
