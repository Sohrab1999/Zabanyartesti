import assert from "node:assert/strict";
import test from "node:test";
import {
  buildHeatmapGrid,
  buildJalaliMonthHeaders,
  faWeekday,
  WEEKDAY_LABELS,
} from "../components/book/kpi/heatmap-math";
import { resolveFocusCategoryRoute } from "../components/book/stats/stats-studio-helpers";
import { clearViewIntent, consumeViewIntent, setViewIntent } from "./view-intent";

test("Phase 5.2: buildJalaliMonthHeaders generates non-overlapping Persian month headers", () => {
  const grid = buildHeatmapGrid({}, {}, 26, 20777);
  const headers = buildJalaliMonthHeaders(grid.cols);
  assert.equal(headers.length, 26);

  const shownIndices = headers
    .map((h, i) => (h ? i : -1))
    .filter((i) => i >= 0);
  assert.ok(shownIndices.length >= 4, "Expected at least 4 Jalali months in 26-week grid");
  for (let i = 1; i < shownIndices.length; i++) {
    assert.ok(
      shownIndices[i]! - shownIndices[i - 1]! >= 3,
      "Month labels must be spaced by at least 3 columns to avoid overlap",
    );
  }
});

test("Phase 4.4: 7-day Persian weekday labels align Saturday-first (ش to ج)", () => {
  assert.deepEqual(WEEKDAY_LABELS, ["ش", "ی", "د", "س", "چ", "پ", "ج"]);
  // 2026-11-21 is Saturday -> index 0
  const satLocalDay = Math.floor(Date.UTC(2026, 10, 21) / 86400000);
  assert.equal(faWeekday(satLocalDay), 0);
  assert.equal(WEEKDAY_LABELS[faWeekday(satLocalDay)], "ش");
});

test("Phase 5.3: resolveFocusCategoryRoute maps weakest stats categories to real intents", () => {
  assert.deepEqual(resolveFocusCategoryRoute("گرامر"), {
    target: "quiz",
    quizIntent: { action: "category", category: "grammar" },
  });
  assert.deepEqual(resolveFocusCategoryRoute("واژگان"), {
    target: "quiz",
    quizIntent: { action: "category", category: "vocabulary" },
  });
  assert.deepEqual(resolveFocusCategoryRoute("چالش روزانه"), {
    target: "quiz",
    quizIntent: { action: "daily" },
  });
  assert.deepEqual(resolveFocusCategoryRoute("چالش هفتگی"), {
    target: "quiz",
    quizIntent: { action: "weekly" },
  });
  assert.deepEqual(resolveFocusCategoryRoute("مرور اشتباهات"), {
    target: "notebook",
  });
  assert.deepEqual(resolveFocusCategoryRoute("فلش‌کارت"), {
    target: "flashcards",
    practiceTab: "cards",
  });
});

test("Phase 5.3: view-intent carries quiz category focus payload and consumes once", () => {
  clearViewIntent();
  setViewIntent({ view: "quiz", action: "category", category: "grammar" });
  const consumed = consumeViewIntent("quiz");
  assert.ok(consumed !== null);
  assert.equal(consumed.action, "category");
  assert.equal(consumed.category, "grammar");
  assert.equal(consumeViewIntent("quiz"), null);
});
