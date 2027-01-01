"use client";

import { useCallback } from "react";
import type { ExerciseSelfGrade } from "./texts-prefs";
import { clampExerciseDraft, EMPTY_EXERCISE_ENTRY } from "./texts-state-model";
import { textsStudioStore, updateReadingExerciseEntry } from "./texts-studio-store";

export function useReadingExerciseState(readingId: string) {
  const state = textsStudioStore.useValue();
  const entry = state.exerciseByReadingId[readingId] ?? EMPTY_EXERCISE_ENTRY;

  const setDraft = useCallback(
    (idx: number, rawValue: string) => {
      const value = clampExerciseDraft(rawValue);
      updateReadingExerciseEntry(readingId, (prev) => {
        const nextDrafts = { ...prev.drafts };
        if (value.length === 0) delete nextDrafts[idx];
        else nextDrafts[idx] = value;
        return { ...prev, drafts: nextDrafts };
      });
    },
    [readingId],
  );

  const setGrade = useCallback(
    (idx: number, grade: ExerciseSelfGrade) => {
      updateReadingExerciseEntry(readingId, (prev) => {
        const nextGrades = { ...prev.grades };
        if (nextGrades[idx] === grade) delete nextGrades[idx];
        else nextGrades[idx] = grade;
        return { ...prev, grades: nextGrades };
      });
    },
    [readingId],
  );

  const toggleOpen = useCallback(
    (idx: number, forceOpen?: boolean) => {
      updateReadingExerciseEntry(readingId, (prev) => {
        const nextOpen = { ...prev.openMap };
        const shouldOpen = forceOpen !== undefined ? forceOpen : !nextOpen[idx];
        if (shouldOpen) nextOpen[idx] = true;
        else delete nextOpen[idx];
        return { ...prev, openMap: nextOpen };
      });
    },
    [readingId],
  );

  const setAllOpen = useCallback(
    (itemCount: number, open: boolean) => {
      updateReadingExerciseEntry(readingId, (prev) => {
        if (!open) return { ...prev, openMap: {} };
        const nextOpen: Record<number, boolean> = {};
        for (let i = 0; i < itemCount; i++) nextOpen[i] = true;
        return { ...prev, openMap: nextOpen };
      });
    },
    [readingId],
  );

  const clearDrafts = useCallback(() => {
    updateReadingExerciseEntry(readingId, (prev) => ({ ...prev, drafts: {} }));
  }, [readingId]);

  return { entry, setDraft, setGrade, toggleOpen, setAllOpen, clearDrafts };
}
