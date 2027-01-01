"use client";

import { CheckCircle2, Coins, Flame, Info, ShieldAlert, Snowflake, Zap } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn, faNum } from "@/lib/utils";
import { DAILY_CAP, type LevelInfo, type XpData } from "@/lib/xp-store";
import type { StreakStatus } from "@/lib/streak-store";
import { requestView } from "@/lib/nav-store";
import { deriveStreakAlert } from "./rewards-v2-helpers";

export function LevelRing({ level, pct }: { level: number; pct: number }) {
  const R = 52;
  const C = 2 * Math.PI * R;
  const safe = Math.min(100, Math.max(0, pct));
  return (
    <div className="relative h-36 w-36 shrink-0" role="img" aria-label={`سطح ${faNum(level)} — پیشرفت ${faNum(safe)} درصد`}>
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden>
        <circle cx="60" cy="60" r={R} fill="none" strokeWidth="10" className="stroke-muted" />
        <circle
          cx="60" cy="60" r={R} fill="none" strokeWidth="10" strokeLinecap="round"
          strokeDasharray={C} strokeDashoffset={C - (safe / 100) * C}
          className="stroke-primary transition-[stroke-dashoffset] duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-extrabold tabular-nums text-foreground">{faNum(level)}</span>
        <span className="text-[11px] text-muted-foreground">سطح</span>
      </div>
    </div>
  );
}

interface RewardsSummaryCardProps {
  xp: XpData; lvl: LevelInfo; streak: StreakStatus; dayPct: number;
  avatarEmoji?: string | null; onGoShopFreeze?: () => void;
}

export function RewardsSummaryCard({ xp, lvl, streak, dayPct, avatarEmoji, onGoShopFreeze }: RewardsSummaryCardProps) {
  const streakAlert = deriveStreakAlert(streak);

  return (
    <Card className="rise-in overflow-hidden border-primary/20 bg-card">
      <CardContent className="p-4 sm:p-6">
        <div className="flex flex-col items-center gap-6 lg:flex-row lg:gap-8">
          <div className="flex flex-col items-center gap-2">
            <LevelRing level={lvl.level} pct={lvl.pct} />
            <div className="text-center">
              <div className="text-sm font-bold tabular-nums text-foreground">
                {faNum(lvl.inLevel)} / {faNum(lvl.need)} XP
              </div>
              <Progress value={lvl.pct} className="mt-2 h-2 w-44" aria-label={`پیشرفت سطح ${faNum(lvl.level)}: ${faNum(lvl.pct)} درصد`} />
            </div>
          </div>

          <div className="w-full flex-1 space-y-3.5">
            <div className="flex flex-wrap items-center gap-2">
              {avatarEmoji && (
                <div className="flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/5 px-3 py-2 text-sm">
                  <span className="text-lg leading-none" aria-hidden>{avatarEmoji}</span>
                  <span className="text-xs font-semibold text-foreground">آواتار فعال</span>
                </div>
              )}
              <div className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm">
                <Coins className="size-4 text-amber-600 dark:text-amber-400" aria-hidden />
                <span className="font-bold tabular-nums text-amber-700 dark:text-amber-400" aria-label={`سکه: ${faNum(xp.coins)}`}>{faNum(xp.coins)}</span>
                <span className="text-xs text-muted-foreground">سکه</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl border bg-background/60 px-3 py-2 text-sm">
                <Flame className="size-4 text-orange-500" aria-hidden />
                <span className="font-bold tabular-nums text-foreground" aria-label={`زنجیرهٔ فعلی: ${faNum(streak.effectiveCount)} روز`}>{faNum(streak.effectiveCount)}</span>
                <span className="text-xs text-muted-foreground tabular-nums">روز زنجیره · بهترین: {faNum(streak.best)}</span>
                {streak.freezes > 0 && (
                  <span className="inline-flex items-center gap-0.5 rounded-md bg-teal-500/15 px-1.5 py-0.5 text-[11px] font-semibold text-teal-700 tabular-nums dark:text-teal-400" aria-label={`یخ در انبار: ${faNum(streak.freezes)}`}>
                    <Snowflake className="size-3" aria-hidden /> {faNum(streak.freezes)}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 rounded-xl border bg-background/60 px-3 py-2 text-sm">
                <Zap className="size-4 text-primary" aria-hidden />
                <span className="font-bold tabular-nums text-foreground" aria-label={`مجموع تجربه: ${faNum(xp.total)}`}>{faNum(xp.total)}</span>
                <span className="text-xs text-muted-foreground">XP کل</span>
              </div>
            </div>

            {streakAlert.tone !== "idle" && (
              <div
                className={cn(
                  "flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-xs",
                  streakAlert.tone === "risk"
                    ? "border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300"
                    : "border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300",
                )}
              >
                <div className="flex min-w-0 flex-1 items-start gap-2">
                  {streakAlert.tone === "risk"
                    ? <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
                    : <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden />}
                  <div className="min-w-0">
                    <p className="font-bold">{streakAlert.title}</p>
                    <p className="mt-0.5 text-[11px] opacity-90">{streakAlert.detail}</p>
                  </div>
                </div>
                {streakAlert.tone === "risk" && (
                  <div className="flex items-center gap-1.5">
                    <Button type="button" size="sm" variant="outline" onClick={() => requestView("review")} className="h-8 px-2.5 text-[11px] font-semibold">تمرین فوری</Button>
                    {onGoShopFreeze && streak.freezes === 0 && (
                      <Button type="button" size="sm" onClick={onGoShopFreeze} className="h-8 gap-1 px-2.5 text-[11px] font-semibold">
                        <Snowflake className="size-3" aria-hidden /> خرید یخ
                      </Button>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="rounded-xl border bg-background/50 p-3 sm:p-3.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-foreground">سقف روزانهٔ XP</span>
                <span className="tabular-nums text-muted-foreground">{faNum(xp.dayXp)} / {faNum(DAILY_CAP)}</span>
              </div>
              <Progress value={dayPct} className="mt-2 h-2" aria-label={`XP امروز: ${faNum(xp.dayXp)} از ${faNum(DAILY_CAP)}`} />
              <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-5 text-muted-foreground">
                <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                بعد از سقف، XP تکرار سریع کمانه‌ای می‌شود — ارزش هر تکرار کم می‌شود.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
