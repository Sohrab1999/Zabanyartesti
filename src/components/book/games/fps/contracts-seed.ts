"use client";

/**
 * انواع داده، تولید کد چالش و مولد Mulberry32 برای سیستم قراردادها و چالش‌ها
 */

export type ContractKind =
  | "sniper-hits"
  | "combo-streak"
  | "boss-slayer"
  | "redemption-clear"
  | "flawless-wave"
  | "airborne-hunter";

export interface DailyContract {
  id: string;
  kind: ContractKind;
  titleFa: string;
  descFa: string;
  target: number;
  rewardXp: number;
  icon: string;
}

export interface DailyContractProgress {
  dateKey: string;
  values: Record<string, number>;
  completedIds: string[];
}

export interface SessionContractInput {
  sniperCorrect: number;
  bestCombo: number;
  bossDefeated: boolean;
  redemptionFixed: number;
  wavesCleared: number;
  airborneHits: number;
}

/** هش ۳۲ بیتی قطعی FNV-1a */
export function hashChallengeSeed(code: string): number {
  const clean = code.trim().toUpperCase();
  let h = 2166136261 >>> 0;
  for (let i = 0; i < clean.length; i++) {
    h ^= clean.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0 || 0x9e3779b9;
}

/** مولد اعداد شبه‌تصادفی قطعی Mulberry32 [0, 1) */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function nextRandom(): number {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function normalizeChallengeCode(input: string): string {
  return input
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 6);
}

const CHALLENGE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export function generateChallengeCode(
  lessonFilter: number,
  mode: string,
  mapId: string,
  salt = "",
): string {
  const raw = `${lessonFilter}:${mode}:${mapId}:${salt || Date.now().toString(36)}`;
  const rng = mulberry32(hashChallengeSeed(raw));
  let out = "";
  for (let i = 0; i < 6; i++) {
    const idx = Math.floor(rng() * CHALLENGE_ALPHABET.length);
    out += CHALLENGE_ALPHABET[idx] ?? "A";
  }
  return out;
}

export function getTodayDateKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
