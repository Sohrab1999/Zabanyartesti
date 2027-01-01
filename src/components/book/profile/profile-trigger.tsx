"use client";

import { Award, BookOpen, Coins, Flame, Layers, Star, User, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { useLearnedWords } from "@/lib/learned-store";
import { useStarredWords } from "@/lib/star-store";
import { useCombinedRounds } from "@/lib/round-counters";
import { useStreak } from "@/lib/streak-store";
import { useXp } from "@/lib/xp-store";
import { deriveLevelProgressMeta, resolveProfileDisplayName } from "./profile-studio-helpers";

export interface ProfileUserSummary {
  username?: string | null;
  avatar?: string | null;
  grade?: string | null;
}

export function ProfileTriggerButtons({
  user,
  name,
  onOpenMobile,
}: {
  user?: ProfileUserSummary;
  name: string;
  onOpenMobile: () => void;
}) {
  const displayName = resolveProfileDisplayName(user?.username, name);
  const label = user?.username ? `حساب ${user.username}` : "نام من";
  return (
    <>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          aria-label={label}
          className="hidden h-9 gap-1.5 rounded-lg px-2.5 text-xs font-bold text-muted-foreground hover:text-foreground sm:flex"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-primary/15 text-[13px] text-primary">
            {user?.avatar ?? <User size={13} aria-hidden />}
          </span>
          <span className="max-w-[96px] truncate">{displayName ?? "نام من"}</span>
        </Button>
      </DialogTrigger>
      <Button
        variant="ghost"
        size="icon"
        aria-label={label}
        onClick={onOpenMobile}
        className="h-10 w-10 rounded-lg text-[15px] sm:hidden"
      >
        {user?.avatar ?? <User size={16} aria-hidden />}
      </Button>
    </>
  );
}

export function ProfileProgressSummary({
  value,
  onChangeValue,
  onEnterSave,
}: {
  value: string;
  onChangeValue: (val: string) => void;
  onEnterSave: () => void;
}) {
  const { count: learnedCount } = useLearnedWords();
  const { count: starredWordCount } = useStarredWords();
  const combinedRounds = useCombinedRounds();
  const streak = useStreak();
  const xp = useXp();
  const lvl = deriveLevelProgressMeta(xp.total);

  return (
    <>
      <div className="space-y-2 py-1">
        <Label htmlFor="profile-name" className="text-xs">
          نام نمایشی (در کارنامه و کارت پیشرفت)
        </Label>
        <Input
          id="profile-name"
          value={value}
          onChange={(e) => onChangeValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onEnterSave()}
          placeholder="مثلاً: آرش"
          maxLength={40}
        />
      </div>

      <div className="space-y-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-2 text-[13px] font-bold tabular-nums">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/20 text-amber-700 dark:text-amber-300">
              <Award size={15} aria-hidden />
            </span>
            سطح {lvl.level.toLocaleString("fa-IR")}
          </span>
          <span className="flex items-center gap-3 text-[11px] font-bold tabular-nums text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Coins size={12} aria-hidden />
              {xp.coins.toLocaleString("fa-IR")}
            </span>
            <span className="inline-flex items-center gap-1">
              <Zap size={12} aria-hidden />
              {xp.total.toLocaleString("fa-IR")} XP
            </span>
          </span>
        </div>
        <Progress value={lvl.progressPct} className="h-1.5" aria-label={`پیشرفت سطح ${lvl.progressPct} درصد`} />
        <div className="flex items-center justify-between text-[11px] font-semibold tabular-nums text-muted-foreground">
          <span>{lvl.progressPct.toLocaleString("fa-IR")}٪ از سطح فعلی</span>
          <span>{lvl.remainingXp.toLocaleString("fa-IR")} XP تا سطح {(lvl.level + 1).toLocaleString("fa-IR")}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="flex items-center gap-2 rounded-xl border bg-muted/40 px-3 py-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
            <BookOpen size={13} aria-hidden />
          </span>
          <span className="min-w-0">
            <span className="block text-[13px] font-bold tabular-nums leading-4">{learnedCount.toLocaleString("fa-IR")}</span>
            <span className="block text-[11px] text-muted-foreground">واژهٔ یادگرفته</span>
          </span>
        </div>
        <div className="flex items-center gap-2 rounded-xl border bg-muted/40 px-3 py-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-orange-500/15 text-orange-600 dark:text-orange-400">
            <Flame size={13} className="fill-current" aria-hidden />
          </span>
          <span className="min-w-0">
            <span className="block text-[13px] font-bold tabular-nums leading-4">{streak.effectiveCount.toLocaleString("fa-IR")} روز</span>
            <span className="block text-[11px] text-muted-foreground">زنجیرهٔ فعلی</span>
          </span>
        </div>
        <div className="flex items-center gap-2 rounded-xl border bg-muted/40 px-3 py-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-yellow-500/15 text-yellow-600 dark:text-yellow-400">
            <Star size={13} aria-hidden />
          </span>
          <span className="min-w-0">
            <span className="block text-[13px] font-bold tabular-nums leading-4">{starredWordCount.toLocaleString("fa-IR")}</span>
            <span className="block text-[11px] text-muted-foreground">واژهٔ ستاره‌دار</span>
          </span>
        </div>
        <div className="flex items-center gap-2 rounded-xl border bg-muted/40 px-3 py-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-teal-500/15 text-teal-600 dark:text-teal-400">
            <Layers size={13} aria-hidden />
          </span>
          <span className="min-w-0">
            <span className="block text-[13px] font-bold tabular-nums leading-4">{combinedRounds.toLocaleString("fa-IR")}</span>
            <span className="block text-[11px] text-muted-foreground">مرور ترکیبی</span>
          </span>
        </div>
      </div>
    </>
  );
}
