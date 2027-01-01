import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import type { BookMeta } from "@/data/books/types";
import type { VocabEntry } from "@/data/types";
import {
  classifyBookCategory,
  filterBookshelf,
  pickWordOfDayWithOffset,
  slicePreviewChapters,
} from "../components/book/home/home-bookshelf-helpers";

const ROOT = process.cwd();

function readFile(relPath: string): string {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

function lineCount(relPath: string): number {
  return readFile(relPath).split("\n").length;
}

const SAMPLE_BOOKS: BookMeta[] = [
  {
    id: "grade-7",
    title: "انگلیسی هفتم",
    gradeLabel: "پایه هفتم",
    author: "وزارت آموزش و پرورش",
    tagline: "واژگان و گرامر پایه هفتم",
    color: "emerald",
    emoji: "📗",
    available: true,
  },
  {
    id: "vision-one",
    title: "ویژن وان",
    gradeLabel: "پایه دهم",
    author: "تألیف و گردآوری",
    tagline: "کتاب وب تعاملی پایه دهم",
    color: "teal",
    emoji: "📘",
    available: true,
  },
  {
    id: "collocations",
    title: "۱۰۰۰ کالوکیشن کاربردی",
    gradeLabel: "سطح عمومی",
    author: "Espresso English",
    tagline: "ترکیب‌های واژگانی ضروری",
    color: "amber",
    emoji: "📙",
    available: true,
  },
];

const SAMPLE_VOCAB: VocabEntry[] = [
  { lesson: 1, lessonLabel: "درس اول", word: "protect", meaning: "محافظت کردن", example: "We must protect nature." },
  { lesson: 1, lessonLabel: "درس اول", word: "endangered", meaning: "در خطر انقراض", example: "Cheetahs are endangered." },
  { lesson: 2, lessonLabel: "درس دوم", word: "planet", meaning: "سیاره", example: "Earth is a blue planet." },
];

describe("Home Command Center & Bookshelf Studio Upgrade (Phases 1 to 4)", () => {
  it("Phase 1: classifyBookCategory & filterBookshelf accurately categorize and search books", () => {
    assert.equal(classifyBookCategory(SAMPLE_BOOKS[0]), "junior");
    assert.equal(classifyBookCategory(SAMPLE_BOOKS[1]), "senior");
    assert.equal(classifyBookCategory(SAMPLE_BOOKS[2]), "general");

    assert.equal(filterBookshelf(SAMPLE_BOOKS, "all", "").length, 3);
    assert.equal(filterBookshelf(SAMPLE_BOOKS, "junior", "").length, 1);
    assert.equal(filterBookshelf(SAMPLE_BOOKS, "senior", "").length, 1);
    assert.equal(filterBookshelf(SAMPLE_BOOKS, "general", "").length, 1);
    assert.equal(filterBookshelf(SAMPLE_BOOKS, "all", "کالوکیشن")[0]?.id, "collocations");
    assert.equal(filterBookshelf(SAMPLE_BOOKS, "junior", "کالوکیشن").length, 0);
  });

  it("Phase 1: pickWordOfDayWithOffset & slicePreviewChapters work deterministically", () => {
    const w0 = pickWordOfDayWithOffset(SAMPLE_VOCAB, 10, 0);
    const w1 = pickWordOfDayWithOffset(SAMPLE_VOCAB, 10, 1);
    const wWrap = pickWordOfDayWithOffset(SAMPLE_VOCAB, 10, 3);

    assert.equal(w0?.word, SAMPLE_VOCAB[10 % 3].word);
    assert.notEqual(w0?.word, w1?.word);
    assert.equal(w0?.word, wWrap?.word);
    assert.equal(pickWordOfDayWithOffset([], 10, 0), undefined);

    const chapters = [1, 2, 3, 4, 5, 6, 7, 8];
    const sliced = slicePreviewChapters(chapters, 5);
    assert.deepEqual(sliced.visible, [1, 2, 3, 4, 5]);
    assert.equal(sliced.hiddenCount, 3);
  });

  it("Phase 2 & 3: HomeView renders NextActionCard, Mistake card routes to notebook, Bookshelf filters books", () => {
    const homeView = readFile("src/components/book/home-view.tsx");
    const challenges = readFile("src/components/book/home/home-challenges-and-stats.tsx");
    const sections = readFile("src/components/book/home/home-progress-and-sections.tsx");
    const bookshelf = readFile("src/components/book/bookshelf-view.tsx");

    assert.ok(homeView.includes("<NextActionCard"), "HomeView must render NextActionCard");
    assert.ok(challenges.includes('onNavigate("notebook")'), "Mistake card must navigate directly to notebook");
    assert.ok(sections.includes("slicePreviewChapters(data.chapters, 5)"), "Chapters preview must be capped at 5");
    assert.ok(sections.includes("واژه بعدی"), "Word of the Day card must support cycling to next word");
    assert.ok(bookshelf.includes("filterBookshelf(books, category, query)"), "BookshelfView must filter by category and query");
    assert.ok(bookshelf.includes("ادامه مطالعه:"), "BookshelfView must show quick resume button for active book");
  });

  it("Phase 4: All created and modified files strictly obey the <= 200 line ceiling", () => {
    const files = [
      "src/components/book/home/home-bookshelf-helpers.ts",
      "src/components/book/home-view.tsx",
      "src/components/book/home/home-challenges-and-stats.tsx",
      "src/components/book/home/home-progress-and-sections.tsx",
      "src/components/book/bookshelf-view.tsx",
      "src/lib/home-bookshelf-upgrade.test.ts",
    ];
    for (const rel of files) {
      const lines = lineCount(rel);
      assert.ok(lines <= 200, `${rel} has ${lines} lines (strict ceiling is 200)`);
    }
  });
});
