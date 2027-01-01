/**
 * توابع ریاضی خالص XP، سطح و مرزهای پیشرفت (بدون "use client").
 * قابل استفادهٔ مشترک در کلاینت (`xp-store.ts`) و سرور (`api/health/route.ts`).
 */

/** سقف XP کامل روزانه — بعد از آن نرخ کمانه‌ای اعمال می‌شود */
export const DAILY_CAP = 400;
/** نرخ کمانه‌ای XP مازاد بر سقف روزانه */
export const BOUNCE_RATE = 0.15;

export interface LevelInfo {
  level: number;
  inLevel: number;
  need: number;
  pct: number;
}

/**
 * محاسبهٔ سطح، XP داخل سطح فعلی و نیاز تا سطح بعدی.
 * ورودی‌های منفی یا NaN به شکل ایمن به ۰ نگاشت می‌شوند تا در محیط سرور/کلاینت کرش نکنند.
 */
export function levelInfo(totalXp: number): LevelInfo {
  const safeXp = Number.isFinite(totalXp) && totalXp > 0 ? Math.floor(totalXp) : 0;
  let level = 1;
  let acc = 0;
  let need = 80;
  while (safeXp >= acc + need) {
    acc += need;
    level += 1;
    need = 80 + (level - 1) * 40;
  }
  const inLevel = safeXp - acc;
  return {
    level,
    inLevel,
    need,
    pct: Math.min(100, Math.round((inLevel / need) * 100)),
  };
}

export function currentLevel(totalXp: number): number {
  return levelInfo(totalXp).level;
}

/**
 * محاسبهٔ خالص XP دریافتی با احتساب سقف روزانه و نرخ کمانه‌ای.
 */
export function computeAwardedXp(
  dayXp: number,
  rawAmount: number,
): { gained: number; capped: boolean } {
  const safeDayXp = Number.isFinite(dayXp) && dayXp > 0 ? Math.floor(dayXp) : 0;
  const requested = Number.isFinite(rawAmount) ? Math.max(0, Math.round(rawAmount)) : 0;
  if (requested === 0) return { gained: 0, capped: false };

  if (safeDayXp >= DAILY_CAP) {
    const gained = Math.round(requested * BOUNCE_RATE);
    return { gained, capped: gained !== requested };
  }

  if (safeDayXp + requested > DAILY_CAP) {
    const full = DAILY_CAP - safeDayXp;
    const rest = requested - full;
    const gained = full + Math.round(rest * BOUNCE_RATE);
    return { gained, capped: true };
  }

  return { gained: requested, capped: false };
}
