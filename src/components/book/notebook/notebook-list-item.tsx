"use client";

import { CheckCircle2, CheckSquare, ChevronDown, Flame, Square } from "lucide-react";
import { cn } from "@/lib/utils";
import { faNum } from "@/components/book/games/shared";
import { EXPLAIN_NONE, formatJalali, formatNotebookCategory, type NotebookQ } from "./notebook-types";

export function NotebookHeader({ count }: { count: number }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div>
        <h2 className="flex items-center gap-2 text-[17px] font-black">
          <span aria-hidden>📓</span>
          دفتر خطاها
        </h2>
        <p className="mt-1 text-[12px] leading-6 text-muted-foreground">
          هر سؤالِ غلط این‌جا ثبت می‌شود تا همان‌ها را دوباره تمرین کنی
        </p>
      </div>
      <span
        className={cn(
          "text-[12px] font-black tabular-nums",
          count === 0 ? "text-primary" : "text-muted-foreground",
        )}
      >
        {count === 0 ? "دفتر خالی و سبز" : `${faNum(count)} سؤال ثبت‌شده`}
      </span>
    </div>
  );
}

export function NotebookListItem({
  entry, question, open, isActiveDesktop, isSelected,
  onToggleSelected, onToggleOpen, onResolveQuick,
}: {
  entry: { id: string; at: string; count?: number };
  question?: NotebookQ;
  open: boolean;
  isActiveDesktop?: boolean;
  isSelected: boolean;
  onToggleSelected: () => void;
  onToggleOpen: () => void;
  onResolveQuick: () => void;
}) {
  const repeatCount = typeof entry.count === "number" ? entry.count : 1;

  return (
    <div
      role="listitem"
      className={cn(
        "overflow-hidden rounded-2xl border bg-card transition-colors hover:border-primary/40",
        isActiveDesktop && "lg:border-primary lg:bg-primary/5 lg:ring-1 lg:ring-primary/25",
      )}
    >
      <div className="flex w-full items-start gap-1 p-2.5 sm:gap-1.5 sm:p-3">
        <button
          type="button"
          onClick={onToggleSelected}
          aria-pressed={isSelected}
          aria-label={isSelected ? "حذف از انتخاب تمرین گروهی" : "انتخاب برای تمرین گروهی"}
          title="انتخاب برای تمرین گروهی"
          className={cn(
            "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors",
            isSelected
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground/60 hover:bg-muted hover:text-foreground",
          )}
        >
          {isSelected ? <CheckSquare size={16} aria-hidden /> : <Square size={16} aria-hidden />}
        </button>

        <button
          type="button"
          onClick={onToggleOpen}
          aria-expanded={open}
          className="flex min-w-0 flex-1 items-start gap-2 p-1 text-right"
        >
          <span className="min-w-0 flex-1">
            {question ? (
              <span dir="ltr" className="font-en line-clamp-2 block break-words text-[13.5px] font-semibold leading-6">
                {question.text}
              </span>
            ) : (
              <span className="block space-y-1.5" aria-hidden>
                <span className="block h-3.5 w-4/5 animate-pulse rounded bg-muted" />
                <span className="block h-3.5 w-3/5 animate-pulse rounded bg-muted [animation-delay:120ms]" />
              </span>
            )}
            <span className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold tabular-nums text-muted-foreground">
              {question && (
                <>
                  <span className="font-bold text-foreground">{formatNotebookCategory(question.category)}</span>
                  <span aria-hidden>·</span>
                  <span>{question.lesson === 0 ? "مرور" : `درس ${faNum(question.lesson)}`}</span>
                  <span aria-hidden>·</span>
                </>
              )}
              {repeatCount > 1 && (
                <>
                  <span className="inline-flex items-center gap-0.5 font-black text-amber-700 dark:text-amber-300">
                    <Flame size={11} aria-hidden />
                    {faNum(repeatCount)} بار خطا
                  </span>
                  <span aria-hidden>·</span>
                </>
              )}
              <span>{formatJalali(entry.at)}</span>
            </span>
          </span>
          <ChevronDown
            size={16}
            aria-hidden
            className={cn(
              "mt-1 shrink-0 text-muted-foreground transition-transform lg:hidden",
              open && "rotate-180 text-primary",
            )}
          />
        </button>

        <button
          type="button"
          onClick={onResolveQuick}
          aria-label="ثبت این خطا به‌عنوان حل‌شده"
          title="حل شد — از دفتر حذف می‌شود"
          className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-muted-foreground/60 transition-colors hover:bg-emerald-500/10 hover:text-emerald-600"
        >
          <CheckCircle2 size={16} aria-hidden />
        </button>
      </div>

      {open && (
        <div className="space-y-2 border-t bg-muted/30 p-3.5 lg:hidden">
          {question ? (
            <>
              <div className="space-y-1.5" role="group" aria-label="گزینه‌های سؤال">
                {question.options.map((opt, i) => {
                  const isCorrect = i === question.answer;
                  return (
                    <div
                      key={i}
                      className={cn(
                        "flex items-center gap-2.5 rounded-xl border px-3 py-2",
                        isCorrect ? "border-primary bg-primary/10" : "border-border/60 bg-card opacity-70",
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold tabular-nums",
                          isCorrect ? "border-primary text-primary" : "border-muted-foreground/30 text-muted-foreground",
                        )}
                      >
                        {faNum(i + 1)}
                      </span>
                      <span dir="ltr" className={cn("font-en flex-1 text-[12.5px] leading-6", isCorrect && "font-bold text-primary")}>
                        {opt}
                      </span>
                      {isCorrect && <CheckCircle2 size={15} className="shrink-0 text-primary" aria-hidden />}
                    </div>
                  );
                })}
              </div>
              <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-2.5 text-[12px] leading-6">
                {question.explanation?.trim() ? question.explanation : EXPLAIN_NONE}
              </p>
            </>
          ) : (
            <p className="py-2 text-center text-[11.5px] text-muted-foreground">
              جزئیات این سؤال پیدا نشد — شاید از کتاب دیگری ثبت شده باشد.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
