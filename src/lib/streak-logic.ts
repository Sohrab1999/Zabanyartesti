/**
 * منطق خالص زنجیرهٔ روزانه (Streak) و محافظ یخ‌زننده (Streak Freeze).
 * تفکیک از لایهٔ ذخیره‌سازی برای تست‌پذیری قطعی.
 */

export interface StreakData {
  count: number;
  best: number;
  /** شمارهٔ روز محلی آخرین فعالیت ثبت‌شده */
  lastDay: number;
  /** تعداد یخ‌های محافظ انبارشده (سقف ۷ عدد) */
  freezes: number;
  /** شمارهٔ روز محلی آخرین باری که محافظ یخ زنجیره را نجات داد */
  lastFreezeSavedDay?: number;
  /** تعداد یخ مصرف‌شده در آخرین نجات */
  lastFreezeConsumed?: number;
}

export interface StreakStatus extends StreakData {
  /** آیا فعالیت امروز ثبت شده است؟ */
  isDoneToday: boolean;
  /** آیا زنجیرهٔ فعال در خطر شکست است (امروز هنوز تکمیل نشده)؟ */
  isAtRisk: boolean;
  /** تعداد روزهای زنجیرهٔ موثر با در نظر گرفتن وضعیت امروز و یخ‌های موجود */
  effectiveCount: number;
  /** آیا زنجیرهٔ قبلی به دلیل غیبت بدون یخ کافی شکسته است؟ */
  wasBroken: boolean;
  /** طول زنجیرهٔ ازدست‌رفته پیش از شکست (برای پیام انگیزشی شروع دوباره) */
  brokenPreviousCount: number;
  /** آیا زنجیرهٔ امروز به کمک محافظ یخ نجات پیدا کرده است؟ */
  savedByFreezeToday: boolean;
}

export const EMPTY_STREAK: StreakData = {
  count: 0,
  best: 0,
  lastDay: 0,
  freezes: 0,
};

export const MAX_STREAK_FREEZES = 7;

/**
 * اعمال ثبت فعالیت در روز `today`.
 * - اگر امروز قبلاً ثبت شده یا ساعت سیستم عقب رفته، بدون تغییر برمی‌گردد.
 * - اگر دیروز ثبت شده (`lastDay === today - 1`)، زنجیره ۱ روز افزایش می‌یابد.
 * - اگر شکاف غیبت (`gap`) وجود دارد، فقط زمانی یخ مصرف می‌شود که `freezes >= gap` باشد؛
 *   در غیر این صورت زنجیره به ۱ ریست می‌شود و یخ‌ها هدر نمی‌روند.
 */
export function applyStreakTouch(cur: StreakData, today: number): StreakData {
  if (cur.lastDay >= today) {
    return cur;
  }

  if (cur.count > 0 && cur.lastDay === today - 1) {
    const nextCount = cur.count + 1;
    return {
      ...cur,
      count: nextCount,
      best: Math.max(cur.best, nextCount),
      lastDay: today,
      lastFreezeSavedDay: undefined,
      lastFreezeConsumed: undefined,
    };
  }

  const gap = cur.lastDay > 0 ? today - cur.lastDay - 1 : 0;
  const hadStreak = cur.count > 0;
  const useFreeze = hadStreak && gap > 0 && cur.freezes >= gap;

  if (useFreeze) {
    const nextCount = cur.count + 1;
    return {
      ...cur,
      freezes: cur.freezes - gap,
      count: nextCount,
      best: Math.max(cur.best, nextCount),
      lastDay: today,
      lastFreezeSavedDay: today,
      lastFreezeConsumed: gap,
    };
  }

  return {
    ...cur,
    count: 1,
    best: Math.max(cur.best, 1),
    lastDay: today,
    lastFreezeSavedDay: undefined,
    lastFreezeConsumed: undefined,
  };
}

/**
 * محاسبهٔ وضعیت زندهٔ زنجیره در روز `today`:
 * - `isDoneToday`: امروز حداقل یک فعالیت معتبر ثبت شده.
 * - `isAtRisk`: زنجیره فعال است و `lastDay === today - 1` (یا با یخ‌های موجود هنوز قابل نجات است) اما امروز ثبت نشده.
 * - `wasBroken`: زنجیرهٔ قبلی (`count > 0`) منقضی شده و `effectiveCount === 0` است.
 */
export function computeStreakStatus(cur: StreakData, today: number): StreakStatus {
  const isDoneToday = cur.count > 0 && cur.lastDay >= today;
  const gap = cur.lastDay > 0 ? Math.max(0, today - cur.lastDay - 1) : 0;
  const isRecoverableWithFreeze = cur.count > 0 && gap > 0 && cur.freezes >= gap;
  const isAtRisk =
    cur.count > 0 &&
    !isDoneToday &&
    (cur.lastDay === today - 1 || isRecoverableWithFreeze);
  const effectiveCount = isDoneToday || isAtRisk ? cur.count : 0;
  const wasBroken = cur.count > 0 && effectiveCount === 0;
  const brokenPreviousCount = wasBroken ? cur.count : 0;
  const savedByFreezeToday =
    isDoneToday &&
    cur.lastFreezeSavedDay === today &&
    (cur.lastFreezeConsumed ?? 0) > 0;

  return {
    ...cur,
    isDoneToday,
    isAtRisk,
    effectiveCount,
    wasBroken,
    brokenPreviousCount,
    savedByFreezeToday,
  };
}
