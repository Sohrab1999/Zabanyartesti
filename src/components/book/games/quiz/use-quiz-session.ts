"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { useUserName } from "@/lib/name-store";
import { useMistakes } from "@/lib/mistakes-store";
import { usePracticeIds, clearPracticeIds } from "@/lib/practice-store";
import { useQuestionStars } from "@/lib/question-star-store";
import { useDailyInfo } from "@/lib/daily-store";
import { useWeeklyInfo } from "@/lib/weekly-store";
import { usePulses } from "@/lib/use-daily-pulse";
import { useBook } from "@/lib/book-context";
import { playSound } from "../kit/sound-engine";
import { buzz } from "../kit/haptics";
import { createGameSession, type GameSessionTracker } from "../kit/telemetry";
import { BASE_LESSON_OPTIONS, GAME_KEY } from "./constants";
import type { FeedbackMode, Mode, Phase, PoolMeta, Question } from "./types";
import { downloadMistakesCsv, evaluateQuizChoice, fetchQuestionPoolMeta, fetchQuizQuestions, persistQuizFinish } from "./quiz-actions";
import { applyExamFinalization } from "./quiz-exam-logic";
import { handleQuizKeydown, resolveValidQuizLesson, type QuizKbSnapshot } from "./quiz-helpers";
import { useQuizPrefs } from "./quiz-prefs";
import { buildReviewMistakesQuery, countUnanswered, findNextUnansweredIndex } from "./quiz-session-logic";
import { useQuizAi } from "./use-quiz-ai";
import { useQuizTimers } from "./use-quiz-timers";
import { useQuizViewIntent } from "./use-quiz-view-intent";

export function useQuizSession(lessonFilter?: number) {
  const { bookId, meta, data: bookData } = useBook();
  const [phaseState, setPhaseState] = useState<{ bookId: string | null; phase: Phase }>({ bookId, phase: "setup" });
  const isSameBook = phaseState.bookId === bookId;
  const phase: Phase = isSameBook ? phaseState.phase : "setup";
  const setPhase = (next: Phase) => setPhaseState({ bookId, phase: next });
  const [mode, setMode] = useState<Mode>("normal");
  const [prefs, updatePrefs] = useQuizPrefs();
  const { category, count, level, timed, feedbackMode } = prefs;
  const setCategory = (v: string) => updatePrefs({ category: v }), setCount = (c: number) => updatePrefs({ count: c });
  const setLevel = (v: string) => updatePrefs({ level: v }), setTimed = (v: number) => updatePrefs({ timed: v });
  const setFeedbackMode = (v: FeedbackMode) => updatePrefs({ feedbackMode: v });
  const [roundFeedbackMode, setRoundFeedbackMode] = useState<FeedbackMode>("instant");
  const isExamMode = roundFeedbackMode === "exam";
  const [lessonOverride, setLessonOverride] = useState<{ bookId: string | null; filter?: number; value: string } | null>(null);
  const persistedOverride = useMemo(() => (lessonFilter === undefined ? { bookId, filter: undefined, value: prefs.lesson } : null), [bookId, lessonFilter, prefs.lesson]);
  const lesson = resolveValidQuizLesson(lessonOverride ?? persistedOverride, bookId, lessonFilter, bookData?.vocab.lessons);
  const setLesson = (value: string) => { setLessonOverride({ bookId, filter: lessonFilter, value }); if (lessonFilter === undefined) updatePrefs({ lesson: value }); };

  const [poolState, setPoolState] = useState<{ bookId: string | null; meta: PoolMeta | null }>({ bookId: null, meta: null });
  const poolMeta = poolState.bookId === bookId ? poolState.meta : null;
  const [rawQuestions, setQuestions] = useState<Question[]>([]), [loading, setLoading] = useState(false), [rawIndex, setIndex] = useState(0);
  const [rawSelected, setSelected] = useState<number | null>(null), [rawAnswers, setAnswers] = useState<(number | null)[]>([]);
  const questions = isSameBook ? rawQuestions : [], index = isSameBook ? rawIndex : 0;
  const selected = isSameBook ? rawSelected : null, answers = isSameBook ? rawAnswers : [];
  const [exporting, setExporting] = useState(false);

  const lessonOptions = useMemo(() => (!bookData ? BASE_LESSON_OPTIONS : [...BASE_LESSON_OPTIONS, ...bookData.vocab.lessons.filter((l) => l.lesson > 0).map((l) => ({ value: String(l.lesson), label: `درس ${l.lesson}` }))]), [bookData]);
  const pulses = usePulses(phase === "setup"), userName = useUserName();
  const { entries: mistakeEntries, count: mistakeCount, clear: clearMistakes } = useMistakes();
  const mistakeIds = useMemo(() => mistakeEntries.map((e) => e.id), [mistakeEntries]);
  const { ids: practiceIds } = usePracticeIds();
  const { ids: starredQIds, count: starredQCount, has: hasQStar, toggle: toggleQStar } = useQuestionStars();
  const daily = useDailyInfo(), weekly = useWeeklyInfo();
  const combinedIds = useMemo(() => Array.from(new Set([...mistakeIds, ...starredQIds])).slice(0, 80), [mistakeIds, starredQIds]);

  const sessionRef = useRef<GameSessionTracker | null>(null), streakRef = useRef(0), roundSeqRef = useRef(0);
  const roundAbortRef = useRef<AbortController | null>(null), aiAbortRef = useRef<AbortController | null>(null), bookRef = useRef(bookId), indexRef = useRef(index);

  const current = questions[index];
  const correctCount = useMemo(() => questions.reduce((acc, q, i) => acc + (answers[i] === q.answer ? 1 : 0), 0), [questions, answers]);
  const unansweredCount = useMemo(() => countUnanswered(answers), [answers]);
  const scorePct = questions.length ? Math.round((correctCount / questions.length) * 100) : 0;
  const ai = useQuizAi({ current, bookId, bookTitle: bookData?.info.title ?? "", gradeLabel: meta?.gradeLabel ?? "", index, aiAbortRef, bookRef, indexRef, roundSeqRef });

  function handleTimeout() {
    if (!current || selected !== null) return;
    streakRef.current = 0; toast.info("وقت این سؤال تمام شد ⏰", { duration: 1900 });
    if (!isExamMode) evaluateQuizChoice(current, -1, mode, bookData?.vocab.all);
    setSelected(-1); timers.setQLeft(0); setAnswers((prev) => prev.map((a, idx) => (idx === index ? -1 : a)));
    ai.clearAiState();
    timers.scheduleAdvance(() => nextQuestion(), 1900);
  }
  const timers = useQuizTimers({ bookId, phase, mode, timed, selected, index, onTimeout: handleTimeout });
  const shownLeft = selected === -1 ? 0 : timers.qLeft;

  useEffect(() => { bookRef.current = bookId; indexRef.current = index; }, [bookId, index]);
  useEffect(() => {
    const ac = new AbortController();
    roundSeqRef.current += 1; roundAbortRef.current?.abort(); aiAbortRef.current?.abort(); streakRef.current = 0;
    void fetchQuestionPoolMeta(bookId, ac.signal).then((d) => { if (!ac.signal.aborted && d) setPoolState({ bookId, meta: d }); });
    return () => { ac.abort(); roundAbortRef.current?.abort(); aiAbortRef.current?.abort(); };
  }, [bookId]);

  function beginLoadedRound(qs: Question[], nextMode: Mode, timedSec: number) {
    streakRef.current = 0; ai.clearAiState();
    setRoundFeedbackMode(feedbackMode);
    setQuestions(qs); setAnswers(new Array(qs.length).fill(null)); setIndex(0); setSelected(null);
    timers.startRoundClock(timedSec);
    sessionRef.current = createGameSession({ game: GAME_KEY, level: lesson === "all" ? "all" : lesson });
    sessionRef.current.start(); setPhase("playing"); setMode(nextMode);
  }
  async function runRoundFetch(nextMode: Mode, query: string, emptyMsg: string, timedSec: number, onSuccess?: () => void) {
    roundAbortRef.current?.abort(); const ac = new AbortController(); roundAbortRef.current = ac;
    const seq = ++roundSeqRef.current, reqBook = bookId; setLoading(true); setMode(nextMode);
    const qs = await fetchQuizQuestions(query, emptyMsg, "خطا در دریافت سؤالات", ac.signal);
    if (ac.signal.aborted || bookRef.current !== reqBook || roundSeqRef.current !== seq) return;
    if (qs) { beginLoadedRound(qs, nextMode, timedSec); onSuccess?.(); }
    setLoading(false);
  }
  function startPracticeRound(ids: string[], nextMode: Mode = "normal", clearStatsQueue = nextMode === "normal") {
    const params = new URLSearchParams({ count: String(Math.max(ids.length, 1)), ids: ids.join(","), book: String(bookId ?? "") });
    return runRoundFetch(nextMode, params.toString(), "سؤالی برای تمرین یافت نشد.", timed, clearStatsQueue ? clearPracticeIds : undefined);
  }
  function startQuiz(nextMode: Mode = "normal", categoryOverride?: string) {
    if (nextMode === "review") return runRoundFetch("review", buildReviewMistakesQuery(bookId, mistakeIds), "سؤالی در دفتر اشتباهات این کتاب یافت نشد.", timed);
    const params = new URLSearchParams({ category: (categoryOverride ?? category) || "all", lesson: lesson === "all" ? "all" : lesson, count: String(count), book: String(bookId ?? "") });
    if (level !== "all") params.set("level", level);
    const emptyMsg = level !== "all" ? "با این تنظیمات سؤالی یافت نشد — سطح دیگری را امتحان کنید." : "سؤالی یافت نشد — تنظیمات دیگری را امتحان کنید.";
    return runRoundFetch(nextMode, params.toString(), emptyMsg, timed);
  }
  function startDaily() {
    return runRoundFetch("daily", `daily=1&count=5&book=${encodeURIComponent(String(bookId ?? ""))}`, "چالش امروز آماده نیست — بعداً دوباره امتحان کن.", 0,
      () => toast.info("چالش روزانه شروع شد — ۵ سؤال امروز همه یکسان است! 🎯", { duration: 3200 }));
  }
  function startWeekly() {
    return runRoundFetch("weekly", `weekly=1&count=10&book=${encodeURIComponent(String(bookId ?? ""))}`, "چالش این هفته آماده نیست — بعداً دوباره امتحان کن.", 0,
      () => toast.info(`چالش هفتگی شروع شد — ۱۰ سؤال هفتهٔ ${weekly.weekIndex.toLocaleString("fa-IR")} برای همه یکسان است! 📅`, { duration: 3200 }));
  }
  function finish() {
    aiAbortRef.current?.abort(); timers.stopAllTimers();
    const s = isExamMode ? applyExamFinalization(questions, answers, bookData?.vocab.all) : null;
    setPhase("result"); sessionRef.current?.end("finish"); playSound("finish"); buzz("success");
    persistQuizFinish({ mode, category, lesson, questions, answers, correctCount: s ? s.correctCount : correctCount, scorePct: s ? s.scorePct : scorePct, elapsed: timers.elapsed, userName, bookId });
  }
  function jumpToQuestion(targetIdx: number) {
    if (targetIdx < 0 || targetIdx >= questions.length || targetIdx === index) return;
    ai.clearAiState();
    setIndex(targetIdx); setSelected(answers[targetIdx]);
    timers.resetQuestionClock(mode === "daily" || mode === "weekly" ? 0 : timed, answers[targetIdx] === null);
  }
  function nextQuestion() {
    timers.clearAdvance();
    if (index + 1 < questions.length) return jumpToQuestion(index + 1);
    const pendingIdx = findNextUnansweredIndex(answers, index);
    if (pendingIdx !== -1) { toast.info(`هنوز ${countUnanswered(answers).toLocaleString("fa-IR")} سؤال بی‌پاسخ مانده — هدایت به سؤال ${(pendingIdx + 1).toLocaleString("fa-IR")}`); return jumpToQuestion(pendingIdx); }
    finish();
  }
  function chooseOption(optIdx: number, origin?: { originX?: number; originY?: number; targetX?: number; targetY?: number }) {
    if (isExamMode) { if (selected !== -1) { setSelected(optIdx); setAnswers((prev) => prev.map((a, idx) => (idx === index ? optIdx : a))); } return; }
    if (selected !== null) return;
    timers.freezeQuestionClock(timed);
    setSelected(optIdx); setAnswers((prev) => prev.map((a, idx) => (idx === index ? optIdx : a)));
    streakRef.current = current && optIdx === current.answer ? streakRef.current + 1 : 0;
    evaluateQuizChoice(current, optIdx, mode, bookData?.vocab.all, { ...origin, streak: streakRef.current });
  }
  async function exportMistakesCsv() {
    if (!mistakeIds.length || exporting) return;
    setExporting(true);
    try { await downloadMistakesCsv(bookId, mistakeIds); } catch { toast.error("خطا در ساخت فایل CSV"); } finally { setExporting(false); }
  }
  function reset() {
    roundSeqRef.current += 1; roundAbortRef.current?.abort(); ai.clearAiState(); timers.stopAllTimers();
    streakRef.current = 0; setLoading(false); setPhase("setup"); setQuestions([]); setAnswers([]); setIndex(0); setSelected(null);
    timers.setElapsed(0); timers.setQLeft(0);
  }
  const kbRef = useRef<QuizKbSnapshot>({ chooseOption, nextQuestion, playing: false, selected: null, options: 0 });
  useEffect(() => {
    kbRef.current = {
      chooseOption, nextQuestion, toggleStarCurrent: () => current && toggleQStar(current.id),
      onPrev: () => index > 0 && jumpToQuestion(index - 1), onNext: () => index + 1 < questions.length && jumpToQuestion(index + 1),
      onExplain: () => void ai.askAiExplanation(), playing: phase === "playing", selected, options: current?.options.length ?? 0, allowRechoose: isExamMode,
    };
  });
  useEffect(() => { const onKey = (e: KeyboardEvent) => handleQuizKeydown(e, kbRef.current); window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey); }, []);
  useEffect(() => () => sessionRef.current?.abandon("unmount"), []);
  useQuizViewIntent({ phase, loading, starredQIds, mistakeCount, setCategory, startDaily, startWeekly, startPracticeRound, startQuiz });
  return {
    phase, mode, category, setCategory, lesson, setLesson, count, setCount, level, setLevel, feedbackMode, setFeedbackMode, roundFeedbackMode,
    poolMeta, lessonOptions, questions, loading, index, selected, answers, ...ai, elapsed: timers.elapsed, timed, setTimed, exporting, pulses, userName,
    mistakeCount, clearMistakes, practiceIds, starredQIds, starredQCount, hasQStar, toggleQStar, daily, weekly, combinedIds, current, shownLeft,
    correctCount, unansweredCount, scorePct, startPracticeRound, startQuiz, startDaily, startWeekly, chooseOption, nextQuestion, jumpToQuestion, finish, exportMistakesCsv, reset,
  };
}
