"use client";

import { Heart, Play, Sparkles, SpellCheck, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn, faNum } from "@/lib/utils";
import { DifficultyPicker } from "../kit/difficulty-picker";
import { TutorialOverlay, type TutorialStep } from "../kit/tutorial-overlay";
import { ALL_LESSONS, GAME_KEY, WORD_OPTIONS } from "./engine";
import type { useHangmanGame } from "./use-hangman-game";

export const HANGMAN_TUTORIAL_STEPS: TutorialStep[] = [
  {
    icon: <SpellCheck size={24} />,
    title: "حرف‌به‌حرف حدس بزن",
    text: "سرنخ تو معنی فارسی و نوع واژه است — حرف درست، جای خودش در واژه نشان داده می‌شود.",
  },
  {
    icon: <Heart size={24} />,
    title: "بادکنک‌ها = جان‌های تو",
    text: "هر حرف غلط یک بادکنک می‌ترکد؛ اگر همه ترکیدند، واژه را می‌بازی و به مرور هوشمند اضافه می‌شود. (در سطح آسان یک بادکنک اضافه داری و در سخت یکی کمتر)",
  },
  {
    icon: <Trophy size={24} />,
    title: "برد = تلفظ + مرور هوشمند",
    text: "واژهٔ کامل‌شده تلفظ می‌شود و در مرور ثبت می‌گردد — بیشترین برد در دور، رکورد توست!",
  },
];

export function HangmanSetupView({ g }: { g: ReturnType<typeof useHangmanGame> }) {
  return (
    <>
      <Card className="mx-auto max-w-xl rise-in">
        <CardContent className="space-y-6 p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <SpellCheck size={22} />
            </span>
            <div>
              <h2 className="text-lg font-black">دارباز</h2>
              <p className="text-xs text-muted-foreground">
                با سرنخ معنی فارسی، حرف‌به‌حرف واژه را پیدا کن — بادکنک‌هایت را نگه دار!
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/8 p-3 text-[11px] leading-5 text-muted-foreground">
            <Sparkles size={15} className="mt-0.5 shrink-0 text-amber-500" />
            <p>
              {faNum(g.maxWrong)} بادکنک داری؛ هر حرف غلط یک بادکنک می‌ترکد. واژهٔ کامل = تلفظ + ثبت در مرور هوشمند، اما
              اگر {faNum(g.maxWrong)} بادکنک ترکید، واژه را می‌بازی و به صف مرور اضافه می‌شود.
            </p>
          </div>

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
              {g.data.vocab.lessons
                .filter((l) => l.lesson > 0)
                .map((l) => (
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
            <p className="mb-2 text-[13px] font-bold">چند واژه در هر دور؟</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="تعداد واژه‌های دور">
              {WORD_OPTIONS.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => g.setCount(n)}
                  aria-pressed={g.count === n}
                  className={cn(
                    "min-h-11 rounded-full border px-3.5 py-1.5 text-[12px] font-bold transition-all",
                    g.count === n
                      ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/25"
                      : "text-muted-foreground hover:bg-muted",
                  )}
                >
                  {faNum(n)} واژه
                </button>
              ))}
            </div>
          </div>

          <DifficultyPicker value={g.level} onChange={g.changeLevel} />
          <p className="-mt-3 text-[11px] leading-5 text-muted-foreground">
            {g.level === "easy"
              ? `در این سطح: ${faNum(g.maxWrong)} بادکنک (یک جان اضافه)، واژه‌های کوتاه‌تر، امتیاز ×۰٫۷`
              : g.level === "hard"
                ? `در این سطح: ${faNum(g.maxWrong)} بادکنک، اولویت واژه‌های بلندتر، امتیاز ×۱٫۶`
                : "در این سطح: همان تجربهٔ اصلی — ۶ بادکنک و امتیاز معمولی"}
          </p>
          {g.weakCount > 0 && (
            <p role="status" aria-live="polite" className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
              🎯 مرکز این دور: {faNum(g.weakCount)} واژهٔ ضعیف تو
            </p>
          )}

          {g.bestScore !== null && (
            <Badge variant="outline" className="gap-1.5 border-amber-500/40 text-amber-600 dark:text-amber-400">
              <Trophy size={12} />
              رکورد بیشترین برد: {faNum(g.bestScore)}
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
        steps={HANGMAN_TUTORIAL_STEPS}
        open={g.tutorialOpen}
        onOpenChange={g.handleTutorialOpenChange}
      />
    </>
  );
}
