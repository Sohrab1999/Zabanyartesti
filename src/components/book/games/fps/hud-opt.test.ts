/**
 * hud-opt.test.ts — تست‌های واحد فاز ۵ (`V6-OPT-5.1` · `V6-OPT-5.2` · `V6-OPT-5.3`)
 * راستی‌آزمایی React.memo روی کامپوننت‌های HUD، نگهبان‌های برابری تفاضلی و جداسازی تایمر ثانیه‌شمار.
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { HudCrosshair } from "./hud-crosshair";
import { HudRadar } from "./hud-radar";
import { HudQuestionCard, HudTapStrip } from "./hud-question";
import { SetupPanel } from "./setup-panel";
import { HudBossBar, HudScreenEffects, HudShellStats } from "./hud/hud-boss-bar";
import { HudStatusBar } from "./hud/hud-status-bar";
import { HudFeedbackBanner, HudPerkDraft } from "./hud/hud-perk-draft";
import { HudPauseModal } from "./hud/hud-pause-modal";
import { HudTouchControls } from "./hud/hud-touch-controls";
import { HudDoneReport } from "./hud/hud-done-report";
import {
  advanceBridgeTargetStep,
  createInitialSceneBridge,
  resetSceneBridgeForPlay,
} from "./hooks/fps-bridge-init";
import {
  areOffscreenHintsEqual,
  isRadarStateEqual,
  type OffscreenHintList,
  type RadarHudState,
  selectNextOffscreenHints,
  stepQuestionTimer,
} from "./hud-sync-guards";

const REACT_MEMO_TYPE = Symbol.for("react.memo");

describe("V6-OPT-5.1 & Phase 4 — React.memo Wrapper & Bridge Helper Verification", () => {
  it("wraps all HUD & Setup components (including extracted hud/* components) in React.memo", () => {
    for (const comp of [
      HudCrosshair,
      HudRadar,
      HudQuestionCard,
      HudTapStrip,
      SetupPanel,
      HudBossBar,
      HudScreenEffects,
      HudShellStats,
      HudStatusBar,
      HudPerkDraft,
      HudFeedbackBanner,
      HudPauseModal,
      HudTouchControls,
      HudDoneReport,
    ]) {
      assert.strictEqual((comp as unknown as { $$typeof: symbol }).$$typeof, REACT_MEMO_TYPE);
    }
  });

  it("resets SceneBridge and advances chain/spelling target steps cleanly", () => {
    const bridge = createInitialSceneBridge();
    bridge.yaw = 1.5;
    bridge.wave = 4;
    bridge.targets = [
      { id: "opt-0", label: "We", subLabel: "1", isCorrect: true, laneIndex: 0, chainIdx: 0 },
      { id: "opt-1", label: "save", subLabel: "2", isCorrect: false, laneIndex: 1, chainIdx: 1 },
    ];
    advanceBridgeTargetStep(bridge, 1, "chain");
    assert.strictEqual(bridge.chainStep, 1);
    assert.strictEqual(bridge.targets[0]!.isCorrect, false);
    assert.strictEqual(bridge.targets[1]!.isCorrect, true);

    resetSceneBridgeForPlay(bridge);
    assert.strictEqual(bridge.yaw, 0);
    assert.strictEqual(bridge.wave, 1);
    assert.strictEqual(bridge.chainStep, 0);
  });
});

describe("V6-OPT-5.2 — Differential / Epsilon Equality Guards in 150ms HUD Sync Loop", () => {
  it("selectNextOffscreenHints preserves exact empty array reference when all 4 targets are inside viewport", () => {
    const initialEmpty: OffscreenHintList = [];
    const inViewHints: OffscreenHintList = [
      { id: "opt-0", x: -0.4, y: 0.1, side: null, wx: -4.5, wz: 0.4 },
      { id: "opt-1", x: -0.1, y: 0.2, side: null, wx: -1.5, wz: -0.7 },
      { id: "opt-2", x: 0.2, y: 0.1, side: null, wx: 1.5, wz: -0.7 },
      { id: "opt-3", x: 0.5, y: 0.2, side: null, wx: 4.5, wz: 0.4 },
    ];

    let stateRef = initialEmpty;
    for (let tick = 0; tick < 30; tick++) {
      stateRef = selectNextOffscreenHints(stateRef, inViewHints);
    }
    assert.strictEqual(stateRef, initialEmpty);
  });

  it("areOffscreenHintsEqual & selectNextOffscreenHints ignore sub-epsilon jitter and detect real side changes", () => {
    const prev: OffscreenHintList = [
      { id: "opt-0", x: -0.92, y: 0.25, side: "left", isGolden: false, wx: -4.5, wz: 0.4 },
    ];
    const jittered: OffscreenHintList = [
      { id: "opt-0", x: -0.92, y: 0.258, side: "left", isGolden: false, wx: -4.5, wz: 0.4 },
    ];
    assert.strictEqual(areOffscreenHintsEqual(prev, jittered), true);
    assert.strictEqual(selectNextOffscreenHints(prev, jittered), prev);

    const moved: OffscreenHintList = [
      { id: "opt-0", x: 0.92, y: 0.25, side: "right", isGolden: false, wx: 4.5, wz: 0.4 },
    ];
    assert.strictEqual(areOffscreenHintsEqual(prev, moved), false);
    const updated = selectNextOffscreenHints(prev, moved);
    assert.notStrictEqual(updated, prev);
    assert.strictEqual(updated[0]!.side, "right");
  });

  it("isRadarStateEqual skips re-render when yaw and points change within epsilon tolerance", () => {
    const base: RadarHudState = {
      px: 0,
      pz: 7,
      yaw: 0.5,
      jammed: false,
      points: [
        { x: -4.5, z: 0.4, kind: "target" },
        { x: 1.5, z: -0.7, kind: "golden" },
      ],
    };
    const microJitter: RadarHudState = {
      px: 0.008,
      pz: 7.01,
      yaw: 0.512,
      jammed: false,
      points: [
        { x: -4.48, z: 0.41, kind: "target" },
        { x: 1.51, z: -0.69, kind: "golden" },
      ],
    };
    assert.strictEqual(isRadarStateEqual(base, microJitter), true);

    const turnedCamera: RadarHudState = { ...base, yaw: 0.65 };
    assert.strictEqual(isRadarStateEqual(base, turnedCamera), false);
  });
});

describe("V6-OPT-5.3 — Fractional Timer Decoupling (1 Header Re-render/sec instead of 5/sec)", () => {
  it("updates whole-second state only once per 5 ticks (1 Hz) while preserving 200ms timeout precision", () => {
    let qLeftRef = 12.0;
    let qLeftState = Math.ceil(qLeftRef);
    let stateRenderCount = 0;

    // Simulate 25 ticks of 200ms (= 5.0 seconds elapsed, from 12.0s down to 7.0s)
    for (let i = 0; i < 25; i++) {
      const { nextRemaining, nextWholeSeconds, expired } = stepQuestionTimer(qLeftRef, 0.2);
      assert.strictEqual(expired, false);
      qLeftRef = nextRemaining;
      if (qLeftState !== nextWholeSeconds) {
        qLeftState = nextWholeSeconds;
        stateRenderCount += 1;
      }
    }

    assert.strictEqual(qLeftRef, 7.0);
    assert.strictEqual(qLeftState, 7);
    // Over 5 seconds (25 ticks), React state updated only 5 times (1 time/sec instead of 25 times)!
    assert.strictEqual(stateRenderCount, 5);

    const finalTick = stepQuestionTimer(0.2, 0.2);
    assert.strictEqual(finalTick.expired, true);
    assert.strictEqual(finalTick.nextRemaining, 0);
    assert.strictEqual(finalTick.nextWholeSeconds, 0);
  });
});

describe("Session & Interval Hook Stability Regression Guards", () => {
  it("guards bookId reset with prevBookIdRef and excludes unstable st/session objects from effect deps", async () => {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const hooksDir = path.join(process.cwd(), "src/components/book/games/fps/hooks");

    const sessionSrc = fs.readFileSync(path.join(hooksDir, "use-fps-session.ts"), "utf8");
    assert.match(sessionSrc, /prevBookIdRef\.current\s*!==\s*bookId/);
    assert.match(sessionSrc, /\[bridge,\s*refs,\s*setReloading,\s*setPhase,\s*setPaused,\s*setGoldenActive\]/);

    const hudSyncSrc = fs.readFileSync(path.join(hooksDir, "use-fps-hud-sync.ts"), "utf8");
    assert.match(hudSyncSrc, /\},\s*\[phase,\s*paused,\s*bridge,\s*refs\]\)/);

    const timerSrc = fs.readFileSync(path.join(hooksDir, "use-fps-question-timer.ts"), "utf8");
    assert.match(timerSrc, /\},\s*\[phase,\s*paused,\s*pool,\s*qIdx,\s*mapId,\s*weaponId,\s*bridge,\s*refs\]\)/);
  });
});
