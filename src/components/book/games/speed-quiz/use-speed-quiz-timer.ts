"use client";

/**
 * use-speed-quiz-timer — هوک تخصصی مدیریت تایمر معکوس/صعودی، پاداش زمانی Overdrive،
 * گاردهای visibility/pageshow، میان‌برهای کیبورد ۱ تا ۵، صدا و راهنما (قدم ۳-۲؛ ≤ ۱۴۰ خط).
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { isSoundMuted, playSound } from "../kit/sound-engine";
import type { GameSessionTracker } from "../kit/telemetry";
import { useAutoTutorial } from "../kit/tutorial-overlay";
import { useGamePause } from "../kit/use-pause";
import { applyTimeBonus } from "./engine";
import { GAME_KEY, type Phase, type RoundMode } from "./types";

export interface UseSpeedQuizTimerParams {
  bookId: string;
  phase: Phase;
  mode: RoundMode;
  totalSecs: number;
  exitAsk: boolean;
  setLiveMsg: (msg: string) => void;
  finishRef: { current: (() => void) | null };
  answerRef: { current: ((idx: number) => void) | null };
}

export function useSpeedQuizTimer({ bookId, phase, mode, totalSecs, exitAsk, setLiveMsg, finishRef, answerRef }: UseSpeedQuizTimerParams) {
  const [timeLeft, setTimeLeft] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [bonusFlash, setBonusFlash] = useState(0);
  const [muted, setMuted] = useState(isSoundMuted());

  const timeRef = useRef(0);
  const elapsedRef = useRef(0);
  const tenWarnedRef = useRef(false);
  const sessionRef = useRef<GameSessionTracker | null>(null);

  const { paused, resume, pause: pauseGame, toggle: togglePause } = useGamePause((p) => {
    if (phase === "playing") setLiveMsg(p ? "برق قطع شد — بازی متوقف شد ⏸" : "برق وصل شد — ادامه! ▶");
  });

  const { open: tutorialOpen, openHelp: openTutorial, close: closeTutorial } = useAutoTutorial(GAME_KEY, phase === "setup");
  const pausedForHelpRef = useRef(false);

  useEffect(() => {
    timeRef.current = 0; elapsedRef.current = 0; tenWarnedRef.current = false;
    pausedForHelpRef.current = false; sessionRef.current?.abandon("exit");
  }, [bookId]);

  const handleHelp = useCallback(() => {
    if (phase === "playing") { pausedForHelpRef.current = true; pauseGame(); }
    openTutorial();
  }, [openTutorial, pauseGame, phase]);

  const handleTutorialOpenChange = useCallback(
    (o: boolean) => {
      if (!o) {
        closeTutorial();
        if (pausedForHelpRef.current) { pausedForHelpRef.current = false; resume(); }
      }
    },
    [closeTutorial, resume],
  );

  const addBonusTime = useCallback(
    (bonusSecs: number) => {
      if (bonusSecs <= 0 || mode !== "timed") return;
      const next = applyTimeBonus(timeRef.current, bonusSecs, totalSecs);
      timeRef.current = next; setTimeLeft(next); setBonusFlash((c) => c + 1);
    },
    [mode, totalSecs],
  );

  useEffect(() => {
    const sync = () => setMuted(isSoundMuted());
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  useEffect(() => {
    if (phase !== "playing" || paused) return;
    let iv: number | null = null;
    const stop = () => { if (iv !== null) { window.clearInterval(iv); iv = null; } };
    const start = () => {
      if (iv !== null) return;
      iv = window.setInterval(() => {
        if (mode === "endless") { elapsedRef.current += 1; setElapsed(elapsedRef.current); return; }
        if (timeRef.current > 0) { timeRef.current -= 1; setTimeLeft((t) => Math.max(0, t - 1)); }
        if (timeRef.current <= 0) finishRef.current?.();
        else if (timeRef.current <= 10) {
          if (timeRef.current === 10 && !tenWarnedRef.current) { tenWarnedRef.current = true; setLiveMsg("۱۰ ثانیه مانده! ⏱"); }
          playSound("tick");
        }
      }, 1000);
    };
    const onVis = () => (document.visibilityState === "hidden" ? stop() : start());
    const onPageshow = (e: PageTransitionEvent) => { if (!e.persisted) return; stop(); if (document.visibilityState === "visible") start(); };
    start();
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pageshow", onPageshow);
    return () => { stop(); document.removeEventListener("visibilitychange", onVis); window.removeEventListener("pageshow", onPageshow); };
  }, [phase, paused, mode, finishRef, setLiveMsg]);

  useEffect(() => {
    if (phase !== "playing" || paused || exitAsk) return;
    function onKey(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      const fa = "۱۲۳۴۵".indexOf(e.key);
      const en = "12345".indexOf(e.key);
      const digit = fa >= 0 ? fa : en;
      if (digit >= 0) { e.preventDefault(); answerRef.current?.(digit); }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, paused, exitAsk, answerRef]);

  return {
    timeLeft, setTimeLeft, elapsed, setElapsed, bonusFlash,
    timeRef, elapsedRef, tenWarnedRef, sessionRef, addBonusTime,
    paused, resume, togglePause, muted, setMuted,
    tutorialOpen, handleHelp, handleTutorialOpenChange,
  };
}
