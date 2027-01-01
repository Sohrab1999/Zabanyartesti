"use client";

/**
 * استور آمار توزیع حدس‌های وردل به تفکیک هر کتاب (`visionone:wordle-stats:{bookId}`).
 * با کش ارجاعی پایدار برای `useSyncExternalStore` (TASK-012 — MISS-002).
 */

import { notifyGameData } from "../shared";
import { MAX_ROWS } from "./constants";
import type { WordleBookStats } from "./types";

const STATS_PREFIX = "visionone:wordle-stats:";

export const EMPTY_WORDLE_STATS: WordleBookStats = {
  v: 1,
  played: 0,
  won: 0,
  dist: [0, 0, 0, 0, 0, 0],
};

function statsKey(bookId: string): string {
  return `${STATS_PREFIX}${bookId || "default"}`;
}

function safeNonNegInt(n: unknown): number {
  return typeof n === "number" && Number.isInteger(n) && n >= 0 && n <= 100_000 ? n : 0;
}

function sanitizeStats(raw: unknown): WordleBookStats {
  if (!raw || typeof raw !== "object") return EMPTY_WORDLE_STATS;
  const obj = raw as Record<string, unknown>;
  const rawDist = Array.isArray(obj.dist) ? obj.dist : [];
  const dist: [number, number, number, number, number, number] = [
    safeNonNegInt(rawDist[0]),
    safeNonNegInt(rawDist[1]),
    safeNonNegInt(rawDist[2]),
    safeNonNegInt(rawDist[3]),
    safeNonNegInt(rawDist[4]),
    safeNonNegInt(rawDist[5]),
  ];
  const distSum = dist.reduce((a, b) => a + b, 0);
  const won = Math.max(safeNonNegInt(obj.won), distSum);
  const played = Math.max(safeNonNegInt(obj.played), won);
  if (played === 0 && won === 0 && distSum === 0) return EMPTY_WORDLE_STATS;
  return { v: 1, played, won, dist };
}

function readRawStats(bookId: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(statsKey(bookId));
  } catch {
    return null;
  }
}

export function loadWordleStats(bookId: string): WordleBookStats {
  const raw = readRawStats(bookId);
  if (!raw) return EMPTY_WORDLE_STATS;
  try {
    return sanitizeStats(JSON.parse(raw));
  } catch {
    return EMPTY_WORDLE_STATS;
  }
}

export function recordWordleStats(bookId: string, win: boolean, rowsUsed: number): WordleBookStats {
  const prev = loadWordleStats(bookId);
  const nextDist: [number, number, number, number, number, number] = [...prev.dist];
  if (win && rowsUsed >= 1 && rowsUsed <= MAX_ROWS) {
    nextDist[rowsUsed - 1] += 1;
  }
  const next: WordleBookStats = {
    v: 1,
    played: prev.played + 1,
    won: prev.won + (win ? 1 : 0),
    dist: nextDist,
  };
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(statsKey(bookId), JSON.stringify(next));
      notifyGameData();
    } catch {
      /* storage unavailable */
    }
  }
  return next;
}

const statsCache = new Map<string, { raw: string | null; value: WordleBookStats }>();

/** اسنپ‌شات کش‌شده و پایدار برای مصرف مستقیم در useSyncExternalStore */
export function getWordleStatsSnapshot(bookId: string): WordleBookStats {
  const key = statsKey(bookId);
  const raw = readRawStats(bookId);
  const hit = statsCache.get(key);
  if (hit && hit.raw === raw) return hit.value;
  let value: WordleBookStats = EMPTY_WORDLE_STATS;
  if (raw) {
    try {
      value = sanitizeStats(JSON.parse(raw));
    } catch {
      value = EMPTY_WORDLE_STATS;
    }
  }
  statsCache.set(key, { raw, value });
  return value;
}
