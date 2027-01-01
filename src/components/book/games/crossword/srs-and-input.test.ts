import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import type { SrsItem } from "@/lib/srs-store";
import type { Candidate, CrosswordPuzzle, Placement } from "./grid-math";
import { buildCandidatePool, countWeakCandidates, selectFocusedCandidates } from "./crossword-pool";
import { canToggleDirectionAtCell, shouldIgnoreCrosswordKey, stepArrowCursor } from "./use-crossword-keyboard";

const NOW = 1_700_000_000_000;

function makeSrs(box: number, dueOffsetMs: number, reps = 2): SrsItem {
  const lapses = box <= 1 ? 1 : 0;
  return {
    ease: 2.5, interval: box <= 1 ? 1 : 7, reps, lapses, streak: box <= 1 ? 0 : 2,
    dueAt: NOW + dueOffsetMs, lastGrade: box <= 1 ? 0 : 2, box, seen: reps, wrong: lapses,
  };
}

function makeMiniPuzzle(): CrosswordPuzzle {
  const across: Placement = {
    id: 0, num: 1, word: "CAT", raw: "cat", meaning: "گربه", row: 0, col: 0, dir: "across",
  };
  const down: Placement = {
    id: 1, num: 1, word: "CAR", raw: "car", meaning: "ماشین", row: 0, col: 0, dir: "down",
  };
  const grid = [
    [{ letter: "C", num: 1 }, { letter: "A", num: null }, { letter: "T", num: null }],
    [{ letter: "A", num: null }, { letter: "", num: null }, { letter: "", num: null }],
    [{ letter: "R", num: null }, { letter: "", num: null }, { letter: "", num: null }],
  ];
  return { rows: 3, cols: 3, grid, placements: [across, down] };
}

describe("BUG-004: SRS weak counting and smartPick key alignment", () => {
  it("counts weak SRS items using c.raw (mixed & lowercase) rather than uppercase c.word", () => {
    const pool = buildCandidatePool([
      { word: "Egyptian", meaning: "مصری" },
      { word: "nature", meaning: "طبیعت" },
      { word: "planet", meaning: "سیاره" },
      { word: "forest", meaning: "جنگل" },
    ]);
    const srs: Record<string, SrsItem> = {
      Egyptian: makeSrs(1, -5_000),
      nature: makeSrs(2, -1_000),
      planet: makeSrs(4, 86_400_000),
      FOREST: makeSrs(1, -5_000),
    };
    assert.equal(countWeakCandidates(pool, srs, NOW), 2);
  });

  it("passes n < pool.length and keyOf -> c.raw into picker for non-daily mode", () => {
    const pool: Candidate[] = Array.from({ length: 10 }, (_, i) => ({
      word: `WORD${String.fromCharCode(65 + i)}`,
      raw: `Word${String.fromCharCode(65 + i)}`,
      meaning: `معنی ${i}`,
    }));
    let capturedN = -1;
    let capturedKeys: string[] = [];
    const selected = selectFocusedCandidates(pool, 6, undefined, (items, n, keyOf) => {
      capturedN = n;
      capturedKeys = items.map(keyOf);
      return items.slice(0, n);
    });
    assert.equal(capturedN, 9);
    assert.ok(capturedN < pool.length);
    assert.deepEqual(capturedKeys.slice(0, 3), ["WordA", "WordB", "WordC"]);
    assert.equal(selected.length, 9);
  });
});

describe("BUG-005: pure revealHint state updates", () => {
  it("does not invoke side effects inside a setHints functional updater", () => {
    const src = fs.readFileSync(
      path.resolve("src/components/book/games/crossword/use-crossword-actions.ts"),
      "utf8",
    );
    assert.doesNotMatch(src, /setHints\s*\(\s*\([^)]*\)\s*=>\s*\{[\s\S]*?(checkSolvedWords|setLiveMsg)/);
    assert.match(src, /setHints\(nextHints\)/);
  });
});

describe("BUG-006: guarded keyboard listener and Space intersection check", () => {
  it("ignores modifier combos, editable targets, and open dialogs", () => {
    assert.equal(shouldIgnoreCrosswordKey({ ctrlKey: true }, false), true);
    assert.equal(shouldIgnoreCrosswordKey({ metaKey: true }, false), true);
    assert.equal(shouldIgnoreCrosswordKey({ altKey: true }, false), true);
    assert.equal(shouldIgnoreCrosswordKey({}, true), true);
    assert.equal(shouldIgnoreCrosswordKey({ target: { tagName: "INPUT" } }, false), true);
    assert.equal(shouldIgnoreCrosswordKey({ target: { tagName: "TEXTAREA" } }, false), true);
    assert.equal(shouldIgnoreCrosswordKey({ target: { tagName: "SELECT" } }, false), true);
    assert.equal(shouldIgnoreCrosswordKey({}, false, { tagName: "DIV", isContentEditable: true }), true);
    assert.equal(shouldIgnoreCrosswordKey({ target: { tagName: "BUTTON" } }, false, { tagName: "BODY" }), false);
  });

  it("allows Space direction toggle only on two-way intersection cells", () => {
    const puzzle = makeMiniPuzzle();
    assert.equal(canToggleDirectionAtCell(puzzle, [0, 0]), true);
    assert.equal(canToggleDirectionAtCell(puzzle, [0, 1]), false);
    assert.equal(canToggleDirectionAtCell(puzzle, [1, 0]), false);
    assert.equal(canToggleDirectionAtCell(puzzle, null), false);
    assert.deepEqual(stepArrowCursor(puzzle, [0, 0], "ArrowRight"), [0, 1]);
    assert.deepEqual(stepArrowCursor(puzzle, [0, 0], "ArrowDown"), [1, 0]);
  });
});

describe("BUG-003: mobile responsive overflow guards", () => {
  it("enforces min-w-0 grid columns and fluid mobile board/keyboard sizing", () => {
    const playingSrc = fs.readFileSync(
      path.resolve("src/components/book/games/crossword/playing-view.tsx"),
      "utf8",
    );
    const boardSrc = fs.readFileSync(
      path.resolve("src/components/book/games/crossword/crossword-board.tsx"),
      "utf8",
    );
    assert.match(playingSrc, /lg:grid-cols-\[1fr_280px\]/);
    assert.ok((playingSrc.match(/min-w-0/g) ?? []).length >= 3);
    assert.match(boardSrc, /clamp\(1\.75rem,/);
    assert.match(boardSrc, /min-w-0 flex-1 max-w-9/);
    assert.doesNotMatch(boardSrc, /min-w-\[1\.9rem\]/);
  });
});
