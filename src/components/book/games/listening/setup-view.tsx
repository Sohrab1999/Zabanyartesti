"use client";

import { Headphones, Play, Sparkles, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { faNum } from "@/lib/utils";
import { DifficultyPicker } from "../kit/difficulty-picker";
import { buzz } from "../kit/haptics";
import { playSound } from "../kit/sound-engine";
import { TutorialOverlay } from "../kit/tutorial-overlay";
import { ALL_LESSONS, chipCls, COUNT_OPTIONS, GAME_KEY, SPEED_OPTIONS, TUTORIAL_STEPS } from "./engine";
import type { useListeningHunt } from "./use-listening-hunt";

export function ListeningSetupView({ g }: { g: ReturnType<typeof useListeningHunt> }) {
  return (
    <>
      <Card className="mx-auto max-w-xl rise-in">
        <CardContent className="space-y-6 p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <Headphones size={22} />
            </span>
            <div>
              <h2 className="text-lg font-black">شکار صدا</h2>
              <p className="text-xs text-muted-foreground">
                واژه را فقط بشنو — معنی درست را از میان {faNum(g.totalOptions)} گزینه شکار کن!
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/8 p-3 text-[11px] leading-5 text-muted-foreground">
            <Sparkles size={15} className="mt-0.5 shrink-0 text-amber-500" />
            <p>
              واژهٔ انگلیسی خوانده می‌شود ولی هرگز نوشته نمی‌شود — فقط با گوش! هر شکار درست یک امتیاز
              است؛ دو پخش اول هر سؤال رایگان‌اند و از پخش سوم به بعد هر پخش دوباره {faNum(g.replayCost)} امتیاز کم
              می‌کند. پاسخ غلط واژه را آشکار می‌کند و به مرور اضافه می‌شود.
            </p>
          </div>

          <div>
            <p className="mb-2 text-[13px] font-bold">کدام درس؟</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="انتخاب درس">
              <button
                type="button"
                onClick={() => { playSound("click"); buzz("light"); g.setLesson(ALL_LESSONS); }}
                aria-pressed={g.lesson === ALL_LESSONS}
                className={chipCls(g.lesson === ALL_LESSONS)}
              >
                کل کتاب ({faNum(g.data.vocab.all.length)} واژه)
              </button>
              {g.data.vocab.lessons.filter((l) => l.lesson > 0).map((l) => (
                <button
                  key={l.lesson}
                  type="button"
                  onClick={() => { playSound("click"); buzz("light"); g.setLesson(l.lesson); }}
                  aria-pressed={g.lesson === l.lesson}
                  className={chipCls(g.lesson === l.lesson)}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-[13px] font-bold">چند سؤال؟</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="تعداد سؤال‌ها">
              {COUNT_OPTIONS.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => { playSound("click"); buzz("light"); g.setCount(n); }}
                  aria-pressed={g.count === n}
                  className={chipCls(g.count === n)}
                >
                  {faNum(n)} سؤال
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-[13px] font-bold">سرعت پخش صدا</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="سرعت پخش صدا">
              {SPEED_OPTIONS.map((s) => (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => { playSound("click"); buzz("light"); g.setSpeed(s.value); }}
                  aria-pressed={g.speed === s.value}
                  className={chipCls(g.speed === s.value)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <DifficultyPicker value={g.level} onChange={g.changeLevel} />
          <p className="-mt-3 text-[11px] leading-5 text-muted-foreground">
            {g.level === "easy"
              ? `در این سطح: ${faNum(g.totalOptions)} گزینه (${faNum(g.trapCount)} دام)، سرنخ تصویری راهنما، جریمهٔ پخش دوباره ${faNum(g.replayCost)} امتیاز، امتیاز ×۰٫۷`
              : g.level === "hard"
                ? `در این سطح: ${faNum(g.totalOptions)} گزینه (${faNum(g.trapCount)} دام)، جریمهٔ پخش دوباره ${faNum(g.replayCost)} امتیاز، امتیاز ×۱٫۶`
                : "در این سطح: همان تجربهٔ اصلی — ۴ گزینه، نمایش تصویر واژه پس از شکار و جریمهٔ پخش ۱ امتیازی"}
          </p>

          {g.weakCount > 0 && (
            <p role="status" aria-live="polite" className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
              🎯 مرکز این دور: {faNum(g.weakCount)} واژهٔ ضعیف تو
            </p>
          )}

          {g.best && (
            <Badge variant="outline" className="gap-1.5 border-amber-500/40 text-amber-600 dark:text-amber-400">
              <Trophy size={12} />
              بهترین امتیاز: {faNum(g.best.score)} از {faNum(g.count)}
            </Badge>
          )}

          <Button size="lg" className="h-12 w-full gap-2 text-base" onClick={g.start}>
            <Play size={18} />
            شروع شکار
          </Button>
        </CardContent>
      </Card>
      <TutorialOverlay
        game={GAME_KEY}
        steps={TUTORIAL_STEPS}
        open={g.tutorialOpen}
        onOpenChange={g.handleTutorialOpenChange}
      />
    </>
  );
}
