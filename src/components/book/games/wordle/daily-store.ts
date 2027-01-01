/**
 * وضعیت روزانه/زنجیرهٔ «وردل ویژن» در localStorage — تفکیک مکانیکی از wordle-game.tsx
 * (TASK-003: سخت‌سازی اعتبارسنجی، نرمال‌سازی و کش ارجاعی پایدار برای useSyncExternalStore)
 */

import { loadBest, notifyGameData } from "../shared";
import { GAME_KEY, MAX_ROWS, WORD_RE } from "./constants";
import { isValidDateKey } from "./helpers";
import type { BestMoves, BestScore, DailyState, DailyStreakState, MetaSnapshot } from "./types";

const MAX_STREAK = 100_000;

function dailyKeyOf(bookId: string): string {
  return `visionone:wordle-daily:${bookId}`;
}

function streakKeyOf(bookId: string): string {
  return `visionone:wordle-streak:${bookId}`;
}

function bestKeyOf(bookId: string, scope: string): string {
  return `visionone:game-best:${bookId}:${GAME_KEY}:${scope}`;
}

function readRawItem(key: string): string | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage.getItem(key);
  } catch {
    return null;
  }
}

function readNonNegSecs(v: unknown): number | undefined {
  if (typeof v !== "number" || !Number.isFinite(v) || v < 0) return undefined;
  return Math.min(86400, Math.round(v));
}

export function loadDailyState(bookId: string): DailyState | null {
  try {
    const raw = readRawItem(dailyKeyOf(bookId));
    if (!raw) return null;
    const p = JSON.parse(raw) as Partial<DailyState> | null;
    if (!p || !isValidDateKey(p.date)) return null;
    if (p.status !== "playing" && p.status !== "won" && p.status !== "lost") return null;
    if (!Array.isArray(p.guesses)) return null;
    const guesses = p.guesses
      .filter((g): g is string => typeof g === "string" && WORD_RE.test(g))
      .map((g) => g.toLowerCase())
      .slice(0, MAX_ROWS);
    let status: DailyState["status"] = p.status;
    if ((status === "won" || status === "lost") && guesses.length === 0) {
      status = "playing";
    } else if (status === "playing" && guesses.length >= MAX_ROWS) {
      status = "lost";
    }
    const out: DailyState = { date: p.date, guesses, status };
    const elapsedSecs = readNonNegSecs(p.elapsedSecs);
    const durationSecs = readNonNegSecs(p.durationSecs);
    if (elapsedSecs !== undefined) out.elapsedSecs = elapsedSecs;
    if (durationSecs !== undefined) out.durationSecs = durationSecs;
    if (typeof p.finalized === "boolean") out.finalized = p.finalized;
    return out;
  } catch {
    return null;
  }
}

export function writeDailyState(bookId: string, s: DailyState): void {
  try {
    const normalized: DailyState = {
      ...s,
      guesses: s.guesses.map((g) => g.toLowerCase()).slice(0, MAX_ROWS),
    };
    localStorage.setItem(dailyKeyOf(bookId), JSON.stringify(normalized));
  } catch {
    /* noop */
  }
  notifyGameData();
}

export function loadDailyStreak(bookId: string): DailyStreakState | null {
  try {
    const raw = readRawItem(streakKeyOf(bookId));
    if (!raw) return null;
    const p = JSON.parse(raw) as Partial<DailyStreakState> | null;
    if (!p || !isValidDateKey(p.date)) return null;
    if (typeof p.streak !== "number" || !Number.isInteger(p.streak) || p.streak < 0 || p.streak > MAX_STREAK) {
      return null;
    }
    return { date: p.date, streak: p.streak };
  } catch {
    return null;
  }
}

export function saveDailyStreak(bookId: string, s: DailyStreakState): void {
  try {
    if (!isValidDateKey(s.date) || !Number.isInteger(s.streak) || s.streak < 0) return;
    localStorage.setItem(streakKeyOf(bookId), JSON.stringify(s));
  } catch {
    /* noop */
  }
  notifyGameData();
}

// ─── کش ارجاعی پایدار برای useSyncExternalStore (PERF-002) ───

const dailySnapCache = new Map<string, { sig: string | null; value: DailyState | null }>();
const metaSnapCache = new Map<string, { sig: string; value: MetaSnapshot }>();

export const EMPTY_META_SNAPSHOT: MetaSnapshot = {
  infBest: null,
  infBest4: null,
  infBest6: null,
  dailyBest: null,
  streak: null,
  activeStreak: 0,
};

export function getDailyStateSnapshot(bookId: string): DailyState | null {
  if (!bookId) return null;
  const sig = readRawItem(dailyKeyOf(bookId));
  const cached = dailySnapCache.get(bookId);
  if (cached && cached.sig === sig) return cached.value;
  const value = sig ? loadDailyState(bookId) : null;
  dailySnapCache.set(bookId, { sig, value });
  return value;
}

export function getWordleMetaSnapshot(bookId: string): MetaSnapshot {
  if (!bookId) return EMPTY_META_SNAPSHOT;
  const sig = [
    readRawItem(bestKeyOf(bookId, "infinite")) ?? "",
    readRawItem(bestKeyOf(bookId, "infinite:4")) ?? "",
    readRawItem(bestKeyOf(bookId, "infinite:6")) ?? "",
    readRawItem(bestKeyOf(bookId, "daily-streak")) ?? "",
    readRawItem(streakKeyOf(bookId)) ?? "",
  ].join("\u001f");
  const cached = metaSnapCache.get(bookId);
  if (cached && cached.sig === sig) return cached.value;
  const value: MetaSnapshot = {
    infBest: loadBest<BestMoves>(bookId, GAME_KEY, "infinite"),
    infBest4: loadBest<BestMoves>(bookId, GAME_KEY, "infinite:4"),
    infBest6: loadBest<BestMoves>(bookId, GAME_KEY, "infinite:6"),
    dailyBest: loadBest<BestScore>(bookId, GAME_KEY, "daily-streak"),
    streak: loadDailyStreak(bookId),
    activeStreak: 0,
  };
  metaSnapCache.set(bookId, { sig, value });
  return value;
}
