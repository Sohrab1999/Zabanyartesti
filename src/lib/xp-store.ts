"use client";

import { useMemo } from "react";
import { createPersistedStore } from "./persisted-store";
import { localDayNumber, useLocalDay } from "./local-day";
import {
  BOUNCE_RATE,
  computeAwardedXp,
  currentLevel,
  DAILY_CAP,
  levelInfo,
  type LevelInfo,
} from "./xp-math";

export { BOUNCE_RATE, currentLevel, DAILY_CAP, levelInfo, type LevelInfo };

/**
 * استور گیمیفیکیشن — XP، سطح و سکه (`visionone:xp`).
 * هماهنگ با تقویم محلی کاربر (`localDayNumber` و `useLocalDay`).
 */

export interface XpData {
  total: number;
  coins: number;
  day: number;
  dayXp: number;
  earnedCoins: number;
  spentCoins: number;
}

const EMPTY: XpData = {
  total: 0,
  coins: 0,
  day: 0,
  dayXp: 0,
  earnedCoins: 0,
  spentCoins: 0,
};

export type GamifyEvent =
  | { type: "xp"; amount: number; reason: string; capped: boolean }
  | { type: "levelup"; level: number }
  | { type: "coins"; amount: number; reason: string }
  | { type: "purchase"; item: string }
  | { type: "record"; label: string }
  | {
      type: "badge";
      badge: { id: string; title: string; emoji: string; coins: number };
    }
  | { type: "mission-done"; quest: { id: string; title: string; emoji: string } };

/** اعلام رکورد شخصی از بازی‌ها (برای توست/کانفتی) */
export function emitRecord(label: string): void {
  emitGamify({ type: "record", label });
}

const xpStore = createPersistedStore<XpData>({
  key: "visionone:xp",
  initial: EMPTY,
  parse: (raw) => {
    const parsed = { ...EMPTY, ...(JSON.parse(raw) as Partial<XpData>) };
    const today = localDayNumber();
    return parsed.day !== today ? { ...parsed, day: today, dayXp: 0 } : parsed;
  },
});

export function subscribeXp(cb: () => void): () => void {
  return xpStore.subscribe(cb);
}

/** پخش رویداد سراسری برای توست/کانفتی */
export function emitGamify(ev: GamifyEvent): void {
  try {
    window.dispatchEvent(new CustomEvent("visionone:gamify", { detail: ev }));
  } catch {
    /* noop */
  }
}

export interface AwardResult {
  gained: number;
  capped: boolean;
  levelsBefore: number;
  levelsAfter: number;
}

export function awardXp(amount: number, reason: string): AwardResult {
  const cur = xpStore.get();
  const today = localDayNumber();
  const base = cur.day === today ? cur : { ...cur, day: today, dayXp: 0 };

  const before = currentLevel(base.total);
  const { gained, capped } = computeAwardedXp(base.dayXp, amount);

  const next: XpData = { ...base, total: base.total + gained, dayXp: base.dayXp + gained };
  const after = currentLevel(next.total);
  xpStore.set(next);

  if (gained > 0) emitGamify({ type: "xp", amount: gained, reason, capped });
  if (after > before) {
    awardCoins(after * 5, `سطح ${after}`);
    emitGamify({ type: "levelup", level: after });
  }

  return { gained, capped, levelsBefore: before, levelsAfter: after };
}

export function awardCoins(amount: number, reason: string): void {
  const cur = xpStore.get();
  if (amount <= 0) return;
  xpStore.set({ ...cur, coins: cur.coins + amount, earnedCoins: cur.earnedCoins + amount });
  emitGamify({ type: "coins", amount, reason });
}

export function spendCoins(amount: number, item: string): boolean {
  const cur = xpStore.get();
  if (amount <= 0 || cur.coins < amount) return false;
  xpStore.set({ ...cur, coins: cur.coins - amount, spentCoins: cur.spentCoins + amount });
  emitGamify({ type: "purchase", item });
  return true;
}

export function useXp(): XpData {
  const raw = xpStore.useValue();
  const today = useLocalDay();
  return useMemo(() => (raw.day === today ? raw : { ...raw, day: today, dayXp: 0 }), [raw, today]);
}

export function readXp(): XpData {
  const cur = xpStore.get();
  const today = localDayNumber();
  return cur.day === today ? cur : { ...cur, day: today, dayXp: 0 };
}
