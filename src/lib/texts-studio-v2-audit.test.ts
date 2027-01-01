import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import type { VocabEntry } from "../data/types";
import {
  MAX_EXERCISE_DRAFT_LENGTH,
  normalizeTextsStudioState,
} from "../components/book/texts/texts-state-model";
import {
  LEGACY_TEXTS_PREFS_KEY,
  TEXTS_STUDIO_STORE_KEY,
  migrateLegacyTextsPrefs,
} from "../components/book/texts/texts-studio-store";
import {
  extractUniqueSpeakers,
  getSpeakerAlignmentIndex,
  isSpeakerRoleTurn,
} from "../components/book/texts/role-play-logic";
import { extractPassageTargetVocab } from "../components/book/texts/passage-vocab";
import { filterLessonTabs } from "../components/book/texts/use-scoped-text-lesson";
import { parseParagraphFragmentIndex } from "./cross-book-jump-resolvers";

const ROOT = process.cwd();
const readSrc = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");

test("Phase 5-1a: persistent texts studio store migration & reading-scoped exercise isolation", () => {
  const bag = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => bag.get(k) ?? null,
    setItem: (k: string, v: string) => { bag.set(k, v); },
  };

  bag.set(
    LEGACY_TEXTS_PREFS_KEY,
    JSON.stringify({ translationMode: "blur", fontScale: "large", rolePlaySpeaker: "second" }),
  );
  const migrated = migrateLegacyTextsPrefs(mockStorage);
  assert.ok(migrated);
  assert.equal(migrated.translationMode, "blur");
  assert.equal(migrated.fontScale, "large");
  assert.equal(migrated.rolePlaySpeaker, "second");
  assert.ok(bag.has(TEXTS_STUDIO_STORE_KEY));

  // Second run must NOT overwrite existing v2 data
  assert.equal(migrateLegacyTextsPrefs(mockStorage), null);

  const normalized = normalizeTextsStudioState({
    translationMode: "hidden",
    lastTabByBook: { "vision-1": "conversations", badBook: "invalid" },
    lastLessonByBook: { "vision-1": 3, "hill-1": -2 },
    completedTextIds: ["v1-r1", "v1-r1", " v1-c2 ", ""],
    exerciseByReadingId: {
      r1: { drafts: { 0: "a".repeat(MAX_EXERCISE_DRAFT_LENGTH + 40) }, grades: { 0: "correct" }, openMap: { 0: true } },
      r2: { drafts: { 0: "answer 2" }, grades: { 0: "review", 1: "invalid" }, openMap: {} },
    },
  });

  assert.equal(normalized.lastTabByBook["vision-1"], "conversations");
  assert.equal("badBook" in normalized.lastTabByBook, false);
  assert.equal(normalized.lastLessonByBook["vision-1"], 3);
  assert.equal("hill-1" in normalized.lastLessonByBook, false);
  assert.deepEqual(normalized.completedTextIds, ["v1-r1", "v1-c2"]);
  assert.equal(normalized.exerciseByReadingId.r1.drafts[0].length, MAX_EXERCISE_DRAFT_LENGTH);
  assert.equal(normalized.exerciseByReadingId.r2.drafts[0], "answer 2");
  assert.equal(normalized.exerciseByReadingId.r1.grades[0], "correct");
  assert.equal(normalized.exerciseByReadingId.r2.grades[0], "review");
  assert.equal(normalized.exerciseByReadingId.r2.grades[1], undefined);
});

test("Phase 5-1b: speaker-based role-play engine handles 2..N speakers and consecutive turns", () => {
  const lines = [
    { speaker: "Ali" },
    { speaker: "Ali" },
    { speaker: "Sara" },
    { speaker: "Reza" },
    { speaker: "sara" },
  ];
  const speakers = extractUniqueSpeakers(lines);
  assert.deepEqual(speakers, ["Ali", "Sara", "Reza"]);

  // Consecutive turns by the first speaker must both be Ali's turn (fixes old i % 2 bug)
  assert.equal(isSpeakerRoleTurn("Ali", "first", speakers), true);
  assert.equal(isSpeakerRoleTurn("Sara", "first", speakers), false);
  assert.equal(isSpeakerRoleTurn("Sara", "second", speakers), true);
  assert.equal(isSpeakerRoleTurn("Reza", "speaker:Reza", speakers), true);
  assert.equal(isSpeakerRoleTurn("Reza", "all", speakers), false);

  assert.equal(getSpeakerAlignmentIndex("Ali", speakers), 0);
  assert.equal(getSpeakerAlignmentIndex("sara", speakers), 1);
  assert.equal(getSpeakerAlignmentIndex("Reza", speakers), 2);
});

test("Phase 5-1c: morphology-aware passage vocab, instant lesson search & #pN jump parser", () => {
  const vocab: VocabEntry[] = [
    { word: "protect", meaning: "محافظت کردن", lesson: 1, lessonLabel: "درس ۱", pos: "v.", phonetic: "/prəˈtekt/" },
    { word: "look after", meaning: "مراقبت کردن", lesson: 1, lessonLabel: "درس ۱", pos: "phr." },
    { word: "habitat", meaning: "زیستگاه", lesson: 2, lessonLabel: "درس ۲", pos: "n." },
    { word: "planet", meaning: "سیاره", lesson: 1, lessonLabel: "درس ۱", pos: "n." },
  ];
  const res = extractPassageTargetVocab(
    ["We protected endangered animals and looked at their natural habitats. Always look after nature."],
    1,
    vocab,
  );
  assert.deepEqual(res.lessonVocabMatches.map((w) => w.word), ["protect", "look after"]);
  assert.deepEqual(res.otherBookVocabMatches.map((w) => w.word), ["habitat"]);
  assert.equal(res.totalMatchedCount, 3);

  const tabs = [
    { lesson: 1, label: "داستان ۱", searchHint: "The Clever Fox روباه باهوش" },
    { lesson: 3, label: "داستان ۳", searchHint: "Saving Nature حفاظت از طبیعت" },
  ];
  assert.deepEqual(filterLessonTabs(tabs, "۳").map((t) => t.lesson), [3]);
  assert.deepEqual(filterLessonTabs(tabs, "clever").map((t) => t.lesson), [1]);
  assert.deepEqual(filterLessonTabs(tabs, "طبیعت").map((t) => t.lesson), [3]);

  assert.equal(parseParagraphFragmentIndex("v1-r1#p3"), 3);
  assert.equal(parseParagraphFragmentIndex("v1-c2#l0"), 0);
  assert.equal(parseParagraphFragmentIndex("v1-r1#intro"), undefined);
});

test("Phase 5-1d: DS_CLEAN_ZERO, <= 200 raw lines ceiling, a11y/RTL & desktop contracts", () => {
  const textsDir = path.join(ROOT, "src/components/book/texts");
  const files = fs
    .readdirSync(textsDir)
    .filter((f) => f.endsWith(".ts") || f.endsWith(".tsx"))
    .map((f) => `src/components/book/texts/${f}`);
  files.push("src/components/book/texts-view.tsx");

  const forbidden = [/<Badge\b/, /\bSparkles\b/, /text-\[10/, /💡/, /border-dashed/];
  for (const rel of files) {
    const content = readSrc(rel);
    const rawLines = content.split("\n").length;
    assert.ok(rawLines <= 200, `${rel} exceeded 200 lines (${rawLines})`);
    for (const pattern of forbidden) {
      assert.equal(pattern.test(content), false, `${rel} violated DS_CLEAN_ZERO: ${pattern}`);
    }
  }

  const readingCard =
    readSrc("src/components/book/texts/reading-card.tsx") +
    readSrc("src/components/book/texts/story-magazine-scene.tsx");
  assert.ok(readingCard.includes("lg:grid-cols-2"));
  assert.ok(readingCard.includes("max-w-[65ch]"));
  assert.ok(readingCard.includes("key={reading.id}"));
  assert.ok(readingCard.includes("readingId={reading.id}"));
  assert.ok(readingCard.includes("data-paragraph-key"));

  const convCard = readSrc("src/components/book/texts/conversation-card.tsx");
  assert.ok(convCard.includes("max-w-[65ch]"));
  assert.ok(convCard.includes("markDailyTextRead"));
  assert.ok(convCard.includes("shouldPauseForUserTurn"));

  const convLine = readSrc("src/components/book/texts/conversation-line-item.tsx");
  assert.ok(convLine.includes('role={translationMode === "blur" ? "button" : undefined}'));
  assert.ok(convLine.includes("onKeyDown"));
  assert.ok(convLine.includes("aria-expanded"));

  const router = readSrc("src/components/book/shell/book-tab-router.tsx");
  assert.ok(router.includes("onNavigate={navigate}"));
});
