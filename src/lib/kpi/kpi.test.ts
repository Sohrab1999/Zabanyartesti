/**
 * تست‌های واحد زیرساخت KPI (فاز ۳ نقشهٔ راه جامع):
 * - پارس خطوط لاگ (`parseClientLogLine`)
 * - محاسبهٔ خالص K1/K2/K3 (`computeKpiFromEvents`)
 * - عملکرد کش حافظهٔ ۶۰ ثانیه‌ای (`aggregateKpi` زیر 5ms در فراخوانی دوم) و ابطال کش (`invalidateKpiCache`)
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";
import {
  aggregateKpi,
  computeKpiFromEvents,
  invalidateKpiCache,
  parseClientLogLine,
  type ClientLogEvent,
} from "../kpi-log";

describe("kpi-log modular pipeline & 60s TTL cache", () => {
  it("parses valid client-log JSON lines and ignores non-client-log or malformed lines", () => {
    assert.equal(parseClientLogLine("   "), null);
    assert.equal(parseClientLogLine("▲ Next.js 16.4.3"), null);
    assert.equal(
      parseClientLogLine(JSON.stringify({ t: "2026-11-02T10:00:00.000Z", route: "other", message: "x" })),
      null,
    );

    const valid = parseClientLogLine(
      JSON.stringify({
        t: "2026-11-02T10:00:00.000Z",
        route: "client-log",
        message: "game_session_start",
        extra: { game: "memory" },
      }),
    );
    assert.ok(valid);
    assert.equal(valid.event.extra?.game, "memory");
    assert.equal(valid.ts, Date.parse("2026-11-02T10:00:00.000Z"));
  });

  it("computes K1, K2, K3, and perGame metrics accurately from events", () => {
    const events: ClientLogEvent[] = [
      { t: "2026-11-01T08:00:00.000Z", route: "client-log", message: "game_session_start", extra: { game: "memory" } },
      { t: "2026-11-01T08:02:00.000Z", route: "client-log", message: "game_session_end", extra: { game: "memory", duration: "100" } },
      { t: "2026-11-02T09:00:00.000Z", route: "client-log", message: "game_session_start", extra: { game: "fps" } },
      { t: "2026-11-02T09:01:00.000Z", route: "client-log", message: "game_session_abandon", extra: { game: "fps", duration: "40" } },
      { t: "2026-11-02T09:01:30.000Z", route: "client-log", message: "game_srs_seed", extra: { game: "fps", level: "vision-one:1", wrong: "3" } },
    ];

    const sinceMs = Date.parse("2026-10-27T00:00:00.000Z");
    const nowMs = Date.parse("2026-11-02T12:00:00.000Z");
    const agg = computeKpiFromEvents(events, 7, sinceMs, nowMs);

    assert.equal(agg.k1.totalStarts, 2);
    assert.equal(agg.k1.sessionsByDay.length, 2);
    assert.equal(agg.k2.starts, 2);
    assert.equal(agg.k2.ends, 1);
    assert.equal(agg.k2.abandons, 1);
    assert.equal(agg.k2.abandonRatio, 0.5);
    assert.equal(agg.k2.medianDurationSec, 70);
    assert.equal(agg.k3.seedEvents, 1);
    assert.equal(agg.k3.wrongSum, 3);
    assert.equal(agg.k3.byLevel[0]?.level, "vision-one:1");
  });

  it("serves second aggregateKpi call from 60s TTL memory cache in under 5ms and supports invalidation", () => {
    invalidateKpiCache();
    const first = aggregateKpi(7);

    const t0 = performance.now();
    const second = aggregateKpi(7);
    const elapsedMs = performance.now() - t0;

    assert.strictEqual(first, second, "Expected cached object reference on second call");
    assert.ok(elapsedMs < 5, `Expected cached call < 5ms, got ${elapsedMs.toFixed(2)}ms`);

    invalidateKpiCache();
    const third = aggregateKpi(7);
    assert.notStrictEqual(first, third, "Expected fresh object reference after cache invalidation");
  });
});
