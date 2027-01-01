import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  computeChapterUnifiedStatus,
  resolveChapterCapabilities,
  resolveChapterReadings,
  type ChapterCapabilitiesData,
} from "../components/book/chapter/chapter-capabilities";
import { getOrderedChapterSteps } from "../components/book/chapter/chapter-progress";
import { resolveChapterTab } from "../components/book/chapter-view";
import type { ChapterMeta, GrammarLesson, Reading, VocabEntry } from "../data/types";

const CHAPTERS: ChapterMeta[] = [
  {
    id: 0, number: "مرور", title: "Review", titleFa: "مرور پایه", color: "amber", minutes: 15,
    quote: { en: "Begin well.", fa: "خوب شروع کن.", source: "Proverb" }, grammarTopics: [],
  },
  {
    id: 1, number: "درس ۱", title: "Nature", titleFa: "طبیعت", color: "emerald", minutes: 40,
    quote: { en: "Protect Earth.", fa: "از زمین محافظت کن.", source: "Vision" },
    grammarTopics: ["Future Will"],
  },
  {
    id: 2, number: "درس ۲", title: "Empty Reading Lesson", titleFa: "فصل بدون ریدینگ", color: "teal", minutes: 30,
    quote: { en: "Keep going.", fa: "ادامه بده.", source: "Vision" }, grammarTopics: [],
  },
];

const SAMPLE_WORD: VocabEntry = {
  word: "planet", meaning: "سیاره", lesson: 1, lessonLabel: "درس ۱",
  phonetic: "/ˈplæn.ɪt/", pos: "n.", example: "Save the planet.",
};

const SAMPLE_READING: Reading = {
  id: "r-1", lesson: 1, title: "Saving Nature", titleFa: "حفظ طبیعت", source: "کتاب درسی — صفحه ۲۲",
  paragraphs: [{ en: "Nature gives us clean air and water. We must protect forests.", fa: "طبیعت هوا و آب پاک به ما می‌دهد." }],
};

const SAMPLE_GRAMMAR: GrammarLesson = {
  id: "g-1", lesson: 1, title: "Future Tense", titleFa: "زمان آینده",
  summary: "کاربرد will", blocks: [],
};

function makeBookData(overrides?: Partial<ChapterCapabilitiesData>): ChapterCapabilitiesData {
  return {
    chapters: CHAPTERS,
    vocab: {
      lessons: [{ lesson: 1, label: "درس ۱" }],
      all: [SAMPLE_WORD],
      countByLesson: { 1: 1 },
      ofLesson: (lesson) => (lesson === 1 ? [SAMPLE_WORD] : []),
    },
    conversations: [],
    readings: [SAMPLE_READING],
    grammar: {
      lessons: [SAMPLE_GRAMMAR],
      ofLesson: (lesson) => (lesson === 1 ? [SAMPLE_GRAMMAR] : []),
    },
    ...overrides,
  };
}

test("Phase 1: getOrderedChapterSteps & resolveChapterTab omit reading step when hasReadings is false", () => {
  const withoutReading = getOrderedChapterSteps({
    hasConversations: true, hasGrammar: true, hasQuiz: true, hasReadings: false,
  });
  assert.deepEqual(withoutReading.map((s) => s.id), ["vocab", "conv", "grammar", "quiz"]);

  const defaultSteps = getOrderedChapterSteps({ hasConversations: false, hasGrammar: false, hasQuiz: true });
  assert.deepEqual(defaultSteps.map((s) => s.id), ["vocab", "reading", "quiz"]);

  assert.equal(resolveChapterTab("reading", { hasConversations: true, hasGrammar: true, hasReadings: false }), "intro");
  assert.equal(resolveChapterTab("reading", { hasConversations: false, hasGrammar: false, hasReadings: true }), "reading");
  assert.equal(resolveChapterTab("reading", { hasConversations: false, hasGrammar: false }), "reading");
});

test("Phase 1: resolveChapterCapabilities resolves readings, conversations, grammar, and steps in one pass", () => {
  const data = makeBookData();

  const ch1 = resolveChapterCapabilities("vision-one", data, 1);
  assert.equal(ch1.words.length, 1);
  assert.equal(ch1.hasReadings, true);
  assert.equal(ch1.hasConversations, true);
  assert.equal(ch1.hasGrammar, true);
  assert.equal(ch1.hasQuiz, true);
  assert.equal(ch1.grammarTopicsLabel, "Future Will");
  assert.deepEqual(ch1.orderedSteps.map((s) => s.id), ["vocab", "conv", "reading", "grammar", "quiz"]);

  const ch2 = resolveChapterCapabilities("vision-one", data, 2);
  assert.equal(ch2.hasReadings, false);
  assert.equal(ch2.hasConversations, false);
  assert.equal(ch2.orderedSteps.some((s) => s.id === "reading"), false);
  assert.equal(ch2.grammarTopicsLabel, "زمان آینده");

  const ch0 = resolveChapterCapabilities("vision-one", data, 0);
  assert.equal(ch0.hasReadings, true);
  assert.equal(ch0.hasQuiz, false);
  assert.equal(resolveChapterReadings([], 0).length, 0);
});

test("Phase 1: computeChapterUnifiedStatus unifies vocab percentage and completed chapter steps", () => {
  assert.equal(computeChapterUnifiedStatus(0, 0, 4), "not-started");
  assert.equal(computeChapterUnifiedStatus(0, 1, 4), "learning");
  assert.equal(computeChapterUnifiedStatus(35, 0, 4), "learning");
  assert.equal(computeChapterUnifiedStatus(50, 4, 4), "completed");
  assert.equal(computeChapterUnifiedStatus(100, 0, 4), "completed");
  assert.equal(computeChapterUnifiedStatus(Number.NaN, -2, 4), "not-started");
  assert.equal(computeChapterUnifiedStatus(0, 0, 0), "not-started");
});

test("Phase 1: removes orphan daily-mission-stepper import and obeys file line ceilings", () => {
  const chapterView = fs.readFileSync(path.join(process.cwd(), "src/components/book/chapter-view.tsx"), "utf8");
  assert.equal(chapterView.includes("daily-mission-stepper"), false);
  assert.equal(chapterView.includes("./home/daily-mission-logic"), true);

  const capLines = fs.readFileSync(path.join(process.cwd(), "src/components/book/chapter/chapter-capabilities.ts"), "utf8").split("\n").length;
  const progLines = fs.readFileSync(path.join(process.cwd(), "src/components/book/chapter/chapter-progress.ts"), "utf8").split("\n").length;
  assert.ok(capLines <= 110, `chapter-capabilities.ts exceeded 110 lines (${capLines})`);
  assert.ok(progLines <= 190, `chapter-progress.ts exceeded 190 lines (${progLines})`);
});
