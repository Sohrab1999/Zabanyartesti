import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { DictEntry, VocabEntry } from "@/data/types";
import { parseDictGridPrefs } from "../dict-grid-prefs-store";
import { parseVocabPrefs } from "../vocab-prefs-store";
import type { SrsItem } from "../srs-store";
import {
  buildBilingualWordSet,
  filterAndSortBookDictionaryAdvanced,
  suggestFuzzyBookMatches,
} from "./dictionary-filters";
import { computeVocabStatusCounts, queryVocabEntries } from "@/components/book/vocab/vocab-query-helpers";

const SAMPLE_DICT: DictEntry[] = [
  { word: "protect", phonetic: "/prəˈtekt/", pos: "v.", definition: "محافظت کردن", examples: ["Protect nature."], lesson: 1 },
  { word: "healthy", phonetic: "/ˈhelθi/", pos: "adj.", definition: "سالم و تندرست", examples: ["Eat healthy food."], lesson: 2 },
  { word: "book", phonetic: "/bʊk/", pos: "n.", definition: "کتاب خواندنی", examples: ["Read a book."], lesson: 1 },
];

const SAMPLE_VOCAB: VocabEntry[] = [
  { word: "protect", meaning: "محافظت کردن", pos: "v.", lesson: 1 },
  { word: "healthy", meaning: "سالم", pos: "adj.", lesson: 2 },
  { word: "danger", meaning: "خطر", pos: "n.", lesson: 1 },
];

const makeSrs = (over: Partial<SrsItem>): SrsItem => ({
  ease: 2.5, interval: 1, reps: 1, lapses: 0, streak: 1,
  dueAt: 1000, lastGrade: 2, box: 1, seen: 1, wrong: 0, ...over,
});

describe("فاز ۴ — فیلترهای پیشرفته، صف‌های هوشمند و جست‌وجوی فازی", () => {
  it("فیلتر ترکیبی دیکشنری (POS + CEFR + مثال دوزبانه + وضعیت مطالعه + فارسی نرمال‌شده)", () => {
    const bilingualWords = buildBilingualWordSet([
      {
        id: "r1", lesson: 1, title: "Wild", titleFa: "حیات وحش", source: "کتاب",
        paragraphs: [{ en: "We must keep protecting nature.", fa: "باید از طبیعت محافظت کنیم." }],
      },
    ]);
    assert.ok(bilingualWords.has("protect"));

    const cefrMap = new Map([["protect", "A2" as const], ["healthy", "A1" as const]]);
    const res = filterAndSortBookDictionaryAdvanced(SAMPLE_DICT, {
      query: "محافظت",
      lesson: "all",
      pos: "verb",
      sortBy: "lesson",
      cefr: "A2",
      bilingualOnly: true,
      studyFilter: "reviewing",
      cefrMap,
      bilingualWords,
      isReviewing: (w) => w === "protect",
    });
    assert.deepEqual(res.map((e) => e.word), ["protect"]);

    // جست‌وجوی فارسی با ک/ي عربی هم باید تطبیق داشته باشد
    const faNormHit = filterAndSortBookDictionaryAdvanced(SAMPLE_DICT, {
      query: "كتاب",
      lesson: "all",
      pos: "all",
      sortBy: "lesson",
      cefr: "all",
      bilingualOnly: false,
      studyFilter: "all",
    });
    assert.deepEqual(faNormHit.map((e) => e.word), ["book"]);
  });

  it("پیشنهاد املایی هوشمند برای غلط تایپی انگلیسی و جست‌وجوی نزدیک فارسی کار می‌کند", () => {
    const enFuzzy = suggestFuzzyBookMatches(SAMPLE_DICT, "protcet", 3);
    assert.ok(enFuzzy.includes("protect"));

    const faFuzzy = suggestFuzzyBookMatches(SAMPLE_DICT, "تندرست", 3);
    assert.ok(faFuzzy.includes("healthy"));
  });

  it("صف‌های هوشمند واژگان (مرور امروز، دارای یادداشت، سخت) و مرتب‌سازی انعطاف‌پذیر", () => {
    const now = 5000;
    const srsRecord: Record<string, SrsItem> = {
      protect: makeSrs({ dueAt: 3000, wrong: 1, lapses: 1, box: 1 }),
      healthy: makeSrs({ dueAt: 9000, wrong: 3, lapses: 3, box: 2 }),
    };
    const smart = {
      now,
      hasNote: (w: string) => w === "danger",
      getSrs: (w: string) => srsRecord[w],
    };

    const counts = computeVocabStatusCounts(SAMPLE_VOCAB, () => false, () => false, undefined, smart);
    assert.equal(counts.due, 1);
    assert.equal(counts.noted, 1);
    assert.equal(counts.hard, 2);

    const dueOnly = queryVocabEntries(SAMPLE_VOCAB, {
      query: "", statusFilter: "due", posFilter: "all", sortBy: "lesson",
      isLearned: () => false, hasStar: () => false, smart,
    });
    assert.deepEqual(dueOnly.map((w) => w.word), ["protect"]);

    const byDueSoon = queryVocabEntries(SAMPLE_VOCAB, {
      query: "", statusFilter: "all", posFilter: "all", sortBy: "due-soon",
      isLearned: () => false, hasStar: () => false, smart,
    });
    assert.deepEqual(byDueSoon.map((w) => w.word), ["protect", "healthy", "danger"]);

    const byMostErrors = queryVocabEntries(SAMPLE_VOCAB, {
      query: "", statusFilter: "all", posFilter: "all", sortBy: "most-errors",
      isLearned: () => false, hasStar: () => false, smart,
    });
    assert.deepEqual(byMostErrors.map((w) => w.word), ["healthy", "protect", "danger"]);
  });

  it("تنظیمات ذخیره‌شدهٔ فاز ۴ ایمن پارس می‌شوند و سقف خطوط فایل‌ها رعایت شده است", () => {
    const dp = parseDictGridPrefs(JSON.stringify({ cefr: "B1", bilingualOnly: true, studyFilter: "starred" }));
    assert.equal(dp.cefr, "B1");
    assert.equal(dp.bilingualOnly, true);
    assert.equal(dp.studyFilter, "starred");

    const vp = parseVocabPrefs(JSON.stringify({ statusFilter: "due", sortBy: "most-errors" }));
    assert.equal(vp.statusFilter, "due");
    assert.equal(vp.sortBy, "most-errors");

    const countLines = (path: string) => readFileSync(path, "utf8").split("\n").length - 1;
    assert.ok(countLines("src/components/book/dictionary/book-dict-grid.tsx") <= 200);
    assert.ok(countLines("src/components/book/dictionary/book-dict-filter-bar.tsx") <= 200);
    assert.ok(countLines("src/lib/dictionary/dictionary-filters.ts") <= 200);
    assert.ok(countLines("src/components/book/vocab-card-grid.tsx") <= 200);
    assert.ok(countLines("src/components/book/vocab/vocab-filter-bar.tsx") <= 200);
    assert.ok(countLines("src/components/book/vocab/vocab-query-helpers.ts") <= 200);
  });
});
