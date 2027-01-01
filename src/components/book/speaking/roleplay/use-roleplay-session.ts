"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useBook } from "@/lib/book-context";
import { similarityScore } from "@/lib/similarity";
import { speak, stopSpeaking } from "@/lib/speak";
import { notifyActivity } from "@/lib/gamification";
import { saveAttempt } from "@/components/book/games/shared";
import type { Conversation, ConversationLine } from "@/data/types";
import { useSpeakingRecorder } from "../use-speaking-recorder";
import { markSpeakingScenarioDone } from "../speaking-prefs-store";
import {
  EMPTY_ROLEPLAY_RESULTS, emptyRoleplayState, isRoleUserLine, onceEnd,
  summarizeRoleplayResults, withRoleplayLineResult,
  type AnswerMode, type LineResult, type Phase, type Role, type RoleplayScopedState,
} from "./roleplay-engine";

export function useRoleplaySession(speed: number) {
  const { bookId } = useBook();
  const [scoped, setScoped] = useState<RoleplayScopedState>(() => emptyRoleplayState(bookId));

  const isSameBook = scoped.bookId === bookId;
  const phase: Phase = isSameBook ? scoped.phase : "pick";
  const conversation = isSameBook ? scoped.conversation : null;
  const role: Role = isSameBook ? scoped.role : "A", turn = isSameBook ? scoped.turn : 0;
  const results = isSameBook ? scoped.results : EMPTY_ROLEPLAY_RESULTS;
  const speakingIdx = isSameBook ? scoped.speakingIdx : null;
  const answerMode: AnswerMode = isSameBook ? scoped.answerMode : "speak";
  const typedInput = isSameBook ? scoped.typedInput : "";

  const baseState = useCallback((p: RoleplayScopedState) => (p.bookId === bookId ? p : emptyRoleplayState(bookId)), [bookId]);
  const patch = useCallback((fn: (b: RoleplayScopedState) => RoleplayScopedState) => setScoped((p) => fn(baseState(p))), [baseState]);
  const setPhase = useCallback((next: Phase) => patch((b) => ({ ...b, phase: next })), [patch]);
  const setAnswerMode = useCallback((next: AnswerMode) => patch((b) => ({ ...b, answerMode: next })), [patch]);
  const setTypedInput = useCallback((next: string) => patch((b) => ({ ...b, typedInput: next })), [patch]);

  const turnRef = useRef(0), roleRef = useRef<Role>("A"), chainRef = useRef(0), aliveRef = useRef(true), startedAtRef = useRef(0);
  const convRef = useRef<Conversation | null>(conversation), resultsRef = useRef<(LineResult | null)[]>(results);
  const lines: ConversationLine[] = conversation?.lines ?? [];
  const advanceRef = useRef<() => void>(() => {}), speakLineRef = useRef<(i: number, t: number) => void>(() => {});
  const finishRef = useRef<() => void>(() => {});

  const recorder = useSpeakingRecorder({
    bookId,
    onUnsupported: () => { toast.info("مرورگرت از ضبط صدا پشتیبانی نمی‌کند — به‌جای گفتن، تایپ کن"); setAnswerMode("type"); },
    onResult: (res) => {
      if (!aliveRef.current || !res.ok || !res.text?.trim()) return;
      const idx = turnRef.current, line = convRef.current?.lines[idx];
      if (!line) return;
      const said = res.text.trim(), score = similarityScore(line.en, said);
      const entry: LineResult = { score, heard: said, isFallback: Boolean(res.isFallback), fallbackMessage: res.fallbackMessage ?? null };
      patch((b) => { const next = withRoleplayLineResult(b.results, idx, entry); resultsRef.current = next; return { ...b, results: next }; });
    },
  });

  const cancelRef = useRef(recorder.cancel);
  const clearBufRef = useRef(() => { recorder.clearAudio(); recorder.clearErrors(); });
  useEffect(() => {
    convRef.current = conversation; resultsRef.current = results;
    cancelRef.current = recorder.cancel;
    clearBufRef.current = () => { recorder.clearAudio(); recorder.clearErrors(); };
  });

  const isUserLineIdx = useCallback((i: number) => isRoleUserLine(roleRef.current, i), []);
  const resetActiveMedia = useCallback(() => { stopSpeaking(); cancelRef.current(); }, []);

  const finish = useCallback(() => {
    chainRef.current += 1; resetActiveMedia(); notifyActivity();
    const cv = convRef.current;
    if (cv) {
      const summary = summarizeRoleplayResults(cv.lines.length, roleRef.current, resultsRef.current);
      markSpeakingScenarioDone(bookId, "roleplay", cv.id, summary.avg ?? undefined);
      if (bookId && !summary.isListen && summary.scoredCount > 0) {
        const duration = Math.max(1, Math.round((Date.now() - (startedAtRef.current || Date.now())) / 1000));
        saveAttempt(bookId, "speaking", {
          lesson: cv.lesson, total: Math.max(summary.userLineCount, summary.scoredCount),
          correct: summary.greatCount + summary.goodCount, duration,
          detail: { mode: "roleplay", id: cv.id, avg: summary.avg },
        });
      }
    }
    patch((b) => ({ ...b, speakingIdx: null, phase: "done" }));
  }, [bookId, patch, resetActiveMedia]);

  const advanceTurn = useCallback(() => {
    const next = turnRef.current + 1;
    clearBufRef.current();
    if (next >= lines.length) { finishRef.current(); return; }
    turnRef.current = next;
    patch((b) => ({ ...b, turn: next, typedInput: "" }));
    speakLineRef.current(next, chainRef.current);
  }, [lines.length, patch]);

  const speakLine = useCallback((i: number, token: number) => {
    const line = lines[i];
    if (!line) { finishRef.current(); return; }
    if (isUserLineIdx(i)) return;
    patch((b) => ({ ...b, speakingIdx: i }));
    speak(line.en, {
      speed,
      onEnd: onceEnd(() => {
        if (token !== chainRef.current || !aliveRef.current) return;
        patch((b) => ({ ...b, speakingIdx: null }));
        advanceRef.current();
      }),
    });
  }, [isUserLineIdx, lines, patch, speed]);

  useEffect(() => { advanceRef.current = advanceTurn; speakLineRef.current = speakLine; finishRef.current = finish; });
  useEffect(() => {
    aliveRef.current = true;
    return () => { aliveRef.current = false; turnRef.current = 0; chainRef.current += 1; resetActiveMedia(); };
  }, [bookId, resetActiveMedia]);

  const openConversation = useCallback((c: Conversation) => patch((b) => ({ ...b, conversation: c, phase: "role" })), [patch]);
  const backToPick = useCallback(() => { clearBufRef.current(); patch((b) => ({ ...b, conversation: null, phase: "pick" })); }, [patch]);

  const startWith = useCallback((r: Role) => {
    if (!conversation) return;
    chainRef.current += 1; resetActiveMedia(); clearBufRef.current();
    roleRef.current = r; turnRef.current = 0; convRef.current = conversation; startedAtRef.current = Date.now();
    const empty = conversation.lines.map(() => null);
    resultsRef.current = empty;
    setScoped({ bookId, phase: "play", conversation, role: r, turn: 0, results: empty, speakingIdx: null, answerMode: "speak", typedInput: "" });
    speakLineRef.current(0, chainRef.current);
  }, [bookId, conversation, resetActiveMedia]);

  const exitSession = useCallback(() => {
    chainRef.current += 1; resetActiveMedia(); clearBufRef.current();
    patch((b) => ({ ...b, speakingIdx: null, conversation: null, phase: "pick" }));
  }, [patch, resetActiveMedia]);

  const skipLine = useCallback(() => {
    chainRef.current += 1; resetActiveMedia();
    patch((b) => ({ ...b, speakingIdx: null }));
    advanceTurn();
  }, [advanceTurn, patch, resetActiveMedia]);

  const replayLine = useCallback((i: number) => {
    const line = lines[i];
    if (!line) return;
    const token = ++chainRef.current;
    patch((b) => ({ ...b, speakingIdx: i }));
    speak(line.en, {
      speed,
      onEnd: onceEnd(() => {
        if (token !== chainRef.current || !aliveRef.current) return;
        patch((b) => ({ ...b, speakingIdx: null }));
        if (i === turnRef.current && !isUserLineIdx(i)) advanceRef.current();
      }),
    });
  }, [isUserLineIdx, lines, patch, speed]);

  const handleMic = useCallback(async () => {
    const line = lines[turnRef.current];
    if (!line || recorder.phase === "processing") return;
    await recorder.toggle(line.en);
  }, [lines, recorder]);

  const stopAndScore = useCallback(async () => { await recorder.stop(); }, [recorder]);

  const retryCurrentLine = useCallback(() => {
    const idx = turnRef.current;
    resetActiveMedia(); clearBufRef.current();
    patch((b) => { const next = withRoleplayLineResult(b.results, idx, null); resultsRef.current = next; return { ...b, results: next, typedInput: "" }; });
  }, [patch, resetActiveMedia]);

  const submitTyped = useCallback(() => {
    const line = lines[turnRef.current], text = typedInput.trim();
    if (!line || !text) return;
    const idx = turnRef.current, score = similarityScore(line.en, text);
    clearBufRef.current();
    patch((b) => { const next = withRoleplayLineResult(b.results, idx, { score, heard: text }); resultsRef.current = next; return { ...b, results: next, typedInput: "" }; });
  }, [lines, patch, typedInput]);

  return {
    phase, setPhase, conversation, role, turn, results, speakingIdx,
    recState: recorder.phase, elapsed: recorder.elapsed, maxSeconds: recorder.maxSeconds,
    audioBlobUrl: recorder.audioBlobUrl, isFallback: recorder.isFallback,
    asrError: recorder.micError ?? recorder.asrError, answerMode, setAnswerMode, typedInput, setTypedInput,
    openConversation, backToPick, startWith, exitSession, skipLine, replayLine,
    handleMic, stopAndScore, retryCurrentLine, submitTyped, advanceTurn,
  };
}
