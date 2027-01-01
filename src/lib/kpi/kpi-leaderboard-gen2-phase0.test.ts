/**
 * تست‌های واحد فاز ۰ نقشهٔ راه ارتقای نسل دوم داشبورد سلامت بازی‌ها و رده‌بندی هفتگی:
 * - SSOT برای OPEN_KPI_EVENT / openKpiDashboard و BOOKS
 * - سقف حافظه کش KPI (`MAX_KPI_CACHE_ENTRIES = 64`)، پاکسازی منقضی‌ها و `?refresh=1`
 * - نرمال‌سازی فارسی/عربی (`ي←ی`، `ك←ک`، تطویل، نیم‌فاصله) و تفکیک `gapToNext` از `includeCounts`
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { NextRequest } from "next/server";
import { BOOKS } from "@/data/books/registry";
import { db } from "@/lib/db";
import { OPEN_KPI_EVENT, openKpiDashboard } from "@/lib/kpi-events";
import { OPEN_KPI_DASHBOARD_EVENT, openKpiDashboard as openFromStats } from "@/components/book/stats/analytics-shared";
import { prettyLevel } from "@/components/book/kpi/kpi-helpers";
import { parsePracticeTargetFromLevel } from "@/components/book/kpi/kpi-action-helpers";
import {
  KPI_CACHE_TTL_MS,
  MAX_KPI_CACHE_ENTRIES,
  getKpiCacheSize,
  invalidateKpiCache,
  readKpiCache,
  writeKpiCache,
} from "@/lib/kpi/kpi-cache";
import type { KpiAggregate } from "@/lib/kpi/types";
import { GET as getKpiSessions } from "@/app/api/kpi/sessions/route";
import { GET as getLeaderboard, normalizeLeaderboardNameKey } from "@/app/api/leaderboard/route";
import { buildLeaderboardSnapshot } from "@/app/api/leaderboard/leaderboard-service";

function makeDummyKpi(days: number): KpiAggregate {
  const now = new Date().toISOString();
  return {
    generatedAt: now,
    windowDays: days,
    since: now,
    k1: { sessionsByDay: [], totalStarts: 0 },
    k2: { starts: 0, ends: 0, abandons: 0, abandonRatio: null, medianDurationSec: null },
    k3: { seedEvents: 0, wrongSum: 0, byLevel: [] },
    perGame: [],
  };
}

describe("Gen2 Phase 0 — SSOT & Bounded KPI Cache", () => {
  it("unifies KPI event helpers and derives all book IDs from BOOKS registry", () => {
    assert.equal(OPEN_KPI_DASHBOARD_EVENT, OPEN_KPI_EVENT);
    assert.equal(openFromStats, openKpiDashboard);
    for (const book of BOOKS) {
      assert.deepEqual(parsePracticeTargetFromLevel(`${book.id}:2`), { bookId: book.id, lesson: 2 });
      const label = prettyLevel(`${book.id}:2`);
      assert.ok(label.includes("درس ۲") && !label.startsWith(`${book.id}:`));
    }
  });

  it("caps KPI cache at MAX_KPI_CACHE_ENTRIES and prunes expired keys on write", () => {
    invalidateKpiCache();
    const t0 = 1_000_000;
    for (let i = 0; i < MAX_KPI_CACHE_ENTRIES + 11; i += 1) {
      writeKpiCache(`k:${i}`, makeDummyKpi(7), t0 + i);
    }
    assert.equal(getKpiCacheSize(), MAX_KPI_CACHE_ENTRIES);
    assert.equal(readKpiCache("k:0", t0 + 100), null);
    assert.ok(readKpiCache(`k:${MAX_KPI_CACHE_ENTRIES + 10}`, t0 + 100));
    writeKpiCache("fresh", makeDummyKpi(14), t0 + KPI_CACHE_TTL_MS + 500);
    assert.equal(getKpiCacheSize(), 1);
    invalidateKpiCache();
  });

  it("supports soft rate-limited ?refresh=1 on GET /api/kpi/sessions", async () => {
    invalidateKpiCache();
    const h = { headers: { "x-forwarded-for": "10.9.0.1" } };
    const ctx = { params: Promise.resolve({}) };
    const r1 = await getKpiSessions(new NextRequest("http://localhost:3000/api/kpi/sessions?days=7", h), ctx);
    assert.equal(r1.status, 200);
    const b1 = (await r1.json()) as { generatedAt: string };

    await new Promise((r) => setTimeout(r, 15));
    const r2 = await getKpiSessions(new NextRequest("http://localhost:3000/api/kpi/sessions?days=7&refresh=1", h), ctx);
    assert.equal(r2.status, 200);
    const b2 = (await r2.json()) as { generatedAt: string };
    assert.notEqual(b2.generatedAt, b1.generatedAt);

    const r3 = await getKpiSessions(new NextRequest("http://localhost:3000/api/kpi/sessions?days=7&refresh=1", h), ctx);
    assert.equal(r3.status, 200);
    const b3 = (await r3.json()) as { generatedAt: string };
    assert.equal(b3.generatedAt, b2.generatedAt);
    invalidateKpiCache();
  });
});

describe("Gen2 Phase 0 — Persian/Arabic Normalization & Contract Decoupling", () => {
  it("normalizes Persian/Arabic characters and merges duplicate player spellings", () => {
    assert.equal(normalizeLeaderboardNameKey("علي"), normalizeLeaderboardNameKey("علی"));
    assert.equal(normalizeLeaderboardNameKey("كريم"), normalizeLeaderboardNameKey("کریم"));
    assert.equal(normalizeLeaderboardNameKey("عـلـي"), normalizeLeaderboardNameKey("علی"));
    assert.equal(normalizeLeaderboardNameKey("علی‌رضا"), normalizeLeaderboardNameKey("علی رضا"));
    assert.equal(normalizeLeaderboardNameKey("  Sara   Ahmadi "), "sara ahmadi");

    const snap = buildLeaderboardSnapshot({
      rows: [
        { name: "سارا", userId: null, total: 10, correct: 10, detail: JSON.stringify({ score: 900 }) },
        { name: "علي", userId: null, total: 10, correct: 4, detail: JSON.stringify({ score: 400 }) },
        { name: "عـلـی", userId: null, total: 10, correct: 3, detail: JSON.stringify({ score: 550 }) },
      ],
      userMap: new Map(),
      gameMode: true,
      userId: null,
      sessionUsername: "",
      guestNameParam: "علی",
    });

    assert.equal(snap.rows.length, 2);
    const ali = snap.rows.find((r) => normalizeLeaderboardNameKey(r.name) === "علی");
    assert.equal(ali?.xp, 120);
    assert.equal(ali?.bestScore, 550);
    assert.equal(snap.me?.rank, 2);
    assert.equal(snap.me?.gapToNext, 5);
    assert.equal(snap.me?.nextRankName, "سارا");
  });

  it("returns gapToNext without includeCounts and supports includeCounts=1", async () => {
    const tag = `g2p0_${Date.now()}`;
    const book = "hill-elem";
    const created = await Promise.all([
      db.attempt.create({ data: { book, category: "memory", lesson: 0, duration: 40, name: `Leader_${tag}`, total: 10, correct: 9 } }),
      db.attempt.create({ data: { book, category: "memory", lesson: 0, duration: 40, name: `Chaser_${tag}`, total: 10, correct: 6 } }),
    ]);
    try {
      const q = `book=${book}&category=memory&name=${encodeURIComponent(`Chaser_${tag}`)}`;
      const rPlain = await getLeaderboard(new NextRequest(`http://localhost:3000/api/leaderboard?${q}`, { headers: { "x-forwarded-for": "10.9.1.1" } }));
      const plain = (await rPlain.json()) as { me: { gapToNext?: number; nextRankName?: string | null } | null };
      assert.equal("activeCounts" in plain, false);
      assert.equal(plain.me?.gapToNext, 30);
      assert.equal(plain.me?.nextRankName, `Leader_${tag}`);

      const rCounts = await getLeaderboard(new NextRequest(`http://localhost:3000/api/leaderboard?${q}&includeCounts=1`, { headers: { "x-forwarded-for": "10.9.1.2" } }));
      const withCounts = (await rCounts.json()) as { activeCounts?: Record<string, number> };
      assert.ok((withCounts.activeCounts?.memory ?? 0) >= 2);
    } finally {
      await db.attempt.deleteMany({ where: { id: { in: created.map((c) => c.id) } } });
    }
  });

  it("keeps all Phase 0 files within architectural line limits", () => {
    const limits: Array<[string, number]> = [
      ["src/lib/kpi-events.ts", 50],
      ["src/lib/kpi/kpi-cache.ts", 100],
      ["src/lib/kpi/log-aggregator.ts", 185],
      ["src/app/api/kpi/sessions/route.ts", 100],
      ["src/app/api/leaderboard/route.ts", 130],
      ["src/app/api/leaderboard/leaderboard-service.ts", 180],
      ["src/app/api/leaderboard/leaderboard-meta.ts", 140],
      ["src/components/book/kpi/kpi-helpers.ts", 175],
      ["src/components/book/kpi/kpi-action-helpers.ts", 90],
      ["src/lib/kpi/kpi-leaderboard-gen2-phase0.test.ts", 185],
    ];
    for (const [rel, maxLines] of limits) {
      const lines = readFileSync(join(process.cwd(), rel), "utf8").split("\n").length;
      assert.ok(lines <= maxLines, `${rel} has ${lines} lines (limit ${maxLines})`);
    }
  });
});
