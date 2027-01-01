"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useBook, useBookData } from "@/lib/book-context";
import { stopSpeaking } from "@/lib/speak";
import { awardPracticeWords, notifyActivity } from "@/lib/gamification";
import { saveAttempt } from "@/components/book/games/shared";
import type { VocabEntry } from "@/data/types";
import { evalPronunciation, useRecordingSupported, type EvalResult } from "./use-speech-recognizer";
import { useSpeakingRecorder } from "./use-speaking-recorder";
import {
  SPEAKING_ATTEMPT_BATCH_SIZE, diffPronunciationTokens, filterSpeakingVocab, normalizeWordKey,
  type SpeakingStatusFilter, type SpeakingTargetMode,
} from "./speaking-prefs";
import { updateSpeakingWordScore, useSpeakingStudioPrefs } from "./speaking-prefs-store";
import { resolveSayItSentence, useBookContextSentence, useDueSrsWords } from "./use-say-it-context";

const EMPTY_SCORES: number[] = [];

interface SayItScopedState {
  bookId: string | null; lesson: number; wordIdx: number; result: EvalResult | null;
  typed: string; scores: number[]; targetMode: SpeakingTargetMode;
  statusFilter: SpeakingStatusFilter; searchQuery: string; typingMode: boolean; fallbackMessage: string | null;
}

function createInitialSayItState(bookId: string | null, lesson: number): SayItScopedState {
  return {
    bookId, lesson, wordIdx: 0, result: null, typed: "", scores: EMPTY_SCORES,
    targetMode: "word", statusFilter: "all", searchQuery: "", typingMode: false, fallbackMessage: null,
  };
}

export function useSayIt() {
  const { bookId } = useBook();
  const data = useBookData();
  const prefs = useSpeakingStudioPrefs(bookId);
  const lessonTabs = useMemo(
    () => data.vocab.lessons.map((l) => ({ lesson: l.lesson, short: l.label.split("—")[0].trim() || l.label })),
    [data.vocab.lessons],
  );

  const defaultLesson = lessonTabs[0]?.lesson ?? 0;
  const [scoped, setScoped] = useState<SayItScopedState>(() => createInitialSayItState(bookId, defaultLesson));

  const isSameBook = scoped.bookId === bookId;
  const lesson = isSameBook ? scoped.lesson : defaultLesson;
  const wordIdx = isSameBook ? scoped.wordIdx : 0;
  const result = isSameBook ? scoped.result : null;
  const typed = isSameBook ? scoped.typed : "";
  const scores = isSameBook ? scoped.scores : EMPTY_SCORES;
  const targetMode: SpeakingTargetMode = isSameBook ? scoped.targetMode : "word";
  const statusFilter: SpeakingStatusFilter = isSameBook ? scoped.statusFilter : "all";
  const searchQuery = isSameBook ? scoped.searchQuery : "";
  const typingMode = isSameBook ? scoped.typingMode : false;
  const fallbackMessage = isSameBook ? scoped.fallbackMessage : null;

  const baseState = (p: SayItScopedState) => (p.bookId === bookId ? p : createInitialSayItState(bookId, defaultLesson));
  const patchScoped = (patch: Partial<SayItScopedState>) => setScoped((p) => ({ ...baseState(p), ...patch }));

  const typedInputRef = useRef<HTMLInputElement | null>(null);
  const batchRef = useRef({ count: 0, correct: 0, startedAt: 0 });
  const supported = useRecordingSupported();

  const effectiveLesson = lessonTabs.some((t) => t.lesson === lesson) ? lesson : defaultLesson;
  const lessonPool = useMemo(() => data.vocab.ofLesson(effectiveLesson), [data, effectiveLesson]);
  const { dueWordKeys, dueCountInLesson } = useDueSrsWords(lessonPool);
  const pool = useMemo(
    () => filterSpeakingVocab(lessonPool, statusFilter, searchQuery, prefs.wordScores, dueWordKeys),
    [lessonPool, statusFilter, searchQuery, prefs.wordScores, dueWordKeys],
  );
  const current: VocabEntry | undefined = pool.length > 0 ? pool[Math.min(wordIdx, pool.length - 1)] : lessonPool[0];
  const contextSentence = useBookContextSentence(bookId, current?.word);

  const weakCountInLesson = useMemo(
    () => lessonPool.filter((w) => { const s = prefs.wordScores[normalizeWordKey(w.word)]; return typeof s === "number" && s < 80; }).length,
    [lessonPool, prefs.wordScores],
  );

  const { sentenceEn, sentenceFa } = resolveSayItSentence(current, contextSentence);
  const hasSentence = Boolean(sentenceEn);
  const effectiveTargetMode: SpeakingTargetMode = targetMode === "sentence" && hasSentence ? "sentence" : "word";
  const targetText = effectiveTargetMode === "sentence" && sentenceEn ? sentenceEn : current?.word ?? "";
  const targetMeaning = effectiveTargetMode === "sentence" ? sentenceFa : current?.meaning ?? "";
  const currentBestScore = current ? (prefs.wordScores[normalizeWordKey(current.word)] ?? null) : null;
  const tokenDiffs = useMemo(() => (result && targetText ? diffPronunciationTokens(targetText, result.said) : []), [result, targetText]);
  const lessonShort = lessonTabs.find((t) => t.lesson === effectiveLesson)?.short ?? "";

  const activeTargetRef = useRef({ targetText, word: current?.word ?? "", lesson: effectiveLesson });
  useEffect(() => { activeTargetRef.current = { targetText, word: current?.word ?? "", lesson: effectiveLesson }; }, [targetText, current?.word, effectiveLesson]);

  function evaluateAnswer(target: string, said: string, wordKeyForPrefs: string, fbMsg?: string | null) {
    const evalRes = evalPronunciation(target, said);
    updateSpeakingWordScore(bookId, wordKeyForPrefs, evalRes.score);
    setScoped((p) => { const b = baseState(p); return { ...b, result: evalRes, scores: [...b.scores, evalRes.score], fallbackMessage: fbMsg ?? null }; });
    if (evalRes.score >= 60) awardPracticeWords(1); else notifyActivity();

    if (batchRef.current.count === 0) batchRef.current.startedAt = Date.now();
    batchRef.current.count += 1;
    if (evalRes.score >= 60) batchRef.current.correct += 1;
    if (bookId && batchRef.current.count >= SPEAKING_ATTEMPT_BATCH_SIZE) {
      const duration = Math.max(1, Math.round((Date.now() - batchRef.current.startedAt) / 1000));
      saveAttempt(bookId, "speaking", {
        lesson: activeTargetRef.current.lesson, total: batchRef.current.count,
        correct: batchRef.current.correct, duration, detail: { mode: "say-it" },
      });
      batchRef.current = { count: 0, correct: 0, startedAt: 0 };
    }
  }

  const recorder = useSpeakingRecorder({
    bookId,
    onResult: (res) => {
      if (!res.ok || !res.text?.trim()) return;
      const { targetText: tgt, word } = activeTargetRef.current;
      if (tgt && word) evaluateAnswer(tgt, res.text.trim(), word, res.fallbackMessage ?? null);
    },
  });

  const cancelRecorderRef = useRef(recorder.cancel);
  useEffect(() => { cancelRecorderRef.current = recorder.cancel; });

  function dropActiveRecording() { cancelRecorderRef.current(); }
  function clearRecorderBuffers() { recorder.clearAudio(); recorder.clearErrors(); }

  useEffect(() => {
    batchRef.current = { count: 0, correct: 0, startedAt: 0 };
    return () => { dropActiveRecording(); stopSpeaking(); };
  }, [bookId]);

  const setTyped = (val: string) => patchScoped({ typed: val });
  const setTargetMode = (mode: SpeakingTargetMode) => { clearRecorderBuffers(); patchScoped({ targetMode: mode, result: null, fallbackMessage: null }); };
  const setStatusFilter = (filter: SpeakingStatusFilter) => patchScoped({ statusFilter: filter, wordIdx: 0 });
  const setSearchQuery = (q: string) => patchScoped({ searchQuery: q, wordIdx: 0 });
  const toggleTypingMode = () => patchScoped({ typingMode: !typingMode });
  const startWeakPractice = () => { dropActiveRecording(); clearRecorderBuffers(); patchScoped({ statusFilter: "weak", searchQuery: "", wordIdx: 0, result: null, fallbackMessage: null }); };

  async function startRecordingFlow() { if (current && targetText) { patchScoped({ result: null, fallbackMessage: null }); await recorder.start(targetText); } }
  function onMicClick() { if (!current || recorder.phase === "processing") return; if (recorder.phase === "recording") void recorder.stop(); else void startRecordingFlow(); }
  function selectWord(i: number) { dropActiveRecording(); clearRecorderBuffers(); patchScoped({ wordIdx: i, result: null, typed: "", fallbackMessage: null }); }
  function changeLesson(l: number) { dropActiveRecording(); clearRecorderBuffers(); patchScoped({ lesson: l, wordIdx: 0, result: null, typed: "", fallbackMessage: null }); }
  function pickRandomWord() { if (pool.length >= 2) selectWord((wordIdx + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length); }
  function goNextWord() { if (pool.length > 0) selectWord((wordIdx + 1) % pool.length); }
  function goPrevWord() { if (pool.length > 0) selectWord((wordIdx - 1 + pool.length) % pool.length); }

  function checkTyped() {
    if (!current || !typed.trim()) return;
    const said = typed.trim();
    dropActiveRecording(); clearRecorderBuffers();
    patchScoped({ typed: "", fallbackMessage: null });
    evaluateAnswer(targetText, said, current.word, null);
  }

  function sayAgain() {
    clearRecorderBuffers();
    patchScoped({ result: null, fallbackMessage: null });
    if (supported && !typingMode) void startRecordingFlow();
    else typedInputRef.current?.focus();
  }

  return {
    lessonTabs, effectiveLesson, lessonPool, pool, current, lessonShort, wordIdx,
    phase: recorder.phase, elapsed: recorder.elapsed, maxSeconds: recorder.maxSeconds,
    audioBlobUrl: recorder.audioBlobUrl, isFallback: recorder.isFallback, fallbackMessage,
    result, asrError: recorder.asrError, micError: recorder.micError,
    typed, setTyped, scores, supported, targetMode: effectiveTargetMode, setTargetMode,
    hasSentence, targetText, targetMeaning, statusFilter, setStatusFilter, searchQuery,
    setSearchQuery, typingMode, toggleTypingMode, prefs, currentBestScore, tokenDiffs,
    dueCountInLesson, weakCountInLesson, startWeakPractice,
    typedInputRef, onMicClick, startRecordingFlow, selectWord, changeLesson, pickRandomWord,
    goNextWord, goPrevWord, checkTyped, sayAgain,
  };
}
