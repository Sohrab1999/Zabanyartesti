/**
 * کاتالوگ بوردهای بازی «مار و پله واژگانی» + مولد رویه‌ای قطعی (`Seeded Procedural Generator`).
 * طراحی‌شده بر اساس الگوهای `.agents/skills/level-design` (Sawtooth Pacing) و `.agents/skills/procedural-gen`.
 */

import type { BoardDefinition, BoardId, SpecialTileKind } from "./types";

const mkSpec = (pairs: ReadonlyArray<[number, SpecialTileKind]>): Record<number, SpecialTileKind> =>
  Object.fromEntries(pairs);

/** PRNG قطعی ۳۲ بیتی (`mulberry32`) — تضمین خروجی یکسان برای هر Seed یکسان در تمام پلتفرم‌ها */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** تولید Seed عددی بر اساس تاریخ روز (`YYYYMMDD`) برای چالش روزانه */
export function todayBoardSeed(now: Date = new Date()): number {
  return now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
}

/** ۱. بورد کلاسیک متوازن (منحنی دندانه‌اره‌ای تنش و استراحت — Sawtooth Pacing) */
export const CLASSIC_BOARD: BoardDefinition = {
  id: "classic",
  title: "کلاسیک متوازن",
  subtitle: "چیدمان استاندارد با منحنی تنش متعادل و خانه‌های کمکی پایه",
  badge: "متوازن",
  snakes: { 16: 6, 48: 30, 62: 19, 64: 60, 87: 24, 93: 73, 97: 78 },
  ladders: { 4: 14, 9: 31, 20: 38, 28: 66, 40: 59, 51: 67, 63: 81, 74: 92 },
  specials: mkSpec([[11, "shield"], [25, "boost"], [36, "loaded-dice"], [54, "shield"], [69, "star"], [83, "loaded-dice"]]),
};

/** ۲. بورد بلیتز سرعتی (پله‌های زنجیره‌ای پرشتاب و مارهای کوتاه تاکتیکی) */
export const BLITZ_BOARD: BoardDefinition = {
  id: "blitz",
  title: "بلیتز سرعتی",
  subtitle: "۹ پلهٔ پرشتاب و چشمه‌های پرش برای رقابت‌های سریع ۵ دقیقه‌ای",
  badge: "سرعتی",
  snakes: { 23: 12, 41: 29, 58: 44, 76: 55, 89: 72, 96: 82 },
  ladders: { 3: 18, 8: 26, 15: 34, 27: 46, 39: 57, 49: 68, 61: 79, 70: 88, 80: 94 },
  specials: mkSpec([[6, "boost"], [19, "loaded-dice"], [32, "boost"], [45, "shield"], [64, "boost"], [75, "loaded-dice"], [85, "star"]]),
};

/** ۳. بورد جزیرهٔ تاکتیکی (تراکم بالای خانه‌های ویژه و انتخاب‌های استراتژیک) */
export const TACTICAL_BOARD: BoardDefinition = {
  id: "tactical",
  title: "جزیرهٔ تاکتیکی",
  subtitle: "پر از سپرهای ضد مار، تاس‌های طلایی دوگزینه‌ای و دروازه‌های ستاره",
  badge: "تاکتیکی",
  snakes: { 21: 4, 37: 17, 53: 33, 66: 47, 84: 50, 92: 71, 98: 77 },
  ladders: { 5: 16, 14: 32, 24: 43, 35: 56, 48: 69, 60: 80, 73: 91 },
  specials: mkSpec([
    [7, "shield"], [12, "loaded-dice"], [22, "star"], [29, "boost"], [41, "shield"], [46, "loaded-dice"],
    [58, "star"], [65, "shield"], [76, "loaded-dice"], [86, "boost"], [90, "shield"], [94, "star"],
  ]),
};

/** ۴. بورد قلهٔ اژدها (چالش استاد — مارهای بلند در نیمهٔ بالا و پله‌های نجات) */
export const DRAGON_BOARD: BoardDefinition = {
  id: "dragon",
  title: "قلهٔ اژدها",
  subtitle: "چالش استاد با مارهای نگهبان قله و پله‌های مخفی نجات‌بخش",
  badge: "سخت",
  snakes: { 18: 7, 34: 13, 52: 28, 68: 36, 79: 45, 88: 54, 94: 63, 98: 69 },
  ladders: { 6: 23, 15: 39, 31: 55, 44: 65, 59: 82, 72: 90, 83: 96 },
  specials: mkSpec([[10, "shield"], [26, "loaded-dice"], [42, "shield"], [50, "boost"], [67, "loaded-dice"], [77, "shield"], [85, "loaded-dice"], [91, "star"]]),
};

export const AUTHORED_BOARDS: readonly BoardDefinition[] = [
  CLASSIC_BOARD,
  BLITZ_BOARD,
  TACTICAL_BOARD,
  DRAGON_BOARD,
];

/**
 * مولد رویه‌ای قطعی بورد (`generateSeededBoard`) بر پایهٔ الگوریتم توزیع بودجهٔ پرش در ۵ زون.
 * تضمین می‌کند هیچ دو مار، پله یا خانهٔ ویژه‌ای خانهٔ مشترک ندارند و خانهٔ ۱ و ۱۰۰ آزاد می‌مانند.
 */
export function generateSeededBoard(seed: number = todayBoardSeed()): BoardDefinition {
  const rng = mulberry32(seed);
  const used = new Set<number>([1, 100]);
  const ladders: Record<number, number> = {};
  const snakes: Record<number, number> = {};
  const specials: Record<number, SpecialTileKind> = {};

  const pickFree = (min: number, max: number): number | null => {
    const candidates: number[] = [];
    for (let cell = min; cell <= max; cell++) if (!used.has(cell)) candidates.push(cell);
    return candidates.length === 0 ? null : candidates[Math.floor(rng() * candidates.length)]!;
  };

  const ladderZones: [number, number, number, number][] = [
    [3, 12, 16, 29], [13, 24, 31, 46], [25, 39, 45, 64], [40, 56, 61, 79],
    [57, 70, 74, 89], [71, 80, 85, 95], [18, 35, 50, 76],
  ];
  for (const [bMin, bMax, tMin, tMax] of ladderZones) {
    const base = pickFree(bMin, bMax);
    if (base === null) continue;
    const minTop = Math.max(tMin, (Math.floor((base - 1) / 10) + 1) * 10 + 2);
    const top = pickFree(minTop, tMax);
    if (top !== null && top > base) {
      used.add(base);
      used.add(top);
      ladders[base] = top;
    }
  }

  const snakeZones: [number, number, number, number][] = [
    [15, 26, 4, 12], [30, 47, 13, 25], [49, 64, 26, 42], [66, 81, 38, 58],
    [82, 91, 52, 72], [92, 98, 70, 84], [54, 75, 22, 48],
  ];
  for (const [hMin, hMax, tlMin, tlMax] of snakeZones) {
    const head = pickFree(hMin, hMax);
    if (head === null) continue;
    const maxTail = Math.min(tlMax, Math.floor((head - 1) / 10) * 10 - 1);
    const tail = pickFree(tlMin, maxTail);
    if (tail !== null && tail < head) {
      used.add(head);
      used.add(tail);
      snakes[head] = tail;
    }
  }

  const specialPool: [SpecialTileKind, number, number][] = [
    ["shield", 6, 20], ["boost", 18, 34], ["loaded-dice", 28, 44], ["star", 38, 55],
    ["shield", 50, 68], ["loaded-dice", 64, 80], ["boost", 74, 88], ["star", 84, 96],
  ];
  for (const [kind, min, max] of specialPool) {
    const cell = pickFree(min, max);
    if (cell !== null) {
      used.add(cell);
      specials[cell] = kind;
    }
  }

  return {
    id: "daily-seeded",
    title: "هزارتوی روزانه",
    subtitle: `بورد رویه‌ای قطعی با کد بذر #${seed}`,
    badge: "روزانه",
    seed,
    snakes,
    ladders,
    specials,
  };
}

/** بازیابی بورد بر اساس شناسه و Seed اختیاری */
export function getBoardById(id: BoardId, seed?: number): BoardDefinition {
  if (id === "daily-seeded") return generateSeededBoard(seed);
  return AUTHORED_BOARDS.find((b) => b.id === id) ?? CLASSIC_BOARD;
}
