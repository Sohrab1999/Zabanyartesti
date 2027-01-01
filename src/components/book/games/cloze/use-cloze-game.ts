"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { useBook, useBookData } from "@/lib/book-context";
import { globalFeedbackBus, hudFlyCoords } from "@/lib/game-feel/feedback-bus";
import { recordSRS } from "@/lib/srs-store";
import { touchStreak } from "@/lib/streak-store";
import { recordStudySession } from "@/lib/goal-store";
import { speak, stopSpeaking } from "@/lib/speak";
import { useVoiceSpeed } from "@/lib/voice-store";
import { bumpPlays, faNum, saveAttempt, saveBest, subscribeGameData } from "../shared";
import { playSound, toggleSoundMuted, isSoundMuted } from "../kit/sound-engine";
import { buzz } from "../kit/haptics";
import { useGamePause } from "../kit/use-pause";
import { useAutoTutorial } from "../kit/tutorial-overlay";
import { createGameSession, type GameSessionTracker } from "../kit/telemetry";
import { levelScore, loadLevelPref, optionsFor, saveLevelPref, scopeWithLevel, type DifficultyKey } from "../kit/difficulty";
import { countWeak } from "../kit/smart-pick";
import { buildClozeRoundDeck, readBest } from "./ai-client";
import { ADVANCE_MS, ALL_LESSONS, BLANK, buildClozeAttemptDetail, buildPool, GAME_KEY, NORMAL_OPTIONS, OPTION_KEYS, resolveClozeLesson, type BestRecord, type ClozeItem, type Phase, type WrongItem } from "./engine";

export function useClozeGame() {
  const data = useBookData();
  const { bookId } = useBook();
  const bid = bookId ?? "vision-one";
  const { speed } = useVoiceSpeed();

  const [scopedBookId, setScopedBookId] = useState(bid);
  const [phase, setPhase] = useState<Phase>("setup");
  const [rawLesson, setLesson] = useState<number>(ALL_LESSONS);
  const lesson = resolveClozeLesson(rawLesson, data.vocab.lessons);
  const [roundCount, setRoundCount] = useState<number>(8);
  const [level, setLevel] = useState<DifficultyKey>(() => loadLevelPref(GAME_KEY));
  const optCount = level === "normal" ? NORMAL_OPTIONS : optionsFor(level, 3, 5);
  const [useAi, setUseAi] = useState(false), [aiLoading, setAiLoading] = useState(false);

  const [deck, setDeck] = useState<ClozeItem[]>([]), [idx, setIdx] = useState(0), [picked, setPicked] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0), [wrongList, setWrongList] = useState<WrongItem[]>([]);
  const [secs, setSecs] = useState(0), [isRecord, setIsRecord] = useState(false), [liveMsg, setLiveMsg] = useState("");
  const [exitAsk, setExitAsk] = useState(false), [muted, setMuted] = useState(isSoundMuted());

  if (scopedBookId !== bid) {
    setScopedBookId(bid); setPhase("setup"); setLesson((prev) => resolveClozeLesson(prev, data.vocab.lessons));
    setDeck([]); setIdx(0); setPicked(null); setCorrectCount(0); setWrongList([]);
    setSecs(0); setIsRecord(false); setLiveMsg(""); setExitAsk(false); setAiLoading(false);
  }

  const secsRef = useRef(0), advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const answerRef = useRef<(opt: string) => void>(() => {}), sessionRef = useRef<GameSessionTracker | null>(null);
  const aiAbortRef = useRef<AbortController | null>(null), roundSeqRef = useRef(0);
  const bidRef = useRef(bid), aliveRef = useRef(true);

  const { paused, resume, pause: pauseGame, toggle: togglePause } = useGamePause((p) => {
    if (phase === "playing") setLiveMsg(p ? "بازی متوقف شد ⏸" : "ادامهٔ بازی ▶");
  });
  useEffect(() => {
    const sync = () => setMuted(isSoundMuted());
    sync(); window.addEventListener("storage", sync); return () => window.removeEventListener("storage", sync);
  }, []);

  const { open: tutorialOpen, openHelp: openTutorial, close: closeTutorial } = useAutoTutorial(GAME_KEY, phase === "setup");
  const pausedForHelpRef = useRef(false);
  const handleHelp = useCallback(() => { if (phase === "playing") { pausedForHelpRef.current = true; pauseGame(); } openTutorial(); }, [openTutorial, pauseGame, phase]);
  const handleTutorialOpenChange = useCallback((o: boolean) => { if (!o) { closeTutorial(); if (pausedForHelpRef.current) { pausedForHelpRef.current = false; resume(); } } }, [closeTutorial, resume]);

  const changeLevel = useCallback((l: DifficultyKey) => { setLevel(l); saveLevelPref(GAME_KEY, l); }, []);
  const scope = scopeWithLevel(`${lesson === ALL_LESSONS ? "all" : lesson}:${roundCount}`, level);
  const pool = useMemo(() => buildPool(data, lesson, optCount), [data, lesson, optCount]);
  const allItemsCount = useMemo(() => buildPool(data, ALL_LESSONS, optCount).length, [data, optCount]);
  const weakCount = useMemo(() => countWeak(pool, (it) => it.rawWord), [pool]);
  const best = useSyncExternalStore(subscribeGameData, () => readBest(bid, scope), () => null);

  useEffect(() => {
    if (phase !== "playing" || paused) return;
    const t = window.setInterval(() => { secsRef.current += 1; setSecs((s) => s + 1); }, 1000);
    return () => window.clearInterval(t);
  }, [phase, paused]);

  const clearAdvance = useCallback(() => {
    if (advanceTimerRef.current) { clearTimeout(advanceTimerRef.current); advanceTimerRef.current = null; }
  }, []);

  useEffect(() => {
    bidRef.current = bid;
    roundSeqRef.current += 1; aiAbortRef.current?.abort(); aiAbortRef.current = null;
    sessionRef.current?.abandon("exit"); clearAdvance(); stopSpeaking(); secsRef.current = 0;
  }, [bid, clearAdvance]);

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false; roundSeqRef.current += 1; aiAbortRef.current?.abort(); aiAbortRef.current = null;
      sessionRef.current?.abandon("unmount"); clearAdvance(); stopSpeaking();
    };
  }, [clearAdvance]);

  const start = useCallback(async () => {
    if (pool.length < 4) { toast.error("جملهٔ کافی در این درس پیدا نشد — «کل کتاب» را امتحان کن"); return; }
    aiAbortRef.current?.abort();
    const ctrl = new AbortController();
    aiAbortRef.current = ctrl;
    const reqSeq = ++roundSeqRef.current;
    const reqBook = bid;
    const chosen = await buildClozeRoundDeck(pool, roundCount, level, useAi, data, lesson, optCount, setAiLoading, ctrl.signal);
    if (aiAbortRef.current === ctrl) aiAbortRef.current = null;
    if (!aliveRef.current || ctrl.signal.aborted || reqSeq !== roundSeqRef.current || bidRef.current !== reqBook) return;
    clearAdvance(); stopSpeaking(); secsRef.current = 0;
    setDeck(chosen); setIdx(0); setPicked(null); setCorrectCount(0); setWrongList([]);
    setSecs(0); setIsRecord(false); setLiveMsg(""); resume(); setExitAsk(false);
    sessionRef.current = createGameSession({ game: GAME_KEY, level: scope });
    sessionRef.current.start(); setPhase("playing");
  }, [bid, pool, roundCount, clearAdvance, scope, resume, level, useAi, data, lesson, optCount]);

  const finish = useCallback((finalCorrect: number, finalWrong: WrongItem[]) => {
    const total = deck.length, acc = total > 0 ? Math.round((finalCorrect / total) * 100) : 0;
    touchStreak(); recordStudySession(); bumpPlays(bid, GAME_KEY); sessionRef.current?.end("finish");
    playSound("finish"); buzz("success");
    saveAttempt(bid, GAME_KEY, { lesson: lesson === ALL_LESSONS ? 0 : lesson, total, correct: finalCorrect, duration: secsRef.current, detail: buildClozeAttemptDetail(deck, finalWrong, level, useAi) });
    const scaled = levelScore(finalCorrect, level), prev = readBest(bid, scope);
    if (!prev || scaled > prev.score) {
      saveBest<BestRecord>(bid, GAME_KEY, scope, level === "normal" ? { score: finalCorrect, acc } : { score: scaled });
      setIsRecord(true); playSound("record"); buzz("record");
      toast.success(`رکورد جدید! ${faNum(finalCorrect)} از ${faNum(total)} (${faNum(acc)}٪) 🏆`);
    } else toast.success(`آفرین! ${faNum(finalCorrect)} از ${faNum(total)} درست (${faNum(acc)}٪)`);
    setPhase("done");
  }, [deck, bid, lesson, scope, level, useAi]);

  const answer = useCallback((opt: string) => {
    if (picked !== null || paused || !deck[idx]) return;
    const item = deck[idx]!;
    setPicked(opt);
    const ok = opt === item.answer;
    recordSRS(item.rawWord, ok);
    let nextCorrect = correctCount, nextWrong = wrongList;
    if (ok) {
      nextCorrect = correctCount + 1; setCorrectCount(nextCorrect);
      setLiveMsg(`درست! جای خالی با «${item.answer}» پر شد`); playSound("correct"); buzz("success");
      speak(item.sentence.replace(BLANK, item.answer), { speed });
      globalFeedbackBus.emit({ kind: nextCorrect >= 2 ? "on_combo" : "on_correct", tier: "medium", scoreDelta: 1, comboCount: nextCorrect, ...hudFlyCoords(), flashTone: "emerald" });
    } else {
      const meaning = data.vocab.all.find((w) => w.word === item.rawWord)?.meaning ?? item.fa;
      nextWrong = [...wrongList, { word: item.rawWord, meaning, picked: opt }];
      setWrongList(nextWrong); setLiveMsg(`نادرست — پاسخ درست «${item.answer}» بود`);
      playSound("wrong"); buzz("error"); globalFeedbackBus.emit({ kind: "on_error", tier: "small", flashTone: "rose" });
    }
    clearAdvance();
    advanceTimerRef.current = setTimeout(() => {
      if (idx + 1 >= deck.length) finish(nextCorrect, nextWrong);
      else { setIdx((i) => i + 1); setPicked(null); }
    }, ADVANCE_MS);
  }, [picked, paused, deck, idx, correctCount, wrongList, speed, data.vocab.all, clearAdvance, finish]);

  useEffect(() => { answerRef.current = answer; });
  useEffect(() => {
    if (phase !== "playing" || paused || !deck[idx]) return;
    const item = deck[idx]!;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || !OPTION_KEYS.has(e.key)) return;
      const n = Number(e.key.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))) - 1;
      if (item.options[n]) { e.preventDefault(); answerRef.current(item.options[n]!); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, paused, deck, idx]);

  const handleExitClick = useCallback(() => {
    stopSpeaking();
    if (idx > 0 || picked !== null) setExitAsk(true);
    else { clearAdvance(); sessionRef.current?.abandon("exit"); resume(); setPhase("setup"); }
  }, [idx, picked, clearAdvance, resume]);

  const handleConfirmExit = useCallback(() => {
    sessionRef.current?.abandon("exit"); clearAdvance(); stopSpeaking();
    setExitAsk(false); resume(); setPhase("setup");
  }, [clearAdvance, resume]);

  return {
    data, phase, setPhase, lesson, setLesson, roundCount, setRoundCount, level, changeLevel, optCount,
    useAi, setUseAi, aiLoading, deck, idx, picked, correctCount, wrongList, secs, isRecord, liveMsg,
    paused, resume, togglePause, exitAsk, setExitAsk, muted, onMuteToggle: () => setMuted(toggleSoundMuted()),
    tutorialOpen, handleHelp, handleTutorialOpenChange, pool, allItemsCount, weakCount, best, start, answer,
    handleExitClick, handleConfirmExit,
  };
}
