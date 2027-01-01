"use client";

import { emitGamify, awardCoins, readXp, currentLevel } from "./xp-store";
import { BADGES, collectGameStats, type BadgeContext, type BadgeDef } from "./badge-catalog";
import { createPersistedStore } from "./persisted-store";
import { localDayNumber } from "./local-day";

export { BADGES, collectGameStats, type BadgeContext, type BadgeDef };

/**
 * استور نشان‌های افتخار و شمارندهٔ برد بازی‌ها (`visionone:badges` و `visionone:game-wins`).
 */

const BADGES_KEY = "visionone:badges";
const WINS_KEY = "visionone:game-wins";

const EMPTY_UNLOCKED: Record<string, number> = {};
const EMPTY_WINS: Record<string, number> = {};

const badgesStore = createPersistedStore<Record<string, number>>({
  key: BADGES_KEY,
  initial: EMPTY_UNLOCKED,
});

const winsStore = createPersistedStore<Record<string, number>>({
  key: WINS_KEY,
  initial: EMPTY_WINS,
});

export function subscribeBadges(cb: () => void): () => void {
  return badgesStore.subscribe(cb);
}

/** خواندن شمارندهٔ برد کامل بازی‌ها (برای ctx ارزیابی نشان‌ها) */
export function readGameWins(): Record<string, number> {
  return winsStore.get();
}

/** ثبت یک برد کامل بازی آزمایشگاه */
export function recordGameWin(game: string): void {
  const wins = winsStore.get();
  winsStore.set({ ...wins, [game]: (wins[game] ?? 0) + 1 });
  badgesStore.notify();
}

/** ارزیابی همهٔ نشان‌ها با دادهٔ آماری — فقط از نقاط رویدادی صدا زده شود */
export function evaluateBadges(
  ctx: Omit<BadgeContext, "level" | "wins"> & { level?: number; wins?: Record<string, number> },
): BadgeDef[] {
  const xp = readXp();
  const full: BadgeContext = {
    ...ctx,
    wins: ctx.wins ?? {},
    level: ctx.level ?? currentLevel(xp.total),
  };
  const owned = badgesStore.get();
  const unlocked: BadgeDef[] = [];
  for (const b of BADGES) {
    if (owned[b.id]) continue;
    let ok = false;
    try {
      ok = b.check(full);
    } catch {
      ok = false;
    }
    if (ok) unlocked.push(b);
  }
  if (unlocked.length) {
    const next = { ...owned };
    const today = localDayNumber();
    for (const b of unlocked) {
      next[b.id] = today;
      awardCoins(b.coins, `نشان ${b.title}`);
      emitGamify({ type: "badge", badge: { id: b.id, title: b.title, emoji: b.emoji, coins: b.coins } });
    }
    badgesStore.set(next);
  }
  return unlocked;
}

export function useBadges(): Record<string, number> {
  return badgesStore.useValue();
}

export function badgeUnlockedDay(id: string): number | null {
  return badgesStore.get()[id] ?? null;
}
