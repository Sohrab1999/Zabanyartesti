import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it } from "node:test";
import type { DictEntry } from "@/data/types";
import { parseDictGridPrefs } from "../dict-grid-prefs-store";
import { filterAndSortBookDictionaryAdvanced } from "./dictionary-filters";
import type { BookWordOccurrence } from "./types";
import {
  analyzeWordJourney,
  CURRICULUM_BOOK_ORDER,
  getBookCurriculumRank,
  isOverlapHighFrequencyExam,
  sortOccurrencesByJourney,
} from "./word-journey";

function occ(bookId: string, lessonLabel: string, meaningFa = "معنی"): BookWordOccurrence {
  return { bookId, bookTitle: bookId, gradeLabel: bookId, lessonLabel, meaningFa };
}

describe("Gen 4 Phase 3 · Step 3.1 — High-Frequency Exam Badge & 11-Book Word Journey", () => {
  it("orders all 11 books logically from Grade 7 → Grade 12 → Collocations → Steps Intro → Adv", () => {
    assert.equal(CURRICULUM_BOOK_ORDER.length, 11);
    for (let i = 1; i < CURRICULUM_BOOK_ORDER.length; i++) {
      assert.ok(
        getBookCurriculumRank(CURRICULUM_BOOK_ORDER[i - 1]!) < getBookCurriculumRank(CURRICULUM_BOOK_ORDER[i]!),
        `Curriculum rank must strictly increase at ${CURRICULUM_BOOK_ORDER[i]}`,
      );
    }

    const shuffled = [
      occ("hill-adv", "داستان ۵"),
      occ("vision-one", "درس ۲"),
      occ("grade-7", "درس ۴"),
      occ("hill-intro", "داستان ۱"),
      occ("grade-12", "درس ۱"),
      occ("collocations", "درس ۳"),
      occ("grade-7", "درس ۱"),
    ];
    const sorted = sortOccurrencesByJourney(shuffled);
    assert.deepEqual(
      sorted.map((o) => `${o.bookId}:${o.lessonLabel}`),
      [
        "grade-7:درس ۱",
        "grade-7:درس ۴",
        "vision-one:درس ۲",
        "grade-12:درس ۱",
        "collocations:درس ۳",
        "hill-intro:داستان ۱",
        "hill-adv:داستان ۵",
      ],
    );
  });

  it("classifies high-frequency exam words accurately (>=3 books OR >=2 school grades)", () => {
    const singleBook = analyzeWordJourney([occ("grade-7", "درس ۱"), occ("grade-7", "درس ۳")]);
    assert.equal(singleBook.isHighFrequencyExam, false);
    assert.equal(singleBook.examBadgeLabel, undefined);

    const twoGrades = analyzeWordJourney([occ("grade-12", "درس ۲"), occ("vision-one", "درس ۱")]);
    assert.equal(twoGrades.isHighFrequencyExam, true);
    assert.equal(twoGrades.schoolGradeCount, 2);
    assert.ok(twoGrades.examBadgeLabel?.includes("پرتکرار امتحانی"));
    assert.deepEqual(twoGrades.journeySteps.map((s) => s.bookId), ["vision-one", "grade-12"]);

    const threeSupplementBooks = analyzeWordJourney([
      occ("hill-adv", "داستان ۲"),
      occ("collocations", "درس ۱"),
      occ("hill-intro", "داستان ۴"),
    ]);
    assert.equal(threeSupplementBooks.isHighFrequencyExam, true);
    assert.equal(threeSupplementBooks.schoolGradeCount, 0);
    assert.ok(threeSupplementBooks.examBadgeLabel?.includes("پرتکرار امتحانی"));

    // Overlap classifier parity with analyzeWordJourney
    assert.equal(
      isOverlapHighFrequencyExam("vision-one", { norm: "protect", bookIds: ["grade-12"], prereqCount: 0, higherCount: 1, hasCollocation: false, hasStory: false, labels: [] }),
      true,
    );
    assert.equal(
      isOverlapHighFrequencyExam("hill-intro", { norm: "comb", bookIds: ["collocations"], prereqCount: 0, higherCount: 0, hasCollocation: true, hasStory: false, labels: [] }),
      false,
    );
  });

  it("filters book dictionary entries by examFreqOnly and parses legacy prefs cleanly", () => {
    const legacy = parseDictGridPrefs(JSON.stringify({ lesson: 2, pos: "noun", bilingualOnly: true }));
    assert.equal(legacy.examFreqOnly, false);
    assert.equal(legacy.bilingualOnly, true);

    const withExam = parseDictGridPrefs(JSON.stringify({ examFreqOnly: true }));
    assert.equal(withExam.examFreqOnly, true);

    const entries: DictEntry[] = [
      { word: "protect", phonetic: "", pos: "v.", definition: "keep safe", examples: [], lesson: 1, lessonLabel: "درس ۱" },
      { word: "aardvark", phonetic: "", pos: "n.", definition: "rare animal", examples: [], lesson: 1, lessonLabel: "درس ۱" },
    ];
    const filtered = filterAndSortBookDictionaryAdvanced(entries, {
      query: "", lesson: "all", pos: "all", sortBy: "lesson", cefr: "all",
      bilingualOnly: false, examFreqOnly: true, studyFilter: "all",
      isExamFrequent: (w) => w.toLowerCase() === "protect",
    });
    assert.deepEqual(filtered.map((e) => e.word), ["protect"]);
  });

  it("enforces strict file line ceilings, Zero-Pill discipline, and UI wiring across Step 3.1 modules", () => {
    const root = process.cwd();
    const limits: [string, number][] = [
      ["src/lib/dictionary/word-journey.ts", 200],
      ["src/lib/dictionary/dictionary-filters.ts", 200],
      ["src/lib/dict-grid-prefs-store.ts", 200],
      ["src/components/book/dictionary/word-journey-banner.tsx", 200],
      ["src/components/book/dictionary/word-book-badges.tsx", 140],
      ["src/components/book/dictionary/universal-entry-card.tsx", 180],
      ["src/components/book/dictionary/book-dict-filter-bar.tsx", 200],
      ["src/components/book/dictionary/book-dict-grid.tsx", 200],
    ];
    for (const [rel, maxLines] of limits) {
      const src = readFileSync(resolve(root, rel), "utf8");
      const lines = src.split("\n").length;
      assert.ok(lines <= maxLines, `${rel} exceeded ceiling (${lines} > ${maxLines})`);
      assert.equal(src.includes("rounded-full"), false, `${rel} must not contain rounded-full`);
    }

    const barSrc = readFileSync(resolve(root, "src/components/book/dictionary/book-dict-filter-bar.tsx"), "utf8");
    assert.ok(barSrc.includes("پرتکرار امتحانی") && barSrc.includes("onToggleExamFreq"));

    const badgesSrc = readFileSync(resolve(root, "src/components/book/dictionary/word-book-badges.tsx"), "utf8");
    assert.ok(badgesSrc.includes("analyzeWordJourney") && badgesSrc.includes("WordJourneyTrack"));
  });
});
