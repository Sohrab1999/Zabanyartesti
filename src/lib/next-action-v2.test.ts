import assert from "node:assert/strict";
import test from "node:test";
import {
  estimateActionMinutes,
  isTrulyFreshUser,
  pickNextAction,
  rankNextActions,
  type ActionInputs,
} from "./next-action";

function baseInputs(overrides: Partial<ActionInputs> = {}): ActionInputs {
  return {
    freshUser: false,
    classRole: null,
    liveActive: false,
    openAssignments: [],
    dueCount: 0,
    goalRemaining: 10,
    mistakeCount: 0,
    missions: [],
    dailyDoneToday: false,
    weeklyDoneThisWeek: false,
    now: Date.parse("2026-11-20T18:30:00Z"),
    localHour: 19,
    hoursUntilMidnight: 5,
    ...overrides,
  };
}

test("streak-at-risk ranks above daily-goal and below srs-due in the evening (>=17:00)", () => {
  const ranked = rankNextActions(
    baseInputs({
      dueCount: 3,
      goalRemaining: 7,
      localHour: 19,
      hoursUntilMidnight: 5,
      streak: { count: 4, best: 6, doneToday: false, isAtRisk: true, freezes: 1 },
    }),
  );

  assert.equal(ranked[0]?.id, "srs-due");
  assert.equal(ranked[1]?.id, "streak-at-risk");
  assert.equal(ranked[2]?.id, "daily-goal");
  if (ranked[1]?.id === "streak-at-risk") {
    assert.equal(ranked[1].target, "quiz");
    assert.equal(ranked[1].streakCount, 4);
    assert.equal(ranked[1].freezes, 1);
    assert.equal(ranked[1].hoursLeft, 5);
  }

  const top = pickNextAction(
    baseInputs({
      dueCount: 0,
      goalRemaining: 8,
      dailyDoneToday: true,
      localHour: 20,
      streak: { count: 5, doneToday: false, isAtRisk: true, freezes: 0 },
    }),
  );
  assert.equal(top.id, "streak-at-risk");
  assert.equal(top.target, "flashcards");
});

test("streak-at-risk stays silent before 17:00, when count < 2, or when already done today", () => {
  const morning = rankNextActions(baseInputs({ localHour: 11, streak: { count: 5, doneToday: false, isAtRisk: true, freezes: 0 } }));
  const shortStreak = rankNextActions(baseInputs({ localHour: 21, streak: { count: 1, doneToday: false, isAtRisk: true, freezes: 0 } }));
  const alreadySafe = rankNextActions(baseInputs({ localHour: 22, streak: { count: 8, doneToday: true, isAtRisk: false, freezes: 2 } }));

  assert.equal(morning.some((a) => a.id === "streak-at-risk"), false);
  assert.equal(shortStreak.some((a) => a.id === "streak-at-risk"), false);
  assert.equal(alreadySafe.some((a) => a.id === "streak-at-risk"), false);
});

test("user with 166 attempts or prior activity NEVER sees welcome even with 0 learned/SRS", () => {
  assert.equal(
    isTrulyFreshUser({ learnedCount: 0, srsCount: 0, dailyTotalDone: 0, weeklyTotalDone: 0, attemptsCount: 166, streakBest: 0 }),
    false,
  );
  assert.equal(
    isTrulyFreshUser({ learnedCount: 0, srsCount: 0, dailyTotalDone: 0, weeklyTotalDone: 0, attemptsCount: 0, streakBest: 0 }),
    true,
  );

  const queue = rankNextActions(baseInputs({ freshUser: true, attemptsCount: 166, goalRemaining: 10 }));
  assert.equal(queue.some((a) => a.id === "welcome"), false);
  assert.equal(queue[0]?.id, "daily-goal");
});

test("overdue class assignment takes top priority over future assignments and SRS", () => {
  const now = Date.parse("2026-11-20T12:00:00Z");
  const ranked = rankNextActions(
    baseInputs({
      classRole: "student",
      dueCount: 6,
      now,
      openAssignments: [
        { title: "تکلیف آینده", dueAt: "2026-11-25T12:00:00Z" },
        { title: "تکلیف عقب‌افتاده", dueAt: "2026-11-18T12:00:00Z" },
      ],
    }),
  );

  assert.equal(ranked[0]?.id, "assignment");
  if (ranked[0]?.id === "assignment") {
    assert.equal(ranked[0].title, "تکلیف عقب‌افتاده");
    assert.equal(ranked[0].overdue, true);
  }
  assert.equal(ranked[1]?.id, "srs-due");
});

test("Snooze/Skip advances cleanly to #2 and #3, never snoozes live-quiz, and never returns empty", () => {
  const full = rankNextActions(baseInputs({ dueCount: 4, goalRemaining: 6, mistakeCount: 3, localHour: 14 }));
  assert.deepEqual(full.slice(0, 3).map((a) => a.id), ["srs-due", "daily-goal", "mistakes"]);

  const after1 = rankNextActions(baseInputs({ dueCount: 4, goalRemaining: 6, mistakeCount: 3, localHour: 14, snoozedIds: ["srs-due"] }));
  assert.equal(after1[0]?.id, "daily-goal");
  assert.equal(after1[0]?.priority, 1);

  const after2 = rankNextActions(baseInputs({ dueCount: 4, goalRemaining: 6, mistakeCount: 3, localHour: 14, snoozedIds: ["srs-due", "daily-goal"] }));
  assert.equal(after2[0]?.id, "mistakes");

  const live = rankNextActions(baseInputs({ classRole: "student", liveActive: true, snoozedIds: ["live-quiz"] }));
  assert.equal(live[0]?.id, "live-quiz");

  const fallback = rankNextActions(baseInputs({ goalRemaining: 0, dailyDoneToday: true, weeklyDoneThisWeek: true, snoozedIds: ["continue"] }));
  assert.ok(fallback.length >= 1);
  assert.equal(fallback[0]?.id, "continue");
});

test("estimatedMinutes produces sensible bounded durations for every action type", () => {
  assert.equal(estimateActionMinutes({ id: "streak-at-risk", target: "quiz", streakCount: 3, freezes: 0, hoursLeft: 4 }), 2);
  assert.equal(estimateActionMinutes({ id: "srs-due", target: "review", count: 12 }), 3);
  assert.equal(estimateActionMinutes({ id: "srs-due", target: "review", count: 120 }), 10);
  assert.equal(estimateActionMinutes({ id: "mission", target: "rewards", title: "x", claimable: true }), 1);
  assert.equal(estimateActionMinutes({ id: "mission", target: "rewards", title: "x", claimable: false }), 3);
});
