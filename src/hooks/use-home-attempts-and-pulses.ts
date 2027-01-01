"use client";

import { useEffect, useState } from "react";
import { safeReadJson } from "@/lib/safe-json";
import type { Pulse } from "@/lib/use-daily-pulse";
import type { AttemptStats, ChartPoint } from "@/components/book/home/home-hero-and-goal";

export interface HomePulses {
  daily: Pulse | null;
  weekly: Pulse | null;
}

interface AttemptsApiResponse {
  stats?: AttemptStats;
  chart?: Omit<ChartPoint, "idx">[];
  dailyPulse?: Pulse | null;
  weeklyPulse?: Pulse | null;
}

const IDLE_PULSES: HomePulses = { daily: null, weekly: null };

interface ScopedHomeState {
  bookId: string | null;
  stats: AttemptStats | null;
  chart: ChartPoint[];
  pulses: HomePulses;
}

const EMPTY_STATE: ScopedHomeState = {
  bookId: null,
  stats: null,
  chart: [],
  pulses: IDLE_PULSES,
};

/**
 * هوک واحد صفحهٔ خانه برای دریافت هم‌زمان `stats/chart` و `dailyPulse/weeklyPulse`
 * با دقیقاً یک درخواست `GET /api/attempts?book=...` (حذف درخواست تکراری شبکه).
 */
export function useHomeAttemptsAndPulses(bookId: string | null | undefined) {
  const [scoped, setScoped] = useState<ScopedHomeState>(EMPTY_STATE);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    const bump = () => setReloadTick((t) => t + 1);
    window.addEventListener("visionone:attempt-saved", bump);
    window.addEventListener("visionone:game-data", bump);
    window.addEventListener("storage", bump);
    return () => {
      window.removeEventListener("visionone:attempt-saved", bump);
      window.removeEventListener("visionone:game-data", bump);
      window.removeEventListener("storage", bump);
    };
  }, []);

  useEffect(() => {
    if (!bookId) return;
    const reqBook = bookId;
    const ac = new AbortController();
    fetch(`/api/attempts?book=${encodeURIComponent(reqBook)}`, { signal: ac.signal })
      .then((r) => (r.ok ? safeReadJson<AttemptsApiResponse>(r) : null))
      .then((d) => {
        if (ac.signal.aborted || !d) return;
        const pulses: HomePulses = {
          daily: d.dailyPulse && typeof d.dailyPulse.players === "number" ? d.dailyPulse : null,
          weekly: d.weeklyPulse && typeof d.weeklyPulse.players === "number" ? d.weeklyPulse : null,
        };
        setScoped({
          bookId: reqBook,
          stats: d.stats ?? null,
          chart: Array.isArray(d.chart) ? d.chart.map((c, i) => ({ ...c, idx: i + 1 })) : [],
          pulses,
        });
      })
      .catch(() => undefined);
    return () => {
      ac.abort();
    };
  }, [bookId, reloadTick]);

  const sameBook = Boolean(bookId) && scoped.bookId === bookId;
  const stats = sameBook ? scoped.stats : null;
  const chart = sameBook ? scoped.chart : [];
  const pulses = sameBook ? scoped.pulses : IDLE_PULSES;

  return {
    stats,
    chart,
    pulses,
    attemptsCount: stats?.attempts ?? 0,
  };
}
