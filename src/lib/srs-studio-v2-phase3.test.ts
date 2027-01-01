import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import type { IrregularVerb, VocabEntry } from "@/data/types";
import type { SrsItem } from "@/lib/srs-store";
import {
  buildForecast,
  buildQueue,
  collectLeeches,
  collectScopeKeys,
  countBookDueSrs,
  countNew,
  filterReviewScope,
  summarizeBookSrsBoxes,
} from "@/components/book/review/review-engine";

const ROOT = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");

const WORDS: VocabEntry[] = [
  { word: "nature", meaning: "طبیعت", lesson: 1, lessonLabel: "درس ۱" },
  { word: "forest", meaning: "جنگل", lesson: 1, lessonLabel: "درس ۱" },
  { word: "planet", meaning: "سیاره", lesson: 2, lessonLabel: "درس ۲" },
];

const VERBS: IrregularVerb[] = [
  { base: "go", past: "went", participle: "gone", meaning: "رفتن" },
  { base: "write", past: "wrote", participle: "written", meaning: "نوشتن" },
];

const NOW = 1_700_000_000_000;

const SRS: Record<string, SrsItem> = {
  nature: { reps: 2, interval: 3, ease: 2.5, dueAt: NOW - 1000, lapses: 4, box: 2, seen: 6, wrong: 4, streak: 1, lastGrade: 1 },
  planet: { reps: 1, interval: 1, ease: 2.5, dueAt: NOW - 500, lapses: 0, box: 1, seen: 1, wrong: 0, streak: 1, lastGrade: 2 },
  "v:go": { reps: 3, interval: 7, ease: 2.5, dueAt: NOW - 200, lapses: 4, box: 3, seen: 7, wrong: 4, streak: 2, lastGrade: 2 },
};

test("Phase 3.1 unit: filterReviewScope scopes words, verbs, dueCount, newCount, leeches, queue, and forecast", () => {
  const allScope = filterReviewScope(WORDS, VERBS, "all");
  assert.equal(allScope.words.length, 3);
  assert.equal(allScope.verbs.length, 2);

  const l1 = filterReviewScope(WORDS, VERBS, 1);
  assert.deepEqual(l1.words.map((w) => w.word), ["nature", "forest"]);
  assert.equal(l1.verbs.length, 0);
  assert.equal(countBookDueSrs(SRS, l1.words, l1.verbs, NOW).dueCount, 1);
  assert.equal(countNew(SRS, l1.words, l1.verbs), 1);
  assert.deepEqual(collectLeeches(SRS, l1.words, l1.verbs).map((c) => c.key), ["nature"]);

  const l1Queue = buildQueue(SRS, l1.words, l1.verbs, NOW, 10, 0);
  assert.deepEqual(l1Queue.map((c) => c.key), ["nature", "forest"]);

  const verbsOnly = filterReviewScope(WORDS, VERBS, "verbs");
  assert.equal(verbsOnly.words.length, 0);
  assert.equal(verbsOnly.verbs.length, 2);
  assert.equal(countBookDueSrs(SRS, verbsOnly.words, verbsOnly.verbs, NOW).dueCount, 1);
  assert.deepEqual(collectLeeches(SRS, verbsOnly.words, verbsOnly.verbs).map((c) => c.key), ["v:go"]);

  const verbKeys = collectScopeKeys(verbsOnly.words, verbsOnly.verbs);
  const verbForecast = buildForecast(SRS, NOW, verbKeys);
  assert.equal(verbForecast[0]?.count, 1);
});

test("Phase 3.2 unit: summarizeBookSrsBoxes produces 6-box distribution for selected pool", () => {
  const buckets = summarizeBookSrsBoxes(SRS, WORDS);
  assert.equal(buckets.length, 6);
  assert.equal(buckets[0]?.count, 1); // forest (new)
  assert.equal(buckets[1]?.count, 1); // planet
  assert.equal(buckets[2]?.count, 1); // nature
});

test("Phase 3.1 UI wiring: ReviewSetupView has scope filter, synced prefs, upgraded Leeches card, and flashcards bridge", () => {
  const setup = read("src/components/book/review/review-setup-view.tsx");
  const leeches = read("src/components/book/review/review-leeches-card.tsx");
  const view = read("src/components/book/review-view.tsx");

  assert.match(setup, /کل کتاب \(پیشنهادی\)/, "ReviewSetupView offers full-book scope");
  assert.match(setup, /فقط افعال بی‌قاعده/, "ReviewSetupView offers irregular-verbs scope");
  assert.match(setup, /onChangeCardDirection/, "ReviewSetupView exposes direction toggle");
  assert.match(setup, /onToggleAutoSpeak/, "ReviewSetupView exposes autoSpeak toggle");
  assert.match(setup, /<ReviewLeechesCard\b/, "ReviewSetupView delegates Leeches to ReviewLeechesCard");
  assert.match(setup, /تمرین آزاد درسی \/ چاپ فلش‌کارت/, "ReviewSetupView includes quiet bridge to flashcards");

  assert.match(leeches, /setExpanded/, "ReviewLeechesCard supports expand/collapse beyond 8 items");
  assert.match(leeches, /speak\(/, "ReviewLeechesCard provides instant pronunciation per row");

  assert.match(view, /filterReviewScope/, "ReviewView filters queue and stats by active scope");
});

test("Phase 3.2 UI wiring: FlashcardSetup uses symmetric 2-column grid, SRS box sidebar, Review bridge, and HabitProgressBanner", () => {
  const setup = read("src/components/book/flashcard/flashcard-setup.tsx");
  const sidebar = read("src/components/book/flashcard/flashcard-setup-sidebar.tsx");
  const play = read("src/components/book/flashcard/flashcard-play.tsx");
  const view = read("src/components/book/flashcard-view.tsx");
  const router = read("src/components/book/shell/book-tab-router.tsx");

  assert.match(setup, /lg:grid-cols-\[minmax\(0,1fr\)_320px\]/, "FlashcardSetup matches ReviewSetupView 2-column desktop grid");
  assert.match(setup, /<FlashcardSetupSidebar\b/, "FlashcardSetup renders FlashcardSetupSidebar");
  assert.match(sidebar, /توزیع تسلط محدودهٔ انتخابی/, "Sidebar renders SRS box distribution panel");
  assert.match(sidebar, /onNavigate\("review"\)/, "Sidebar bridges to daily review when dueCount > 0");
  assert.match(play, /<HabitProgressBanner\b/, "FlashcardDoneCard renders HabitProgressBanner");
  assert.match(play, /formatSessionDuration/, "FlashcardDoneCard displays session duration");
  assert.match(view, /summarizeBookSrsBoxes/, "FlashcardView computes SRS box distribution for active pool");
  assert.match(view, /countBookDueSrs/, "FlashcardView computes book dueCount for Review bridge");
  assert.match(router, /<FlashcardView onNavigate=\{navigate\} \/>/, "BookTabRouter passes onNavigate to FlashcardView");
});

test("Phase 3 architecture: <=200 lines, zero static Badge, and zero sub-11px typography", () => {
  const files = [
    "src/components/book/review/review-metrics.ts",
    "src/components/book/review/review-engine.ts",
    "src/components/book/review/review-leeches-card.tsx",
    "src/components/book/review/review-setup-view.tsx",
    "src/components/book/review-view.tsx",
    "src/components/book/flashcard/flashcard-setup.tsx",
    "src/components/book/flashcard/flashcard-setup-sidebar.tsx",
    "src/components/book/flashcard/flashcard-play.tsx",
    "src/components/book/flashcard-view.tsx",
    "src/components/book/shell/book-tab-router.tsx",
  ];
  const issues: string[] = [];
  for (const rel of files) {
    const src = read(rel);
    const lines = src.split("\n").length;
    if (lines > 200) issues.push(`${rel}: ${lines} lines (>200)`);
    if (/@\/components\/ui\/badge/.test(src)) issues.push(`${rel}: static Badge import`);
    const sub11 = src.match(/text-\[(?:8|9|10)(?:\.\d+)?px\]/g);
    if (sub11) issues.push(`${rel}: sub-11px ${sub11.join(",")}`);
  }
  assert.deepEqual(issues, [], `Phase 3 architecture violations:\n${issues.join("\n")}`);
});
