import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import type { CrosswordPuzzle } from "./grid-math";
import { buildGridCellAriaLabel, resolveRovingFocusKey } from "./board-a11y";

function makeGridPuzzle(): CrosswordPuzzle {
  return {
    rows: 3,
    cols: 3,
    grid: [
      [{ letter: "", num: null }, { letter: "A", num: 1 }, { letter: "T", num: null }],
      [{ letter: "C", num: 2 }, { letter: "A", num: null }, { letter: "R", num: null }],
      [{ letter: "", num: null }, { letter: "R", num: null }, { letter: "", num: null }],
    ],
    placements: [
      { id: 0, num: 1, dir: "across", row: 0, col: 1, word: "AT", raw: "at", meaning: "در" },
      { id: 1, num: 2, dir: "across", row: 1, col: 0, word: "CAR", raw: "car", meaning: "ماشین" },
      { id: 2, num: 1, dir: "down", row: 0, col: 1, word: "AAR", raw: "aar", meaning: "مثال" },
    ],
  };
}

describe("TASK-010: WAI-ARIA Grid structure and Roving TabIndex (UIUX-001)", () => {
  it("resolves exactly one valid roving focus key from cursor or first letter cell fallback", () => {
    const puzzle = makeGridPuzzle();
    assert.equal(resolveRovingFocusKey(puzzle, [1, 2]), "1:2");
    assert.equal(resolveRovingFocusKey(puzzle, [0, 0]), "0:1");
    assert.equal(resolveRovingFocusKey(puzzle, null), "0:1");
    assert.equal(
      resolveRovingFocusKey({ rows: 1, cols: 1, grid: [[{ letter: "", num: null }]], placements: [] }, null),
      null,
    );
  });

  it("builds Persian aria-labels with 1-based row/col, optional clue number, and state", () => {
    const emptyWithNum = buildGridCellAriaLabel(0, 1, 1, "");
    assert.match(emptyWithNum, /ردیف ۱ ستون ۲، شماره ۱، خالی/);
    const filledNoNum = buildGridCellAriaLabel(1, 2, null, "R");
    assert.match(filledNoNum, /ردیف ۲ ستون ۳، حرف R/);
  });

  it("renders role=row wrappers, ARIA grid counts/indices, and roving tabIndex across board and cell", () => {
    const boardSrc = fs.readFileSync(
      path.resolve("src/components/book/games/crossword/crossword-board.tsx"),
      "utf8",
    );
    const cellSrc = fs.readFileSync(
      path.resolve("src/components/book/games/crossword/crossword-cell.tsx"),
      "utf8",
    );
    assert.match(boardSrc, /role="grid"/);
    assert.match(boardSrc, /aria-rowcount=\{puzzle\.rows\}/);
    assert.match(boardSrc, /aria-colcount=\{puzzle\.cols\}/);
    assert.match(boardSrc, /role="row"\s+aria-rowindex=\{r \+ 1\}\s+className="contents"/);
    assert.match(cellSrc, /role="gridcell"/);
    assert.match(cellSrc, /aria-rowindex=\{row \+ 1\}/);
    assert.match(cellSrc, /aria-colindex=\{col \+ 1\}/);
    assert.match(cellSrc, /tabIndex=\{isTabbable \? 0 : -1\}/);
  });
});

describe("TASK-011: Touch targets >= 40px and SpeakButton size=md integration (UIUX-002)", () => {
  it("uses SpeakButton size=md in both ActiveClueBar and ClueListCard without raw 32px speak button", () => {
    const clueBarSrc = fs.readFileSync(
      path.resolve("src/components/book/games/crossword/active-clue-bar.tsx"),
      "utf8",
    );
    const playingSrc = fs.readFileSync(
      path.resolve("src/components/book/games/crossword/playing-view.tsx"),
      "utf8",
    );
    const clueSrc = fs.readFileSync(
      path.resolve("src/components/book/games/crossword/clue-list-card.tsx"),
      "utf8",
    );
    assert.match(clueBarSrc, /<SpeakButton[\s\S]*?size="md"/);
    assert.doesNotMatch(clueBarSrc, /h-8 w-8/);
    assert.doesNotMatch(playingSrc, /h-8 w-8/);
    assert.doesNotMatch(playingSrc, /from "@\/lib\/speak"/);

    assert.match(clueSrc, /<SpeakButton[\s\S]*?size="md"/);
    assert.match(clueSrc, /min-h-11/);
    assert.doesNotMatch(clueSrc, /<button[\s\S]*?<SpeakButton[\s\S]*?<\/button>/);
  });

  it("enforces min-h-11 (44px) on Check, Hint, and Draft Resume/Discard buttons", () => {
    const playingSrc = fs.readFileSync(
      path.resolve("src/components/book/games/crossword/playing-view.tsx"),
      "utf8",
    );
    const draftSrc = fs.readFileSync(
      path.resolve("src/components/book/games/crossword/saved-draft-banner.tsx"),
      "utf8",
    );
    assert.ok((playingSrc.match(/min-h-11/g) ?? []).length >= 2);
    assert.doesNotMatch(playingSrc, /\bh-9\b/);
    assert.ok((draftSrc.match(/min-h-11/g) ?? []).length >= 2);
    assert.doesNotMatch(draftSrc, /\bh-9\b/);
  });
});
