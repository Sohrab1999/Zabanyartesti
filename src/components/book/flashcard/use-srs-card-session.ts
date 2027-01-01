"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { stopSpeaking } from "@/lib/speak";
import type { SrsGrade } from "@/lib/srs-engine";
import { bumpTodayReview, gradeSrs, readSrsItems, restoreSrsState, type SrsItem } from "@/lib/srs-store";
import type { GradesByIndex } from "./flashcard-session";
import {
  scheduleRequeueCard,
  summarizeSessionOutcome,
  type SessionOutcome,
  type SessionPhase,
  type UndoSnapshot,
  type UnifiedStudyCard,
} from "./srs-session-engine";
import { useSrsCardKeys } from "./use-srs-card-keys";

const EMPTY_QUEUE: UnifiedStudyCard[] = [];
const EMPTY_GRADES: GradesByIndex = {};
const EMPTY_KEYS: string[] = [];

export interface UseSrsCardSessionOptions {
  bookId: string | null;
  enableRequeue?: boolean;
  bumpDailyReview?: boolean;
  onCardGraded?: (card: UnifiedStudyCard, grade: SrsGrade, isFirstForCard: boolean) => void;
  onComplete?: (outcome: SessionOutcome, elapsedMs: number) => void;
  onSpeak?: (card: UnifiedStudyCard) => void;
  onToggleStar?: (card: UnifiedStudyCard) => void;
}

interface SessionState {
  bookId: string | null;
  phase: SessionPhase;
  queue: UnifiedStudyCard[];
  index: number;
  flipped: boolean;
  grades: GradesByIndex;
  gradedKeys: string[];
  elapsedMs: number;
  lastUndo: UndoSnapshot | null;
}

const INITIAL_STATE: SessionState = {
  bookId: null, phase: "setup", queue: EMPTY_QUEUE, index: 0, flipped: false,
  grades: EMPTY_GRADES, gradedKeys: EMPTY_KEYS, elapsedMs: 0, lastUndo: null,
};

export function useSrsCardSession({
  bookId, enableRequeue = true, bumpDailyReview = true, onCardGraded, onComplete, onSpeak, onToggleStar,
}: UseSrsCardSessionOptions) {
  const [state, setState] = useState<SessionState>(() => ({ ...INITIAL_STATE, bookId }));
  const [snapshotNow, setSnapshotNow] = useState(() => Date.now());
  const startedAtRef = useRef(0);
  const preSessionSrsRef = useRef<Map<string, SrsItem | undefined>>(new Map());
  const requeuedIndicesRef = useRef<Set<number>>(new Set());

  const isSameBook = state.bookId === bookId;
  const phase: SessionPhase = isSameBook ? state.phase : "setup";
  const queue = isSameBook ? state.queue : EMPTY_QUEUE;
  const index = isSameBook ? state.index : 0;
  const flipped = isSameBook ? state.flipped : false;
  const grades = isSameBook ? state.grades : EMPTY_GRADES;
  const gradedKeys = isSameBook ? state.gradedKeys : EMPTY_KEYS;
  const elapsedMs = isSameBook ? state.elapsedMs : 0;
  const lastUndo = isSameBook ? state.lastUndo : null;
  const current = queue[index];
  const canUndo = Boolean(lastUndo) && phase === "playing";
  const outcome = useMemo(() => summarizeSessionOutcome(queue, grades), [queue, grades]);

  useEffect(() => () => stopSpeaking(), [bookId]);

  const beginSession = useCallback((cards: UnifiedStudyCard[]) => {
    if (cards.length === 0) return;
    stopSpeaking();
    const nowMs = Date.now();
    startedAtRef.current = nowMs;
    preSessionSrsRef.current = new Map();
    requeuedIndicesRef.current = new Set();
    setSnapshotNow(nowMs);
    setState({
      bookId, phase: "playing", queue: [...cards], index: 0, flipped: false,
      grades: EMPTY_GRADES, gradedKeys: EMPTY_KEYS, elapsedMs: 0, lastUndo: null,
    });
  }, [bookId]);

  const exitToSetup = useCallback(() => {
    stopSpeaking();
    setSnapshotNow(Date.now());
    preSessionSrsRef.current = new Map();
    requeuedIndicesRef.current = new Set();
    setState({ ...INITIAL_STATE, bookId });
  }, [bookId]);

  const toggleFlip = useCallback(() => {
    setState((p) => (p.bookId === bookId && p.phase === "playing" ? { ...p, flipped: !p.flipped } : p));
  }, [bookId]);

  const goPrev = useCallback(() => {
    setState((p) => (p.bookId === bookId && p.phase === "playing" && p.index > 0 ? { ...p, index: p.index - 1, flipped: false } : p));
  }, [bookId]);

  const goNext = useCallback(() => {
    setState((p) => (p.bookId === bookId && p.phase === "playing" && p.index + 1 < p.queue.length ? { ...p, index: p.index + 1, flipped: false } : p));
  }, [bookId]);

  const answer = useCallback((grade: SrsGrade) => {
    const card = queue[index];
    if (!card || !isSameBook || phase !== "playing") return;
    const nowMs = Date.now();
    setSnapshotNow(nowMs);

    const prevSrsItem = readSrsItems()[card.key];
    const wasFirstGrade = !gradedKeys.includes(card.key);
    const alreadyGradedAtSlot = grades[index] !== undefined;

    if (!card.isRequeue) {
      if (!preSessionSrsRef.current.has(card.key)) preSessionSrsRef.current.set(card.key, prevSrsItem);
      if (alreadyGradedAtSlot) restoreSrsState(card.key, preSessionSrsRef.current.get(card.key));
    }
    gradeSrs(card.key, grade);
    if (bumpDailyReview && wasFirstGrade) bumpTodayReview(card.isNewCard ? 1 : 0);
    onCardGraded?.(card, grade, wasFirstGrade);

    let nextQueue = queue;
    if (enableRequeue && grade === 0 && !requeuedIndicesRef.current.has(index)) {
      const res = scheduleRequeueCard(queue, index, card, grade);
      if (res.requeued) {
        requeuedIndicesRef.current.add(index);
        nextQueue = res.queue;
      }
    }

    const nextGrades: GradesByIndex = { ...grades, [index]: grade };
    const nextGradedKeys = wasFirstGrade ? [...gradedKeys, card.key] : gradedKeys;
    const undoSnap: UndoSnapshot = {
      cardKey: card.key, prevSrsItem, prevIndex: index,
      prevGrades: grades, prevQueue: queue, wasFirstGrade, prevGradedKeys: gradedKeys,
    };

    if (index + 1 >= nextQueue.length) {
      const durMs = Math.max(0, nowMs - (startedAtRef.current || nowMs));
      onComplete?.(summarizeSessionOutcome(nextQueue, nextGrades), durMs);
      setState((p) => ({
        ...p, bookId, queue: nextQueue, grades: nextGrades, gradedKeys: nextGradedKeys,
        elapsedMs: durMs, phase: "done", lastUndo: undoSnap,
      }));
    } else {
      setState((p) => ({
        ...p, bookId, queue: nextQueue, grades: nextGrades, gradedKeys: nextGradedKeys,
        index: index + 1, flipped: false, lastUndo: undoSnap,
      }));
    }
  }, [bookId, bumpDailyReview, enableRequeue, gradedKeys, grades, index, isSameBook, onCardGraded, onComplete, phase, queue]);

  const undoLastGrade = useCallback(() => {
    if (!lastUndo || !isSameBook || phase !== "playing") return false;
    restoreSrsState(lastUndo.cardKey, lastUndo.prevSrsItem);
    requeuedIndicesRef.current.delete(lastUndo.prevIndex);
    setSnapshotNow(Date.now());
    setState((p) => ({
      ...p, bookId, queue: lastUndo.prevQueue, index: lastUndo.prevIndex, flipped: true,
      grades: lastUndo.prevGrades, gradedKeys: lastUndo.prevGradedKeys, lastUndo: null,
    }));
    return true;
  }, [bookId, isSameBook, lastUndo, phase]);

  useSrsCardKeys({
    phase, current, flipped, index, queueLength: queue.length, canUndo,
    onToggleFlip: toggleFlip, onAnswer: answer, onUndo: undoLastGrade,
    onPrev: goPrev, onNext: goNext, onSpeak, onToggleStar,
  });

  return {
    phase, queue, index, current, flipped, grades, elapsedMs, snapshotNow, outcome, canUndo,
    beginSession, exitToSetup, toggleFlip, goPrev, goNext, answer, undoLastGrade,
  };
}
