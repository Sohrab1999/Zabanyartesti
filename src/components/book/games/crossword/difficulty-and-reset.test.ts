import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import type { Candidate, CrosswordPuzzle } from "./grid-math";
import { DIFFICULTY_RULES, getDifficultyRules } from "./types";
import { prioritizeCandidatesByLength, selectFocusedCandidates } from "./crossword-pool";
import { createInitialRoundState, crosswordRoundReducer } from "./use-crossword-round-state";

function makeMiniPuzzle(): CrosswordPuzzle {
  return {
    rows: 2, cols: 3,
    grid: [
      [{ letter: "C", num: 1 }, { letter: "A", num: null }, { letter: "T", num: null }],
      [{ letter: "", num: null }, { letter: "", num: null }, { letter: "", num: null }],
    ],
    placements: [
      { id: 0, num: 1, dir: "across", row: 0, col: 0, word: "CAT", raw: "cat", meaning: "گربه" },
    ],
  };
}

describe("TASK-008: unified book-switch reset and <170 line architecture ceiling", () => {
  it("resets dailySeed, puzzle, inputs, solved, hints, and dialogs cleanly on RESET_FOR_BOOK", () => {
    const initial = createInitialRoundState("vision-one");
    const playing = crosswordRoundReducer(initial, {
      type: "START_ROUND",
      puzzle: makeMiniPuzzle(),
      dailySeed: "vision-one:crossword:all:6:2026-12-03",
      cursor: [0, 0],
      dir: "across",
      liveMsg: "جدول روزانهٔ امروز آماده شد",
    });
    const dirty = crosswordRoundReducer(
      crosswordRoundReducer(playing, { type: "SET_FIELD", key: "hints", value: 2 }),
      { type: "SET_FIELD", key: "exitAsk", value: true },
    );
    assert.equal(dirty.phase, "playing");
    assert.ok(dirty.dailySeed);

    const switched = crosswordRoundReducer(dirty, { type: "RESET_FOR_BOOK", bookId: "vision-two" });
    assert.equal(switched.scopedBookId, "vision-two");
    assert.equal(switched.phase, "setup");
    assert.equal(switched.dailySeed, null);
    assert.equal(switched.puzzle, null);
    assert.deepEqual(switched.inputs, {});
    assert.equal(switched.solved.size, 0);
    assert.equal(switched.hints, 0);
    assert.equal(switched.exitAsk, false);
    assert.equal(switched.liveMsg, "");
  });

  it("enforces <170 lines on every TypeScript/TSX file in crossword/ and full book-switch cleanup", () => {
    const dir = path.resolve("src/components/book/games/crossword");
    const files = fs.readdirSync(dir).filter((f) => f.endsWith(".ts") || f.endsWith(".tsx"));
    const offenders: string[] = [];
    for (const file of files) {
      const lines = fs.readFileSync(path.join(dir, file), "utf8").split("\n").length - 1;
      if (lines >= 170) offenders.push(`${file}:${lines}`);
    }
    assert.deepEqual(offenders, [], `Files >= 170 lines found: ${offenders.join(", ")}`);

    const gameSrc = fs.readFileSync(path.join(dir, "use-crossword-game.ts"), "utf8");
    const actionsSrc = fs.readFileSync(path.join(dir, "use-crossword-actions.ts"), "utf8");
    assert.match(gameSrc, /hintRef\.current\.reset\(\)/);
    assert.match(gameSrc, /timerResetRef\.current\(0\)/);
    assert.match(gameSrc, /resumeRef\.current\(\)/);
    assert.match(actionsSrc, /if\s*\(scopedBook\s*!==\s*bookId\)/);
  });
});

describe("TASK-009: meaningful easy / normal / hard difficulty rules", () => {
  it("defines distinct rules for easy, normal, and hard levels", () => {
    const easy = getDifficultyRules("easy");
    const normal = getDifficultyRules("normal");
    const hard = getDifficultyRules("hard");

    assert.equal(easy.showIllustration, true);
    assert.equal(easy.maxHints, null);
    assert.equal(easy.lengthPreference, "short");

    assert.equal(normal.showIllustration, true);
    assert.equal(normal.maxHints, 3);
    assert.equal(normal.lengthPreference, "balanced");

    assert.equal(hard.showIllustration, false);
    assert.equal(hard.maxHints, 1);
    assert.equal(hard.lengthPreference, "long");

    assert.notEqual(DIFFICULTY_RULES.easy.summaryFa, DIFFICULTY_RULES.normal.summaryFa);
    assert.notEqual(DIFFICULTY_RULES.normal.summaryFa, DIFFICULTY_RULES.hard.summaryFa);
  });

  it("prioritizes shorter words for easy and longer words for hard while preserving daily determinism", () => {
    const pool: Candidate[] = [
      { word: "TRANSLATE", raw: "translate", meaning: "ترجمه کردن" },
      { word: "CAT", raw: "cat", meaning: "گربه" },
      { word: "PLANET", raw: "planet", meaning: "سیاره" },
      { word: "DANGEROUS", raw: "dangerous", meaning: "خطرناک" },
      { word: "SUN", raw: "sun", meaning: "خورشید" },
      { word: "NATURE", raw: "nature", meaning: "طبیعت" },
    ];
    const identityPicker = <T,>(items: T[], n: number) => items.slice(0, n);

    const shortFirst = prioritizeCandidatesByLength(pool, "short");
    assert.equal(shortFirst[0]?.word.length, 3);
    assert.equal(shortFirst[shortFirst.length - 1]?.word.length, 9);

    const longFirst = prioritizeCandidatesByLength(pool, "long");
    assert.equal(longFirst[0]?.word.length, 9);
    assert.equal(longFirst[longFirst.length - 1]?.word.length, 3);

    const focusedHard = selectFocusedCandidates(pool, 6, undefined, identityPicker, "long");
    assert.equal(focusedHard[0]?.word.length, 9);

    const dailyA = selectFocusedCandidates(pool, 6, "seed-1", identityPicker, "short");
    const dailyB = selectFocusedCandidates(pool, 6, "seed-1", identityPicker, "long");
    assert.deepEqual(dailyA.map((c) => c.word), dailyB.map((c) => c.word));
  });
});
