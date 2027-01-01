"use client";

import { useEffect } from "react";
import type { SrsGrade } from "@/lib/srs-engine";
import { isEditableTarget, type SessionPhase, type UnifiedStudyCard } from "./srs-session-engine";

export interface UseSrsCardKeysOptions {
  phase: SessionPhase;
  current: UnifiedStudyCard | undefined;
  flipped: boolean;
  index: number;
  queueLength: number;
  canUndo: boolean;
  onToggleFlip: () => void;
  onAnswer: (grade: SrsGrade) => void;
  onUndo: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSpeak?: (card: UnifiedStudyCard) => void;
  onToggleStar?: (card: UnifiedStudyCard) => void;
}

/**
 * میان‌برهای یکپارچهٔ صفحه‌کلید جلسهٔ مرور و فلش‌کارت با گارد کامل در برابر فوکوس ورودی‌ها:
 * `Space/Enter` چرخش · `1/2/3/4` نمره‌دهی · `S` تلفظ · `F` ستاره · `→/←` پیمایش · `Ctrl+Z` واگرد.
 */
export function useSrsCardKeys({
  phase,
  current,
  flipped,
  index,
  queueLength,
  canUndo,
  onToggleFlip,
  onAnswer,
  onUndo,
  onPrev,
  onNext,
  onSpeak,
  onToggleStar,
}: UseSrsCardKeysOptions): void {
  useEffect(() => {
    if (phase !== "playing" || !current) return;
    const activeCard = current;
    function onKey(e: KeyboardEvent) {
      if (isEditableTarget(e.target)) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        if (canUndo) {
          e.preventDefault();
          onUndo();
        }
        return;
      }
      if (e.code === "Space" || e.key === "Enter") {
        e.preventDefault();
        onToggleFlip();
      } else if (e.key === "s" || e.key === "S" || e.key === "س") {
        e.preventDefault();
        onSpeak?.(activeCard);
      } else if ((e.key === "f" || e.key === "F" || e.key === "ب") && activeCard.kind === "word") {
        e.preventDefault();
        onToggleStar?.(activeCard);
      } else if (e.key === "ArrowRight" && index > 0) {
        e.preventDefault();
        onPrev();
      } else if (e.key === "ArrowLeft" && index + 1 < queueLength) {
        e.preventDefault();
        onNext();
      } else if (!flipped && ["1", "۱", "n", "ن", "2", "۲", "h", "3", "۳", "4", "۴", "y", "ی"].includes(e.key)) {
        e.preventDefault();
        onToggleFlip();
      } else if (flipped && ["1", "۱", "n", "ن"].includes(e.key)) {
        onAnswer(0);
      } else if (flipped && ["2", "۲", "h"].includes(e.key)) {
        onAnswer(1);
      } else if (flipped && ["3", "۳", "4", "۴", "y", "ی"].includes(e.key)) {
        onAnswer(2);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [canUndo, current, flipped, index, onAnswer, onNext, onPrev, onSpeak, onToggleFlip, onToggleStar, onUndo, phase, queueLength]);
}
