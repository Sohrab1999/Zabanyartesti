/**
 * تست‌های واحد فاز ۱ و ۲ نقشهٔ راه ارتقای داشبورد سلامت بازی‌ها و رده‌بندی هفتگی:
 * - P1-1: منبع حقیقت واحد کاتالوگ (۱۶ بازی واقعی بدون بازی شبح + حفظ سازگاری ۲۲ کلید چالش)
 * - P1-3: بازنویسی خالص prettyLevel (پوشش تمام بازی‌ها و صفر NaN)
 * - P2-1..P2-3: نوشتن پایدار JSONL ← خواندن + حذف تکرار ← فیلتر کتاب (?book=) ← K3 ← چرخش و ابطال کش
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  ALL_GAME_CATALOG,
  KPI_GAME_LABELS,
  PLAYABLE_GAME_CATALOG,
  isPlayableGameKey,
} from "../games-catalog";
import { ACTIVE_LEADERBOARD_GAMES, LEADERBOARD_GAMES } from "../../components/book/games/leaderboard-helpers";
import { GAME_LABELS, prettyLevel } from "../../components/book/kpi/kpi-helpers";
import {
  aggregateKpi,
  appendKpiEventLine,
  clearArchiveCache,
  computeKpiFromEvents,
  invalidateKpiCache,
  isKpiEventMessage,
  normalizeKpiBookFilter,
  readClientLogEvents,
  rotateKpiEventsIfNeeded,
} from "../kpi-log";
import { formatLogLine } from "../../app/api/_lib/logger";

describe("Phase 1 — Single-source games catalog & prettyLevel parser", () => {
  it("exposes exactly 16 playable games with no phantom games in ACTIVE_LEADERBOARD_GAMES", () => {
    assert.equal(PLAYABLE_GAME_CATALOG.length, 16);
    assert.equal(ACTIVE_LEADERBOARD_GAMES.length, 16);
    assert.equal(ALL_GAME_CATALOG.length, 22);
    assert.equal(LEADERBOARD_GAMES.length, 22);

    const phantomKeys = ["spelling-bee", "20-questions", "odd-one-out", "riddles", "proverbs", "connections"];
    const activeKeys = new Set(ACTIVE_LEADERBOARD_GAMES.map((g) => g.key));
    for (const k of phantomKeys) {
      assert.equal(activeKeys.has(k as never), false, `Phantom game ${k} must not appear in UI`);
      assert.equal(isPlayableGameKey(k), false);
    }

    for (const g of PLAYABLE_GAME_CATALOG) {
      assert.equal(GAME_LABELS[g.key], g.name);
      assert.equal(KPI_GAME_LABELS[g.key], g.name);
    }
    assert.equal(GAME_LABELS.quiz, "آزمون");
  });

  it("prettyLevel formats every real game telemetry pattern and never outputs NaN", () => {
    const samples: Array<[string, string]> = [
      ["rounds:5:bot", "۵ راند · مقابل ربات"],
      ["players:2+bot", "۲ نفره · با ربات"],
      ["players:3", "۳ نفره"],
      ["stage:4", "مرحلهٔ ۴"],
      ["daily", "چالش روزانه"],
      ["endless:5", "بی‌پایان · ۵ حرفی"],
      ["lesson-2", "درس ۲"],
      ["all", "همهٔ درس‌ها"],
      ["vision-one:3", "ویژن وان · درس ۳"],
      ["synonym-clash-tap:hard", "نبرد مترادف · لمسی · درجهٔ سخت"],
      ["rapid-fire:high", "آتش سریع · کیفیت عادی"],
      ["2:vocabulary:60:normal", "درس ۲ · واژگان · ۶۰ ثانیه · عادی"],
      ["all:grammar:endless", "همهٔ درس‌ها · گرامر · بی‌پایان"],
    ];

    for (const [input, expected] of samples) {
      const out = prettyLevel(input);
      assert.equal(out, expected, `prettyLevel("${input}")`);
      assert.equal(out.includes("NaN"), false, `Unexpected NaN for "${input}": ${out}`);
    }

    for (const raw of ["", "rounds:x:y", "a:b:notanumber", "foo:bar:baz:qux", "   "]) {
      const out = prettyLevel(raw);
      assert.equal(out.includes("NaN"), false, `Adversarial input "${raw}" produced NaN: ${out}`);
    }
  });
});

describe("Phase 2 — Persistent JSONL KPI pipeline, deduplication, book filter, K3 & rotation", () => {
  it("appends KPI events to isolated JSONL file, deduplicates by requestId, filters by book, and rotates cleanly", () => {
    const dir = mkdtempSync(join(tmpdir(), "visionone-kpi-test-"));
    const kpiFile = join(dir, "kpi-events.jsonl");
    const prevEnv = process.env.VISIONONE_KPI_EVENTS_PATH;
    process.env.VISIONONE_KPI_EVENTS_PATH = kpiFile;

    try {
      invalidateKpiCache();
      clearArchiveCache();

      assert.equal(isKpiEventMessage("game_session_start"), true);
      assert.equal(isKpiEventMessage("game_srs_seed"), true);
      assert.equal(isKpiEventMessage("random_error"), false);
      assert.equal(normalizeKpiBookFilter("  VISION-ONE  "), "vision-one");
      assert.equal(normalizeKpiBookFilter("all"), "");
      assert.equal(normalizeKpiBookFilter("../etc"), "");

      const now = new Date();
      const mk = (requestId: string, message: string, extra: Record<string, string>) =>
        formatLogLine("client-log", "log", { requestId, message, url: "", extra }, now);

      const startLine = mk("req_p2_start_1", "game_session_start", { game: "memory", book: "vision-one", level: "vision-one:2" });
      const endLine = mk("req_p2_end_1", "game_session_end", { game: "memory", book: "vision-one", level: "vision-one:2", duration: "45", reason: "finish" });
      const seedLine = mk("req_p2_seed_1", "game_srs_seed", { game: "memory", book: "vision-one", level: "vision-one:2", wrong: "4" });
      const otherLine = mk("req_p2_other_1", "game_session_start", { game: "wordle", book: "grade-11", level: "daily" });

      assert.equal(appendKpiEventLine(startLine, kpiFile), true);
      assert.equal(appendKpiEventLine(startLine, kpiFile), true); // intentional duplicate requestId
      assert.equal(appendKpiEventLine(endLine, kpiFile), true);
      assert.equal(appendKpiEventLine(seedLine, kpiFile), true);
      assert.equal(appendKpiEventLine(otherLine, kpiFile), true);

      const events = readClientLogEvents(now.getTime() - 86_400_000);
      assert.equal(events.filter((e) => e.requestId === "req_p2_start_1").length, 1);

      const aggAll = aggregateKpi(7, { bypassCache: true });
      assert.ok(aggAll.k1.totalStarts >= 2 && aggAll.k3.wrongSum >= 4);

      const aggVision = aggregateKpi(7, { book: "vision-one", bypassCache: true });
      assert.equal(aggVision.k1.totalStarts, 1);
      assert.equal(aggVision.k2.ends, 1);
      assert.equal(aggVision.k2.medianDurationSec, 45);
      assert.equal(aggVision.k3.seedEvents, 1);
      assert.equal(aggVision.k3.wrongSum, 4);
      assert.equal(aggVision.k3.byLevel[0]?.level, "vision-one:2");

      const aggGrade11 = aggregateKpi(7, { book: "grade-11", bypassCache: true });
      assert.equal(aggGrade11.k1.totalStarts, 1);
      assert.equal(aggGrade11.k3.wrongSum, 0);

      const rotatedName = rotateKpiEventsIfNeeded(10, kpiFile);
      assert.ok(rotatedName && rotatedName.endsWith(".jsonl.gz"));
      invalidateKpiCache();
      clearArchiveCache();

      const afterRotate = aggregateKpi(7, { book: "vision-one", bypassCache: true });
      assert.equal(afterRotate.k1.totalStarts, 1);
      assert.equal(afterRotate.k3.wrongSum, 4);

      const pure = computeKpiFromEvents(
        [{ t: now.toISOString(), route: "client-log", message: "game_srs_seed", extra: { game: "fps", level: "grade-9:1", wrong: "2" } }],
        7,
        now.getTime() - 86_400_000,
        now.getTime(),
        "grade-9",
      );
      assert.equal(pure.k3.wrongSum, 2);

      writeFileSync(kpiFile, "", "utf8");
    } finally {
      if (prevEnv === undefined) delete process.env.VISIONONE_KPI_EVENTS_PATH;
      else process.env.VISIONONE_KPI_EVENTS_PATH = prevEnv;
      invalidateKpiCache();
      clearArchiveCache();
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
