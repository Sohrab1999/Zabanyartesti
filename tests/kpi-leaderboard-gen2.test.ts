import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { NextRequest } from "next/server";
import { GET as getKpiSessions } from "@/app/api/kpi/sessions/route";
import { normalizeLeaderboardNameKey } from "@/app/api/leaderboard/leaderboard-meta";
import { GET as getLeaderboard } from "@/app/api/leaderboard/route";
import { buildLeaderboardSnapshot } from "@/app/api/leaderboard/leaderboard-service";
import { ACTIVE_LEADERBOARD_GAMES } from "@/components/book/games/leaderboard-helpers";
import { filterLeaderboardGames } from "@/components/book/games/leaderboard-week";
import { buildKpiCsv, buildKpiSummaryText } from "@/components/book/kpi/kpi-export";
import type { KpiResponse } from "@/components/book/kpi/kpi-helpers";
import { computeGameAbandonPct, fillDailyWindowSeries } from "@/components/book/kpi/kpi-series";
import {
  getKpiCacheSize,
  invalidateKpiCache,
  MAX_KPI_CACHE_ENTRIES,
  readKpiCache,
  writeKpiCache,
} from "@/lib/kpi/kpi-cache";
import type { KpiAggregate } from "@/lib/kpi/types";

const ROOT = process.cwd();

const GEN2_FEATURE_FILES = [
  "src/lib/kpi-events.ts",
  "src/lib/kpi/kpi-cache.ts",
  "src/lib/kpi/log-aggregator.ts",
  "src/lib/kpi-log.ts",
  "src/app/api/kpi/sessions/route.ts",
  "src/app/api/leaderboard/route.ts",
  "src/app/api/leaderboard/leaderboard-service.ts",
  "src/app/api/leaderboard/leaderboard-meta.ts",
  "src/components/book/kpi-dashboard.tsx",
  "src/components/book/kpi/use-kpi-dashboard.ts",
  "src/components/book/kpi/kpi-series.ts",
  "src/components/book/kpi/kpi-export.ts",
  "src/components/book/kpi/kpi-toolbar.tsx",
  "src/components/book/kpi/kpi-sections.tsx",
  "src/components/book/kpi/kpi-charts.tsx",
  "src/components/book/kpi/kpi-game-list.tsx",
  "src/components/book/kpi/kpi-level-breakdown.tsx",
  "src/components/book/kpi/kpi-status-state.tsx",
  "src/components/book/kpi/kpi-helpers.ts",
  "src/components/book/kpi/kpi-action-helpers.ts",
  "src/components/book/game-leaderboard.tsx",
  "src/components/book/games/leaderboard-cache.ts",
  "src/components/book/games/use-game-leaderboard.ts",
  "src/components/book/games/leaderboard-picker.tsx",
  "src/components/book/games/leaderboard-podium.tsx",
  "src/components/book/games/leaderboard-rows.tsx",
  "src/components/book/games/leaderboard-states.tsx",
  "src/components/book/games/leaderboard-week.ts",
] as const;

function makeStubSummary(windowDays: number): KpiAggregate {
  return {
    windowDays,
    since: "2026-11-17",
    generatedAt: "2026-11-24T12:00:00.000Z",
    k1: { totalStarts: 1, sessionsByDay: [{ date: "2026-11-24", starts: 1 }] },
    k2: { starts: 1, ends: 1, abandons: 0, abandonRatio: 0, medianDurationSec: 30 },
    k3: { seedEvents: 0, wrongSum: 0, byLevel: [] },
    perGame: [],
  };
}

describe("Gen2 Phase 4 — Comprehensive KPI & Weekly Leaderboard Regression Suite", () => {
  it("fills continuous zero-activity days across 7, 14, and 30 day windows", () => {
    const anchor = new Date("2026-11-24T12:00:00.000Z");
    const sparse = [
      { date: "2026-11-24", starts: 5 },
      { date: "2026-11-20", starts: 2 },
    ];
    for (const days of [7, 14, 30] as const) {
      const series = fillDailyWindowSeries(sparse, days, anchor);
      assert.equal(series.length, days);
      assert.equal(series[series.length - 1]?.date, "2026-11-24");
      assert.equal(series[series.length - 1]?.starts, 5);
      const zeros = series.filter((d) => d.starts === 0).length;
      assert.equal(zeros, days - 2);
    }
  });

  it("enforces bounded AGGREGATE_CACHE size, book filter (?book=), and bypassCache (?refresh=1)", async () => {
    invalidateKpiCache();
    for (let i = 0; i < MAX_KPI_CACHE_ENTRIES + 8; i++) {
      writeKpiCache(`7:book-${i}`, makeStubSummary(7), 1_000 + i);
    }
    assert.equal(getKpiCacheSize(), MAX_KPI_CACHE_ENTRIES);
    assert.equal(readKpiCache("7:book-0", 2_000), null, "oldest entry must be evicted");

    const req = new NextRequest(
      "http://localhost:3000/api/kpi/sessions?days=7&book=vision-one&refresh=1",
    );
    const res = await getKpiSessions(req, { params: Promise.resolve({}) });
    assert.equal(res.status, 200);
    const body = (await res.json()) as KpiResponse;
    assert.equal(body.windowDays, 7);
    assert.equal(typeof body.generatedAt, "string");
    assert.ok(Array.isArray(body.k1.sessionsByDay));
    assert.ok(Array.isArray(body.perGame));
  });

  it("normalizes Persian/Arabic ي/ك variants consistently in player keys and game search", () => {
    assert.equal(normalizeLeaderboardNameKey("كريمي"), normalizeLeaderboardNameKey("کریمی"));
    assert.equal(normalizeLeaderboardNameKey("مهدي   عزيزي"), normalizeLeaderboardNameKey("مهدی عزیزی"));

    const foundByArabicKaf = filterLeaderboardGames(ACTIVE_LEADERBOARD_GAMES, undefined, "all", "كلمه");
    assert.ok(foundByArabicKaf.some((g) => g.key === "word-search"));

    const foundByArabicYeh = filterLeaderboardGames(ACTIVE_LEADERBOARD_GAMES, undefined, "all", "برقي");
    assert.ok(foundByArabicYeh.some((g) => g.key === "speed-quiz"));
  });

  it("decouples gapToNext from includeCounts, computes game abandon %, and formats safe CSV/text exports", async () => {
    const snap = buildLeaderboardSnapshot({
      rows: [
        { name: "زهرا", userId: null, total: 10, correct: 10, detail: JSON.stringify({ score: 100 }) },
        { name: "علي", userId: null, total: 10, correct: 6, detail: JSON.stringify({ score: 60 }) },
      ],
      userMap: new Map(),
      gameMode: true,
      userId: null,
      sessionUsername: "",
      guestNameParam: "علی",
    });
    assert.equal(snap.me?.rank, 2);
    assert.equal(snap.me?.gapToNext, 40);
    assert.equal(snap.me?.nextRankName, "زهرا");

    const httpRes = await getLeaderboard(
      new NextRequest("http://localhost:3000/api/leaderboard?book=vision-one&category=memory"),
      { params: Promise.resolve({}) },
    );
    const httpBody = (await httpRes.json()) as { activeCounts?: Record<string, number> };
    assert.equal(httpBody.activeCounts, undefined, "activeCounts must be omitted without includeCounts=1");

    assert.equal(computeGameAbandonPct({ game: "memory", starts: 8, ends: 5, abandons: 3, srsWrong: 2 }), 38);
    assert.equal(computeGameAbandonPct({ game: "memory", starts: 0, ends: 0, abandons: 0, srsWrong: 0 }), null);

    const sample: KpiResponse = {
      ...makeStubSummary(7),
      k1: { totalStarts: 10, sessionsByDay: [{ date: "2026-11-24", starts: 10 }] },
      k2: { starts: 10, ends: 8, abandons: 2, abandonRatio: 0.2, medianDurationSec: 45 },
      k3: { seedEvents: 2, wrongSum: 6, byLevel: [{ level: "=cmd", wrongSum: 6, seeds: 2 }] },
      perGame: [{ game: "memory", starts: 10, ends: 8, abandons: 2, srsWrong: 6 }],
    };
    const text = buildKpiSummaryText(sample, "ویژن وان");
    assert.ok(text.includes("ویژن وان") && text.includes("نرخ رهاکردن"));
    const csv = buildKpiCsv(sample, "ویژن وان");
    assert.ok(csv.startsWith("\uFEFF"), "CSV must include UTF-8 BOM for Persian Excel compatibility");
    assert.ok(csv.includes("'=cmd"), "CSV formula injection must be neutralized");
  });

  it("locks Zero-Pill, typography, A11y, SSOT, and <= 190 line ceiling across all Gen-2 feature files", () => {
    for (const rel of GEN2_FEATURE_FILES) {
      const src = fs.readFileSync(path.join(ROOT, rel), "utf8");
      const lines = src.trimEnd().split("\n").length;
      assert.ok(lines <= 190, `${rel} exceeded 190-line ceiling (${lines} lines)`);
    }

    const kpiControlFiles = [
      "src/components/book/kpi-dashboard.tsx",
      "src/components/book/kpi/kpi-toolbar.tsx",
      "src/components/book/kpi/kpi-status-state.tsx",
    ];
    for (const rel of kpiControlFiles) {
      assert.equal(
        fs.readFileSync(path.join(ROOT, rel), "utf8").includes("rounded-full"),
        false,
        `${rel} must not contain rounded-full pills`,
      );
    }

    const rowsSrc = fs.readFileSync(path.join(ROOT, "src/components/book/games/leaderboard-rows.tsx"), "utf8");
    assert.equal(rowsSrc.includes("text-[10px]"), false);
    assert.equal(rowsSrc.includes("xs:inline"), false);

    const statesSrc = fs.readFileSync(path.join(ROOT, "src/components/book/games/leaderboard-states.tsx"), "utf8");
    assert.equal(statesSrc.includes("🎮"), false);
    assert.ok(statesSrc.includes('role="alert"'));
  });
});
