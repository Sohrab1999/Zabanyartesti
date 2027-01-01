"use client";

import { BookOpen, GraduationCap, Library } from "lucide-react";
import type { BookId } from "@/data/books/types";
import { faNum } from "@/lib/utils";
import type { LookupHit } from "@/lib/word-tokenizer";
import { DictFeedbackButton } from "../dictionary/dict-feedback-button";

interface LookupMeaningFooterProps {
  hit: LookupHit;
  effectiveMeaning?: string;
  bookId?: BookId | null;
  starredCount: number;
  onSelectWord?: (word: string) => void;
  onOpenUniversalDict: () => void;
  onPracticeStarred: () => void;
}

/** بخش پایانی تب معنی پاپ‌آپ: دیکشنری کتاب، کالوکیشن‌های مرتبط، دکمه‌های انتقال و گزارش ترجمه */
export function LookupMeaningFooter({
  hit,
  effectiveMeaning,
  bookId,
  starredCount,
  onSelectWord,
  onOpenUniversalDict,
  onPracticeStarred,
}: LookupMeaningFooterProps) {
  return (
    <>
      {hit.dict && (
        <div className="space-y-1 rounded-xl border border-border/60 bg-muted/25 p-2.5">
          <p className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-muted-foreground">
            <BookOpen size={12} className="text-primary" aria-hidden />
            <span>دیکشنری کتاب</span>
            {hit.dict.pos && <><span aria-hidden>·</span><span dir="ltr" className="font-en font-semibold text-foreground/80">{hit.dict.pos}</span></>}
          </p>
          <p dir="ltr" className="font-en text-left text-[12.5px] leading-5 text-foreground/90">{hit.dict.definition}</p>
        </div>
      )}

      {hit.related && hit.related.length > 0 && (
        <div className="rounded-xl border bg-muted/40 p-2.5">
          <p className="mb-1.5 flex items-center gap-1.5 text-[11.5px] font-black text-primary">
            <BookOpen size={12} aria-hidden /> کالوکیشن‌های مرتبط
          </p>
          <ul className="space-y-1">
            {hit.related.slice(0, 5).map((v) => (
              <li key={v.word}>
                <button type="button" onClick={() => onSelectWord?.(v.word)} className="flex w-full items-baseline justify-between gap-2 rounded-md px-1 py-0.5 text-xs transition-colors hover:bg-primary/10">
                  <span dir="ltr" className="font-en text-left font-bold text-primary">{v.word}</span>
                  <span className="shrink-0 text-muted-foreground">{v.meaning}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex items-center gap-2 pt-0.5">
        <button type="button" onClick={onOpenUniversalDict} className="flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-xl border border-border/80 bg-muted/40 px-3 text-[11.5px] font-bold text-foreground/90 transition-colors hover:border-primary/40 hover:bg-primary/8 hover:text-primary">
          <Library size={13} aria-hidden />
          <span>مشاهده در دیکشنری جامع</span>
        </button>
        {starredCount > 0 && (
          <button type="button" onClick={onPracticeStarred} className="inline-flex min-h-9 shrink-0 items-center justify-center gap-1 rounded-xl border border-border/70 px-2.5 text-[11px] font-bold text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground tabular-nums">
            <GraduationCap size={13} className="text-amber-500" aria-hidden />
            <span>{faNum(starredCount)} ستاره‌دار</span>
          </button>
        )}
      </div>

      <DictFeedbackButton
        headword={hit.word}
        currentMeaning={effectiveMeaning}
        bookId={bookId}
        surface="popover"
        compact
      />
    </>
  );
}
