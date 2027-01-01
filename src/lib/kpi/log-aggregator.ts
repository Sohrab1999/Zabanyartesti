/**
 * موتور تجمیع متریک‌های K1/K2/K3 داشبورد بازی‌ها همراه با کش حافظهٔ ۶۰ ثانیه‌ای (`60s TTL`).
 * پشتیبانی از فیلتر اختیاری کتاب (`?book=<bookId>`) با کلید کش ترکیبی `${days}:${book || "all"}`.
 */

import {
  KPI_CACHE_TTL_MS,
  MAX_KPI_CACHE_ENTRIES,
  getKpiCacheSize,
  invalidateKpiCache,
  readKpiCache,
  writeKpiCache,
} from "./kpi-cache";
import { readClientLogEvents } from "./log-reader";
import type { ClientLogEvent, DayCount, GameRow, KpiAggregate, KpiLevelRow } from "./types";

export { KPI_CACHE_TTL_MS, MAX_KPI_CACHE_ENTRIES, getKpiCacheSize, invalidateKpiCache };

function dayKeyOf(iso: string): string {
  return iso.slice(0, 10);
}

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 === 1 ? s[mid] : Math.round((s[mid - 1] + s[mid]) / 2);
}

export function normalizeKpiBookFilter(raw?: string | null): string {
  const clean = (raw ?? "").trim().toLowerCase();
  if (!clean || clean === "all") return "";
  return /^[a-z0-9-]+$/.test(clean) ? clean : "";
}

function matchesBookFilter(e: ClientLogEvent, bookFilter: string): boolean {
  if (!bookFilter) return true;
  const eventBook = (e.extra?.book ?? "").trim().toLowerCase();
  if (eventBook) return eventBook === bookFilter;
  const lvl = (e.extra?.level ?? "").trim().toLowerCase();
  return lvl.startsWith(`${bookFilter}:`);
}

/**
 * تابع خالص محاسبهٔ K1/K2/K3 از آرایهٔ رویدادهای لاگ (بدون وابستگی به فایل‌سیستم؛ قابل تست واحد).
 */
export function computeKpiFromEvents(
  events: ClientLogEvent[],
  days: number,
  sinceMs: number,
  nowMs = Date.now(),
  book?: string | null,
): KpiAggregate {
  const bookFilter = normalizeKpiBookFilter(book);
  const byDay = new Map<string, number>();
  const perGame = new Map<string, GameRow>();
  const k3ByLevel = new Map<string, KpiLevelRow>();
  let starts = 0;
  let ends = 0;
  let abandons = 0;
  let seedEvents = 0;
  let wrongSum = 0;
  const durations: number[] = [];

  const rowOf = (game: string): GameRow => {
    let r = perGame.get(game);
    if (!r) {
      r = { game, starts: 0, ends: 0, abandons: 0, srsWrong: 0 };
      perGame.set(game, r);
    }
    return r;
  };

  for (const e of events) {
    if (!matchesBookFilter(e, bookFilter)) continue;
    const day = dayKeyOf(e.t ?? "");
    const game = e.extra?.game ?? "";
    const row = game ? rowOf(game) : null;
    switch (e.message) {
      case "game_session_start": {
        starts += 1;
        byDay.set(day, (byDay.get(day) ?? 0) + 1);
        if (row) row.starts += 1;
        break;
      }
      case "game_session_end": {
        ends += 1;
        if (row) row.ends += 1;
        const d = Number(e.extra?.duration);
        if (Number.isFinite(d) && d > 0) durations.push(d);
        break;
      }
      case "game_session_abandon": {
        abandons += 1;
        if (row) row.abandons += 1;
        const d = Number(e.extra?.duration);
        if (Number.isFinite(d) && d > 0) durations.push(d);
        break;
      }
      case "game_srs_seed": {
        seedEvents += 1;
        const w = Number(e.extra?.wrong);
        const wrong = Number.isFinite(w) && w > 0 ? Math.floor(w) : 0;
        wrongSum += wrong;
        if (row) row.srsWrong += wrong;
        const lvl = (e.extra?.level ?? "").trim();
        if (lvl) {
          let lr = k3ByLevel.get(lvl);
          if (!lr) {
            lr = { level: lvl, seeds: 0, wrongSum: 0 };
            k3ByLevel.set(lvl, lr);
          }
          lr.seeds += 1;
          lr.wrongSum += wrong;
        }
        break;
      }
      default:
        break;
    }
  }

  const sessionsByDay: DayCount[] = [...byDay.entries()]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([date, count]) => ({ date, starts: count }));

  return {
    generatedAt: new Date(nowMs).toISOString(),
    windowDays: days,
    since: new Date(sinceMs).toISOString(),
    k1: { sessionsByDay, totalStarts: starts },
    k2: {
      starts,
      ends,
      abandons,
      abandonRatio: starts > 0 ? Math.round((abandons / starts) * 1000) / 1000 : null,
      medianDurationSec: median(durations),
    },
    k3: {
      seedEvents,
      wrongSum,
      byLevel: [...k3ByLevel.values()].sort((a, b) => b.wrongSum - a.wrongSum).slice(0, 50),
    },
    perGame: [...perGame.values()].sort((a, b) => b.starts - a.starts),
  };
}

/**
 * تجمیع K1/K2/K3 برای پنجرهٔ N روز اخیر (و کتاب اختیاری) با کش حافظهٔ ۶۰ ثانیه‌ای (`60s TTL`).
 */
export function aggregateKpi(
  windowDays: number,
  options?: { bypassCache?: boolean; book?: string | null },
): KpiAggregate {
  const days = Math.min(90, Math.max(1, Math.floor(windowDays) || 7));
  const bookFilter = normalizeKpiBookFilter(options?.book);
  const cacheKey = `${days}:${bookFilter || "all"}`;
  const nowMs = Date.now();

  if (!options?.bypassCache) {
    const cached = readKpiCache(cacheKey, nowMs);
    if (cached) return cached;
  }

  const sinceMs = nowMs - days * 86_400_000;
  const events = readClientLogEvents(sinceMs);
  const result = computeKpiFromEvents(events, days, sinceMs, nowMs, bookFilter);

  writeKpiCache(cacheKey, result, nowMs);

  return result;
}
