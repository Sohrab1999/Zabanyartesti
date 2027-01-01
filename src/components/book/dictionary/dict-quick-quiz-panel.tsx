"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Clock, X, XCircle, Zap } from "lucide-react";
import type { DictEntry, VocabEntry } from "@/data/types";
import {
  generateQuickDictQuiz,
  type QuickQuizQuestion,
  type QuickQuizSource,
} from "@/lib/dictionary/quick-quiz-generator";
import { seedReviewFromQuiz, seedReviewWithSentence } from "@/lib/srs-store";
import { useStarredWords } from "@/lib/star-store";
import { cn, faNum } from "@/lib/utils";
import { DictQuickQuizSummary } from "./dict-quick-quiz-summary";
import { recentDictStore } from "./dict-recent-store";

interface DictQuickQuizPanelProps {
  bookDictionary: readonly DictEntry[];
  bookVocab: readonly VocabEntry[];
  onClose: () => void;
  onSelectWord: (word: string) => void;
}

const ROUND_SECONDS = 30;
const SOURCE_LABELS: Record<QuickQuizSource, string> = {
  recent: "جست‌وجوی اخیر",
  starred: "واژهٔ نشان‌شده",
  book: "کتاب فعال",
};

/** پنل تمرین سریع ۳۰ ثانیه‌ای دیکشنری از جست‌وجوهای اخیر و واژگان نشان‌شده */
export function DictQuickQuizPanel({
  bookDictionary,
  bookVocab,
  onClose,
  onSelectWord,
}: DictQuickQuizPanelProps) {
  const recentWords = recentDictStore.useValue();
  const { starred } = useStarredWords();

  const [roundKey, setRoundKey] = useState(() => Date.now());
  const questions = useMemo(
    () => generateQuickDictQuiz({ recentWords, starredWords: starred, bookDictionary, bookVocab, count: 5, seed: roundKey }),
    [recentWords, starred, bookDictionary, bookVocab, roundKey],
  );

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [missed, setMissed] = useState<QuickQuizQuestion[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(ROUND_SECONDS);
  const [sentToSrs, setSentToSrs] = useState(false);

  const finished = index >= questions.length || questions.length === 0;
  const current = !finished ? questions[index] : undefined;

  useEffect(() => {
    if (finished || secondsLeft <= 0) return;
    const timer = setInterval(() => setSecondsLeft((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(timer);
  }, [finished, secondsLeft]);

  const handleRestart = () => {
    setRoundKey((k) => k + 1);
    setIndex(0);
    setSelected(null);
    setCorrectCount(0);
    setMissed([]);
    setSecondsLeft(ROUND_SECONDS);
    setSentToSrs(false);
  };

  const handlePickOption = (optIdx: number) => {
    if (!current || selected !== null) return;
    setSelected(optIdx);
    if (optIdx === current.correctIndex) setCorrectCount((c) => c + 1);
    else setMissed((prev) => [...prev, current]);
  };

  const handleAddMissedToSrs = () => {
    for (const q of missed) {
      if (q.contextEn) seedReviewWithSentence(q.headword, q.contextEn, q.contextFa);
      else seedReviewFromQuiz(q.headword);
    }
    setSentToSrs(true);
  };

  return (
    <section aria-label="تمرین سریع ۳۰ ثانیه‌ای دیکشنری" className="rounded-xl border border-primary/30 bg-card p-4 shadow-sm">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-2.5">
        <div className="flex items-center gap-2">
          <Zap size={16} className="text-primary" aria-hidden />
          <h2 className="text-sm font-black">تمرین سریع ۳۰ ثانیه‌ای</h2>
          {!finished && (
            <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-bold text-muted-foreground tabular-nums">
              سؤال {faNum(index + 1)} از {faNum(questions.length)}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {!finished && (
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-bold tabular-nums",
                secondsLeft <= 5
                  ? "border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                  : "border-border/70 bg-muted/40 text-foreground",
              )}
            >
              <Clock size={12} aria-hidden />
              <span>{secondsLeft > 0 ? `${faNum(secondsLeft)} ثانیه` : "زمان تمام شد"}</span>
            </span>
          )}
          <button
            type="button" onClick={onClose} aria-label="بستن تمرین سریع"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border/70 text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
          >
            <X size={14} aria-hidden />
          </button>
        </div>
      </div>

      {!finished && current ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-primary">{current.promptTitle}</p>
            <span className="rounded-md border border-border/70 bg-muted/35 px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
              منبع: {SOURCE_LABELS[current.source]}
            </span>
          </div>

          <div className="rounded-lg border border-border/70 bg-muted/25 p-3">
            <p
              dir={current.kind === "meaning" ? "rtl" : "ltr"}
              className={cn("font-bold leading-7 text-foreground", current.kind === "meaning" ? "text-right text-sm" : "font-en text-left text-[14px]")}
            >
              {current.promptBody}
            </p>
            {current.promptHintFa && (
              <p className="mt-1.5 border-t border-border/50 pt-1.5 text-[11.5px] font-medium text-muted-foreground">
                {current.promptHintFa}
              </p>
            )}
          </div>

          <div dir="ltr" className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {current.options.map((opt, idx) => {
              const isPicked = selected === idx;
              const isCorrect = idx === current.correctIndex;
              const revealed = selected !== null;
              return (
                <button
                  key={opt} type="button" disabled={revealed} onClick={() => handlePickOption(idx)}
                  className={cn(
                    "font-en flex min-h-10 items-center justify-between gap-2 rounded-md border px-3 py-2 text-left text-xs font-bold transition-colors",
                    !revealed && "border-border/80 bg-background hover:border-primary/50 hover:bg-primary/5",
                    revealed && isCorrect && "border-emerald-500/60 bg-emerald-500/12 text-emerald-800 dark:text-emerald-200",
                    revealed && isPicked && !isCorrect && "border-rose-500/60 bg-rose-500/12 text-rose-800 dark:text-rose-200",
                    revealed && !isPicked && !isCorrect && "border-border/50 bg-muted/20 text-muted-foreground opacity-70",
                  )}
                >
                  <span>{opt}</span>
                  {revealed && isCorrect && <CheckCircle2 size={14} className="shrink-0 text-emerald-600" aria-hidden />}
                  {revealed && isPicked && !isCorrect && <XCircle size={14} className="shrink-0 text-rose-600" aria-hidden />}
                </button>
              );
            })}
          </div>

          {selected !== null && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border/70 bg-muted/30 px-3 py-2 text-xs">
              <p className="font-medium text-foreground/90">{current.explanationFa}</p>
              <button
                type="button" onClick={() => { setSelected(null); setIndex((i) => i + 1); }}
                className="inline-flex min-h-8 shrink-0 items-center gap-1 rounded-md bg-primary px-3 text-[11.5px] font-bold text-primary-foreground transition-opacity hover:opacity-90"
              >
                {index + 1 < questions.length ? "سؤال بعدی" : "مشاهدهٔ نتیجه"}
              </button>
            </div>
          )}
        </div>
      ) : (
        <DictQuickQuizSummary
          correctCount={correctCount} totalCount={questions.length} elapsedSeconds={ROUND_SECONDS - secondsLeft}
          missed={missed} sentToSrs={sentToSrs} onRestart={handleRestart}
          onAddMissedToSrs={handleAddMissedToSrs} onSelectWord={onSelectWord}
        />
      )}
    </section>
  );
}
