"use client";

import { localDateKey, useLocalDay } from "./local-day";
import { createPersistedStore } from "./persisted-store";

/**
 * استور چالش روزانه — بهترین نتیجهٔ هر روز را در localStorage نگه می‌دارد (scoped هر کتاب: `visionone:book:<id>:daily`).
 */

export interface DailyResult {
  pct: number;
  total: number;
}

interface DailyStore {
  map: Record<string, DailyResult>;
}

const KEEP_DAYS = 400;
const EMPTY: DailyStore = { map: {} };

/** تاریخ امروز به وقت محلی کاربر به شکل YYYY-MM-DD (هماهنگ با local-day و seed سرور) */
export function todayKey(date?: Date): string {
  return localDateKey(date);
}

const dailyStore = createPersistedStore<DailyStore>({
  key: "daily",
  scope: "book",
  initial: EMPTY,
  parse: (raw) => {
    const parsed = JSON.parse(raw) as DailyStore;
    return parsed && typeof parsed === "object" && parsed.map ? parsed : EMPTY;
  },
});

/** ثبت نتیجهٔ چالش روزانه — بهترین درصد هر روز حفظ می‌شود؛ رکوردهای کهنه پاک می‌شوند */
export function recordDailyResult(date: string, pct: number, total: number): void {
  const cur = dailyStore.get();
  const prev = cur.map[date];
  const best = prev ? { pct: Math.max(prev.pct, pct), total } : { pct, total };
  const entries = Object.entries({ ...cur.map, [date]: best })
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .slice(0, KEEP_DAYS);
  dailyStore.set({ map: Object.fromEntries(entries) });
}

export interface DailyInfo {
  today: string;
  doneToday: boolean;
  bestToday: number | null;
  totalDone: number;
  bestEver: number;
}

export function useDailyInfo(): DailyInfo {
  const store = dailyStore.useValue();
  useLocalDay();
  const today = todayKey();
  const entry = store.map[today];
  const pcts = Object.values(store.map).map((r) => r.pct);
  return {
    today,
    doneToday: !!entry,
    bestToday: entry ? entry.pct : null,
    totalDone: Object.keys(store.map).length,
    bestEver: pcts.length ? Math.max(...pcts) : 0,
  };
}

