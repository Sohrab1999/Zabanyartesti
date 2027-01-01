/**
 * تست‌های واحد فاز ۳ نسل دوم «مار و پله واژگانی» — پاکسازی DS_CLEAN_ZERO،
 * مهره‌های دسترس‌پذیر بدون وابستگی به رنگ، محاسبهٔ نزدیک‌ترین مار/پله و دروازهٔ تایپوگرافی ۱۲px.
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import {
  computeTokenStackOffset,
  findNearestBoardFeature,
  getPlayerTokenMark,
  SPECIAL_TILE_META,
} from "./board-accessibility";
import { AUTHORED_BOARDS, generateSeededBoard } from "./boards-catalog";
import type { SpecialTileKind } from "./types";

describe("Snakes & Ladders Gen-2 Phase 3 — DS_CLEAN_ZERO, Accessibility & Mobile UX", () => {
  it("3.2: generates non-color-only token marks (۱..۴ and ب for bot) and non-overlapping 1..4 stack offsets", () => {
    assert.equal(getPlayerTokenMark({ name: "سارا", isBot: false }, 0), "۱");
    assert.equal(getPlayerTokenMark({ name: "علی", isBot: false }, 1), "۲");
    assert.equal(getPlayerTokenMark({ name: "مریم", isBot: false }, 2), "۳");
    assert.equal(getPlayerTokenMark({ name: "رضا", isBot: false }, 3), "۴");
    assert.equal(getPlayerTokenMark({ name: "ربات", isBot: true }, 1), "ب");

    assert.deepEqual(computeTokenStackOffset(0, 1), { dx: 0, dy: 0 });
    const two = [computeTokenStackOffset(0, 2), computeTokenStackOffset(1, 2)];
    assert.notDeepEqual(two[0], two[1]);

    const four = [0, 1, 2, 3].map((i) => {
      const { dx, dy } = computeTokenStackOffset(i, 4);
      return `${dx},${dy}`;
    });
    assert.equal(new Set(four).size, 4, "4 tokens on the same cell must have 4 distinct coordinates");
  });

  it("3.2: defines complete Persian explanations for all 4 special tile kinds with zero emojis", () => {
    const kinds: SpecialTileKind[] = ["shield", "boost", "loaded-dice", "star"];
    for (const k of kinds) {
      const meta = SPECIAL_TILE_META[k];
      assert.ok(meta.label.length >= 3);
      assert.ok(meta.descriptionFa.length >= 15);
      assert.equal(/[🛡️⚡🎲⭐🧠🐉🏆]/u.test(meta.label + meta.descriptionFa), false);
    }
  });

  it("3.3: calculates nearest upcoming ladder, snake, and tilesToGoal accurately for mobile tactical bar", () => {
    const board = {
      ladders: { 5: 16, 14: 32, 48: 69 },
      snakes: { 11: 3, 21: 4, 98: 77 },
    };

    const at10 = findNearestBoardFeature(10, board);
    assert.deepEqual(at10.nearestLadder, { tile: 14, target: 32, distance: 4 });
    assert.deepEqual(at10.nearestSnake, { tile: 11, target: 3, distance: 1 });
    assert.equal(at10.tilesToGoal, 90);

    const at99 = findNearestBoardFeature(99, board);
    assert.equal(at99.nearestLadder, null);
    assert.equal(at99.nearestSnake, null);
    assert.equal(at99.tilesToGoal, 1);
  });

  it("3.1 & 3.2: enforces zero system emojis, zero sub-12px text, zero badge spam, and <= 200 lines across module", () => {
    const dir = path.resolve(process.cwd(), "src/components/book/games/snakes-ladders");
    const emojiRe = /[🛡️⚡🎲⭐🧠🐉🏆]/u;
    const tinyFontRe = /text-\[(?:[1-9]|1[01])px\]/;

    // All board catalog badges must be clean Persian labels with zero emojis
    for (const b of [...AUTHORED_BOARDS, generateSeededBoard(20261202)]) {
      assert.equal(emojiRe.test(b.badge), false, `Board ${b.id} badge must not contain emoji: ${b.badge}`);
    }

    const uiFiles = [
      "playing-view.tsx",
      "player-status-strip.tsx",
      "question-dice-panel.tsx",
      "loaded-dice-panel.tsx",
      "board-canvas.tsx",
      "board-tokens-layer.tsx",
      "board-footer-popover.tsx",
      "special-tile-icon.tsx",
      "setup-panel.tsx",
      "setup-board-picker.tsx",
      "setup-players-section.tsx",
      "done-view.tsx",
      "turn-timer-badge.tsx",
    ];

    for (const f of uiFiles) {
      const src = fs.readFileSync(path.join(dir, f), "utf8");
      assert.equal(emojiRe.test(src), false, `${f} must not contain system emojis`);
      assert.equal(tinyFontRe.test(src), false, `${f} must not contain sub-12px Tailwind text utilities`);
      assert.equal(src.includes("<Badge"), false, `${f} must follow DS_CLEAN_ZERO with zero <Badge> clutter`);
    }

    const allFiles = fs.readdirSync(dir).filter((f) => f.endsWith(".ts") || f.endsWith(".tsx"));
    for (const f of allFiles) {
      const lines = fs.readFileSync(path.join(dir, f), "utf8").split("\n").length;
      assert.ok(lines <= 200, `${f} has ${lines} lines (exceeds 200)`);
    }
  });
});
