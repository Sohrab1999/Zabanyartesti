"use client";

/**
 * تراکنش همگام و Idempotent ثبت پایان دور وردل و محاسبهٔ زمان تجمعی (TASK-002).
 */

import { recordSRS } from "@/lib/srs-store";
import { touchStreak } from "@/lib/streak-store";
import { recordStudySession } from "@/lib/goal-store";
import { bumpPlays, faNum, loadBest, saveAttempt, saveBest } from "../shared";
import { GAME_KEY } from "./constants";
import { loadDailyStreak, saveDailyStreak } from "./daily-store";
import { shiftDate } from "./helpers";
import { recordWordleStats } from "./stats-store";
import { infiniteScopeOf } from "./wordle-engine";
import type { BestMoves, BestScore, Mode, WordLevel } from "./types";

export interface WordleCommitArgs {
  bookId: string;
  win: boolean;
  rowsUsed: number;
  gameMode: Mode;
  answerWord: string;
  duration: number;
  today: string;
}

export interface WordleCommitOutcome {
  win: boolean;
  gameMode: Mode;
  answerWord: string;
  duration: number;
  isRecord: boolean;
  toastKind: "success" | "error";
  toastMessage: string;
  liveMsg: string;
}

/**
 * محاسبهٔ زمان تجمعی بازی (ثانیه) با کسر زمان‌های توقف و جمع با نشست‌های قبلی.
 */
export function computeElapsedSecs(
  startedAtMs: number,
  pausedAccumMs: number,
  pauseStartedMs: number,
  priorElapsedSecs: number,
  nowMs: number = Date.now(),
): number {
  const base = Number.isFinite(priorElapsedSecs) && priorElapsedSecs > 0 ? priorElapsedSecs : 0;
  if (!Number.isFinite(startedAtMs) || startedAtMs <= 0) {
    return Math.max(0, Math.round(base));
  }
  const effectiveEnd = pauseStartedMs > 0 ? pauseStartedMs : nowMs;
  const activeMs = Math.max(0, effectiveEnd - startedAtMs - Math.max(0, pausedAccumMs));
  return Math.max(0, Math.round(base + activeMs / 1000));
}

/**
 * ثبت همگام Attempt، SRS، رکوردها، زنجیرهٔ روزانه و آمار دور — مستقل از تایمر انیمیشن فلیپ.
 */
export function commitWordleResult({
  bookId,
  win,
  rowsUsed,
  gameMode,
  answerWord,
  duration,
  today,
}: WordleCommitArgs): WordleCommitOutcome {
  touchStreak();
  recordStudySession();
  bumpPlays(bookId, GAME_KEY);

  saveAttempt(bookId, GAME_KEY, {
    lesson: 0,
    total: 1,
    correct: win ? 1 : 0,
    duration,
    detail: {
      word: answerWord,
      rows: rowsUsed,
      mode: gameMode,
      level: answerWord.length as WordLevel,
    },
  });
  recordSRS(answerWord, win);
  recordWordleStats(bookId, win, rowsUsed);

  if (!win) {
    if (gameMode === "daily") {
      saveDailyStreak(bookId, { date: today, streak: 0 });
    }
    return {
      win: false,
      gameMode,
      answerWord,
      duration,
      isRecord: false,
      toastKind: "error",
      toastMessage: "این‌بار پیدا نشد — واژهٔ درست را ببین",
      liveMsg: `کلمه این بود: ${answerWord.toUpperCase()}`,
    };
  }

  let isRecord = false;
  let toastMessage = "";

  if (gameMode === "infinite") {
    const len = answerWord.length as WordLevel;
    const scope = infiniteScopeOf(len);
    const prev = loadBest<BestMoves>(bookId, GAME_KEY, scope);
    if (!prev || rowsUsed < prev.moves) {
      saveBest<BestMoves>(bookId, GAME_KEY, scope, { moves: rowsUsed });
      isRecord = true;
      toastMessage = `رکورد جدید! برد با ${faNum(rowsUsed)} حدس`;
    } else {
      toastMessage = `واژه را با ${faNum(rowsUsed)} حدس پیدا کردی!`;
    }
  } else {
    const prevStreak = loadDailyStreak(bookId);
    const streak =
      prevStreak && prevStreak.date === shiftDate(today, -1)
        ? prevStreak.streak + 1
        : 1;
    saveDailyStreak(bookId, { date: today, streak });
    const prevBest = loadBest<BestScore>(bookId, GAME_KEY, "daily-streak");
    if (!prevBest || streak > prevBest.score) {
      saveBest<BestScore>(bookId, GAME_KEY, "daily-streak", { score: streak });
      isRecord = true;
      toastMessage = `رکورد زنجیره! ${faNum(streak)} برد پیاپی`;
    } else {
      toastMessage = `واژهٔ امروز پیدا شد — زنجیرهٔ ${faNum(streak)} روزه!`;
    }
  }

  return {
    win: true,
    gameMode,
    answerWord,
    duration,
    isRecord,
    toastKind: "success",
    toastMessage,
    liveMsg: `کلمه ${answerWord.toUpperCase()} بود!`,
  };
}
