"use client";

import { useCallback, useEffect, useState } from "react";
import type { ChapterMeta } from "@/data/types";

export type ChapterStepId = "vocab" | "conv" | "reading" | "grammar" | "quiz";

export interface ChapterStepMeta {
  id: ChapterStepId;
  label: string;
}

export interface ChapterProgressState {
  lastChapterId: number | null;
  completedSteps: Record<number, ChapterStepId[]>;
}

const STORAGE_PREFIX = "vision.chapter.progress.v1";
const CHANGE_EVENT = "vision:chapter-progress-changed";
const VALID_STEPS = new Set<ChapterStepId>(["vocab", "conv", "reading", "grammar", "quiz"]);

export const DEFAULT_CHAPTER_PROGRESS_STATE: ChapterProgressState = {
  lastChapterId: null,
  completedSteps: {},
};

export function normalizeChapterProgressState(raw: unknown): ChapterProgressState {
  if (!raw || typeof raw !== "object") return { lastChapterId: null, completedSteps: {} };
  const obj = raw as Record<string, unknown>;
  const lastChapterId =
    typeof obj.lastChapterId === "number" && Number.isFinite(obj.lastChapterId)
      ? obj.lastChapterId
      : null;

  const completedSteps: Record<number, ChapterStepId[]> = {};
  if (obj.completedSteps && typeof obj.completedSteps === "object") {
    for (const [key, val] of Object.entries(obj.completedSteps as Record<string, unknown>)) {
      const chId = Number(key);
      if (!Number.isFinite(chId) || !Array.isArray(val)) continue;
      const validList = Array.from(
        new Set(
          val.filter((item): item is ChapterStepId => typeof item === "string" && VALID_STEPS.has(item as ChapterStepId)),
        ),
      );
      if (validList.length > 0) completedSteps[chId] = validList;
    }
  }
  return { lastChapterId, completedSteps };
}

export function getOrderedChapterSteps(opts: {
  hasConversations: boolean;
  hasGrammar: boolean;
  hasQuiz: boolean;
  hasReadings?: boolean;
}): ChapterStepMeta[] {
  const steps: ChapterStepMeta[] = [{ id: "vocab", label: "واژگان" }];
  if (opts.hasConversations) steps.push({ id: "conv", label: "مکالمه" });
  if (opts.hasReadings !== false) steps.push({ id: "reading", label: "ریدینگ" });
  if (opts.hasGrammar) steps.push({ id: "grammar", label: "گرامر" });
  if (opts.hasQuiz) steps.push({ id: "quiz", label: "تمرین" });
  return steps;
}

export function computeChapterStepCompletion(
  chapterId: number,
  completedSteps: Record<number, readonly string[]>,
  validStepIds: readonly string[],
): { doneCount: number; totalCount: number; pct: number } {
  const totalCount = validStepIds.length;
  if (totalCount === 0) return { doneCount: 0, totalCount: 0, pct: 0 };
  const doneSet = new Set(completedSteps[chapterId] ?? []);
  let doneCount = 0;
  for (const id of validStepIds) {
    if (doneSet.has(id)) doneCount++;
  }
  return { doneCount, totalCount, pct: Math.round((doneCount / totalCount) * 100) };
}

export function findNextChapterStep(
  orderedSteps: readonly ChapterStepMeta[],
  currentTab: string,
): ChapterStepMeta | null {
  if (orderedSteps.length === 0) return null;
  if (currentTab === "intro") return orderedSteps[0] ?? null;
  const idx = orderedSteps.findIndex((s) => s.id === currentTab);
  if (idx === -1) return orderedSteps[0] ?? null;
  return orderedSteps[idx + 1] ?? null;
}

export function findAdjacentChapters(
  chapters: readonly ChapterMeta[],
  currentId: number,
): { prev: ChapterMeta | null; next: ChapterMeta | null } {
  const idx = chapters.findIndex((c) => c.id === currentId);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? (chapters[idx - 1] ?? null) : null,
    next: idx < chapters.length - 1 ? (chapters[idx + 1] ?? null) : null,
  };
}

export function toggleStepInChapterMap(
  completedSteps: Record<number, ChapterStepId[]>,
  chapterId: number,
  stepId: ChapterStepId,
  forceDone?: boolean,
): Record<number, ChapterStepId[]> {
  if (!VALID_STEPS.has(stepId)) return completedSteps;
  const current = completedSteps[chapterId] ?? [];
  const exists = current.includes(stepId);
  const shouldBeDone = forceDone !== undefined ? forceDone : !exists;
  if (shouldBeDone === exists) return completedSteps;
  const nextList = shouldBeDone ? [...current, stepId] : current.filter((id) => id !== stepId);
  return { ...completedSteps, [chapterId]: nextList };
}

function getStorageKey(bookId: string | null): string {
  return `${STORAGE_PREFIX}.${bookId || "default"}`;
}

export function loadChapterProgressState(bookId: string | null): ChapterProgressState {
  if (typeof window === "undefined") return DEFAULT_CHAPTER_PROGRESS_STATE;
  try {
    const raw = window.localStorage.getItem(getStorageKey(bookId));
    return raw ? normalizeChapterProgressState(JSON.parse(raw)) : DEFAULT_CHAPTER_PROGRESS_STATE;
  } catch {
    return DEFAULT_CHAPTER_PROGRESS_STATE;
  }
}

export function saveChapterProgressState(bookId: string | null, state: ChapterProgressState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(getStorageKey(bookId), JSON.stringify(state));
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { bookId } }));
  } catch { /* ignore */ }
}

export function useChapterProgress(bookId: string | null) {
  const [scopedBookId, setScopedBookId] = useState<string | null>(bookId);
  const [state, setState] = useState<ChapterProgressState>(() => loadChapterProgressState(bookId));

  if (scopedBookId !== bookId) {
    setScopedBookId(bookId);
    setState(loadChapterProgressState(bookId));
  }

  useEffect(() => {
    const handleSync = () => setState(loadChapterProgressState(bookId));
    window.addEventListener(CHANGE_EVENT, handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.removeEventListener(CHANGE_EVENT, handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, [bookId]);

  const recordVisitedChapter = useCallback((chapterId: number) => {
    const current = loadChapterProgressState(bookId);
    if (current.lastChapterId === chapterId) return;
    const next = { ...current, lastChapterId: chapterId };
    setState(next);
    saveChapterProgressState(bookId, next);
  }, [bookId]);

  const toggleChapterStepDone = useCallback((chapterId: number, stepId: ChapterStepId) => {
    const current = loadChapterProgressState(bookId);
    const next = {
      lastChapterId: chapterId,
      completedSteps: toggleStepInChapterMap(current.completedSteps, chapterId, stepId),
    };
    setState(next);
    saveChapterProgressState(bookId, next);
  }, [bookId]);

  const markChapterStepDone = useCallback((chapterId: number, stepId: ChapterStepId) => {
    const current = loadChapterProgressState(bookId);
    const next = {
      lastChapterId: chapterId,
      completedSteps: toggleStepInChapterMap(current.completedSteps, chapterId, stepId, true),
    };
    setState(next);
    saveChapterProgressState(bookId, next);
  }, [bookId]);

  return { state, recordVisitedChapter, toggleChapterStepDone, markChapterStepDone };
}
