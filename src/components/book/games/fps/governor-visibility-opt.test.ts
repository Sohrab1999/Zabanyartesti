/**
 * governor-visibility-opt.test.ts — تست‌های واحد فاز ۷ (`V6-OPT-7.1` · `V6-OPT-7.2`)
 * راستی‌آزمایی فرماندار تطبیقی DPR بدون Re-render، توقف خودکار هنگام مخفی شدن تب و سقف ۲۰۰ خط فایل‌ها.
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  createDprGovernorState,
  HIGH_FPS_DELTA_THRESHOLD,
  LOW_FPS_DELTA_THRESHOLD,
  MIN_GOVERNED_DPR,
  resetDprGovernorForQuality,
  resolveTargetDpr,
  shouldAutoPauseOnVisibilityChange,
  stepDprGovernor,
} from "./scene/adaptive-fps-governor-logic";

describe("FPS v6 Phase 7 (V6-OPT-7.1): Auto-DPR Governor State Machine", () => {
  it("resolveTargetDpr enforces quality caps: 1.25 in low and min(dpr, 1.75) in high", () => {
    assert.equal(resolveTargetDpr("low", 2), 1.25);
    assert.equal(resolveTargetDpr("low", 3), 1.25);
    assert.equal(resolveTargetDpr("low", 1), 1.0);
    assert.equal(resolveTargetDpr("high", 2), 1.75);
    assert.equal(resolveTargetDpr("high", 3), 1.75);
    assert.equal(resolveTargetDpr("high", 1.5), 1.5);
    assert.equal(resolveTargetDpr("high", 1), 1.0);
    assert.equal(resolveTargetDpr("high", Number.NaN), 1.0);
  });

  it("downgrades pixelRatio to 1.0 only after FPS stays below 44 FPS (emaDelta > 0.0227) for > 1.5s", () => {
    const state = createDprGovernorState("high", 2);
    assert.equal(state.currentDpr, 1.75);

    // Single resume spike (0.5s) must NOT immediately trigger downgrade
    assert.equal(stepDprGovernor(state, 0.5, "high", 2), null);
    assert.equal(state.currentDpr, 1.75);

    // Brief 0.6s dip at 33 FPS (~0.03s/frame) must NOT trigger downgrade yet
    const fresh = createDprGovernorState("high", 2);
    for (let i = 0; i < 20; i++) {
      assert.equal(stepDprGovernor(fresh, 0.03, "high", 2), null);
    }
    assert.equal(fresh.currentDpr, 1.75);

    // Sustained ~33 FPS (0.03s/frame) for > 1.5s triggers single downgrade to 1.0
    const changes: number[] = [];
    for (let i = 0; i < 120; i++) {
      const next = stepDprGovernor(fresh, 0.03, "high", 2);
      if (next !== null) changes.push(next);
    }
    assert.deepEqual(changes, [MIN_GOVERNED_DPR]);
    assert.equal(fresh.currentDpr, 1.0);
    assert.ok(fresh.emaDelta > LOW_FPS_DELTA_THRESHOLD);
  });

  it("restores pixelRatio to quality cap (1.25 low / min(dpr, 1.75) high) when stable above 57 FPS", () => {
    // High quality on 2x screen -> restores to 1.75
    const highState = createDprGovernorState("high", 2);
    highState.currentDpr = 1.0;
    highState.emaDelta = 0.025;
    const highChanges: number[] = [];
    for (let i = 0; i < 180; i++) {
      const next = stepDprGovernor(highState, 1 / 60, "high", 2);
      if (next !== null) highChanges.push(next);
    }
    assert.deepEqual(highChanges, [1.75]);
    assert.ok(highState.emaDelta < HIGH_FPS_DELTA_THRESHOLD);
    // Subsequent 60 FPS frames produce zero redundant updates
    assert.equal(stepDprGovernor(highState, 1 / 60, "high", 2), null);

    // Low quality on 2x screen -> restores to 1.25
    const lowState = createDprGovernorState("low", 2);
    lowState.currentDpr = 1.0;
    lowState.emaDelta = 0.025;
    const lowChanges: number[] = [];
    for (let i = 0; i < 180; i++) {
      const next = stepDprGovernor(lowState, 1 / 60, "low", 2);
      if (next !== null) lowChanges.push(next);
    }
    assert.deepEqual(lowChanges, [1.25]);
  });

  it("resetDprGovernorForQuality switches cap cleanly and resets timers", () => {
    const state = createDprGovernorState("high", 2);
    state.lowFpsDuration = 1.2;
    const lowTarget = resetDprGovernorForQuality(state, "low", 2);
    assert.equal(lowTarget, 1.25);
    assert.equal(state.currentDpr, 1.25);
    assert.equal(state.lowFpsDuration, 0);
    assert.equal(state.highFpsDuration, 0);
  });
});

describe("FPS v6 Phase 7 (V6-OPT-7.2): Page Visibility Auto-Pause & Architecture Audit", () => {
  it("shouldAutoPauseOnVisibilityChange pauses only when play phase is active and document becomes hidden", () => {
    assert.equal(shouldAutoPauseOnVisibilityChange("play", true, false), true);
    assert.equal(shouldAutoPauseOnVisibilityChange("play", true, true), false);
    assert.equal(shouldAutoPauseOnVisibilityChange("play", false, false), false);
    assert.equal(shouldAutoPauseOnVisibilityChange("setup", true, false), false);
    assert.equal(shouldAutoPauseOnVisibilityChange("done", true, false), false);
  });

  it("keeps every Phase 7 created and modified source file strictly within the 200-line ceiling", () => {
    const files = [
      "src/components/book/games/fps/scene/adaptive-fps-governor-logic.ts",
      "src/components/book/games/fps/scene/adaptive-fps-governor.tsx",
      "src/components/book/games/fps/scene/world.tsx",
      "src/components/book/games/fps/hooks/use-fps-pointer-lock.ts",
      "src/components/book/games/fps/index.tsx",
      "src/components/book/games/fps/governor-visibility-opt.test.ts",
    ];
    for (const rel of files) {
      const content = readFileSync(resolve(process.cwd(), rel), "utf8");
      const lines = content.split("\n").length;
      assert.ok(lines <= 200, `${rel} exceeded 200-line ceiling: ${lines} lines`);
    }
  });
});
