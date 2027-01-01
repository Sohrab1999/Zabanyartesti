"use client";

/**
 * use-adventure-timers — هوک مدیریت تایمرها، همگام‌سازی بی‌صدا، راهنما و تله‌متری نقشه ماجراجویی.
 * تفکیک‌شده از index.tsx برای حفظ سقف حجم فایل زیر ۲۰۰ خط.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { stopSpeaking } from "@/lib/speak";
import { isSoundMuted } from "../kit/sound-engine";
import { useGamePause } from "../kit/use-pause";
import { useAutoTutorial } from "../kit/tutorial-overlay";
import type { GameSessionTracker } from "../kit/telemetry";
import { GAME_KEY, type Phase } from "./types";

export function useAdventureTimers(activeBookId: string, phase: Phase, setLiveMsg: (msg: string) => void) {
  const [muted, setMuted] = useState(isSoundMuted());
  const secsRef = useRef(0);
  const stageSecsRef = useRef(0);
  const timersRef = useRef<Set<number>>(new Set());
  const sessionRef = useRef<GameSessionTracker | null>(null);

  const { paused, resume, pause: pauseGame, toggle: togglePause } = useGamePause((p) => {
    if (p) stopSpeaking();
    setLiveMsg(p ? "بازی متوقف شد ⏸" : "ادامهٔ بازی ▶");
  });

  const {
    open: tutorialOpen,
    openHelp: openTutorial,
    close: closeTutorial,
  } = useAutoTutorial(GAME_KEY, phase === "map");

  const pausedForHelpRef = useRef(false);
  const handleHelp = useCallback(() => {
    if (phase === "challenge") {
      pausedForHelpRef.current = true;
      pauseGame();
    }
    openTutorial();
  }, [openTutorial, pauseGame, phase]);

  const handleTutorialClose = useCallback(() => {
    closeTutorial();
    if (pausedForHelpRef.current) {
      pausedForHelpRef.current = false;
      resume();
    }
  }, [closeTutorial, resume]);

  const handleTutorialOpenChange = useCallback(
    (o: boolean) => {
      if (!o) handleTutorialClose();
    },
    [handleTutorialClose],
  );

  useEffect(() => {
    const sync = () => setMuted(isSoundMuted());
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  useEffect(() => {
    if ((phase !== "map" && phase !== "challenge") || paused) return;
    let t: number | null = null;
    const startTimer = () => {
      if (t !== null) return;
      t = window.setInterval(() => {
        secsRef.current += 1;
        stageSecsRef.current += 1;
      }, 1000);
    };
    const stopTimer = () => {
      if (t !== null) {
        window.clearInterval(t);
        t = null;
      }
    };
    const onVis = () => {
      if (document.visibilityState === "hidden") stopTimer();
      else startTimer();
    };
    const onPageshow = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      stopTimer();
      if (document.visibilityState === "visible") startTimer();
    };
    startTimer();
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pageshow", onPageshow);
    return () => {
      stopTimer();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pageshow", onPageshow);
    };
  }, [phase, paused]);

  useEffect(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current.clear();
    secsRef.current = 0;
    stageSecsRef.current = 0;
    pausedForHelpRef.current = false;
    stopSpeaking();
    sessionRef.current?.abandon("exit");
  }, [activeBookId]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      stopSpeaking();
      sessionRef.current?.abandon("unmount");
    };
  }, []);

  const later = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current.delete(id);
      fn();
    }, ms);
    timersRef.current.add(id);
  }, []);

  return {
    muted,
    setMuted,
    secsRef,
    stageSecsRef,
    sessionRef,
    paused,
    resume,
    togglePause,
    tutorialOpen,
    handleHelp,
    handleTutorialOpenChange,
    later,
  };
}
