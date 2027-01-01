import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import type { VocabEntry } from "../data/types";
import {
  computeSpeakingStudioSummary,
  defaultSpeakingStudioPrefs,
  diffPronunciationTokens,
  filterSpeakingVocab,
  recordScenarioCompletion,
  recordWordPronunciationScore,
  sanitizeSpeakingStudioPrefs,
} from "../components/book/speaking/speaking-prefs";

const SAMPLE_VOCAB: VocabEntry[] = [
  {
    word: "abandon",
    meaning: "ترک کردن",
    lesson: 1,
    lessonLabel: "درس اول",
    example: "They had to abandon the old car.",
  },
  {
    word: "keen",
    meaning: "تیز، مشتاق",
    lesson: 1,
    lessonLabel: "درس اول",
    example: "She has a keen mind.",
  },
  {
    word: "jealous",
    meaning: "حسود",
    lesson: 1,
    lessonLabel: "درس اول",
  },
];

test("Speaking Studio Phase 1: recordWordPronunciationScore keeps highest score per word and increments totalPracticedCount", () => {
  let prefs = defaultSpeakingStudioPrefs();
  prefs = recordWordPronunciationScore(prefs, "Abandon", 72);
  assert.equal(prefs.wordScores["abandon"], 72);
  assert.equal(prefs.totalPracticedCount, 1);

  prefs = recordWordPronunciationScore(prefs, "abandon", 60);
  assert.equal(prefs.wordScores["abandon"], 72);
  assert.equal(prefs.totalPracticedCount, 2);

  prefs = recordWordPronunciationScore(prefs, "abandon", 95);
  assert.equal(prefs.wordScores["abandon"], 95);
});

test("Speaking Studio Phase 1: diffPronunciationTokens classifies exact, close, and missing tokens", () => {
  const diffs = diffPronunciationTokens(
    "They had to abandon the old car.",
    "They had to abandn old",
  );
  assert.equal(diffs.length, 7);
  assert.equal(diffs[0].status, "exact");
  assert.equal(diffs[1].status, "exact");
  assert.equal(diffs[2].status, "exact");
  assert.ok(diffs[3].status === "close" || diffs[3].status === "exact");
  assert.equal(diffs[6].status, "missing");
});

test("Speaking Studio Phase 1 & 2: filterSpeakingVocab filters by statusFilter and search query", () => {
  const scores = { abandon: 90, keen: 65 };
  assert.equal(filterSpeakingVocab(SAMPLE_VOCAB, "all", "", scores).length, 3);
  assert.deepEqual(
    filterSpeakingVocab(SAMPLE_VOCAB, "unpracticed", "", scores).map((w) => w.word),
    ["jealous"],
  );
  assert.deepEqual(
    filterSpeakingVocab(SAMPLE_VOCAB, "weak", "", scores).map((w) => w.word),
    ["keen"],
  );
  assert.deepEqual(
    filterSpeakingVocab(SAMPLE_VOCAB, "mastered", "", scores).map((w) => w.word),
    ["abandon"],
  );
  assert.deepEqual(
    filterSpeakingVocab(SAMPLE_VOCAB, "all", "تیز", scores).map((w) => w.word),
    ["keen"],
  );
});

test("Speaking Studio Phase 1 & 3: computeSpeakingStudioSummary and recordScenarioCompletion", () => {
  let prefs = sanitizeSpeakingStudioPrefs({
    wordScores: { abandon: 90, keen: 70 },
    totalPracticedCount: 2,
  });
  prefs = recordScenarioCompletion(prefs, "roleplay", "conv-1");
  prefs = recordScenarioCompletion(prefs, "shadowing", "read-1");
  assert.deepEqual(prefs.completedRoleplays, ["conv-1"]);
  assert.deepEqual(prefs.completedShadowings, ["read-1"]);

  const summary = computeSpeakingStudioSummary(SAMPLE_VOCAB, prefs);
  assert.equal(summary.totalWords, 3);
  assert.equal(summary.practicedWords, 2);
  assert.equal(summary.masteredWords, 1);
  assert.equal(summary.weakWords, 1);
  assert.equal(summary.avgScore, 80);
});

test("Speaking Studio Phase 4: all speaking studio files obey <= 200 line ceiling", () => {
  const files = [
    "src/components/book/speaking/speaking-prefs.ts",
    "src/components/book/speaking/use-say-it.ts",
    "src/components/book/speaking/say-it-word-grid.tsx",
    "src/components/book/speaking/say-it.tsx",
    "src/components/book/speaking-view.tsx",
    "src/components/book/speaking/roleplay/roleplay-pick-role.tsx",
    "src/components/book/speaking/shadowing-pick-done.tsx",
    "src/lib/speaking-studio-upgrade.test.ts",
  ];

  for (const rel of files) {
    const full = path.join(process.cwd(), rel);
    const lines = fs.readFileSync(full, "utf8").split("\n").length;
    assert.ok(lines <= 200, `Expected ${rel} <= 200 lines, got ${lines}`);
  }
});
