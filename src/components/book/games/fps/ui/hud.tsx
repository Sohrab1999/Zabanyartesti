"use client";

/**
 * ui/hud.tsx — درگاه یکپارچهٔ لایهٔ HUD بازی شوتر اول‌شخص شامل `ScenarioHud` و `HudStatusBar` (`Phase 4 FPS v10`)
 */

export {
  ScenarioHud,
  buildScenarioHudSnapshot,
  type ScenarioHudProps,
  type ScenarioHudSnapshot,
} from "./scenario-hud";
export { HudStatusBar, type HudStatusBarProps } from "../hud/hud-status-bar";
export { HudBossBar, HudScreenEffects, HudShellStats } from "../hud/hud-boss-bar";
export { HudFeedbackBanner, HudPerkDraft } from "../hud/hud-perk-draft";
