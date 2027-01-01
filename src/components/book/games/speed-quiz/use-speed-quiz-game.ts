"use client";

/**
 * use-speed-quiz-game — هوک وضعیت و منطق گیم‌پلی «تست برقی» (قدم ۳-۲؛ ≤ ۱۹۰ خط).
 * متصل به موتور `Overdrive / Fever Mode` در `engine.ts` و `playComboSound`.
 */

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import type { QuizQuestionSeed } from "@/data/types";
import { useBook, useBookData } from "@/lib/book-context";
import { recordStudySession } from "@/lib/goal-store";
import { speak, stopSpeaking } from "@/lib/speak";
import { seedReviewFromQuiz } from "@/lib/srs-store";
import { touchStreak } from "@/lib/streak-store";
import { useVoiceSpeed } from "@/lib/voice-store";
import { bumpPlays, faNum, loadBest, saveAttempt, saveBest, shuffle, subscribeGameData } from "../shared";
import { useCombo } from "../kit/combo-engine";
import { LEVEL_KNOBS, levelScore, loadLevelPref, saveLevelPref, scopeWithLevel, type DifficultyKey } from "../kit/difficulty";
import { buzz } from "../kit/haptics";
import { playComboSound, playSound } from "../kit/sound-engine";
import { countWeak } from "../kit/smart-pick";
import { createGameSession } from "../kit/telemetry";
import { AI_MIN_POOL, AI_POOL_SAMPLE, aiQuestionsToSeeds, fetchAiQuestions, isAiSeed } from "./ai";
import { calcOverdriveBonusSeconds, isOverdriveActive } from "./engine";
import { buildAiVocabPool, buildMeaningMap, buildRoundDeck, quizKeyOf, resolveSpeedQuizLesson, scopeFor, scopeOf } from "./helpers";
import { useSpeedQuizTimer } from "./use-speed-quiz-timer";
import { ALL_LESSON, GAME_KEY, MIN_POOL, type BestRecord, type CatKey, type Phase, type RoundMode, type WrongItem } from "./types";

export function useSpeedQuizGame() {
  const data = useBookData(), { bookId } = useBook(), id = bookId ?? "vision-one", { speed } = useVoiceSpeed();

  const [scopedBookId, setScopedBookId] = useState(id);
  const [phase, setPhase] = useState<Phase>("setup"), [rawLesson, setLesson] = useState<number>(ALL_LESSON);
  const lessons = useMemo(() => [...new Set(data.quiz.seed.map((item) => item.lesson))].sort((a, b) => a - b), [data.quiz.seed]);
  const lesson = resolveSpeedQuizLesson(rawLesson, lessons);
  const [cat, setCat] = useState<CatKey>("all"), [duration, setDuration] = useState<number>(60);
  const [level, setLevel] = useState<DifficultyKey>(() => loadLevelPref(GAME_KEY));
  const [mode, setMode] = useState<RoundMode>("timed"), [aiOn, setAiOn] = useState(false);
  const [pendingMode, setPendingMode] = useState<RoundMode | null>(null);
  const [q, setQ] = useState<QuizQuestionSeed | null>(null), [qNum, setQNum] = useState(0);
  const [score, setScore] = useState(0), [answered, setAnswered] = useState(0), [correct, setCorrect] = useState(0);
  const [flash, setFlash] = useState<"bad" | null>(null), [liveMsg, setLiveMsg] = useState("");
  const [wrongList, setWrongList] = useState<WrongItem[]>([]), [prevBest, setPrevBest] = useState<number | null>(null);
  const [isRecord, setIsRecord] = useState(false), [exitAsk, setExitAsk] = useState(false);

  const aiBusyRef = useRef(false), aiAbortRef = useRef<AbortController | null>(null), aiRoundRef = useRef(false);
  const deckRef = useRef<QuizQuestionSeed[]>([]), qiRef = useRef(0), pendingRef = useRef(false), overRef = useRef(false);
  const flashTimer = useRef<number | null>(null), finishRef = useRef<(() => void) | null>(null), answerRef = useRef<((idx: number) => void) | null>(null);

  const totalSecs = Math.round(duration * LEVEL_KNOBS[level].timeScale);
  const timer = useSpeedQuizTimer({ bookId: id, phase, mode, totalSecs, exitAsk, setLiveMsg, finishRef, answerRef });
  const { timeRef, elapsedRef, tenWarnedRef, sessionRef, setTimeLeft, setElapsed, addBonusTime, paused, resume } = timer;

  const { combo, maxCombo, multiplier, comboRef, registerCorrect, registerMiss, reset: resetCombo } = useCombo({ mode: "multiplier", base: 10 });
  const overdrive = isOverdriveActive(combo);
  const changeLevel = useCallback((l: DifficultyKey) => { setLevel(l); saveLevelPref(GAME_KEY, l); }, []);

  if (scopedBookId !== id) {
    setScopedBookId(id); setPhase("setup"); setPendingMode(null); setQ(null); setQNum(0);
    setScore(0); setAnswered(0); setCorrect(0); setFlash(null); setLiveMsg(""); setWrongList([]);
    setPrevBest(null); setIsRecord(false); setExitAsk(false);
    if (rawLesson !== lesson) setLesson(lesson);
    setTimeLeft(0); setElapsed(0); resetCombo();
  }

  useEffect(() => {
    aiAbortRef.current?.abort(); aiAbortRef.current = null; aiBusyRef.current = false; aiRoundRef.current = false;
    deckRef.current = []; qiRef.current = 0; pendingRef.current = false; overRef.current = true;
    if (flashTimer.current !== null) { window.clearTimeout(flashTimer.current); flashTimer.current = null; }
    stopSpeaking();
  }, [id]);

  const pool = useMemo(() => data.quiz.seed.filter((item) => (lesson === ALL_LESSON || item.lesson === lesson) && (cat === "all" || item.category === cat)), [data.quiz.seed, lesson, cat]);
  const countFor = useCallback((l: number) => data.quiz.seed.filter((item) => (l === ALL_LESSON || item.lesson === l) && (cat === "all" || item.category === cat)).length, [data.quiz.seed, cat]);
  const weakCount = useMemo(() => countWeak(pool.filter((item) => item.category === "vocabulary"), quizKeyOf), [pool]);
  const bestScope = scopeWithLevel(scopeOf(lesson, cat, duration), level);
  const meaningMap = useMemo(() => buildMeaningMap(data.vocab.all), [data.vocab.all]);
  const aiVocabPool = useMemo(() => buildAiVocabPool(data.vocab.all, lesson), [data.vocab.all, lesson]);
  const best = useSyncExternalStore(subscribeGameData, () => loadBest<BestRecord>(id, GAME_KEY, bestScope)?.score ?? null, () => null);

  const drawNext = useCallback(() => {
    let deck = deckRef.current, next = qiRef.current + 1;
    if (next >= deck.length) { deck = shuffle(deck); deckRef.current = deck; next = 0; }
    qiRef.current = next; setQ(deck[next]); pendingRef.current = true;
  }, []);

  const beginRound = useCallback(
    async (roundMode: RoundMode) => {
      if (pool.length < MIN_POOL) { toast.error("سؤال کافی در این محدوده نیست"); return; }
      if (aiBusyRef.current) return;
      playSound("click"); buzz("light");
      let aiSeeds: QuizQuestionSeed[] = [];
      if (aiOn && aiVocabPool.length >= AI_MIN_POOL) {
        aiBusyRef.current = true; setPendingMode(roundMode);
        const ctrl = new AbortController(); aiAbortRef.current = ctrl;
        const questions = await fetchAiQuestions("speed-quiz", shuffle(aiVocabPool).slice(0, AI_POOL_SAMPLE), ctrl);
        aiBusyRef.current = false; aiAbortRef.current = null; setPendingMode(null);
        if (ctrl.signal.aborted) return;
        if (questions) aiSeeds = aiQuestionsToSeeds(questions, aiVocabPool, lesson === ALL_LESSON ? 0 : lesson, level);
        if (aiSeeds.length === 0) toast.error("سؤال هوشمند آماده نشد — با سؤال‌های عادی ادامه می‌دهیم");
      }
      if (flashTimer.current !== null) { window.clearTimeout(flashTimer.current); flashTimer.current = null; }
      const deck = buildRoundDeck(pool, level, aiSeeds);
      aiRoundRef.current = aiSeeds.length > 0;
      deckRef.current = deck; qiRef.current = 0; pendingRef.current = true; overRef.current = false; tenWarnedRef.current = false;
      if (roundMode === "endless") { elapsedRef.current = 0; setElapsed(0); }
      else { timeRef.current = totalSecs; setTimeLeft(totalSecs); }
      setMode(roundMode); setQ(deck[0]); setQNum(1); setScore(0); resetCombo(); setAnswered(0); setCorrect(0); setWrongList([]); setFlash(null);
      setPrevBest(loadBest<BestRecord>(id, GAME_KEY, scopeFor(lesson, cat, duration, level, roundMode))?.score ?? null);
      setIsRecord(false); setLiveMsg(roundMode === "endless" ? "تمرین بی‌پایان شروع شد — تا هر وقت بخواهی! ∞" : "");
      resume(); setExitAsk(false);
      sessionRef.current = createGameSession({ game: GAME_KEY, level: scopeFor(lesson, cat, duration, level, roundMode) });
      sessionRef.current.start(); setPhase("playing");
    },
    [pool, aiOn, aiVocabPool, lesson, level, tenWarnedRef, elapsedRef, setElapsed, timeRef, totalSecs, setTimeLeft, resetCombo, id, cat, duration, resume, sessionRef],
  );

  const concludeRound = useCallback(
    (endless: boolean) => {
      if (overRef.current) return;
      overRef.current = true; pendingRef.current = false;
      touchStreak(); recordStudySession(); bumpPlays(id, GAME_KEY);
      sessionRef.current?.end("finish");
      playSound(maxCombo >= 5 ? "win" : "finish"); buzz("success");
      const finalScore = endless ? score : levelScore(score, level);
      const spent = endless ? elapsedRef.current : Math.max(0, totalSecs - timeRef.current);
      if (answered > 0) {
        saveAttempt(id, GAME_KEY, { lesson: lesson === ALL_LESSON ? 0 : lesson, total: answered, correct, duration: spent, detail: { score: finalScore, maxCombo, level, ...(endless ? { endless: true } : {}), ...(aiRoundRef.current ? { source: "ai" as const } : {}) } });
      }
      const scope = scopeFor(lesson, cat, duration, level, endless ? "endless" : "timed");
      const prev = endless ? (loadBest<BestRecord>(id, GAME_KEY, scope)?.score ?? null) : prevBest;
      if (finalScore > 0 && finalScore > (prev ?? 0)) {
        saveBest(id, GAME_KEY, scope, { score: finalScore }); setIsRecord(prev !== null); playSound("record"); buzz("record");
      } else setIsRecord(false);
      if (endless) { setElapsed(elapsedRef.current); setLiveMsg("تمرین بی‌پایان تمام شد!"); }
      else { setTimeLeft(0); setLiveMsg("زمان تمام شد!"); }
      setPhase("done");
    },
    [id, sessionRef, maxCombo, score, level, elapsedRef, totalSecs, timeRef, answered, lesson, correct, cat, duration, prevBest, setElapsed, setTimeLeft],
  );

  const answer = useCallback(
    (idx: number) => {
      if (overRef.current || paused || !q || !pendingRef.current || idx < 0 || idx >= q.options.length) return;
      pendingRef.current = false;
      if (idx === q.answer) {
        const gained = registerCorrect(), nextCombo = comboRef.current, bonusSecs = calcOverdriveBonusSeconds(nextCombo, mode);
        if (bonusSecs > 0) addBonusTime(bonusSecs);
        setScore((s) => s + gained); setCorrect((c) => c + 1);
        playComboSound(nextCombo); buzz("success");
        setLiveMsg(bonusSecs > 0 ? `⚡ اوردرایو! کمبو ${faNum(nextCombo)} — +${faNum(gained)} امتیاز و +${faNum(bonusSecs)} ثانیه زمان!` : `درست بود! کمبو ${faNum(nextCombo)} — +${faNum(gained)} امتیاز 🎉`);
        if (q.category === "vocabulary") void speak(isAiSeed(q) ? q.aiWord : q.options[idx], { speed });
      } else {
        registerMiss(); playSound("wrong"); buzz("error");
        if (q.category === "vocabulary") {
          const word = isAiSeed(q) ? q.aiWord : q.options[q.answer];
          seedReviewFromQuiz(word);
          const back = isAiSeed(q) ? q.options[q.answer] : (meaningMap.get(word.trim().toLowerCase()) ?? "—");
          setWrongList((prevList) => (prevList.some((w) => w.front === word) ? prevList : [...prevList, { front: word, back }]));
        }
        setFlash("bad");
        if (flashTimer.current !== null) window.clearTimeout(flashTimer.current);
        flashTimer.current = window.setTimeout(() => setFlash(null), 480);
        setLiveMsg(`غلط بود — پاسخ «${q.options[q.answer]}» بود`);
      }
      setAnswered((a) => a + 1); setQNum((n) => n + 1); drawNext();
    },
    [paused, q, registerCorrect, comboRef, mode, addBonusTime, speed, registerMiss, meaningMap, drawNext],
  );

  const skip = useCallback(() => {
    if (overRef.current || paused || !pendingRef.current) return;
    pendingRef.current = false; registerMiss(); setLiveMsg("رد شد — کمبو صفر شد"); setQNum((n) => n + 1); drawNext();
  }, [drawNext, paused, registerMiss]);

  const handleExitClick = useCallback(() => {
    stopSpeaking();
    if (answered > 0) setExitAsk(true);
    else { sessionRef.current?.abandon("exit"); overRef.current = true; resume(); setPhase("setup"); }
  }, [answered, resume, sessionRef]);

  useEffect(() => { finishRef.current = () => concludeRound(false); answerRef.current = answer; });
  useEffect(() => () => { sessionRef.current?.abandon("unmount"); stopSpeaking(); if (flashTimer.current !== null) window.clearTimeout(flashTimer.current); aiAbortRef.current?.abort(); }, [sessionRef]);

  return {
    phase, setPhase, lesson, setLesson, cat, setCat, duration, setDuration, lessons, countFor,
    level, changeLevel, totalSecs, weakCount, best, aiOn, setAiOn, beginRound, pendingMode,
    score, mode, answered, correct, wrongList, isRecord, maxCombo, q, qNum, combo, multiplier,
    overdrive, liveMsg, exitAsk, setExitAsk, finishEndless: () => concludeRound(true), overRef, answer, skip, flash, handleExitClick,
    levelTag: scopeFor(lesson, cat, duration, level, mode),
    ...timer,
  };
}

