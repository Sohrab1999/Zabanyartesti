"use client";

/**
 * پنل مینی‌تمرین جای‌خالی بافت‌محور از جملات واقعی کتاب (`ContextualClozePanel` — فاز ۵-۱).
 * از `buildClozeDrill` برای تبدیل فوری جملات واقعی به تمرین بازیابی فعال صوت‌دار استفاده می‌کند.
 */

import { useMemo, useState } from "react";
import { CheckCircle2, ChevronLeft, RotateCcw, Sparkles, XCircle } from "lucide-react";
import { useBook, useBookData } from "@/lib/book-context";
import { buildClozeDrill } from "@/lib/context-cloze";
import { cn, faNum } from "@/lib/utils";
import { normalizeWord } from "@/lib/word-morphology";
import type { ContextSentence } from "@/lib/word-in-context";
import { SpeakButton } from "../speak-button";
import { useWordContextLookup } from "./use-word-context-lookup";

export interface ContextualClozePanelProps {
  norm: string;
  sentencesOverride?: readonly ContextSentence[] | null;
  targetPos?: string;
}

export function ContextualClozePanel({
  norm,
  sentencesOverride,
  targetPos,
}: ContextualClozePanelProps) {
  const { bookId } = useBook();
  const data = useBookData();
  const shouldFetch = sentencesOverride === undefined;
  const { entry } = useWordContextLookup(bookId, norm, true, shouldFetch);
  const sentences = sentencesOverride ?? entry?.sentences ?? [];

  const questions = useMemo(
    () => buildClozeDrill(sentences, data.vocab.all, targetPos, 3),
    [sentences, data.vocab.all, targetPos],
  );

  const scopeKey = `${bookId ?? ""}::${norm}::${questions.length}`;
  const [st, setSt] = useState<{
    key: string;
    open: boolean;
    idx: number;
    picked: string | null;
    score: number;
    done: boolean;
  }>({ key: scopeKey, open: false, idx: 0, picked: null, score: 0, done: false });

  if (questions.length === 0) return null;

  const isSame = st.key === scopeKey;
  const open = isSame ? st.open : false;
  const idx = isSame ? Math.min(st.idx, questions.length - 1) : 0;
  const picked = isSame ? st.picked : null;
  const score = isSame ? st.score : 0;
  const done = isSame ? st.done : false;
  const current = questions[idx];

  const resetDrill = (nextOpen = true) =>
    setSt({ key: scopeKey, open: nextOpen, idx: 0, picked: null, score: 0, done: false });

  const handlePick = (opt: string) => {
    if (picked !== null) return;
    const isRight = normalizeWord(opt) === normalizeWord(current.answer);
    setSt({ key: scopeKey, open: true, idx, picked: opt, score: score + (isRight ? 1 : 0), done: false });
  };

  const handleNext = () => {
    if (idx + 1 >= questions.length) {
      setSt({ key: scopeKey, open: true, idx, picked: null, score, done: true });
      return;
    }
    setSt({ key: scopeKey, open: true, idx: idx + 1, picked: null, score, done: false });
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => resetDrill(true)}
        className="mt-2 flex min-h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-primary/40 bg-primary/10 px-3 text-[11.5px] font-black text-primary transition-colors hover:bg-primary/20"
      >
        <Sparkles size={13} aria-hidden />
        <span>تمرین جای‌خالی با همین جملات ({faNum(questions.length)} سؤال)</span>
      </button>
    );
  }

  return (
    <div className="mt-2.5 rounded-xl border border-primary/30 bg-card p-3 shadow-2xs" role="region" aria-label="تمرین جای‌خالی بافت‌محور">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-[11.5px] font-black text-primary">
          <Sparkles size={13} aria-hidden />
          تمرین جای‌خالی بافت‌محور
        </p>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold text-muted-foreground tabular-nums">
            {done ? `امتیاز ${faNum(score)} از ${faNum(questions.length)}` : `سؤال ${faNum(idx + 1)} از ${faNum(questions.length)}`}
          </span>
          <button type="button" onClick={() => resetDrill(false)} className="rounded-md px-1.5 py-0.5 text-[11px] font-bold text-muted-foreground hover:bg-muted hover:text-foreground">
            بستن
          </button>
        </div>
      </div>

      {done ? (
        <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-emerald-500/35 bg-emerald-500/10 p-2.5">
          <p className="flex items-center gap-1.5 text-[12px] font-black text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 size={15} aria-hidden />
            آفرین! {faNum(score)} از {faNum(questions.length)} پاسخ درست
          </p>
          <button type="button" onClick={() => resetDrill(true)} className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-primary/35 bg-card px-2.5 text-[11px] font-black text-primary hover:bg-primary/10">
            <RotateCcw size={12} aria-hidden /> تکرار
          </button>
        </div>
      ) : (
        <div className="mt-2.5 space-y-2.5">
          <div className="flex items-start justify-between gap-2 rounded-lg border border-border/70 bg-muted/30 p-2.5">
            <p dir="ltr" className="font-en flex-1 text-left text-[13px] font-medium leading-6 text-foreground">
              {current.beforeBlank}
              <span className="mx-1 inline-block min-w-[64px] rounded-md border border-dashed border-primary/60 bg-primary/10 px-2 py-0.5 text-center font-black text-primary">
                {picked ? current.answer : "______"}
              </span>
              {current.afterBlank}
            </p>
            <SpeakButton text={current.sentence.en} />
          </div>

          {current.hintFa && (
            <p className="text-right text-[11.5px] leading-5 text-muted-foreground">{current.hintFa}</p>
          )}

          <div dir="ltr" className="grid grid-cols-2 gap-1.5">
            {current.options.map((opt) => {
              const isCorrect = normalizeWord(opt) === normalizeWord(current.answer);
              const isPicked = picked === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => handlePick(opt)}
                  className={cn(
                    "font-en flex min-h-9 items-center justify-between gap-1 rounded-lg border px-2.5 text-left text-[12px] font-bold transition-colors",
                    picked === null && "border-border/80 bg-background hover:border-primary/50 hover:bg-primary/5",
                    picked !== null && isCorrect && "border-emerald-500/60 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
                    picked !== null && isPicked && !isCorrect && "border-rose-500/60 bg-rose-500/15 text-rose-700 dark:text-rose-300",
                    picked !== null && !isPicked && !isCorrect && "opacity-55",
                  )}
                >
                  <span className="truncate">{opt}</span>
                  {picked !== null && isCorrect && <CheckCircle2 size={13} className="shrink-0" aria-hidden />}
                  {picked !== null && isPicked && !isCorrect && <XCircle size={13} className="shrink-0" aria-hidden />}
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <button
              type="button"
              onClick={handleNext}
              className="flex min-h-9 w-full items-center justify-center gap-1 rounded-lg bg-primary px-3 text-[11.5px] font-black text-primary-foreground hover:bg-primary/90"
            >
              <span>{idx + 1 >= questions.length ? "مشاهدهٔ نتیجه" : "سؤال بعدی"}</span>
              <ChevronLeft size={14} aria-hidden />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
