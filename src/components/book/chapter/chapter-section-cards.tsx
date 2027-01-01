"use client";

import {
  ArrowLeft, BookOpen, CheckCircle2, ClipboardList, FileText, GraduationCap, MessagesSquare, PlayCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Reading } from "@/data/types";
import { useBookData } from "@/lib/book-context";
import { useLearnedWords } from "@/lib/learned-store";
import { cn, faNum } from "@/lib/utils";
import { ReadingCard } from "../texts-view";
import { resolveChapterReadings, type ChapterCapabilities } from "./chapter-capabilities";
import type { ChapterStepId } from "./chapter-progress";
import { ChapterSampleWords } from "./chapter-sample-words";

const STEP_META: Record<ChapterStepId, { icon: typeof BookOpen; fallbackDesc: string }> = {
  vocab: { icon: BookOpen, fallbackDesc: "مرور واژگان کلیدی درس با کارت فلپ و روخوانی" },
  conv: { icon: MessagesSquare, fallbackDesc: "گفت‌وگوی درس با روایت صوتی هر جمله" },
  reading: { icon: FileText, fallbackDesc: "متن درس و کتاب کار با ترجمه روان فارسی" },
  grammar: { icon: GraduationCap, fallbackDesc: "ساختارها و نکات گرامری کلیدی فصل" },
  quiz: { icon: ClipboardList, fallbackDesc: "تست‌های آموزشی اختصاصی همین درس" },
};

export function ReadingsOfLesson({
  lesson, readings, onTabChange,
}: {
  lesson: number;
  readings?: readonly Reading[];
  onTabChange?: (tab: string) => void;
}) {
  const data = useBookData();
  const items = readings ?? resolveChapterReadings(data.readings, lesson);

  if (items.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
          <FileText size={24} className="text-muted-foreground" aria-hidden />
          <p className="text-sm font-bold text-foreground">برای این فصل متن ریدینگ مستقلی ثبت نشده است.</p>
          {onTabChange && (
            <Button type="button" size="sm" variant="outline" onClick={() => onTabChange("vocab")}>
              مرور واژگان این فصل
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  return <>{items.map((r) => <ReadingCard key={r.id} reading={r} />)}</>;
}

export function ChapterIntro({
  capabilities, completedStepIds = [], onTabChange,
}: {
  capabilities: ChapterCapabilities;
  completedStepIds?: readonly string[];
  onTabChange: (tab: string) => void;
}) {
  const { learned } = useLearnedWords();
  const { words, orderedSteps, grammarTopicsLabel } = capabilities;
  const doneSet = new Set(completedStepIds);
  const firstPending = orderedSteps.find((s) => !doneSet.has(s.id)) ?? null;
  const doneCount = orderedSteps.filter((s) => doneSet.has(s.id)).length;
  const hasStarted = doneCount > 0;

  function stepDesc(id: ChapterStepId): string {
    if (id === "vocab") return `${faNum(words.length)} واژه کلیدی درس با کارت فلپ و روخوانی`;
    if (id === "grammar" && grammarTopicsLabel) return grammarTopicsLabel;
    return STEP_META[id].fallbackDesc;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/25 bg-card p-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary">
            {firstPending ? <PlayCircle size={20} aria-hidden /> : <CheckCircle2 size={20} className="text-emerald-600 dark:text-emerald-400" aria-hidden />}
          </span>
          <div className="space-y-0.5">
            <p className="text-xs font-bold text-foreground">
              {firstPending ? (hasStarted ? "آمادهٔ ادامهٔ مسیر این فصل هستید" : "مسیر گام‌به‌گام یادگیری فصل") : "همهٔ گام‌های این فصل تکمیل شدند"}
            </p>
            <p className="text-[11px] text-muted-foreground tabular-nums">
              {faNum(doneCount)} از {faNum(orderedSteps.length)} گام تکمیل‌شده
            </p>
          </div>
        </div>
        <Button
          type="button" size="sm"
          onClick={() => onTabChange(firstPending ? firstPending.id : "vocab")}
          className="min-h-9 gap-1.5 whitespace-nowrap text-xs font-bold"
        >
          {firstPending ? `${hasStarted ? "ادامهٔ گام بعدی" : "شروع گام اول"}: ${firstPending.label}` : "مرور دوبارهٔ واژگان"}
          <ArrowLeft size={14} aria-hidden />
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {orderedSteps.map((step, i) => {
          const isDone = doneSet.has(step.id);
          const Icon = STEP_META[step.id].icon;
          return (
            <button
              key={step.id} type="button" onClick={() => onTabChange(step.id)}
              className={cn(
                `rise-in rise-in-${(i % 4) + 1}`,
                "group flex w-full flex-col rounded-2xl border bg-card p-4 text-right transition-colors hover:border-primary/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
                isDone && "border-emerald-500/40 bg-emerald-500/[0.03]",
              )}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon size={17} aria-hidden />
                </span>
                <span className={cn("inline-flex items-center gap-1 text-[11px] font-semibold tabular-nums", isDone ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground")}>
                  {isDone ? <><CheckCircle2 size={12} aria-hidden /> تکمیل شد</> : `گام ${faNum(i + 1)}`}
                </span>
              </div>
              <h3 className="mt-2.5 text-sm font-bold text-foreground transition-colors group-hover:text-primary">{step.label}</h3>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">{stepDesc(step.id)}</p>
            </button>
          );
        })}
      </div>

      <ChapterSampleWords words={words} learned={learned} onOpenVocab={() => onTabChange("vocab")} />
    </div>
  );
}
