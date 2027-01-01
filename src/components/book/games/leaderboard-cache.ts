/**
 * کش حافظهٔ کلاینتی کوتاه‌مدت (`30s TTL`) برای جدول رده‌بندی بازی‌ها و شمارش بازیکنان فعال هر کتاب.
 * مستقل از React جهت تست واحد مستقیم و جلوگیری از کوئری تکراری `includeCounts=1` روی هر تعویض بازی.
 */

import type { GameBoard } from "./leaderboard-helpers";

/** مدت اعتبار کش کلاینتی رده‌بندی: ۳۰ ثانیه */
export const LEADERBOARD_CLIENT_CACHE_TTL_MS = 30_000;

const MAX_BOARD_CACHE_ENTRIES = 64;

interface BoardCacheEntry {
  expiresAt: number;
  data: GameBoard;
}

interface CountsCacheEntry {
  expiresAt: number;
  counts: Record<string, number>;
}

const BOARD_CACHE = new Map<string, BoardCacheEntry>();
const COUNTS_CACHE = new Map<string, CountsCacheEntry>();

export function buildBoardCacheKey(book: string, game: string, guestName: string): string {
  return `${book}:${game}:${guestName.trim().toLowerCase()}`;
}

export function readBoardCache(key: string, nowMs = Date.now()): GameBoard | null {
  const entry = BOARD_CACHE.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= nowMs) {
    BOARD_CACHE.delete(key);
    return null;
  }
  return entry.data;
}

export function writeBoardCache(key: string, data: GameBoard, nowMs = Date.now()): void {
  for (const [k, entry] of BOARD_CACHE.entries()) {
    if (entry.expiresAt <= nowMs) BOARD_CACHE.delete(k);
  }
  if (BOARD_CACHE.has(key)) BOARD_CACHE.delete(key);
  while (BOARD_CACHE.size >= MAX_BOARD_CACHE_ENTRIES) {
    const oldest = BOARD_CACHE.keys().next().value;
    if (oldest === undefined) break;
    BOARD_CACHE.delete(oldest);
  }
  BOARD_CACHE.set(key, {
    expiresAt: nowMs + LEADERBOARD_CLIENT_CACHE_TTL_MS,
    data,
  });
}

export function readBookCountsCache(
  book: string,
  nowMs = Date.now(),
): Record<string, number> | null {
  const entry = COUNTS_CACHE.get(book);
  if (!entry) return null;
  if (entry.expiresAt <= nowMs) {
    COUNTS_CACHE.delete(book);
    return null;
  }
  return entry.counts;
}

export function writeBookCountsCache(
  book: string,
  counts: Record<string, number>,
  nowMs = Date.now(),
): void {
  COUNTS_CACHE.set(book, {
    expiresAt: nowMs + LEADERBOARD_CLIENT_CACHE_TTL_MS,
    counts,
  });
}

/** آیا برای این کتاب باید `includeCounts=1` ارسال شود؟ */
export function shouldRequestActiveCounts(book: string, nowMs = Date.now()): boolean {
  return readBookCountsCache(book, nowMs) === null;
}

/** ابطال کش رده‌بندی (هنگام ثبت Attempt جدید، تغییر داده بازی یا کلیک تلاش دوباره) */
export function invalidateLeaderboardCache(book?: string): void {
  if (!book) {
    BOARD_CACHE.clear();
    COUNTS_CACHE.clear();
    return;
  }
  const prefix = `${book}:`;
  for (const key of BOARD_CACHE.keys()) {
    if (key.startsWith(prefix)) BOARD_CACHE.delete(key);
  }
  COUNTS_CACHE.delete(book);
}
