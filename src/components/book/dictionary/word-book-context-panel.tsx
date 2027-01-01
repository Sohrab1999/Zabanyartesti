"use client";

import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { BookId } from "@/data/books/types";
import { usePinSentenceNote } from "@/hooks/use-pin-sentence-note";
import { useBook } from "@/lib/book-context";
import { requestCrossBookJump } from "@/lib/cross-book-jump";
import type { ContextSentence } from "@/lib/word-in-context";
import { ContextualClozePanel } from "../lookup/contextual-cloze-panel";
import { InteractiveSentenceCard, resolveSentenceSourceView } from "../lookup/interactive-sentence-card";

interface WordBookContextPanelProps {
  headword: string;
  sentences: ContextSentence[] | null;
  visible: number;
  loading: boolean;
  step: number;
  onShowMore: () => void;
}

/**
 * پنل نمایش جملات واقعی کتاب‌ها و تمرین کلوز متنی برای یک مدخل دیکشنری (استخراج‌شده از word-book-badges — فاز ۳-۵).
 */
export function WordBookContextPanel({
  headword,
  sentences,
  visible,
  loading,
  step,
  onShowMore,
}: WordBookContextPanelProps) {
  const { bookId, setBook } = useBook();
  const { pinSentence, isPinned } = usePinSentenceNote(bookId, headword);

  const handleOpenSource = (s: ContextSentence) => {
    requestCrossBookJump(
      {
        targetBookId: s.bookId as BookId,
        view: resolveSentenceSourceView(s.refKind),
        word: headword,
        lessonLabel: s.source.lessonLabel ?? undefined,
        refKind: s.refKind,
        refId: s.refId,
        originBookId: bookId,
      },
      setBook,
    );
  };

  if (loading) {
    return (
      <div className="border-t pt-2.5">
        <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <Loader2 size={13} className="animate-spin text-primary" />
          در حال جست‌وجوی جملات واقعی در کتاب‌ها…
        </p>
      </div>
    );
  }

  if (!sentences || sentences.length === 0) {
    return (
      <div className="border-t pt-2.5">
        <p className="text-xs text-muted-foreground">
          جملهٔ دوزبانه‌ای در متون و مکالمه‌های کتاب‌ها برای این واژه یافت نشد.
        </p>
      </div>
    );
  }

  const shownSentences = sentences.slice(0, visible);
  const remaining = Math.max(0, sentences.length - visible);

  return (
    <div className="space-y-2 border-t pt-2.5">
      <ul className="space-y-2">
        {shownSentences.map((s) => (
          <InteractiveSentenceCard
            key={`${s.bookId}-${s.refKind}-${s.refId}-${s.sentIdx}`}
            sentence={s}
            pinned={isPinned(s)}
            onPinNote={(sent) => void pinSentence(sent)}
            onOpenSource={handleOpenSource}
          />
        ))}
      </ul>
      <ContextualClozePanel norm={headword} sentencesOverride={sentences} />
      {remaining > 0 && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onShowMore}
          className="h-9 w-full rounded-lg text-xs font-bold text-primary tabular-nums"
        >
          نمایش {Math.min(step, remaining).toLocaleString("fa-IR")} جملهٔ بیشتر
        </Button>
      )}
    </div>
  );
}
