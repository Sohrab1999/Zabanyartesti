import type { CategoryPoint, ChartPoint } from "@/lib/stats-helpers";
import { OPEN_KPI_EVENT, openKpiDashboard } from "@/lib/kpi-events";

export type { CategoryPoint, ChartPoint };

/** نام رویداد استاندارد باز کردن پنل سلامت و شاخص‌های KPI */
export const OPEN_KPI_DASHBOARD_EVENT = OPEN_KPI_EVENT;

/** باز کردن داشبورد سلامت KPI به‌صورت مستقل و رویدادمحور */
export { openKpiDashboard };

/** استایل یکتای تولتیپ نمودارهای Recharts در کارنامه و مقایسه */
export const ANALYTICS_TOOLTIP_STYLE = {
  background: "var(--card)",
  border: "1px solid var(--border)",
  borderRadius: 12,
  fontSize: 12,
  fontFamily: "inherit",
} as const;
