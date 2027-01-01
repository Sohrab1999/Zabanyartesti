import { describe, it } from "node:test";
import assert from "node:assert/strict";
import type { VocabEntry } from "../data/types";
import {
  extractMissedDeck,
  pickSession,
  summarizeGrades,
  type GradesByIndex,
} from "../components/book/flashcard/flashcard-session";
import {
  sanitizeFlashcardPrefs,
  shouldAutoSpeakCard,
} from "../components/book/flashcard/flashcard-prefs";

describe("Flashcard & SRS Review Upgrade - Phase 1 to 4 Verification", () => {
  it("summarizeGrades computes exact counts and prevents double-counting when re-grading previous indices", () => {
    let grades: GradesByIndex = { 0: 2, 1: 0, 2: 1 };
    let summary = summarizeGrades(grades);
    assert.equal(summary.known, 1);
    assert.equal(summary.hard, 1);
    assert.equal(summary.review, 1);
    assert.deepEqual(summary.missedIndices, [1, 2]);

    grades = { ...grades, 1: 2 };
    summary = summarizeGrades(grades);
    assert.equal(summary.known, 2);
    assert.equal(summary.hard, 1);
    assert.equal(summary.review, 0);
    assert.equal(summary.known + summary.hard + summary.review, 3);
    assert.deepEqual(summary.missedIndices, [2]);
  });

  it("extractMissedDeck returns only cards graded 0 (Again) or 1 (Hard) in original deck order", () => {
    const deck = [
      { word: "ability" },
      { word: "access" },
      { word: "across" },
      { word: "action" },
    ];
    const grades: GradesByIndex = {
      0: 2,
      1: 0,
      2: 2,
      3: 1,
    };
    const missed = extractMissedDeck(deck, grades);
    assert.equal(missed.length, 2);
    assert.deepEqual(
      missed.map((c) => c.word),
      ["access", "action"],
    );
  });

  it("pickSession respects custom sessionSize (12, 20, 35) without duplicates", () => {
    const pool: VocabEntry[] = Array.from({ length: 40 }, (_, i) => ({
      word: `word-${i}`,
      meaning: `معنی ${i}`,
      lesson: 1,
      lessonLabel: "درس ۱",
      grade: 11,
    }));
    const deck12 = pickSession(pool, new Set(), {}, 12);
    const deck20 = pickSession(pool, new Set(), {}, 20);
    const deck35 = pickSession(pool, new Set(), {}, 35);

    assert.equal(deck12.length, 12);
    assert.equal(deck20.length, 20);
    assert.equal(deck35.length, 35);
    assert.equal(new Set(deck35.map((w) => w.word)).size, 35);
  });

  it("sanitizeFlashcardPrefs and shouldAutoSpeakCard prevent spoiling answer in FA->EN reverse mode", () => {
    const prefs = sanitizeFlashcardPrefs({
      autoSpeak: true,
      sessionSize: 20,
      cardDirection: "fa-en",
    });
    assert.equal(prefs.autoSpeak, true);
    assert.equal(prefs.sessionSize, 20);
    assert.equal(prefs.cardDirection, "fa-en");

    // In EN->FA mode, autoSpeak triggers on front (!flipped) and not on back (flipped)
    assert.equal(shouldAutoSpeakCard(true, "en-fa", false), true);
    assert.equal(shouldAutoSpeakCard(true, "en-fa", true), false);

    // In FA->EN reverse mode, autoSpeak must NOT trigger on front (!flipped), only on back (flipped)
    assert.equal(shouldAutoSpeakCard(true, "fa-en", false), false);
    assert.equal(shouldAutoSpeakCard(true, "fa-en", true), true);
  });
});
