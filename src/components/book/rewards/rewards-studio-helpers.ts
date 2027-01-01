/**
 * لایه منطق خالص استودیو جایزه‌ها، ماموریت‌های روزانه و فروشگاه سکه (Rewards, Missions & Shop Studio):
 *  • مسیریابی مستقیم هر یک از ماموریت‌های روزانه به نمای هدف (و بازی دقیق برای مأموریت‌های بازی)
 *  • استخراج لقب انگیزشی فارسی بر اساس سطح کاربر
 *  • خلاصه آماری و فیلتر وضعیت نشان‌های جایزه
 *  • محاسبه وضعیت بودجه و کسری سکه برای آیتم‌های فروشگاه
 */

import { BADGES, type BadgeDef } from "@/lib/badge-store";
import type { NavView } from "@/lib/nav-store";

export type RewardBadgeFilter = "all" | "unlocked" | "locked";

export interface MissionActionTarget {
  view: NavView;
  label: string;
  gameKey?: string;
}

export interface RewardsBadgesSummary {
  totalCount: number;
  unlockedCount: number;
  lockedCount: number;
  earnedCoins: number;
  totalPossibleCoins: number;
}

export interface ShopAffordability {
  canAfford: boolean;
  missingCoins: number;
}

/**
 * تعیین نمای مقصد و متن دکمه اقدام مستقیم برای هر ماموریت روزانه
 */
export function resolveMissionAction(questId: string): MissionActionTarget {
  if (questId.startsWith("srs-review")) {
    return { view: "review", label: "شروع مرور SRS" };
  }
  if (questId.startsWith("quiz")) {
    return { view: "quiz", label: "شروع آزمون" };
  }
  if (questId.startsWith("practice")) {
    return { view: "vocab", label: "تمرین واژگان" };
  }
  if (questId.startsWith("match") || questId.startsWith("memory")) {
    return { view: "games", label: "شروع تطبیق حافظه", gameKey: "memory" };
  }
  if (questId.startsWith("flappy")) {
    return { view: "games", label: "شروع فلپی گزینش", gameKey: "flappy-quiz" };
  }
  if (questId.startsWith("wordle")) {
    return { view: "games", label: "شروع وردل ویژن", gameKey: "wordle" };
  }
  return { view: "games", label: "ورود به آزمایشگاه بازی‌ها" };
}

/**
 * لقب انگیزشی فارسی بر اساس سطح فعلی کاربر
 */
export function deriveLevelTitle(level: number): string {
  if (level >= 15) return "استاد افسانه‌ای زبان";
  if (level >= 10) return "قهرمان واژگان و گرامر";
  if (level >= 6) return "زبان‌آموز پیشرو";
  if (level >= 3) return "جوینده پرتلاش";
  return "آغازگر مسیر";
}

/**
 * محاسبه خلاصه آماری نشان‌های جایزه و سکه‌های کسب‌شده از نشان‌ها
 */
export function deriveRewardsBadgesSummary(
  badgesMap: Record<string, number>,
  allBadges: readonly BadgeDef[] = BADGES,
): RewardsBadgesSummary {
  let unlockedCount = 0;
  let earnedCoins = 0;
  let totalPossibleCoins = 0;

  for (const b of allBadges) {
    totalPossibleCoins += b.coins;
    if (typeof badgesMap[b.id] === "number") {
      unlockedCount += 1;
      earnedCoins += b.coins;
    }
  }

  return {
    totalCount: allBadges.length,
    unlockedCount,
    lockedCount: Math.max(0, allBadges.length - unlockedCount),
    earnedCoins,
    totalPossibleCoins,
  };
}

/**
 * فیلتر فهرست نشان‌ها بر اساس تب انتخابی کاربر
 */
export function filterRewardBadges(
  badgesMap: Record<string, number>,
  filter: RewardBadgeFilter,
  allBadges: readonly BadgeDef[] = BADGES,
): BadgeDef[] {
  if (filter === "unlocked") {
    return allBadges.filter((b) => typeof badgesMap[b.id] === "number");
  }
  if (filter === "locked") {
    return allBadges.filter((b) => typeof badgesMap[b.id] !== "number");
  }
  return [...allBadges];
}

/**
 * بررسی امکان خرید آیتم فروشگاه و محاسبه کسری سکه
 */
export function deriveShopAffordability(coins: number, price: number): ShopAffordability {
  const safeCoins = Math.max(0, Math.floor(coins));
  const safePrice = Math.max(0, Math.floor(price));
  if (safeCoins >= safePrice) {
    return { canAfford: true, missingCoins: 0 };
  }
  return { canAfford: false, missingCoins: safePrice - safeCoins };
}
