"use client";

import { awardXp, readXp, currentLevel } from "./xp-store";
import { evaluateBadges, collectGameStats, recordGameWin, readGameWins, type BadgeContext } from "./badge-store";
import { missionProgress, readMissions } from "./mission-store";
import { readStreak, touchStreak } from "./streak-store";

function countLearned(): number {
  let n = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith("visionone:book:") || !key.endsWith(":learned")) continue;
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const arr = JSON.parse(raw) as unknown;
      if (Array.isArray(arr)) n += arr.length;
    }
  } catch { /* noop */ }
  return n;
}

function countReviewSessions(): number {
  try {
    const raw = localStorage.getItem("visionone:srs-sessions");
    return raw ? Number(JSON.parse(raw)) || 0 : 0;
  } catch { return 0; }
}

function bumpReviewSessions(): number {
  const n = countReviewSessions() + 1;
  try { localStorage.setItem("visionone:srs-sessions", JSON.stringify(n)); } catch { /* noop */ }
  return n;
}

function countQuizPerfect(): number {
  try {
    const raw = localStorage.getItem("visionone:quiz-perfect");
    return raw ? Number(JSON.parse(raw)) || 0 : 0;
  } catch { return 0; }
}

function bumpQuizPerfect(): number {
  const n = countQuizPerfect() + 1;
  try { localStorage.setItem("visionone:quiz-perfect", JSON.stringify(n)); } catch { /* noop */ }
  return n;
}

/** ساخت زمینه کامل ارزیابی و پیشرفت تمام ۲۰ نشان افتخار بدون تکرار منطق */
export function buildFullBadgeContext(): BadgeContext {
  const games = collectGameStats();
  const streak = readStreak();
  return {
    level: currentLevel(readXp().total),
    streakCount: streak.count,
    streakBest: streak.best,
    learnedCount: countLearned(),
    reviewSessions: countReviewSessions(),
    quizPerfect: countQuizPerfect(),
    plays: games.plays,
    bestScores: games.bestScores,
    wins: readGameWins(),
  };
}

function refreshBadges(): void {
  evaluateBadges(buildFullBadgeContext());
}

function touchActivity(): void {
  touchStreak();
  refreshBadges();
}

export interface GameActivity {
  game: string;
  correct: number;
  total: number;
  record?: boolean;
}

export function awardGameActivity(a: GameActivity): void {
  const accuracy = a.total > 0 ? a.correct / a.total : 0;
  const xp = Math.round(6 + a.correct * 4 + accuracy * 8 + (a.record ? 25 : 0));
  awardXp(xp, "بازی آزمایشگاه");
  missionProgress("game-2", 1);
  if (a.game === "memory" || a.game === "match") missionProgress("match-1", 1);
  if (a.game === "flappy-quiz") missionProgress("flappy-1", 1);
  missionProgress("answers-20", Math.max(0, a.correct));
  if (a.game === "memory") missionProgress("memory-pairs-10", Math.max(0, a.correct));
  if (a.game === "wordle" && a.total > 0 && a.correct >= a.total) missionProgress("wordle-win-2", 1);
  if (a.total > 0 && a.correct >= a.total) recordGameWin(a.game);
  touchActivity();
}

export function awardQuizActivity(correct: number, total: number): void {
  const perfect = total > 0 && correct === total;
  const xp = Math.round(10 + correct * 6 + (perfect ? 40 : 0));
  awardXp(xp, "آزمون");
  missionProgress("quiz-1", 1);
  if (perfect) bumpQuizPerfect();
  touchActivity();
}

export function awardReviewActivity(reviewed: number, correct: number): void {
  if (reviewed <= 0) return;
  const xp = Math.round(5 + correct * 3 + Math.min(10, reviewed));
  awardXp(xp, "مرور هوشمند");
  missionProgress("srs-review-10", reviewed);
  bumpReviewSessions();
  touchActivity();
}

export function awardPracticeWords(n: number): void {
  if (n <= 0) return;
  missionProgress("practice-20", n);
  awardXp(Math.min(10, n), "تمرین واژه");
}

export function awardLearnedWord(): void {
  awardXp(3, "واژهٔ تازه");
  missionProgress("practice-20", 1);
  touchActivity();
}

export function notifyActivity(): void { touchActivity(); }

export function missionSnapshot(): { done: number; total: number } {
  const data = readMissions();
  return { done: data.quests.filter((q) => q.done).length, total: data.quests.length };
}

export function badgeContextSnapshot() {
  return {
    level: currentLevel(readXp().total),
    learnedCount: countLearned(),
    reviewSessions: countReviewSessions(),
    quizPerfect: countQuizPerfect(),
    streakCount: readStreak().count,
  };
}
