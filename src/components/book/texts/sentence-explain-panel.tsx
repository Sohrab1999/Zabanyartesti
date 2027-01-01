"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ReaderThemeTokens } from "./story-media";

interface SentenceExplainPanelProps {
  sentence: string;
  book?: { id?: string; title?: string; grade?: string };
  tokens: ReaderThemeTokens;
}

const EXPLAIN_CACHE = new Map<string, string>();

async function requestTutorExplanation(
  sentence: string,
  book: { id?: string; title?: string; grade?: string } | undefined,
  signal: AbortSignal,
): Promise<{ reply?: string; error?: string }> {
  const prompt = [
    "این جملهٔ انگلیسی را کوتاه، دقیق و فارسی توضیح بده:",
    `«${sentence}»`,
    "در ۳ بخش خیلی خلاصه بگو: ۱) معنی روان در بافت متن ۲) ساختار گرامری و زمان فعل ۳) نقش ۲ تا ۳ واژه یا ترکیب کلیدی.",
  ].join("\n");

  const res = await fetch("/api/tutor", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messages: [{ role: "user", content: prompt }],
      ...(book ? { book } : {}),
    }),
    signal,
  });
  const data = (await res.json().catch(() => null)) as { reply?: string; error?: string } | null;
  if (!res.ok || !data?.reply) {
    return { error: data?.error ?? "دریافت توضیح جمله انجام نشد." };
  }
  return { reply: data.reply };
}

export function SentenceExplainPanel({ sentence, book, tokens }: SentenceExplainPanelProps) {
  const cacheKey = `${book?.id ?? "all"}::${sentence}`;
  const [reply, setReply] = useState<string | null>(() => EXPLAIN_CACHE.get(cacheKey) ?? null);
  const [loading, setLoading] = useState<boolean>(() => !EXPLAIN_CACHE.has(cacheKey));
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const runFetch = useCallback(async () => {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setLoading(true);
    setError(null);
    try {
      const result = await requestTutorExplanation(sentence, book, ctrl.signal);
      if (ctrl.signal.aborted) return;
      if (result.reply) {
        EXPLAIN_CACHE.set(cacheKey, result.reply);
        setReply(result.reply);
      } else {
        setError(result.error ?? "دریافت توضیح جمله انجام نشد.");
      }
    } catch {
      if (!ctrl.signal.aborted) setError("ارتباط با سرور برقرار نشد — دوباره تلاش کن.");
    } finally {
      if (!ctrl.signal.aborted) setLoading(false);
    }
  }, [cacheKey, sentence, book]);

  useEffect(() => {
    if (EXPLAIN_CACHE.has(cacheKey)) return;
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    void requestTutorExplanation(sentence, book, ctrl.signal)
      .then((result) => {
        if (ctrl.signal.aborted) return;
        if (result.reply) {
          EXPLAIN_CACHE.set(cacheKey, result.reply);
          setReply(result.reply);
        } else {
          setError(result.error ?? "دریافت توضیح جمله انجام نشد.");
        }
      })
      .catch(() => {
        if (!ctrl.signal.aborted) setError("ارتباط با سرور برقرار نشد — دوباره تلاش کن.");
      })
      .finally(() => {
        if (!ctrl.signal.aborted) setLoading(false);
      });
    return () => ctrl.abort();
  }, [cacheKey, sentence, book]);

  return (
    <div dir="rtl" className={cn("space-y-2.5 rounded-xl border p-3.5 text-right", tokens.divider, tokens.surface)}>
      <div className="flex items-center justify-between gap-2">
        <p className={cn("text-[12px] font-black", tokens.accentText)}>تحلیل گرامری و معنی بافتی</p>
        {!loading && (
          <button
            type="button" onClick={() => void runFetch()}
            className={cn("inline-flex min-h-7 items-center gap-1 rounded-md px-2 text-[11px] font-bold hover:bg-current/5", tokens.mutedText)}
          >
            <RefreshCw size={12} aria-hidden /> توضیح دوباره
          </button>
        )}
      </div>

      {loading && (
        <div className={cn("flex items-center gap-2 py-2 text-[12.5px]", tokens.mutedText)} role="status">
          <Loader2 size={14} className="animate-spin" aria-hidden />
          <span>در حال تحلیل ساختار جمله…</span>
        </div>
      )}

      {!loading && error && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-[12px] text-rose-700 dark:text-rose-300">
          <span>{error}</span>
          <button type="button" onClick={() => void runFetch()} className="font-bold underline">تلاش دوباره</button>
        </div>
      )}

      {!loading && !error && reply && (
        <div className={cn("space-y-1.5 text-[13px] leading-7", tokens.proseText)}>
          {reply
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean)
            .map((line, i) => (
              <p key={i} dir="auto" className="text-start">
                {line}
              </p>
            ))}
        </div>
      )}
    </div>
  );
}
