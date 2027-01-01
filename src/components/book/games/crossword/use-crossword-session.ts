"use client";

import { useCallback } from "react";
import { toast } from "sonner";
import { touchStreak } from "@/lib/streak-store";
import { recordStudySession } from "@/lib/goal-store";
import { stopSpeaking } from "@/lib/speak";
import { readXp } from "@/lib/xp-store";
import { bumpPlays, fmtTime, loadBest, saveAttempt, saveBest } from "../shared";
import { playSound } from "../kit/sound-engine";
import { buzz } from "../kit/haptics";
import { createGameSession, type GameSessionTracker } from "../kit/telemetry";
import { scopeWithLevel, type DifficultyKey } from "../kit/difficulty";
import type { useHintCoach } from "../kit/hint-coach";
import { generateCrossword, todaySeedKey, type Candidate } from "./generator";
import { ALL_LESSONS, GAME_KEY, type BestRecord, type CrosswordDifficultyRules } from "./types";
import { clearDraftForBook, restoreDraftState, type CrosswordDraft, type MissedWord } from "./draft";
import { buildCrosswordAttemptPayload, isNewBestRecord } from "./attempt-summary";
import { selectFocusedCandidates } from "./crossword-pool";
import { extractDailyDate, saveCrosswordDailyAttempt } from "./daily-record";
import { computeCrosswordStars } from "./done-summary";
import type { CrosswordRoundState, RoundAction } from "./use-crossword-round-state";

interface UseCrosswordSessionArgs {
  bid: string; lesson: number; setLesson: (lesson: number) => void;
  wordCount: number; setWordCount: (count: number) => void;
  level: DifficultyKey; difficultyRules: CrosswordDifficultyRules; scope: string;
  pool: Candidate[]; savedDraft: CrosswordDraft | null; round: CrosswordRoundState;
  dispatch: React.Dispatch<RoundAction>;
  setExitAsk: (open: boolean) => void; setDiscardAsk: (open: boolean) => void;
  getSecs: () => number; resetTimer: (initialSecs?: number) => void; resume: () => void;
  clearActionTimers: () => void; setWrongCells: (cells: Set<string>) => void;
  setCascadeCells: (cells: Map<string, number>) => void;
  flushDraftRef: React.MutableRefObject<() => void>;
  sessionRef: React.MutableRefObject<GameSessionTracker | null>;
  missedWordsRef: React.MutableRefObject<MissedWord[]>;
  hintedWordsRef: React.MutableRefObject<string[]>;
  hintRef: React.MutableRefObject<ReturnType<typeof useHintCoach>>;
}

export function useCrosswordSession({
  bid, lesson, setLesson, wordCount, setWordCount, level, difficultyRules, scope, pool,
  savedDraft, round, dispatch, setExitAsk, setDiscardAsk, getSecs, resetTimer, resume,
  clearActionTimers, setWrongCells, setCascadeCells, flushDraftRef, sessionRef,
  missedWordsRef, hintedWordsRef, hintRef,
}: UseCrosswordSessionArgs) {
  const finishPuzzle = useCallback((hintsUsed?: number) => {
    if (!round.puzzle) return;
    const finalTime = Math.max(1, getSecs());
    const usedHints = hintsUsed ?? round.hints;
    clearDraftForBook(bid);
    touchStreak();
    recordStudySession();
    bumpPlays(bid, GAME_KEY);
    sessionRef.current?.end("finish");
    sessionRef.current = null;
    playSound("win");
    buzz("record");
    const xpBefore = readXp().total;
    saveAttempt(bid, GAME_KEY, buildCrosswordAttemptPayload({
      puzzle: round.puzzle, lesson, level, durationSecs: finalTime,
      missedWords: missedWordsRef.current, hintedWords: hintedWordsRef.current,
    }));
    const xpGained = Math.max(0, readXp().total - xpBefore);
    const prev = loadBest<BestRecord>(bid, GAME_KEY, scope);
    const beatBest = isNewBestRecord(prev, finalTime, usedHints);
    if (beatBest) {
      saveBest(bid, GAME_KEY, scope, { time: finalTime });
      playSound("record");
      toast.success(`رکورد جدید! جدول در ${fmtTime(finalTime)} حل شد`);
    } else {
      toast.success(`آفرین! جدول کامل شد (${fmtTime(finalTime)})`);
    }
    const dailyRes = round.dailySeed
      ? saveCrosswordDailyAttempt(bid, {
          date: extractDailyDate(round.dailySeed), stars: computeCrosswordStars(round.wrongChecked, usedHints),
          secs: finalTime, hints: usedHints, words: round.puzzle.placements.length,
        })
      : null;
    dispatch({
      type: "FINISH_ROUND", finalSecs: finalTime, isRecord: beatBest, xpGained,
      dailyRecord: dailyRes?.record ?? null, isNewDailyBest: dailyRes?.isNewBest ?? false,
    });
  }, [round.puzzle, round.hints, round.dailySeed, round.wrongChecked, getSecs, bid, lesson, level, scope, sessionRef, missedWordsRef, hintedWordsRef, dispatch]);

  const start = useCallback((seedOverride?: string) => {
    if (pool.length < 4) { toast.error("واژهٔ کافی برای ساخت جدول در این درس نیست."); return; }
    const focused = selectFocusedCandidates(pool, wordCount, seedOverride, undefined, difficultyRules.lengthPreference);
    const gen = generateCrossword(focused.length >= 4 ? focused : pool, { targetCount: wordCount, seed: seedOverride });
    if (!gen || gen.placements.length < 3) {
      toast.error("تولید جدول متقاطع ممکن نشد — دوباره امتحان کن یا درس را عوض کن.");
      return;
    }
    clearDraftForBook(bid);
    clearActionTimers();
    setWrongCells(new Set());
    setCascadeCells(new Map());
    resetTimer(0);
    missedWordsRef.current = [];
    hintedWordsRef.current = [];
    hintRef.current.reset();
    resume();
    sessionRef.current = createGameSession({ game: GAME_KEY, level: scope });
    sessionRef.current.start();
    const first = gen.placements[0]!;
    dispatch({
      type: "START_ROUND", puzzle: gen, dailySeed: seedOverride ?? null,
      cursor: [first.row, first.col], dir: first.dir,
      liveMsg: seedOverride ? "جدول روزانهٔ امروز آماده شد" : "",
    });
  }, [pool, wordCount, difficultyRules.lengthPreference, bid, clearActionTimers, setWrongCells, setCascadeCells, resetTimer, missedWordsRef, hintedWordsRef, hintRef, resume, sessionRef, scope, dispatch]);

  const startDaily = useCallback(
    () => start(todaySeedKey(`${bid}:crossword:${lesson}:${wordCount}`)),
    [start, bid, lesson, wordCount],
  );

  const resumeFromDraft = useCallback(() => {
    if (!savedDraft) return;
    clearActionTimers();
    const { inputs: restored, solvedSet, cursor: nextCursor, dir: nextDir } = restoreDraftState(savedDraft);
    const restoredHints = savedDraft.hintedWords ?? [];
    setLesson(savedDraft.lesson);
    setWordCount(savedDraft.wordCount);
    setWrongCells(new Set());
    setCascadeCells(new Map());
    resetTimer(savedDraft.secs);
    missedWordsRef.current = savedDraft.missedWords;
    hintedWordsRef.current = restoredHints;
    hintRef.current.reset();
    resume();
    const draftScope = scopeWithLevel(`${savedDraft.lesson === ALL_LESSONS ? "all" : savedDraft.lesson}:${savedDraft.wordCount}`, level);
    sessionRef.current = createGameSession({ game: GAME_KEY, level: draftScope });
    sessionRef.current.start();
    dispatch({
      type: "RESUME_DRAFT", puzzle: savedDraft.puzzle, dailySeed: savedDraft.dailySeed,
      inputs: restored, solved: solvedSet, hints: savedDraft.hints, wrongChecked: savedDraft.wrongChecked,
      missedWords: savedDraft.missedWords, hintedWords: restoredHints, cursor: nextCursor, dir: nextDir,
    });
  }, [savedDraft, clearActionTimers, setLesson, setWordCount, setWrongCells, setCascadeCells, resetTimer, missedWordsRef, hintedWordsRef, hintRef, resume, level, sessionRef, dispatch]);

  const handleConfirmDiscard = useCallback(() => { clearDraftForBook(bid); setDiscardAsk(false); start(); }, [bid, setDiscardAsk, start]);
  const handleExitClick = useCallback(() => {
    stopSpeaking();
    if (Object.keys(round.inputs).length > 0) { setExitAsk(true); return; }
    clearActionTimers();
    sessionRef.current?.abandon("exit");
    sessionRef.current = null;
    resume();
    dispatch({ type: "EXIT_TO_SETUP" });
  }, [round.inputs, setExitAsk, clearActionTimers, sessionRef, resume, dispatch]);
  const handleConfirmExit = useCallback(() => {
    flushDraftRef.current();
    sessionRef.current?.abandon("exit");
    sessionRef.current = null;
    clearActionTimers();
    stopSpeaking();
    resume();
    dispatch({ type: "EXIT_TO_SETUP" });
  }, [flushDraftRef, sessionRef, clearActionTimers, resume, dispatch]);

  return { finishPuzzle, start, startDaily, resumeFromDraft, handleConfirmDiscard, handleExitClick, handleConfirmExit };
}
