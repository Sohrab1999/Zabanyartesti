"use client";

import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { faNum } from "@/components/book/games/shared";
import type { SurveyStats } from "@/lib/suggestion-votes-store";
import { OPEN_SURVEY_EVENT } from "../community-feedback-helpers";

interface SurveySummaryStripProps {
  stats: SurveyStats | null;
}

const LEVELS: readonly (5 | 4 | 3 | 2 | 1)[] = [5, 4, 3, 2, 1];

export function SurveySummaryStrip({ stats }: SurveySummaryStripProps) {
  const openSurvey = () => window.dispatchEvent(new CustomEvent(OPEN_SURVEY_EVENT));

  if (!stats || stats.count === 0) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 bg-muted/30 px-3.5 py-3">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Star size={16} className="shrink-0 text-amber-500" aria-hidden />
          <span>هنوز امتیازی ثبت نشده — اولین نفری باش که به تجربهٔ کتابخانه ویژن امتیاز می‌دهد.</span>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={openSurvey}
          className="min-h-10 shrink-0 gap-1.5 rounded-xl border-amber-500/40 bg-amber-500/10 px-3.5 text-xs font-bold text-amber-800 hover:bg-amber-500/20 dark:text-amber-300"
        >
          <Star size={14} className="fill-amber-500 text-amber-500" aria-hidden />
          ثبت امتیاز من
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/12">
            <Star size={20} className="fill-amber-500 text-amber-500" aria-hidden />
          </div>
          <div>
            <p className="text-sm font-bold tabular-nums text-foreground">
              {stats.avg.toLocaleString("fa-IR", { maximumFractionDigits: 1 })} از {faNum(5)}
            </p>
            <p className="text-xs text-muted-foreground tabular-nums">
              بر اساس نظر {faNum(stats.count)} کاربر
            </p>
          </div>
        </div>

        {stats.dist && (
          <div className="grid flex-1 max-w-xs grid-cols-5 gap-1.5" aria-label="توزیع امتیاز کاربران از ۱ تا ۵">
            {LEVELS.map((lvl) => {
              const c = stats.dist?.[lvl] ?? 0;
              const pct = stats.count > 0 ? Math.round((c / stats.count) * 100) : 0;
              return (
                <div key={lvl} className="space-y-1 text-center">
                  <div className="h-1.5 w-full overflow-hidden rounded-sm bg-muted">
                    <div
                      className="h-full bg-emerald-500 transition-[width]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="text-[11px] font-semibold tabular-nums text-muted-foreground">
                    {faNum(lvl)}★
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Button
        type="button"
        variant="outline"
        onClick={openSurvey}
        className="min-h-10 shrink-0 gap-1.5 rounded-xl border-amber-500/40 bg-background/80 px-3.5 text-xs font-bold text-amber-800 hover:bg-amber-500/15 dark:text-amber-300"
      >
        <Star size={14} className="fill-amber-500 text-amber-500" aria-hidden />
        ثبت یا ویرایش امتیاز
      </Button>
    </div>
  );
}
