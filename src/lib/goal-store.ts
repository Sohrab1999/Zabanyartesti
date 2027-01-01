"use client";

import { readScoped } from "./book-storage";
import { localDateKey, localDayNumber, useLocalDay } from "./local-day";
import { createPersistedStore } from "./persisted-store";
import { touchStreak } from "./streak-store";
import {
  EMPTY_GOAL,
  LOG_KEEP,
  computeDailyGoalSnapshot,
  computeDayPoints,
  trimDayLog,
  type DailyGoalSnapshot,
  type GoalData,
  type WeekDayPoint,
} from "./goal-logic";

export type { DailyGoalSnapshot, GoalData, WeekDayPoint };
export { LOG_KEEP };

/**
 * استور هدف روزانه و فعالیت مطالعه — پایدار به تفکیک هر کتاب (`visionone:book:<id>:goal`).
 * هماهنگ با روز محلی کاربر (`localDayNumber`) و نگهداری ۲۰۰ روز برای تقویم ۲۶هفته‌ای.
 */

const goalStore = createPersistedStore<GoalData>({
  key: "goal",
  scope: "book",
  initial: EMPTY_GOAL,
  parse: (raw) => {
    const parsed = JSON.parse(raw) as Partial<GoalData>;
    return {
      goal: typeof parsed.goal === "number" && parsed.goal > 0 ? parsed.goal : 10,
      log: parsed.log && typeof parsed.log === "object" ? parsed.log : {},
      sessionLog: parsed.sessionLog && typeof parsed.sessionLog === "object" ? parsed.sessionLog : {},
      srsLog: parsed.srsLog && typeof parsed.srsLog === "object" ? parsed.srsLog : {},
      textLog: parsed.textLog && typeof parsed.textLog === "object" ? parsed.textLog : {},
    };
  },
});

function readLegacySrsToday(): number {
  try {
    const raw = readScoped("srs-daily");
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as { day?: string; done?: number };
    return parsed.day === localDateKey() ? Math.max(0, Number(parsed.done) || 0) : 0;
  } catch {
    return 0;
  }
}

function maybeTouchStreakForDay(data: GoalData, day: number): void {
  const words = data.log[day]?.length ?? 0;
  const sessions = data.sessionLog[day] ?? 0;
  const srs = data.srsLog[day] ?? 0;
  const texts = data.textLog?.[day] ?? 0;
  if (computeDayPoints(words, sessions, srs, texts) >= data.goal) {
    touchStreak(day);
  }
}

/** تغییر هدف روزانه؛ اگر امتیاز فعلی امروز از هدف جدید بیشتر یا مساوی باشد، زنجیره شارژ می‌شود */
export function setDailyGoal(n: number, day: number = localDayNumber()): void {
  const safeGoal = Math.max(1, Math.floor(n));
  const cur = goalStore.get();
  if (cur.goal === safeGoal) return;
  const next: GoalData = { ...cur, goal: safeGoal };
  goalStore.set(next);
  maybeTouchStreakForDay(next, day);
}

/** ثبت یادگیری یک واژه در روز جاری برای شمارندهٔ هدف روزانه */
export function recordWordLearned(
  word: string,
  day: number = localDayNumber(),
): void {
  const cur = goalStore.get();
  const today = cur.log[day] ?? [];
  if (today.includes(word)) return;
  const nextLog = trimDayLog({ ...cur.log, [day]: [...today, word] }, LOG_KEEP);
  const next: GoalData = { ...cur, log: nextLog };
  goalStore.set(next);
  maybeTouchStreakForDay(next, day);
}

/** ثبت یک جلسهٔ مطالعهٔ کامل‌شده (آزمون/بازی/دفتر خطا) در روز جاری */
export function recordStudySession(day: number = localDayNumber()): void {
  const cur = goalStore.get();
  const sessionLog = trimDayLog(
    { ...cur.sessionLog, [day]: (cur.sessionLog[day] ?? 0) + 1 },
    LOG_KEEP,
  );
  const next: GoalData = { ...cur, sessionLog };
  goalStore.set(next);
  maybeTouchStreakForDay(next, day);
}

/** ثبت مرور کارت‌های SRS در روز جاری برای همگام‌سازی فوری امتیاز روزانه و تقویم فعالیت */
export function recordSrsReview(
  count: number = 1,
  day: number = localDayNumber(),
): void {
  const delta = Math.max(1, Math.floor(count));
  const cur = goalStore.get();
  const srsLog = trimDayLog(
    { ...cur.srsLog, [day]: (cur.srsLog[day] ?? 0) + delta },
    LOG_KEEP,
  );
  const next: GoalData = { ...cur, srsLog };
  goalStore.set(next);
  maybeTouchStreakForDay(next, day);
}

/** ثبت مطالعهٔ یک متن/مکالمه در روز جاری (+۲ امتیاز در هدف روزانه و تقویم فعالیت) */
export function recordTextRead(
  count: number = 1,
  day: number = localDayNumber(),
): void {
  const delta = Math.max(1, Math.floor(count));
  const cur = goalStore.get();
  const prevLog = cur.textLog ?? {};
  const textLog = trimDayLog(
    { ...prevLog, [day]: (prevLog[day] ?? 0) + delta },
    LOG_KEEP,
  );
  const next: GoalData = { ...cur, textLog };
  goalStore.set(next);
  maybeTouchStreakForDay(next, day);
}

export function readGoalData(): GoalData {
  return goalStore.get();
}

export function useGoalData(): GoalData {
  return goalStore.useValue();
}

export function useDailyGoal(): DailyGoalSnapshot & {
  setGoal: (n: number) => void;
} {
  const data = goalStore.useValue();
  const day = useLocalDay();
  const snapshot = computeDailyGoalSnapshot(data, day, readLegacySrsToday());
  return {
    ...snapshot,
    setGoal: setDailyGoal,
  };
}

