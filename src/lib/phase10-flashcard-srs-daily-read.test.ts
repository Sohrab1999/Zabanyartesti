import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { BOOKS, loadBookData } from "@/data/books/registry";
import { buildQueue, collectLeeches } from "@/components/book/review/review-engine";
import {
  computeDailyMissionState,
  hasReadTextToday,
  markDailyTextRead,
} from "@/components/book/home/daily-mission-logic";
import type { SrsItem } from "./srs-store";

function installWindowStorageShim() {
  const map = new Map<string, string>();
  const storage: Storage = {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, String(value));
    },
  };
  Object.defineProperty(globalThis, "localStorage", {
    value: storage,
    configurable: true,
    writable: true,
  });
  Object.defineProperty(globalThis, "window", {
    value: { localStorage: storage },
    configurable: true,
    writable: true,
  });
}

describe("Phase 10 — Flashcard/SRS IPA & Example Cards + Auto Daily Text Tracking Audit", () => {
  it("1. buildQueue and collectLeeches preserve phonetic and example fields from VocabEntry", async () => {
    const data = await loadBookData("vision-one");
    assert.ok(data);
    const words = data.vocab.all.slice(0, 15);
    const now = Date.now();

    const srs: Record<string, SrsItem> = {
      [words[0]!.word]: {
        box: 2,
        ease: 2.3,
        interval: 2,
        reps: 2,
        lapses: 5,
        streak: 1,
        dueAt: now - 10_000,
        lastGrade: 1,
        seen: 7,
        wrong: 5,
      },
    };

    const queue = buildQueue(srs, words, data.verbs.slice(0, 2), now, 10, 0);
    assert.ok(queue.length > 0);
    const wordCards = queue.filter((c) => c.kind === "word");
    assert.ok(wordCards.length > 0);
    for (const card of wordCards) {
      assert.ok(card.phonetic && card.phonetic.length >= 2, `Missing phonetic on card ${card.key}`);
      assert.ok(card.example && card.example.length >= 6, `Missing example on card ${card.key}`);
    }

    const leeches = collectLeeches(srs, words, data.verbs.slice(0, 2));
    assert.equal(leeches.length, 1);
    assert.equal(leeches[0]?.key, words[0]!.word);
    assert.ok(leeches[0]?.phonetic);
    assert.ok(leeches[0]?.example);
  });

  it("2. all 11 books supply phonetic and example on vocabulary cards used by FlashcardPlayDeck & ReviewPlaySection", async () => {
    for (const meta of BOOKS) {
      const data = await loadBookData(meta.id);
      assert.ok(data, `Book ${meta.id} failed to load`);
      const sample = data.vocab.all.slice(0, 10);
      assert.ok(sample.length > 0);
      for (const v of sample) {
        assert.ok(v.phonetic && v.phonetic.trim().length > 0, `Missing phonetic in ${meta.id}:${v.word}`);
        assert.ok(v.example && v.example.trim().length > 0, `Missing example in ${meta.id}:${v.word}`);
      }
    }
  });

  it("3. markDailyTextRead automatically marks Step 2 of DailyMissionStepper as completed per book", () => {
    installWindowStorageShim();
    assert.equal(hasReadTextToday("hill-intro", "2026-11-12"), false);

    markDailyTextRead("hill-intro", "2026-11-12");
    assert.equal(hasReadTextToday("hill-intro", "2026-11-12"), true);
    assert.equal(hasReadTextToday("collocations", "2026-11-12"), false);

    const mission = computeDailyMissionState({
      todayWordsCount: 5,
      srsDoneToday: 0,
      textReadToday: hasReadTextToday("hill-intro", "2026-11-12"),
      quizDoneToday: false,
    });
    assert.equal(mission.steps[0].done, true);
    assert.equal(mission.steps[1].done, true);
    assert.equal(mission.steps[2].done, false);
    assert.equal(mission.completedCount, 2);
  });

  it("4. enforces strict <= 200 lines limit across all Phase 10 modified files", () => {
    const files = [
      "src/components/book/flashcard/flashcard-play.tsx",
      "src/components/book/review/review-engine.ts",
      "src/components/book/review/review-play-done-view.tsx",
      "src/components/book/texts-view.tsx",
      "src/components/book/texts/reading-card.tsx",
      "src/components/book/chapter-view.tsx",
    ];
    for (const rel of files) {
      const content = readFileSync(join(process.cwd(), rel), "utf8");
      const lineCount = content.split("\n").length;
      assert.ok(
        lineCount <= 200,
        `Expected ${rel} to have <= 200 lines, got ${lineCount}`,
      );
    }
  });
});
