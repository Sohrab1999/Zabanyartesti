/**
 * ابزارک خالص ساخت گزارش خلاصهٔ متنی و خروجی CSV بی‌نام برای معلم و خانواده.
 * بدون هیچ دادهٔ شخصی (PII) و با محافظت در برابر تزریق فرمول در اکسل/گوگل‌شیت.
 */

import { faNum } from "@/lib/class-store";
import { fmtDuration, GAME_LABELS, prettyLevel, type KpiResponse } from "./kpi-helpers";
import { computeGameAbandonPct } from "./kpi-series";

/** خنثی‌سازی کاراکترهای شروع فرمول در CSV (`=`, `+`, `-`, `@`, تب و خط جدید) */
function escapeCsvCell(value: string | number): string {
  let raw = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(raw)) {
    raw = `'${raw}`;
  }
  if (/[",\r\n]/.test(raw)) {
    return `"${raw.replace(/"/g, '""')}"`;
  }
  return raw;
}

/** تولید گزارش کوتاه و خوانای فارسی برای کپی در پیام‌رسان کلاس یا گزارش والدین */
export function buildKpiSummaryText(data: KpiResponse, scopeLabel: string): string {
  const abandonPct =
    data.k2.abandonRatio !== null ? `${faNum(Math.round(data.k2.abandonRatio * 100))}٪` : "—";
  const medianDur =
    data.k2.medianDurationSec !== null ? fmtDuration(data.k2.medianDurationSec) : "—";
  const activeDays = data.k1.sessionsByDay.filter((d) => d.starts > 0).length;

  const lines: string[] = [
    `گزارش سلامت بازی‌ها — ${scopeLabel} (${faNum(data.windowDays)} روز اخیر)`,
    `• شروع دورها: ${faNum(data.k1.totalStarts)} (${faNum(activeDays)} روز فعال از ${faNum(data.windowDays)} روز)`,
    `• نرخ رهاکردن: ${abandonPct} | میانهٔ مدت دور: ${medianDur}`,
    `• خطاهای ثبت‌شده: ${faNum(data.k3.wrongSum)} (${faNum(data.k3.seedEvents)} رویداد یادگیری)`,
  ];

  if (data.k3.byLevel.length > 0) {
    lines.push("• درس‌های نیازمند تمرین بیشتر:");
    for (const lvl of data.k3.byLevel.slice(0, 3)) {
      lines.push(`  - ${prettyLevel(lvl.level)}: ${faNum(lvl.wrongSum)} خطا`);
    }
  }

  if (data.perGame.length > 0) {
    lines.push("• بازی‌های پرتکرار:");
    for (const g of data.perGame.slice(0, 5)) {
      const pct = computeGameAbandonPct(g);
      const abandonPart = pct !== null && g.abandons > 0 ? ` (${faNum(pct)}٪ رها)` : "";
      lines.push(`  - ${GAME_LABELS[g.game] ?? g.game}: ${faNum(g.starts)} شروع${abandonPart}`);
    }
  }

  lines.push("بدون دادهٔ شخصی — فقط شمارش بی‌نام رُندها.");
  return lines.join("\n");
}

/** تولید فایل CSV با BOM جهت نمایش صحیح فارسی در Excel */
export function buildKpiCsv(data: KpiResponse, scopeLabel: string): string {
  const rows: string[][] = [
    ["بخش", "عنوان", "شروع / رویداد", "رهاکردن", "درصد رهاکردن", "خطاها", "دامنه"],
    [
      "خلاصه",
      `${data.windowDays} روز اخیر`,
      String(data.k1.totalStarts),
      String(data.k2.abandons),
      data.k2.abandonRatio !== null ? `${Math.round(data.k2.abandonRatio * 100)}%` : "-",
      String(data.k3.wrongSum),
      scopeLabel,
    ],
  ];

  for (const g of data.perGame) {
    const pct = computeGameAbandonPct(g);
    rows.push([
      "بازی",
      GAME_LABELS[g.game] ?? g.game,
      String(g.starts),
      String(g.abandons),
      pct !== null ? `${pct}%` : "-",
      String(g.srsWrong),
      scopeLabel,
    ]);
  }

  for (const lvl of data.k3.byLevel) {
    rows.push([
      "درس/اسکوپ",
      prettyLevel(lvl.level),
      String(lvl.seeds),
      "0",
      "-",
      String(lvl.wrongSum),
      scopeLabel,
    ]);
  }

  const body = rows.map((row) => row.map(escapeCsvCell).join(",")).join("\r\n");
  return `\uFEFF${body}`;
}

/** دانلود مستقیم فایل CSV گزارش در مرورگر */
export function downloadKpiCsv(data: KpiResponse, scopeLabel: string, scopeKey: string): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  const csv = buildKpiCsv(data, scopeLabel);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const datePart = data.generatedAt.slice(0, 10) || "report";
  const safeScope = scopeKey.replace(/[^a-z0-9-]/gi, "") || "all";

  const link = document.createElement("a");
  link.href = url;
  link.download = `kpi-${safeScope}-${data.windowDays}d-${datePart}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
