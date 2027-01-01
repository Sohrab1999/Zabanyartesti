import { describe, it } from "node:test";
import assert from "node:assert/strict";
import type { VocabEntry } from "@/data/types";
import {
  baseWordOf,
  buildOnce,
  calcWordSearchStars,
  createSeededRng,
  directionArrowOf,
  dragPathBetween,
  generatePuzzle,
  pathBetween,
  validWordList,
  type PuzzleWord,
} from "./engine";

describe("wordsearch engine", () => {
  it("normalizes base words and filters valid 3..9 letter Latin words without duplicates", () => {
    assert.equal(baseWordOf("commit (a crime)"), "COMMIT");
    const entries: VocabEntry[] = [
      { word: "tiger", meaning: "ببر", lesson: 1, lessonLabel: "درس ۱" },
      { word: "tiger (n.)", meaning: "ببر", lesson: 1, lessonLabel: "درس ۱" },
      { word: "a", meaning: "یک", lesson: 1, lessonLabel: "درس ۱" },
      { word: "two words", meaning: "دو واژه", lesson: 1, lessonLabel: "درس ۱" },
      { word: "whale", meaning: "نهنگ", lesson: 1, lessonLabel: "درس ۱" },
    ];
    const valid = validWordList(entries);
    assert.equal(valid.length, 2);
    assert.deepEqual(valid.map((v) => baseWordOf(v.word)), ["TIGER", "WHALE"]);
  });

  it("computes aligned paths and direction arrows accurately", () => {
    const horizontal = pathBetween({ row: 1, col: 1 }, { row: 1, col: 4 });
    assert.equal(horizontal?.length, 4);
    const diagonal = pathBetween({ row: 0, col: 0 }, { row: 2, col: 2 });
    assert.equal(diagonal?.length, 3);
    assert.equal(pathBetween({ row: 0, col: 0 }, { row: 1, col: 3 }), null);

    assert.equal(directionArrowOf([[1, 1], [1, 2]]).arrow, "→");
    assert.equal(directionArrowOf([[1, 1], [2, 1]]).arrow, "↓");
    assert.equal(directionArrowOf([[1, 1], [2, 2]]).arrow, "↘");
    assert.equal(directionArrowOf([[1, 2], [2, 1]]).arrow, "↙");
  });

  it("snaps drag paths to nearest 45-degree angle and clamps within grid bounds", () => {
    const path = dragPathBetween({ row: 2, col: 2 }, { row: 2, col: 20 }, 8);
    assert.equal(path[0]?.col, 2);
    assert.equal(path[path.length - 1]?.col, 7);
    assert.ok(path.every((c) => c.row >= 0 && c.row < 8 && c.col >= 0 && c.col < 8));
  });

  it("generates deterministic puzzles with seeded RNG and places words accurately", () => {
    const sampleWords: PuzzleWord[] = [
      { base: "NATURE", raw: "nature", meaning: "طبیعت" },
      { base: "ANIMAL", raw: "animal", meaning: "حیوان" },
      { base: "FOREST", raw: "forest", meaning: "جنگل" },
      { base: "PLANET", raw: "planet", meaning: "سیاره" },
      { base: "EARTH", raw: "earth", meaning: "زمین" },
    ];
    const puzzleA = generatePuzzle(sampleWords, 8, createSeededRng("ws-daily-2026"));
    const puzzleB = generatePuzzle(sampleWords, 8, createSeededRng("ws-daily-2026"));
    assert.deepEqual(puzzleA, puzzleB);
    assert.equal(puzzleA.grid.length, 8);
    assert.ok(puzzleA.grid.every((row) => row.length === 8 && row.every((ch) => /^[A-Z]$/.test(ch))));
    assert.ok(puzzleA.placements.length >= 4);

    for (const p of puzzleA.placements) {
      const spelled = p.cells.map(([r, c]) => puzzleA.grid[r]![c]).join("");
      assert.equal(spelled, p.base);
    }
  });

  it("ignores words longer than the grid size and computes stars accurately", () => {
    const p = buildOnce([{ base: "ABCDEFGHIJ", raw: "abcdefghij", meaning: "بلند" }], 8);
    assert.equal(p.placements.length, 0);
    assert.equal(calcWordSearchStars(0), 3);
    assert.equal(calcWordSearchStars(2), 2);
    assert.equal(calcWordSearchStars(4), 1);
  });
});
