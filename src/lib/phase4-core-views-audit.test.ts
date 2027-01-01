import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const PHASE4_FILES = [
  "src/components/book/home-view.tsx",
  "src/components/book/home/home-hero-and-goal.tsx",
  "src/components/book/home/home-challenges-and-stats.tsx",
  "src/components/book/home/home-progress-and-sections.tsx",
  "src/components/book/home/command-hub/today-command-hub.tsx",
  "src/components/book/next-action/next-action-copy.tsx",
  "src/components/book/bookshelf-view.tsx",
  "src/components/book/bookshelf/book-card.tsx",
  "src/components/book/notebook-view.tsx",
  "src/components/book/notebook/use-notebook.ts",
  "src/components/book/notebook/notebook-types.ts",
  "src/components/book/notebook/notebook-practice-view.tsx",
  "src/components/book/notebook/notebook-list-item.tsx",
  "src/components/book/texts-view.tsx",
  "src/components/book/texts/reading-card.tsx",
  "src/components/book/rewards-view.tsx",
  "src/components/book/rewards/rewards-summary-and-missions.tsx",
  "src/components/book/rewards/rewards-shop-and-badges.tsx",
  "src/components/book/rewards/rewards-leaderboard.tsx",
  "src/components/book/kpi-dashboard.tsx",
  "src/components/book/kpi/kpi-helpers.ts",
  "src/components/book/kpi/kpi-sections.tsx",
  "src/components/book/compare-view.tsx",
  "src/components/book/compare/compare-types.ts",
  "src/components/book/compare/compare-charts.tsx",
  "src/components/book/progress-card-generator.tsx",
  "src/components/book/progress-card/canvas-painter.ts",
];

describe("فاز ۴ آمادگی لانچ — ممیزی معماری نماهای هستهٔ کتاب (زیر ۲۰۰ خط)", () => {
  it("تمامی ۳۲ فایل ارکستریتور و زیرماژول‌های فاز ۴ (قدم‌های ۴-۱، ۴-۲ و ۴-۳) زیر سقف ۲۰۰ خط هستند", () => {
    const violations: string[] = [];

    for (const rel of PHASE4_FILES) {
      const full = path.resolve(process.cwd(), rel);
      assert.ok(fs.existsSync(full), `فایل ${rel} باید وجود داشته باشد`);
      const lineCount = fs.readFileSync(full, "utf8").replace(/\n$/, "").split("\n").length;
      if (lineCount > 200) {
        violations.push(`${rel} (${lineCount} خط)`);
      }
    }

    assert.deepEqual(
      violations,
      [],
      `فایل‌های زیر از سقف ۲۰۰ خط عبور کرده‌اند:\n${violations.join("\n")}`,
    );
  });
});
