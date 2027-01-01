"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { globalFeedbackBus } from "@/lib/game-feel/feedback-bus";
import { touchStreak } from "@/lib/streak-store";
import { recordStudySession } from "@/lib/goal-store";
import { stopSpeaking } from "@/lib/speak";
import { bumpPlays, faNum, fmtTime, loadBest, saveAttempt, saveBest } from "../shared";
import { playSound, toggleSoundMuted, isSoundMuted } from "../kit/sound-engine";
import { buzz } from "../kit/haptics";
import { useGamePause } from "../kit/use-pause";
import { useAutoTutorial } from "../kit/tutorial-overlay";
import { type GameSessionTracker } from "../kit/telemetry";
import type { DifficultyKey } from "../kit/difficulty";
import { useHintCoach } from "../kit/hint-coach";
import { ALL_LESSONS, GAME_KEY, type BestRecord, type Phase } from "./engine";

export function useMemoryControls(
  activeBookId: string,
  lesson: number,
  pairCount: number,
  scope: string,
  level: DifficultyKey,
  phase: Phase,
  setPhase: (p: Phase) => void,
  setLiveMsg: (msg: string) => void,
  setIsRecord: (rec: boolean) => void,
  hasProgress: boolean,
) {
  const { paused, resume, pause: pauseGame, toggle: togglePause } = useGamePause((p) => {
    if (phase === "playing") setLiveMsg(p ? "بازی متوقف شد ⏸" : "ادامهٔ بازی ▶");
  });
  const [exitAsk, setExitAsk] = useState(false);
  const hint = useHintCoach(GAME_KEY);
  const hintRef = useRef(hint);
  useEffect(() => {
    hintRef.current = hint;
  });
  const [muted, setMuted] = useState(isSoundMuted());

  const { open: tutorialOpen, openHelp: openTutorial, close: closeTutorial } = useAutoTutorial(
    GAME_KEY,
    phase === "setup",
  );
  const pausedForHelpRef = useRef(false);
  const handleHelp = useCallback(() => {
    if (phase === "playing") {
      pausedForHelpRef.current = true;
      pauseGame();
    }
    openTutorial();
  }, [openTutorial, pauseGame, phase]);

  const handleTutorialOpenChange = useCallback(
    (o: boolean) => {
      if (!o) {
        closeTutorial();
        if (pausedForHelpRef.current) {
          pausedForHelpRef.current = false;
          resume();
        }
      }
    },
    [closeTutorial, resume],
  );

  const sessionRef = useRef<GameSessionTracker | null>(null);
  const busy = useRef(false);
  const secsRef = useRef(0);
  const frozenUntilRef = useRef(0);
  const [secs, setSecs] = useState(0);

  useEffect(() => {
    if (phase !== "playing" || paused) return;
    let t: number | null = null;
    const startTimer = () => {
      if (t !== null) return;
      t = window.setInterval(() => {
        if (Date.now() < frozenUntilRef.current) return;
        secsRef.current += 1;
        setSecs((s) => s + 1);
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
    busy.current = false;
    secsRef.current = 0;
    frozenUntilRef.current = 0;
    pausedForHelpRef.current = false;
    stopSpeaking();
    sessionRef.current?.abandon("exit");
  }, [activeBookId]);

  useEffect(
    () => () => {
      sessionRef.current?.abandon("unmount");
      stopSpeaking();
    },
    [],
  );

  const finish = useCallback(
    (finalMoves: number, finalSecs: number) => {
      touchStreak();
      recordStudySession();
      bumpPlays(activeBookId, GAME_KEY);
      sessionRef.current?.end("finish");
      playSound("finish");
      buzz("success");
      saveAttempt(activeBookId, GAME_KEY, {
        lesson: lesson === ALL_LESSONS ? 0 : lesson,
        total: pairCount,
        correct: pairCount,
        duration: finalSecs,
        detail: [{ moves: finalMoves, time: finalSecs, level }],
      });
      setSecs(finalSecs);
      const prev = loadBest<BestRecord>(activeBookId, GAME_KEY, scope);
      if (!prev || finalMoves < prev.moves || (finalMoves === prev.moves && finalSecs < prev.time)) {
        saveBest(activeBookId, GAME_KEY, scope, { moves: finalMoves, time: finalSecs });
        setIsRecord(true);
        playSound("record");
        buzz("record");
        globalFeedbackBus.emit({ kind: "on_victory", tier: "large", flashTone: "amber" });
        toast.success(`رکورد جدید! ${faNum(finalMoves)} حرکت در ${fmtTime(finalSecs)} 🏆`);
      } else {
        toast.success(`همه جفت‌ها پیدا شد — ${faNum(finalMoves)} حرکت در ${fmtTime(finalSecs)} 🎉`);
      }
      setLiveMsg("همه جفت‌ها پیدا شد! 🎉");
      setPhase("done");
    },
    [activeBookId, lesson, pairCount, scope, level, setIsRecord, setLiveMsg, setPhase],
  );

  const handleExitClick = useCallback(() => {
    stopSpeaking();
    if (hasProgress) setExitAsk(true);
    else {
      sessionRef.current?.abandon("exit");
      setPhase("setup");
    }
  }, [hasProgress, setPhase]);

  const handleConfirmExit = useCallback(() => {
    sessionRef.current?.abandon("exit");
    stopSpeaking();
    setExitAsk(false);
    resume();
    setPhase("setup");
  }, [resume, setPhase]);

  return {
    paused, resume, togglePause, exitAsk, setExitAsk,
    hint, hintRef, muted, onMuteToggle: () => setMuted(toggleSoundMuted()),
    tutorialOpen, handleHelp, handleTutorialOpenChange,
    sessionRef, busy, secsRef, frozenUntilRef, secs, setSecs,
    finish, handleExitClick, handleConfirmExit,
  };
}
