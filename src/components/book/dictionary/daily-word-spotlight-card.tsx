"use client";

import { useMemo } from "react";
import { ArrowUpLeft, CalendarDays, Layers, Quote } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { BookData, DictEntry } from "@/data/types";
import { formatBookBadgeLabel } from "@/lib/dictionary/book-labels";
import { pickDailyBookSpotlight } from "@/lib/dictionary/daily-word-spotlight";
import { SpeakButton } from "../speak-button";

interface DailyWordSpotlightCardProps {
  bookId: string | null;
  bookData?: BookData;
  resolvedEntries: readonly DictEntry[];
  onSelectWord: (word: string) => void;
}

/** کارت جمع‌وجور و غیرمزاحم «واژه و هم‌آیند روز کتاب فعال» در حالت خالی نوار جست‌وجوی دیکشنری */
export function DailyWordSpotlightCard({
  bookId,
  bookData,
  resolvedEntries,
  onSelectWord,
}: DailyWordSpotlightCardProps) {
  const spotlight = useMemo(
    () =>
      bookId
        ? pickDailyBookSpotlight({
            bookId,
            entries: resolvedEntries,
            vocab: bookData?.vocab.all ?? [],
            bookData,
          })
        : null,
    [bookId, resolvedEntries, bookData],
  );

  if (!spotlight) return null;

  return (
    <Card aria-label="واژه و هم‌آیند روز کتاب فعال" className="border-primary/25 bg-gradient-to-br from-primary/5 via-card to-card shadow-xs">
      <CardContent className="space-y-3 p-4 text-right">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-2">
          <p className="flex items-center gap-1.5 text-[11.5px] font-black text-primary">
            <CalendarDays size={14} className="shrink-0" aria-hidden />
            <span>واژه و هم‌آیند روز · {formatBookBadgeLabel(spotlight.bookId)}</span>
          </p>
          {spotlight.lessonLabel && (
            <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground tabular-nums">
              {spotlight.lessonLabel}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                dir="ltr"
                onClick={() => onSelectWord(spotlight.word)}
                className="font-en text-lg font-black text-primary hover:underline"
              >
                {spotlight.word}
              </button>
              {spotlight.phonetic && (
                <span dir="ltr" className="font-en text-[11.5px] font-medium text-muted-foreground">
                  {spotlight.phonetic}
                </span>
              )}
              <SpeakButton text={spotlight.word} size="sm" showSlow />
            </div>
            <p className="text-xs font-bold text-foreground">{spotlight.meaningFa}</p>
          </div>
          <button
            type="button"
            onClick={() => onSelectWord(spotlight.word)}
            className="inline-flex min-h-8 shrink-0 items-center gap-1 rounded-md border border-primary/35 bg-primary/10 px-2.5 text-[11px] font-bold text-primary transition-colors hover:bg-primary/15"
          >
            <span>مطالعهٔ کامل</span>
            <ArrowUpLeft size={12} aria-hidden />
          </button>
        </div>

        {spotlight.exampleEn && (
          <div className="space-y-1 rounded-lg border border-border/65 bg-background/75 p-2.5">
            <div dir="ltr" className="flex items-start gap-1.5">
              <Quote size={11} className="mt-1 shrink-0 text-primary/60" aria-hidden />
              <p className="font-en flex-1 text-left text-[12px] font-medium leading-5 text-foreground/95">
                {spotlight.exampleEn}
              </p>
              <SpeakButton text={spotlight.exampleEn} size="sm" label="پخش جملهٔ روز" />
            </div>
            {spotlight.exampleFa && (
              <p className="border-t border-border/45 pt-1 text-[11.5px] leading-5 text-muted-foreground">
                {spotlight.exampleFa}
              </p>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-500/25 bg-emerald-500/5 px-2.5 py-2">
          <div className="min-w-0 flex-1 space-y-0.5">
            <p className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              <Layers size={11} aria-hidden />
              <span>هم‌آیند کاربردی روز</span>
            </p>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <button
                type="button"
                dir="ltr"
                onClick={() => onSelectWord(spotlight.collocationEn)}
                className="font-en text-xs font-black text-foreground hover:text-primary hover:underline"
              >
                {spotlight.collocationEn}
              </button>
              <span className="text-[11.5px] font-medium text-muted-foreground">— {spotlight.collocationFa}</span>
            </div>
          </div>
          <SpeakButton text={spotlight.collocationEn} size="sm" label="پخش هم‌آیند روز" />
        </div>
      </CardContent>
    </Card>
  );
}
