"use client";

/**
 * use-adventure-game — هوک وضعیت و چرخهٔ مراحل «نقشه ماجراجویی» (قدم ۲-۳؛ زیر ۱۸۵ خط).
 */

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { useBook, useBookData } from "@/lib/book-context";
import { touchStreak } from "@/lib/streak-store";
import { recordStudySession } from "@/lib/goal-store";
import { awardXp } from "@/lib/xp-store";
import { globalFeedbackBus } from "@/lib/game-feel/feedback-bus";
import { speak, stopSpeaking } from "@/lib/speak";
import { useVoiceSpeed } from "@/lib/voice-store";
import { bumpPlays, faNum, loadBest, saveAttempt, saveBest, subscribeGameData } from "../shared";
import { playSound } from "../kit/sound-engine";
import { buzz } from "../kit/haptics";
import { createGameSession } from "../kit/telemetry";
import { buildStageChallenge, calcStageStars, generateStageOrder, resolveAdventureLesson } from "./engine";
import { mergeUniqueWords, readProgress, stageTypeAt, writeProgress } from "./helpers";
import { computeRelicModifiers, toggleRelicSelection, unlockedRelicSlots, type RelicId } from "./relics";
import { canStartStage, computeStageCompletionUpdate } from "./rewards";
import { useAdventureActions } from "./use-adventure-actions";
import { useAdventureTimers } from "./use-adventure-timers";
import {
  ALL_LESSONS, GAME_KEY, MAX_STARS, TOTAL_STAGES,
  type AdventureProgress, type BestRec, type ChallengeState, type Phase,
} from "./types";

export function useAdventureGame() {
  const data = useBookData();
  const { bookId } = useBook();
  const activeBookId: string = bookId ?? "";
  const { speed } = useVoiceSpeed();

  const [scopedBookId, setScopedBookId] = useState(activeBookId);
  const [phase, setPhase] = useState<Phase>("setup");
  const [rawLesson, setLesson] = useState<number>(ALL_LESSONS);
  const lesson = resolveAdventureLesson(rawLesson, data.vocab.lessons);
  const [challenge, setChallenge] = useState<ChallengeState | null>(null);
  const [isRecord, setIsRecord] = useState(false);
  const [exitAsk, setExitAsk] = useState(false);
  const [liveMsg, setLiveMsg] = useState("");
  const usedWords = useRef<Set<string>>(new Set());

  if (scopedBookId !== activeBookId) {
    setScopedBookId(activeBookId);
    if (phase !== "setup") setPhase("setup");
    if (challenge !== null) setChallenge(null);
    if (isRecord) setIsRecord(false);
    if (exitAsk) setExitAsk(false);
    if (liveMsg) setLiveMsg("");
    if (rawLesson !== lesson) setLesson(lesson);
  }

  const timers = useAdventureTimers(activeBookId, phase, setLiveMsg);
  const { secsRef, stageSecsRef, sessionRef, paused, resume, later } = timers;
  const progressKey = `visionone:adventure:${activeBookId}:${lesson === ALL_LESSONS ? "all" : lesson}`;
  const bestScope = lesson === ALL_LESSONS ? "all" : String(lesson);

  const progressRaw = useSyncExternalStore(
    subscribeGameData,
    () => { const p = readProgress(progressKey); return p ? JSON.stringify(p) : null; },
    () => null,
  );
  const progress = useMemo<AdventureProgress | null>(() => {
    if (!progressRaw) return null;
    try { return JSON.parse(progressRaw) as AdventureProgress; } catch { return null; }
  }, [progressRaw]);

  useEffect(() => {
    usedWords.current.clear();
    progress?.usedWordIds?.forEach((w) => usedWords.current.add(w));
  }, [activeBookId, progressKey, progress]);

  const bestRaw = useSyncExternalStore(
    subscribeGameData,
    () => { const b = loadBest<BestRec>(activeBookId, GAME_KEY, bestScope); return b ? JSON.stringify(b) : null; },
    () => null,
  );
  const best = useMemo<BestRec | null>(() => (bestRaw ? (JSON.parse(bestRaw) as BestRec) : null), [bestRaw]);

  const doneCount = progress ? progress.done.filter(Boolean).length : 0;
  const totalStars = progress ? progress.stars.reduce((a, b) => a + b, 0) : 0;
  const allDone = progress ? progress.done.every(Boolean) : false;
  const activeRelics = useMemo<RelicId[]>(() => progress?.relics ?? [], [progress]);
  const modifiers = useMemo(() => computeRelicModifiers(activeRelics), [activeRelics]);

  const handleToggleRelic = useCallback((id: RelicId) => {
    if (!progress) return;
    writeProgress(progressKey, { ...progress, relics: toggleRelicSelection(progress.relics ?? [], id, unlockedRelicSlots(doneCount)) });
  }, [progress, doneCount, progressKey]);

  const beginAdventure = useCallback((mode: "fresh" | "continue") => {
    if (mode === "fresh") {
      const pool = lesson === ALL_LESSONS ? data.vocab.all : data.vocab.ofLesson(lesson);
      if (new Set(pool.map((w) => w.meaning)).size < 4) { toast.error("واژهٔ کافی برای ماجراجویی در این بخش نیست — درس دیگری را انتخاب کن"); return; }
      writeProgress(progressKey, {
        stars: Array<number>(TOTAL_STAGES).fill(0),
        done: Array<boolean>(TOTAL_STAGES).fill(false),
        order: generateStageOrder(),
        relics: progress?.relics?.slice(0, 1) ?? ["shield_charm"],
        usedWordIds: [],
        missedWordIds: [],
      });
      usedWords.current.clear(); secsRef.current = 0; setIsRecord(false);
    }
    stopSpeaking(); setLiveMsg(""); setChallenge(null); setPhase("map");
  }, [data.vocab, lesson, progressKey, progress, secsRef]);

  const startStage = useCallback((idx: number) => {
    if (!progress || !canStartStage(idx, progress.done)) return;
    playSound("click"); buzz("light");
    const pool = lesson === ALL_LESSONS ? data.vocab.all : data.vocab.ofLesson(lesson);
    const type = stageTypeAt(progress, idx);
    const built = buildStageChallenge({ idx, type, pool, usedWords: usedWords.current, missedWords: new Set(progress.missedWordIds ?? []), activeRelics });
    if (!built.ok) { toast.error(built.errorFa); return; }
    built.consumedWords.forEach((w) => usedWords.current.add(w));
    writeProgress(progressKey, { ...progress, usedWordIds: mergeUniqueWords(progress.usedWordIds, built.consumedWords) });
    sessionRef.current = createGameSession({ game: GAME_KEY, level: `stage:${idx + 1}` });
    sessionRef.current.start(); stageSecsRef.current = 0; setExitAsk(false); resume();
    setChallenge(built.state); setPhase("challenge");
    if ((type === 3 || type === 4) && built.state.word) speak(built.state.word, { speed });
  }, [progress, progressKey, lesson, data.vocab, activeRelics, sessionRef, stageSecsRef, resume, speed]);

  const completeStage = useCallback((finalErrors: number) => {
    if (!challenge || !progress) return;
    const stars = calcStageStars(finalErrors, modifiers);
    const finalSecs = Math.max(1, stageSecsRef.current);
    const idx = challenge.idx;
    const outcome = computeStageCompletionUpdate(progress, idx, stars);
    const nextProgress: AdventureProgress = {
      ...outcome.nextProgress,
      missedWordIds: mergeUniqueWords(outcome.nextProgress.missedWordIds, challenge.missed.map((m) => m.front)),
    };
    sessionRef.current?.end("finish");
    if (stars === 3) { playSound("record"); buzz("record"); }
    else if (stars === 2) { playSound("win"); buzz("record"); }
    else { playSound("wrong"); }
    touchStreak(); recordStudySession();
    const awarded = outcome.xpGained > 0 ? awardXp(outcome.xpGained, `مرحلهٔ ${faNum(idx + 1)} نقشه ماجراجویی`).gained : 0;
    globalFeedbackBus.emit({
      kind: outcome.newlyAllDone || stars === 3 ? "on_victory" : "on_correct",
      tier: outcome.newlyAllDone ? "large" : "medium",
      scoreDelta: awarded || stars, flashTone: stars >= 2 ? "emerald" : "amber",
    });
    setLiveMsg(`مرحلهٔ ${faNum(idx + 1)} تمام شد — ${faNum(stars)} ستاره از ${faNum(3)}`);
    writeProgress(progressKey, nextProgress);
    setChallenge((c) => c ? { ...c, errors: finalErrors, resultStars: stars, timeSecs: finalSecs, unlockedRelicSlot: outcome.unlockedSlot, xpAwarded: awarded } : c);
    if (outcome.newlyAllDone || idx >= TOTAL_STAGES - 1) {
      bumpPlays(activeBookId, GAME_KEY);
      const perfect = nextProgress.stars.filter((s) => s === 3).length;
      saveAttempt(activeBookId, GAME_KEY, { lesson: lesson === ALL_LESSONS ? 0 : lesson, total: TOTAL_STAGES, correct: perfect, duration: secsRef.current, detail: { stars: nextProgress.stars } });
    }
    if (outcome.allDone) {
      const prev = loadBest<BestRec>(activeBookId, GAME_KEY, bestScope);
      if (!prev || outcome.totalStars > prev.score) {
        saveBest(activeBookId, GAME_KEY, bestScope, { score: outcome.totalStars });
        setIsRecord(true); toast.success(`رکورد جدید! ${faNum(outcome.totalStars)} ستاره از ${faNum(MAX_STARS)} 🏆`);
      }
    }
  }, [challenge, progress, modifiers, stageSecsRef, sessionRef, progressKey, activeBookId, lesson, secsRef, bestScope]);

  const backToMap = useCallback(() => { stopSpeaking(); setChallenge(null); setPhase("map"); }, []);
  const confirmExitToMap = useCallback(() => {
    setExitAsk(false); sessionRef.current?.abandon("exit"); stopSpeaking();
    setLiveMsg("به نقشه برگشتی — مرحلهٔ نیمه‌کاره رها شد"); resume(); backToMap();
  }, [backToMap, resume, sessionRef]);
  const actions = useAdventureActions({ challenge, setChallenge, paused, speed, modifiers, later, completeStage, setLiveMsg });

  return {
    data, speed, phase, setPhase, lesson, setLesson, challenge, setChallenge,
    isRecord, exitAsk, setExitAsk, liveMsg, progress, best, doneCount, totalStars, allDone,
    activeRelics, handleToggleRelic, beginAdventure, startStage, backToMap, confirmExitToMap,
    ...actions, ...timers,
  };
}
