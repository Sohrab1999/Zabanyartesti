"use client";

/**
 * هوک مستقل ساعت بی‌توقف زنجیرهٔ نوبت، مخزن تایمر برگ (`TurnClockStore`)، توقف/ادامه و شورتکات کیبورد — فاز ۲ نسل دوم.
 * تیک ۱ثانیه‌ای تنها در `TurnClockStore` اعمال می‌شود تا `PlayingView`، `BoardCanvas` و `QuestionDicePanel` صفر بار re-render شوند.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { isSoundMuted } from "../kit/sound-engine";
import type { GameSessionTracker } from "../kit/telemetry";
import { useAutoTutorial } from "../kit/tutorial-overlay";
import { useGamePause } from "../kit/use-pause";
import { resolveDiceChoiceShortcut } from "./dice-tactics";
import { createTurnClockStore } from "./turn-clock-store";
import { GAME_KEY, type DiceChoiceMode, type Phase } from "./types";

export function useTurnTimer(activeBookId: string, phase: Phase, onPauseMessage: (msg: string) => void) {
  const [clock] = useState(() => createTurnClockStore(0));
  const [muted, setMuted] = useState(isSoundMuted());
  const secsRef = useRef(0), pauseAccumRef = useRef(0), pauseStartRef = useRef(0);
  const chainTimerRef = useRef<number | null>(null);
  const chainPendingRef = useRef<{ due: number; fn: () => void } | null>(null);
  const pausedRef = useRef(false), pausedForHelpRef = useRef(false);
  const sessionRef = useRef<GameSessionTracker | null>(null);

  const gameNow = useCallback((): number => {
    const live = pauseStartRef.current > 0 ? Date.now() - pauseStartRef.current : 0;
    return Date.now() - pauseAccumRef.current - live;
  }, []);

  const scheduleChain = useCallback((): void => {
    if (chainTimerRef.current !== null) {
      window.clearTimeout(chainTimerRef.current);
      chainTimerRef.current = null;
    }
    if (pausedRef.current || !chainPendingRef.current) return;
    const pend = chainPendingRef.current;
    chainTimerRef.current = window.setTimeout(() => {
      chainTimerRef.current = null;
      const cur = chainPendingRef.current;
      chainPendingRef.current = null;
      cur?.fn();
    }, Math.max(0, pend.due - gameNow()));
  }, [gameNow]);

  const later = useCallback((fn: () => void, ms: number): void => {
    chainPendingRef.current = { due: gameNow() + ms, fn };
    scheduleChain();
  }, [gameNow, scheduleChain]);

  const clearTimers = useCallback((): void => {
    chainPendingRef.current = null;
    if (chainTimerRef.current !== null) {
      window.clearTimeout(chainTimerRef.current);
      chainTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    clearTimers();
    secsRef.current = 0;
    clock.reset(0);
    pauseAccumRef.current = 0;
    pauseStartRef.current = 0;
    pausedForHelpRef.current = false;
    sessionRef.current?.abandon("exit");
  }, [activeBookId, clearTimers, clock]);

  const { paused, resume, pause: pauseGame, toggle: togglePause } = useGamePause((p) => {
    pausedRef.current = p;
    if (p) pauseStartRef.current = Date.now();
    else if (pauseStartRef.current > 0) {
      pauseAccumRef.current += Date.now() - pauseStartRef.current;
      pauseStartRef.current = 0;
    }
    scheduleChain();
    if (phase === "playing") onPauseMessage(p ? "بازی متوقف شد" : "ادامهٔ بازی");
  });

  const resetRoundClock = useCallback((initialSecs: number = 0): void => {
    secsRef.current = initialSecs;
    clock.reset(initialSecs);
    pauseAccumRef.current = 0;
    pauseStartRef.current = 0;
  }, [clock]);

  useEffect(() => {
    const sync = (): void => setMuted(isSoundMuted());
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  const { open: tutorialOpen, openHelp: openTutorial, close: closeTutorial } = useAutoTutorial(GAME_KEY, phase === "setup");

  const handleHelp = useCallback((): void => {
    if (phase === "playing") { pausedForHelpRef.current = true; pauseGame(); }
    openTutorial();
  }, [phase, pauseGame, openTutorial]);

  const handleTutorialOpenChange = useCallback((open: boolean): void => {
    if (open) return;
    closeTutorial();
    if (pausedForHelpRef.current) { pausedForHelpRef.current = false; resume(); }
  }, [closeTutorial, resume]);

  useEffect(() => {
    if (phase !== "playing" || paused) return;
    let iv: number | null = null;
    const stop = (): void => { if (iv !== null) { window.clearInterval(iv); iv = null; } };
    const start = (): void => {
      if (iv === null && document.visibilityState === "visible") {
        iv = window.setInterval(() => { secsRef.current = clock.tick(); }, 1000);
      }
    };
    const onVis = (): void => { if (document.visibilityState === "hidden") stop(); else if (!pausedRef.current) start(); };
    const onShow = (e: PageTransitionEvent): void => { if (e.persisted) { stop(); if (!pausedRef.current) start(); } };
    start();
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pageshow", onShow);
    return () => { document.removeEventListener("visibilitychange", onVis); window.removeEventListener("pageshow", onShow); stop(); };
  }, [phase, paused, clock]);

  useEffect(() => () => { clearTimers(); sessionRef.current?.abandon("unmount"); }, [clearTimers]);

  return {
    clock, secsRef, paused, pausedRef, resume, togglePause, later, clearTimers,
    resetRoundClock, muted, setMuted, tutorialOpen, handleHelp, handleTutorialOpenChange, sessionRef,
  };
}

/** اتصال کلیدهای ۱..۴ برای پاسخ، ۱..۳ / Space / Enter برای تاس طلایی، و Space / Enter برای رد کردن توضیح خطا */
export function useSnakesKeyboard(
  phase: Phase,
  exitAsk: boolean,
  tutorialOpen: boolean,
  awaitingDiceChoice: boolean,
  awaitingWrongContinue: boolean,
  onAnswer: (idx: number, viaKey: number) => void,
  onChooseDice: (mode: DiceChoiceMode) => void,
  onContinueWrong: () => void,
): void {
  const answerRef = useRef(onAnswer);
  const diceRef = useRef(onChooseDice);
  const continueRef = useRef(onContinueWrong);
  useEffect(() => { answerRef.current = onAnswer; diceRef.current = onChooseDice; continueRef.current = onContinueWrong; });

  useEffect(() => {
    if (phase !== "playing" || exitAsk || tutorialOpen) return;
    const onKey = (e: KeyboardEvent): void => {
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
      const target = e.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable) return;
        if (target.closest('[role="dialog"], [role="alertdialog"]')) return;
      }
      if (document.querySelector('[role="dialog"], [role="alertdialog"]')) return;

      if (awaitingWrongContinue) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          continueRef.current();
        }
        return;
      }

      if (awaitingDiceChoice) {
        const chosen = resolveDiceChoiceShortcut(e.key);
        if (chosen) {
          e.preventDefault();
          diceRef.current(chosen);
        }
        return;
      }

      let i = Number(e.key) - 1;
      if (!Number.isInteger(i) || i < 0 || i > 3) {
        const f = "۱۲۳۴".indexOf(e.key);
        i = f >= 0 ? f : "١٢٣٤".indexOf(e.key);
      }
      if (i >= 0 && i <= 3) answerRef.current(i, i + 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, exitAsk, tutorialOpen, awaitingDiceChoice, awaitingWrongContinue]);
}
