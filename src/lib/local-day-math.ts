/**
 * ریاضیات خالص روز محلی کاربر (Pure TS — ایمن برای سرور و کلاینت).
 * تمام محاسبات روزانه (استریک، هدف روزانه، هیت‌مپ، چالش روزانه) از این منبع واحد استفاده می‌کنند
 * تا اختلاف منطقهٔ زمانی (مثلاً ۰۱:۳۰ بامداد ایران UTC+03:30) باعث جا افتادن روی تاریخ UTC نشود.
 */

export const DAY_MS = 86_400_000;

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

/** شمارهٔ روز محلی از مبدا 1970-01-01 با افست دقیقه‌ای مشخص (مثلاً +210 برای ایران UTC+03:30) */
export function localDayNumberFromOffset(utcMs: number, offsetMinutes: number): number {
  return Math.floor((utcMs + offsetMinutes * 60_000) / DAY_MS);
}

/** کلید تاریخ YYYY-MM-DD با افست دقیقه‌ای مشخص */
export function localDateKeyFromOffset(utcMs: number, offsetMinutes: number): string {
  const d = new Date(utcMs + offsetMinutes * 60_000);
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
}

/** شمارهٔ روز محلی برای تاریخ داده‌شده (پیش‌فرض: اکنون) */
export function localDayNumber(date: Date = new Date()): number {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS);
}

/** کلید تاریخ محلی به شکل YYYY-MM-DD (پیش‌فرض: امروز محلی) */
export function localDateKey(date: Date = new Date()): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/** بازسازی شیء Date در نیمه‌شب محلی از روی شمارهٔ روز محلی */
export function dateFromLocalDay(day: number): Date {
  const utc = new Date(day * DAY_MS);
  return new Date(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate());
}

/** تعداد میلی‌ثانیهٔ باقی‌مانده تا نیمه‌شب محلی بعدی */
export function msUntilLocalMidnight(now: Date = new Date()): number {
  const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  return Math.max(1_000, nextMidnight.getTime() - now.getTime());
}
