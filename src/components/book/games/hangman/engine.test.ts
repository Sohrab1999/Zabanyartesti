import { describe, it } from "node:test";
import assert from "node:assert/strict";
import type { VocabEntry } from "@/data/types";
import {
  baseWord,
  calcHangmanStars,
  evaluateLetterGuess,
  filterCandidatesByLevel,
  hangmanKeyOf,
  maxWrongForLevel,
} from "./engine";

describe("hangman engine", () => {
  it("normalizes base words and generates uppercase SRS keys", () => {
    assert.equal(baseWord("dry (adj.)"), "dry");
    assert.equal(hangmanKeyOf({ word: "commit (a crime)" }), "COMMIT");
  });

  it("returns correct maxWrong lives per difficulty level", () => {
    assert.equal(maxWrongForLevel("easy"), 7);
    assert.equal(maxWrongForLevel("normal"), 6);
    assert.equal(maxWrongForLevel("hard"), 5);
  });

  it("filters candidate pool by average length on easy and hard levels", () => {
    const pool = [
      { word: "cat" },
      { word: "dog" },
      { word: "sun" },
      { word: "elephant" },
      { word: "hospital" },
      { word: "mountain" },
    ] as unknown as VocabEntry[];

    const easy = filterCandidatesByLevel(pool, 3, "easy");
    assert.ok(easy.every((w) => w.word.length <= 6));

    const hard = filterCandidatesByLevel(pool, 3, "hard");
    assert.ok(hard.every((w) => w.word.length >= 5));
  });

  it("evaluates letter guesses for hit, solve, and loss transitions", () => {
    const step1 = evaluateLetterGuess("APPLE", ["A", "P"], "P", 6);
    assert.equal(step1.hit, true);
    assert.equal(step1.solved, false);
    assert.equal(step1.livesLeft, 6);

    const solved = evaluateLetterGuess("APPLE", ["A", "P", "L", "E"], "E", 6);
    assert.equal(solved.solved, true);
    assert.equal(solved.lost, false);

    const lost = evaluateLetterGuess("CAT", ["X", "Y", "Z", "Q", "W"], "W", 5);
    assert.equal(lost.hit, false);
    assert.equal(lost.lost, true);
    assert.equal(lost.livesLeft, 0);
  });

  it("computes stars based on wins and losses", () => {
    assert.equal(calcHangmanStars(5, 0, 5), 3);
    assert.equal(calcHangmanStars(3, 2, 5), 2);
    assert.equal(calcHangmanStars(0, 5, 5), 1);
  });
});
