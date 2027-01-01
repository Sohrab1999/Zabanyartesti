"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ClipboardList,
  Target,
  Trophy,
  BookOpen,
  Star,
  Flame,
  Medal,
  type LucideIcon,
} from "lucide-react";
import { useLearnedWords } from "@/lib/learned-store";
import { useStreak } from "@/lib/streak-store";
import { useUserName } from "@/lib/name-store";
import { useDailyGoal } from "@/lib/goal-store";
import { useDailyInfo } from "@/lib/daily-store";
import { useQuestionStars } from "@/lib/question-star-store";
import { useCombinedRounds } from "@/lib/round-counters";
import { useBook } from "@/lib/book-context";
import { safeReadJson } from "@/lib/safe-json";
import {
  ACHIEVEMENTS,
  computeByCategory,
  sortLeaders,
  type AchContext,
  type AttemptStats,
  type ChartPoint,
  type LeaderRow,
  type LeaderSort,
  type RecentAttempt,
  type TopMiss,
} from "@/lib/stats-helpers";

export {
  ACHIEVEMENTS,
  CATEGORY_FA,
  computeByCategory,
  fmtDate,
  fmtDuration,
  getLeaderMetric,
  sortLeaders,
  type AchContext,
  type AchievementDef,
  type AttemptStats,
  type CategoryPoint,
  type ChartPoint,
  type LeaderRow,
  type LeaderSort,
  type RecentAttempt,
  type TopMiss,
} from "@/lib/stats-helpers";

export interface KpiCardItem {
  icon: LucideIcon;
  label: string;
  value: string;
  color: string;
  bg: string;
}

interface AttemptsApiPayload {
  stats?: AttemptStats;
  chart?: Omit<ChartPoint, "idx">[];
  recent?: RecentAttempt[];
  leaderboard?: LeaderRow[];
  topMisses?: TopMiss[];
}

export function useStatsDashboard() {
  const { bookId, data: bookData } = useBook();
  const { count: learned } = useLearnedWords();
  const streak = useStreak();
  const userName = useUserName();
  const daily = useDailyGoal();
  const dailyInfo = useDailyInfo();
  const { count: starredQCount } = useQuestionStars();
  const combinedRounds = useCombinedRounds();

  const [scopedBookId, setScopedBookId] = useState<string | null>(bookId);
  const [stats, setStats] = useState<AttemptStats | null>(null);
  const [chart, setChart] = useState<ChartPoint[]>([]);
  const [recent, setRecent] = useState<RecentAttempt[]>([]);
  const [leaders, setLeaders] = useState<LeaderRow[]>([]);
  const [leaderSort, setLeaderSort] = useState<LeaderSort>("best");
  const [topMisses, setTopMisses] = useState<TopMiss[]>([]);
  const [isFetching, setIsFetching] = useState(Boolean(bookId));
  const [hasLoaded, setHasLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  if (scopedBookId !== bookId) {
    setScopedBookId(bookId);
    setStats(null); setChart([]); setRecent([]); setLeaders([]); setTopMisses([]);
    setError(null); setHasLoaded(false); setIsFetching(Boolean(bookId));
  }

  useEffect(() => {
    const bump = () => {
      if (bookId) setIsFetching(true);
      setReloadTick((t) => t + 1);
    };
    window.addEventListener("visionone:attempt-saved", bump);
    window.addEventListener("visionone:game-data", bump);
    window.addEventListener("storage", bump);
    return () => {
      window.removeEventListener("visionone:attempt-saved", bump);
      window.removeEventListener("visionone:game-data", bump);
      window.removeEventListener("storage", bump);
    };
  }, [bookId]);

  useEffect(() => {
    if (!bookId) return;
    const ac = new AbortController();
    fetch(`/api/attempts?book=${encodeURIComponent(bookId)}`, { signal: ac.signal })
      .then(async (r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const d = await safeReadJson<AttemptsApiPayload>(r);
        if (!d) throw new Error("invalid json");
        return d;
      })
      .then((d) => {
        if (ac.signal.aborted || !d) return;
        setError(null);
        if (d.stats) setStats(d.stats);
        if (Array.isArray(d.chart)) setChart(d.chart.map((c, i) => ({ ...c, idx: i + 1 })));
        if (Array.isArray(d.recent)) setRecent(d.recent);
        if (Array.isArray(d.leaderboard)) setLeaders(d.leaderboard);
        if (Array.isArray(d.topMisses)) setTopMisses(d.topMisses);
        setHasLoaded(true);
      })
      .catch((err) => {
        if (ac.signal.aborted || (err instanceof Error && err.name === "AbortError")) return;
        setError("بارگذاری آمار کتاب انجام نشد — دوباره تلاش کن");
      })
      .finally(() => { if (!ac.signal.aborted) setIsFetching(false); });
    return () => { ac.abort(); };
  }, [bookId, reloadTick]);

  const sameBook = scopedBookId === bookId;
  const activeStats = sameBook ? stats : null, activeChart = sameBook ? chart : [];
  const activeRecent = sameBook ? recent : [], activeLeaders = sameBook ? leaders : [];
  const activeTopMisses = sameBook ? topMisses : [];
  const initialLoading = sameBook ? isFetching && !hasLoaded : Boolean(bookId);
  const isRefreshing = sameBook && isFetching && hasLoaded;
  const activeError = sameBook ? error : null;

  const achContext: AchContext = useMemo(
    () => ({
      attempts: activeStats?.attempts ?? 0, best: activeStats?.best ?? 0, sumTotal: activeStats?.sumTotal ?? 0,
      learned, streakBest: streak.best, goalHit: daily.goal > 0 && daily.todayCount >= daily.goal,
      dailyDone: dailyInfo.totalDone, combinedRounds,
    }),
    [activeStats, learned, streak.best, daily.goal, daily.todayCount, dailyInfo.totalDone, combinedRounds],
  );

  const unlocked = useMemo(() => ACHIEVEMENTS.filter((a) => a.check(achContext)).length, [achContext]);
  const byCategory = useMemo(() => computeByCategory(activeChart), [activeChart]);
  const totalSeconds = typeof activeStats?.sumDuration === "number" ? activeStats.sumDuration : activeRecent.reduce((acc, a) => acc + a.duration, 0);
  const totalMinutes = Math.round(totalSeconds / 60);
  const sortedLeaders = useMemo(() => sortLeaders(activeLeaders, leaderSort), [activeLeaders, leaderSort]);

  const kpis: KpiCardItem[] = [
    { icon: ClipboardList, label: "آزمون برگزارشده", value: (activeStats?.attempts ?? 0).toLocaleString("fa-IR"), color: "text-primary", bg: "bg-primary/10" },
    { icon: Target, label: "دقت کل پاسخ‌ها", value: `${(activeStats?.accuracy ?? 0).toLocaleString("fa-IR")}٪`, color: "text-teal-500", bg: "bg-teal-500/10" },
    { icon: Trophy, label: "بهترین رکورد", value: `${(activeStats?.best ?? 0).toLocaleString("fa-IR")}٪`, color: "text-amber-500", bg: "bg-amber-500/10" },
    { icon: BookOpen, label: "واژه یادگرفته", value: learned.toLocaleString("fa-IR"), color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { icon: Star, label: "سؤال ستاره‌دار", value: starredQCount.toLocaleString("fa-IR"), color: "text-yellow-500", bg: "bg-yellow-500/10" },
    { icon: Flame, label: "زنجیره فعال", value: streak.effectiveCount.toLocaleString("fa-IR") + " روز", color: "text-orange-500", bg: "bg-orange-500/10" },
    { icon: Medal, label: "نشان‌های باز‌شده", value: `${unlocked.toLocaleString("fa-IR")} از ${ACHIEVEMENTS.length.toLocaleString("fa-IR")}`, color: "text-violet-500", bg: "bg-violet-500/10" },
  ];

  function retry() {
    setError(null);
    if (bookId) setIsFetching(true);
    setReloadTick((t) => t + 1);
  }

  return {
    bookId, bookData, userName, chart: activeChart, recent: activeRecent, leaderSort, setLeaderSort,
    topMisses: activeTopMisses, loading: initialLoading, initialLoading, isRefreshing, error: activeError, retry,
    achContext, unlocked, byCategory, totalMinutes, sortedLeaders, kpis,
    accuracy: activeStats?.accuracy ?? 0, streakCount: streak.effectiveCount, starredQCount,
  };
}
