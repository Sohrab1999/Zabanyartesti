"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { SentenceCheckPayload } from "@/lib/sentence-checker";
import { isAiFallbackResponse } from "../ai/ai-pipeline";

interface CheckState {
  scopeKey: string;
  sentence: string;
  loading: boolean;
  result: (SentenceCheckPayload & { fallback?: boolean }) | null;
}

/** مدیریت وضعیت، لغو درخواست‌های قبلی و فراخوانی API ارزیابی جمله */
export function useSentenceCheck(bookId: string, word: string) {
  const scopeKey = `${bookId}:${word}`;
  const [st, setSt] = useState<CheckState>({ scopeKey, sentence: "", loading: false, result: null });
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      abortRef.current = null;
    };
  }, [scopeKey]);

  const sameScope = st.scopeKey === scopeKey;
  const sentence = sameScope ? st.sentence : "";
  const loading = sameScope ? st.loading : false;
  const result = sameScope ? st.result : null;

  const setSentence = (next: string) =>
    setSt((prev) => ({
      scopeKey,
      sentence: next,
      loading: prev.scopeKey === scopeKey ? prev.loading : false,
      result: prev.scopeKey === scopeKey ? prev.result : null,
    }));

  async function checkSentence() {
    const trimmed = sentence.trim();
    if (trimmed.length < 3 || loading) {
      if (trimmed.length < 3) toast.error("یک جملهٔ انگلیسی کوتاه با این واژه بنویس");
      return;
    }
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setSt({ scopeKey, sentence, loading: true, result });
    try {
      const res = await fetch("/api/sentence-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: ctrl.signal,
        body: JSON.stringify({ sentence: trimmed, word, book: { id: bookId } }),
      });
      const data = (await res.json().catch(() => null)) as
        | (SentenceCheckPayload & { error?: string; fallback?: boolean })
        | null;
      if (ctrl.signal.aborted) return;
      if (!res.ok || !data || typeof data.feedbackFa !== "string") {
        toast.error(data?.error ?? "ارزیابی جمله ممکن نشد");
        return;
      }
      setSt((prev) => ({
        scopeKey,
        sentence: prev.scopeKey === scopeKey ? prev.sentence : trimmed,
        loading: false,
        result: { ...data, fallback: isAiFallbackResponse(res, data) },
      }));
    } catch {
      if (!ctrl.signal.aborted) toast.error("خطا در ارتباط با سرور");
    } finally {
      if (abortRef.current === ctrl) abortRef.current = null;
      if (!ctrl.signal.aborted) setSt((prev) => (prev.scopeKey === scopeKey ? { ...prev, loading: false } : prev));
    }
  }

  return { sentence, setSentence, loading, result, checkSentence };
}
