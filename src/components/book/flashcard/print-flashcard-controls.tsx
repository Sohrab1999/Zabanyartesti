"use client";

import { FileText, Layers } from "lucide-react";
import { cn, faNum } from "@/lib/utils";
import {
  PRINT_CARD_LIMITS,
  type PrintBatchRange,
  type PrintCardLimit,
  type PrintLayoutMode,
} from "./print-brochure-helpers";

interface PrintFlashcardControlsProps {
  mode: PrintLayoutMode;
  onModeChange: (mode: PrintLayoutMode) => void;
  includePhonetic: boolean;
  onTogglePhonetic: () => void;
  includeExample: boolean;
  onToggleExample: () => void;
  maxCardsLimit: PrintCardLimit;
  onLimitChange: (limit: PrintCardLimit) => void;
  batches: readonly PrintBatchRange[];
  activeBatchIndex: number;
  onSelectBatch: (index: number) => void;
  totalEntries: number;
}

export function PrintFlashcardControls({
  mode,
  onModeChange,
  includePhonetic,
  onTogglePhonetic,
  includeExample,
  onToggleExample,
  maxCardsLimit,
  onLimitChange,
  batches,
  activeBatchIndex,
  onSelectBatch,
  totalEntries,
}: PrintFlashcardControlsProps) {
  const activeBatch = batches[activeBatchIndex];

  return (
    <div className="min-w-0 space-y-3">
      {/* انتخاب حالت چاپ دورو یا یک‌رو */}
      <div className="grid grid-cols-2 gap-2" role="group" aria-label="حالت چیدمان چاپ">
        <button
          type="button"
          aria-pressed={mode === "duplex"}
          onClick={() => onModeChange("duplex")}
          className={cn(
            "flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-center text-xs font-bold leading-snug transition-colors",
            mode === "duplex"
              ? "border-primary bg-primary/12 text-primary"
              : "bg-card text-muted-foreground hover:text-foreground",
          )}
        >
          <Layers size={15} className="shrink-0" aria-hidden />
          <span>چاپ دورو (آینه‌ای)</span>
        </button>
        <button
          type="button"
          aria-pressed={mode === "single"}
          onClick={() => onModeChange("single")}
          className={cn(
            "flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-center text-xs font-bold leading-snug transition-colors",
            mode === "single"
              ? "border-primary bg-primary/12 text-primary"
              : "bg-card text-muted-foreground hover:text-foreground",
          )}
        >
          <FileText size={15} className="shrink-0" aria-hidden />
          <span>چاپ یک‌رو (مطالعه)</span>
        </button>
      </div>

      {/* گزینه‌های محتوای کارت و سقف تعداد */}
      <div className="min-w-0 space-y-2.5 rounded-xl border bg-muted/30 p-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="جزئیات روی کارت">
          <button
            type="button"
            aria-pressed={includePhonetic}
            onClick={onTogglePhonetic}
            className={cn(
              "min-h-10 rounded-lg border px-3 text-xs font-bold transition-colors",
              includePhonetic
                ? "border-teal-500/40 bg-teal-500/15 text-teal-700 dark:text-teal-300"
                : "bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            تلفظ فونتیک (IPA)
          </button>
          <button
            type="button"
            aria-pressed={includeExample}
            onClick={onToggleExample}
            className={cn(
              "min-h-10 rounded-lg border px-3 text-xs font-bold transition-colors",
              includeExample
                ? "border-teal-500/40 bg-teal-500/15 text-teal-700 dark:text-teal-300"
                : "bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            جمله مثال
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5">
          <span className="text-[11px] font-bold text-muted-foreground">تعداد کارت در هر نوبت:</span>
          <div className="flex items-center gap-1.5" role="group" aria-label="تعداد کارت در هر نوبت چاپ">
            {PRINT_CARD_LIMITS.map((lim) => (
              <button
                key={lim}
                type="button"
                aria-pressed={maxCardsLimit === lim}
                onClick={() => onLimitChange(lim)}
                className={cn(
                  "min-h-10 min-w-10 rounded-lg border px-2.5 text-xs font-bold tabular-nums transition-colors",
                  maxCardsLimit === lim
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-card text-muted-foreground hover:text-foreground",
                )}
              >
                {faNum(lim)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* انتخاب‌گر بسته هنگام بیش از یک نوبت چاپ */}
      {batches.length > 1 && activeBatch && (
        <div className="min-w-0 space-y-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3">
          <p className="text-xs font-semibold leading-5 text-amber-800 dark:text-amber-200">
            مجموع {faNum(totalEntries)} واژه در {faNum(batches.length)} بستهٔ قابل چاپ تقسیم شد — بستهٔ فعال:{" "}
            <span className="font-bold">
              کارت {faNum(activeBatch.start + 1)} تا {faNum(activeBatch.end)}
            </span>
          </p>
          <div
            className="flex items-center gap-1.5 overflow-x-auto pb-1 [scrollbar-width:thin]"
            role="group"
            aria-label="انتخاب بسته چاپی"
          >
            {batches.map((b) => (
              <button
                key={b.index}
                type="button"
                aria-pressed={b.index === activeBatchIndex}
                onClick={() => onSelectBatch(b.index)}
                className={cn(
                  "min-h-10 shrink-0 whitespace-nowrap rounded-lg border px-3 text-[11px] font-bold tabular-nums transition-colors",
                  b.index === activeBatchIndex
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-amber-500/35 bg-card text-foreground hover:bg-muted",
                )}
              >
                بسته {faNum(b.index + 1)} ({faNum(b.start + 1)} تا {faNum(b.end)})
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
