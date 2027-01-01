import { computeDayPoints } from "../../../lib/goal-logic";
import { dateFromLocalDay, localDayNumber } from "../../../lib/local-day-math";

export const WEEKDAY_LABELS = ["ش", "ی", "د", "س", "چ", "پ", "ج"] as const;

export const LEVEL_CLASS: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "bg-muted/70",
  1: "bg-primary/25",
  2: "bg-primary/45",
  3: "bg-primary/70",
  4: "bg-primary shadow-sm shadow-primary/40",
};

/** weekday index با مبدأ شنبه (۰) — روز ۰ (۱۹۷۰-۰۱-۰۱) پنجشنبه است */
export function faWeekday(localDay: number): number {
  return (((localDay + 5) % 7) + 7) % 7;
}

export function levelOf(score: number): 0 | 1 | 2 | 3 | 4 {
  if (score <= 0) return 0;
  if (score <= 3) return 1;
  if (score <= 7) return 2;
  if (score <= 12) return 3;
  return 4;
}

export function dayLabel(localDay: number): string {
  const date = dateFromLocalDay(localDay);
  try {
    return date.toLocaleDateString("fa-IR", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
  } catch {
    return date.toLocaleDateString();
  }
}

export interface DayCell {
  day: number;
  words: number;
  sessions: number;
  srs: number;
  texts: number;
  score: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface HeatmapGridSummary {
  cols: DayCell[][];
  activeDays: number;
  totalWords: number;
  totalSessions: number;
  totalSrs: number;
  totalTexts: number;
  bestStreakScore: number;
  today: number;
  start: number;
}

export function buildHeatmapGrid(
  log: Record<number, string[]>,
  sessionLog: Record<number, number>,
  weeks: number,
  todayLocalDay: number = localDayNumber(),
  srsLog: Record<number, number> = {},
  textLog: Record<number, number> = {},
): HeatmapGridSummary {
  const totalDays = weeks * 7;
  const end = todayLocalDay + (6 - faWeekday(todayLocalDay));
  const start = end - (totalDays - 1);

  const cells: DayCell[] = Array.from({ length: totalDays }, (_, i) => {
    const day = start + i;
    const words = log[day]?.length ?? 0;
    const sessions = sessionLog[day] ?? 0;
    const srs = srsLog[day] ?? 0;
    const texts = textLog[day] ?? 0;
    const score = computeDayPoints(words, sessions, srs, texts);
    return { day, words, sessions, srs, texts, score, level: levelOf(score) };
  });

  const cols: DayCell[][] = [];
  for (let w = 0; w < weeks; w++) {
    cols.push(cells.slice(w * 7, w * 7 + 7));
  }

  const activeDays = cells.filter((c) => c.score > 0 && c.day <= todayLocalDay).length;
  const totalWords = cells.reduce((a, c) => a + c.words, 0);
  const totalSessions = cells.reduce((a, c) => a + c.sessions, 0);
  const totalSrs = cells.reduce((a, c) => a + c.srs, 0);
  const totalTexts = cells.reduce((a, c) => a + c.texts, 0);
  const bestStreakScore = cells.reduce((a, c) => Math.max(a, c.score), 0);

  return {
    cols,
    activeDays,
    totalWords,
    totalSessions,
    totalSrs,
    totalTexts,
    bestStreakScore,
    today: todayLocalDay,
    start,
  };
}

export function jalaliMonthLabel(localDay: number): string {
  const date = dateFromLocalDay(localDay);
  try {
    return date.toLocaleDateString("fa-IR", { month: "short" });
  } catch {
    return "";
  }
}

/** محاسبهٔ برچسب ماه‌های شمسی تقویم؛ ماه ستون پایانی (ماه جاری شمسی) اولویت دارد و حذف نمی‌شود. */
export function buildJalaliMonthHeaders(cols: readonly DayCell[][], todayLocalDay?: number): (string | null)[] {
  const headers: (string | null)[] = new Array(cols.length).fill(null);
  if (cols.length === 0) return headers;
  let prevMonth = "";
  let lastShown = -4;
  for (let i = 0; i < cols.length; i++) {
    const anchor = cols[i][3] ?? cols[i][0];
    const month = anchor ? jalaliMonthLabel(anchor.day) : "";
    if (!month || month === prevMonth) continue;
    prevMonth = month;
    if (i - lastShown < 3) continue;
    lastShown = i;
    headers[i] = month;
  }
  const lastIdx = cols.length - 1;
  const lastWeek = cols[lastIdx];
  const lastCell =
    (todayLocalDay !== undefined ? lastWeek?.find((c) => c.day === todayLocalDay) : undefined) ??
    lastWeek?.[lastWeek.length - 1] ?? lastWeek?.[0];
  const currentMonth = lastCell ? jalaliMonthLabel(lastCell.day) : "";
  if (currentMonth && headers[lastShown] !== currentMonth) {
    let target = lastIdx;
    while (target > 0 && jalaliMonthLabel((cols[target - 1][3] ?? cols[target - 1][0]).day) === currentMonth) target--;
    if (lastShown >= 0 && target - lastShown < 3) headers[lastShown] = null;
    headers[target] = currentMonth;
  }
  return headers;
}

