/**
 * توابع خالص تحلیل سری زمانی، نرخ رهاکردن هر بازی و نگاشت کلید بازی‌های قابل‌اجرا برای داشبورد KPI.
 * مستقل از DOM و کاملاً قابل تست واحد در Node.
 */

import { isPlayableGameKey, type PlayableGameKey } from "@/lib/games-catalog";
import type { DayCount, GameRow } from "./kpi-helpers";

const DAY_MS = 86_400_000;

/** تبدیل تاریخ به کلید استاندارد `YYYY-MM-DD` (هم‌تراز با `dayKeyOf` در `log-aggregator.ts`) */
function toUtcDayKey(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

/**
 * تولید سری پیوستهٔ تمام روزهای پنجرهٔ زمانی (مثلاً ۷، ۱۴ یا ۳۰ روز اخیر)
 * و پرکردن روزهای بدون فعالیت با `starts: 0` تا محور زمانی صادقانه نمایش داده شود.
 */
export function fillDailyWindowSeries(
  days: ReadonlyArray<DayCount>,
  windowDays: number,
  now: Date | string | number = new Date(),
): DayCount[] {
  const safeWindow = Math.min(90, Math.max(1, Math.floor(windowDays) || 7));
  const parsedNow =
    now instanceof Date
      ? now.getTime()
      : typeof now === "number"
        ? now
        : Date.parse(now);
  const anchorMs = Number.isFinite(parsedNow) ? parsedNow : Date.now();

  // گرد کردن به ابتدای روز UTC برای پایداری کامل در مرزهای زمانی
  const anchorDate = new Date(anchorMs);
  const endUtcMs = Date.UTC(
    anchorDate.getUTCFullYear(),
    anchorDate.getUTCMonth(),
    anchorDate.getUTCDate(),
  );

  const lookup = new Map<string, number>();
  for (const item of days) {
    if (!item.date) continue;
    const key = item.date.slice(0, 10);
    const val = Number.isFinite(item.starts) && item.starts > 0 ? Math.floor(item.starts) : 0;
    lookup.set(key, (lookup.get(key) ?? 0) + val);
  }

  const series: DayCount[] = [];
  for (let offset = safeWindow - 1; offset >= 0; offset -= 1) {
    const key = toUtcDayKey(endUtcMs - offset * DAY_MS);
    series.push({
      date: key,
      starts: lookup.get(key) ?? 0,
    });
  }

  return series;
}

/** محاسبهٔ درصد رهاکردن هر بازی (`0..100`) یا `null` در نبود شروع */
export function computeGameAbandonPct(row: Pick<GameRow, "starts" | "abandons">): number | null {
  if (!Number.isFinite(row.starts) || row.starts <= 0) return null;
  const clampedAbandons = Math.max(0, Math.min(row.starts, row.abandons));
  return Math.round((clampedAbandons / row.starts) * 100);
}

const LEGACY_LAUNCH_ALIASES: Record<string, PlayableGameKey> = {
  fps: "fps-shooter",
  match: "memory",
};

/**
 * تشخیص کلید استاندارد بازی قابل‌اجرا از نام بازی ثبت‌شده در تله‌متری KPI.
 * برای کلیدهای غیربازی (مثل `quiz` یا `falling`) مقدار `null` برمی‌گرداند.
 */
export function resolveLaunchableGameKey(rawGame: string): PlayableGameKey | null {
  const clean = (rawGame ?? "").trim().toLowerCase();
  if (!clean) return null;
  if (isPlayableGameKey(clean)) return clean;
  return LEGACY_LAUNCH_ALIASES[clean] ?? null;
}
