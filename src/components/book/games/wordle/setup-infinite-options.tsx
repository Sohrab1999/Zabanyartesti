"use client";

import type { Dispatch, SetStateAction } from "react";
import { Flame, ShieldAlert, Sparkles } from "lucide-react";
import type { VocabEntry } from "@/data/types";
import { cn, faNum } from "@/lib/utils";
import { LEVELS, MIN_POOL } from "./constants";
import type { LessonOption } from "./wordle-engine";
import type { Mode, WordLevel } from "./types";

interface SetupInfiniteOptionsProps {
  mode: Mode;
  wordLen: WordLevel;
  setWordLen: Dispatch<SetStateAction<WordLevel>>;
  poolsByLen: Record<WordLevel, VocabEntry[]>;
  selectedLesson: number | null;
  setSelectedLesson: Dispatch<SetStateAction<number | null>>;
  eligibleLessons: LessonOption[];
  weakCount: number;
  hardMode: boolean;
  setHardMode: Dispatch<SetStateAction<boolean>>;
}

export function SetupInfiniteOptions({
  mode,
  wordLen,
  setWordLen,
  poolsByLen,
  selectedLesson,
  setSelectedLesson,
  eligibleLessons,
  weakCount,
  hardMode,
  setHardMode,
}: SetupInfiniteOptionsProps) {
  return (
    <div className="space-y-4">
      {mode === "infinite" && (
        <>
          <div>
            <p className="mb-2 text-[13px] font-bold">طول واژه؟</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="انتخاب طول واژهٔ حالت بی‌نهایت">
              {LEVELS.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setWordLen(n)}
                  aria-pressed={wordLen === n}
                  className={cn(
                    "min-h-11 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all",
                    wordLen === n
                      ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/25"
                      : "text-muted-foreground hover:bg-muted",
                  )}
                >
                  {faNum(n)} حرفی
                </button>
              ))}
            </div>
            {poolsByLen[wordLen].length < MIN_POOL && (
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                این کتاب {faNum(poolsByLen[wordLen].length)} واژهٔ {faNum(wordLen)}حرفی دارد — با شروع، دور با واژه‌های ۵حرفی ادامه می‌یابد.
              </p>
            )}
          </div>

          {eligibleLessons.length > 1 && (
            <div>
              <p className="mb-2 text-[13px] font-bold">محدودهٔ درس</p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="انتخاب درس برای حالت بی‌نهایت">
                <button
                  type="button"
                  onClick={() => setSelectedLesson(null)}
                  aria-pressed={selectedLesson === null}
                  className={cn(
                    "min-h-11 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all",
                    selectedLesson === null
                      ? "border-primary bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-muted",
                  )}
                >
                  همهٔ درس‌ها ({faNum(poolsByLen[wordLen].length)})
                </button>
                {eligibleLessons.map((opt) => (
                  <button
                    key={opt.lesson}
                    type="button"
                    onClick={() => setSelectedLesson(opt.lesson)}
                    aria-pressed={selectedLesson === opt.lesson}
                    className={cn(
                      "min-h-11 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all",
                      selectedLesson === opt.lesson
                        ? "border-primary bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:bg-muted",
                    )}
                  >
                    {opt.label} ({faNum(opt.count)})
                  </button>
                ))}
              </div>
            </div>
          )}

          {weakCount > 0 && (
            <div className="flex items-center gap-2 rounded-xl border border-teal-500/30 bg-teal-500/10 px-3 py-2 text-xs font-bold text-teal-700 dark:text-teal-300">
              <Sparkles size={15} aria-hidden className="shrink-0" />
              <span>تمرکز هوشمند روی {faNum(weakCount)} واژهٔ ضعیف تو در این استخر فعال است.</span>
            </div>
          )}
        </>
      )}

      <button
        type="button"
        role="switch"
        aria-checked={hardMode}
        onClick={() => setHardMode((v) => !v)}
        className={cn(
          "flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border p-3 text-right transition-all",
          hardMode ? "border-amber-500/50 bg-amber-500/10" : "border-border bg-muted/30 hover:bg-muted/50",
        )}
      >
        <span className="flex items-start gap-2.5">
          <span className={cn("mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", hardMode ? "bg-amber-500/20 text-amber-600 dark:text-amber-400" : "bg-muted text-muted-foreground")}>
            {hardMode ? <Flame size={16} aria-hidden /> : <ShieldAlert size={16} aria-hidden />}
          </span>
          <span>
            <span className="block text-[13px] font-black text-foreground">چالش سخت</span>
            <span className="block text-xs leading-5 text-muted-foreground">
              حروف سبز و زرد کشف‌شده باید در حدس بعدی به کار بروند.
            </span>
          </span>
        </span>
        <span
          aria-hidden
          className={cn(
            "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors",
            hardMode ? "bg-amber-500" : "bg-muted-foreground/30",
          )}
        >
          <span className={cn("inline-block h-5 w-5 rounded-full bg-white shadow transition-transform", hardMode ? "-translate-x-5" : "-translate-x-0.5")} />
        </span>
      </button>
    </div>
  );
}
