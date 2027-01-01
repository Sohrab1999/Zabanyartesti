"use client";

import { ArrowLeft, PlayCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type { ChapterMeta } from "@/data/types";
import { faNum } from "@/lib/utils";

export interface ContentsHeaderProps {
  subtitle: string;
  completedChapters: number;
  totalChapters: number;
  learnedWords: number;
  totalWords: number;
  bookPct: number;
  resumeChapter: ChapterMeta | null;
  isLastVisited: boolean;
  onOpenChapter: (chapterId: number) => void;
}

export function ContentsHeader({
  subtitle,
  completedChapters,
  totalChapters,
  learnedWords,
  totalWords,
  bookPct,
  resumeChapter,
  isLastVisited,
  onOpenChapter,
}: ContentsHeaderProps) {
  return (
    <>
      <div className="rise-in space-y-3 rounded-2xl border bg-card/80 p-5">
        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">فهرست مطالب</h1>
            <p className="mt-1 text-xs leading-6 text-muted-foreground">{subtitle}</p>
          </div>
          <div className="text-[11px] font-semibold text-muted-foreground tabular-nums">
            {faNum(completedChapters)} از {faNum(totalChapters)} فصل تکمیل‌شده · {faNum(learnedWords)} از {faNum(totalWords)} واژه ({faNum(bookPct)}٪)
          </div>
        </div>
        <Progress value={bookPct} className="h-2 w-full" aria-label="درصد پیشرفت کل کتاب" />
      </div>

      {resumeChapter && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/30 bg-card p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary">
              <PlayCircle size={20} aria-hidden />
            </span>
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                <span className="text-primary">{isLastVisited ? "آخرین فصل در حال مطالعه" : "پیشنهاد شروع مسیر"}</span>
                <span aria-hidden className="text-muted-foreground/50">·</span>
                <span className="font-semibold text-muted-foreground">{resumeChapter.number}</span>
              </div>
              <p className="text-xs font-bold text-foreground">
                {resumeChapter.titleFa} <span dir="ltr" className="font-en font-semibold text-muted-foreground">({resumeChapter.title})</span>
              </p>
            </div>
          </div>
          <Button size="sm" onClick={() => onOpenChapter(resumeChapter.id)} className="min-h-9 gap-1.5 whitespace-nowrap text-xs font-bold">
            ادامهٔ مطالعهٔ فصل <ArrowLeft size={14} aria-hidden />
          </Button>
        </div>
      )}
    </>
  );
}
