"use client";

import { Loader2, MousePointerClick, PencilLine, Play, Sparkles, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn, faNum } from "@/lib/utils";
import { DifficultyPicker } from "../kit/difficulty-picker";
import { TutorialOverlay, type TutorialStep } from "../kit/tutorial-overlay";
import { ALL_LESSONS, GAME_KEY, ROUND_OPTIONS } from "./engine";
import type { useClozeGame } from "./use-cloze-game";

export const CLOZE_TUTORIAL_STEPS: TutorialStep[] = [
  {
    icon: <PencilLine size={24} />,
    title: "جای خالی را پیدا کن",
    text: "در هر جملهٔ انگلیسی یک واژه از درس حذف شده است؛ ترجمهٔ فارسی زیر جمله راهنمای توست.",
  },
  {
    icon: <MousePointerClick size={24} />,
    title: "گزینهٔ درست را بزن",
    text: "از بین گزینه‌ها واژهٔ مناسب را انتخاب کن (یا کلیدهای ۱ تا ۴ کیبورد را بزن) تا جای خالی پر شود.",
  },
  {
    icon: <Trophy size={24} />,
    title: "تلفظ + مرور هوشمند",
    text: "پاسخ درست با تلفظ کامل جمله همراه است و واژه‌های اشتباه در پایان دور برای مرور آماده می‌شوند.",
  },
];

export function ClozeSetupView({ g }: { g: ReturnType<typeof useClozeGame> }) {
  const chipCls = (active: boolean) =>
    cn(
      "min-h-11 rounded-full border px-3.5 py-1.5 text-[12px] font-bold transition-all",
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
              <PencilLine size={22} />
            </span>
            <div>
              <h2 className="text-lg font-black">جای خالی</h2>
              <p className="text-xs text-muted-foreground">واژهٔ مناسب را پیدا کن و جملهٔ کتاب را کامل کن!</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/8 p-3 text-[11px] leading-5 text-muted-foreground">
            <Sparkles size={15} className="mt-0.5 shrink-0 text-amber-500" />
            <p>
              در هر جمله یک واژه از درس حذف شده است. با کمک ترجمهٔ فارسی، گزینهٔ درست را از بین {faNum(g.optCount)} واژه
              انتخاب کن تا جمله کامل شود و تلفظ آن را بشنوی.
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
                کل کتاب ({faNum(g.allItemsCount)} جمله)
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
            <p className="mt-2 text-[11px] text-muted-foreground">{faNum(g.pool.length)} جمله در این محدوده آماده است</p>
          </div>

          <div>
            <p className="mb-2 text-[13px] font-bold">چند سؤال؟</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="تعداد سؤال">
              {ROUND_OPTIONS.map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-pressed={g.roundCount === n}
                  onClick={() => g.setRoundCount(n)}
                  className={chipCls(g.roundCount === n)}
                >
                  {faNum(n)} سؤال
                </button>
              ))}
            </div>
          </div>

          <DifficultyPicker value={g.level} onChange={g.changeLevel} />
          <p className="-mt-3 text-[11px] leading-5 text-muted-foreground">
            {g.level === "easy"
              ? "در این سطح: ۲ گزینه، اولویت جمله‌های کوتاه‌تر، امتیاز ×۰٫۷"
              : g.level === "hard"
                ? "در این سطح: ۴ گزینه، اولویت جمله‌های بلندتر، امتیاز ×۱٫۶"
                : "در این سطح: همان تجربهٔ اصلی — ۳ گزینه و امتیاز معمولی"}
          </p>
          {g.weakCount > 0 && (
            <p role="status" aria-live="polite" className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
              🎯 مرکز این دور: {faNum(g.weakCount)} واژهٔ ضعیف تو
            </p>
          )}

          <div>
            <p className="mb-2 text-[13px] font-bold">منبع سؤال‌ها</p>
            <button
              type="button"
              aria-pressed={g.useAi}
              disabled={g.aiLoading}
              onClick={() => g.setUseAi((v) => !v)}
              className={cn(
                "flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-right text-[12px] font-bold transition-all",
                g.useAi
                  ? "border-amber-500/60 bg-amber-500/10 text-amber-700 shadow-sm dark:text-amber-300"
                  : "border-border text-muted-foreground hover:bg-muted",
              )}
            >
              <span className="flex items-center gap-2">
                <Sparkles size={15} className={cn("shrink-0", g.useAi ? "text-amber-500" : "text-muted-foreground")} />
                <span>سؤال‌های تازه با هوش مصنوعی ✨</span>
              </span>
              <span className="text-[11px] font-normal">
                {g.useAi ? "روشن (ترکیب با کتاب)" : "خاموش (فقط جمله‌های کتاب)"}
              </span>
            </button>
          </div>

          {g.best !== null && (
            <Badge variant="outline" className="gap-1.5 border-amber-500/40 text-amber-600 dark:text-amber-400">
              <Trophy size={12} />
              بهترین نتیجه: {faNum(g.best.score)} درست
              {typeof g.best.acc === "number" ? ` (${faNum(g.best.acc)}٪)` : ""}
            </Badge>
          )}

          <Button size="lg" className="h-12 w-full gap-2 text-base" disabled={g.aiLoading} onClick={g.start}>
            {g.aiLoading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                در حال ساخت سؤال‌های تازه…
              </>
            ) : (
              <>
                <Play size={18} />
                شروع بازی
              </>
            )}
          </Button>
        </CardContent>
      </Card>
      <TutorialOverlay
        game={GAME_KEY}
        steps={CLOZE_TUTORIAL_STEPS}
        open={g.tutorialOpen}
        onOpenChange={g.handleTutorialOpenChange}
      />
    </>
  );
}
