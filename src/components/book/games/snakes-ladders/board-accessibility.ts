/**
 * منطق خالص دسترس‌پذیری تخته، نشانگر مهره‌ها و محاسبهٔ نزدیک‌ترین مار/پله (فاز ۳.۲ و ۳.۳).
 * مستقل از React و DOM برای تست‌پذیری کامل با `node:test`.
 */

import { faNum } from "../shared";
import type { BoardDefinition, Player, SpecialTileKind } from "./types";

export interface SpecialTileMeta {
  kind: SpecialTileKind;
  label: string;
  shortLabel: string;
  descriptionFa: string;
  tileCls: string;
  iconCls: string;
}

export const SPECIAL_TILE_META: Record<SpecialTileKind, SpecialTileMeta> = {
  shield: {
    kind: "shield",
    label: "سپر ضد مار",
    shortLabel: "سپر",
    descriptionFa: "نیش مار بعدی را خنثی می‌کند و مهره را در همان خانه امن نگه می‌دارد.",
    tileCls: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
    iconCls: "text-sky-600 dark:text-sky-400",
  },
  boost: {
    kind: "boost",
    label: "جهش سرعت (+۳)",
    shortLabel: "جهش",
    descriptionFa: "بلافاصله مهره را ۳ خانه به جلو می‌پراند و می‌تواند به پله هم برسد.",
    tileCls: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
    iconCls: "text-amber-600 dark:text-amber-400",
  },
  "loaded-dice": {
    kind: "loaded-dice",
    label: "تاس طلایی",
    shortLabel: "تاس طلایی",
    descriptionFa: "اجازه می‌دهد در نوبت دلخواه بازهٔ تاس را بین کم (۱–۳) یا بلند (۴–۶) انتخاب کنی.",
    tileCls: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
    iconCls: "text-violet-600 dark:text-violet-400",
  },
  star: {
    kind: "star",
    label: "ستارهٔ پاداش",
    shortLabel: "ستاره",
    descriptionFa: "امتیاز ستارهٔ دور و پاداش XP پایان بازی را افزایش می‌دهد.",
    tileCls: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-300",
    iconCls: "text-yellow-600 dark:text-yellow-400",
  },
};

/**
 * نشانگر غیررنگی مهره روی تخته (قابل تشخیص ۱۰۰٪ در حالت سیاه‌وسفید / کوررنگی):
 * «ب» برای ربات، و شمارهٔ فارسی (`۱`..`۴`) برای بازیکن‌های انسانی.
 */
export function getPlayerTokenMark(player: Pick<Player, "isBot" | "name">, index: number): string {
  if (player.isBot) return "ب";
  return faNum(index + 1);
}

/**
 * آفست تمیز بر حسب درصد اندازهٔ یک خانه برای هم‌خانه‌شدن ۱ تا ۴ مهره (بدون روی‌هم‌افتادن).
 */
export function computeTokenStackOffset(mateIndex: number, mateCount: number): { dx: number; dy: number } {
  if (mateCount <= 1) return { dx: 0, dy: 0 };
  if (mateCount === 2) {
    return mateIndex === 0 ? { dx: -24, dy: -18 } : { dx: 24, dy: 18 };
  }
  const grid: ReadonlyArray<{ dx: number; dy: number }> = [
    { dx: -26, dy: -24 },
    { dx: 26, dy: -24 },
    { dx: -26, dy: 24 },
    { dx: 26, dy: 24 },
  ];
  return grid[mateIndex] ?? { dx: 0, dy: 0 };
}

export interface NearestFeatureDistance {
  tile: number;
  target: number;
  distance: number;
}

export interface NearbyBoardSummary {
  nearestLadder: NearestFeatureDistance | null;
  nearestSnake: NearestFeatureDistance | null;
  tilesToGoal: number;
}

/** محاسبهٔ فاصلهٔ نزدیک‌ترین پله و مار پیش‌رو از خانهٔ فعلی بازیکن برای نوار فشردهٔ موبایل */
export function findNearestBoardFeature(
  position: number,
  board: Pick<BoardDefinition, "ladders" | "snakes">,
): NearbyBoardSummary {
  let nearestLadder: NearestFeatureDistance | null = null;
  let nearestSnake: NearestFeatureDistance | null = null;

  for (const [fromStr, to] of Object.entries(board.ladders)) {
    const from = Number(fromStr);
    const dist = from - position;
    if (dist > 0 && (!nearestLadder || dist < nearestLadder.distance)) {
      nearestLadder = { tile: from, target: to, distance: dist };
    }
  }

  for (const [fromStr, to] of Object.entries(board.snakes)) {
    const from = Number(fromStr);
    const dist = from - position;
    if (dist > 0 && (!nearestSnake || dist < nearestSnake.distance)) {
      nearestSnake = { tile: from, target: to, distance: dist };
    }
  }

  return {
    nearestLadder,
    nearestSnake,
    tilesToGoal: Math.max(0, 100 - position),
  };
}
