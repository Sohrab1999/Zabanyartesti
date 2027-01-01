"use client";

import { useCallback, useEffect } from "react";
import { toast } from "sonner";
import { speak, stopSpeaking } from "@/lib/speak";
import { faNum } from "../shared";
import { playSound } from "../kit/sound-engine";
import { buzz } from "../kit/haptics";
import { createGameSession } from "../kit/telemetry";
import { FLIP_SETTLE_MS, FLIP_STAGGER_MS, GAME_KEY, MAX_ROWS, MIN_POOL } from "./constants";
import { loadDailyState, writeDailyState } from "./daily-store";
import { commitWordleResult, computeElapsedSecs, type WordleCommitOutcome } from "./daily-finish";
import { isWordleReducedMotion, scheduleRowReveal } from "./reduced-motion";
import { evaluateGuess, pickInfiniteWord, resolveInfiniteLevel, validateHardModeGuess } from "./wordle-engine";
import type { Mode, UseWordleActionsArgs } from "./types";

export function useWordleActions({
  activeBookId, activeDayKey, speed, wordLen, poolsByLen, infinitePool, poolMap, hardMode, dailyToday, dailyAnswer,
  dailyPlayingView, activeLen, activeAnswer, activeCommitted,
  inputRef, setInput, setGuesses, setAnswer, setRevealRow, setFlipCols, setShakeKey,
  setIsRecord, setFinalSecs, setLiveMsg, setDailyClosed, setMode, setPhase,
  setExitAsk, resume, locked, timers, startedAt, baseElapsedRef,
  pausedAccumRef, pauseStartedRef, recentWordsRef, sessionRef,
}: UseWordleActionsArgs) {
  const clearTimers = useCallback(() => {
    for (const t of timers.current) window.clearTimeout(t);
    timers.current = [];
  }, [timers]);

  const syncInput = useCallback((next: string) => { inputRef.current = next; setInput(next); }, [inputRef, setInput]);

  const persistDailyElapsed = useCallback(() => {
    if (!dailyPlayingView || startedAt.current <= 0) return;
    const cur = loadDailyState(activeBookId);
    if (!cur || cur.date !== activeDayKey || cur.status !== "playing" || cur.finalized) return;
    const elapsed = computeElapsedSecs(startedAt.current, pausedAccumRef.current, pauseStartedRef.current, baseElapsedRef.current);
    writeDailyState(activeBookId, { ...cur, elapsedSecs: elapsed });
    baseElapsedRef.current = elapsed; startedAt.current = Date.now(); pausedAccumRef.current = 0;
    if (pauseStartedRef.current > 0) pauseStartedRef.current = Date.now();
  }, [dailyPlayingView, activeBookId, activeDayKey, startedAt, pausedAccumRef, pauseStartedRef, baseElapsedRef]);

  useEffect(() => {
    if (!dailyPlayingView) return;
    const onHide = () => { if (document.visibilityState === "hidden") persistDailyElapsed(); };
    window.addEventListener("pagehide", persistDailyElapsed);
    document.addEventListener("visibilitychange", onHide);
    return () => { window.removeEventListener("pagehide", persistDailyElapsed); document.removeEventListener("visibilitychange", onHide); };
  }, [dailyPlayingView, persistDailyElapsed]);

  const presentOutcome = useCallback((outcome: WordleCommitOutcome) => {
    if (outcome.win) {
      speak(outcome.answerWord, { speed }); playSound("win"); buzz("record");
      if (outcome.isRecord) playSound("record");
      toast.success(outcome.toastMessage);
    } else {
      playSound("wrong"); buzz("error"); toast.error(outcome.toastMessage);
    }
    setLiveMsg(outcome.liveMsg);
    if (outcome.gameMode === "infinite") setPhase("done");
  }, [speed, setLiveMsg, setPhase]);

  const submitGuess = useCallback(() => {
    if (locked.current || !activeAnswer || activeCommitted.length >= MAX_ROWS) return;
    const rowIdx = activeCommitted.length, guess = inputRef.current.toLowerCase();
    if (guess.length < activeLen) { setShakeKey((k) => k + 1); toast.error(`حدس باید ${faNum(activeLen)} حرف باشد`); return; }
    if (!poolMap.has(guess)) { setShakeKey((k) => k + 1); toast.error(`این واژه در واژگان ${faNum(activeLen)}حرفی کتاب نیست`); return; }
    if (hardMode) {
      const hardErr = validateHardModeGuess(guess, activeCommitted, activeAnswer, activeLen);
      if (hardErr) { setShakeKey((k) => k + 1); setLiveMsg(hardErr); toast.error(hardErr); return; }
    }
    playSound("click"); buzz("light");
    const reducedMotion = isWordleReducedMotion();
    const gameMode: Mode = dailyPlayingView ? "daily" : "infinite";
    const nextCommitted = [...activeCommitted, guess];
    const evalRes = evaluateGuess(guess, activeAnswer, activeLen, rowIdx);
    setLiveMsg(evalRes.liveMsg);
    syncInput("");
    if (!reducedMotion) { locked.current = true; setRevealRow(rowIdx); setFlipCols(0); }

    const today = activeDayKey;
    const elapsedNow = computeElapsedSecs(startedAt.current, pausedAccumRef.current, pauseStartedRef.current, dailyPlayingView ? baseElapsedRef.current : 0);
    let outcome: WordleCommitOutcome | null = null;
    if (dailyPlayingView) {
      if (!evalRes.finished) {
        writeDailyState(activeBookId, { date: today, guesses: nextCommitted, status: "playing", elapsedSecs: elapsedNow });
      } else {
        const duration = Math.max(1, elapsedNow), latest = loadDailyState(activeBookId);
        if (!(latest && latest.date === today && latest.finalized)) {
          outcome = commitWordleResult({ bookId: activeBookId, win: evalRes.win, rowsUsed: evalRes.rowsUsed, gameMode, answerWord: activeAnswer, duration, today });
          sessionRef.current?.end("finish");
          startedAt.current = 0; baseElapsedRef.current = 0; pausedAccumRef.current = 0; pauseStartedRef.current = 0;
          setFinalSecs(duration); setIsRecord(outcome.isRecord);
          writeDailyState(activeBookId, { date: today, guesses: nextCommitted, status: evalRes.win ? "won" : "lost", elapsedSecs: duration, durationSecs: duration, finalized: true });
        } else setFinalSecs(latest.durationSecs ?? duration);
      }
    } else {
      setGuesses(nextCommitted);
      if (evalRes.finished) {
        const duration = Math.max(1, elapsedNow);
        outcome = commitWordleResult({ bookId: activeBookId, win: evalRes.win, rowsUsed: evalRes.rowsUsed, gameMode, answerWord: activeAnswer, duration, today });
        sessionRef.current?.end("finish");
        startedAt.current = 0; pausedAccumRef.current = 0; pauseStartedRef.current = 0;
        setFinalSecs(duration); setIsRecord(outcome.isRecord);
      }
    }

    scheduleRowReveal({
      wordLen: activeLen, reducedMotion, staggerMs: FLIP_STAGGER_MS, settleDelayMs: FLIP_STAGGER_MS * activeLen + FLIP_SETTLE_MS,
      timers, locked, setRevealRow, setFlipCols, onSettled: () => { if (outcome) presentOutcome(outcome); },
    });
  }, [locked, activeAnswer, activeCommitted, inputRef, activeLen, poolMap, hardMode, dailyPlayingView, activeBookId, activeDayKey, startedAt, baseElapsedRef, pausedAccumRef, pauseStartedRef, sessionRef, setShakeKey, setLiveMsg, syncInput, setRevealRow, setFlipCols, setFinalSecs, setIsRecord, setGuesses, timers, presentOutcome]);

  const typeLetter = useCallback((letter: string) => {
    if (!locked.current && inputRef.current.length < activeLen) syncInput(inputRef.current + letter);
  }, [locked, inputRef, activeLen, syncInput]);
  const eraseLetter = useCallback(() => {
    if (!locked.current && inputRef.current) syncInput(inputRef.current.slice(0, -1));
  }, [locked, inputRef, syncInput]);

  const startDaily = useCallback(() => {
    if (poolsByLen[5].length < MIN_POOL) { toast.error(`استخر واژگان ۵حرفی این کتاب کم است — حداقل ${faNum(MIN_POOL)} واژه لازم است`); return; }
    playSound("click"); buzz("light"); clearTimers(); locked.current = false;
    syncInput(""); setRevealRow(-1); setFlipCols(0); setIsRecord(false); setLiveMsg("");
    pausedAccumRef.current = 0; pauseStartedRef.current = 0;
    if (dailyToday && dailyToday.status !== "playing") {
      setFinalSecs(dailyToday.durationSecs ?? dailyToday.elapsedSecs ?? 0);
      startedAt.current = 0; baseElapsedRef.current = 0; setDailyClosed(false); setMode("daily"); resume(); return;
    }
    baseElapsedRef.current = dailyToday?.elapsedSecs ?? 0; setFinalSecs(0);
    if (!dailyToday && dailyAnswer) writeDailyState(activeBookId, { date: activeDayKey, guesses: [], status: "playing", elapsedSecs: 0 });
    setDailyClosed(false); setMode("daily"); resume();
    sessionRef.current = createGameSession({ game: GAME_KEY, level: "daily" }); sessionRef.current.start(); startedAt.current = Date.now();
  }, [poolsByLen, clearTimers, locked, syncInput, setRevealRow, setFlipCols, setIsRecord, setFinalSecs, setLiveMsg, pausedAccumRef, pauseStartedRef, baseElapsedRef, dailyToday, dailyAnswer, activeBookId, activeDayKey, setDailyClosed, setMode, resume, sessionRef, startedAt]);

  const startInfinite = useCallback(() => {
    const resolved = resolveInfiniteLevel(wordLen, poolsByLen);
    if (resolved.fellBack) toast.message(`استخر واژگان ${faNum(wordLen)}حرفی این کتاب کم است — با ۵حرفی ادامه می‌دهیم`);
    if (!resolved.ok) { toast.error(`استخر واژگان ۵حرفی این کتاب کم است — حداقل ${faNum(MIN_POOL)} واژه لازم است`); return; }
    const activePool = !resolved.fellBack && infinitePool.length >= MIN_POOL ? infinitePool : poolsByLen[resolved.len];
    const { word, nextRecent } = pickInfiniteWord(activePool, recentWordsRef.current[resolved.len]);
    recentWordsRef.current[resolved.len] = nextRecent;
    playSound("click"); buzz("light"); clearTimers(); locked.current = false; setAnswer(word);
    setGuesses([]); syncInput(""); setRevealRow(-1); setFlipCols(0); setIsRecord(false); setFinalSecs(0);
    setLiveMsg(resolved.fellBack ? `استخر ${faNum(wordLen)}حرفی کم بود — دور با واژه‌های ۵حرفی شروع شد` : "");
    baseElapsedRef.current = 0; pausedAccumRef.current = 0; pauseStartedRef.current = 0;
    setMode("infinite"); setPhase("playing"); resume();
    sessionRef.current = createGameSession({ game: GAME_KEY, level: `endless:${resolved.len}` }); sessionRef.current.start(); startedAt.current = Date.now();
  }, [wordLen, poolsByLen, infinitePool, recentWordsRef, clearTimers, locked, setAnswer, setGuesses, syncInput, setRevealRow, setFlipCols, setIsRecord, setFinalSecs, setLiveMsg, baseElapsedRef, pausedAccumRef, pauseStartedRef, setMode, setPhase, resume, sessionRef, startedAt]);

  const backToSetup = useCallback(() => {
    persistDailyElapsed(); clearTimers(); locked.current = false; stopSpeaking();
    startedAt.current = 0; baseElapsedRef.current = 0; pausedAccumRef.current = 0; pauseStartedRef.current = 0;
    syncInput(""); setRevealRow(-1); setFlipCols(0); setDailyClosed(true); resume(); setPhase("setup");
  }, [persistDailyElapsed, clearTimers, locked, startedAt, baseElapsedRef, pausedAccumRef, pauseStartedRef, syncInput, setRevealRow, setFlipCols, setDailyClosed, resume, setPhase]);

  const confirmExit = useCallback(() => { sessionRef.current?.abandon("exit"); setExitAsk(false); backToSetup(); }, [sessionRef, setExitAsk, backToSetup]);
  const handleExitClick = useCallback(() => {
    stopSpeaking();
    if (activeCommitted.length > 0) setExitAsk(true);
    else { sessionRef.current?.abandon("exit"); backToSetup(); }
  }, [activeCommitted.length, setExitAsk, sessionRef, backToSetup]);

  return { submitGuess, typeLetter, eraseLetter, startDaily, startInfinite, backToSetup, confirmExit, handleExitClick };
}
