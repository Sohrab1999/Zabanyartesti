import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  canPlace,
  cellKey,
  cellsOf,
  createSeededRng,
  generateCrossword,
  parseKey,
  seededPickUnique,
  todaySeedKey,
  type Candidate,
} from "./generator";

const SAMPLE_POOL: Candidate[] = [
  { word: "NATURE", raw: "nature", meaning: "طبیعت" },
  { word: "ANIMAL", raw: "animal", meaning: "حیوان" },
  { word: "PLANET", raw: "planet", meaning: "سیاره" },
  { word: "FOREST", raw: "forest", meaning: "جنگل" },
  { word: "FUTURE", raw: "future", meaning: "آینده" },
  { word: "ENERGY", raw: "energy", meaning: "انرژی" },
  { word: "MUSEUM", raw: "museum", meaning: "موزه" },
  { word: "FARMER", raw: "farmer", meaning: "کشاورز" },
  { word: "ORANGE", raw: "orange", meaning: "پرتقال" },
  { word: "TRAVEL", raw: "travel", meaning: "سفر" },
];

describe("crossword generator & seeded PRNG (Phase 4)", () => {
  it("produces deterministic number sequences for identical seeds", () => {
    const rngA = createSeededRng("vision-one:2026-11-09");
    const rngB = createSeededRng("vision-one:2026-11-09");
    const rngC = createSeededRng("vision-one:2026-11-10");

    const seqA = Array.from({ length: 8 }, () => rngA());
    const seqB = Array.from({ length: 8 }, () => rngB());
    const seqC = Array.from({ length: 8 }, () => rngC());

    assert.deepEqual(seqA, seqB);
    assert.notDeepEqual(seqA, seqC);
    assert.match(todaySeedKey("cw"), /^cw:\d{4}-\d{2}-\d{2}$/);
  });

  it("generates 100% identical crossword puzzles when given the same seed", () => {
    const seed = "daily-crossword-2026-11-09";
    const puzzleA = generateCrossword(SAMPLE_POOL, { targetCount: 6, seed });
    const puzzleB = generateCrossword(SAMPLE_POOL, { targetCount: 6, seed });

    assert.ok(puzzleA !== null);
    assert.ok(puzzleB !== null);
    assert.equal(puzzleA.rows, puzzleB.rows);
    assert.equal(puzzleA.cols, puzzleB.cols);
    assert.deepEqual(puzzleA.placements, puzzleB.placements);
    assert.deepEqual(puzzleA.grid, puzzleB.grid);
  });

  it("ensures every placed word matches the grid letters and shares valid intersections", () => {
    const puzzle = generateCrossword(SAMPLE_POOL, { targetCount: 6, seed: "intersection-check" });
    assert.ok(puzzle !== null);
    assert.ok(puzzle.placements.length >= 4);

    for (const p of puzzle.placements) {
      const coords = cellsOf(p);
      assert.equal(coords.length, p.word.length);
      coords.forEach(([r, c], idx) => {
        assert.equal(puzzle.grid[r]![c]!.letter, p.word[idx]);
      });
    }
  });

  it("validates cellKey, parseKey, canPlace, and seededPickUnique", () => {
    const key = cellKey(4, 7);
    assert.deepEqual(parseKey(key), [4, 7]);

    const grid: (string | null)[][] = Array.from({ length: 7 }, () => Array<string | null>(7).fill(null));
    grid[3]![1] = "C";
    grid[3]![2] = "A";
    grid[3]![3] = "T";

    // عمودی از روی حرف A در (3,2) برای واژهٔ MAP (حرف دوم A است -> شروع در ردیف 2، ستون 2)
    const validCross = canPlace(grid, 7, "MAP", 2, 2, "down");
    assert.equal(validCross.ok, true);
    assert.equal(validCross.intersections, 1);

    // تداخل با حرف ناهمخوان روی (3,2)
    const badCross = canPlace(grid, 7, "DOG", 2, 2, "down");
    assert.equal(badCross.ok, false);

    const pickedA = seededPickUnique(SAMPLE_POOL, 4, (c) => c.word, createSeededRng("pick-1"));
    const pickedB = seededPickUnique(SAMPLE_POOL, 4, (c) => c.word, createSeededRng("pick-1"));
    assert.equal(pickedA.length, 4);
    assert.deepEqual(pickedA, pickedB);
  });

  it("generates a 10-word crossword deterministically under 15ms using the letter index (PERF-003)", () => {
    const largePool: Candidate[] = [
      ...SAMPLE_POOL,
      { word: "GARDEN", raw: "garden", meaning: "باغ" },
      { word: "BRIDGE", raw: "bridge", meaning: "پل" },
      { word: "ISLAND", raw: "island", meaning: "جزیره" },
      { word: "SYSTEM", raw: "system", meaning: "سامانه" },
      { word: "MEMORY", raw: "memory", meaning: "حافظه" },
      { word: "ACTION", raw: "action", meaning: "عمل" },
      { word: "FRIEND", raw: "friend", meaning: "دوست" },
      { word: "SCHOOL", raw: "school", meaning: "مدرسه" },
      { word: "SUMMER", raw: "summer", meaning: "تابستان" },
      { word: "WINTER", raw: "winter", meaning: "زمستان" },
      { word: "DOCTOR", raw: "doctor", meaning: "پزشک" },
      { word: "MARKET", raw: "market", meaning: "بازار" },
    ];

    // Warm up JIT once before measuring
    generateCrossword(largePool, { targetCount: 10, seed: "perf-warmup" });

    const t0 = performance.now();
    const puzzleA = generateCrossword(largePool, { targetCount: 10, seed: "perf-10-seed" });
    const elapsedMs = performance.now() - t0;
    const puzzleB = generateCrossword(largePool, { targetCount: 10, seed: "perf-10-seed" });

    assert.ok(puzzleA !== null);
    assert.ok(puzzleA.placements.length >= 8);
    assert.deepEqual(puzzleA, puzzleB);
    assert.ok(elapsedMs < 15, `Expected 10-word generation < 15ms, got ${elapsedMs.toFixed(2)}ms`);
  });

  it("prunes low-intersection pools early without wasting 25 attempts (PERF-003)", () => {
    const disjointPool: Candidate[] = [
      { word: "ABC", raw: "abc", meaning: "یک" },
      { word: "DEF", raw: "def", meaning: "دو" },
      { word: "GHI", raw: "ghi", meaning: "سه" },
      { word: "JKL", raw: "jkl", meaning: "چهار" },
      { word: "MNO", raw: "mno", meaning: "پنج" },
      { word: "PQR", raw: "pqr", meaning: "شش" },
    ];

    const t0 = performance.now();
    const res = generateCrossword(disjointPool, { targetCount: 6, seed: "disjoint-seed" });
    const elapsedMs = performance.now() - t0;

    assert.equal(res, null);
    assert.ok(elapsedMs < 5, `Expected early pruning < 5ms, got ${elapsedMs.toFixed(2)}ms`);
  });
});
