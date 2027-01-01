import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

const ROOT = process.cwd();

const PHASE3_UI_FILES = [
  "src/components/book/kpi-dashboard.tsx",
  "src/components/book/kpi/kpi-toolbar.tsx",
  "src/components/book/kpi/kpi-sections.tsx",
  "src/components/book/kpi/kpi-charts.tsx",
  "src/components/book/kpi/kpi-game-list.tsx",
  "src/components/book/kpi/kpi-level-breakdown.tsx",
  "src/components/book/kpi/kpi-status-state.tsx",
  "src/components/book/game-leaderboard.tsx",
  "src/components/book/games/leaderboard-picker.tsx",
  "src/components/book/games/leaderboard-podium.tsx",
  "src/components/book/games/leaderboard-rows.tsx",
  "src/components/book/games/leaderboard-states.tsx",
] as const;

function readSource(relPath: string): string {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

describe("Gen2 Phase 3 — Zero-Pill, Typography, Touch Ergonomics & A11y Audit", () => {
  it("enforces zero text below 11px, zero dead xs: prefixes, and file size caps across all KPI & Leaderboard UI files", () => {
    for (const rel of PHASE3_UI_FILES) {
      const src = readSource(rel);
      const lines = src.trimEnd().split("\n").length;
      const cap = rel.endsWith("game-leaderboard.tsx") ? 140 : 185;
      assert.ok(lines <= cap, `${rel} has ${lines} lines (limit ${cap})`);
      assert.equal(/text-\[(?:8|9|10)px\]/.test(src), false, `${rel} must not contain sub-11px text`);
      assert.equal(/\bxs:/.test(src), false, `${rel} must not contain dead Tailwind xs: breakpoint`);
    }
  });

  it("enforces Zero-Pill controls on KPI dashboard and removes static pill chip from GameLeaderboard", () => {
    const kpiControls = [
      "src/components/book/kpi-dashboard.tsx",
      "src/components/book/kpi/kpi-toolbar.tsx",
      "src/components/book/kpi/kpi-status-state.tsx",
    ];
    for (const rel of kpiControls) {
      assert.equal(readSource(rel).includes("rounded-full"), false, `${rel} must not use rounded-full pills`);
    }

    const kpiDash = readSource("src/components/book/kpi-dashboard.tsx");
    const privacyCount = (kpiDash.match(/بدون دادهٔ شخصی/g) ?? []).length;
    assert.equal(privacyCount, 1, "privacy notice must appear exactly once in KpiDashboard footer");
    assert.ok(kpiDash.includes("ShieldCheck"), "footer privacy notice must render ShieldCheck icon");

    const board = readSource("src/components/book/game-leaderboard.tsx");
    assert.equal(board.includes("این هفته · تاپ ۱۰"), false, "static pill chip must be removed");
    assert.ok(board.includes("تاپ ۱۰"), "unboxed metadata must still show تاپ ۱۰");
  });

  it("enforces A11y role=alert, Lucide error icons, 32x32 search clear hit target, and focus-visible rings", () => {
    const kpiStatus = readSource("src/components/book/kpi/kpi-status-state.tsx");
    assert.ok(kpiStatus.includes('role="alert"'), "KpiStatusState error must have role=alert");
    assert.ok(kpiStatus.includes("min-h-11"), "KpiStatusState primary CTA must meet 44px touch height");

    const boardStates = readSource("src/components/book/games/leaderboard-states.tsx");
    assert.ok(boardStates.includes('role="alert"'), "LeaderboardErrorState must have role=alert");
    assert.ok(boardStates.includes("TriangleAlert"), "LeaderboardErrorState must use Lucide TriangleAlert");
    assert.equal(boardStates.includes("🎮"), false, "LeaderboardErrorState must not use raw emoji");

    const picker = readSource("src/components/book/games/leaderboard-picker.tsx");
    assert.ok(
      picker.includes("flex h-8 w-8") && picker.includes('aria-label="پاک کردن جست‌وجوی بازی"'),
      "search clear X button must have 32x32 centered hit target",
    );
    assert.ok(
      (picker.match(/focus-visible:ring-2/g) ?? []).length >= 5,
      "all interactive controls in LeaderboardPicker must have visible focus rings",
    );
  });

  it("enforces WCAG AA amber contrast (no low-contrast text-amber-600 on light text surfaces)", () => {
    const textAmberFiles = [
      "src/components/book/kpi/kpi-sections.tsx",
      "src/components/book/kpi/kpi-game-list.tsx",
      "src/components/book/games/leaderboard-podium.tsx",
      "src/components/book/games/leaderboard-rows.tsx",
    ];
    for (const rel of textAmberFiles) {
      assert.equal(
        readSource(rel).includes("text-amber-600"),
        false,
        `${rel} must use text-amber-700/800 instead of low-contrast text-amber-600`,
      );
    }
  });
});
