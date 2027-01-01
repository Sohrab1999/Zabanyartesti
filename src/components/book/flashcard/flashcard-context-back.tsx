"use client";

/**
 * بخش بافت واقعی و حضور بین‌کتابی در پشت فلش‌کارت (`FlashcardContextBack` — فاز ۴-۲).
 * با debounce سبک (220ms) پس از `flipped === true` اجرا می‌شود تا انیمیشن چرخش کارت افت سرعت نداشته باشد.
 */

import { useEffect, useState } from "react";
import { ArrowUpLeft, BookOpenText, Globe2, NotebookPen } from "lucide-react";
import { getBookMeta } from "@/data/books/registry";
import { useWordNoteRow } from "@/hooks/use-word-notes";
import { useBook } from "@/lib/book-context";
import { requestCrossBookJump } from "@/lib/cross-book-jump";
import { resolveAnyExampleFa } from "@/lib/dictionary/example-translation-resolver";
import { cleanHeadword } from "@/lib/word-clean";
import { normalizeWord } from "@/lib/word-morphology";
import { useCrossBookLookup } from "../cross-book-section";
import { SpeakButton } from "../speak-button";
import { useWordContextLookup } from "../lookup/use-word-context-lookup";

export const FLIP_CONTEXT_DEBOUNCE_MS = 220;

export interface FlashcardContextBackProps {
  word: string;
  fallbackExample?: string;
  flipped: boolean;
}

function HighlightedMiniSentence({ en, start, end }: { en: string; start: number; end: number }) {
  const valid = start >= 0 && end > start && end <= en.length;
  return (
    <p dir="ltr" className="font-en line-clamp-2 text-left text-[12px] leading-relaxed text-foreground/95">
      {valid ? (
        <>
          {en.slice(0, start)}
          <mark className="rounded-sm bg-amber-300/70 px-0.5 text-inherit dark:bg-amber-500/40">
            {en.slice(start, end)}
          </mark>
          {en.slice(end)}
        </>
      ) : (
        en
      )}
    </p>
  );
}

export function FlashcardContextBack({ word, fallbackExample, flipped }: FlashcardContextBackProps) {
  const { bookId, data: bookData, setBook } = useBook();
  const norm = normalizeWord(cleanHeadword(word) || word);
  const targetKey = flipped && bookId && norm ? `${bookId}::${norm}` : null;
  const [debouncedKey, setDebouncedKey] = useState<string | null>(null);

  useEffect(() => {
    if (!targetKey) return;
    const timer = setTimeout(() => setDebouncedKey(targetKey), FLIP_CONTEXT_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [targetKey]);

  const enabled = Boolean(targetKey && debouncedKey === targetKey);
  const { entry: ctxEntry } = useWordContextLookup(bookId, norm, true, enabled);
  const crossEntry = useCrossBookLookup(bookId, norm, enabled);

  const noteText = useWordNoteRow(bookId, norm)?.note?.trim() ?? "";

  const realSent = ctxEntry?.sentences?.[0];
  const crossHits = crossEntry?.hits ?? [];
  const firstHit = crossHits[0];
  if (!realSent && !fallbackExample && crossHits.length === 0 && !noteText) return null;

  const sentMeta = realSent ? getBookMeta(realSent.bookId) : undefined;
  const sentSource = realSent ? [sentMeta?.title, realSent.source.lessonLabel].filter(Boolean).join(" · ") : "";
  const realSentFa = realSent ? realSent.fa || resolveAnyExampleFa(realSent.en, bookData) : undefined;
  const fallbackFa = !realSent && fallbackExample ? resolveAnyExampleFa(fallbackExample, bookData) : undefined;

  return (
    <div onClick={(e) => e.stopPropagation()} className="mt-1 w-full max-w-md space-y-1.5">
      {realSent ? (
        <div className="rounded-xl border border-primary/25 bg-background/85 px-3 py-2 shadow-2xs">
          <div dir="ltr" className="flex items-start gap-2">
            <SpeakButton text={realSent.en} />
            <div className="min-w-0 flex-1">
              <HighlightedMiniSentence en={realSent.en} start={realSent.spanStart} end={realSent.spanEnd} />
            </div>
          </div>
          {realSentFa && (
            <p className="mt-1 line-clamp-1 border-t border-border/50 pt-1 text-right text-[11.5px] font-medium text-muted-foreground">
              {realSentFa}
            </p>
          )}
          {sentSource && (
            <p className="mt-0.5 flex items-center justify-end gap-1 text-[11px] font-semibold text-primary/80">
              <BookOpenText size={11} aria-hidden />
              <span className="truncate">{sentSource}</span>
            </p>
          )}
        </div>
      ) : fallbackExample ? (
        <div className="rounded-xl border border-primary/20 bg-background/75 px-3 py-2 shadow-xs">
          <div dir="ltr" className="flex items-start gap-2 text-left">
            <SpeakButton text={fallbackExample} />
            <p className="font-en line-clamp-2 flex-1 text-xs leading-relaxed text-foreground/90">{fallbackExample}</p>
          </div>
          {fallbackFa && (
            <p dir="rtl" className="mt-1 line-clamp-2 border-t border-border/50 pt-1 text-right text-[11.5px] font-medium text-muted-foreground">
              {fallbackFa}
            </p>
          )}
        </div>
      ) : null}

      {noteText && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/8 px-3 py-2 text-right">
          <p className="mb-0.5 flex items-center justify-end gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
            <NotebookPen size={11} aria-hidden />
            <span>یادداشت و جملهٔ ذخیره‌شده</span>
          </p>
          <p className="line-clamp-3 whitespace-pre-line text-[11.5px] leading-5 text-foreground/90">{noteText}</p>
        </div>
      )}

      {firstHit && (
        <button
          type="button"
          onClick={() =>
            requestCrossBookJump(
              {
                targetBookId: firstHit.bookId, view: firstHit.view, word: firstHit.word,
                lessonLabel: firstHit.lessonLabel ?? undefined, originBookId: bookId,
              },
              setBook,
            )
          }
          className="flex min-h-8 w-full items-center justify-between gap-2 rounded-lg border border-primary/25 bg-background/80 px-2.5 py-1 text-right text-[11px] font-bold text-primary transition-colors hover:bg-primary/10"
        >
          <span className="flex min-w-0 items-center gap-1.5">
            <Globe2 size={12} className="shrink-0" aria-hidden />
            <span className="truncate">
              در {crossHits.length.toLocaleString("fa-IR")} کتاب دیگر: {firstHit.bookTitle}
              {crossHits.length > 1 ? ` و ${(crossHits.length - 1).toLocaleString("fa-IR")} منبع دیگر` : ""}
            </span>
          </span>
          <ArrowUpLeft size={12} className="shrink-0" aria-hidden />
        </button>
      )}
    </div>
  );
}
