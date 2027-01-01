"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CircleHelp, Eraser, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import type { ReadingExercise } from "@/data/types";
import { summarizeExerciseProgress } from "./texts-prefs";
import { useReadingExerciseState } from "./use-reading-exercise-state";
import { ReadingExerciseItem } from "./reading-exercise-item";

export function ReadingExerciseBlock({
  readingId = "default",
  exercise,
  highlightTargets = true,
}: {
  readingId?: string;
  exercise: ReadingExercise;
  highlightTargets?: boolean;
}) {
  const { entry, setDraft, setGrade, toggleOpen, setAllOpen, clearDrafts } =
    useReadingExerciseState(readingId);
  const [filterMode, setFilterMode] = useState<"all" | "review">("all");
  const [clearedNotice, setClearedNotice] = useState(false);
  const clearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
    };
  }, []);

  const total = exercise.items.length;
  const allOpen = total > 0 && exercise.items.every((_, idx) => Boolean(entry.openMap[idx]));
  const draftCount = Object.keys(entry.drafts).length;
  const summary = useMemo(
    () => summarizeExerciseProgress(total, entry.grades),
    [total, entry.grades],
  );

  const visibleIndices = useMemo(() => {
    const all = exercise.items.map((_, idx) => idx);
    return filterMode === "all" ? all : all.filter((idx) => entry.grades[idx] === "review");
  }, [exercise.items, filterMode, entry.grades]);

  function handleClearDrafts() {
    clearDrafts();
    setClearedNotice(true);
    if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
    clearTimerRef.current = setTimeout(() => setClearedNotice(false), 2200);
  }

  return (
    <section
      className="space-y-4 border-t border-border/70 pt-5"
      aria-label="تمرین درک مطلب"
    >
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div className="space-y-0.5">
          <h4 className="flex items-center gap-1.5 text-[14px] font-black lg:text-[15px]">
            <CircleHelp size={16} className="text-primary" aria-hidden /> آزمایشگاه درک مطلب
          </h4>
          <p className="text-[12px] text-muted-foreground lg:text-[13px]">{exercise.instructionFa}</p>
          <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11.5px] font-semibold text-muted-foreground tabular-nums">
            <span>{faNum(summary.answeredCount)} از {faNum(summary.totalItems)} ارزیابی‌شده</span>
            {summary.correctCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-700 dark:text-emerald-400">{faNum(summary.correctCount)} درست</span>
              </>
            )}
            {summary.reviewCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-amber-700 dark:text-amber-400">{faNum(summary.reviewCount)} نیازمند مرور</span>
              </>
            )}
            {clearedNotice && (
              <>
                <span aria-hidden="true">·</span>
                <span role="status" className="text-primary">پیش‌نویس‌ها پاک شد</span>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex items-center rounded-lg bg-muted/60 p-0.5" role="group" aria-label="فیلتر سؤالات درک مطلب">
            <button
              type="button" onClick={() => setFilterMode("all")} aria-pressed={filterMode === "all"}
              className={cn(
                "min-h-10 rounded-md px-2.5 py-1 text-[11px] font-bold whitespace-nowrap tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:h-8 sm:min-h-0",
                filterMode === "all" ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground",
              )}
            >
              همه ({faNum(total)})
            </button>
            <button
              type="button" onClick={() => setFilterMode("review")} aria-pressed={filterMode === "review"}
              className={cn(
                "min-h-10 rounded-md px-2.5 py-1 text-[11px] font-bold whitespace-nowrap tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:h-8 sm:min-h-0",
                filterMode === "review" ? "bg-card text-amber-700 shadow-xs dark:text-amber-400" : "text-muted-foreground hover:text-foreground",
              )}
            >
              نیازمند مرور ({faNum(summary.reviewCount)})
            </button>
          </div>
          {draftCount > 0 && (
            <Button
              type="button" variant="ghost" size="sm" onClick={handleClearDrafts}
              className="min-h-10 gap-1.5 whitespace-nowrap text-[11px] font-bold text-muted-foreground hover:text-foreground sm:h-9 sm:min-h-0"
            >
              <Eraser size={13} aria-hidden /> پاک کردن پیش‌نویس‌ها
            </Button>
          )}
          <Button
            type="button" variant="outline" size="sm" onClick={() => setAllOpen(total, !allOpen)}
            className="min-h-10 gap-1.5 whitespace-nowrap text-[11px] font-bold sm:h-9 sm:min-h-0"
          >
            {allOpen ? <EyeOff size={13} aria-hidden /> : <Eye size={13} aria-hidden />}
            {allOpen ? "پنهان کردن همهٔ پاسخ‌ها" : "نمایش همهٔ پاسخ‌ها"}
          </Button>
        </div>
      </div>

      <p dir="ltr" className="font-en text-left text-[11.5px] text-muted-foreground lg:text-xs">{exercise.instruction}</p>

      {visibleIndices.length === 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-muted/35 px-4 py-3 text-xs text-muted-foreground">
          <span>فعلاً هیچ سؤالی با برچسب «نیاز به مرور» ثبت نشده است.</span>
          <Button type="button" variant="outline" size="sm" onClick={() => setFilterMode("all")} className="min-h-9 text-[11px] font-bold">
            نمایش همهٔ سؤالات
          </Button>
        </div>
      ) : (
        <ol className="divide-y divide-border/60">
          {visibleIndices.map((i) => (
            <ReadingExerciseItem
              key={`${readingId}:${i}`}
              index={i}
              item={exercise.items[i]}
              highlightTargets={highlightTargets}
              isOpen={Boolean(entry.openMap[i])}
              draft={entry.drafts[i] ?? ""}
              grade={entry.grades[i]}
              onDraftChange={(val) => setDraft(i, val)}
              onToggleOpen={(force) => toggleOpen(i, force)}
              onSetGrade={(g) => setGrade(i, g)}
            />
          ))}
        </ol>
      )}
    </section>
  );
}
