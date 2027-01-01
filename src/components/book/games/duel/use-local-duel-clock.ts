"use client";

import { useEffect, useRef, useState } from "react";
import { toggleSoundMuted, isSoundMuted } from "../kit/sound-engine";
import { useGamePause } from "../kit/use-pause";
import { useAutoTutorial } from "../kit/tutorial-overlay";
import { type GameSessionTracker } from "../kit/telemetry";
import { GAME_KEY, ROUND_TIME, type LocalPhase } from "./engine";

export function useLocalDuelClock(
  activeBookId: string,
  phase: LocalPhase,
  setPhase: (p: LocalPhase) => void,
  setLiveMsg: (msg: string) => void,
) {
  const timeRef = useRef(ROUND_TIME);
  const [timeLeft, setTimeLeft] = useState(ROUND_TIME);
  const roundStartRef = useRef(0), startAtRef = useRef(0);
  const judgedRef = useRef(false), overRef = useRef(false);
  const pauseAccumRef = useRef(0), pauseStartRef = useRef(0);
  const chainTimerRef = useRef<number | null>(null);
  const chainPendingRef = useRef<{ due: number; fn: () => void } | null>(null);
  const pausedRef = useRef(false);
  const judgeRef = useRef<(() => void) | null>(null);
  const sessionRef = useRef<GameSessionTracker | null>(null);

  const gameNow = () => Date.now() - pauseAccumRef.current - (pauseStartRef.current > 0 ? Date.now() - pauseStartRef.current : 0);

  function scheduleChain(): void {
    if (chainTimerRef.current !== null) { window.clearTimeout(chainTimerRef.current); chainTimerRef.current = null; }
    if (pausedRef.current) return;
    const pend = chainPendingRef.current;
    if (!pend) return;
    chainTimerRef.current = window.setTimeout(() => {
      chainTimerRef.current = null;
      const cur = chainPendingRef.current;
      chainPendingRef.current = null;
      cur?.fn();
    }, Math.max(0, pend.due - gameNow()));
  }

  function later(fn: () => void, ms: number): void {
    chainPendingRef.current = { due: gameNow() + ms, fn };
    scheduleChain();
  }

  function clearTimers(): void {
    chainPendingRef.current = null;
    if (chainTimerRef.current !== null) { window.clearTimeout(chainTimerRef.current); chainTimerRef.current = null; }
  }

  useEffect(() => {
    overRef.current = true; judgedRef.current = true; timeRef.current = ROUND_TIME;
    roundStartRef.current = 0; startAtRef.current = 0; pauseAccumRef.current = 0; pauseStartRef.current = 0;
    clearTimers();
    sessionRef.current?.abandon("exit");
  }, [activeBookId]);

  const { paused, resume, pause: pauseGame, toggle: togglePause } = useGamePause((p) => {
    pausedRef.current = p;
    if (p) {
      pauseStartRef.current = Date.now();
    } else if (pauseStartRef.current > 0) {
      const gap = Date.now() - pauseStartRef.current;
      pauseStartRef.current = 0;
      if (gap > 0) {
        pauseAccumRef.current += gap;
        if (roundStartRef.current > 0) roundStartRef.current += gap;
        if (startAtRef.current > 0) startAtRef.current += gap;
      }
    }
    scheduleChain();
    if (phase === "playing") setLiveMsg(p ? "دوئل متوقف شد" : "ادامهٔ دوئل");
  });

  const [exitAsk, setExitAsk] = useState(false);
  const [muted, setMuted] = useState(isSoundMuted());
  useEffect(() => {
    const sync = () => setMuted(isSoundMuted());
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  const { open: tutorialOpen, openHelp: openTutorial, close: closeTutorial } = useAutoTutorial(GAME_KEY, false);
  const pausedForHelpRef = useRef(false);
  function handleHelp(): void {
    if (phase === "playing") { pausedForHelpRef.current = true; pauseGame(); }
    openTutorial();
  }
  function handleTutorialOpenChange(o: boolean): void {
    if (!o) {
      closeTutorial();
      if (pausedForHelpRef.current) { pausedForHelpRef.current = false; resume(); }
    }
  }

  const pausedForExitRef = useRef(false);
  function handleExitOpenChange(open: boolean): void {
    setExitAsk(open);
    if (open && phase === "playing" && !pausedRef.current) {
      pausedForExitRef.current = true; pauseGame();
    } else if (!open && pausedForExitRef.current) {
      pausedForExitRef.current = false; resume();
    }
  }

  function confirmExit(): void {
    pausedForExitRef.current = false; overRef.current = true;
    clearTimers(); sessionRef.current?.abandon("exit");
    setExitAsk(false); resume(); setPhase("setup");
  }

  useEffect(() => {
    if (phase !== "playing" || paused) return;
    let iv: number | null = null;
    const startTimer = () => {
      if (iv !== null) return;
      iv = window.setInterval(() => {
        if (timeRef.current > 0 && !judgedRef.current) {
          timeRef.current -= 1;
          setTimeLeft((t) => Math.max(0, t - 1));
        }
        if (timeRef.current <= 0) judgeRef.current?.();
      }, 1000);
    };
    const stopTimer = () => { if (iv !== null) { window.clearInterval(iv); iv = null; } };
    const onVis = () => { if (document.visibilityState === "hidden") stopTimer(); else if (!pausedRef.current) startTimer(); };
    const onPageshow = (e: PageTransitionEvent) => { if (e.persisted) { stopTimer(); if (document.visibilityState === "visible") onVis(); } };
    startTimer();
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pageshow", onPageshow);
    return () => { stopTimer(); document.removeEventListener("visibilitychange", onVis); window.removeEventListener("pageshow", onPageshow); };
  }, [phase, paused]);

  useEffect(() => () => { clearTimers(); sessionRef.current?.abandon("unmount"); }, []);

  return {
    timeRef, timeLeft, setTimeLeft, roundStartRef, startAtRef,
    judgedRef, overRef, pauseAccumRef, pauseStartRef, pausedRef,
    judgeRef, sessionRef, later, clearTimers,
    paused, resume, togglePause, exitAsk, setExitAsk, handleExitOpenChange,
    muted, onMuteToggle: () => setMuted(toggleSoundMuted()),
    tutorialOpen, handleHelp, handleTutorialOpenChange, confirmExit,
  };
}
