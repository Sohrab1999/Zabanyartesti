import {
  ACHIEVEMENTS,
  formatCategoryFa,
  type AchContext,
  type AchievementDef,
  type CategoryPoint,
  type RecentAttempt,
} from "@/lib/stats-helpers";

export type StatsSectionTab = "all" | "charts" | "srs" | "badges" | "history";
export type AchievementFilter = "all" | "unlocked" | "locked";

export const STATS_SECTION_TABS: readonly { id: StatsSectionTab; label: string }[] = [
  { id: "all", label: "نمای کلی همه" },
  { id: "charts", label: "روند و فعالیت" },
  { id: "srs", label: "حافظه SRS و نقاط ضعف" },
  { id: "badges", label: "نشان‌ها و رقابت" },
  { id: "history", label: "تاریخچه آزمون‌ها" },
] as const;

export interface NextAchievementInsight {
  id: string;
  title: string;
  icon: string;
  desc: string;
  pct: number;
  cur: number;
  max: number;
}

export interface StatsInsights {
  weakestCategory: CategoryPoint | null;
  strongestCategory: CategoryPoint | null;
  nextAchievement: NextAchievementInsight | null;
}

/**
 * استخراج بینش هوشمند از دقت دسته‌ها و پیشرفت نشان‌های افتخار
 */
export function deriveStatsInsights(
  byCategory: readonly CategoryPoint[],
  achContext: AchContext,
): StatsInsights {
  let weakestCategory: CategoryPoint | null = null;
  let strongestCategory: CategoryPoint | null = null;

  if (byCategory.length > 0) {
    const sorted = [...byCategory].sort((a, b) => a.accuracy - b.accuracy);
    weakestCategory = sorted[0] ?? null;
    strongestCategory = sorted[sorted.length - 1] ?? null;
  }

  let bestLocked: NextAchievementInsight | null = null;
  for (const ach of ACHIEVEMENTS) {
    if (ach.check(achContext)) continue;
    const [cur, max] = ach.progress ? ach.progress(achContext) : [0, 1];
    const safeMax = Math.max(1, max);
    const pct = Math.min(99, Math.round((cur / safeMax) * 100));
    if (!bestLocked || pct > bestLocked.pct) {
      bestLocked = {
        id: ach.id,
        title: ach.title,
        icon: ach.icon,
        desc: ach.desc,
        pct,
        cur,
        max: safeMax,
      };
    }
  }

  return {
    weakestCategory,
    strongestCategory,
    nextAchievement: bestLocked,
  };
}

/**
 * فیلتر کردن نشان‌های افتخار بر اساس وضعیت کسب‌شده یا در انتظار
 */
export function filterAchievements(
  achContext: AchContext,
  filter: AchievementFilter,
): AchievementDef[] {
  if (filter === "all") return [...ACHIEVEMENTS];
  return ACHIEVEMENTS.filter((a) => {
    const unlocked = a.check(achContext);
    return filter === "unlocked" ? unlocked : !unlocked;
  });
}

/**
 * استخراج لیست یکتای برچسب‌های فارسی دسته‌بندی از تاریخچه آزمون‌ها
 */
export function extractHistoryCategories(recent: readonly RecentAttempt[]): string[] {
  const seen = new Set<string>();
  for (const r of recent) {
    seen.add(formatCategoryFa(r.category));
  }
  return [...seen];
}

/**
 * فیلتر کردن تاریخچه آزمون‌ها بر اساس برچسب فارسی دسته
 */
export function filterAttemptsHistory(
  recent: readonly RecentAttempt[],
  categoryLabel: string | "all",
): RecentAttempt[] {
  if (categoryLabel === "all") return [...recent];
  return recent.filter((r) => formatCategoryFa(r.category) === categoryLabel);
}

export interface FocusCategoryRoute {
  target: "quiz" | "flashcards" | "review" | "notebook";
  quizIntent?: { action: "daily" | "weekly" | "starred" | "mistakes" | "category"; category?: string };
  practiceTab?: "cards" | "match";
}

/**
 * تبدیل نام فارسی دستهٔ ضعیف در کارنامه به مقصد و Intent دقیق برای شروع فوری تمرین
 */
export function resolveFocusCategoryRoute(categoryLabel: string): FocusCategoryRoute {
  const label = categoryLabel.trim();
  if (label.includes("چالش روزانه")) return { target: "quiz", quizIntent: { action: "daily" } };
  if (label.includes("چالش هفتگی")) return { target: "quiz", quizIntent: { action: "weekly" } };
  if (label.includes("ستاره‌دار")) return { target: "quiz", quizIntent: { action: "starred" } };
  if (label.includes("اشتباه")) return { target: "notebook" };
  if (label.includes("فلش‌کارت")) return { target: "flashcards", practiceTab: "cards" };
  if (label.includes("مرور") && label.includes("هوشمند")) return { target: "review" };
  if (label.includes("گرامر")) return { target: "quiz", quizIntent: { action: "category", category: "grammar" } };
  if (label.includes("واژگان")) return { target: "quiz", quizIntent: { action: "category", category: "vocabulary" } };
  return { target: "quiz", quizIntent: { action: "category", category: "all" } };
}
