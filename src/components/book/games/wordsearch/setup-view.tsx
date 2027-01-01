"use client";

import { Calendar, Hand, Play, Search, Sparkles, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn, faNum, fmtTime } from "@/lib/utils";
import { DifficultyPicker } from "../kit/difficulty-picker";
import { TutorialOverlay, type TutorialStep } from "../kit/tutorial-overlay";
import { countWeak } from "../kit/smart-pick";
import { ALL_LESSONS, baseWordOf, GAME_KEY, SIZE_OPTIONS, WORD_COUNT_OPTIONS } from "./engine";
import type { useWordSearchGame } from "./use-wordsearch-game";

export const WORDSEARCH_TUTORIAL_STEPS: TutorialStep[] = [
  {
    icon: <Search size={24} />,
    title: "واژه‌ها در جدول پنهان‌اند",
    text: "سرنخ تو معنی فارسی است — واژه‌ها افقی، عمودی یا مورب (۸ جهت) در جدول قایم شده‌اند.",
  },
  {
    icon: <Hand size={24} />,
    title: "بکش و رها کن — یا از راهنمای ۴ لایه کمک بگیر",
    text: "انگشت را از حرف اول تا آخر واژه بکش؛ اگر گیر کردی راهنمای مرحله‌ای به ترتیب جهت، تصویر واژه و خانهٔ اول را نشانت می‌دهد.",
  },
  {
    icon: <Trophy size={24} />,
    title: "سریع‌تر شکار کن",
    text: "رکورد = کمترین زمان! بدون انتخاب غلط ۳ ستاره می‌گیری. واژهٔ شکارشده تلفظ می‌شود و در مرور هوشمند ثبت می‌گردد.",
  },
];

export function WordSearchSetupView({ g }: { g: ReturnType<typeof useWordSearchGame> }) {
  const fittingNow = g.candidates.filter((w) => baseWordOf(w.word).length <= g.size);
  const weakPool = fittingNow.length >= g.wordCount ? fittingNow : g.candidates;
  const weakCount = countWeak(weakPool, (w) => baseWordOf(w.word));

  const chipCls = (active: boolean) =>
    cn(
      "flex min-h-11 items-center rounded-full border px-3.5 text-[12px] font-bold transition-all",
      active
        ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/25"
        : "text-muted-foreground hover:bg-muted",
    );

  return (
    <>
      <Card className="mx-auto max-w-xl rise-in">
        <CardContent className="space-y-6 p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <Search size={22} />
            </span>
            <div>
              <h2 className="text-lg font-black">شکار کلمه</h2>
              <p className="text-xs text-muted-foreground">
                واژه‌های درس در جدول پنهان‌اند — با معنی فارسی و سرنخ تصویری شکارشان کن!
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/8 p-3 text-[11px] leading-5 text-muted-foreground">
            <Sparkles size={15} className="mt-0.5 shrink-0 text-amber-500" />
            <p>
              انگشت یا ماوس را از حرف اول تا آخر واژه بکش و رها کن؛ یا اول حرف اول و بعد حرف آخر را بزن — افقی، عمودی
              یا مورب. سرنخ‌ها معنی فارسی‌اند.
            </p>
          </div>

          <div>
            <p className="mb-2 text-[13px] font-bold">کدام درس؟</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="انتخاب درس">
              <button
                type="button"
                aria-pressed={g.lesson === ALL_LESSONS}
                onClick={() => g.setLesson(ALL_LESSONS)}
                className={chipCls(g.lesson === ALL_LESSONS)}
              >
                کل کتاب ({faNum(g.allValidCount)} واژه)
              </button>
              {g.data.vocab.lessons
                .filter((l) => l.lesson > 0)
                .map((l) => (
                  <button
                    key={l.lesson}
                    type="button"
                    aria-pressed={g.lesson === l.lesson}
                    onClick={() => g.setLesson(l.lesson)}
                    className={chipCls(g.lesson === l.lesson)}
                  >
                    {l.label}
                  </button>
                ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-[13px] font-bold">چند واژه؟</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="تعداد واژه‌ها">
              {WORD_COUNT_OPTIONS.map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-pressed={g.wordCount === n}
                  onClick={() => g.setWordCount(n)}
                  className={chipCls(g.wordCount === n)}
                >
                  {faNum(n)} واژه
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-[13px] font-bold">اندازه جدول؟</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="اندازه جدول">
              {SIZE_OPTIONS.map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-pressed={g.size === n}
                  onClick={() => g.setSize(n)}
                  className={chipCls(g.size === n)}
                >
                  {faNum(n)}×{faNum(n)}
                </button>
              ))}
            </div>
          </div>

          {g.best !== null && (
            <Badge variant="outline" className="gap-1.5 border-amber-500/40 text-amber-600 dark:text-amber-400">
              <Trophy size={12} />
              سریع‌ترین شکار: {fmtTime(g.best)}
            </Badge>
          )}

          <DifficultyPicker value={g.level} onChange={g.handleLevelChange} />
          <div aria-live="polite">
            {weakCount > 0 && (
              <p className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                🎯 مرکز این دور: {faNum(weakCount)} واژهٔ ضعیف تو
              </p>
            )}
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            <Button size="lg" className="h-12 w-full gap-2 text-base" onClick={g.start}>
              <Play size={18} />
              شروع شکار
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-12 w-full gap-2 border-emerald-500/40 text-sm font-black text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-300"
              onClick={g.startDaily}
            >
              <Calendar size={17} />
              شکار روزانهٔ امروز (Daily)
            </Button>
          </div>
        </CardContent>
      </Card>
      <TutorialOverlay
        game={GAME_KEY}
        steps={WORDSEARCH_TUTORIAL_STEPS}
        open={g.tutorialOpen}
        onOpenChange={g.handleTutorialOpenChange}
      />
    </>
  );
}
