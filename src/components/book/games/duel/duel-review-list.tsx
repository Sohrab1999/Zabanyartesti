"use client";

import { useState } from "react";
import { ChevronDown, Sparkles } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { cn, faNum } from "@/lib/utils";
import type { DuelReviewEntry } from "./engine";

export interface DuelReviewListProps {
  entries: readonly DuelReviewEntry[];
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  srsAddedCount?: number;
  title?: string;
}

export function DuelReviewList({
  entries,
  open,
  onOpenChange,
  srsAddedCount = 0,
  title = "مرور سؤال‌ها و پاسخ‌های درست",
}: DuelReviewListProps) {
  const [innerOpen, setInnerOpen] = useState(false);
  const isOpen = open ?? innerOpen;
  const setOpen = onOpenChange ?? setInnerOpen;

  if (entries.length === 0) return null;

  const wrongCount = entries.filter((e) => e.myChoice !== e.answer).length;

  return (
    <div dir="rtl" className="w-full space-y-2 text-right">
      {srsAddedCount > 0 && (
        <div
          className="flex items-center justify-between gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-[11.5px] font-medium text-amber-800 dark:text-amber-300"
          role="status"
        >
          <span className="flex items-center gap-1.5">
            <Sparkles size={14} className="shrink-0 text-amber-700 dark:text-amber-300" aria-hidden />
            {faNum(srsAddedCount)} واژهٔ اشتباه به صف مرور هوشمند (SRS) اضافه شد
          </span>
        </div>
      )}

      <Collapsible open={isOpen} onOpenChange={setOpen}>
        <CollapsibleTrigger className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border bg-card px-4 py-2.5 text-[13px] font-bold transition-colors hover:bg-emerald-500/5">
          <span className="flex min-w-0 items-center gap-1.5">
            <span className="truncate">{title}</span>
            {wrongCount > 0 && (
              <>
                <span className="text-muted-foreground" aria-hidden>·</span>
                <span className="shrink-0 text-[11px] font-bold tabular-nums text-rose-700 dark:text-rose-400">
                  {faNum(wrongCount)} خطا
                </span>
              </>
            )}
          </span>
          <ChevronDown size={15} className={cn("shrink-0 transition-transform", isOpen && "rotate-180")} aria-hidden />
        </CollapsibleTrigger>

        <CollapsibleContent>
          <div className="mt-2 max-h-72 space-y-2 overflow-y-auto pl-1">
            {entries.map((q) => {
              const mine = q.myChoice;
              const answeredCorrectly = mine !== null && mine === q.answer;
              return (
                <div key={q.id} className="rounded-xl border bg-card p-3">
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <p dir="ltr" lang="en" className="min-w-0 flex-1 text-left text-xs font-bold leading-5">
                      {q.text}
                    </p>
                    <span
                      className={cn(
                        "shrink-0 text-[11px] font-bold",
                        mine === null
                          ? "text-muted-foreground"
                          : answeredCorrectly
                            ? "text-emerald-700 dark:text-emerald-300"
                            : "text-rose-700 dark:text-rose-400",
                      )}
                    >
                      {mine === null ? "بی‌پاسخ" : answeredCorrectly ? "درست" : "غلط"}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    {q.options.map((opt, oi) => (
                      <span
                        key={oi}
                        dir="ltr"
                        lang="en"
                        className={cn(
                          "rounded-lg border px-2 py-1 text-left text-[11px] leading-5",
                          oi === q.answer
                            ? "border-emerald-500/50 bg-emerald-500/10 font-bold text-emerald-800 dark:text-emerald-300"
                            : mine === oi
                              ? "border-rose-500/50 bg-rose-500/10 text-rose-700 line-through dark:text-rose-300"
                              : "text-muted-foreground",
                        )}
                      >
                        {opt}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
