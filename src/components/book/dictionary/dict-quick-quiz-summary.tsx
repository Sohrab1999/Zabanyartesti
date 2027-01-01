"use client";

import { Brain, RotateCw, Trophy, Zap } from "lucide-react";
import type { QuickQuizQuestion } from "@/lib/dictionary/quick-quiz-generator";
import { cn, faNum } from "@/lib/utils";

/** دکمهٔ جمع‌وجور راه‌اندازی تمرین سریع ۳۰ ثانیه‌ای در هدر دیکشنری */
export function DictQuickQuizTrigger({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      aria-expanded={open}
      onClick={onToggle}
      className="inline-flex h-9 w-full items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-primary/35 bg-primary/10 px-2 text-[11px] font-bold text-primary transition-colors hover:bg-primary/15 sm:h-8 sm:w-auto sm:gap-1.5 sm:px-2.5 sm:text-[11.5px]"
    >
      <Zap size={13} className="shrink-0" aria-hidden />
      <span>
        {open ? "بستن تمرین" : (<><span className="sm:hidden">تمرین سریع</span><span className="hidden sm:inline">تمرین سریع ۳۰ ثانیه‌ای</span></>)}
      </span>
    </button>
  );
}

/** کارت خلاصهٔ امتیاز و ارسال خطاها به مرور روزانه در پایان تمرین سریع */
export function DictQuickQuizSummary({
  correctCount,
  totalCount,
  elapsedSeconds,
  missed,
  sentToSrs,
  onRestart,
  onAddMissedToSrs,
  onSelectWord,
}: {
  correctCount: number;
  totalCount: number;
  elapsedSeconds: number;
  missed: readonly QuickQuizQuestion[];
  sentToSrs: boolean;
  onRestart: () => void;
  onAddMissedToSrs: () => void;
  onSelectWord: (word: string) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-primary/25 bg-primary/5 p-3">
        <div className="flex items-center gap-2">
          <Trophy size={18} className="text-amber-500" aria-hidden />
          <div>
            <p className="text-sm font-black">امتیاز شما: {faNum(correctCount)} از {faNum(totalCount)}</p>
            <p className="text-[11px] text-muted-foreground">زمان سپری‌شده: {faNum(elapsedSeconds)} ثانیه</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onRestart}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-primary/35 bg-card px-3 text-xs font-bold text-primary transition-colors hover:bg-primary/10"
        >
          <RotateCw size={13} aria-hidden />
          <span>دور جدید</span>
        </button>
      </div>

      {missed.length > 0 && (
        <div className="space-y-2 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-amber-800 dark:text-amber-200">
              واژگان نیازمند مرور ({faNum(missed.length)} مورد):
            </p>
            <button
              type="button"
              disabled={sentToSrs}
              onClick={onAddMissedToSrs}
              className={cn(
                "inline-flex min-h-8 items-center gap-1.5 rounded-md border px-2.5 text-[11px] font-bold transition-colors",
                sentToSrs
                  ? "border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                  : "border-primary/40 bg-primary text-primary-foreground hover:opacity-90",
              )}
            >
              <Brain size={12} aria-hidden />
              <span>{sentToSrs ? "خطاها به مرور اضافه شد" : "افزودن خطاها به مرور"}</span>
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {missed.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectWord(m.headword)}
                className="font-en rounded-md border border-border/75 bg-card px-2 py-1 text-[11.5px] font-bold text-foreground transition-colors hover:border-primary/50 hover:text-primary"
              >
                {m.headword}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
