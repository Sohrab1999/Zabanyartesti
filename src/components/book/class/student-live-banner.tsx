"use client";

import { Clock, Flag, Radio, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StudentLiveBanner({
  liveActive,
  liveFinished,
  onEnter,
}: {
  liveActive: boolean;
  liveFinished: boolean;
  onEnter: () => void;
}) {
  return (
    <Card id="class-live-section" className={cn("rise-in", liveActive && "border-primary/40 bg-primary/5")}>
      <CardContent className="space-y-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-sm font-bold">
            <Trophy size={16} className="text-amber-500" aria-hidden /> آزمون زنده
          </h2>
          {liveActive && (
            <span className="inline-flex items-center gap-1 rounded-md bg-rose-500/15 px-2 py-0.5 text-[11px] font-semibold text-rose-700 dark:text-rose-400">
              <Radio size={12} aria-hidden /> در جریان
            </span>
          )}
        </div>
        {liveActive ? (
          <div className="space-y-2.5">
            <p className="text-[13px] font-semibold text-foreground/90">
              آزمون زنده شروع شده است؛ برای پاسخ‌دهی هم‌زمان وارد شو.
            </p>
            <Button onClick={onEnter} className="min-h-12 w-full gap-2 text-[14.5px] font-bold">
              <Radio size={17} aria-hidden /> ورود به آزمون زنده
            </Button>
          </div>
        ) : liveFinished ? (
          <p className="flex items-center justify-center gap-2 rounded-xl bg-muted/50 p-3 text-center text-[12.5px] text-muted-foreground">
            <Flag size={14} className="text-primary" aria-hidden />
            آزمون زنده تمام شد — نتیجه در جدول برنده‌های کلاس ثبت شده است
          </p>
        ) : (
          <p className="flex items-center justify-center gap-2 rounded-xl bg-muted/50 p-3 text-center text-[12.5px] text-muted-foreground">
            <Clock size={14} className="shrink-0" aria-hidden />
            آزمون زنده‌ای در جریان نیست (منتظر شروع توسط معلم بمان…)
          </p>
        )}
      </CardContent>
    </Card>
  );
}
