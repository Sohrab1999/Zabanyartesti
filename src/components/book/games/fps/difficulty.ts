"use client";

/**
 * پیش‌تنظیم‌های درجهٔ دشواری بازی شوتر اول‌شخص (فاز U1 — نقشه راه ارتقای شوتر)
 */

import type { Difficulty } from "./constants";

export interface FpsDifficultyPreset {
  id: Difficulty;
  label: string;
  hearts: number;
  timeMult: number;
  targetSpeedMult: number;
  enemySpeedMult: number;
}

export const FPS_DIFFICULTY_PRESETS: Record<Difficulty, FpsDifficultyPreset> = {
  easy: {
    id: "easy",
    label: "آسان",
    hearts: 4,
    timeMult: 1.3,
    targetSpeedMult: 0.72,
    enemySpeedMult: 0,
  },
  normal: {
    id: "normal",
    label: "عادی",
    hearts: 3,
    timeMult: 1.0,
    targetSpeedMult: 1.0,
    enemySpeedMult: 1.0,
  },
  hard: {
    id: "hard",
    label: "سخت",
    hearts: 2,
    timeMult: 0.85,
    targetSpeedMult: 1.28,
    enemySpeedMult: 1.28,
  },
};

export function getDifficultyPreset(difficulty: Difficulty): FpsDifficultyPreset {
  return FPS_DIFFICULTY_PRESETS[difficulty] ?? FPS_DIFFICULTY_PRESETS.normal;
}
