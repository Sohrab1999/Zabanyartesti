"use client";

import { ArrowLeft, BookOpen, CheckCircle2, Clock, GraduationCap, Quote } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import type { ChapterMeta } from "@/data/types";
import { cn, faNum } from "@/lib/utils";
import type { ChapterUnifiedStatus } from "./chapter-capabilities";

const COLOR_MAP: Record<string, { bg: string; text: string; border: string }> = {
  amber: { bg: "bg-amber-500/10", text: "text-amber-700 dark:text-amber-400", border: "hover:border-amber-500/45" },
  emerald: { bg: "bg-emerald-500/10", text: "text-emerald-700 dark:text-emerald-400", border: "hover:border-emerald-500/45" },
  teal: { bg: "bg-teal-500/10", text: "text-teal-700 dark:text-teal-400", border: "hover:border-teal-500/45" },
  violet: { bg: "bg-violet-500/10", text: "text-violet-700 dark:text-violet-400", border: "hover:border-violet-500/45" },
  orange: { bg: "bg-orange-500/10", text: "text-orange-700 dark:text-orange-400", border: "hover:border-orange-500/45" },
  rose: { bg: "bg-rose-500/10", text: "text-rose-700 dark:text-rose-400", border: "hover:border-rose-500/45" },
};

export interface ContentsChapterCardProps {
  chapter: ChapterMeta;
  index: number;
  vocabCount: number;
  learnedPct: number;
  doneSteps: number;
  totalSteps: number;
  status: ChapterUnifiedStatus;
  onOpen: (chapterId: number) => void;
}

export function ContentsChapterCard({
  chapter, index, vocabCount, learnedPct, doneSteps, totalSteps, status, onOpen,
}: ContentsChapterCardProps) {
  const c = COLOR_MAP[chapter.color] ?? COLOR_MAP.emerald;
  const hasGrammarTopics = chapter.grammarTopics.length > 0;
  const isCompleted = status === "completed";

  return (
    <button
      type="button"
      onClick={() => onOpen(chapter.id)}
      aria-label={`باز کردن فصل ${chapter.titleFa}`}
      className={cn(
        `rise-in rise-in-${(index % 4) + 1}`,
        "group flex w-full flex-col justify-between rounded-2xl border bg-card p-5 text-right transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
        c.border,
        isCompleted && "border-emerald-500/35",
      )}
    >
      <div className="w-full space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
              <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold tabular-nums", c.bg, c.text)}>
                {chapter.id === 0 ? "مرور" : faNum(chapter.id)}
              </span>
              <span className="text-muted-foreground">{chapter.number}</span>
              {totalSteps > 0 && (
                <>
                  <span aria-hidden className="text-muted-foreground/50">·</span>
                  <span className={cn(
                    "inline-flex items-center gap-1 tabular-nums",
                    isCompleted ? "font-bold text-emerald-700 dark:text-emerald-400" : doneSteps > 0 ? "font-bold text-primary" : "text-muted-foreground",
                  )}>
                    {(isCompleted || doneSteps > 0) && <CheckCircle2 size={12} aria-hidden />}
                    {faNum(doneSteps)} از {faNum(totalSteps)} گام
                  </span>
                </>
              )}
            </div>
            <h2 dir="ltr" className="font-en text-left text-[17px] font-bold leading-snug text-foreground transition-colors group-hover:text-primary">
              {chapter.title}
            </h2>
            <p className="text-[13px] font-semibold text-muted-foreground">{chapter.titleFa}</p>
          </div>
          <ArrowLeft size={17} aria-hidden className="mt-1 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:-translate-x-1 group-hover:text-primary" />
        </div>

        {chapter.quote.en && (
          <p className="flex items-start gap-1.5 rounded-xl bg-muted/45 px-3 py-2 text-[11px] leading-5 text-muted-foreground">
            <Quote size={12} aria-hidden className="mt-0.5 shrink-0 text-muted-foreground/70" />
            <span dir="ltr" className="font-en line-clamp-2 text-left">{chapter.quote.en}</span>
          </p>
        )}

        {hasGrammarTopics && (
          <p className="truncate text-[11px] text-muted-foreground">{chapter.grammarTopics.join(" · ")}</p>
        )}
      </div>

      <div className="mt-4 flex w-full flex-wrap items-center gap-x-2.5 gap-y-1.5 border-t border-border/60 pt-3 text-[11px] text-muted-foreground tabular-nums">
        <span className="inline-flex items-center gap-1"><Clock size={12} aria-hidden /> {faNum(chapter.minutes)} دقیقه</span>
        <span className="inline-flex items-center gap-1"><BookOpen size={12} aria-hidden /> {faNum(vocabCount)} واژه</span>
        {hasGrammarTopics && (
          <span className="inline-flex items-center gap-1"><GraduationCap size={12} aria-hidden /> {faNum(chapter.grammarTopics.length)} گرامر</span>
        )}
        <div className="mr-auto flex items-center gap-2">
          <Progress value={learnedPct} className="h-1.5 w-14" />
          <span className="text-[11px] font-bold text-primary tabular-nums">{faNum(learnedPct)}٪</span>
        </div>
      </div>
    </button>
  );
}
