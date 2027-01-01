"use client";

/**
 * speed-hud-bar — نوار HUD بازی «تست برقی» شامل بج‌های آمار هدر، نوار شارژ `Overdrive / Fever Mode`
 * و نشانگر تصویری `VocabIllustration` برای سؤالات واژگانی (قدم ۳-۳؛ ≤ ۱۳۰ خط).
 */

import { Clock, Flame, Star, Zap } from "lucide-react";
import type { QuizQuestionSeed } from "@/data/types";
import { VocabIllustration } from "@/components/book/atlas/vocab-illustration";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { COMBO_FIRE_CLASS } from "../kit/combo-engine";
import { faNum, fmtTime } from "../shared";
import { isAiSeed } from "./ai";
import { calcOverdriveProgressPct, extractVocabHeadword, OVERDRIVE_STREAK_THRESHOLD } from "./engine";
import { lessonLabel } from "./helpers";

export interface SpeedHudStatsProps {
  isEndless: boolean;
  timeLeft: number;
  elapsed: number;
  urgent: boolean;
  bonusFlash?: number;
  score: number;
  combo: number;
  multiplier: number;
  overdrive?: boolean;
  qNum: number;
}

export function SpeedHudStats({
  isEndless,
  timeLeft,
  elapsed,
  urgent,
  bonusFlash = 0,
  score,
  combo,
  multiplier,
  overdrive = false,
  qNum,
}: SpeedHudStatsProps) {
  return (
    <>
      <Badge
        key={`t-${bonusFlash}`}
        variant="outline"
        className={cn(
          "gap-1.5 px-2.5 py-1 text-[13px] font-black transition-colors",
          urgent && "border-destructive/60 bg-destructive/10 text-destructive",
          bonusFlash > 0 && !urgent && "match-pop border-emerald-500/60 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
        )}
      >
        <Clock size={13} />
        {isEndless ? fmtTime(elapsed) : fmtTime(timeLeft)}
      </Badge>
      <Badge key={score} variant="secondary" className="match-pop gap-1.5 px-2.5 py-1 text-[13px] font-black">
        <Star size={13} className="text-amber-500" />
        {faNum(score)}
      </Badge>
      {combo >= 2 ? (
        <Badge
          variant="outline"
          className={cn(
            "gap-1.5 border-amber-500/50 bg-amber-500/10 px-2.5 py-1 text-[13px] font-black text-amber-600 dark:text-amber-400",
            overdrive && "border-amber-500 bg-amber-500/20 shadow-xs",
            multiplier > 1 && COMBO_FIRE_CLASS,
            "motion-reduce:animate-none",
          )}
        >
          <Flame size={13} />
          {overdrive ? `⚡ اوردرایو ×${faNum(multiplier)}` : `×${faNum(multiplier)}`}
        </Badge>
      ) : (
        <Badge variant="secondary" className="gap-1.5 px-2.5 py-1 text-[12px] text-muted-foreground">
          <Flame size={12} />کمبو ×۱
        </Badge>
      )}
      <Badge variant="secondary" className="px-2.5 py-1 text-[12px] font-bold">
        سؤال {faNum(qNum)}
      </Badge>
    </>
  );
}

export interface SpeedHudBarProps {
  q: QuizQuestionSeed;
  combo: number;
  overdrive?: boolean;
}

export function SpeedHudBar({ q, combo, overdrive = false }: SpeedHudBarProps) {
  const chargePct = calcOverdriveProgressPct(combo);
  const headword = extractVocabHeadword(q, isAiSeed(q) ? q.aiWord : undefined);

  return (
    <div className="space-y-3">
      <div className="space-y-1.5 rounded-xl border bg-muted/30 px-3 py-2">
        <div className="flex items-center justify-between text-[11px] font-bold">
          <span className={cn("flex items-center gap-1", overdrive ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground")}>
            <Zap size={12} className={cn(overdrive && "fill-amber-500 text-amber-500")} />
            {overdrive ? "حالت اوردرایو فعال! (×۳ امتیاز + ۲ ثانیه پاداش هر ۵ کمبو)" : `شارژ اوردرایو (${faNum(Math.min(combo, OVERDRIVE_STREAK_THRESHOLD))} از ${faNum(OVERDRIVE_STREAK_THRESHOLD)})`}
          </span>
          <span className="text-[10px] text-muted-foreground">{faNum(chargePct)}٪</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
          <div
            className={cn("h-full rounded-full transition-all duration-300", overdrive ? "bg-gradient-to-l from-amber-500 via-orange-400 to-yellow-300" : "bg-amber-500/70")}
            style={{ width: `${chargePct}%` }}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="secondary" className="text-[10px]">{lessonLabel(q.lesson)}</Badge>
          <Badge variant="outline" className="border-amber-500/40 text-[10px] text-amber-600 dark:text-amber-400">{q.level}</Badge>
          <Badge variant="secondary" className="text-[10px]">{q.category === "vocabulary" ? "واژگان" : "گرامر"}</Badge>
          {isAiSeed(q) && <Badge variant="outline" className="border-amber-500/40 text-[10px] text-amber-600 dark:text-amber-400">✨ هوشمند</Badge>}
        </div>
        {headword && <VocabIllustration word={headword} size="sm" enableZoom={false} />}
      </div>
    </div>
  );
}
