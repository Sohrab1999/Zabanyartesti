import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import type { VocabEntry } from "../data/types";
import {
  buildContextualStarters,
  extractEnglishForSpeech,
  filterLessonWords,
  pickRandomLessonWords,
} from "../components/book/ai/tutor-helpers";

const SAMPLE_WORDS: VocabEntry[] = [
  { word: "endangered", meaning: "در معرض خطر", lesson: 1, lessonLabel: "درس اول", example: "Pandas are endangered animals." },
  { word: "protect", meaning: "محافظت کردن", lesson: 1, lessonLabel: "درس اول", example: "We must protect nature." },
  { word: "forest", meaning: "جنگل", lesson: 1, lessonLabel: "درس اول" },
  { word: "hunter", meaning: "شکارچی", lesson: 1, lessonLabel: "درس اول" },
  { word: "wildlife", meaning: "حیات وحش", lesson: 1, lessonLabel: "درس اول" },
  { word: "nature", meaning: "طبیعت", lesson: 1, lessonLabel: "درس اول" },
  { word: "future", meaning: "آینده", lesson: 1, lessonLabel: "درس اول" },
  { word: "planet", meaning: "سیاره", lesson: 1, lessonLabel: "درس اول" },
];

test("AI Tutor Studio Phase 1: pickRandomLessonWords returns distinct words up to targetCount", () => {
  const picked = pickRandomLessonWords(SAMPLE_WORDS, 6, 12);
  assert.equal(picked.length, 6);
  assert.equal(new Set(picked).size, 6);
  assert.deepEqual(pickRandomLessonWords([], 6, 12), []);
});

test("AI Tutor Studio Phase 1: filterLessonWords filters by English word, Persian meaning, or example", () => {
  assert.equal(filterLessonWords(SAMPLE_WORDS, "").length, 8);
  assert.deepEqual(
    filterLessonWords(SAMPLE_WORDS, "جنگل").map((w) => w.word),
    ["forest"],
  );
  assert.deepEqual(
    filterLessonWords(SAMPLE_WORDS, "pandas").map((w) => w.word),
    ["endangered"],
  );
});

test("AI Tutor Studio Phase 1 & 3: buildContextualStarters and extractEnglishForSpeech", () => {
  const starters = buildContextualStarters("504 واژه", SAMPLE_WORDS, ["زمان آینده با will"]);
  assert.equal(starters.length, 4);
  assert.ok(starters[0].includes("endangered"));
  assert.ok(starters[1].includes("زمان آینده با will"));
  assert.ok(starters[3].includes("504 واژه"));

  const speech = extractEnglishForSpeech(
    "این یک توضیح فارسی است.\n1. We will protect the forest tomorrow.\n2. They are going to save endangered animals.",
  );
  assert.ok(speech.includes("We will protect the forest tomorrow."));
  assert.ok(speech.includes("They are going to save endangered animals."));
});

test("AI Tutor Studio Phase 3 & 4: ErrorAnalysisPanel progression fix and <= 200 line ceiling audit", () => {
  const errorPanelSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/book/ai/error-analysis-panel.tsx"),
    "utf8",
  );
  assert.ok(
    errorPanelSrc.includes("ea.answered && ea.drillIdx < ea.drill.length"),
    "ErrorAnalysisPanel must allow advancing from the last drill question to finished state",
  );
  assert.ok(errorPanelSrc.includes("مشاهده نتیجه تمرین"));

  const files = [
    "src/components/book/tutor-view.tsx",
    "src/components/book/ai/tutor-helpers.ts",
    "src/components/book/ai/free-chat.tsx",
    "src/components/book/ai/use-free-chat.ts",
    "src/components/book/ai/teacher-panel.tsx",
    "src/components/book/ai/use-teacher-panel.ts",
    "src/components/book/ai/story-panel.tsx",
    "src/components/book/ai/use-story-maker.ts",
    "src/components/book/ai/persona-panel.tsx",
    "src/components/book/ai/use-persona-chat.ts",
    "src/components/book/ai/error-analysis-panel.tsx",
    "src/components/book/ai/use-error-analysis.ts",
    "src/lib/tutor-studio-upgrade.test.ts",
  ];

  for (const rel of files) {
    const full = path.join(process.cwd(), rel);
    const lines = fs.readFileSync(full, "utf8").split("\n").length;
    assert.ok(lines <= 200, `Expected ${rel} <= 200 lines, got ${lines}`);
  }
});
