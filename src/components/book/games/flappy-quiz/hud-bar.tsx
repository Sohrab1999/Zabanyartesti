"use client";

/**
 * hud-bar.tsx — کامپوننت‌های اتمیک هدر آمار (`FlappyHudStats`) و بنر سؤالِ دیوار پیش‌رو (`FlappyUpcomingQuestionBar`)
 * استخراج‌شده از `playing-view.tsx` در فاز ۴ نقشهٔ راه جامع ارتقای «فلپی گزینش».
 * شامل: امتیاز، کمبوی آتشین، قلب‌ها/بی‌پایان، نشانگر گلاید، شمارندهٔ نجات لبه‌ای (`Corner Correction`)،
 * وضعیت اتمسفر آسمان (`Sky Biome`) و دکمهٔ «تمام‌صفحه (`Fullscreen`)» بدون اسکرول.
 */

import {
  CloudSun, Flame, Heart, Infinity as InfinityIcon,
  Maximize2, Minimize2, ShieldCheck, Star, Wind,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { QuizQuestionSeed } from "@/data/types";
import { cn } from "@/lib/utils";
import { COMBO_FIRE_CLASS } from "../kit/combo-engine";
import { faNum } from "../shared";
import { getSkyBiomePalette } from "./camera-parallax";
import { qLabel } from "./helpers";
import { HEARTS } from "./types";

export interface FlappyHudStatsProps {
  score: number; combo: number; hearts: number; endless: boolean;
  edgeSaves: number; gliding: boolean; isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

export function FlappyHudStats({
  score, combo, hearts, endless, edgeSaves, gliding, isFullscreen, onToggleFullscreen,
}: FlappyHudStatsProps) {
  const biome = getSkyBiomePalette(combo);

  return (
    <>
      <Badge key={score} variant="secondary" className="match-pop gap-1.5 px-2.5 py-1 text-[13px] font-black">
        <Star size={13} className="text-amber-500" />
        {faNum(score)}
      </Badge>

      {combo >= 2 ? (
        <Badge
          key={combo}
          variant="outline"
          className={cn(
            "gap-1.5 border-amber-500/50 bg-amber-500/10 px-2.5 py-1 text-[13px] font-black text-amber-600 dark:text-amber-400",
            COMBO_FIRE_CLASS, "animate-pulse motion-reduce:animate-none",
          )}
        >
          <Flame size={13} />×{faNum(combo)}
        </Badge>
      ) : (
        <Badge variant="secondary" className="gap-1.5 px-2.5 py-1 text-[12px] text-muted-foreground">
          <Flame size={12} />کمبو ×۱
        </Badge>
      )}

      {endless ? (
        <Badge variant="outline" className="gap-1.5 border-teal-500/50 bg-teal-500/10 px-2.5 py-1 text-[13px] font-black text-teal-600 dark:text-teal-400">
          <InfinityIcon size={13} />بی‌پایان
        </Badge>
      ) : (
        <span role="img" aria-label={`قلب‌ها: ${faNum(hearts)} از ${faNum(HEARTS)}`} className="flex items-center gap-1">
          {Array.from({ length: HEARTS }, (_, i) => (
            <Heart key={i} size={15} fill={i < hearts ? "currentColor" : "none"} className={i < hearts ? "text-destructive" : "text-muted-foreground/35"} />
          ))}
        </span>
      )}

      <Badge variant="outline" className="hidden gap-1 border-emerald-500/35 bg-emerald-500/8 px-2 py-0.5 text-[11px] font-bold text-emerald-700 sm:inline-flex dark:text-emerald-300">
        <CloudSun size={12} />{biome.labelFa}
      </Badge>

      {gliding && (
        <Badge variant="outline" className="gap-1 border-sky-500/45 bg-sky-500/12 px-2 py-0.5 text-[11px] font-bold text-sky-600 dark:text-sky-300">
          <Wind size={12} />گلاید آرام
        </Badge>
      )}

      {edgeSaves > 0 && (
        <Badge
          key={edgeSaves}
          variant="outline"
          className="match-pop gap-1 border-amber-500/45 bg-amber-500/12 px-2 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-300"
          title="تعداد دفعاتی که اصلاح لبه (Corner Correction) پرنده را به داخل دهانهٔ درست هدایت کرد"
        >
          <ShieldCheck size={12} />نجات لبه‌ای ×{faNum(edgeSaves)} ✨
        </Badge>
      )}

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onToggleFullscreen}
        aria-pressed={isFullscreen}
        className="h-8 gap-1.5 rounded-lg px-2.5 text-[11px] font-bold"
      >
        {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
        <span>{isFullscreen ? "خروج از تمام‌صفحه" : "تمام‌صفحه"}</span>
      </Button>
    </>
  );
}

export function FlappyUpcomingQuestionBar({ hudQ }: { hudQ: QuizQuestionSeed | null }) {
  if (!hudQ) return null;
  return (
    <div className="flex items-center gap-3 rounded-xl border bg-card px-4 py-2.5">
      <Badge variant="outline" className="shrink-0 border-teal-500/40 text-[10px] text-teal-600 dark:text-teal-400">
        دیوار پیش‌رو
      </Badge>
      <p dir="ltr" className="font-en min-w-0 flex-1 truncate text-left text-[13px] font-bold sm:text-sm">
        {qLabel(hudQ.text)}
      </p>
    </div>
  );
}
