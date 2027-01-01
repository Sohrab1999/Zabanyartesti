import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import type { IrregularVerb, VocabEntry } from "@/data/types";
import { gradeSrs, readSrsItems, restoreSrsState, type SrsItem } from "@/lib/srs-store";
import {
  FLASHCARD_IMAGE_MODE_KEY,
  LEGACY_FLASHCARD_IMAGE_MODE_KEY,
  resolveFlashcardImageMode,
  type StorageLike,
} from "@/components/book/flashcard/flashcard-illustration-toggle";
import { sanitizeFlashcardPrefs } from "@/components/book/flashcard/flashcard-prefs";
import {
  isEditableTarget,
  MAX_REQUEUE_PER_CARD,
  scheduleRequeueCard,
  summarizeSessionOutcome,
  vocabToStudyCard,
  type UnifiedStudyCard,
} from "@/components/book/flashcard/srs-session-engine";
import { evaluateFlashcardSpelling } from "@/components/book/flashcard/srs-spelling-check";
import {
  countBookDueSrs,
  filterReviewScope,
  summarizeBookSrsBoxes,
} from "@/components/book/review/review-engine";

const ROOT = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");

function listTsFiles(relDir: string): string[] {
  return fs
    .readdirSync(path.join(ROOT, relDir))
    .filter((f) => /\.(ts|tsx)$/.test(f) && !f.endsWith(".test.ts"))
    .map((f) => path.join(relDir, f));
}

function createMemoryStorage(initial: Record<string, string> = {}): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>(Object.entries(initial));
  return {
    data,
    getItem: (k: string) => (data.has(k) ? data.get(k)! : null),
    setItem: (k: string, v: string) => { data.set(k, v); },
    removeItem: (k: string) => { data.delete(k); },
  };
}

function makeCard(key: string): UnifiedStudyCard {
  return vocabToStudyCard({ word: key, meaning: `معنی ${key}`, lesson: 1, lessonLabel: "درس ۱" });
}

describe("SRS Studio v2 — Phase 5 Comprehensive End-to-End Audit", () => {
  it("1. restoreSrsState performs real SM-2 Undo (restores prior state and deletes newly created keys)", () => {
    const store = createMemoryStorage();
    const g = globalThis as Record<string, unknown>;
    const prevWin = g.window;
    const prevLs = g.localStorage;
    g.window = { localStorage: store, addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true };
    g.localStorage = store;
    try {
      const key = "v2_audit_undo_word";
      assert.equal(readSrsItems()[key], undefined);
      gradeSrs(key, 2);
      assert.equal(readSrsItems()[key]?.reps, 1);
      restoreSrsState(key, undefined);
      assert.equal(readSrsItems()[key], undefined);

      gradeSrs(key, 2);
      const snapshot: SrsItem = { ...readSrsItems()[key]! };
      gradeSrs(key, 0);
      assert.equal(readSrsItems()[key]?.lapses, 1);
      restoreSrsState(key, snapshot);
      assert.deepEqual(readSrsItems()[key], snapshot);
    } finally {
      g.window = prevWin;
      g.localStorage = prevLs;
    }
  });

  it("2. countBookDueSrs ignores orphaned keys, filterReviewScope isolates lessons/verbs, and summarizeBookSrsBoxes fills 6 buckets", () => {
    const now = 1_700_000_000_000;
    const words: VocabEntry[] = [
      { word: "alpha", meaning: "آلفا", lesson: 1, lessonLabel: "درس ۱" },
      { word: "beta", meaning: "بتا", lesson: 2, lessonLabel: "درس ۲" },
    ];
    const verbs: IrregularVerb[] = [{ base: "go", past: "went", participle: "gone", meaning: "رفتن" }];
    const srs: Record<string, SrsItem> = {
      alpha: { reps: 2, interval: 3, ease: 2.5, dueAt: now - 1000, lapses: 0, box: 2, seen: 2, wrong: 0, streak: 2, lastGrade: 2 },
      "v:go": { reps: 1, interval: 1, ease: 2.5, dueAt: now - 500, lapses: 0, box: 1, seen: 1, wrong: 0, streak: 1, lastGrade: 2 },
      __orphaned_deleted_word__: { reps: 3, interval: 5, ease: 2.5, dueAt: now - 9999, lapses: 0, box: 3, seen: 3, wrong: 0, streak: 3, lastGrade: 2 },
    };

    const allCounts = countBookDueSrs(srs, words, verbs, now);
    assert.equal(allCounts.dueCount, 2);
    assert.equal(allCounts.inCycle, 2);

    const l1 = filterReviewScope(words, verbs, 1);
    assert.equal(countBookDueSrs(srs, l1.words, l1.verbs, now).dueCount, 1);

    const boxes = summarizeBookSrsBoxes(srs, words);
    assert.equal(boxes.length, 6);
    assert.equal(boxes[0]?.count, 1);
    assert.equal(boxes[2]?.count, 1);
  });

  it("3. scheduleRequeueCard caps repetitions at 2 and summarizeSessionOutcome excludes skipped cards", () => {
    const base = ["a", "b", "c", "d", "e", "f"].map(makeCard);
    const first = scheduleRequeueCard(base, 0, base[0]!, 0);
    assert.equal(first.requeued, true);
    const firstIdx = first.queue.findIndex((c, i) => i > 0 && c.key === "a");
    assert.ok(firstIdx >= 3 && firstIdx <= 5);

    const second = scheduleRequeueCard(first.queue, firstIdx, first.queue[firstIdx]!, 0);
    assert.equal(second.requeued, true);
    const secondIdx = second.queue.findIndex((c, i) => i > firstIdx && c.key === "a");
    assert.equal(second.queue[secondIdx]?.requeueCount, MAX_REQUEUE_PER_CARD);

    const third = scheduleRequeueCard(second.queue, secondIdx, second.queue[secondIdx]!, 0);
    assert.equal(third.requeued, false);
    assert.equal(third.queue.filter((c) => c.key === "a" && c.isRequeue).length, MAX_REQUEUE_PER_CARD);

    const outcome = summarizeSessionOutcome(base, { 0: 2, 1: 0 });
    assert.equal(outcome.gradedCount, 2);
    assert.equal(outcome.correctCount, 1);
    assert.equal(outcome.skippedCount, 4);
    assert.equal(outcome.accuracyPct, 50);
    assert.equal(outcome.missedCards.length, 1);
  });

  it("4. evaluateFlashcardSpelling, image-mode key migration, typingInReverse pref, and input shortcut guard work accurately", () => {
    assert.equal(evaluateFlashcardSpelling("  GET up ", "get up (v.)").status, "exact");
    assert.equal(evaluateFlashcardSpelling("colour", "color / colour").suggestedGrade, 2);
    assert.equal(evaluateFlashcardSpelling("enviroment", "environment").status, "close");
    assert.equal(evaluateFlashcardSpelling("enviroment", "environment").suggestedGrade, 1);
    assert.equal(evaluateFlashcardSpelling("wrongword", "environment").status, "wrong");
    assert.equal(evaluateFlashcardSpelling("", "forest").suggestedGrade, 0);

    const storage = createMemoryStorage({ [LEGACY_FLASHCARD_IMAGE_MODE_KEY]: "both" });
    assert.equal(resolveFlashcardImageMode(storage), "both");
    assert.equal(storage.data.get(FLASHCARD_IMAGE_MODE_KEY), "both");
    assert.equal(storage.data.has(LEGACY_FLASHCARD_IMAGE_MODE_KEY), false);

    assert.equal(sanitizeFlashcardPrefs(undefined).typingInReverse, false);
    assert.equal(sanitizeFlashcardPrefs({ typingInReverse: true }).typingInReverse, true);
    assert.equal(isEditableTarget({ tagName: "INPUT" } as unknown as EventTarget), true);
    assert.equal(isEditableTarget({ tagName: "DIV" } as unknown as EventTarget), false);
  });

  it("5. Architecture audit: <=200 lines across review/, flashcard/, and srs-*.ts + Zero-Pill & >=11px in UI", () => {
    const uiFiles = [
      ...listTsFiles("src/components/book/review"),
      ...listTsFiles("src/components/book/flashcard"),
      "src/components/book/review-view.tsx",
      "src/components/book/flashcard-view.tsx",
      "src/components/book/srs-stats-section.tsx",
    ];
    const srsLibFiles = fs
      .readdirSync(path.join(ROOT, "src/lib"))
      .filter((f) => /^srs-.*\.(ts|tsx)$/.test(f) && !f.endsWith(".test.ts"))
      .map((f) => path.join("src/lib", f));

    const oversized: string[] = [];
    for (const rel of [...uiFiles, ...srsLibFiles]) {
      const lines = read(rel).split("\n").length;
      if (lines > 200) oversized.push(`${rel}: ${lines} lines`);
    }
    assert.deepEqual(oversized, [], `Files exceeding 200 lines:\n${oversized.join("\n")}`);

    const dsViolations: string[] = [];
    for (const rel of uiFiles) {
      const src = read(rel);
      if (/@\/components\/ui\/badge/.test(src)) dsViolations.push(`${rel}: static Badge import`);
      const sub11 = src.match(/text-\[(?:8|9|10)(?:\.\d+)?px\]/g);
      if (sub11) dsViolations.push(`${rel}: sub-11px ${sub11.join(",")}`);
    }
    assert.deepEqual(dsViolations, [], `Design system violations:\n${dsViolations.join("\n")}`);
  });
});
