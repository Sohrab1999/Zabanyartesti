"use client";

import { useLocalDay } from "./local-day";
import { createPersistedStore } from "./persisted-store";

/** استور چالش هفتگی (scoped هر کتاب: `visionone:book:<id>:weekly`) با هفتهٔ ایرانی از شنبه و شمارهٔ هفتهٔ شمسی. */

export interface WeeklyResult { pct: number; total: number; }
interface WeeklyStore { map: Record<string, WeeklyResult>; }

const KEEP_WEEKS = 120;
const EMPTY: WeeklyStore = { map: {} };

/** شنبهٔ آغازین هفتهٔ جاری (هفتهٔ ایرانی از شنبه) */
export function weekStartOf(now = new Date()): Date {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  d.setDate(d.getDate() - ((d.getDay() + 1) % 7));
  return d;
}

/** کلید هفته = تاریخ شنبهٔ آغازین به شکل YYYY-MM-DD */
export function weekKeyOf(now = new Date()): string {
  const s = weekStartOf(now);
  return `${s.getFullYear()}-${String(s.getMonth() + 1).padStart(2, "0")}-${String(s.getDate()).padStart(2, "0")}`;
}

function jalaliParts(date: Date): { year: number; month: number; day: number } | null {
  try {
    const parts = new Intl.DateTimeFormat("en-US-u-ca-persian", {
      year: "numeric", month: "numeric", day: "numeric",
    }).formatToParts(date);
    const year = Number(parts.find((p) => p.type === "year")?.value);
    const month = Number(parts.find((p) => p.type === "month")?.value);
    const day = Number(parts.find((p) => p.type === "day")?.value);
    return Number.isFinite(year) && Number.isFinite(month) && Number.isFinite(day) ? { year, month, day } : null;
  } catch {
    return null;
  }
}

function gregorianWeekIndexOf(now = new Date()): number {
  const s = weekStartOf(now);
  const dayOfYear = Math.floor((s.getTime() - new Date(s.getFullYear(), 0, 1).getTime()) / 86400000);
  return Math.floor(dayOfYear / 7) + 1;
}

/** شمارهٔ هفتهٔ سال شمسی (مبدأ ۱ فروردین، هفتهٔ ایرانی از شنبه) */
export function jalaliWeekIndexOf(now = new Date()): number {
  const curP = jalaliParts(now);
  const startP = jalaliParts(weekStartOf(now));
  if (!curP || !startP) return gregorianWeekIndexOf(now);
  if (startP.year < curP.year) return 1;
  const dayOfYear = startP.month <= 6
    ? (startP.month - 1) * 31 + startP.day
    : 186 + (startP.month - 7) * 30 + startP.day;
  return Math.max(1, Math.min(53, Math.floor((dayOfYear - 1) / 7) + 1));
}

/** شمارهٔ هفته برای سازگاری قبلی (هم‌تراز با سال شمسی) */
export function weekIndexOf(now = new Date()): number {
  return jalaliWeekIndexOf(now);
}

const weeklyStore = createPersistedStore<WeeklyStore>({
  key: "weekly",
  scope: "book",
  initial: EMPTY,
  parse: (raw) => {
    const parsed = JSON.parse(raw) as WeeklyStore;
    return parsed && typeof parsed === "object" && parsed.map ? parsed : EMPTY;
  },
});

/** ثبت نتیجهٔ چالش هفتگی — بهترین درصد هر هفته حفظ می‌شود */
export function recordWeeklyResult(weekKey: string, pct: number, total: number): void {
  const cur = weeklyStore.get();
  const prev = cur.map[weekKey];
  const best = prev ? { pct: Math.max(prev.pct, pct), total } : { pct, total };
  const entries = Object.entries({ ...cur.map, [weekKey]: best })
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .slice(0, KEEP_WEEKS);
  weeklyStore.set({ map: Object.fromEntries(entries) });
}

export interface WeeklyInfo {
  weekKey: string;
  weekIndex: number;
  doneThisWeek: boolean;
  bestThisWeek: number | null;
  totalDone: number;
  bestEver: number;
}

export function useWeeklyInfo(): WeeklyInfo {
  const store = weeklyStore.useValue();
  useLocalDay();
  const now = new Date();
  const weekKey = weekKeyOf(now);
  const entry = store.map[weekKey];
  const pcts = Object.values(store.map).map((r) => r.pct);
  return {
    weekKey,
    weekIndex: jalaliWeekIndexOf(now),
    doneThisWeek: !!entry,
    bestThisWeek: entry ? entry.pct : null,
    totalDone: Object.keys(store.map).length,
    bestEver: pcts.length ? Math.max(...pcts) : 0,
  };
}
