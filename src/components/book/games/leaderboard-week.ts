import { normalizeSearchText } from "@/lib/search-normalizer";
import { faNum } from "./shared";
import type { ActiveLeaderboardGameKey, GameBoard } from "./leaderboard-helpers";

export interface LeaderboardGameItem {
  key: ActiveLeaderboardGameKey;
  name: string;
  skill: string;
}

export type GamePickerFilter = "all" | "active";

export interface ResetCountdown {
  days: number;
  hours: number;
  minutes: number;
  label: string;
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;

/**
 * فرمت خوانای بازهٔ هفتهٔ ایرانی (شنبه تا جمعه) بر اساس `weekStart` ارسالی از سرور.
 * نمونه: «۲۴ تا ۳۰ آبان» یا «۲۹ مهر تا ۵ آبان»
 */
export function formatPersianWeekRange(weekStartIso: string): string {
  const start = new Date(weekStartIso);
  if (Number.isNaN(start.getTime())) return "هفتهٔ جاری";
  const end = new Date(start.getTime() + 6 * DAY_MS);

  try {
    const dayFmt = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { day: "numeric" });
    const monthFmt = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { month: "long" });
    const startDay = dayFmt.format(start);
    const startMonth = monthFmt.format(start);
    const endDay = dayFmt.format(end);
    const endMonth = monthFmt.format(end);
    if (startMonth === endMonth) {
      return `${startDay} تا ${endDay} ${endMonth}`;
    }
    return `${startDay} ${startMonth} تا ${endDay} ${endMonth}`;
  } catch {
    return "هفتهٔ جاری";
  }
}

/**
 * محاسبهٔ شمارش‌معکوس دقیق تا ریست شنبهٔ آینده (۷ روز پس از `weekStart`).
 */
export function formatSaturdayResetCountdown(
  weekStartIso: string,
  now: Date = new Date(),
): ResetCountdown {
  const start = new Date(weekStartIso);
  if (Number.isNaN(start.getTime())) {
    return { days: 0, hours: 0, minutes: 0, label: "ریست هر شنبه" };
  }

  let nextResetMs = start.getTime() + WEEK_MS;
  const nowMs = now.getTime();
  while (nextResetMs <= nowMs) {
    nextResetMs += WEEK_MS;
  }

  const remainingMs = Math.max(0, nextResetMs - nowMs);
  const days = Math.floor(remainingMs / DAY_MS);
  const hours = Math.floor((remainingMs % DAY_MS) / HOUR_MS);
  const minutes = Math.floor((remainingMs % HOUR_MS) / MINUTE_MS);

  let label: string;
  if (days > 0 && hours > 0) {
    label = `${faNum(days)} روز و ${faNum(hours)} ساعت تا ریست شنبه`;
  } else if (days > 0) {
    label = `${faNum(days)} روز تا ریست شنبه`;
  } else if (hours > 0) {
    label = `${faNum(hours)} ساعت تا ریست شنبه`;
  } else {
    label = "کمتر از ۱ ساعت تا ریست شنبه";
  }

  return { days, hours, minutes, label };
}

/**
 * فیلتر خالص فهرست بازی‌ها بر اساس وضعیت «دارای رکورد این هفته» و جست‌وجوی نرمال‌شدهٔ فارسی/عربی (`ي←ی`، `ك←ک` و نیم‌فاصله).
 */
export function filterLeaderboardGames<T extends LeaderboardGameItem>(
  games: ReadonlyArray<T>,
  activeCounts: Readonly<Record<string, number>> | undefined,
  filterMode: GamePickerFilter,
  query: string,
): T[] {
  const normalizedQuery = normalizeSearchText(query);
  return games.filter((g) => {
    if (filterMode === "active" && (activeCounts?.[g.key] ?? 0) <= 0) {
      return false;
    }
    if (!normalizedQuery) return true;
    return (
      normalizeSearchText(g.name).includes(normalizedQuery) ||
      normalizeSearchText(g.skill).includes(normalizedQuery) ||
      normalizeSearchText(g.key).includes(normalizedQuery)
    );
  });
}

export interface GapBannerInfo {
  tone: "leader" | "chase";
  text: string;
}

/**
 * تولید پیام انگیزشی «فاصله تا رتبهٔ بعدی» برای نمایش بالای/پایین جدول رده‌بندی بازی.
 */
export function buildGapMotivationBanner(board: GameBoard): GapBannerInfo | null {
  const me = board.me;
  if (!me || board.rows.length === 0) return null;

  if (me.rank === 1) {
    return {
      tone: "leader",
      text: "صدرنشین این هفته هستی! با یک دور دیگر جایگاهت را تثبیت کن.",
    };
  }

  let gap = typeof me.gapToNext === "number" ? me.gapToNext : null;
  let targetName = me.nextRankName ?? null;

  if (gap === null && me.rank > 1 && me.rank <= board.rows.length) {
    const above = board.rows[me.rank - 2];
    if (above) {
      const diff = above.xp - me.xp;
      gap = diff > 0 ? diff : 1;
      targetName = above.name;
    }
  }

  if (gap === null || gap <= 0) return null;

  const targetRank = me.rank > 1 ? me.rank - 1 : Math.min(board.rows.length, 10);
  const namePart = targetName ? ` («${targetName}»)` : "";
  return {
    tone: "chase",
    text: `فقط ${faNum(gap)} XP دیگر تا رسیدن به ردهٔ ${faNum(targetRank)}${namePart}!`,
  };
}
