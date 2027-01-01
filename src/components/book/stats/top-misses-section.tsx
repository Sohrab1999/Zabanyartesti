"use client";

import { Crosshair, Play } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn, faNum } from "@/lib/utils";
import { setPracticeIds } from "@/lib/practice-store";
import { formatCategoryFa, type TopMiss } from "@/lib/stats-helpers";
import type { ViewId } from "../app-header";

export function TopMissesSection({
  topMisses,
  onNavigate,
}: {
  topMisses: TopMiss[];
  onNavigate?: (v: ViewId) => void;
}) {
  if (topMisses.length === 0) return null;

  return (
    <section className="space-y-3" aria-label="سؤال‌های پراشتباه">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-base font-bold">
          <Crosshair size={17} className="text-destructive" aria-hidden />
          سؤال‌های پراشتباه تو
        </h2>
        <Button
          type="button"
          size="sm"
          className="min-h-9 gap-1.5 rounded-lg text-xs font-semibold"
          onClick={() => {
            setPracticeIds(topMisses.map((m) => m.id));
            toast.success("دور تمرین آماده شد — در صفحه آزمون شروع کن.");
            onNavigate?.("quiz");
          }}
        >
          <Play size={14} aria-hidden />
          تمرین این سؤال‌ها
        </Button>
      </div>
      <Card>
        <CardContent className="p-0">
          <ul className="divide-y">
            {topMisses.map((m, i) => (
              <li key={m.id} className="flex items-start gap-3 px-4 py-3">
                <span
                  className={cn(
                    "mt-0.5 flex h-7 shrink-0 items-center justify-center rounded-lg px-2 text-[11px] font-bold tabular-nums",
                    m.misses >= 3
                      ? "bg-destructive/15 text-destructive"
                      : "bg-amber-500/15 text-amber-700 dark:text-amber-400",
                  )}
                >
                  ×{faNum(m.misses)}
                </span>
                <div className="min-w-0 flex-1">
                  <p dir="ltr" className="font-en text-left text-xs font-semibold leading-6">
                    {m.text}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {formatCategoryFa(m.category)} — پاسخ درست:{" "}
                    <span dir="ltr" className="font-en font-semibold text-primary">
                      {m.options[m.answer]}
                    </span>
                  </p>
                </div>
                <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
                  {faNum(i + 1)}
                </span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
      <p className="text-center text-[11px] text-muted-foreground">
        بر اساس ۱۵۰ آزمون آخر — با هر مرور، تسلط روی این سؤال‌ها سریع‌تر تثبیت می‌شود.
      </p>
    </section>
  );
}
