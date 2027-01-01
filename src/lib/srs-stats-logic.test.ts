import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { BOOKS } from "@/data/books/registry";
import { DAY_MS, type SrsState } from "@/lib/srs-engine";
import { localDateKey } from "@/lib/local-day-math";
import { summarizeSrsRecords } from "@/components/book/stats/srs-stats-logic";
import {
  ANALYTICS_TOOLTIP_STYLE,
  OPEN_KPI_DASHBOARD_EVENT,
} from "@/components/book/stats/analytics-shared";
import {
  BOOK_META,
  COMPARE_FILTER_TABS,
  TOOLTIP_STYLE,
  filterCompareBookMeta,
  localDateKey as compareLocalDateKey,
} from "@/components/book/compare/compare-types";

describe("Analytics v2 Phase 1: Pure SRS Logic, Local-Day Unification & Compare Registry Derivation", () => {
  it("summarizeSrsRecords handles empty records cleanly with deterministic 7-day load and 15-point curve", () => {
    const fixedNow = new Date(2026, 10, 20, 10, 0, 0).getTime();
    const empty = summarizeSrsRecords({}, fixedNow);

    assert.equal(empty.due, 0);
    assert.equal(empty.inCycle, 0);
    assert.equal(empty.leech, 0);
    assert.equal(empty.mastery, 0);
    assert.equal(empty.load.length, 7);
    assert.equal(empty.load[0]?.name, "امروز");
    assert.equal(empty.load[1]?.name, "فردا");
    assert.equal(empty.curve.length, 15);
    assert.equal(empty.curve[0]?.r, 100);
  });

  it("summarizeSrsRecords counts due, overdue, leech, mastery, and 7-day buckets deterministically", () => {
    const now = new Date(2026, 10, 20, 12, 0, 0).getTime();
    const srs: Record<string, SrsState> = {
      // Unstarted card (reps: 0) must be excluded from cycle
      unstarted: { ease: 2.5, interval: 0, reps: 0, lapses: 0, streak: 0, dueAt: now - DAY_MS, lastGrade: null },
      // Overdue leech card -> due + leech + bucket[0], box 1 (interval 1)
      overdueLeech: { ease: 1.5, interval: 1, reps: 6, lapses: 4, streak: 0, dueAt: now - 2 * DAY_MS, lastGrade: 0 },
      // Due later today -> not yet due (dueAt > now), bucket[0], box 3 (interval 7)
      laterToday: { ease: 2.5, interval: 7, reps: 3, lapses: 0, streak: 3, dueAt: now + 3 * 3_600_000, lastGrade: 2 },
      // Due in 2 days -> bucket[2], box 5 (interval 30)
      mastered: { ease: 2.6, interval: 30, reps: 8, lapses: 0, streak: 8, dueAt: now + 2 * DAY_MS, lastGrade: 2 },
      // Due in 10 days -> outside 7-day buckets, box 4 (interval 14)
      farFuture: { ease: 2.5, interval: 14, reps: 5, lapses: 1, streak: 4, dueAt: now + 10 * DAY_MS, lastGrade: 2 },
    };

    const summary = summarizeSrsRecords(srs, now);

    assert.equal(summary.inCycle, 4);
    assert.equal(summary.due, 1);
    assert.equal(summary.leech, 1);
    // boxes = 1 + 3 + 5 + 4 = 13 => round((13 / 4 / 5) * 100) = 65
    assert.equal(summary.mastery, 65);
    assert.equal(summary.load[0]?.count, 2);
    assert.equal(summary.load[1]?.count, 0);
    assert.equal(summary.load[2]?.count, 1);
    assert.ok((summary.curve[14]?.r ?? 0) > 25, "Higher average interval should decay slower");
  });

  it("BOOK_META derives 100% from BOOKS registry and shares canonical helpers without duplication", () => {
    assert.equal(BOOK_META.length, BOOKS.length);
    for (const book of BOOKS) {
      const match = BOOK_META.find((m) => m.id === book.id);
      assert.ok(match, `Missing book in BOOK_META: ${book.id}`);
      assert.equal(match.title, book.title);
    }

    assert.equal(COMPARE_FILTER_TABS[0]?.count, BOOKS.length);
    assert.equal(
      filterCompareBookMeta("school").length + filterCompareBookMeta("supplementary").length,
      BOOK_META.length,
    );
    assert.equal(compareLocalDateKey, localDateKey);
    assert.equal(TOOLTIP_STYLE, ANALYTICS_TOOLTIP_STYLE);
    assert.equal(OPEN_KPI_DASHBOARD_EVENT, "visionone:open-kpi");
  });
});
