/**
 * تست‌های واحد فاز ۱ نقشهٔ راه ارتقای نسل دوم داشبورد سلامت بازی‌ها و رده‌بندی هفتگی:
 * - تولید سری پیوستهٔ روزانه (`fillDailyWindowSeries`) برای پنجره‌های ۷، ۱۴ و ۳۰ روزه با پرکردن روزهای صفر
 * - محاسبهٔ درصد رهاکردن هر بازی (`computeGameAbandonPct`) و تشخیص کلید قابل‌اجرا (`resolveLaunchableGameKey`)
 * - تولید خلاصهٔ متنی فارسی و CSV ایمن (BOM + خنثی‌سازی تزریق فرمول) در `kpi-export.ts`
 * - قفل سقف حجم فایل‌ها (`<= 185` خط) و حذف اسکرول تودرتو از بخش بازی‌های KPI
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  computeGameAbandonPct,
  fillDailyWindowSeries,
  resolveLaunchableGameKey,
} from "@/components/book/kpi/kpi-series";
import { buildKpiCsv, buildKpiSummaryText } from "@/components/book/kpi/kpi-export";
import type { KpiResponse } from "@/components/book/kpi/kpi-helpers";

function makeSampleKpi(): KpiResponse {
  return {
    generatedAt: "2026-11-24T12:00:00.000Z",
    windowDays: 7,
    k1: {
      totalStarts: 14,
      sessionsByDay: [
        { date: "2026-11-19", starts: 5 },
        { date: "2026-11-24", starts: 9 },
      ],
    },
    k2: {
      starts: 14,
      ends: 10,
      abandons: 4,
      abandonRatio: 0.286,
      medianDurationSec: 75,
    },
    k3: {
      seedEvents: 6,
      wrongSum: 18,
      byLevel: [
        { level: "vision-one:2", seeds: 4, wrongSum: 12 },
        { level: "=SUM(A1:A2)", seeds: 2, wrongSum: 6 },
      ],
    },
    perGame: [
      { game: "memory", starts: 8, ends: 7, abandons: 1, srsWrong: 4 },
      { game: "fps", starts: 6, ends: 3, abandons: 3, srsWrong: 14 },
    ],
  };
}

describe("Gen2 Phase 1 — Continuous Daily Series & Game Health Helpers", () => {
  it("fillDailyWindowSeries fills zero-activity gaps across 7, 14, and 30 day windows", () => {
    const anchor = "2026-11-24T15:30:00.000Z";
    const s7 = fillDailyWindowSeries(
      [
        { date: "2026-11-24", starts: 6 },
        { date: "2026-11-19", starts: 2 },
      ],
      7,
      anchor,
    );

    assert.equal(s7.length, 7);
    assert.equal(s7[0]?.date, "2026-11-18");
    assert.equal(s7[6]?.date, "2026-11-24");
    assert.equal(s7[0]?.starts, 0);
    assert.equal(s7[1]?.starts, 2);
    assert.equal(s7[2]?.starts, 0);
    assert.equal(s7[6]?.starts, 6);

    const s14 = fillDailyWindowSeries([], 14, anchor);
    assert.equal(s14.length, 14);
    assert.equal(s14.every((d) => d.starts === 0), true);

    const s30 = fillDailyWindowSeries([{ date: "2026-11-01", starts: 3 }], 30, anchor);
    assert.equal(s30.length, 30);
    assert.equal(s30.find((d) => d.date === "2026-11-01")?.starts, 3);
  });

  it("computeGameAbandonPct & resolveLaunchableGameKey handle edge cases and legacy aliases", () => {
    assert.equal(computeGameAbandonPct({ starts: 0, abandons: 0 }), null);
    assert.equal(computeGameAbandonPct({ starts: 8, abandons: 1 }), 13);
    assert.equal(computeGameAbandonPct({ starts: 4, abandons: 2 }), 50);
    assert.equal(computeGameAbandonPct({ starts: 2, abandons: 5 }), 100);

    assert.equal(resolveLaunchableGameKey("memory"), "memory");
    assert.equal(resolveLaunchableGameKey("fps"), "fps-shooter");
    assert.equal(resolveLaunchableGameKey("match"), "memory");
    assert.equal(resolveLaunchableGameKey("quiz"), null);
    assert.equal(resolveLaunchableGameKey("unknown-game"), null);
  });
});

describe("Gen2 Phase 1 — Teacher/Parent Export & Architectural Guards", () => {
  it("buildKpiSummaryText & buildKpiCsv generate anonymous Persian reports and neutralize CSV formulas", () => {
    const sample = makeSampleKpi();
    const summary = buildKpiSummaryText(sample, "ویژن وان");
    assert.ok(summary.includes("ویژن وان"));
    assert.ok(summary.includes("۱۴"));
    assert.ok(summary.includes("۲۹٪"));
    assert.ok(summary.includes("تطبیق حافظه"));
    assert.ok(summary.includes("شوتر آموزشی"));
    assert.ok(summary.includes("۵۰٪ رها"));
    assert.ok(summary.includes("بدون دادهٔ شخصی"));

    const csv = buildKpiCsv(sample, "ویژن وان");
    assert.equal(csv.startsWith("\uFEFF"), true, "CSV must start with UTF-8 BOM");
    assert.ok(csv.includes("تطبیق حافظه"));
    assert.ok(csv.includes("50%"));
    assert.ok(csv.includes("'=SUM(A1:A2)"), "Formula injection cell must be prefixed with apostrophe");
  });

  it("enforces architectural line caps (<= 185) and removes nested overflow-y-auto in KPI game list", () => {
    const limits: Array<[string, number]> = [
      ["src/components/book/kpi/kpi-series.ts", 100],
      ["src/components/book/kpi/kpi-export.ts", 130],
      ["src/components/book/kpi/kpi-toolbar.tsx", 155],
      ["src/components/book/kpi/kpi-game-list.tsx", 155],
      ["src/components/book/kpi/kpi-charts.tsx", 130],
      ["src/components/book/kpi/kpi-level-breakdown.tsx", 120],
      ["src/components/book/kpi/kpi-status-state.tsx", 120],
      ["src/components/book/kpi/kpi-sections.tsx", 120],
      ["src/components/book/kpi/use-kpi-dashboard.ts", 180],
      ["src/components/book/kpi-dashboard.tsx", 125],
      ["src/lib/kpi/kpi-leaderboard-gen2-phase1.test.ts", 160],
    ];
    for (const [rel, maxLines] of limits) {
      const lines = readFileSync(join(process.cwd(), rel), "utf8").split("\n").length;
      assert.ok(lines <= maxLines, `${rel} has ${lines} lines (limit ${maxLines})`);
    }

    const gameListSrc = readFileSync(
      join(process.cwd(), "src/components/book/kpi/kpi-game-list.tsx"),
      "utf8",
    );
    assert.equal(gameListSrc.includes("max-h-72"), false);
    assert.equal(gameListSrc.includes("overflow-y-auto"), false);
  });
});
