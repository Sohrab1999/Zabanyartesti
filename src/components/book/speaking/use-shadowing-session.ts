"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { useBook } from "@/lib/book-context";
import { similarityScore } from "@/lib/similarity";
import { speak, stopSpeaking } from "@/lib/speak";
import { useVoiceSpeed } from "@/lib/voice-store";
import { notifyActivity } from "@/lib/gamification";
import { saveAttempt } from "@/components/book/games/shared";
import type { Reading } from "@/data/types";
import { onceEnd } from "./use-speech-recognizer";
import { useSpeakingRecorder } from "./use-speaking-recorder";
import { markSpeakingScenarioDone } from "./speaking-prefs-store";
import {
  EMPTY_SHADOWING_PRACTICED, EMPTY_SHADOWING_SCORES, applyShadowingScore,
  buildShadowingUnits, clearShadowingUnitResult, computeShadowingAverage,
  emptyShadowingState, shouldMarkShadowingPracticed,
  type ShadowingChunkMode, type ShadowingPhase, type ShadowingScopedState, type ShadowingUnit,
} from "./shadowing-engine";

export type { ShadowingPhase };
const REPEAT_PAUSE_MS = 1200;

export function useShadowingSession() {
  const { bookId } = useBook();
  const { speed } = useVoiceSpeed();
  const [scoped, setScoped] = useState<ShadowingScopedState>(() => emptyShadowingState(bookId));

  const isSameBook = scoped.bookId === bookId;
  const phase: ShadowingPhase = isSameBook ? scoped.phase : "pick";
  const reading = isSameBook ? scoped.reading : null;
  const chunkMode: ShadowingChunkMode = isSameBook ? scoped.chunkMode : "sentence", idx = isSameBook ? scoped.idx : 0;
  const scores = isSameBook ? scoped.scores : EMPTY_SHADOWING_SCORES, heard = isSameBook ? scoped.heard : null;
  const fallbackMessage = isSameBook ? scoped.fallbackMessage : null, practiced = isSameBook ? scoped.practiced : EMPTY_SHADOWING_PRACTICED;
  const typingMode = isSameBook ? scoped.typingMode : false, typedInput = isSameBook ? scoped.typedInput : "";

  const units = useMemo(() => buildShadowingUnits(reading, chunkMode), [reading, chunkMode]);
  const baseState = useCallback((p: ShadowingScopedState) => (p.bookId === bookId ? p : emptyShadowingState(bookId)), [bookId]);
  const patch = useCallback((fn: (b: ShadowingScopedState) => ShadowingScopedState) => setScoped((p) => fn(baseState(p))), [baseState]);
  const setPhase = useCallback((next: ShadowingPhase) => patch((b) => ({ ...b, phase: next })), [patch]);
  const setTypedInput = useCallback((v: string) => patch((b) => ({ ...b, typedInput: v })), [patch]);
  const toggleTypingMode = useCallback(() => patch((b) => ({ ...b, typingMode: !b.typingMode })), [patch]);

  const [slow, setSlow] = useState(false), [showFa, setShowFa] = useState(true);
  const [auto, setAuto] = useState(false), [recMode, setRecMode] = useState(true), [speaking, setSpeaking] = useState(false);

  const idxRef = useRef(0), chainRef = useRef(0), aliveRef = useRef(true), startedAtRef = useRef(0);
  const readingRef = useRef<Reading | null>(reading), unitsRef = useRef<ShadowingUnit[]>(units);
  const scoresRef = useRef(scores), practicedRef = useRef(practiced);
  const autoTimerRef = useRef<number | null>(null), lineElsRef = useRef<(HTMLDivElement | null)[]>([]);
  const autoRef = useRef(false), recModeRef = useRef(true), recPhaseRef = useRef("idle");
  const playLineRef = useRef<(i: number) => void>(() => {}), goToRef = useRef<(i: number) => void>(() => {});
  const scheduleAdvanceRef = useRef<(t: number, i: number, w: boolean) => void>(() => {}), finishRef = useRef<() => void>(() => {});

  const markLinePracticed = useCallback((lineIdx: number, action: "listen" | "record" | "type") => {
    if (!shouldMarkShadowingPracticed(action)) return;
    patch((b) => {
      if (b.practiced[lineIdx]) return b;
      const next = b.practiced.map((v, k) => (k === lineIdx ? true : v));
      practicedRef.current = next;
      return { ...b, practiced: next };
    });
  }, [patch]);

  const recorder = useSpeakingRecorder({
    bookId,
    onUnsupported: () => { toast.info("مرورگرت ضبط صدا ندارد — می‌توانی از کادر تایپ استفاده کنی یا شفاهی تکرار کنی"); patch((b) => ({ ...b, typingMode: true })); },
    onResult: (res) => {
      if (!aliveRef.current || !res.ok || !res.text?.trim()) return;
      const lineIdx = idxRef.current, target = unitsRef.current[lineIdx]?.en ?? "";
      if (!target) return;
      const said = res.text.trim(), score = similarityScore(target, said);
      patch((b) => { const next = applyShadowingScore(b, lineIdx, score, said, res.fallbackMessage ?? null); scoresRef.current = next.scores; practicedRef.current = next.practiced; return next; });
    },
  });

  const cancelRef = useRef(recorder.cancel), clearBufRef = useRef(() => { recorder.clearAudio(); recorder.clearErrors(); });
  useEffect(() => {
    readingRef.current = reading; unitsRef.current = units; scoresRef.current = scores; practicedRef.current = practiced;
    recPhaseRef.current = recorder.phase; cancelRef.current = recorder.cancel;
    clearBufRef.current = () => { recorder.clearAudio(); recorder.clearErrors(); };
  });

  const clearAutoTimer = useCallback(() => { if (autoTimerRef.current !== null) { window.clearTimeout(autoTimerRef.current); autoTimerRef.current = null; } }, []);
  const cancelRecorder = useCallback(() => { cancelRef.current(); }, []);
  const resetAudioAndRec = useCallback(() => { chainRef.current += 1; stopSpeaking(); clearAutoTimer(); cancelRecorder(); setSpeaking(false); }, [cancelRecorder, clearAutoTimer]);

  const finish = useCallback(() => {
    resetAudioAndRec(); notifyActivity();
    const activeReading = readingRef.current, practicedCount = practicedRef.current.filter(Boolean).length;
    if (activeReading && practicedCount > 0) {
      const avg = computeShadowingAverage(scoresRef.current);
      markSpeakingScenarioDone(bookId, "shadowing", activeReading.id, avg ?? undefined);
      if (bookId) {
        const vals = Object.values(scoresRef.current).filter((s): s is number => typeof s === "number");
        const correct = vals.length > 0 ? vals.filter((s) => s >= 60).length : practicedCount;
        const duration = Math.max(1, Math.round((Date.now() - (startedAtRef.current || Date.now())) / 1000));
        saveAttempt(bookId, "speaking", {
          lesson: activeReading.lesson, total: Math.max(practicedCount, vals.length), correct, duration,
          detail: { mode: "shadowing", id: activeReading.id, avg },
        });
      }
    }
    setPhase("done");
  }, [bookId, resetAudioAndRec, setPhase]);

  const playLine = useCallback((i: number) => {
    const unit = unitsRef.current[i];
    if (!unit) return finishRef.current();
    markLinePracticed(i, "listen");
    const token = chainRef.current;
    setSpeaking(true);
    speak(unit.en, {
      speed: slow ? 0.7 : speed,
      onEnd: onceEnd(() => {
        if (token !== chainRef.current || !aliveRef.current) return;
        setSpeaking(false);
        if (autoRef.current) scheduleAdvanceRef.current(token, i, false);
      }),
    });
  }, [markLinePracticed, slow, speed]);

  const scheduleAutoAdvance = useCallback((token: number, i: number, waited: boolean) => {
    clearAutoTimer();
    if ((!waited && recModeRef.current) || recPhaseRef.current !== "idle") {
      autoTimerRef.current = window.setTimeout(() => { if (token === chainRef.current && aliveRef.current) scheduleAdvanceRef.current(token, i, true); }, REPEAT_PAUSE_MS);
      return;
    }
    goToRef.current(i + 1);
  }, [clearAutoTimer]);

  const goToLine = useCallback((i: number) => {
    if (i >= unitsRef.current.length) return finishRef.current();
    idxRef.current = i; cancelRecorder(); clearBufRef.current();
    patch((b) => ({ ...b, idx: i, heard: null, fallbackMessage: null, typedInput: "" }));
    lineElsRef.current[i]?.scrollIntoView({ block: "center", behavior: "smooth" });
    if (autoRef.current) playLineRef.current(i);
  }, [cancelRecorder, patch]);

  useEffect(() => {
    playLineRef.current = playLine; goToRef.current = goToLine;
    scheduleAdvanceRef.current = scheduleAutoAdvance; finishRef.current = finish;
    autoRef.current = auto; recModeRef.current = recMode;
  });

  useEffect(() => {
    aliveRef.current = true;
    return () => { aliveRef.current = false; readingRef.current = null; idxRef.current = 0; chainRef.current += 1; stopSpeaking(); clearAutoTimer(); cancelRecorder(); };
  }, [bookId, cancelRecorder, clearAutoTimer]);

  const startReading = useCallback((r: Reading, mode: ShadowingChunkMode = chunkMode) => {
    resetAudioAndRec(); clearBufRef.current();
    const nextUnits = buildShadowingUnits(r, mode), emptyPracticed = nextUnits.map(() => false);
    readingRef.current = r; unitsRef.current = nextUnits; idxRef.current = 0; startedAtRef.current = Date.now();
    scoresRef.current = EMPTY_SHADOWING_SCORES; practicedRef.current = emptyPracticed;
    setScoped({ bookId, phase: "practice", reading: r, chunkMode: mode, idx: 0, scores: EMPTY_SHADOWING_SCORES, heard: null, fallbackMessage: null, practiced: emptyPracticed, typingMode: false, typedInput: "" });
    if (autoRef.current) playLineRef.current(0);
  }, [bookId, chunkMode, resetAudioAndRec]);

  const setChunkMode = useCallback((mode: ShadowingChunkMode) => { if (readingRef.current) startReading(readingRef.current, mode); else patch((b) => ({ ...b, chunkMode: mode })); }, [patch, startReading]);
  const exitPractice = useCallback(() => { resetAudioAndRec(); clearBufRef.current(); readingRef.current = null; patch((b) => ({ ...b, reading: null, phase: "pick" })); }, [patch, resetAudioAndRec]);
  const toggleAuto = useCallback((v: boolean) => { autoRef.current = v; setAuto(v); chainRef.current += 1; clearAutoTimer(); if (v) playLineRef.current(idxRef.current); else { stopSpeaking(); setSpeaking(false); } }, [clearAutoTimer]);
  const toggleRecMode = useCallback((v: boolean) => { recModeRef.current = v; setRecMode(v); }, []);
  const listenNow = useCallback(() => { chainRef.current += 1; clearAutoTimer(); stopSpeaking(); clearBufRef.current(); patch((b) => ({ ...b, heard: null, fallbackMessage: null })); playLineRef.current(idxRef.current); }, [clearAutoTimer, patch]);
  const handleRecButton = useCallback(async () => { const unit = unitsRef.current[idxRef.current]; if (unit && recorder.phase !== "processing") await recorder.toggle(unit.en); }, [recorder]);

  const submitTyped = useCallback(() => {
    const unit = unitsRef.current[idxRef.current], text = typedInput.trim();
    if (!unit || !text) return;
    const lineIdx = idxRef.current, score = similarityScore(unit.en, text);
    clearBufRef.current();
    patch((b) => { const next = applyShadowingScore(b, lineIdx, score, text, null, true); scoresRef.current = next.scores; practicedRef.current = next.practiced; return next; });
  }, [patch, typedInput]);

  const retryCurrentUnit = useCallback(() => {
    clearBufRef.current();
    patch((b) => { const next = clearShadowingUnitResult(b, idxRef.current); scoresRef.current = next.scores; return next; });
  }, [patch]);

  const goNext = useCallback(() => { chainRef.current += 1; clearAutoTimer(); stopSpeaking(); setSpeaking(false); goToRef.current(idxRef.current + 1); }, [clearAutoTimer]);
  const goPrev = useCallback(() => { if (idxRef.current > 0) { chainRef.current += 1; clearAutoTimer(); stopSpeaking(); setSpeaking(false); goToRef.current(idxRef.current - 1); } }, [clearAutoTimer]);
  const finishNow = useCallback(() => { finishRef.current(); }, []);

  return {
    phase, setPhase, reading, chunkMode, setChunkMode, units, idx, slow, setSlow, showFa, setShowFa,
    auto, recMode, speaking, recState: recorder.phase, elapsed: recorder.elapsed, maxSeconds: recorder.maxSeconds,
    audioBlobUrl: recorder.audioBlobUrl, isFallback: recorder.isFallback, fallbackMessage,
    scores, heard, asrError: recorder.micError ?? recorder.asrError, practiced, typingMode, toggleTypingMode,
    typedInput, setTypedInput, lineElsRef, startReading, exitPractice, toggleAuto, toggleRecMode,
    listenNow, handleRecButton, submitTyped, retryCurrentUnit, goNext, goPrev, finishNow,
  };
}
