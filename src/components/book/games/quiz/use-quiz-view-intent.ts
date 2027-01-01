"use client";

import { useEffect, useRef } from "react";
import { consumeViewIntent, useViewIntent } from "@/lib/view-intent";
import type { Mode, Phase } from "./types";

interface QuizViewIntentActions {
  phase: Phase;
  loading: boolean;
  starredQIds: string[];
  mistakeCount: number;
  setCategory: (cat: string) => void;
  startDaily: () => void;
  startWeekly: () => void;
  startPracticeRound: (ids: string[], nextMode?: Mode) => void;
  startQuiz: (nextMode?: Mode, categoryOverride?: string) => void;
}

/**
 * هوک اختصاصی مصرف `view-intent` در نمای آزمون تعاملی.
 * با زمان‌بندی کوتاه (setTimeout 0) در برابر double-mount حالت StrictMode ایمن است
 * تا درخواست اول هنگام پاک‌سازی آزمایشی React لغو نشود و Intent دقیقاً یک‌بار مصرف شود.
 */
export function useQuizViewIntent(actions: QuizViewIntentActions): void {
  const intent = useViewIntent();
  const actionsRef = useRef(actions);
  const handledNonceRef = useRef(0);

  useEffect(() => {
    actionsRef.current = actions;
  });

  useEffect(() => {
    if (!intent || intent.view !== "quiz") return;
    if (actions.phase !== "setup" || actions.loading) return;
    if (handledNonceRef.current === intent.nonce) return;

    const timer = setTimeout(() => {
      const consumed = consumeViewIntent("quiz");
      if (!consumed || handledNonceRef.current === consumed.nonce) return;
      handledNonceRef.current = consumed.nonce;

      const cur = actionsRef.current;
      if (cur.phase !== "setup" || cur.loading) return;

      if (consumed.action === "daily") {
        cur.startDaily();
      } else if (consumed.action === "weekly") {
        cur.startWeekly();
      } else if (consumed.action === "starred" && cur.starredQIds.length > 0) {
        cur.startPracticeRound(cur.starredQIds.slice(0, 60), "starred");
      } else if (consumed.action === "mistakes" && cur.mistakeCount > 0) {
        cur.startQuiz("review");
      } else if (consumed.action === "category") {
        const targetCat = consumed.category || "all";
        cur.setCategory(targetCat);
        cur.startQuiz("normal", targetCat);
      }
    }, 0);

    return () => clearTimeout(timer);
  }, [intent, actions.phase, actions.loading]);
}
