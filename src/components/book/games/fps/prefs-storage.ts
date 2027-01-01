"use client";

/**
 * کلیدها، انواع داده و مقادیر پیش‌فرض ذخیره‌سازی تنظیمات شوتر
 */

import {
  ALL_LESSONS,
  DIFFICULTY_KEY,
  FOV_DEF,
  QUALITY_KEY,
  SENS_DEF,
  type Difficulty,
  type Quality,
} from "./constants";
import type { DailyContractProgress } from "./contracts";
import type { MapId, Mode, WeaponId, WeaponSkinId } from "./types";

export const PREF_KEYS = {
  lesson: "visionone:game-pref:fps-lesson",
  mode: "visionone:game-pref:fps-mode",
  tap: "visionone:game-pref:fps-tap",
  map: "visionone:game-pref:fps-map",
  weapon: "visionone:game-pref:fps-weapon",
  skin: "visionone:game-pref:fps-skin",
  sens: "visionone:game-pref:fps-sens",
  fov: "visionone:game-pref:fps-fov",
  quality: QUALITY_KEY,
  difficulty: DIFFICULTY_KEY,
  survive: "visionone:game-pref:fps-survive",
  music: "visionone:game-pref:fps-music",
  gyro: "visionone:game-pref:fps-gyro",
  dailyContracts: "visionone:game-pref:fps-daily-contracts",
  tacticalXp: "visionone:game-pref:fps-xp",
  mapRecords: "visionone:game-pref:fps-map-records",
  weaponRecords: "visionone:game-pref:fps-weapon-records",
  graphicsProfile: "visionone:game-pref:fps-gfx-profile",
  bloomEnabled: "visionone:game-pref:fps-bloom",
  godRaysEnabled: "visionone:game-pref:fps-god-rays",
} as const;

export type GraphicsProfile = "auto" | "balanced" | "ultra";
export const VALID_GRAPHICS_PROFILES: readonly GraphicsProfile[] = ["auto", "balanced", "ultra"];

export interface MasteryRecord {
  bestScore: number;
  bestGrade: string;
  clears: number;
}

export const VALID_MODES: readonly Mode[] = [
  "word-hunt",
  "quiz-shot",
  "listening-hunt",
  "rapid-fire",
  "sentence-chain",
  "synonym-clash",
  "spelling-sniper",
  "dialogue-reflex",
];
export const VALID_MAPS: readonly MapId[] = [
  "range",
  "arch",
  "snow",
  "dust",
  "cyber",
  "orbital",
  "citadel",
  "nexus",
];
export const VALID_WEAPONS: readonly WeaponId[] = ["rifle", "smg", "shotgun", "sniper"];
export const VALID_SKINS: readonly WeaponSkinId[] = ["standard", "emerald", "cyber", "imperial"];

export interface FpsPrefsSnapshot {
  lessonFilter: number;
  mode: Mode;
  tapMode: boolean;
  mapId: MapId;
  weaponId: WeaponId;
  skinId: WeaponSkinId;
  sens: number;
  fov: number;
  quality: Quality;
  difficulty: Difficulty;
  survive: boolean;
  musicEnabled: boolean;
  gyroEnabled: boolean;
  dailyProgress: DailyContractProgress;
  tacticalXp: number;
  mapRecords: Partial<Record<MapId, MasteryRecord>>;
  weaponRecords: Partial<Record<WeaponId, MasteryRecord>>;
  graphicsProfile: GraphicsProfile;
  bloomEnabled: boolean;
  godRaysEnabled: boolean;
}

export const DEFAULT_PREFS: FpsPrefsSnapshot = {
  lessonFilter: ALL_LESSONS,
  mode: "word-hunt",
  tapMode: false,
  mapId: "range",
  weaponId: "rifle",
  skinId: "standard",
  sens: SENS_DEF,
  fov: FOV_DEF,
  quality: "high",
  difficulty: "normal",
  survive: false,
  musicEnabled: true,
  gyroEnabled: false,
  dailyProgress: { dateKey: "", values: {}, completedIds: [] },
  tacticalXp: 0,
  mapRecords: {},
  weaponRecords: {},
  graphicsProfile: "auto",
  bloomEnabled: true,
  godRaysEnabled: true,
};

export interface PrefStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function browserStorage(): PrefStorage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function writePref(
  key: (typeof PREF_KEYS)[keyof typeof PREF_KEYS],
  rawValue: string,
  store: PrefStorage | null = browserStorage(),
): void {
  if (!store) return;
  try {
    store.setItem(key, rawValue);
  } catch {
    // نادیده بگیر
  }
}

const GRADE_RANK: Record<string, number> = { S: 5, A: 4, B: 3, C: 2, D: 1 };

export function mergeMasteryRecord(
  prev: MasteryRecord | undefined,
  score: number,
  grade: string,
): MasteryRecord {
  if (!prev) return { bestScore: score, bestGrade: grade, clears: 1 };
  const bestScore = Math.max(prev.bestScore, score);
  const prevRank = GRADE_RANK[prev.bestGrade] ?? 0;
  const curRank = GRADE_RANK[grade] ?? 0;
  const bestGrade = curRank >= prevRank ? grade : prev.bestGrade;
  return { bestScore, bestGrade, clears: (prev.clears ?? 0) + 1 };
}
