"use client";

// ─── همگام‌سازی Debounced (300ms) پیش‌نویس جدول و توقف پارس savedDraft حین بازی (PERF-002) ───

import { useCallback, useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import type { CrosswordPuzzle } from "./generator";
import {
  buildDraftCells,
  DRAFT_VERSION,
  parseDraft,
  readDraftRawForBook,
  saveDraft,
  subscribeDraft,
  type CrosswordDraft,
  type MissedWord,
} from "./draft";
import { createDraftSaveScheduler, DRAFT_DEBOUNCE_MS } from "./draft-debounce";
import type { Phase } from "./types";

interface UseCrosswordDraftSyncArgs {
  bid: string;
  scopedBookId: string;
  phase: Phase;
  puzzle: CrosswordPuzzle | null;
  lesson: number;
  wordCount: number;
  inputs: Record<string, string>;
  solved: Set<number>;
  hints: number;
  getSecs: () => number;
  dailySeed: string | null;
  wrongChecked: number;
  missedWords: MissedWord[];
  hintedWords: string[];
}

const NOOP_UNSUBSCRIBE = () => {};
const NOOP_SUBSCRIBE = () => NOOP_UNSUBSCRIBE;

export function useCrosswordDraftSync({
  bid, scopedBookId, phase, puzzle, lesson, wordCount, inputs,
  solved, hints, getSecs, dailySeed, wrongChecked, missedWords, hintedWords,
}: UseCrosswordDraftSyncArgs): {
  savedDraft: CrosswordDraft | null;
  flushDraftRef: React.MutableRefObject<() => void>;
} {
  const isPlaying = phase === "playing";
  const subscribe = useCallback(
    (cb: () => void) => (isPlaying ? NOOP_UNSUBSCRIBE : subscribeDraft(cb)),
    [isPlaying],
  );
  const getBookDraftRaw = useCallback(
    () => (isPlaying ? null : readDraftRawForBook(bid)),
    [bid, isPlaying],
  );
  const rawDraft = useSyncExternalStore(
    isPlaying ? NOOP_SUBSCRIBE : subscribe,
    getBookDraftRaw,
    () => null,
  );
  const savedDraft = useMemo(() => {
    if (isPlaying || !rawDraft) return null;
    const d = parseDraft(rawDraft);
    return d && d.bookId === bid ? d : null;
  }, [isPlaying, rawDraft, bid]);

  const schedulerRef = useRef(
    createDraftSaveScheduler<CrosswordDraft>({
      delayMs: DRAFT_DEBOUNCE_MS,
      onSave: saveDraft,
    }),
  );

  const buildDraftPayload = useCallback((): CrosswordDraft | null => {
    if (scopedBookId !== bid || !isPlaying || !puzzle || solved.size >= puzzle.placements.length) {
      return null;
    }
    return {
      version: DRAFT_VERSION,
      bookId: bid,
      lesson,
      wordCount,
      cells: buildDraftCells(inputs),
      savedAt: Date.now(),
      puzzle,
      solved: Array.from(solved),
      hints,
      secs: getSecs(),
      dailySeed,
      wrongChecked,
      missedWords,
      hintedWords,
    };
  }, [
    scopedBookId, isPlaying, puzzle, inputs, solved, hints, bid, lesson,
    wordCount, getSecs, dailySeed, wrongChecked, missedWords, hintedWords,
  ]);

  const flushDraft = useCallback(() => {
    const payload = buildDraftPayload();
    if (payload) {
      schedulerRef.current.flush(payload);
    } else {
      schedulerRef.current.cancel();
    }
  }, [buildDraftPayload]);

  const flushDraftRef = useRef(flushDraft);
  useEffect(() => {
    flushDraftRef.current = flushDraft;
    const payload = buildDraftPayload();
    if (payload) {
      schedulerRef.current.schedule(payload);
    } else {
      schedulerRef.current.cancel();
    }
  }, [buildDraftPayload, flushDraft]);

  useEffect(() => {
    const scheduler = schedulerRef.current;
    const onHide = () => { if (document.visibilityState === "hidden") flushDraftRef.current(); };
    const onPageHide = () => flushDraftRef.current();
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", onPageHide);
      scheduler.cancel();
    };
  }, []);

  return { savedDraft, flushDraftRef };
}
