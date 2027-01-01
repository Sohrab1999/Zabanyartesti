import { CATEGORY_FA, formatCategoryFa } from "./stats-categories";

export { CATEGORY_FA, formatCategoryFa };

export interface AttemptStats {
  attempts: number;
  sumTotal: number;
  sumCorrect: number;
  sumDuration?: number;
  accuracy: number;
  best: number;
}

export interface ChartPoint {
  id: string;
  accuracy: number;
  category: string;
  createdAt: string;
  idx: number;
}

export interface CategoryPoint {
  category: string;
  accuracy: number;
}

export interface RecentAttempt {
  id: string;
  category: string;
  total: number;
  correct: number;
  duration: number;
  name: string | null;
  createdAt: string;
}

export interface LeaderRow {
  name: string;
  quizzes: number;
  answered: number;
  accuracy: number;
  best: number;
  lastPlayed: string;
}

export type LeaderSort = "best" | "avg" | "quizzes";

export interface TopMiss {
  id: string;
  text: string;
  options: string[];
  answer: number;
  category: string;
  misses: number;
}

export interface AchContext {
  attempts: number;
  best: number;
  sumTotal: number;
  learned: number;
  streakBest: number;
  goalHit: boolean;
  dailyDone: number;
  combinedRounds: number;
}

export type AchievementIconKey =
  | "target" | "book-open" | "trophy" | "crown" | "star" | "award" | "check-circle"
  | "brain" | "sprout" | "leaf" | "trees" | "flame" | "zap" | "layers";

export interface AchievementDef {
  id: string;
  icon: AchievementIconKey;
  title: string;
  desc: string;
  check: (c: AchContext) => boolean;
  progress?: (c: AchContext) => [number, number];
}

export function isSameLeaderName(
  a: string | null | undefined,
  b: string | null | undefined,
): boolean {
  const ka = (a ?? "").trim().replace(/\s+/g, " ").toLowerCase();
  const kb = (b ?? "").trim().replace(/\s+/g, " ").toLowerCase();
  return Boolean(ka && ka === kb);
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: "first-quiz", icon: "target", title: "اولین قدم", desc: "اولین آزمون را کامل کن", check: (c) => c.attempts >= 1, progress: (c) => [Math.min(c.attempts, 1), 1] },
  { id: "quiz-5", icon: "book-open", title: "پنج‌تایی", desc: "۵ آزمون برگزار کن", check: (c) => c.attempts >= 5, progress: (c) => [Math.min(c.attempts, 5), 5] },
  { id: "quiz-10", icon: "trophy", title: "ده‌تایی", desc: "۱۰ آزمون برگزار کن", check: (c) => c.attempts >= 10, progress: (c) => [Math.min(c.attempts, 10), 10] },
  { id: "quiz-25", icon: "crown", title: "کهربایی", desc: "۲۵ آزمون برگزار کن", check: (c) => c.attempts >= 25, progress: (c) => [Math.min(c.attempts, 25), 25] },
  { id: "acc-60", icon: "star", title: "تیرانداز", desc: "رکورد ۶۰٪ یا بالاتر بگیر", check: (c) => c.best >= 60, progress: (c) => [Math.min(c.best, 60), 60] },
  { id: "acc-80", icon: "award", title: "عالی", desc: "رکورد ۸۰٪ یا بالاتر بگیر", check: (c) => c.best >= 80, progress: (c) => [Math.min(c.best, 80), 80] },
  { id: "acc-100", icon: "check-circle", title: "بی‌نقص", desc: "یک آزمون را ۱۰۰٪ جواب بزن", check: (c) => c.best >= 100, progress: (c) => [Math.min(c.best, 100), 100] },
  { id: "q-100", icon: "brain", title: "پرسش‌پرداز", desc: "به ۱۰۰ سؤال پاسخ بده", check: (c) => c.sumTotal >= 100, progress: (c) => [Math.min(c.sumTotal, 100), 100] },
  { id: "w-50", icon: "sprout", title: "واژه‌آغاز", desc: "۵۰ واژه را یاد بگیر", check: (c) => c.learned >= 50, progress: (c) => [Math.min(c.learned, 50), 50] },
  { id: "w-150", icon: "leaf", title: "واژه‌ران", desc: "۱۵۰ واژه را یاد بگیر", check: (c) => c.learned >= 150, progress: (c) => [Math.min(c.learned, 150), 150] },
  { id: "w-500", icon: "trees", title: "واژه‌استاد", desc: "۵۰۰ واژه را یاد بگیر", check: (c) => c.learned >= 500, progress: (c) => [Math.min(c.learned, 500), 500] },
  { id: "streak-3", icon: "flame", title: "سه‌روز پیاپی", desc: "۳ روز متوالی فعال باش", check: (c) => c.streakBest >= 3, progress: (c) => [Math.min(c.streakBest, 3), 3] },
  { id: "streak-7", icon: "zap", title: "هفت‌روز پیاپی", desc: "۷ روز متوالی فعال باش", check: (c) => c.streakBest >= 7, progress: (c) => [Math.min(c.streakBest, 7), 7] },
  { id: "daily-goal", icon: "sprout", title: "هدف‌مند", desc: "به هدف روزانه واژگان برس", check: (c) => c.goalHit, progress: (c) => [c.goalHit ? 1 : 0, 1] },
  { id: "daily-challenge-3", icon: "target", title: "چالش‌باز", desc: "۳ چالش روزانه را کامل کن", check: (c) => c.dailyDone >= 3, progress: (c) => [Math.min(c.dailyDone, 3), 3] },
  { id: "combined-review", icon: "layers", title: "مرورگر", desc: "یک مرور ترکیبی کامل کن", check: (c) => c.combinedRounds >= 1, progress: (c) => [Math.min(c.combinedRounds, 1), 1] },
];

export function fmtDuration(sec: number): string {
  if (!sec) return "—";
  const fa = (v: number | string) => String(v).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m === 0 ? `${fa(s)} ثانیه` : `${fa(m)}:${fa(String(s).padStart(2, "0"))}`;
}

export function fmtDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("fa-IR", { month: "short", day: "numeric" });
  } catch {
    return "";
  }
}

export function computeByCategory(chart: ChartPoint[]): CategoryPoint[] {
  const groups: Record<string, { sum: number; n: number }> = {};
  for (const p of chart) {
    const label = formatCategoryFa((p.category ?? "").trim().toLowerCase() || "all");
    const g = (groups[label] ??= { sum: 0, n: 0 });
    g.sum += p.accuracy;
    g.n += 1;
  }
  return Object.entries(groups).map(([category, g]) => ({
    category,
    accuracy: g.n ? Math.round(g.sum / g.n) : 0,
  }));
}

export function sortLeaders(leaders: LeaderRow[], leaderSort: LeaderSort): LeaderRow[] {
  const arr = [...leaders];
  if (leaderSort === "best") arr.sort((a, b) => b.best - a.best || b.accuracy - a.accuracy);
  else if (leaderSort === "avg") arr.sort((a, b) => b.accuracy - a.accuracy || b.best - a.best);
  else arr.sort((a, b) => b.quizzes - a.quizzes || b.best - a.best);
  return arr;
}

export function getLeaderMetric(row: LeaderRow, leaderSort: LeaderSort): { value: string; label: string } {
  if (leaderSort === "avg") return { value: `${row.accuracy.toLocaleString("fa-IR")}٪`, label: "میانگین دقت" };
  if (leaderSort === "quizzes") return { value: row.quizzes.toLocaleString("fa-IR"), label: "آزمون برگزارشده" };
  return { value: `${row.best.toLocaleString("fa-IR")}٪`, label: "بهترین رکورد" };
}
