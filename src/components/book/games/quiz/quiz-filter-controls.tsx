"use client";

import { ClipboardCheck, Gauge, Hourglass, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { CATEGORY_OPTIONS, COUNT_OPTIONS, LEVEL_OPTIONS, TIMED_OPTIONS, levelBadgeClass } from "./constants";
import type { FeedbackMode, PoolMeta } from "./types";

export interface QuizFilterControlsProps {
  lessonOptions: { value: string; label: string }[];
  poolMeta: PoolMeta | null;
  category: string; setCategory: (v: string) => void;
  lesson: string; setLesson: (v: string) => void;
  count: number; setCount: (c: number) => void;
  level: string; setLevel: (v: string) => void;
  timed: number; setTimed: (v: number) => void;
  feedbackMode?: FeedbackMode; setFeedbackMode?: (v: FeedbackMode) => void;
}

export function QuizFilterControls({
  lessonOptions, poolMeta, category, setCategory, lesson, setLesson,
  count, setCount, level, setLevel, timed, setTimed,
  feedbackMode = "instant", setFeedbackMode,
}: QuizFilterControlsProps) {
  return (
    <div className="space-y-4">
      <div>
        <p className="mb-2 text-[13px] font-bold">۱. دسته سؤال</p>
        <div className="grid grid-cols-3 gap-2">
          {CATEGORY_OPTIONS.map((o) => (
            <button
              key={o.value} type="button" aria-pressed={category === o.value}
              onClick={() => setCategory(o.value)}
              className={cn(
                "min-h-10 rounded-xl border px-3 py-2 text-[12px] font-bold transition-all",
                category === o.value ? "border-primary bg-primary/10 text-primary shadow-sm" : "text-muted-foreground hover:bg-muted",
              )}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-[13px] font-bold">۲. محدوده درس</p>
        <div className="flex flex-wrap gap-2">
          {lessonOptions.map((o) => (
            <button
              key={o.value} type="button" aria-pressed={lesson === o.value}
              onClick={() => setLesson(o.value)}
              className={cn(
                "min-h-9 rounded-lg border px-3.5 py-1.5 text-[12px] font-bold transition-all",
                lesson === o.value ? "border-primary bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted",
              )}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-[13px] font-bold">۳. تعداد سؤال</p>
        <div className="grid grid-cols-4 gap-2">
          {COUNT_OPTIONS.map((c) => (
            <button
              key={c} type="button" aria-pressed={count === c}
              onClick={() => setCount(c)}
              className={cn(
                "min-h-10 rounded-xl border p-2.5 text-sm font-black tabular-nums transition-all",
                count === c ? "border-primary bg-primary/10 text-primary shadow-sm" : "text-muted-foreground hover:bg-muted",
              )}
            >
              {c.toLocaleString("fa-IR")}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 flex items-center gap-1.5 text-[13px] font-bold">
          <span>۴. سطح دشواری</span>
          <Gauge size={13} className="text-muted-foreground" aria-hidden />
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {LEVEL_OPTIONS.map((o) => (
            <button
              key={o.value} type="button" onClick={() => setLevel(o.value)} aria-pressed={level === o.value}
              className={cn(
                "flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl border px-2 py-2 text-[12px] font-black transition-all",
                level === o.value ? levelBadgeClass(o.value) + " shadow-sm ring-1 ring-current/30" : "text-muted-foreground hover:bg-muted",
              )}
            >
              <span>{o.label}</span>
              {poolMeta && o.value !== "all" && (
                <span className="text-[11px] font-semibold tabular-nums opacity-75">
                  {(poolMeta.byLevel[o.value] ?? 0).toLocaleString("fa-IR")} سؤال
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 flex flex-wrap items-center gap-2 text-[13px] font-bold">
          <span>۵. حالت زمان‌دار (کنکوری)</span>
          {timed > 0 && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 dark:text-amber-300">
              <Hourglass size={11} aria-hidden /> فعال
            </span>
          )}
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {TIMED_OPTIONS.map((o) => (
            <button
              key={o.value} type="button" onClick={() => setTimed(o.value)} aria-pressed={timed === o.value}
              className={cn(
                "min-h-10 rounded-xl border p-2.5 text-[12px] font-black tabular-nums transition-all",
                timed === o.value ? "border-amber-500 bg-amber-500/10 text-amber-700 shadow-sm dark:text-amber-300" : "text-muted-foreground hover:bg-muted",
              )}
            >
              {o.label}
            </button>
          ))}
        </div>
        {timed > 0 && (
          <p className="mt-2 flex items-start gap-1.5 rounded-xl border border-amber-500/25 bg-amber-500/10 p-2.5 text-[11.5px] leading-6 text-amber-800 dark:text-amber-200">
            <Hourglass size={13} className="mt-1 shrink-0" aria-hidden />
            <span>
              برای هر سؤال فقط <strong className="tabular-nums">{timed.toLocaleString("fa-IR")}</strong> ثانیه وقت داری؛ وقت که تمام شود، سؤال بدون پاسخ در دفتر اشتباهات ثبت می‌شود.
            </span>
          </p>
        )}
      </div>

      {setFeedbackMode && (
        <div>
          <p className="mb-2 flex items-center gap-1.5 text-[13px] font-bold">
            <span>۶. شیوهٔ تصحیح</span>
            <ClipboardCheck size={13} className="text-muted-foreground" aria-hidden />
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            <button
              type="button" aria-pressed={feedbackMode === "instant"}
              onClick={() => setFeedbackMode("instant")}
              className={cn(
                "flex flex-col items-start gap-0.5 rounded-xl border p-3 text-right transition-all",
                feedbackMode === "instant" ? "border-primary bg-primary/10 text-primary shadow-sm" : "text-muted-foreground hover:bg-muted",
              )}
            >
              <span className="flex items-center gap-1.5 text-[12px] font-black">
                <Zap size={13} aria-hidden /> بازخورد آنی (آموزشی)
              </span>
              <span className="text-[11px] font-medium text-muted-foreground">
                نمایش کلید و توضیح بلافاصله پس از انتخاب گزینه
              </span>
            </button>
            <button
              type="button" aria-pressed={feedbackMode === "exam"}
              onClick={() => setFeedbackMode("exam")}
              className={cn(
                "flex flex-col items-start gap-0.5 rounded-xl border p-3 text-right transition-all",
                feedbackMode === "exam" ? "border-violet-500 bg-violet-500/10 text-violet-700 shadow-sm dark:text-violet-300" : "text-muted-foreground hover:bg-muted",
              )}
            >
              <span className="flex items-center gap-1.5 text-[12px] font-black">
                <ClipboardCheck size={13} aria-hidden /> شبیه‌ساز امتحان (تصحیح در پایان)
              </span>
              <span className="text-[11px] font-medium text-muted-foreground">
                بدون لو رفتن کلید · امکان تغییر پاسخ تا ثبت نهایی
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
