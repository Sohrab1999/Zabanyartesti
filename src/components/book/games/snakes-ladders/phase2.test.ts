/**
 * تست‌های واحد فاز ۲ نسل دوم «مار و پله واژگانی» — معماری رندر بهینه، حذف God-Prop و شفاف‌سازی تاس طلایی.
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import {
  buildAllDiceModeOptions,
  getLoadedDiceTimeoutMs,
  LOADED_DICE_HOTSEAT_MS,
  resolveDiceChoiceShortcut,
  summarizeDiceModeRisk,
} from "./dice-tactics";
import { createInitialInventory } from "./tactical-engine";
import { createTurnClockStore } from "./turn-clock-store";
import type { BoardDefinition } from "./types";

const TACTICAL_BOARD: Pick<BoardDefinition, "snakes" | "ladders" | "specials"> = {
  snakes: { 15: 6, 98: 72 },
  ladders: { 12: 34 },
  specials: { 22: "star" },
};

describe("Snakes & Ladders Gen-2 Phase 2 — Render Isolation, Zero God-Prop & Loaded Dice UX", () => {
  it("2.1: TurnClockStore ticks and resets independently so only leaf subscribers update", () => {
    const store = createTurnClockStore(5);
    assert.equal(store.getSnapshot(), 5);
    let leafNotifies = 0;
    const unsub = store.subscribe(() => {
      leafNotifies += 1;
    });

    for (let i = 0; i < 10; i++) {
      store.tick();
    }
    assert.equal(store.getSnapshot(), 15);
    assert.equal(leafNotifies, 10);
    assert.equal(store.listenerCount(), 1);

    // Setting same value is a no-op (zero extra renders)
    store.set(15);
    assert.equal(leafNotifies, 10);

    store.reset(0);
    assert.equal(store.getSnapshot(), 0);
    assert.equal(leafNotifies, 11);

    unsub();
    assert.equal(store.listenerCount(), 0);
  });

  it("2.2: Loaded Dice countdown policy gives 5s in hotseat and manual (null) in single-player bot mode", () => {
    assert.equal(LOADED_DICE_HOTSEAT_MS, 5000);
    assert.equal(getLoadedDiceTimeoutMs("hotseat"), 5000);
    assert.equal(getLoadedDiceTimeoutMs("bot"), null);
  });

  it("2.2: resolves keyboard shortcuts (1/2/3, Persian/Arabic digits, Space, Enter) for Loaded Dice", () => {
    assert.equal(resolveDiceChoiceShortcut("1"), "low");
    assert.equal(resolveDiceChoiceShortcut("۱"), "low");
    assert.equal(resolveDiceChoiceShortcut("١"), "low");
    assert.equal(resolveDiceChoiceShortcut("2"), "standard");
    assert.equal(resolveDiceChoiceShortcut("۲"), "standard");
    assert.equal(resolveDiceChoiceShortcut(" "), "standard");
    assert.equal(resolveDiceChoiceShortcut("Enter"), "standard");
    assert.equal(resolveDiceChoiceShortcut("3"), "high");
    assert.equal(resolveDiceChoiceShortcut("۳"), "high");
    assert.equal(resolveDiceChoiceShortcut("4"), null);
    assert.equal(resolveDiceChoiceShortcut("Escape"), null);
  });

  it("2.2: summarizes tactical risk accurately per dice range (ladder, snake, shield, guaranteed goal)", () => {
    const emptyInv = createInitialInventory();

    // From tile 10: low (1..3 -> 11,12,13) hits ladder at 12 with zero snakes
    const lowAt10 = summarizeDiceModeRisk(10, TACTICAL_BOARD, emptyInv, "low");
    assert.equal(lowAt10.tone, "good");
    assert.match(lowAt10.summary, /شانس پله، بدون مار/);

    // From tile 10: high (4..6 -> 14,15,16) hits snake at 15 with no shield
    const highAt10 = summarizeDiceModeRisk(10, TACTICAL_BOARD, emptyInv, "high");
    assert.equal(highAt10.tone, "danger");
    assert.match(highAt10.summary, /مار در مسیر/);

    // With shield active, snake at 15 is blocked
    const highShielded = summarizeDiceModeRisk(10, TACTICAL_BOARD, { shields: 1, loadedDice: 1, stars: 0 }, "high");
    assert.equal(highShielded.tone, "good");
    assert.match(highShielded.summary, /سپر/);

    // From tile 96: high (4..6 -> 100,100,100) is guaranteed win
    const highAt96 = summarizeDiceModeRisk(96, TACTICAL_BOARD, emptyInv, "high");
    assert.equal(highAt96.tone, "goal");
    assert.match(highAt96.summary, /پیروزی تضمینی/);

    const allOptions = buildAllDiceModeOptions(10, TACTICAL_BOARD, emptyInv);
    assert.equal(allOptions.length, 3);
    assert.deepEqual(
      allOptions.map((o) => o.mode),
      ["low", "standard", "high"],
    );
  });

  it("2.1: enforces zero God-Prop (ReturnType<typeof useSnakesGame>), React.memo isolation, and <= 200 lines", () => {
    const dir = path.resolve(process.cwd(), "src/components/book/games/snakes-ladders");
    const uiFiles = [
      "playing-view.tsx",
      "board-canvas.tsx",
      "question-dice-panel.tsx",
      "setup-panel.tsx",
      "done-view.tsx",
      "loaded-dice-panel.tsx",
      "turn-timer-badge.tsx",
      "board-svg-layer.tsx",
    ];
    for (const f of uiFiles) {
      const src = fs.readFileSync(path.join(dir, f), "utf8");
      assert.equal(
        src.includes("ReturnType<typeof useSnakesGame>"),
        false,
        `${f} must not accept God-Prop ReturnType<typeof useSnakesGame>`,
      );
    }

    const boardSrc = fs.readFileSync(path.join(dir, "board-canvas.tsx"), "utf8");
    const svgSrc = fs.readFileSync(path.join(dir, "board-svg-layer.tsx"), "utf8");
    const timerSrc = fs.readFileSync(path.join(dir, "use-turn-timer.ts"), "utf8");
    assert.ok(boardSrc.includes("memo(function BoardCanvas"), "BoardCanvas must be wrapped in React.memo");
    assert.ok(svgSrc.includes("memo(function BoardSvgLayer"), "BoardSvgLayer must be wrapped in React.memo");
    assert.equal(timerSrc.includes("setSecs("), false, "useTurnTimer must not trigger root React setSecs on 1s ticks");

    const allFiles = fs.readdirSync(dir).filter((f) => f.endsWith(".ts") || f.endsWith(".tsx"));
    for (const f of allFiles) {
      const lines = fs.readFileSync(path.join(dir, f), "utf8").split("\n").length;
      assert.ok(lines <= 200, `${f} has ${lines} lines (exceeds 200)`);
    }
  });
});
