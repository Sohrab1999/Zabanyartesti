"use client";

/**
 * سازگاری روبه‌عقب برای ایمپورت‌های `ContextSentenceItem` (یکپارچه‌شده با `InteractiveSentenceCard` در فاز ۲-۱).
 */

import type { ContextSentence } from "@/lib/word-in-context";
import { InteractiveSentenceCard } from "./interactive-sentence-card";

export function ContextSentenceItem({
  s,
  closest = false,
  onOpenSource,
}: {
  s: ContextSentence;
  closest?: boolean;
  onOpenSource?: (sentence: ContextSentence) => void;
}) {
  return <InteractiveSentenceCard sentence={s} closest={closest} onOpenSource={onOpenSource} />;
}
