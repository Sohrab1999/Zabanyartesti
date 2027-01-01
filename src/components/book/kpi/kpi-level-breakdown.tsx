"use client";

import { useState } from "react";
import { ArrowLeft, ChevronDown, ChevronUp } from "lucide-react";
import { faNum } from "@/lib/class-store";
import {
  parsePracticeTargetFromLevel,
  type KpiPracticeTarget,
} from "./kpi-action-helpers";
import { prettyLevel, type KpiLevelRow } from "./kpi-helpers";

const INITIAL_VISIBLE_LEVELS = 6;

/**
 * تفکیک خطاها بر اساس درس و اسکوپ با پرش مستقیم «تمرین این درس» و دکمهٔ بسط برای بیش از ۶ مورد.
 */
export function KpiLevelBreakdown({
  byLevel,
  onPracticeLesson,
}: {
  byLevel: KpiLevelRow[];
  onPracticeLesson?: (target: KpiPracticeTarget) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const maxLevelWrong = Math.max(1, ...byLevel.map((r) => r.wrongSum));
  const hiddenCount = Math.max(0, byLevel.length - INITIAL_VISIBLE_LEVELS);
  const visibleRows = expanded ? byLevel : byLevel.slice(0, INITIAL_VISIBLE_LEVELS);

  return (
    <section className="rounded-2xl border bg-card/60 p-4">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-[13px] font-black">خطاها به تفکیک درس و اسکوپ</h3>
        <span className="text-[11px] text-muted-foreground">«کدام درس تمرین می‌خواهد؟»</span>
      </div>
      {byLevel.length === 0 ? (
        <p className="mt-3 text-[12px] leading-6 text-muted-foreground">
          هنوز رویداد خطایی با برچسب سطح ثبت نشده — بازی‌های دارای درس (مثل تست برقی و آزمون) این سطرها را می‌سازند.
        </p>
      ) : (
        <>
          <ul className="mt-3 space-y-2.5">
            {visibleRows.map((r) => {
              const target = parsePracticeTargetFromLevel(r.level);
              return (
                <li key={r.level} className="text-[12px]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="truncate font-bold">{prettyLevel(r.level)}</span>
                    <div className="flex shrink-0 items-center gap-2.5">
                      <span className="text-[11px] tabular-nums text-muted-foreground">
                        {faNum(r.wrongSum)} خطا · {faNum(r.seeds)} رویداد
                      </span>
                      {target && onPracticeLesson && (
                        <button
                          type="button"
                          onClick={() => onPracticeLesson(target)}
                          className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-primary/10 px-2.5 text-[11px] font-bold text-primary transition-colors hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                        >
                          <span>تمرین این درس</span>
                          <ArrowLeft size={12} aria-hidden />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-gradient-to-l from-amber-400 to-amber-500"
                      style={{ width: `${Math.max(6, (r.wrongSum / maxLevelWrong) * 100)}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>

          {hiddenCount > 0 && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-expanded={expanded}
              className="mt-3 inline-flex min-h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-border/70 bg-background/60 px-3 text-xs font-bold text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              {expanded ? (
                <>
                  نمایش کمتر
                  <ChevronUp size={14} aria-hidden />
                </>
              ) : (
                <>
                  نمایش همه ({faNum(hiddenCount)} مورد دیگر)
                  <ChevronDown size={14} aria-hidden />
                </>
              )}
            </button>
          )}
        </>
      )}
    </section>
  );
}
