"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Mode, Phase } from "./types";

interface UseQuizTimersArgs {
  bookId: string | null;
  phase: Phase;
  mode: Mode;
  timed: number;
  selected: number | null;
  index: number;
  onTimeout: () => void;
}

export function useQuizTimers({
  bookId, phase, mode, timed, selected, index, onTimeout,
}: UseQuizTimersArgs) {
  const [elapsed, setElapsed] = useState(0);
  const [qLeft, setQLeft] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const deadlineRef = useRef(0);
  const advanceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const timeoutRef = useRef(onTimeout);

  useEffect(() => { timeoutRef.current = onTimeout; });

  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (advanceRef.current) clearTimeout(advanceRef.current);
    deadlineRef.current = 0;
  }, [bookId]);

  useEffect(() => {
    if (phase === "playing") timerRef.current = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [phase]);

  useEffect(() => {
    if (phase !== "playing" || timed <= 0 || selected !== null || mode === "daily" || mode === "weekly") return;
    if (deadlineRef.current === 0 || deadlineRef.current < Date.now() - timed * 1000) {
      deadlineRef.current = Date.now() + timed * 1000;
    }
    const iv = setInterval(() => {
      const rem = Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000));
      if (rem <= 0) { clearInterval(iv); timeoutRef.current(); }
      else setQLeft(rem);
    }, 1000);
    return () => clearInterval(iv);
  }, [phase, timed, selected, index, mode]);

  const clearAdvance = useCallback(() => {
    if (advanceRef.current) { clearTimeout(advanceRef.current); advanceRef.current = null; }
  }, []);

  const scheduleAdvance = useCallback((fn: () => void, ms: number) => {
    clearAdvance();
    advanceRef.current = setTimeout(fn, ms);
  }, [clearAdvance]);

  const startRoundClock = useCallback((timedSec: number) => {
    clearAdvance();
    setElapsed(0);
    deadlineRef.current = timedSec > 0 ? Date.now() + timedSec * 1000 : 0;
    setQLeft(timedSec);
  }, [clearAdvance]);

  const resetQuestionClock = useCallback((timedSec: number, isUnanswered: boolean) => {
    clearAdvance();
    deadlineRef.current = timedSec > 0 && isUnanswered ? Date.now() + timedSec * 1000 : 0;
    setQLeft(timedSec);
  }, [clearAdvance]);

  const freezeQuestionClock = useCallback((timedSec: number) => {
    if (timedSec > 0 && deadlineRef.current > 0) {
      setQLeft(Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000)));
    }
  }, []);

  const stopAllTimers = useCallback(() => {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
    clearAdvance();
    deadlineRef.current = 0;
  }, [clearAdvance]);

  return {
    elapsed, setElapsed, qLeft, setQLeft,
    clearAdvance, scheduleAdvance, startRoundClock, resetQuestionClock, freezeQuestionClock, stopAllTimers,
  };
}
