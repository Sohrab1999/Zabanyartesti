"use client";

import { HeartHandshake, LayoutGrid, Play, Sparkles, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn, faNum, fmtTime } from "@/lib/utils";
import { DifficultyPicker } from "../kit/difficulty-picker";
import { TutorialOverlay, type TutorialStep } from "../kit/tutorial-overlay";
import { ALL_LESSONS, EASY_PAIR_CAP, GAME_KEY, HARD_PAIR_MIN, PAIR_OPTIONS } from "./engine";
import { MemoryModePicker } from "./visual-card-face";
import type { useMemoryGame } from "./use-memory-game";

export const MEMORY_TUTORIAL_STEPS: TutorialStep[] = [
  {
    icon: <LayoutGrid size={24} />,
    title: "کارت‌ها رو به پایین‌اند",
    text: "در هر نوبت دو کارت برگردان — یک واژه انگلیسی و یک معنی فارسی یا تصویر متناظر.",
  },
  {
    icon: <HeartHandshake size={24} />,
    title: "جفت درست می‌ماند",
    text: "اگر واژه و معنی/تصویر هم‌خوان باشند باز می‌مانند و تلفظش را می‌شنوی؛ جفت غلط دوباره بسته می‌شود.",
  },
  {
    icon: <Trophy size={24} />,
    title: "کارت‌های قدرت و کمترین حرکت",
    text: "با جفت‌های درست انرژی (⚡) بگیر و از کارت‌های قدرت (چشم عقاب، انجماد زمان، پیوند سیناپسی و بازخوانی مضاعف) برای ثبت رکورد استفاده کن!",
  },
];

export function MemorySetupView({ g }: { g: ReturnType<typeof useMemoryGame> }) {
  return (
    <>
      <Card className="mx-auto max-w-xl rise-in">
        <CardContent className="space-y-6 p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <LayoutGrid size={22} />
            </span>
            <div>
              <h2 className="text-lg font-black">تطبیق حافظه (نسخهٔ تاکتیکی کارتی)</h2>
              <p className="text-xs text-muted-foreground">
                کارت‌ها رو به پایین‌اند — واژه و معنی/تصویر را جفت کن و با انرژی تاکتیکی (⚡) کارت قدرت بزن!
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/8 p-3 text-[11px] leading-5 text-muted-foreground">
            <Sparkles size={15} className="mt-0.5 shrink-0 text-amber-500" />
            <p>
              در هر دست ۲ کارت قدرت تاکتیکی (🦅 چشم عقاب، ❄️ انجماد زمان، 🔗 پیوند سیناپسی، ⚡ بازخوانی مضاعف) داری که با کلیدهای ۱ و ۲ یا کلیک فعال می‌شوند.
            </p>
          </div>

          <MemoryModePicker
            value={g.matchMode}
            onChange={g.setMatchMode}
            visualCount={g.visualCount}
          />

          <div>
            <p className="mb-2 text-[13px] font-bold">کدام درس؟</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="انتخاب درس">
              <button
                type="button"
                onClick={() => g.setLesson(ALL_LESSONS)}
                aria-pressed={g.lesson === ALL_LESSONS}
                className={cn(
                  "min-h-11 rounded-full border px-3.5 py-1.5 text-[12px] font-bold transition-all",
                  g.lesson === ALL_LESSONS
                    ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/25"
                    : "text-muted-foreground hover:bg-muted",
                )}
              >
                کل کتاب ({faNum(g.data.vocab.all.length)} واژه)
              </button>
              {g.data.vocab.lessons.filter((l) => l.lesson > 0).map((l) => (
                <button
                  key={l.lesson}
                  type="button"
                  onClick={() => g.setLesson(l.lesson)}
                  aria-pressed={g.lesson === l.lesson}
                  className={cn(
                    "min-h-11 rounded-full border px-3.5 py-1.5 text-[12px] font-bold transition-all",
                    g.lesson === l.lesson
                      ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/25"
                      : "text-muted-foreground hover:bg-muted",
                  )}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-[13px] font-bold">چند جفت؟</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="تعداد جفت کارت‌ها">
              {PAIR_OPTIONS.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => g.setPairCount(n)}
                  aria-pressed={g.pairCount === n}
                  className={cn(
                    "min-h-11 rounded-full border px-3.5 py-1.5 text-[12px] font-bold transition-all",
                    g.pairCount === n
                      ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/25"
                      : "text-muted-foreground hover:bg-muted",
                  )}
                >
                  {faNum(n)} جفت
                </button>
              ))}
            </div>
          </div>

          <DifficultyPicker value={g.level} onChange={g.handleLevelChange} />
          <p className="text-[11px] leading-5 text-muted-foreground">
            {g.level === "easy"
              ? `آسان: پیش‌فرض ${faNum(EASY_PAIR_CAP)} جفت — گرید کوچکتر، رکورد سطح جدا`
              : g.level === "hard"
                ? `سخت: پیش‌فرض ${faNum(HARD_PAIR_MIN)} جفت (تا سقف استخر) — رکورد سطح جدا`
                : "عادی: همان بازی همیشگی — رکوردهای قبلی دست‌نخورده می‌مانند"}
          </p>
          <div aria-live="polite">
            {g.weakCount > 0 && (
              <p className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                🎯 مرکز این دور: {faNum(g.weakCount)} واژهٔ ضعیف تو
              </p>
            )}
          </div>

          {g.best && (
            <Badge variant="outline" className="gap-1.5 border-amber-500/40 text-amber-600 dark:text-amber-400">
              <Trophy size={12} />
              بهترین رکورد: {faNum(g.best.moves)} حرکت در {fmtTime(g.best.time)}
            </Badge>
          )}

          <Button size="lg" className="h-12 w-full gap-2 text-base" onClick={g.start}>
            <Play size={18} />
            شروع بازی
          </Button>
        </CardContent>
      </Card>
      <TutorialOverlay
        game={GAME_KEY}
        steps={MEMORY_TUTORIAL_STEPS}
        open={g.tutorialOpen}
        onOpenChange={g.handleTutorialOpenChange}
      />
    </>
  );
}
