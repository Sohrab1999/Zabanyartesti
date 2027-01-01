/**
 * مدل‌های داده، سطوح اهمیت (Importance Tiers)، تنظیمات دسترس‌پذیری و قراردادهای
 * رویداد برای موتور «حس بازی و ضرباهنگ» (`game-feel` + `camera-systems`).
 */

export type FeedbackTier = "small" | "medium" | "large";

export type FeedbackKind =
  | "on_hit"
  | "on_correct"
  | "on_combo"
  | "on_error"
  | "on_victory";

export type FlashTone = "emerald" | "amber" | "rose" | "sky";

export interface TierPreset {
  tier: FeedbackTier;
  traumaDelta: number;
  hitStopMs: number;
  hitStopScale: number;
  squashX: number;
  squashY: number;
  squashDurationMs: number;
  particlesCount: number;
  flashDurationMs: number;
}

export interface ShakeConfig {
  maxOffsetX: number;
  maxOffsetY: number;
  maxRollRad: number;
  decayPerSec: number;
}

export interface ShakeSample {
  trauma: number;
  shake: number;
  offsetX: number;
  offsetY: number;
  rollRad: number;
}

export interface SquashSample {
  scaleX: number;
  scaleY: number;
}

export interface FloatingPopupSpawn {
  label: string;
  sublabel?: string;
  startX: number;
  startY: number;
  targetX?: number;
  targetY?: number;
  tone?: FlashTone;
  tier?: FeedbackTier;
  durationMs?: number;
}

export interface FloatingPopupItem {
  id: number;
  active: boolean;
  label: string;
  sublabel: string;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  driftX: number;
  x: number;
  y: number;
  scale: number;
  opacity: number;
  tone: FlashTone;
  tier: FeedbackTier;
  elapsedMs: number;
  durationMs: number;
}

export interface GameFeelAccessibility {
  shakeScale: number;
  reduceMotion: boolean;
  reduceFlashing: boolean;
}

export interface FeedbackEvent {
  kind: FeedbackKind;
  tier?: FeedbackTier;
  scoreDelta?: number;
  comboCount?: number;
  originX?: number;
  originY?: number;
  targetX?: number;
  targetY?: number;
  flashTone?: FlashTone;
}

export const TIER_PRESETS: Record<FeedbackTier, TierPreset> = {
  small: {
    tier: "small",
    traumaDelta: 0.15,
    hitStopMs: 0,
    hitStopScale: 1,
    squashX: 1.12,
    squashY: 0.89,
    squashDurationMs: 140,
    particlesCount: 3,
    flashDurationMs: 0,
  },
  medium: {
    tier: "medium",
    traumaDelta: 0.38,
    hitStopMs: 45,
    hitStopScale: 0.05,
    squashX: 1.24,
    squashY: 0.81,
    squashDurationMs: 180,
    particlesCount: 8,
    flashDurationMs: 35,
  },
  large: {
    tier: "large",
    traumaDelta: 0.75,
    hitStopMs: 80,
    hitStopScale: 0.05,
    squashX: 1.32,
    squashY: 0.76,
    squashDurationMs: 220,
    particlesCount: 24,
    flashDurationMs: 55,
  },
};
