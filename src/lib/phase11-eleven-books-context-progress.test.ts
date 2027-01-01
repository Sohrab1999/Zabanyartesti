import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { BOOKS } from "@/data/books/registry";
import { ALL_BOOKS, collectStats } from "@/components/book/progress-card/canvas-painter";
import { getProgressCardFilename } from "@/components/book/progress-card-generator";
import { buildExportFilename } from "@/components/book/profile/backup-restore-panel";
import { gradedWave2Order, lookupSentencesInActiveBook } from "./word-in-context";
import { loadSentenceIndex } from "./word-in-context-loaders";
import { loadIndex } from "./cross-book-vocab-loaders";

function installLocalStorageShim(): Map<string, string> {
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
  return map;
}

describe("Phase 11 — 11-Book Progress Card, Context Loaders & Dynamic Export Audit", () => {
  it("1. ALL_BOOKS in canvas-painter includes all 11 books and collectStats sums ungraded books", () => {
    installLocalStorageShim();
    assert.equal(ALL_BOOKS.length, 11);
    for (const b of BOOKS) {
      assert.ok(ALL_BOOKS.includes(b.id), `Missing ${b.id} in ALL_BOOKS`);
    }

    globalThis.localStorage.setItem(
      "visionone:book:collocations:learned",
      JSON.stringify(["make a mistake", "do homework", "take a photo"]),
    );
    globalThis.localStorage.setItem(
      "visionone:book:hill-intro:learned",
      JSON.stringify(["castle", "journey"]),
    );
    globalThis.localStorage.setItem(
      "visionone:book:grade-7:learned",
      JSON.stringify(["hello", "teacher", "student", "school"]),
    );

    const stats = collectStats(100);
    assert.equal(stats.totalLearned, 9);
  });

  it("2. getProgressCardFilename and buildExportFilename generate dynamic book-aware filenames", () => {
    assert.equal(getProgressCardFilename("collocations"), "collocations-progress-card.png");
    assert.equal(getProgressCardFilename("hill-adv"), "hill-adv-progress-card.png");
    assert.equal(buildExportFilename("backup.json", "grade-9"), "grade-9-backup.json");
    assert.equal(buildExportFilename("attempts.csv", "hill-elem"), "hill-elem-attempts.csv");
    assert.equal(buildExportFilename("progress.csv", "vision-one"), "vision-one-progress.csv");
  });

  it("3. word-in-context Wave 2 order and loadSentenceIndex cover all 11 books with grammar & verbs", async () => {
    const wave2 = gradedWave2Order("vision-one");
    assert.equal(wave2.length, 10);
    assert.ok(wave2.includes("collocations"));
    assert.ok(wave2.includes("hill-intro"));
    assert.ok(wave2.includes("hill-adv"));

    for (const bookId of ["collocations", "hill-intro", "hill-elem", "hill-inter", "hill-adv"] as const) {
      const idx = await loadSentenceIndex(bookId);
      assert.ok(idx, `SentenceIndex failed to load for ${bookId}`);
      assert.ok(idx.sentences.length > 0, `Expected sentences in ${bookId}`);
      assert.ok(idx.verbReverse.size > 0, `Expected irregular verb reverse index in ${bookId}`);
    }

    const collRes = await lookupSentencesInActiveBook("collocations", "went");
    assert.equal(collRes.degraded, false);
  });

  it("4. cross-book-vocab-loaders populates enriched vocab, dictionary, and verbs for all 11 books", async () => {
    for (const meta of BOOKS) {
      const idx = await loadIndex(meta.id);
      assert.ok(idx, `LightIndex failed to load for ${meta.id}`);
      assert.ok(idx.vocab.size > 0, `Empty vocab index in ${meta.id}`);
      assert.ok(idx.dict.size > 0, `Empty dictionary index in ${meta.id}`);
      assert.ok(idx.verbByForm.size > 0, `Empty irregular verb index in ${meta.id}`);
    }
  });

  it("5. enforces strict <= 200 lines limit across all Phase 11 modified files", () => {
    const files = [
      "src/components/book/progress-card/canvas-painter.ts",
      "src/components/book/progress-card-generator.tsx",
      "src/components/book/profile/backup-restore-panel.tsx",
      "src/lib/word-in-context-loaders.ts",
      "src/lib/word-in-context.ts",
      "src/lib/cross-book-vocab-loaders.ts",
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
