"use client";

import { Gamepad2, Layers, Play, RefreshCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

interface KpiStatusStateProps {
  mode: "loading" | "error" | "empty";
  isBookFiltered?: boolean;
  activeBookLabel?: string | null;
  onRetry?: () => void;
  onGoToGames?: () => void;
  onShowAllBooks?: () => void;
}

/**
 * حالت‌های بارگیری، خطا (با role="alert") و خالی (با CTA رفتن به آزمایشگاه و نمایش همهٔ کتاب‌ها) در داشبورد KPI.
 */
export function KpiStatusState({
  mode,
  isBookFiltered,
  activeBookLabel,
  onRetry,
  onGoToGames,
  onShowAllBooks,
}: KpiStatusStateProps) {
  if (mode === "loading") {
    return (
      <div className="space-y-3" aria-busy="true" aria-label="در حال بارگیری">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl bg-muted/70" />
          ))}
        </div>
        <div className="h-32 animate-pulse rounded-2xl bg-muted/70" />
        <div className="h-24 animate-pulse rounded-2xl bg-muted/70" />
      </div>
    );
  }

  if (mode === "error") {
    return (
      <div
        role="alert"
        className="flex flex-col items-center gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6 text-center"
      >
        <TriangleAlert size={26} className="text-amber-600 dark:text-amber-400" aria-hidden />
        <p className="text-[13px] font-bold">داشبورد بارگیری نشد</p>
        <p className="text-[12px] leading-6 text-muted-foreground">
          ارتباط با سرور برقرار نشد — اتصال را چک کن و دوباره تلاش کن.
        </p>
        {onRetry && (
          <Button size="sm" onClick={onRetry} className="min-h-10 rounded-lg px-4">
            <RefreshCw size={14} aria-hidden /> تلاش دوباره
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed p-7 text-center">
      <span
        className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
        aria-hidden
      >
        <Gamepad2 size={26} />
      </span>
      <p className="text-[13px] font-bold">
        {isBookFiltered && activeBookLabel
          ? `هنوز رُندی برای «${activeBookLabel}» در این بازه ثبت نشده`
          : "هنوز رُندی در این پنجره ثبت نشده"}
      </p>
      <p className="max-w-sm text-[12px] leading-6 text-muted-foreground">
        با شروع اولین دور در آزمایشگاه بازی‌ها، آمار بازگشت روزانه، نرخ تکمیل و خطاهای درسی همین‌جا بی‌نام ثبت می‌شود.
      </p>
      <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
        {onGoToGames && (
          <Button
            type="button"
            size="sm"
            onClick={onGoToGames}
            className="min-h-11 gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-extrabold text-white hover:bg-emerald-700"
          >
            <Play size={14} className="fill-current" aria-hidden />
            رفتن به آزمایشگاه بازی‌ها
          </Button>
        )}
        {isBookFiltered && onShowAllBooks && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onShowAllBooks}
            className="min-h-11 gap-1.5 rounded-xl px-3.5 text-xs font-bold"
          >
            <Layers size={14} aria-hidden />
            نمایش آمار همهٔ کتاب‌ها
          </Button>
        )}
      </div>
    </div>
  );
}
