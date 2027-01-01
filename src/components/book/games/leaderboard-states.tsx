"use client";

import { Gamepad2, Play, RefreshCw, TriangleAlert, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

/** حالت خالی رده‌بندی هفتگی یک بازی با CTA شروع فوری */
export function LeaderboardEmptyState({
  selectedName,
  onPlayGame,
}: {
  selectedName: string;
  onPlayGame: () => void;
}) {
  return (
    <div dir="rtl" className="rounded-3xl border border-dashed bg-card/40 p-6 text-center sm:p-8">
      <Gamepad2 className="mx-auto size-8 text-muted-foreground/60" aria-hidden />
      <p className="mt-2 text-sm font-bold text-foreground">
        هنوز کسی این هفته بازی نکرده — تو اولین باش!
      </p>
      <p className="mt-1 text-xs text-muted-foreground">
        یک دور «{selectedName}» بازی کن و اولین رکورد هفته را ثبت کن.
      </p>
      <Button
        type="button"
        size="sm"
        onClick={onPlayGame}
        className="mt-4 min-h-11 gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-extrabold text-white hover:bg-emerald-700"
      >
        <Play className="size-3.5 fill-current" aria-hidden />
        شروع بازی {selectedName}
      </Button>
    </div>
  );
}

/** حالت خطای رده‌بندی با آیکون ساختاری Lucide و role="alert" */
export function LeaderboardErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-2 rounded-3xl border border-dashed border-amber-500/35 bg-amber-500/5 p-7 text-center"
    >
      <TriangleAlert className="size-6 text-amber-500" aria-hidden />
      <p className="text-sm font-bold text-foreground">
        رده‌بندی همین حالا در دسترس نیست — بعداً دوباره امتحان کن.
      </p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="mt-1 min-h-10 rounded-xl text-xs font-bold"
        onClick={onRetry}
      >
        <RefreshCw className="size-3.5" aria-hidden />
        دوباره تلاش کن
      </Button>
    </div>
  );
}

/** اسکلت بارگیری اولیهٔ رده‌بندی */
export function LeaderboardLoadingSkeleton() {
  return (
    <div className="space-y-3" aria-label="در حال بارگذاری رده‌بندی بازی" aria-busy="true">
      {Array.from({ length: 5 }).map((_, i) => (
        <Skeleton key={i} className="h-14 w-full rounded-2xl" />
      ))}
    </div>
  );
}

/** نوار راهنمای غیرمزاحم برای مهمان بی‌نام جهت ثبت نام و حضور در جدول رده‌بندی */
export function LeaderboardGuestHint() {
  return (
    <div className="flex items-start gap-2 rounded-2xl border border-border/70 bg-muted/40 px-3 py-2.5 text-xs leading-5 text-muted-foreground">
      <UserRound className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
      <span>
        هنوز نام نمایشی ثبت نکرده‌ای — از دکمهٔ «نام من» در نوار بالا اسمت را وارد کن و یک دور بازی کن تا رتبه‌ات همین‌جا نشان داده شود.
      </span>
    </div>
  );
}
