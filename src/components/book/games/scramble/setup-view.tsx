"use client";

import { Keyboard, Lightbulb, Play, Shuffle, Sparkles, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn, faNum, fmtTime } from "@/lib/utils";
import { DifficultyPicker } from "../kit/difficulty-picker";
import { TutorialOverlay, type TutorialStep } from "../kit/tutorial-overlay";
import { ALL_LESSONS, GAME_KEY, HINT_COST, ROUND_OPTIONS, SOLVE_POINTS } from "./engine";
import type { useScrambleGame } from "./use-scramble-game";

export const SCRAMBLE_TUTORIAL_STEPS: TutorialStep[] = [
  {
    icon: <Shuffle size={24} />,
    title: "حروف به‌هم ریخته‌اند",
    text: "معنی فارسی را بخوان و روی حروف به ترتیب بزن تا واژهٔ انگلیسی ساخته شود.",
  },
  {
    icon: <Keyboard size={24} />,
    title: "با کیبورد هم سریع‌تری",
    text: "حرف‌ها را تایپ کن تا سر جایشان بنشینند؛ Backspace حرف آخر را برمی‌گرداند. تلفظ واژه را هم می‌توانی بشنوی.",
  },
  {
    icon: <Lightbulb size={24} />,
    title: "راهنما هزینه دارد",
    text: `دکمهٔ راهنما یک حرف درست را سر جایش می‌گذارد، ولی هر بار ${faNum(HINT_COST)} امتیاز می‌سوزاند و رکورد دور هم از دست می‌رود!`,
  },
];

export function ScrambleSetupView({ g }: { g: ReturnType<typeof useScrambleGame> }) {
  return (
    <>
      <Card className="mx-auto max-w-xl rise-in">
        <CardContent className="space-y-6 p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <Shuffle size={22} />
            </span>
            <div>
              <h2 className="text-lg font-black">حروف جابه‌جا</h2>
              <p className="text-xs text-muted-foreground">
                حروف واژه‌ها ریخته شده — با معنی فارسی سرهمشان کن!
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/8 p-3 text-[11px] leading-5 text-muted-foreground">
            <Sparkles size={15} className="mt-0.5 shrink-0 text-amber-500" />
            <p>
              روی حروف به ترتیب بزن تا واژه ساخته شود؛ کیبورد هم کار می‌کند. هر واژهٔ حل‌شده{" "}
              {faNum(SOLVE_POINTS)} امتیاز دارد و دکمهٔ راهنما هر بار {faNum(g.hintCost)} امتیاز
              می‌گیرد — رد کردن یا راهنما رکوردِ دور را هم می‌سوزاند!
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
            <p className="mb-2 text-[13px] font-bold">چند واژه؟</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="تعداد واژه‌های دور">
              {ROUND_OPTIONS.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => g.setRounds(n)}
                  aria-pressed={g.rounds === n}
                  className={cn(
                    "min-h-11 rounded-full border px-3.5 py-1.5 text-[12px] font-bold transition-all",
                    g.rounds === n
                      ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/25"
                      : "text-muted-foreground hover:bg-muted",
                  )}
                >
                  {faNum(n)} واژه
                </button>
              ))}
            </div>
          </div>

          {g.best !== null && (
            <Badge variant="outline" className="gap-1.5 border-amber-500/40 text-amber-600 dark:text-amber-400">
              <Trophy size={12} />
              سریع‌ترین اجرا: {fmtTime(g.best)}
            </Badge>
          )}

          <DifficultyPicker value={g.level} onChange={g.handleLevelChange} />
          <p className="text-[11px] leading-5 text-muted-foreground">
            {g.level === "easy"
              ? `آسان: راهنما −${faNum(g.hintCost)} امتیاز (نصف) — امتیاز دور ×۰٫۷`
              : g.level === "hard"
                ? `سخت: راهنما −${faNum(g.hintCost)} امتیاز — امتیاز دور ×۱٫۶`
                : `عادی: همان بازی همیشگی — راهنما −${faNum(g.hintCost)} امتیاز`}
          </p>
          <div aria-live="polite">
            {g.weakCount > 0 && (
              <p className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                🎯 مرکز این دور: {faNum(g.weakCount)} واژهٔ ضعیف تو
              </p>
            )}
          </div>

          <Button size="lg" className="h-12 w-full gap-2 text-base" onClick={g.start}>
            <Play size={18} />
            شروع بازی
          </Button>
        </CardContent>
      </Card>
      <TutorialOverlay
        game={GAME_KEY}
        steps={SCRAMBLE_TUTORIAL_STEPS}
        open={g.tutorialOpen}
        onOpenChange={g.handleTutorialOpenChange}
      />
    </>
  );
}
