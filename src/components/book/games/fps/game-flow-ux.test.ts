/**
 * game-flow-ux.test.ts — تست‌های راستی‌آزمایی جریان شفاف بازی شوتر (`FPS Game Flow UX`)
 * پوشش:
 *  ۱) گیت آماده‌باش نشانه‌روی (`shouldShowAimReadyOverlay`) و توقف ایمن تایمر (`shouldHoldQuestionTimer`)
 *  ۲) جداسازی نوار کلیک پایین در حالت سه‌بعدی (`shouldShowTapAnswerButtons`)
 *  ۳) تک‌اسلات اعلان گذرا برای جلوگیری از انباشت بنرها (`resolveSingleTransientBanner`)
 *  ۴) دستورات اقدام کوتاه فارسی برای تمام ۸ حالت بازی و رنگ‌بندی فوریت زمان (`computeUrgencyTone`)
 *  ۵) حفظ `React.memo` روی `HudAimReadyOverlay`، عدم استفاده از `backdrop-blur` و رعایت سقف ≤۲۰۰ خط
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  computeUrgencyTone,
  resolveModeActionHint,
  resolveSingleTransientBanner,
  shouldHoldQuestionTimer,
  shouldShowAimReadyOverlay,
  shouldShowTapAnswerButtons,
} from "./game-flow-state";
import { HudAimReadyOverlay } from "./hud/hud-aim-ready-overlay";
import type { Mode } from "./types";

const REACT_MEMO_TYPE = Symbol.for("react.memo");

describe("FPS Game Flow UX — Aim-Ready Gate & Timer Protection", () => {
  it("shows Aim-Ready overlay and holds question timer only when desktop 3D play is unlocked and unpaused", () => {
    const unlockedPlay = {
      phase: "play" as const,
      paused: false,
      tapMode: false,
      isPointerLocked: false,
      hasPerkDraft: false,
    };
    assert.strictEqual(shouldShowAimReadyOverlay(unlockedPlay), true);
    assert.strictEqual(shouldHoldQuestionTimer(unlockedPlay), true);

    const lockedPlay = { ...unlockedPlay, isPointerLocked: true };
    assert.strictEqual(shouldShowAimReadyOverlay(lockedPlay), false);
    assert.strictEqual(shouldHoldQuestionTimer(lockedPlay), false);

    const tapPlay = { ...unlockedPlay, tapMode: true };
    assert.strictEqual(shouldShowAimReadyOverlay(tapPlay), false);
    assert.strictEqual(shouldHoldQuestionTimer(tapPlay), false);

    const perkModalOpen = { ...unlockedPlay, isPointerLocked: true, hasPerkDraft: true };
    assert.strictEqual(shouldShowAimReadyOverlay(perkModalOpen), false);
    assert.strictEqual(shouldHoldQuestionTimer(perkModalOpen), true);

    const pausedPlay = { ...unlockedPlay, paused: true };
    assert.strictEqual(shouldShowAimReadyOverlay(pausedPlay), false);
    assert.strictEqual(shouldHoldQuestionTimer(pausedPlay), false);
  });

  it("hides bottom 4-choice answer buttons in 3D FPS mode and shows them only in tapMode", () => {
    assert.strictEqual(shouldShowTapAnswerButtons(false), false);
    assert.strictEqual(shouldShowTapAnswerButtons(true), true);
  });
});

describe("FPS Game Flow UX — HUD Clarity, Single Banner & Urgency", () => {
  it("enforces at most one transient banner with wave banner prioritized over golden toast", () => {
    assert.strictEqual(resolveSingleTransientBanner(null, null), null);
    assert.deepStrictEqual(resolveSingleTransientBanner("🌊 موج ۲", "★ بونوس"), {
      kind: "wave",
      text: "🌊 موج ۲",
    });
    assert.deepStrictEqual(resolveSingleTransientBanner(null, "★ بونوس"), {
      kind: "golden",
      text: "★ بونوس",
    });
  });

  it("returns crisp Persian action hints for all 8 modes and classifies timer urgency accurately", () => {
    const allModes: Mode[] = [
      "word-hunt",
      "quiz-shot",
      "listening-hunt",
      "rapid-fire",
      "sentence-chain",
      "synonym-clash",
      "spelling-sniper",
      "dialogue-reflex",
    ];
    for (const m of allModes) {
      const hint = resolveModeActionHint(m);
      assert.ok(hint.length >= 10 && hint.length <= 50, `Unexpected hint length for ${m}: ${hint}`);
    }

    assert.strictEqual(computeUrgencyTone(10, 12), "calm");
    assert.strictEqual(computeUrgencyTone(5, 12), "warn");
    assert.strictEqual(computeUrgencyTone(2, 12), "urgent");
  });
});

describe("FPS Game Flow UX — Memoization, Zero backdrop-blur & 200-Line Ceiling", () => {
  it("wraps HudAimReadyOverlay in React.memo and forbids backdrop-blur over WebGL", () => {
    assert.strictEqual(
      (HudAimReadyOverlay as unknown as { $$typeof: symbol }).$$typeof,
      REACT_MEMO_TYPE,
    );

    const hudFiles = [
      "src/components/book/games/fps/hud/hud-aim-ready-overlay.tsx",
      "src/components/book/games/fps/hud/hud-perk-draft.tsx",
      "src/components/book/games/fps/hud/hud-status-bar.tsx",
      "src/components/book/games/fps/hud/hud-tap-strip.tsx",
      "src/components/book/games/fps/hud-question.tsx",
      "src/components/book/games/fps/ui/scenario-hud.tsx",
    ];
    for (const rel of hudFiles) {
      const src = fs.readFileSync(path.join(process.cwd(), rel), "utf8");
      const codeOnly = src.replace(/\/\*[\s\S]*?\*\//g, "");
      assert.doesNotMatch(codeOnly, /backdrop-blur/, `${rel} must not use backdrop-blur over WebGL`);
    }
  });

  it("keeps every created and modified flow file strictly within the 200-line architectural ceiling", () => {
    const touchedFiles = [
      "src/components/book/games/fps/game-flow-state.ts",
      "src/components/book/games/fps/hud/hud-aim-ready-overlay.tsx",
      "src/components/book/games/fps/hud/hud-tap-strip.tsx",
      "src/components/book/games/fps/types-bridge.ts",
      "src/components/book/games/fps/hooks/use-fps-question-timer.ts",
      "src/components/book/games/fps/hooks/use-fps-pointer-lock.ts",
      "src/components/book/games/fps/scene/input-dom-handlers.ts",
      "src/components/book/games/fps/setup-panel.tsx",
      "src/components/book/games/fps/setup-header-contracts.tsx",
      "src/components/book/games/fps/setup-loadout-section.tsx",
      "src/components/book/games/fps/hud-question.tsx",
      "src/components/book/games/fps/hud/hud-status-bar.tsx",
      "src/components/book/games/fps/ui/scenario-hud.tsx",
      "src/components/book/games/fps/hud/hud-perk-draft.tsx",
      "src/components/book/games/fps/hud/hud-boss-bar.tsx",
      "src/components/book/games/fps/hud/fps-dynamic-hud-layer.tsx",
      "src/components/book/games/fps/index.tsx",
      "src/components/book/games/fps/game-flow-ux.test.ts",
    ];
    for (const rel of touchedFiles) {
      const lines = fs.readFileSync(path.join(process.cwd(), rel), "utf8").split("\n").length;
      assert.ok(lines <= 200, `${rel} exceeded 200-line ceiling: ${lines} lines`);
    }
  });
});
