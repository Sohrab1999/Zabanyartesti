"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { useBook, useBookData } from "@/lib/book-context";
import { globalFeedbackBus } from "@/lib/game-feel/feedback-bus";
import { recordStudySession } from "@/lib/goal-store";
import { speak, stopSpeaking } from "@/lib/speak";
import { recordSRS } from "@/lib/srs-store";
import { touchStreak } from "@/lib/streak-store";
import { bumpPlays, faNum, loadBest, saveAttempt, saveBest, subscribeGameData } from "../shared";
import {
  LEVEL_KNOBS, levelScore, loadLevelPref, optionsFor, saveLevelPref, scopeWithLevel, type DifficultyKey,
} from "../kit/difficulty";
import { buzz } from "../kit/haptics";
import { useHintCoach } from "../kit/hint-coach";
import { countWeak, smartPick } from "../kit/smart-pick";
import { isSoundMuted, playSound, toggleSoundMuted } from "../kit/sound-engine";
import { createGameSession, type GameSessionTracker } from "../kit/telemetry";
import { useAutoTutorial } from "../kit/tutorial-overlay";
import { useGamePause } from "../kit/use-pause";
import {
  ALL_LESSONS, buildHuntDeck, cleanListeningPool, CORRECT_LOCK_MS, FREE_PLAYS, GAME_KEY,
  huntKeyOf, KEY_TO_OPTION, resolveListeningLesson, WRONG_LOCK_MS,
  type BestRecord, type HuntQuestion, type ListeningTapOrigin, type Phase, type WrongItem,
} from "./engine";

export function useListeningHunt() {
  const data = useBookData();
  const { bookId } = useBook();
  const activeBookId: string = bookId ?? "";

  const [scopedBookId, setScopedBookId] = useState(activeBookId);
  const [phase, setPhase] = useState<Phase>("setup"), [rawLesson, setLesson] = useState(ALL_LESSONS), [count, setCount] = useState(5), [speed, setSpeed] = useState<number>(1);
  const lesson = resolveListeningLesson(rawLesson, data.vocab.lessons);
  const [level, setLevel] = useState<DifficultyKey>(() => loadLevelPref(GAME_KEY));
  const totalOptions = optionsFor(level, 3, 5), trapCount = totalOptions - 1;
  const replayCost = Math.max(1, Math.round(LEVEL_KNOBS[level].hintCostScale));

  const [deck, setDeck] = useState<HuntQuestion[]>([]), [idx, setIdx] = useState(0), [selected, setSelected] = useState<number | null>(null);
  const [result, setResult] = useState<"correct" | "wrong" | null>(null), [correct, setCorrect] = useState(0), [wrongList, setWrongList] = useState<WrongItem[]>([]);
  const [secs, setSecs] = useState(0), [isRecord, setIsRecord] = useState(false), [liveMsg, setLiveMsg] = useState(""), [plays, setPlays] = useState(1), [penalty, setPenalty] = useState(0);
  const [exitAsk, setExitAsk] = useState(false), [muted, setMuted] = useState(isSoundMuted());

  if (scopedBookId !== activeBookId) {
    setScopedBookId(activeBookId); setPhase("setup"); setLesson((prev) => resolveListeningLesson(prev, data.vocab.lessons));
    setDeck([]); setIdx(0); setSelected(null); setResult(null); setCorrect(0); setWrongList([]);
    setSecs(0); setIsRecord(false); setLiveMsg(""); setPlays(1); setPenalty(0); setExitAsk(false);
  }

  const locked = useRef(false), secsRef = useRef(0), idxRef = useRef(0), correctRef = useRef(0), streakRef = useRef(0);
  const penaltyRef = useRef(0), replaysRef = useRef(0), advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pausedRef = useRef(false), sessionRef = useRef<GameSessionTracker | null>(null);

  const { paused, resume, pause: pauseGame, toggle: togglePause } = useGamePause((p) => {
    pausedRef.current = p;
    if (p) stopSpeaking();
    if (phase === "playing") setLiveMsg(p ? "بازی متوقف شد ⏸" : "ادامهٔ بازی ▶");
  });

  const changeLevel = useCallback((l: DifficultyKey) => { setLevel(l); saveLevelPref(GAME_KEY, l); }, []);
  useEffect(() => {
    const sync = () => setMuted(isSoundMuted());
    sync(); window.addEventListener("storage", sync); return () => window.removeEventListener("storage", sync);
  }, []);

  const { open: tutorialOpen, openHelp: openTutorial, close: closeTutorial } = useAutoTutorial(GAME_KEY, phase === "setup");
  const pausedForHelpRef = useRef(false);
  const handleHelp = useCallback(() => { if (phase === "playing") { pausedForHelpRef.current = true; pauseGame(); } openTutorial(); }, [openTutorial, pauseGame, phase]);
  const handleTutorialOpenChange = useCallback((o: boolean) => { if (!o) { closeTutorial(); if (pausedForHelpRef.current) { pausedForHelpRef.current = false; resume(); } } }, [closeTutorial, resume]);

  const hint = useHintCoach(GAME_KEY), hintRef = useRef(hint);
  useEffect(() => { hintRef.current = hint; });

  const bestScope = scopeWithLevel(`${lesson === ALL_LESSONS ? "all" : lesson}:${count}:${speed}`, level);
  const bestRaw = useSyncExternalStore(subscribeGameData, () => { const b = loadBest<BestRecord>(activeBookId, GAME_KEY, bestScope); return b ? JSON.stringify(b) : null; }, () => null);
  const best = useMemo<BestRecord | null>(() => (bestRaw ? (JSON.parse(bestRaw) as BestRecord) : null), [bestRaw]);

  useEffect(() => {
    if (phase !== "playing" || paused) return;
    const t = setInterval(() => { secsRef.current += 1; setSecs((s) => s + 1); }, 1000);
    return () => clearInterval(t);
  }, [phase, paused]);

  const clearAdvance = useCallback(() => { if (advanceTimer.current !== null) { window.clearTimeout(advanceTimer.current); advanceTimer.current = null; } }, []);
  useEffect(() => {
    sessionRef.current?.abandon("exit"); clearAdvance(); stopSpeaking();
    locked.current = false; secsRef.current = 0; idxRef.current = 0; correctRef.current = 0; streakRef.current = 0; penaltyRef.current = 0; replaysRef.current = 0;
  }, [activeBookId, clearAdvance]);
  useEffect(() => () => { sessionRef.current?.abandon("unmount"); clearAdvance(); stopSpeaking(); }, [clearAdvance]);

  const finish = useCallback((finalCorrect: number, finalSecs: number) => {
    clearAdvance(); touchStreak(); recordStudySession(); bumpPlays(activeBookId, GAME_KEY); sessionRef.current?.end("finish");
    const score = Math.max(0, finalCorrect - penaltyRef.current), finalScore = levelScore(score, level);
    const perfect = deck.length > 0 && finalCorrect === deck.length;
    playSound(perfect ? "win" : "finish"); buzz("success");
    saveAttempt(activeBookId, GAME_KEY, {
      lesson: lesson === ALL_LESSONS ? 0 : lesson, total: count, correct: score, duration: finalSecs,
      detail: { speed, replays: replaysRef.current, penalty: penaltyRef.current, level },
    });
    setSecs(finalSecs);
    const scope = scopeWithLevel(`${lesson === ALL_LESSONS ? "all" : lesson}:${count}:${speed}`, level);
    const prev = loadBest<BestRecord>(activeBookId, GAME_KEY, scope);
    if (!prev || finalScore > prev.score) {
      saveBest(activeBookId, GAME_KEY, scope, { score: finalScore }); setIsRecord(true); playSound("record"); buzz("record");
      globalFeedbackBus.emit({ kind: "on_victory", tier: "large", scoreDelta: finalScore, flashTone: "amber" });
      toast.success(`رکورد جدید! ${faNum(finalScore)} امتیاز از ${faNum(count)} 🏆`);
    } else toast.success(`شکار تمام شد — ${faNum(finalScore)} امتیاز از ${faNum(count)} 🎯`);
    setLiveMsg(perfect ? "همه واژه‌ها شکار شد — بی‌نقص! 🎉" : "دور تمام شد!"); setPhase("done");
  }, [activeBookId, clearAdvance, count, deck.length, lesson, speed, level]);

  const advance = useCallback(() => {
    clearAdvance();
    const nextIdx = idxRef.current + 1;
    if (nextIdx >= deck.length) { finish(correctRef.current, secsRef.current); return; }
    idxRef.current = nextIdx; setIdx(nextIdx); setSelected(null); setResult(null); locked.current = false; setPlays(1);
    if (!pausedRef.current) speak(deck[nextIdx]!.word, { speed });
  }, [clearAdvance, deck, finish, speed]);

  const handleOption = useCallback((optIdx: number, viaKey = false, tap?: ListeningTapOrigin) => {
    if (locked.current || paused || exitAsk) return;
    const q = deck[idxRef.current];
    if (!q || optIdx < 0 || optIdx >= q.options.length) return;
    locked.current = true; setSelected(optIdx);
    if (!viaKey) { playSound("click"); buzz("light"); }
    if (optIdx === q.answer) {
      setResult("correct"); correctRef.current += 1; streakRef.current += 1;
      setCorrect((c) => c + 1); recordSRS(q.word, true); speak(q.word, { speed }); playSound("correct"); buzz("success");
      globalFeedbackBus.emit({
        kind: streakRef.current >= 2 ? "on_combo" : "on_correct", tier: streakRef.current >= 3 ? "large" : "medium",
        scoreDelta: 1, comboCount: streakRef.current, flashTone: "emerald", ...tap,
      });
      setLiveMsg("درست شکار شد! 🎉"); advanceTimer.current = setTimeout(advance, CORRECT_LOCK_MS);
    } else {
      setResult("wrong"); streakRef.current = 0;
      setWrongList((prev) => [...prev, { word: q.word, meaning: q.meaning }]);
      recordSRS(q.word, false); playSound("wrong"); buzz("error");
      globalFeedbackBus.emit({ kind: "on_error", tier: "medium", flashTone: "rose" });
      hintRef.current.recordMistake({ prompt: q.meaning, answer: q.word, chosen: (q.options[optIdx] ?? "").slice(0, 160) });
      setLiveMsg(`غلط بود — واژهٔ درست «${q.word}» بود`); advanceTimer.current = setTimeout(advance, WRONG_LOCK_MS);
    }
  }, [advance, deck, speed, paused, exitAsk]);

  const handleReplay = useCallback(() => {
    if (locked.current || paused || exitAsk) return;
    const q = deck[idxRef.current];
    if (!q) return;
    const nextPlays = plays + 1;
    setPlays(nextPlays); replaysRef.current += 1; playSound("click"); buzz("light");
    if (nextPlays > FREE_PLAYS) {
      penaltyRef.current += replayCost; setPenalty(penaltyRef.current); setLiveMsg(`پخش دوباره — ${faNum(replayCost)} امتیاز کم شد`);
    } else setLiveMsg("پخش دوباره — رایگان");
    speak(q.word, { speed });
  }, [plays, paused, exitAsk, deck, speed, replayCost]);

  const optionRef = useRef(handleOption);
  useEffect(() => { optionRef.current = handleOption; });

  useEffect(() => {
    if (phase !== "playing" || paused || exitAsk) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const i = KEY_TO_OPTION[e.key];
      if (i !== undefined) { e.preventDefault(); optionRef.current(i, true); }
    };
    window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey);
  }, [phase, paused, exitAsk]);

  const buildPool = useCallback(() => cleanListeningPool(lesson === ALL_LESSONS ? data.vocab.all : data.vocab.ofLesson(lesson)), [data.vocab, lesson]);
  const weakCount = useMemo(() => countWeak(buildPool(), huntKeyOf), [buildPool]);

  const start = useCallback(() => {
    const deduped = buildPool(), minPool = Math.max(count + trapCount, 5), chosen = smartPick(deduped, count, huntKeyOf);
    if (deduped.length < minPool || chosen.length < count) {
      toast.error(`واژهٔ کافی برای ${faNum(count)} سؤال پیدا نشد — حداقل ${faNum(minPool)} واژه لازم است؛ درس دیگری را امتحان کن`); return;
    }
    const built = buildHuntDeck(chosen, deduped, trapCount);
    clearAdvance(); idxRef.current = 0; correctRef.current = 0; streakRef.current = 0; penaltyRef.current = 0; replaysRef.current = 0; locked.current = false; secsRef.current = 0;
    setDeck(built); setIdx(0); setSelected(null); setResult(null); setCorrect(0); setWrongList([]); setSecs(0); setIsRecord(false); setLiveMsg("");
    hintRef.current.reset(); setPlays(1); setPenalty(0); resume(); setExitAsk(false); playSound("click"); buzz("light");
    sessionRef.current = createGameSession({ game: GAME_KEY, level: scopeWithLevel(`${lesson === ALL_LESSONS ? "all" : lesson}:${count}:${speed}`, level) });
    sessionRef.current.start(); setPhase("playing"); speak(built[0]!.word, { speed });
  }, [buildPool, clearAdvance, count, lesson, resume, speed, trapCount, level]);

  const handleExitClick = useCallback(() => {
    stopSpeaking();
    if (idx > 0 || result !== null) setExitAsk(true); else { clearAdvance(); sessionRef.current?.abandon("exit"); resume(); setPhase("setup"); }
  }, [idx, result, resume, clearAdvance]);

  const confirmExit = useCallback(() => { sessionRef.current?.abandon("exit"); clearAdvance(); stopSpeaking(); setExitAsk(false); resume(); setPhase("setup"); }, [clearAdvance, resume]);
  const handleMuteToggle = useCallback(() => { const next = toggleSoundMuted(); setMuted(next); if (next) toast.info("افکت‌های صوتی بازی بی‌صدا شد — تلفظ واژه‌ها همچنان پخش می‌شود"); }, []);

  return {
    data, phase, setPhase, lesson, setLesson, count, setCount, speed, setSpeed, level, changeLevel, totalOptions, trapCount, replayCost, weakCount, best,
    deck, idx, selected, result, correct, wrongList, secs, isRecord, liveMsg, plays, penalty, paused, resume, togglePause, exitAsk, setExitAsk,
    muted, handleMuteToggle, tutorialOpen, handleHelp, handleTutorialOpenChange, hintElement: hint.element, handleOption, handleReplay, start, handleExitClick, confirmExit,
  };
}
