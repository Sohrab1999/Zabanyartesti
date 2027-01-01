"use client";

/**
 * boss-stage — نمای نبرد سه‌موجی «خوان آخر» (مرحلهٔ ۸ نقشه ماجراجویی — فاز ۲).
 * شامل نوار سلامت ۳بخشی خوان آخر (`سلامت خوان آخر`) و تفویض رندر هر موج به کامپوننت‌های اتمیک.
 */

import { Crown, Flame, Headphones, Link2, ListChecks } from "lucide-react";
import type { VoiceSpeed } from "@/lib/voice-store";
import { cn } from "@/lib/utils";
import { faNum } from "../../shared";
import type { ChallengeState, MatchCard } from "../types";
import { QuizListeningStage } from "./quiz-listening-stage";
import { SpellMatchStage } from "./spell-match-stage";

export interface BossStageProps {
  challenge: ChallengeState;
  speed: VoiceSpeed;
  answerQuiz: (choice: number) => void;
  answerListen: (choice: number) => void;
  tapCard: (card: MatchCard) => void;
}

const WAVE_META = [
  { title: "موج ۱: شنیداری", icon: Headphones },
  { title: "موج ۲: جفت‌سازی", icon: Link2 },
  { title: "موج ۳: آزمون نهایی", icon: ListChecks },
] as const;

const NOOP = () => {};

export function BossStage({
  challenge,
  speed,
  answerQuiz,
  answerListen,
  tapCard,
}: BossStageProps) {
  const boss = challenge.boss;
  if (!boss) return null;

  const wave = boss.wave;
  const remainingHp = boss.totalWaves - wave;
  const activeMeta = WAVE_META[wave];
  const WaveIcon = activeMeta.icon;

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-amber-500/35 bg-amber-500/5 p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <Crown size={16} aria-hidden />
            </span>
            <div>
              <p className="text-xs font-black text-foreground">سلامت خوان آخر</p>
              <p className="text-[11px] text-muted-foreground">
                باقی‌مانده: {faNum(remainingHp)} از {faNum(boss.totalWaves)} موج
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-background px-2.5 py-1 text-[11px] font-bold text-amber-700 dark:text-amber-300">
            <WaveIcon size={13} aria-hidden />
            {activeMeta.title}
          </span>
        </div>

        <div
          role="progressbar"
          aria-label="سلامت خوان آخر"
          aria-valuemin={0}
          aria-valuemax={boss.totalWaves}
          aria-valuenow={remainingHp}
          className="grid grid-cols-3 gap-1.5"
        >
          {WAVE_META.map((item, idx) => {
            const defeated = idx < wave;
            const current = idx === wave;
            return (
              <div
                key={item.title}
                className={cn(
                  "flex h-2.5 items-center justify-center rounded-full transition-all duration-300",
                  defeated && "bg-muted",
                  current && "bg-gradient-to-l from-amber-500 to-rose-500 ring-2 ring-amber-500/30",
                  !defeated && !current && "bg-rose-500/70",
                )}
                title={item.title}
              />
            );
          })}
        </div>

        <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <Flame size={12} className="shrink-0 text-amber-500" aria-hidden />
          {wave === 0
            ? "واژگان چالش‌برانگیز مراحل قبل در خوان آخر برگشته‌اند — اول گوش کن!"
            : wave === 1
              ? "آفرین! حالا جفت‌های موج دوم را کامل کن تا سپر خوان آخر بشکند."
              : "ضربهٔ نهایی! به آزمون سریع پاسخ بده و نقشه را فتح کن."}
        </p>
      </div>

      {wave === 0 && (
        <QuizListeningStage
          challenge={{ ...challenge, type: 3 }}
          speed={speed}
          answerQuiz={answerQuiz}
          answerListen={answerListen}
        />
      )}

      {wave === 1 && (
        <SpellMatchStage
          challenge={{ ...challenge, type: 2 }}
          placeTile={NOOP}
          pullTile={NOOP}
          tapCard={tapCard}
        />
      )}

      {wave === 2 && (
        <QuizListeningStage
          challenge={{ ...challenge, type: 0 }}
          speed={speed}
          answerQuiz={answerQuiz}
          answerListen={answerListen}
        />
      )}
    </div>
  );
}
