"use client";

import { useEffect, useState } from "react";
import { useBook } from "@/lib/book-context";
import { countDueSrsCards, isTrulyFreshUser, rankNextActions, type RankedNextAction } from "@/lib/next-action";
import { resetSnoozedActions, snoozeNextAction, useSnoozedActions } from "@/lib/next-action-snooze";
import { msUntilLocalMidnight, useLocalDay } from "@/lib/local-day";
import { useClassSnapshot } from "@/lib/use-class-snapshot";
import { useSRSData } from "@/lib/srs-store";
import { useLearnedWords } from "@/lib/learned-store";
import { useDailyGoal } from "@/lib/goal-store";
import { useStreak } from "@/lib/streak-store";
import { useMistakes } from "@/lib/mistakes-store";
import { useMissions } from "@/lib/mission-store";
import { useDailyInfo } from "@/lib/daily-store";
import { useWeeklyInfo } from "@/lib/weekly-store";
import { setPracticeIntent } from "@/lib/practice-intent";
import { setViewIntent } from "@/lib/view-intent";
import type { ViewId } from "../app-header";

export function useNextActionQueue(attemptsCount = 0) {
  const { bookId } = useBook();
  const srs = useSRSData();
  const learned = useLearnedWords();
  const goal = useDailyGoal();
  const streak = useStreak();
  const mistakes = useMistakes();
  const missions = useMissions();
  const dailyInfo = useDailyInfo();
  const weekly = useWeeklyInfo();
  const snapshot = useClassSnapshot();
  const localDay = useLocalDay();
  const snoozedIds = useSnoozedActions(bookId);

  const [clockNow, setClockNow] = useState<number>(() => Date.now());
  useEffect(() => {
    const syncClock = () => setClockNow(Date.now());
    const id = window.setInterval(syncClock, 60_000);
    const onVisible = () => {
      if (document.visibilityState === "visible") syncClock();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [localDay]);

  const clockDate = new Date(clockNow);
  const hoursUntilMidnight = Math.max(1, Math.ceil(msUntilLocalMidnight(clockDate) / 3_600_000));
  const queue = rankNextActions({
    freshUser: isTrulyFreshUser({
      learnedCount: learned.count,
      srsCount: Object.keys(srs).length,
      dailyTotalDone: dailyInfo.totalDone,
      weeklyTotalDone: weekly.totalDone,
      attemptsCount,
      streakBest: streak.best,
    }),
    classRole: snapshot.classRole,
    liveActive: snapshot.liveActive,
    openAssignments: snapshot.openAssignments,
    dueCount: countDueSrsCards(srs, clockNow),
    goalRemaining: Math.max(0, goal.goal - goal.todayPoints),
    mistakeCount: mistakes.count,
    missions: missions.quests.map((q) => ({ title: q.def.title, done: q.done, claimed: q.claimed })),
    dailyDoneToday: dailyInfo.doneToday,
    weeklyDoneThisWeek: weekly.doneThisWeek,
    now: clockNow,
    streak: {
      count: streak.effectiveCount,
      best: streak.best,
      doneToday: streak.isDoneToday,
      isAtRisk: streak.isAtRisk,
      freezes: streak.freezes,
    },
    attemptsCount,
    dailyTotalDone: dailyInfo.totalDone,
    weeklyTotalDone: weekly.totalDone,
    localHour: clockDate.getHours(),
    hoursUntilMidnight,
    snoozedIds,
  });

  const action = queue[0];
  const nextInQueue = queue[1] ?? null;
  const totalSnoozable =
    snoozedIds.length + queue.filter((a) => a.id !== "live-quiz").length;
  const canSnooze = (queue.length > 1 || snoozedIds.length > 0) && action.id !== "live-quiz";

  return {
    queue,
    action,
    nextInQueue,
    canSnooze,
    hasSnoozed: snoozedIds.length > 0,
    snoozeCurrent: () => snoozeNextAction(action.id, bookId, totalSnoozable),
    resetSnooze: () => resetSnoozedActions(bookId),
  };
}

/** تنظیم ViewIntent یا PracticeIntent مناسب پیش از ناوبری از کارت قدم بعدی */
export function applyNextActionNavigation(
  action: RankedNextAction,
  target: ViewId,
  isPrimary: boolean,
  onNavigate: (v: ViewId) => void,
): void {
  if (target === "flashcards") {
    setPracticeIntent({ tab: "cards", starredOnly: false, weakOnly: false });
  } else if (isPrimary) {
    if (
      action.id === "welcome" ||
      action.id === "daily-challenge" ||
      (action.id === "streak-at-risk" && target === "quiz")
    ) {
      setViewIntent({ view: "quiz", action: "daily" });
    } else if (action.id === "weekly-challenge") {
      setViewIntent({ view: "quiz", action: "weekly" });
    } else if (action.id === "mission") {
      setViewIntent({ view: "rewards", section: "missions" });
    } else if (action.id === "live-quiz") {
      setViewIntent({ view: "class", section: "live" });
    } else if (action.id === "assignment") {
      setViewIntent({ view: "class", section: "assignments" });
    }
  }
  onNavigate(target);
}
