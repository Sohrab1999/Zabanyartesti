"use client";

import { useMemo, useState } from "react";
import { ClipboardList, History, Play, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn, faNum } from "@/lib/utils";
import { fmtDate, fmtDuration, formatCategoryFa, type RecentAttempt } from "@/lib/stats-helpers";
import { extractHistoryCategories, filterAttemptsHistory } from "./stats-studio-helpers";

export function AttemptsHistorySection({
  recent,
  totalMinutes,
  onStartQuiz,
}: {
  recent: RecentAttempt[];
  totalMinutes: number;
  onStartQuiz?: () => void;
}) {
  const [categoryFilter, setCategoryFilter] = useState<string | "all">("all");
  const categories = useMemo(() => extractHistoryCategories(recent), [recent]);
  const activeCategory = categoryFilter === "all" || categories.includes(categoryFilter) ? categoryFilter : "all";
  const filteredRecent = useMemo(() => filterAttemptsHistory(recent, activeCategory), [recent, activeCategory]);

  return (
    <section className="space-y-3" aria-label="تاریخچه آزمون‌ها">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-base font-bold">
          <History size={17} className="text-primary" aria-hidden />
          تاریخچه آزمون‌ها
        </h2>
        {categories.length > 1 && (
          <select
            value={activeCategory}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="فیلتر دسته تاریخچه آزمون‌ها"
            className="min-h-9 rounded-lg border bg-card px-2.5 text-xs font-semibold text-foreground focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <option value="all">همه دسته‌ها ({faNum(recent.length)})</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        )}
      </div>

      {filteredRecent.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-2.5 p-8 text-center text-xs text-muted-foreground">
            <History size={24} className="opacity-45" aria-hidden />
            <p>هنوز آزمونی ثبت نشده — با اولین آزمون، روند پیشرفتت اینجا ثبت می‌شود.</p>
            {onStartQuiz && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onStartQuiz}
                className="min-h-9 gap-1.5 rounded-lg text-xs font-semibold focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Play size={13} aria-hidden />
                شروع اولین آزمون
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <ul className="divide-y">
              {filteredRecent.map((a, i) => {
                const acc = a.total ? Math.round((a.correct / a.total) * 100) : 0;
                return (
                  <li key={a.id} className={cn("flex flex-wrap items-center gap-x-4 gap-y-1.5 px-4 py-3 text-xs", i === 0 && "bg-primary/5")}>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted font-bold tabular-nums">
                      {faNum(filteredRecent.length - i)}
                    </span>
                    <div className="min-w-24">
                      <p className="font-semibold">{formatCategoryFa(a.category)}</p>
                      <p className="text-[11px] text-muted-foreground">{fmtDate(a.createdAt)}</p>
                    </div>
                    <span className="flex items-center gap-1 tabular-nums text-muted-foreground">
                      <ClipboardList size={12} aria-hidden />
                      {faNum(a.correct)} از {faNum(a.total)}
                    </span>
                    <span className="flex items-center gap-1 tabular-nums text-muted-foreground">
                      <Timer size={12} aria-hidden />
                      {fmtDuration(a.duration)}
                    </span>
                    <div className="mr-auto flex w-28 items-center gap-2">
                      <Progress value={acc} className="h-1.5 flex-1" />
                      <span className={cn("shrink-0 text-[11px] font-bold tabular-nums", acc >= 80 ? "text-primary" : acc >= 50 ? "text-amber-600 dark:text-amber-400" : "text-destructive")}>
                        {faNum(acc)}٪
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
      )}

      {totalMinutes > 0 && (
        <p className="text-center text-[11px] tabular-nums text-muted-foreground">
          مجموع زمان {faNum(recent.length)} آزمون آخر: حدود {faNum(totalMinutes)} دقیقه
        </p>
      )}
    </section>
  );
}
