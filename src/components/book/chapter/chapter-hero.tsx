"use client";

import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Quote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type { ChapterMeta } from "@/data/types";
import { faNum } from "@/lib/utils";
import type { ViewId } from "../app-header";
import { ShareDeepLinkButton } from "../share-deep-link-button";

export interface ChapterHeroProps {
  chapter: ChapterMeta;
  prevChapter: ChapterMeta | null;
  nextChapter: ChapterMeta | null;
  stepCompletion: { doneCount: number; totalCount: number; pct: number };
  onNavigate: (v: ViewId) => void;
  onOpenChapter?: (id: number) => void;
}

export function ChapterHero({
  chapter,
  prevChapter,
  nextChapter,
  stepCompletion,
  onNavigate,
  onOpenChapter,
}: ChapterHeroProps) {
  return (
    <section className="rise-in space-y-3.5 rounded-2xl border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          type="button" variant="ghost" size="sm"
          className="min-h-10 gap-1.5 px-2.5 text-xs font-semibold text-muted-foreground"
          onClick={() => onNavigate("contents")}
        >
          <ArrowRight size={14} aria-hidden /> بازگشت به فهرست
        </Button>

        <div className="flex flex-wrap items-center gap-1.5">
          <ShareDeepLinkButton
            link={{ view: "chapter", lesson: chapter.id }}
            label="اشتراک درس"
            shareTitle={`${chapter.number} — ${chapter.titleFa || chapter.title}`}
            ariaLabel={`اشتراک‌گذاری لینک مستقیم ${chapter.number}`}
          />
          {onOpenChapter && prevChapter && (
            <Button
              type="button" variant="outline" size="sm"
              className="min-h-10 gap-1 whitespace-nowrap text-[11px] font-semibold"
              onClick={() => onOpenChapter(prevChapter.id)}
            >
              <ArrowRight size={13} aria-hidden /> {prevChapter.number}
            </Button>
          )}
          {onOpenChapter && nextChapter && (
            <Button
              type="button" variant="outline" size="sm"
              className="min-h-10 gap-1 whitespace-nowrap text-[11px] font-semibold"
              onClick={() => onOpenChapter(nextChapter.id)}
            >
              {nextChapter.number} <ArrowLeft size={13} aria-hidden />
            </Button>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold tabular-nums">
          <span className="font-bold text-primary">{chapter.number}</span>
          <span aria-hidden className="text-muted-foreground/50">·</span>
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <Clock size={12} aria-hidden /> {faNum(chapter.minutes)} دقیقه مطالعه
          </span>
          <span aria-hidden className="text-muted-foreground/50">·</span>
          <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 size={13} aria-hidden />
            {faNum(stepCompletion.doneCount)} از {faNum(stepCompletion.totalCount)} گام ({faNum(stepCompletion.pct)}٪)
          </span>
        </div>

        <h1 dir="ltr" className="font-en text-left text-2xl font-bold leading-snug text-foreground sm:text-3xl">
          {chapter.title}
        </h1>
        <p className="text-sm font-semibold text-muted-foreground">{chapter.titleFa}</p>
      </div>

      <Progress value={stepCompletion.pct} className="h-2 w-full" aria-label="پیشرفت گام‌های این فصل" />

      {chapter.quote.en && (
        <div className="flex max-w-2xl items-start gap-2.5 rounded-xl bg-muted/45 p-3">
          <Quote size={15} className="mt-1 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden />
          <div className="min-w-0 space-y-1">
            <p dir="ltr" className="font-en text-[13px] font-semibold leading-6 text-foreground">{chapter.quote.en}</p>
            <p className="text-[11px] leading-5 text-muted-foreground">
              {chapter.quote.fa}{chapter.quote.source ? ` — ${chapter.quote.source}` : ""}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
