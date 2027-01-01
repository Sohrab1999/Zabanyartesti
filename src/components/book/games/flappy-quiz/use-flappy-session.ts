"use client";

/**
 * use-flappy-session.ts — مدیریت چرخهٔ حیات جلسهٔ بازی، استیت‌ها، توقف/ادامه، آموزش و ثبت رکوردهای «فلپی گزینش» (فاز ۳).
 * استخراج‌شده از `index.tsx` برای رعایت سقف ≤ ۲۰۰ خط و تفکیک منطق جلسه از حلقهٔ فیزیک `rAF`.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import type { QuizQuestionSeed } from "@/data/types";
import { seedReviewFromQuiz } from "@/lib/srs-store";
import { touchStreak } from "@/lib/streak-store";
import { recordStudySession } from "@/lib/goal-store";
import { stopSpeaking } from "@/lib/speak";
import { bumpPlays, faNum, loadBest, pickUnique, saveAttempt, saveBest, shuffle } from "../shared";
import { playSound, isSoundMuted } from "../kit/sound-engine";
import { buzz } from "../kit/haptics";
import { useGamePause } from "../kit/use-pause";
import { useAutoTutorial } from "../kit/tutorial-overlay";
import { createGameSession, type GameSessionTracker } from "../kit/telemetry";
import { useCombo } from "../kit/combo-engine";
import { smartPick } from "../kit/smart-pick";
import {
  ALL_LESSONS, EASY_CFG, GAME_KEY, H, HEARTS, MIN_POOL, NORMAL_CFG,
  type BestRecord, type BirdState, type Cfg, type FlappyWall, type Phase, type Popup,
} from "./types";
import { layoutGaps } from "./helpers";
import { ENDLESS_TUTORIAL_STEP, TUTORIAL_STEPS } from "./setup-panel";

export interface UseFlappySessionArgs { activeBookId: string; lesson: number; easy: boolean; pool: QuizQuestionSeed[]; speed: number; }

export function useFlappySession({ activeBookId, lesson, easy, pool, speed }: UseFlappySessionArgs) {
  const [scopedBookId, setScopedBookId] = useState(activeBookId);
  const [phase, setPhase] = useState<Phase>("setup"), [endless, setEndless] = useState(false), endlessRef = useRef(false);
  const [hudQ, setHudQ] = useState<QuizQuestionSeed | null>(null);
  const [score, setScore] = useState(0), [hearts, setHearts] = useState(HEARTS), [liveMsg, setLiveMsg] = useState("");
  const [edgeSaves, setEdgeSaves] = useState(0), [gliding, setGliding] = useState(false);
  const [isRecord, setIsRecord] = useState(false), [correctCount, setCorrectCount] = useState(0);
  const [wrongWords, setWrongWords] = useState<string[]>([]), [flightTime, setFlightTime] = useState(0);

  const { combo, maxCombo, comboRef: comboCountRef, maxComboRef: bestComboRef, registerCorrect, registerMiss, reset: resetCombo } = useCombo({ mode: "bonus", base: 10, bonusCap: 5, bonusStep: 2 });

  const pausedRef = useRef(false), loopCtlRef = useRef<((p: boolean) => void) | null>(null);
  const pausedAccumRef = useRef(0), pauseStartRef = useRef(0);
  const { paused, resume, pause: pauseGame, toggle: togglePause } = useGamePause((p) => {
    pausedRef.current = p;
    if (p) pauseStartRef.current = performance.now();
    else if (pauseStartRef.current > 0) { pausedAccumRef.current += performance.now() - pauseStartRef.current; pauseStartRef.current = 0; }
    loopCtlRef.current?.(p);
    if (phase === "playing") setLiveMsg(p ? "بازی متوقف شد ⏸" : "ادامهٔ بازی ▶");
  });

  const [exitAsk, setExitAsk] = useState(false), exitAskRef = useRef(false);
  const setExitAskSafe = useCallback((v: boolean) => { exitAskRef.current = v; setExitAsk(v); }, []);

  if (scopedBookId !== activeBookId) {
    setScopedBookId(activeBookId); setPhase("setup"); setEndless(false); setHudQ(null);
    setScore(0); setHearts(HEARTS); setLiveMsg(""); setEdgeSaves(0); setGliding(false);
    setIsRecord(false); setCorrectCount(0); setWrongWords([]); setFlightTime(0); setExitAsk(false); resetCombo();
  }

  const [muted, setMuted] = useState(isSoundMuted());
  useEffect(() => { const sync = () => setMuted(isSoundMuted()); sync(); window.addEventListener("storage", sync); return () => window.removeEventListener("storage", sync); }, []);

  const { open: tutorialOpen, openHelp: openTutorial, close: closeTutorial } = useAutoTutorial(GAME_KEY, phase === "setup");
  const pausedForHelpRef = useRef(false);
  const handleHelp = useCallback(() => {
    if (phase === "playing") { pausedForHelpRef.current = true; pauseGame(); }
    openTutorial();
  }, [openTutorial, pauseGame, phase]);
  const handleTutorialOpenChange = useCallback((o: boolean) => {
    if (!o) { closeTutorial(); if (pausedForHelpRef.current) { pausedForHelpRef.current = false; resume(); } }
  }, [closeTutorial, resume]);

  const tutorialSteps = useMemo(() => (endless ? [...TUTORIAL_STEPS, ENDLESS_TUTORIAL_STEP] : TUTORIAL_STEPS), [endless]);
  const sessionRef = useRef<GameSessionTracker | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null), dimRef = useRef<{ w: number }>({ w: 640 });
  const birdRef = useRef<BirdState>({ y: H / 2, vy: 0 });
  const wallsRef = useRef<FlappyWall[]>([]), popupsRef = useRef<Popup[]>([]), hudWallRef = useRef<FlappyWall | null>(null);
  const deckRef = useRef<QuizQuestionSeed[]>([]), deckIdxRef = useRef(0);
  const cfgRef = useRef<Cfg>(NORMAL_CFG), speedRef = useRef(NORMAL_CFG.base);
  const scoreRef = useRef(0), heartsRef = useRef(HEARTS), totalRef = useRef(0), correctRef = useRef(0);
  const wrongRef = useRef<string[]>([]), invulnUntilRef = useRef(0), flashUntilRef = useRef(0);
  const lastFlapAtRef = useRef(0), startedAtRef = useRef(0), overRef = useRef(false);
  const finishRef = useRef<() => void>(() => {}), voiceSpeedRef = useRef(speed);

  useEffect(() => {
    overRef.current = true; endlessRef.current = false; exitAskRef.current = false;
    wallsRef.current = []; popupsRef.current = []; hudWallRef.current = null; deckRef.current = [];
    scoreRef.current = 0; heartsRef.current = HEARTS; totalRef.current = 0; correctRef.current = 0; wrongRef.current = [];
    sessionRef.current?.abandon("exit"); stopSpeaking();
  }, [activeBookId]);

  const nextQuestion = useCallback((): QuizQuestionSeed => {
    if (deckIdxRef.current >= deckRef.current.length) { deckRef.current = shuffle(deckRef.current); deckIdxRef.current = 0; }
    return deckRef.current[deckIdxRef.current++]!;
  }, []);

  const makeWall = useCallback((x: number): FlappyWall => {
    const q = nextQuestion(), correctText = q.options[q.answer]!, k = 2 + Math.floor(Math.random() * 3);
    const distractors = shuffle(q.options.filter((_, i) => i !== q.answer)).slice(0, k - 1);
    const texts = shuffle([correctText, ...distractors]);
    return {
      x, q, resolved: false, ok: false, flashUntil: 0,
      gaps: layoutGaps(k).map((s, i) => ({ y0: s.y0, y1: s.y1, text: texts[i]!, correct: texts[i] === correctText })),
    };
  }, [nextQuestion]);

  const bootSession = useCallback((isEndlessMode: boolean) => {
    if (pool.length < MIN_POOL) {
      toast.error(`سؤال واژگانی کافی در این محدوده نیست — دست‌کم ${faNum(MIN_POOL)} سؤال لازم است`);
      return;
    }
    playSound("click"); buzz("light");
    const cfg = easy ? EASY_CFG : NORMAL_CFG;
    cfgRef.current = cfg; speedRef.current = cfg.base;
    birdRef.current = { y: H / 2, vy: 0 }; wallsRef.current = []; popupsRef.current = []; hudWallRef.current = null;
    scoreRef.current = 0; heartsRef.current = HEARTS; totalRef.current = 0; correctRef.current = 0; wrongRef.current = [];
    invulnUntilRef.current = 0; flashUntilRef.current = 0; lastFlapAtRef.current = 0;
    startedAtRef.current = performance.now(); pausedAccumRef.current = 0; pauseStartRef.current = 0; overRef.current = false;
    endlessRef.current = isEndlessMode; setEndless(isEndlessMode); setFlightTime(0); setEdgeSaves(0); setGliding(false);
    resetCombo();
    const deck = isEndlessMode ? smartPick(pool, pool.length, (q) => q.text) : pickUnique(pool, pool.length, (q) => q.text);
    deckRef.current = deck; deckIdxRef.current = 0;
    setHudQ(deck[0] ?? null); setScore(0); setHearts(HEARTS); setIsRecord(false); setCorrectCount(0); setWrongWords([]);
    setLiveMsg(isEndlessMode ? "تمرین بی‌پایان شروع شد — هیچ‌چیز دور را تمام نمی‌کند ∞" : "");
    resume(); setExitAskSafe(false);
    const baseScope = `${lesson === ALL_LESSONS ? "all" : lesson}:${easy ? "easy" : "normal"}`;
    sessionRef.current = createGameSession({ game: GAME_KEY, level: isEndlessMode ? `${baseScope}:endless` : baseScope });
    sessionRef.current.start();
    setPhase("playing");
  }, [pool, easy, lesson, resetCombo, resume, setExitAskSafe]);

  const start = useCallback(() => bootSession(false), [bootSession]);
  const startEndless = useCallback(() => bootSession(true), [bootSession]);

  const completeMatch = useCallback((isEndlessMode: boolean, reason: "finish" | "exit") => {
    if (overRef.current) return;
    overRef.current = true;
    if (pausedRef.current && pauseStartRef.current > 0) {
      pausedAccumRef.current += performance.now() - pauseStartRef.current;
      pauseStartRef.current = 0;
    }
    const total = totalRef.current, finalScore = scoreRef.current;
    const elapsed = Math.max(1, Math.round((performance.now() - startedAtRef.current - pausedAccumRef.current) / 1000));
    touchStreak(); recordStudySession(); bumpPlays(activeBookId, GAME_KEY);
    if (isEndlessMode) stopSpeaking();
    if (reason === "finish") sessionRef.current?.end("finish"); else sessionRef.current?.abandon("exit");
    playSound("finish"); buzz("success");
    if (total > 0) {
      saveAttempt(activeBookId, GAME_KEY, {
        lesson: lesson === ALL_LESSONS ? 0 : lesson, total, correct: correctRef.current, duration: elapsed,
        detail: isEndlessMode ? { score: finalScore, maxCombo: bestComboRef.current, endless: true } : { score: finalScore, maxCombo: bestComboRef.current },
      });
    }
    const scope = isEndlessMode ? (easy ? "easy:endless" : "normal:endless") : (easy ? "easy" : "normal");
    const prev = loadBest<BestRecord>(activeBookId, GAME_KEY, scope);
    if (finalScore > 0 && finalScore > (prev?.score ?? 0)) {
      saveBest(activeBookId, GAME_KEY, scope, { score: finalScore });
      setIsRecord(prev !== null);
      if (prev !== null) { playSound("record"); buzz("record"); toast.success(`رکورد جدید! ${faNum(finalScore)} امتیاز 🏆`); }
    } else setIsRecord(false);
    if (isEndlessMode) setFlightTime(elapsed);
    setCorrectCount(correctRef.current); setWrongWords([...wrongRef.current]); setScore(finalScore);
    if (isEndlessMode) setExitAskSafe(false);
    setPhase("done");
  }, [activeBookId, lesson, easy, bestComboRef, setExitAskSafe]);

  const finish = useCallback(() => completeMatch(false, "finish"), [completeMatch]);
  const finishEndless = useCallback((reason: "finish" | "exit") => completeMatch(true, reason), [completeMatch]);

  const handleExitClick = useCallback(() => {
    stopSpeaking();
    if (totalRef.current > 0 || scoreRef.current > 0) { pauseGame(); setExitAskSafe(true); }
    else { overRef.current = true; sessionRef.current?.abandon("exit"); resume(); setExitAskSafe(false); setPhase("setup"); }
  }, [pauseGame, resume, setExitAskSafe]);

  useEffect(() => { finishRef.current = finish; voiceSpeedRef.current = speed; });
  useEffect(() => () => { sessionRef.current?.abandon("unmount"); stopSpeaking(); }, []);

  return {
    phase, setPhase, endless, setEndless, endlessRef, hudQ, setHudQ, score, setScore, hearts, setHearts,
    liveMsg, setLiveMsg, edgeSaves, setEdgeSaves, gliding, setGliding, combo, maxCombo, comboCountRef,
    registerCorrect, registerMiss, isRecord, correctCount, wrongWords, flightTime, paused, pausedRef,
    loopCtlRef, resume, togglePause, exitAsk, exitAskRef, setExitAskSafe, muted, setMuted, tutorialOpen,
    handleHelp, handleTutorialOpenChange, tutorialSteps, sessionRef, canvasRef, dimRef, birdRef, wallsRef,
    popupsRef, hudWallRef, cfgRef, speedRef, scoreRef, heartsRef, totalRef, correctRef, wrongRef,
    invulnUntilRef, flashUntilRef, lastFlapAtRef, overRef, finishRef, voiceSpeedRef, makeWall,
    start, startEndless, finishEndless, handleExitClick, recordWrongWord: seedReviewFromQuiz,
  };
}
