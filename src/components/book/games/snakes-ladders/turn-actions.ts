/**
 * اکشن‌های چرخهٔ حیات نوبت، اثرات جانبی SRS/XP و ثبت پایان دور — فاز ۱ نسل دوم مار و پله.
 */

import { toast } from "sonner";
import type { QuizQuestionSeed } from "@/data/types";
import { globalFeedbackBus, hudFlyCoords } from "@/lib/game-feel/feedback-bus";
import { recordStudySession } from "@/lib/goal-store";
import { recordSRS, seedReviewFromQuiz } from "@/lib/srs-store";
import { touchStreak } from "@/lib/streak-store";
import { awardXp } from "@/lib/xp-store";
import { buzz } from "../kit/haptics";
import { playSound } from "../kit/sound-engine";
import { bumpPlays, faNum, loadBest, saveAttempt, saveBest } from "../shared";
import { recordVsBotSessionResult } from "./bot-ai";
import { todayBoardSeed } from "./boards-catalog";
import { loadDailySeededRecord, recordDailySeededAttempt, type DailySeededRecord } from "./daily-challenge";
import { computeMatchStars } from "./feedback-logic";
import { computeSnakesXpAward, extractVocabSrsKey } from "./learning-rewards";
import type { LandingResolution } from "./tactical-engine";
import {
  ALL_LESSON,
  type BestRecord,
  type BoardId,
  GAME_KEY,
  type Journey,
  type Mode,
  type Player,
  type PStats,
} from "./types";

export { computeSnakesXpAward, extractVocabSrsKey };

const SPECIAL_LABELS: Record<string, string> = {
  shield: "🛡️ سپر ضد مار دریافت شد!",
  boost: "⚡ خانهٔ سرعت! ۳ خانه به جلو پریدی!",
  "loaded-dice": "🎲 تاس طلایی دریافت شد!",
  star: "⭐ ستارهٔ طلایی دریافت شد!",
};

/** شلیک بازخوردهای پاسخ بازیکن انسانی (SRS محافظت‌شده + صدا/لرزش + Game-Feel) */
export function handleHumanAnswerEffects(params: {
  ok: boolean;
  q: QuizQuestionSeed;
  pickedIdx: number;
  viaKey?: number;
  knownVocabSet?: ReadonlySet<string>;
  recordMistake: (m: { prompt: string; answer: string; chosen: string }) => void;
  setLiveMsg: (msg: string) => void;
}): void {
  const { ok, q, pickedIdx, viaKey, knownVocabSet, recordMistake, setLiveMsg } = params;
  const answerText = q.options[q.answer] ?? "";
  const srsKey = extractVocabSrsKey(q, knownVocabSet);
  const keyPrefix = viaKey !== undefined ? `گزینه ${faNum(viaKey)} — ` : "";
  playSound(ok ? "correct" : "wrong");
  buzz(ok ? "success" : "error");
  if (ok) {
    if (srsKey) recordSRS(srsKey, true);
    globalFeedbackBus.emit({
      kind: "on_correct",
      tier: "small",
      scoreDelta: 1,
      flashTone: "emerald",
      ...hudFlyCoords(),
    });
    setLiveMsg(`${keyPrefix}پاسخ درست — تاس می‌افتد`);
  } else {
    if (srsKey) seedReviewFromQuiz(srsKey);
    globalFeedbackBus.emit({ kind: "on_error", tier: "small", flashTone: "rose" });
    recordMistake({ prompt: q.text, answer: answerText, chosen: q.options[pickedIdx] ?? "" });
    toast.error("بند شدی!");
    setLiveMsg(`${keyPrefix}پاسخ غلط — بند شدی! نوبت بعدی`);
  }
}

/** شلیک بازخوردهای سه‌کاناله + Game-Feel برای خانهٔ ویژه، سپر، مار و پله */
export function emitLandingFeedback(
  pos: number,
  res: LandingResolution,
  playerName: string,
  jr: Journey | undefined,
  setLiveMsg: (msg: string) => void,
): "shield-block" | "snake" | "climb" | "none" {
  const coords = hudFlyCoords();
  if (res.specialTriggered) {
    if (jr) jr.specialsHit = (jr.specialsHit ?? 0) + 1;
    toast.info(SPECIAL_LABELS[res.specialTriggered] ?? "خانهٔ ویژه!");
    globalFeedbackBus.emit({
      kind: "on_hit",
      tier: "small",
      scoreDelta: res.specialTriggered === "star" ? 5 : 2,
      flashTone: "amber",
      ...coords,
    });
  }
  if (res.shieldBlockedSnake) {
    if (jr) jr.shieldsUsed = (jr.shieldsUsed ?? 0) + 1;
    playSound("correct");
    buzz("success");
    toast.success("🛡️ سپر ضد مار نیش مار را دفع کرد!");
    setLiveMsg(`سپر ضد مار نیش مار را برای ${playerName} دفع کرد!`);
    globalFeedbackBus.emit({ kind: "on_combo", tier: "medium", scoreDelta: 5, comboCount: 2, flashTone: "sky", ...coords });
    return "shield-block";
  }
  if (res.snakeTo !== null) {
    const drop = res.finalTile - pos;
    playSound("wrong");
    buzz("error");
    if (jr) jr.down += 1;
    toast.error(`مار! برگشتی به خانهٔ ${faNum(res.finalTile)}`);
    setLiveMsg(`مار! ${playerName} به خانهٔ ${faNum(res.finalTile)} برگشت`);
    globalFeedbackBus.emit({ kind: "on_error", tier: Math.abs(drop) >= 20 ? "large" : "medium", scoreDelta: drop, flashTone: "rose", ...coords });
    return "snake";
  }
  if (res.ladderTo !== null || res.boostedTile !== null) {
    const climb = res.finalTile - pos;
    playSound("correct");
    buzz("success");
    if (jr && res.ladderTo !== null) jr.up += 1;
    toast.success(`${res.ladderTo !== null ? "پله" : "پرش سرعت"}! رفتی به خانهٔ ${faNum(res.finalTile)}`);
    setLiveMsg(`${playerName} به خانهٔ ${faNum(res.finalTile)} صعود کرد`);
    globalFeedbackBus.emit({ kind: "on_combo", tier: climb >= 20 ? "large" : "medium", scoreDelta: climb, comboCount: 2, flashTone: "emerald", ...coords });
    return "climb";
  }
  return "none";
}

/** ثبت آمار پایان مسابقه، اعطای واقعی XP، رکورد سریع‌ترین پیروزی و شلیک رویداد پیروزی */
export function finalizeSnakesMatch(params: {
  activeBookId: string;
  boardId?: BoardId;
  boardSeed?: number;
  mode: Mode;
  modeScope: string;
  lesson: number;
  spent: number;
  rolls?: number;
  journey?: Journey;
  winnerIdx: number;
  players: Player[];
  stats: PStats[];
  positions: number[];
  winnerStars: number;
}): { isRecord: boolean; xpGained: number; dailyRecord: DailySeededRecord | null; isNewDailyRecord: boolean } {
  const { activeBookId, boardId, boardSeed, mode, modeScope, lesson, spent, rolls = 0, journey, winnerIdx, players: ps, stats, positions, winnerStars } = params;
  const humanWon = ps[winnerIdx]?.isBot !== true;
  touchStreak();
  recordStudySession();
  bumpPlays(activeBookId, GAME_KEY);
  if (mode === "bot") recordVsBotSessionResult(humanWon, activeBookId);

  const humanIdxs = ps.map((_, i) => i).filter((i) => !ps[i]?.isBot);
  const total = humanIdxs.reduce((a, i) => a + (stats[i]?.asked ?? 0), 0);
  const correct = humanIdxs.reduce((a, i) => a + (stats[i]?.correct ?? 0), 0);
  const xpAmount = computeSnakesXpAward({ mode, humanCorrect: correct, winnerStars: humanWon ? winnerStars : 0, humanWon });
  const xpGained = xpAmount > 0 ? awardXp(xpAmount, "بازی مار و پله واژگانی").gained : 0;

  if (total > 0) {
    saveAttempt(activeBookId, GAME_KEY, {
      lesson: lesson === ALL_LESSON ? 0 : lesson,
      total,
      correct,
      duration: spent,
      detail: {
        winner: ps[winnerIdx]?.name ?? "",
        xpGained,
        players: ps.map((pl, i) => ({
          name: pl.name, isBot: pl.isBot, asked: stats[i]?.asked ?? 0,
          correct: stats[i]?.correct ?? 0, wrong: stats[i]?.wrong ?? 0, position: positions[i] ?? 0,
        })),
      },
    });
  }
  let rec = false;
  if (humanWon) {
    const prev = loadBest<BestRecord>(activeBookId, GAME_KEY, modeScope);
    if (!prev || spent < prev.time) { saveBest(activeBookId, GAME_KEY, modeScope, { time: spent }); rec = true; }
    globalFeedbackBus.emit({ kind: "on_victory", tier: "large", scoreDelta: 50 + winnerStars * 10, flashTone: "amber", ...hudFlyCoords() });
  }
  let dailyRecord: DailySeededRecord | null = null;
  let isNewDailyRecord = false;
  if (boardId === "daily-seeded") {
    const seed = boardSeed ?? todayBoardSeed();
    if (humanWon) {
      const stars = computeMatchStars(journey ?? { up: 0, down: 0 }, winnerStars);
      const savedDaily = recordDailySeededAttempt(activeBookId, { seed, moves: rolls, stars, boardStars: winnerStars, secs: spent });
      dailyRecord = savedDaily.record;
      isNewDailyRecord = savedDaily.isNewBest;
    } else {
      dailyRecord = loadDailySeededRecord(activeBookId, seed);
    }
  }
  playSound(humanWon ? "win" : "finish");
  buzz("success");
  if (rec) { playSound("record"); buzz("record"); }
  return { isRecord: rec, xpGained, dailyRecord, isNewDailyRecord };
}
