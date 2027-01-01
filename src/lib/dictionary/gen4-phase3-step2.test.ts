import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it } from "node:test";
import { BOOKS, loadRawBookData } from "@/data/books/registry";
import type { DictEntry, VocabEntry } from "@/data/types";
import { resolveBookDictionaryEntries } from "./book-dict-fallback";
import { formatLocalDateKey, pickDailyBookSpotlight } from "./daily-word-spotlight";

const SAMPLE_ENTRIES: DictEntry[] = [
  { word: "comb", phonetic: "/kəʊm/", pos: "v.", definition: "شانه زدن", examples: ["She combed her hair before leaving."], lesson: 1, lessonLabel: "درس ۱" },
  { word: "protect", phonetic: "/prəˈtekt/", pos: "v.", definition: "محافظت کردن", examples: ["We must protect the environment."], lesson: 1, lessonLabel: "درس ۱" },
  { word: "decision", phonetic: "/dɪˈsɪʒən/", pos: "n.", definition: "تصمیم", examples: ["Making a brave decision takes courage."], lesson: 2, lessonLabel: "درس ۲" },
];

const SAMPLE_VOCAB: VocabEntry[] = [
  { word: "comb", meaning: "شانه زدن", lesson: 1, lessonLabel: "درس ۱" },
  { word: "protect", meaning: "محافظت کردن", lesson: 1, lessonLabel: "درس ۱" },
  { word: "decision", meaning: "تصمیم", lesson: 2, lessonLabel: "درس ۲" },
];

describe("Gen 4 Phase 3 · Step 3.2 — Word & Collocation of the Day", () => {
  it("stays deterministic throughout the same calendar day and rotates cleanly on the next day", () => {
    const morning = pickDailyBookSpotlight({
      bookId: "vision-one",
      entries: SAMPLE_ENTRIES,
      vocab: SAMPLE_VOCAB,
      date: new Date(2026, 4, 10, 8, 15),
    });
    const night = pickDailyBookSpotlight({
      bookId: "vision-one",
      entries: SAMPLE_ENTRIES,
      vocab: SAMPLE_VOCAB,
      date: new Date(2026, 4, 10, 23, 55),
    });
    const nextDay = pickDailyBookSpotlight({
      bookId: "vision-one",
      entries: SAMPLE_ENTRIES,
      vocab: SAMPLE_VOCAB,
      date: new Date(2026, 4, 11, 9, 0),
    });

    assert.ok(morning && night && nextDay);
    assert.equal(formatLocalDateKey(new Date(2026, 4, 10, 8, 15)), "2026-05-10");
    assert.deepEqual(morning, night, "Spotlight must remain identical throughout the same day");
    assert.notEqual(morning.word, nextDay.word, "Spotlight must rotate to a different word the next day");
  });

  it("covers all 11 books with a valid daily word, Persian meaning, bilingual collocation, and next-day rotation", async () => {
    assert.equal(BOOKS.length, 11);
    for (const meta of BOOKS) {
      const raw = await loadRawBookData(meta.id);
      assert.ok(raw, `Book data missing for ${meta.id}`);
      const resolved = resolveBookDictionaryEntries(raw.dictionary, raw.vocab.all, raw.readings);

      const day1 = pickDailyBookSpotlight({
        bookId: meta.id,
        entries: resolved.entries,
        vocab: raw.vocab.all,
        bookData: raw,
        date: "2026-06-15",
      });
      const day2 = pickDailyBookSpotlight({
        bookId: meta.id,
        entries: resolved.entries,
        vocab: raw.vocab.all,
        bookData: raw,
        date: "2026-06-16",
      });

      assert.ok(day1 && day2, `Daily spotlight must resolve for ${meta.id}`);
      assert.ok(/[a-z]/i.test(day1.word), `${meta.id}: invalid word "${day1.word}"`);
      assert.ok(/[\u0600-\u06FF]/.test(day1.meaningFa), `${meta.id}: missing Persian meaningFa`);
      assert.ok(/[a-z]/i.test(day1.collocationEn), `${meta.id}: invalid collocationEn`);
      assert.ok(/[\u0600-\u06FF]/.test(day1.collocationFa), `${meta.id}: missing collocationFa`);
      assert.notEqual(day1.word.toLowerCase(), day2.word.toLowerCase(), `${meta.id}: expected daily rotation`);
    }
  });

  it("enforces file line ceilings, Zero-Pill discipline, and UI wiring for DailyWordSpotlightCard", () => {
    const root = process.cwd();
    const limits: [string, number][] = [
      ["src/lib/dictionary/daily-word-spotlight.ts", 200],
      ["src/components/book/dictionary/daily-word-spotlight-card.tsx", 200],
      ["src/components/book/dictionary/universal-entry-skeleton.tsx", 200],
      ["src/components/book/dictionary-view.tsx", 155],
    ];
    for (const [rel, maxLines] of limits) {
      const src = readFileSync(resolve(root, rel), "utf8");
      const lines = src.split("\n").length;
      assert.ok(lines <= maxLines, `${rel} exceeded ceiling (${lines} > ${maxLines})`);
      assert.equal(src.includes("rounded-full"), false, `${rel} must not contain rounded-full`);
    }

    const cardSrc = readFileSync(resolve(root, "src/components/book/dictionary/daily-word-spotlight-card.tsx"), "utf8");
    assert.ok(cardSrc.includes("مطالعهٔ کامل") && cardSrc.includes("SpeakButton"));

    const skelSrc = readFileSync(resolve(root, "src/components/book/dictionary/universal-entry-skeleton.tsx"), "utf8");
    assert.ok(skelSrc.includes("DailyWordSpotlightCard"));
  });
});
