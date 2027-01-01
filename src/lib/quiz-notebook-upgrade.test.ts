import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  normalizeNotebookCategory,
  extractNotebookLessonOptions,
  filterAndSortNotebookEntries,
  type NotebookEntryItem,
} from "../components/book/notebook/notebook-filter-bar";
import type { NotebookQ } from "../components/book/notebook/notebook-types";

const SAMPLE_ENTRIES: NotebookEntryItem[] = [
  { id: "q1", at: "2026-11-18T10:00:00Z", count: 1 },
  { id: "q2", at: "2026-11-18T11:00:00Z", count: 4 },
  { id: "q3", at: "2026-11-18T12:00:00Z", count: 2 },
];

const SAMPLE_DETAILS: Record<string, NotebookQ> = {
  q1: {
    id: "q1",
    text: "They ___ visit the museum tomorrow.",
    options: ["will", "did", "were", "have"],
    answer: 0,
    category: "grammar",
    lesson: 1,
    explanation: "برای زمان آینده ساده از will استفاده می‌کنیم.",
  },
  q2: {
    id: "q2",
    text: "The cheetah is an ___ animal.",
    options: ["endangered", "ancient", "polite", "empty"],
    answer: 0,
    category: "vocabulary",
    lesson: 1,
    explanation: "endangered یعنی در خطر انقراض.",
  },
  q3: {
    id: "q3",
    text: "Microscopes help us see ___ cells.",
    options: ["tiny", "huge", "wooden", "loud"],
    answer: 0,
    category: "واژگان",
    lesson: 2,
    explanation: "tiny یعنی بسیار کوچک.",
  },
};

test("Phase 1 & 4: normalizeNotebookCategory and extractNotebookLessonOptions work accurately", () => {
  assert.equal(normalizeNotebookCategory("grammar"), "grammar");
  assert.equal(normalizeNotebookCategory("گرامر"), "grammar");
  assert.equal(normalizeNotebookCategory("vocabulary"), "vocabulary");
  assert.equal(normalizeNotebookCategory("واژگان"), "vocabulary");
  assert.equal(normalizeNotebookCategory("unknown"), "other");

  const lessons = extractNotebookLessonOptions(SAMPLE_ENTRIES, SAMPLE_DETAILS);
  assert.deepEqual(lessons, [1, 2]);
});

test("Phase 1, 3 & 4: filterAndSortNotebookEntries filters by query, category, lesson and sorts by frequency", () => {
  const grammarOnly = filterAndSortNotebookEntries(SAMPLE_ENTRIES, SAMPLE_DETAILS, {
    query: "",
    category: "grammar",
    lesson: "all",
    sort: "newest",
  });
  assert.deepEqual(grammarOnly.map((e) => e.id), ["q1"]);

  const vocabOnly = filterAndSortNotebookEntries(SAMPLE_ENTRIES, SAMPLE_DETAILS, {
    query: "",
    category: "vocabulary",
    lesson: "all",
    sort: "newest",
  });
  assert.deepEqual(vocabOnly.map((e) => e.id), ["q2", "q3"]);

  const lesson2Only = filterAndSortNotebookEntries(SAMPLE_ENTRIES, SAMPLE_DETAILS, {
    query: "",
    category: "all",
    lesson: 2,
    sort: "newest",
  });
  assert.deepEqual(lesson2Only.map((e) => e.id), ["q3"]);

  const bySearch = filterAndSortNotebookEntries(SAMPLE_ENTRIES, SAMPLE_DETAILS, {
    query: "انقراض",
    category: "all",
    lesson: "all",
    sort: "newest",
  });
  assert.deepEqual(bySearch.map((e) => e.id), ["q2"]);

  const byFrequent = filterAndSortNotebookEntries(SAMPLE_ENTRIES, SAMPLE_DETAILS, {
    query: "",
    category: "all",
    lesson: "all",
    sort: "frequent",
  });
  assert.deepEqual(byFrequent.map((e) => e.id), ["q2", "q3", "q1"]);
});

test("Phase 4: all Exam Studio & Smart Mistake Notebook files strictly obey the <= 200 raw lines ceiling", () => {
  const files = [
    "src/components/book/notebook/notebook-filter-bar.tsx",
    "src/components/book/notebook/notebook-inspector.tsx",
    "src/components/book/notebook/notebook-list-item.tsx",
    "src/components/book/notebook-view.tsx",
    "src/components/book/games/quiz/question-card.tsx",
    "src/components/book/games/quiz/quiz-review-list.tsx",
    "src/components/book/games/quiz/index.tsx",
  ];
  for (const rel of files) {
    const content = fs.readFileSync(path.join(process.cwd(), rel), "utf8");
    const lineCount = content.split("\n").length;
    assert.ok(lineCount <= 200, `${rel} exceeded 200 raw lines (${lineCount})`);
  }
});
