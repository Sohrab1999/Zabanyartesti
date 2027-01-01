"use client";

import { useMemo, useState } from "react";
import { BookOpen, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { BookId } from "@/data/books/types";
import { useBook } from "@/lib/book-context";
import { requestCrossBookJump } from "@/lib/cross-book-jump";
import { formatBookBadgeLabel } from "@/lib/dictionary/book-labels";
import type { BookWordOccurrence } from "@/lib/dictionary/types";
import { analyzeWordJourney } from "@/lib/dictionary/word-journey";
import { cn } from "@/lib/utils";
import { lookupSentencesWithStatus, type ContextSentence } from "@/lib/word-in-context";
import { WordBookContextPanel } from "./word-book-context-panel";
import { ExamFrequencyBadge, WordJourneyTrack } from "./word-journey-banner";

interface WordBookBadgesProps {
  headword: string;
  occurrences: BookWordOccurrence[];
}

const INITIAL_SENTENCES = 4;
const STEP_SENTENCES = 4;

export function WordBookBadges({ headword, occurrences }: WordBookBadgesProps) {
  const { bookId, setBook } = useBook();
  const journey = useMemo(() => analyzeWordJourney(occurrences), [occurrences]);
  const [ctxState, setCtxState] = useState<{
    headword: string; sentences: ContextSentence[] | null; visible: number; loading: boolean; open: boolean;
  }>({ headword, sentences: null, visible: INITIAL_SENTENCES, loading: false, open: false });

  const isSameWord = ctxState.headword === headword;
  const sentences = isSameWord ? ctxState.sentences : null;
  const visible = isSameWord ? ctxState.visible : INITIAL_SENTENCES;
  const loadingCtx = isSameWord ? ctxState.loading : false;
  const openCtx = isSameWord ? ctxState.open : false;

  const handleToggleContext = async () => {
    if (openCtx) {
      setCtxState((p) => (p.headword === headword ? { ...p, open: false } : { headword, sentences: null, visible: INITIAL_SENTENCES, loading: false, open: false }));
      return;
    }
    if (sentences !== null) { setCtxState({ headword, sentences, visible, loading: false, open: true }); return; }
    const targetWord = headword;
    setCtxState({ headword: targetWord, sentences: null, visible: INITIAL_SENTENCES, loading: true, open: true });
    try {
      const res = await lookupSentencesWithStatus((bookId ?? "vision-one") as BookId, targetWord, { includeWave2: true });
      setCtxState((p) => (p.headword === targetWord ? { headword: targetWord, sentences: res.sentences, visible: INITIAL_SENTENCES, loading: false, open: p.open } : p));
    } catch {
      setCtxState((p) => (p.headword === targetWord ? { headword: targetWord, sentences: [], visible: INITIAL_SENTENCES, loading: false, open: p.open } : p));
    }
  };

  return (
    <div className="space-y-2.5 border-t pt-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <p className="flex items-center gap-1.5 text-xs font-bold text-foreground tabular-nums">
            <BookOpen size={14} className="text-primary" aria-hidden />
            حضور در کتاب‌های درسی و مکمل ({journey.sorted.length.toLocaleString("fa-IR")} مورد)
          </p>
          <ExamFrequencyBadge label={journey.examBadgeLabel} />
        </div>
        <Button variant="ghost" size="sm" onClick={handleToggleContext} className="min-h-9 gap-1 text-xs font-bold text-primary sm:min-h-8">
          {loadingCtx ? <Loader2 size={12} className="animate-spin" aria-hidden /> : openCtx ? <ChevronUp size={13} aria-hidden /> : <ChevronDown size={13} aria-hidden />}
          <span>جملات واقعی در کتاب‌ها</span>
        </Button>
      </div>

      <WordJourneyTrack journey={journey} activeBookId={bookId} />

      {journey.sorted.length === 0 ? (
        <p className="text-xs text-muted-foreground">این واژه خارج از فهرست مستقیم واژگان کتاب‌های درسی است.</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {journey.sorted.map((occ, idx) => {
            const targetBookId = occ.bookId as BookId;
            const isCurrentBook = bookId === targetBookId;
            return (
              <button
                key={`${occ.bookId}-${occ.lessonLabel}-${idx}`}
                type="button"
                onClick={() => requestCrossBookJump({ targetBookId, view: "vocab", word: headword, lessonLabel: occ.lessonLabel, originBookId: bookId }, setBook)}
                title={`مشاهدهٔ «${headword}» در واژگان ${formatBookBadgeLabel(occ.bookId, occ.gradeLabel)} (${occ.lessonLabel})`}
                className={cn(
                  "flex min-h-9 items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:min-h-8",
                  isCurrentBook ? "border-primary/45 bg-primary/10 text-primary" : "bg-background/80 hover:border-primary/35 hover:bg-accent/50",
                )}
              >
                <BookOpen size={12} className="shrink-0 text-primary" aria-hidden />
                <span className="font-bold text-foreground">{formatBookBadgeLabel(occ.bookId, occ.gradeLabel)}</span>
                <span aria-hidden className="text-muted-foreground">·</span>
                <span className="text-[11px] font-semibold text-foreground/80 tabular-nums">{occ.lessonLabel}</span>
                <span className="text-muted-foreground">— {occ.meaningFa}</span>
              </button>
            );
          })}
        </div>
      )}

      {openCtx && (
        <WordBookContextPanel
          headword={headword} sentences={sentences} visible={visible} loading={loadingCtx} step={STEP_SENTENCES}
          onShowMore={() => setCtxState((p) => (p.headword === headword ? { ...p, visible: p.visible + STEP_SENTENCES } : p))}
        />
      )}
    </div>
  );
}
