/**
 * منبع حقیقت واحد رویداد بازکردن داشبورد سلامت بازی‌ها (KPI).
 * تمام نقاط ورود (هاب بازی‌ها، کارنامه، جست‌وجوی سراسری و رده‌بندی) از این ماژول استفاده می‌کنند.
 */

export const OPEN_KPI_EVENT = "visionone:open-kpi";

/** ارسال رویداد ایمن برای بازکردن مودال داشبورد سلامت بازی‌ها در کلاینت */
export function openKpiDashboard(): void {
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(new CustomEvent(OPEN_KPI_EVENT));
  } catch {
    /* noop */
  }
}
