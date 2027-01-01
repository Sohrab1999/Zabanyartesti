"use client";

import { useState } from "react";
import { CalendarRange } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn, faNum } from "@/lib/utils";
import { CompareBookIcon } from "./compare-book-card";
import { HEAT_LEGEND, heatClass, type BookMetaRow, type BookRow } from "./compare-types";

function formatKeyFa(key: string): string {
  const [y, m, d] = key.split("-").map(Number);
  if (!y || !m || !d) return key;
  try {
    return new Date(y, m - 1, d).toLocaleDateString("fa-IR", { month: "long", day: "numeric" });
  } catch {
    return key;
  }
}

interface PickedHeatCell {
  bookId: string;
  gradeLabel: string;
  dayKey: string;
  count: number;
}

export function CompareHeatmapCard({
  rangeDays,
  rows,
  heatmap,
  dayKeys,
}: {
  rangeDays: number;
  rows: { meta: BookMetaRow; row: BookRow | null }[];
  heatmap?: Record<string, Record<string, number>>;
  dayKeys: string[];
}) {
  const [picked, setPicked] = useState<PickedHeatCell | null>(null);

  return (
    <Card className="rise-in" aria-label={`نقشه حرارتی فعالیت ${faNum(rangeDays)} روز اخیر به تفکیک کتاب`}>
      <CardContent className="space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-2 text-sm font-bold">
            <CalendarRange size={15} className="text-primary" aria-hidden />
            فعالیت {faNum(rangeDays)} روز اخیر
          </p>
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <span>کم</span>
            {HEAT_LEGEND.map((n) => (
              <span key={n} aria-hidden className={cn("h-3 w-3 rounded-[3px] border border-black/5 dark:border-white/5", heatClass(n))} />
            ))}
            <span>زیاد</span>
          </div>
        </div>

        <div className="space-y-3.5">
          {rows.map(({ meta, row }) => {
            const heat = heatmap?.[meta.id];
            const hasHeat = !!heat && Object.keys(heat).length > 0;
            const activeDays = hasHeat ? Object.values(heat).filter((n) => n > 0).length : 0;
            return (
              <div key={meta.id} className="flex items-start gap-3">
                <div className="flex w-32 shrink-0 items-center gap-2 pt-0.5">
                  <span className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-md", meta.soft, meta.text)}>
                    <CompareBookIcon iconKey={meta.iconKey} size={14} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-bold">{meta.gradeLabel}</p>
                    {hasHeat ? (
                      <p className="text-[11px] tabular-nums text-muted-foreground">{faNum(activeDays)} روز فعال</p>
                    ) : row != null && row.attempts > 0 ? (
                      <p className="text-[11px] tabular-nums text-muted-foreground">{faNum(row.attempts)} آزمون (قدیمی)</p>
                    ) : null}
                  </div>
                </div>
                {hasHeat ? (
                  <div dir="ltr" className="flex min-w-0 flex-1 flex-wrap gap-[3px]">
                    {dayKeys.map((k) => {
                      const n = heat[k] ?? 0;
                      const isSelected = picked?.bookId === meta.id && picked.dayKey === k;
                      const label = `${meta.gradeLabel} — ${formatKeyFa(k)} — ${n > 0 ? `${faNum(n)} آزمون` : "بدون فعالیت"}`;
                      return (
                        <button
                          key={k}
                          type="button"
                          title={label}
                          aria-label={label}
                          aria-pressed={isSelected}
                          onClick={() => setPicked({ bookId: meta.id, gradeLabel: meta.gradeLabel, dayKey: k, count: n })}
                          className={cn(
                            "block h-3 w-3 rounded-[3px] border border-black/5 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:border-white/5",
                            heatClass(n),
                            isSelected && "scale-125 ring-2 ring-foreground",
                          )}
                        />
                      );
                    })}
                  </div>
                ) : (
                  <p className="flex-1 self-center text-[11px] text-muted-foreground">بدون فعالیت در ۹۰ روز اخیر</p>
                )}
              </div>
            );
          })}
        </div>

        <div role="status" aria-live="polite" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/40 px-3.5 py-2 text-xs">
          {picked ? (
            <>
              <span className="font-semibold text-foreground">{picked.gradeLabel} · {formatKeyFa(picked.dayKey)}</span>
              <span className="tabular-nums text-muted-foreground">
                {picked.count > 0 ? `${faNum(picked.count)} آزمون ثبت‌شده` : "آزمونی در این روز ثبت نشده است"}
              </span>
            </>
          ) : (
            <span className="text-[11px] text-muted-foreground">
              روی هر خانهٔ تقویم لمس یا کلیک کنید تا جزئیات همان روز نمایش داده شود.
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
