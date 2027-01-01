"use client";

import { Blocks, Lightbulb, MousePointerClick, Play, Sparkles, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn, faNum, fmtTime } from "@/lib/utils";
import type { DifficultyKey } from "../kit/difficulty";
import { DifficultyPicker } from "../kit/difficulty-picker";
import { TutorialOverlay, type TutorialStep } from "../kit/tutorial-overlay";
import {
  ALL_LESSONS,
  COUNT_OPTIONS,
  GAME_KEY,
  MAX_WORDS_WIDE,
  MIN_WORDS_WIDE,
} from "./engine";

export const SENTENCE_TUTORIAL_STEPS: TutorialStep[] = [
  {
    icon: <Blocks size={24} />,
    title: "از روی معنی فارسی بچین",
    text: "ترجمهٔ فارسی بالای کارت سرنخ توست — کاشی‌های انگلیسی به‌هم‌ریخته را به ترتیب درست در خانه‌ها بگذار.",
  },
  {
    icon: <MousePointerClick size={24} />,
    title: "کلیک یا کیبورد",
    text: "روی هر کاشی بزن تا در اولین خانهٔ خالی بنشیند؛ با زدن روی واژهٔ چیده‌شده یا فلش‌های چپ/راست و Enter می‌توانی جابه‌جا یا پاک کنی.",
  },
  {
    icon: <Lightbulb size={24} />,
    title: "راهنما، رد کردن و رکورد",
    text: "دکمهٔ «راهنما» اولین خانهٔ نادرست را پر می‌کند؛ اگر همهٔ جمله‌ها را بدون رد کردن حل کنی، زمانت رکورد شخصی می‌شود!",
  },
];

interface SentenceSetupViewProps {
  lesson: number;
  setLesson: (l: number) => void;
  count: number;
  setCount: (c: number) => void;
  level: DifficultyKey;
  onChangeLevel: (l: DifficultyKey) => void;
  lessons: { lesson: number; label: string }[];
  allPoolCount: number;
  poolCount: number;
  widened: boolean;
  weakCount: number;
  bestTime: number | null;
  onStart: () => void;
  tutorialOpen: boolean;
  onTutorialOpenChange: (open: boolean) => void;
}

export function SentenceSetupView({
  lesson,
  setLesson,
  count,
  setCount,
  level,
  onChangeLevel,
  lessons,
  allPoolCount,
  poolCount,
  widened,
  weakCount,
  bestTime,
  onStart,
  tutorialOpen,
  onTutorialOpenChange,
}: SentenceSetupViewProps) {
  return (
    <>
      <Card className="mx-auto max-w-xl rise-in">
        <CardContent className="space-y-6 p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <Blocks size={22} />
            </span>
            <div>
              <h2 className="text-lg font-black">سازندهٔ جمله</h2>
              <p className="text-xs text-muted-foreground">
                کاشی‌های به‌هم‌ریخته را از چپ به راست بچین و جملهٔ درست بساز!
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/8 p-3 text-[11px] leading-5 text-muted-foreground">
            <Sparkles size={15} className="mt-0.5 shrink-0 text-amber-500" />
            <p>
              ترجمهٔ فارسی بالای کارت سرنخ توست. روی کاشی‌های پایین بزن تا در اولین خانهٔ خالی بنشینند؛ با زدن روی
              واژهٔ چیده‌شده به استخر برمی‌گردد. وقتی همهٔ خانه‌ها درست پر شوند، جملهٔ کامل با تلفظ پخش می‌شود.
            </p>
          </div>

          <div>
            <p className="mb-2 text-[13px] font-bold">کدام درس؟</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="انتخاب درس">
              <button
                type="button"
                onClick={() => setLesson(ALL_LESSONS)}
                aria-pressed={lesson === ALL_LESSONS}
                className={cn(
                  "min-h-11 rounded-full border px-3.5 py-1.5 text-[12px] font-bold transition-all",
                  lesson === ALL_LESSONS
                    ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/25"
                    : "text-muted-foreground hover:bg-muted",
                )}
              >
                کل کتاب ({faNum(allPoolCount)} جمله)
              </button>
              {lessons
                .filter((l) => l.lesson > 0)
                .map((l) => (
                  <button
                    key={l.lesson}
                    type="button"
                    onClick={() => setLesson(l.lesson)}
                    aria-pressed={lesson === l.lesson}
                    className={cn(
                      "min-h-11 rounded-full border px-3.5 py-1.5 text-[12px] font-bold transition-all",
                      lesson === l.lesson
                        ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/25"
                        : "text-muted-foreground hover:bg-muted",
                    )}
                  >
                    {l.label}
                  </button>
                ))}
            </div>
            <p className="mt-2 text-[11px] text-muted-foreground">
              {faNum(poolCount)} جمله در این محدوده آمادهٔ بازی است
              {widened && ` (شامل جمله‌های ${faNum(MIN_WORDS_WIDE)} تا ${faNum(MAX_WORDS_WIDE)} واژه‌ای)`}
            </p>
          </div>

          <div>
            <p className="mb-2 text-[13px] font-bold">چند جمله در هر دور؟</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="تعداد جمله‌های دور">
              {COUNT_OPTIONS.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setCount(n)}
                  aria-pressed={count === n}
                  className={cn(
                    "min-h-11 rounded-full border px-3.5 py-1.5 text-[12px] font-bold transition-all",
                    count === n
                      ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/25"
                      : "text-muted-foreground hover:bg-muted",
                  )}
                >
                  {faNum(n)} جمله
                </button>
              ))}
            </div>
          </div>

          <DifficultyPicker value={level} onChange={onChangeLevel} />
          <p className="-mt-3 text-[11px] leading-5 text-muted-foreground">
            {level === "easy"
              ? "در این سطح: اولویت جمله‌های کوتاه‌تر، راهنما آزاد"
              : level === "hard"
                ? "در این سطح: اولویت جمله‌های بلندتر، استفاده از راهنما رکورد زمان را می‌سوزاند"
                : "در این سطح: همان تجربهٔ اصلی بدون محدودیت طول و راهنما"}
          </p>
          {weakCount > 0 && (
            <p role="status" aria-live="polite" className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
              🎯 مرکز این دور: {faNum(weakCount)} واژهٔ ضعیف تو
            </p>
          )}

          {bestTime !== null && (
            <Badge variant="outline" className="gap-1.5 border-amber-500/40 text-amber-600 dark:text-amber-400">
              <Trophy size={12} />
              سریع‌ترین زمان این محدوده: {fmtTime(bestTime)}
            </Badge>
          )}

          <Button size="lg" className="h-12 w-full gap-2 text-base" onClick={onStart}>
            <Play size={18} />
            شروع بازی
          </Button>
        </CardContent>
      </Card>
      <TutorialOverlay
        game={GAME_KEY}
        steps={SENTENCE_TUTORIAL_STEPS}
        open={tutorialOpen}
        onOpenChange={onTutorialOpenChange}
      />
    </>
  );
}
