import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import type { CrosswordPuzzle } from "./grid-math";
import {
  findAdjacentClue,
  findEntryCellForClue,
  findNextUnsolvedClue,
  orderCrosswordClues,
  shouldHandleCrosswordTab,
} from "./clue-navigation";

const CW_DIR = path.resolve("src/components/book/games/crossword");

function makeCluePuzzle(): CrosswordPuzzle {
  return {
    rows: 3,
    cols: 4,
    grid: [
      [{ letter: "C", num: 1 }, { letter: "A", num: null }, { letter: "T", num: 2 }, { letter: "", num: null }],
      [{ letter: "A", num: null }, { letter: "", num: null }, { letter: "E", num: null }, { letter: "", num: null }],
      [{ letter: "R", num: 3 }, { letter: "U", num: null }, { letter: "N", num: null }, { letter: "", num: null }],
    ],
    placements: [
      { id: 2, num: 2, dir: "down", row: 0, col: 2, word: "TEN", raw: "ten", meaning: "ده" },
      { id: 3, num: 3, dir: "across", row: 2, col: 0, word: "RUN", raw: "run", meaning: "دویدن" },
      { id: 1, num: 1, dir: "down", row: 0, col: 0, word: "CAR", raw: "car", meaning: "ماشین" },
      { id: 0, num: 1, dir: "across", row: 0, col: 0, word: "CAT", raw: "cat", meaning: "گربه" },
    ],
  };
}

describe("TASK-012: DS_CLEAN_ZERO hygiene, zero emojis, >=12px Persian typography (UIUX-003, UIUX-005)", () => {
  it("contains zero system emojis or dingbat symbols across all crossword TypeScript/TSX files", () => {
    const emojiRe = /[\p{Extended_Pictographic}\u2600-\u27BF]/gu;
    const files = fs.readdirSync(CW_DIR).filter((f) => f.endsWith(".ts") || f.endsWith(".tsx"));
    const hits: string[] = [];
    for (const file of files) {
      const src = fs.readFileSync(path.join(CW_DIR, file), "utf8");
      const matches = src.match(emojiRe);
      if (matches) hits.push(`${file}:${matches.join("")}`);
    }
    assert.deepEqual(hits, [], `System emojis found: ${hits.join(", ")}`);
  });

  it("enforces >=12px Persian text, high-contrast 10px cell numbers, line-clamp-2 clue bar, and zero Badge header clutter", () => {
    const uiFiles = [
      "index.tsx",
      "setup-panel.tsx",
      "playing-view.tsx",
      "active-clue-bar.tsx",
      "clue-list-card.tsx",
      "saved-draft-banner.tsx",
      "crossword-timer-badge.tsx",
    ];
    for (const file of uiFiles) {
      const src = fs.readFileSync(path.join(CW_DIR, file), "utf8");
      assert.doesNotMatch(src, /text-\[(?:9|10|11)px\]/, `Sub-12px text class found in ${file}`);
      assert.doesNotMatch(src, /<Badge\b/, `Badge pill clutter found in ${file}`);
    }
    const boardSrc = fs.readFileSync(path.join(CW_DIR, "crossword-board.tsx"), "utf8");
    const cellSrc = fs.readFileSync(path.join(CW_DIR, "crossword-cell.tsx"), "utf8");
    assert.doesNotMatch(boardSrc + cellSrc, /text-\[9px\]/);
    assert.match(cellSrc, /text-\[10px\]/);

    const clueBarSrc = fs.readFileSync(path.join(CW_DIR, "active-clue-bar.tsx"), "utf8");
    assert.match(clueBarSrc, /line-clamp-2/);
    assert.doesNotMatch(clueBarSrc, /\btruncate\b/);

    const setupSrc = fs.readFileSync(path.join(CW_DIR, "setup-panel.tsx"), "utf8");
    assert.doesNotMatch(setupSrc, /<h2[^>]*>جدول کلمات متقاطع<\/h2>/);
  });
});

describe("TASK-013: Prev/Next clue navigation, Tab scoping, auto-jump, and above-the-fold layout (UIUX-004, GROW-003)", () => {
  it("orders clues consistently (across by num, then down by num) and cycles adjacent clues", () => {
    const puzzle = makeCluePuzzle();
    const ordered = orderCrosswordClues(puzzle);
    assert.deepEqual(
      ordered.map((p) => `${p.dir}:${p.num}`),
      ["across:1", "across:3", "down:1", "down:2"],
    );
    assert.equal(findAdjacentClue(puzzle, ordered[0]!, 1)?.id, ordered[1]!.id);
    assert.equal(findAdjacentClue(puzzle, ordered[0]!, -1)?.id, ordered[3]!.id);
    assert.equal(findAdjacentClue(puzzle, ordered[3]!, 1)?.id, ordered[0]!.id);
    assert.deepEqual(findEntryCellForClue(ordered[0]!, { "0:0": "C" }), [0, 1]);
    assert.deepEqual(findEntryCellForClue(ordered[0]!, { "0:0": "C", "0:1": "A", "0:2": "T" }), [0, 0]);
  });

  it("auto-jumps to the next unsolved clue cyclically and returns null when all clues are solved", () => {
    const puzzle = makeCluePuzzle();
    const ordered = orderCrosswordClues(puzzle);
    const next1 = findNextUnsolvedClue(puzzle, ordered[0]!, new Set([ordered[0]!.id, ordered[1]!.id]));
    assert.equal(next1?.id, ordered[2]!.id);

    const wrapped = findNextUnsolvedClue(puzzle, ordered[3]!, new Set([ordered[1]!.id, ordered[2]!.id, ordered[3]!.id]));
    assert.equal(wrapped?.id, ordered[0]!.id);

    const allSolved = findNextUnsolvedClue(puzzle, ordered[0]!, new Set([0, 1, 2, 3]));
    assert.equal(allSolved, null);
  });

  it("scopes Tab interception to body/grid/clue-bar and places toolbar above keyboard", () => {
    assert.equal(shouldHandleCrosswordTab({ tagName: "BODY" }), true);
    assert.equal(shouldHandleCrosswordTab({ tagName: "BUTTON", closest: (s) => (s === '[role="grid"]' ? {} : null) }), true);
    assert.equal(shouldHandleCrosswordTab({ tagName: "BUTTON", closest: (s) => (s === "[data-cw-clue-bar]" ? {} : null) }), true);
    assert.equal(shouldHandleCrosswordTab({ tagName: "BUTTON", closest: () => null }), false);

    const boardSrc = fs.readFileSync(path.join(CW_DIR, "crossword-board.tsx"), "utf8");
    const toolbarIdx = boardSrc.indexOf("{toolbar}");
    const kbIdx = boardSrc.indexOf('aria-label="کیبورد حروف انگلیسی"');
    assert.ok(toolbarIdx > 0 && kbIdx > toolbarIdx, "Action toolbar must render above on-screen keyboard");

    const actionsSrc = fs.readFileSync(path.join(CW_DIR, "use-crossword-actions.ts"), "utf8");
    assert.match(actionsSrc, /findNextUnsolvedClue/);
    assert.match(actionsSrc, /stepClue/);
  });
});
