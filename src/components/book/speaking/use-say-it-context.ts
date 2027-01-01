"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { BookId } from "@/data/books/types";
import type { VocabEntry } from "@/data/types";
import { useSRSData } from "@/lib/srs-store";
import {
  hasValidFa,
  lookupSentencesWithStatus,
  type ContextSentence,
} from "@/lib/word-in-context";
import { isSrsDueWord, normalizeWordKey } from "./speaking-prefs";

/** استخراج مجموعهٔ واژگان سررسید امروز (`SRS`) برای فیلتر «مرور امروز» */
export function useDueSrsWords(lessonPool: VocabEntry[]) {
  const srsData = useSRSData();

  const dueWordKeys = useMemo(() => {
    const now = Date.now();
    const keys = new Set<string>();
    for (const [k, item] of Object.entries(srsData)) {
      if (isSrsDueWord(item, now)) keys.add(normalizeWordKey(k));
    }
    return keys;
  }, [srsData]);

  const dueCountInLesson = useMemo(
    () => lessonPool.filter((w) => dueWordKeys.has(normalizeWordKey(w.word))).length,
    [lessonPool, dueWordKeys],
  );

  return { dueWordKeys, dueCountInLesson };
}

/** یافتن جملهٔ واقعی دوزبانه از متن کتاب (`word-in-context.ts`) برای واژهٔ فعال */
export function useBookContextSentence(bookId: BookId | null, word: string | undefined): ContextSentence | null {
  const [resolved, setResolved] = useState<{ key: string; sentence: ContextSentence | null }>({
    key: "",
    sentence: null,
  });

  const lookupKey = bookId && word ? `${bookId}::${normalizeWordKey(word)}` : "";

  useEffect(() => {
    if (!bookId || !word || !lookupKey) return;
    let cancelled = false;
    void lookupSentencesWithStatus(bookId, word, { includeWave2: false, limit: 3 })
      .then((res) => {
        if (cancelled) return;
        const best = res.sentences.find((s) => hasValidFa(s.fa)) ?? res.sentences[0] ?? null;
        setResolved({ key: lookupKey, sentence: best });
      })
      .catch(() => {
        if (!cancelled) setResolved({ key: lookupKey, sentence: null });
      });
    return () => { cancelled = true; };
  }, [bookId, word, lookupKey]);

  return resolved.key === lookupKey ? resolved.sentence : null;
}

/** ترکیب جملهٔ واقعی کتاب با مثال واژه‌نامه تا در حالت جمله، ترجمهٔ فارسی خود جمله نمایش داده شود */
export function resolveSayItSentence(
  current: VocabEntry | undefined,
  contextSentence: ContextSentence | null,
): { sentenceEn: string; sentenceFa: string } {
  const hasBookBilingual = Boolean(contextSentence?.en?.trim() && hasValidFa(contextSentence.fa));
  const sentenceEn = hasBookBilingual
    ? contextSentence!.en.trim()
    : current?.example?.trim() || contextSentence?.en?.trim() || "";
  const sentenceFa = hasBookBilingual
    ? contextSentence!.fa.trim()
    : contextSentence?.fa && hasValidFa(contextSentence.fa)
      ? contextSentence.fa.trim()
      : current?.meaning ?? "";
  return { sentenceEn, sentenceFa };
}

/**
 * میان‌برهای صفحه‌کلید دسکتاپ برای `SayIt` با محافظت کامل در برابر فوکوس روی فیلدهای متنی:
 * `Space` ضبط/توقف · `S` پخش الگو · `ArrowLeft` واژهٔ بعدی · `ArrowRight` واژهٔ قبلی
 */
export function useSayItKeyboardShortcuts(handlers: {
  enabled: boolean;
  onMic: () => void;
  onSpeak: () => void;
  onNext: () => void;
  onPrev: () => void;
}) {
  const ref = useRef(handlers);
  useEffect(() => { ref.current = handlers; });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (!ref.current.enabled || e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target?.isContentEditable) return;

      if (e.code === "Space") { e.preventDefault(); ref.current.onMic(); }
      else if (e.key === "s" || e.key === "S") { e.preventDefault(); ref.current.onSpeak(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); ref.current.onNext(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); ref.current.onPrev(); }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}
