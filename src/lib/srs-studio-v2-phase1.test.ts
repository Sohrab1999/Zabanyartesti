import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import type { IrregularVerb, VocabEntry } from "@/data/types";
import { countBookDueSrs, summarizeBookSrsBoxes } from "@/components/book/review/review-engine";
import {
  FLASHCARD_IMAGE_MODE_KEY,
  LEGACY_FLASHCARD_IMAGE_MODE_KEY,
  resolveFlashcardImageMode,
  type StorageLike,
} from "@/components/book/flashcard/flashcard-illustration-toggle";
import {
  isEditableTarget,
  MAX_REQUEUE_PER_CARD,
  scheduleRequeueCard,
  summarizeSessionOutcome,
  vocabToStudyCard,
  type UnifiedStudyCard,
} from "@/components/book/flashcard/srs-session-engine";
import { gradeSrs, readSrsItems, restoreSrsState, type SrsItem } from "@/lib/srs-store";

function createMemoryStorage(initial: Record<string, string> = {}): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>(Object.entries(initial));
  return {
    data,
    getItem: (k: string) => (data.has(k) ? data.get(k)! : null),
    setItem: (k: string, v: string) => { data.set(k, v); },
    removeItem: (k: string) => { data.delete(k); },
  };
}

function makeItem(partial: Partial<SrsItem> = {}): SrsItem {
  return {
    ease: 2.5, interval: 3, reps: 2, lapses: 0, streak: 2,
    dueAt: 1_700_000_000_000, lastGrade: 2, box: 2, seen: 2, wrong: 0,
    ...partial,
  };
}

describe("SRS Studio v2 — Phase 1: Foundation, Data Integrity & Unified Session Engine", () => {
  it("restoreSrsState restores exact previous SM-2 state and deletes newly created keys on Undo", () => {
    const store = createMemoryStorage();
    const prevWin = (globalThis as Record<string, unknown>).window;
    const prevLs = (globalThis as Record<string, unknown>).localStorage;
    (globalThis as Record<string, unknown>).window = {
      localStorage: store,
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => true,
    };
    (globalThis as Record<string, unknown>).localStorage = store;
    try {
      const freshKey = "phase1_undo_fresh_word";
      assert.equal(readSrsItems()[freshKey], undefined);
      gradeSrs(freshKey, 2);
      assert.equal(readSrsItems()[freshKey]?.reps, 1);

      restoreSrsState(freshKey, undefined);
      assert.equal(readSrsItems()[freshKey], undefined);

      gradeSrs(freshKey, 2);
      const beforeSecond = { ...readSrsItems()[freshKey]! };
      gradeSrs(freshKey, 0);
      assert.equal(readSrsItems()[freshKey]?.lapses, 1);

      restoreSrsState(freshKey, beforeSecond);
      const restored = readSrsItems()[freshKey];
      assert.equal(restored?.reps, beforeSecond.reps);
      assert.equal(restored?.lapses, 0);
      assert.equal(restored?.interval, beforeSecond.interval);
    } finally {
      (globalThis as Record<string, unknown>).window = prevWin;
      (globalThis as Record<string, unknown>).localStorage = prevLs;
    }
  });

  it("countBookDueSrs ignores orphaned SRS keys and summarizeBookSrsBoxes computes 6 boxes accurately", () => {
    const now = 1_700_000_000_000;
    const words: VocabEntry[] = [
      { word: "wildlife", meaning: "حیات وحش", lesson: 1, lessonLabel: "درس ۱" },
      { word: "nature", meaning: "طبیعت", lesson: 1, lessonLabel: "درس ۱" },
      { word: "planet", meaning: "سیاره", lesson: 2, lessonLabel: "درس ۲" },
    ];
    const verbs: IrregularVerb[] = [
      { base: "write", past: "wrote", participle: "written", meaning: "نوشتن" },
    ];
    const srs: Record<string, SrsItem> = {
      wildlife: makeItem({ reps: 2, interval: 1, dueAt: now - 5_000 }),
      nature: makeItem({ reps: 4, interval: 30, dueAt: now + 86_400_000 }),
      "v:write": makeItem({ reps: 1, interval: 0.5, dueAt: now - 1_000 }),
      orphaned_deleted_word: makeItem({ reps: 5, interval: 1, dueAt: now - 99_000 }),
      "v:orphaned_verb": makeItem({ reps: 3, interval: 1, dueAt: now - 50_000 }),
    };

    const counts = countBookDueSrs(srs, words, verbs, now);
    assert.equal(counts.dueWords, 1);
    assert.equal(counts.dueVerbs, 1);
    assert.equal(counts.dueCount, 2);
    assert.equal(counts.inCycle, 3);

    const boxes = summarizeBookSrsBoxes(srs, words);
    assert.equal(boxes.length, 6);
    assert.equal(boxes[0]?.count, 1); // planet (unseen)
    assert.equal(boxes[1]?.count, 1); // wildlife (interval 1 -> box 1)
    assert.equal(boxes[5]?.count, 1); // nature (interval 30 -> box 5)
  });

  it("resolveFlashcardImageMode migrates legacy v1.flashcard.imageMode to canonical visionone: key", () => {
    const legacyStorage = createMemoryStorage({ [LEGACY_FLASHCARD_IMAGE_MODE_KEY]: "both" });
    const mode = resolveFlashcardImageMode(legacyStorage);
    assert.equal(mode, "both");
    assert.equal(legacyStorage.data.get(FLASHCARD_IMAGE_MODE_KEY), "both");
    assert.equal(legacyStorage.data.has(LEGACY_FLASHCARD_IMAGE_MODE_KEY), false);

    const canonicalStorage = createMemoryStorage({
      [FLASHCARD_IMAGE_MODE_KEY]: "off",
      [LEGACY_FLASHCARD_IMAGE_MODE_KEY]: "both",
    });
    assert.equal(resolveFlashcardImageMode(canonicalStorage), "off");
  });

  it("scheduleRequeueCard inserts missed card 3-5 slots ahead and caps repetitions at MAX_REQUEUE_PER_CARD", () => {
    const cards: UnifiedStudyCard[] = Array.from({ length: 8 }, (_, i) =>
      vocabToStudyCard({ word: `word${i}`, meaning: `معنی ${i}`, lesson: 1, lessonLabel: "درس ۱" }),
    );
    const notRequeued = scheduleRequeueCard(cards, 0, cards[0]!, 2);
    assert.equal(notRequeued.requeued, false);
    assert.equal(notRequeued.queue.length, 8);

    const first = scheduleRequeueCard(cards, 0, cards[0]!, 0);
    assert.equal(first.requeued, true);
    assert.equal(first.queue.length, 9);
    assert.equal(first.queue[4]?.key, "word0");
    assert.equal(first.queue[4]?.isRequeue, true);
    assert.equal(first.queue[4]?.requeueCount, 1);

    const second = scheduleRequeueCard(first.queue, 4, first.queue[4]!, 0);
    assert.equal(second.requeued, true);
    assert.equal(second.queue[8]?.requeueCount, MAX_REQUEUE_PER_CARD);

    const third = scheduleRequeueCard(second.queue, 8, second.queue[8]!, 0);
    assert.equal(third.requeued, false);
    assert.equal(third.queue.length, second.queue.length);
  });

  it("summarizeSessionOutcome excludes skipped cards from accuracy/correctCount and avoids fake 100% scores", () => {
    const cards: UnifiedStudyCard[] = Array.from({ length: 5 }, (_, i) =>
      vocabToStudyCard({ word: `w${i}`, meaning: `م${i}`, lesson: 1, lessonLabel: "درس ۱" }),
    );
    // User skips indices 0..3 via ArrowLeft and only answers index 4 with "again" (0)
    const skippedRes = summarizeSessionOutcome(cards, { 4: 0 });
    assert.equal(skippedRes.originalCount, 5);
    assert.equal(skippedRes.gradedCount, 1);
    assert.equal(skippedRes.skippedCount, 4);
    assert.equal(skippedRes.correctCount, 0);
    assert.equal(skippedRes.accuracyPct, 0);
    assert.equal(skippedRes.missedCards.length, 1);

    // User grades 0 and 1 as known/hard, skips 2..4 -> gradedCount=2, correctCount=2, skipped=3
    const partialRes = summarizeSessionOutcome(cards, { 0: 2, 1: 1 });
    assert.equal(partialRes.gradedCount, 2);
    assert.equal(partialRes.correctCount, 2);
    assert.equal(partialRes.skippedCount, 3);
    assert.equal(partialRes.missedCards.length, 1); // hard card tracked for optional review
  });

  it("isEditableTarget guards INPUT, TEXTAREA, SELECT, and contentEditable elements", () => {
    assert.equal(isEditableTarget({ tagName: "INPUT" } as unknown as EventTarget), true);
    assert.equal(isEditableTarget({ tagName: "textarea" } as unknown as EventTarget), true);
    assert.equal(isEditableTarget({ tagName: "SELECT" } as unknown as EventTarget), true);
    assert.equal(isEditableTarget({ tagName: "DIV", isContentEditable: true } as unknown as EventTarget), true);
    assert.equal(isEditableTarget({ tagName: "BUTTON", isContentEditable: false } as unknown as EventTarget), false);
    assert.equal(isEditableTarget(null), false);
  });

  it("enforces <= 200 line architectural ceiling on all Phase 1 created/modified files", () => {
    const files = [
      "src/lib/srs-store.ts",
      "src/components/book/review/review-metrics.ts",
      "src/components/book/review/review-engine.ts",
      "src/components/book/flashcard/flashcard-illustration-toggle.tsx",
      "src/components/book/flashcard/srs-session-engine.ts",
      "src/components/book/flashcard/use-srs-card-keys.ts",
      "src/components/book/flashcard/use-srs-card-session.ts",
      "src/lib/srs-studio-v2-phase1.test.ts",
    ];
    for (const rel of files) {
      const lines = fs.readFileSync(path.join(process.cwd(), rel), "utf8").split("\n").length;
      assert.ok(lines <= 200, `${rel} exceeded 200 lines (${lines})`);
    }
  });
});
