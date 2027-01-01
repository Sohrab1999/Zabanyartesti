"use client";

import { useCallback, useState, type MutableRefObject } from "react";
import { requestAiExplanation, requestSimilarQuestion } from "./quiz-actions";
import type { Question, SimilarBonus } from "./types";

interface UseQuizAiArgs {
  current: Question | undefined;
  bookId: string | null;
  bookTitle: string;
  gradeLabel: string;
  index: number;
  aiAbortRef: MutableRefObject<AbortController | null>;
  bookRef: MutableRefObject<string | null>;
  indexRef: MutableRefObject<number>;
  roundSeqRef: MutableRefObject<number>;
}

export function useQuizAi({
  current,
  bookId,
  bookTitle,
  gradeLabel,
  index,
  aiAbortRef,
  bookRef,
  indexRef,
  roundSeqRef,
}: UseQuizAiArgs) {
  const [aiExplaining, setAiExplaining] = useState(false);
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [aiExplainFallback, setAiExplainFallback] = useState(false);
  const [bonus, setBonus] = useState<SimilarBonus | null>(null);
  const [bonusSelected, setBonusSelected] = useState<number | null>(null);
  const [bonusLoading, setBonusLoading] = useState(false);
  const [bonusRegen, setBonusRegen] = useState(0);

  const clearAiState = useCallback(() => {
    aiAbortRef.current?.abort();
    setAiExplaining(false);
    setAiExplanation(null);
    setAiExplainFallback(false);
    setBonusLoading(false);
    setBonus(null);
    setBonusSelected(null);
  }, [aiAbortRef]);

  async function askAiExplanation() {
    if (!current || aiExplaining) return;
    aiAbortRef.current?.abort();
    const ac = new AbortController();
    aiAbortRef.current = ac;
    const reqBook = bookId;
    const reqIdx = index;
    const reqRound = roundSeqRef.current;
    setAiExplaining(true);
    const res = await requestAiExplanation({
      question: current,
      bookId,
      bookTitle,
      gradeLabel,
      signal: ac.signal,
    });
    if (ac.signal.aborted || bookRef.current !== reqBook || indexRef.current !== reqIdx || roundSeqRef.current !== reqRound) return;
    if (res) {
      setAiExplanation(res.text);
      setAiExplainFallback(res.fallback);
    }
    setAiExplaining(false);
  }

  async function generateSimilar(fromBonus = false) {
    if (!current || bonusLoading) return;
    aiAbortRef.current?.abort();
    const ac = new AbortController();
    aiAbortRef.current = ac;
    const reqBook = bookId;
    const reqIdx = index;
    const reqRound = roundSeqRef.current;
    setBonusLoading(true);
    const q = await requestSimilarQuestion({
      source: fromBonus && bonus ? bonus : current,
      category: current.category,
      bookId,
      bookTitle,
      gradeLabel,
      signal: ac.signal,
    });
    if (ac.signal.aborted || bookRef.current !== reqBook || indexRef.current !== reqIdx || roundSeqRef.current !== reqRound) return;
    if (q) {
      setBonus(q);
      setBonusSelected(null);
      setBonusRegen((n) => n + 1);
    }
    setBonusLoading(false);
  }

  return {
    aiExplaining,
    aiExplanation,
    aiExplainFallback,
    bonus,
    setBonus,
    bonusSelected,
    setBonusSelected,
    bonusLoading,
    bonusRegen,
    clearAiState,
    askAiExplanation,
    generateSimilar,
  };
}
