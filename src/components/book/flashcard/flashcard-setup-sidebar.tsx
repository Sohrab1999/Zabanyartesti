"use client";

import { ArrowLeft, BarChart3, Brain, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn, faNum } from "@/lib/utils";
import type { ViewId } from "../app-header";
import type { BookSrsBoxBucket } from "../review/review-metrics";
import type { FlashcardSessionSize } from "./flashcard-prefs";

export interface FlashcardSetupSidebarProps {
  boxBuckets: readonly BookSrsBoxBucket[];
  dueCount: number;
  unlearnedCount: number;
  weakCount: number;
  poolLength: number;
  weakOnly: boolean;
  starredOnly: boolean;
  sessionSize: FlashcardSessionSize;
  onStart: () => void;
  onNavigate?: (v: ViewId) => void;
}

const BAR_TONES: readonly string[] = [
  "bg-muted-foreground/45",
  "bg-amber-500/75",
  "bg-amber-500",
  "bg-sky-500/85",
  "bg-teal-500/85",
  "bg-emerald-500",
];

/**
 * ستون کناری دسکتاپ تنظیمات فلاش‌کارت (هم‌سبک با ReviewSetupView):
 * نمودار توزیع ۵ جعبهٔ SRS، پل سریع به «مرور هوشمند امروز» هنگام وجود کارت سررسید و کارت شروع جلسه.
 */
export function FlashcardSetupSidebar({
  boxBuckets,
  dueCount,
  unlearnedCount,
  weakCount,
  poolLength,
  weakOnly,
  starredOnly,
  sessionSize,
  onStart,
  onNavigate,
}: FlashcardSetupSidebarProps) {
  const maxBucket = Math.max(1, ...boxBuckets.map((b) => b.count));
  const poolLabel =
    weakOnly && starredOnly
      ? "ضعیف + ستاره‌دار"
      : weakOnly
        ? "دور ضعیف"
        : starredOnly
          ? "ستاره‌دارها"
          : "محدودهٔ فعلی";

  return (
    <div className="mt-4 space-y-4 lg:mt-0">
      <Card className="rise-in-1">
        <CardContent className="space-y-3 p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-1.5 text-[13px] font-black">
              <BarChart3 size={15} className="text-primary" aria-hidden />
              توزیع تسلط محدودهٔ انتخابی
            </h3>
            <span className="text-[11px] font-bold tabular-nums text-muted-foreground">
              {faNum(poolLength)} واژه
            </span>
          </div>

          <div
            className="space-y-2"
            role="list"
            aria-label="توزیع واژگان محدوده در جعبه‌های SRS"
          >
            {boxBuckets.map((b) => {
              const pct = b.count > 0 ? Math.max(6, Math.round((b.count / maxBucket) * 100)) : 0;
              return (
                <div key={b.box} role="listitem" className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="truncate font-medium text-muted-foreground">{b.label}</span>
                    <span className="shrink-0 font-black tabular-nums text-foreground">
                      {faNum(b.count)}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted/60">
                    <div
                      className={cn("h-full rounded-full transition-all", BAR_TONES[b.box] ?? "bg-primary")}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {dueCount > 0 && onNavigate && (
        <Card className="border-emerald-500/35 bg-emerald-500/5 rise-in-1">
          <CardContent className="space-y-2.5 p-4">
            <div className="flex items-center gap-2">
              <Brain size={16} className="shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden />
              <p className="text-[12.5px] font-black text-foreground">
                {faNum(dueCount)} کارت آمادهٔ مرور امروز داری
              </p>
            </div>
            <p className="text-[11px] leading-5 text-muted-foreground">
              مرور سررسیدهای روزانه با الگوریتم SM-2 بیشترین اثر را روی ماندگاری حافظه دارد.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onNavigate("review")}
              className="h-9 w-full justify-between border-emerald-500/40 text-[12px] font-bold text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-300"
            >
              <span>رفتن به مرور هوشمند امروز</span>
              <ArrowLeft size={14} aria-hidden />
            </Button>
          </CardContent>
        </Card>
      )}

      <Card className="rise-in-2">
        <CardContent className="space-y-3.5 p-5">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl border border-primary/20 bg-primary/8 p-2.5">
              <p className="text-base font-black tabular-nums text-primary">{faNum(unlearnedCount)}</p>
              <p className="text-[11px] text-muted-foreground">یادنگرفته</p>
            </div>
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/8 p-2.5">
              <p className="text-base font-black tabular-nums text-amber-600 dark:text-amber-400">
                {faNum(weakCount)}
              </p>
              <p className="text-[11px] text-muted-foreground">ضعیف</p>
            </div>
            <div className="rounded-xl bg-muted/60 p-2.5">
              <p className="text-base font-black tabular-nums">{faNum(poolLength)}</p>
              <p className="truncate text-[11px] text-muted-foreground">{poolLabel}</p>
            </div>
          </div>

          <Button size="lg" className="h-12 w-full gap-2 text-base tabular-nums" onClick={onStart}>
            <Play size={18} aria-hidden />
            شروع دور تمرین ({faNum(Math.min(sessionSize, poolLength || sessionSize))} کارت)
          </Button>

          <p className="rounded-xl bg-muted/60 p-3 text-[11px] leading-5 text-muted-foreground">
            میان‌برها: <kbd className="rounded bg-background px-1 font-en">Space</kbd> چرخش ·{" "}
            <kbd className="rounded bg-background px-1 font-en">1/2/3</kbd> درجه ·{" "}
            <kbd className="rounded bg-background px-1 font-en">S</kbd> تلفظ ·{" "}
            <kbd className="rounded bg-background px-1 font-en">F</kbd> ستاره ·{" "}
            <kbd className="rounded bg-background px-1 font-en">Ctrl+Z</kbd> واگرد
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
