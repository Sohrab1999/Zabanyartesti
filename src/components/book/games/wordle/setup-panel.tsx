"use client";

import { Keyboard, Sun, Infinity as InfinityIcon, Play, Trophy, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn, faNum } from "@/lib/utils";
import type { Dispatch, SetStateAction } from "react";
import type { VocabEntry } from "@/data/types";
import { TutorialOverlay } from "../kit/tutorial-overlay";
import { GAME_KEY, MIN_POOL } from "./constants";
import { SetupInfiniteOptions } from "./setup-infinite-options";
import { TUTORIAL_STEPS } from "./tutorial-steps";
import type { LessonOption } from "./wordle-engine";
import type { BestMoves, DailyState, MetaSnapshot, Mode, WordLevel } from "./types";

interface SetupPanelProps {
  mode: Mode; setMode: Dispatch<SetStateAction<Mode>>;
  wordLen: WordLevel; setWordLen: Dispatch<SetStateAction<WordLevel>>;
  dailyToday: DailyState | null; poolsByLen: Record<WordLevel, VocabEntry[]>;
  infinitePool: VocabEntry[]; selectedLesson: number | null;
  setSelectedLesson: Dispatch<SetStateAction<number | null>>;
  eligibleLessons: LessonOption[]; weakCount: number;
  hardMode: boolean; setHardMode: Dispatch<SetStateAction<boolean>>;
  bestForLen: (n: WordLevel) => BestMoves | null; meta: MetaSnapshot;
  startDaily: () => void; startInfinite: () => void;
  tutorialOpen: boolean; handleTutorialOpenChange: (open: boolean) => void;
}

export function SetupPanel({
  mode, setMode, wordLen, setWordLen, dailyToday, poolsByLen, infinitePool,
  selectedLesson, setSelectedLesson, eligibleLessons, weakCount, hardMode, setHardMode,
  bestForLen, meta, startDaily, startInfinite, tutorialOpen, handleTutorialOpenChange,
}: SetupPanelProps) {
  const dailyStatusText = !dailyToday
    ? "واژهٔ امروز منتظر توست"
    : dailyToday.status === "playing" ? `نیمه‌کاره — ${faNum(dailyToday.guesses.length)} حدس` : dailyToday.status === "won" ? "امروز پیدا شد" : "امروز پیدا نشد";
  const dailyPoolOk = poolsByLen[5].length >= MIN_POOL;
  const infinitePoolOk = poolsByLen[wordLen].length >= MIN_POOL || dailyPoolOk;
  const setupPoolLen: WordLevel = mode === "daily" ? 5 : wordLen;
  const activePoolCount = mode === "daily" ? poolsByLen[5].length : infinitePool.length;
  const setupBest = bestForLen(setupPoolLen);

  return (
    <>
      <Card className="mx-auto max-w-xl rise-in">
        <CardContent className="space-y-5 p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-500/15 text-teal-600 dark:text-teal-400">
              <Keyboard size={22} />
            </span>
            <div>
              <h2 className="text-lg font-black">وردل ویژن</h2>
              <p className="text-xs text-muted-foreground">واژه‌ای از واژگان کتاب را در ۶ حدس پیدا کن — روزانه یا بی‌نهایت با واژه‌های ۴ تا ۶ حرفی!</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/8 p-3 text-xs leading-5 text-muted-foreground">
            <Sparkles size={15} className="mt-0.5 shrink-0 text-amber-500" />
            <div className="flex-1 space-y-2">
              <p>هر حدس باید یک واژهٔ واقعی از واژگان همین کتاب باشد. بعد از هر حدس رنگ حروف راهنمایت می‌کند:</p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                <span className="flex items-center gap-1.5"><span aria-hidden className="h-3.5 w-3.5 rounded border border-emerald-600 bg-emerald-600" /> سبز — جای درست</span>
                <span className="flex items-center gap-1.5"><span aria-hidden className="h-3.5 w-3.5 rounded border border-amber-500 bg-amber-500" /> زرد — هست ولی جابه‌جا</span>
                <span className="flex items-center gap-1.5"><span aria-hidden className="h-3.5 w-3.5 rounded border border-muted bg-muted" /> خاکستری — در واژه نیست</span>
              </div>
            </div>
          </div>

          <div>
            <p className="mb-2 text-[13px] font-bold">کدام حالت؟</p>
            <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label="انتخاب حالت بازی">
              <button
                type="button"
                onClick={() => setMode("daily")}
                aria-pressed={mode === "daily"}
                className={cn("min-h-11 rounded-2xl border p-3 text-right transition-all", mode === "daily" ? "border-primary bg-primary/5 shadow-md shadow-primary/10" : "text-muted-foreground hover:bg-muted")}
              >
                <span className="flex items-center gap-2">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400"><Sun size={16} /></span>
                  <span className="text-[13px] font-black text-foreground">روزانه</span>
                </span>
                <span className="mt-1.5 block text-xs leading-5">هر روز یک واژهٔ ۵حرفی برای همه — فقط یک فرصت!</span>
                <span className="mt-1 block text-xs font-bold text-muted-foreground">{dailyStatusText}</span>
              </button>
              <button
                type="button"
                onClick={() => setMode("infinite")}
                aria-pressed={mode === "infinite"}
                className={cn("min-h-11 rounded-2xl border p-3 text-right transition-all", mode === "infinite" ? "border-primary bg-primary/5 shadow-md shadow-primary/10" : "text-muted-foreground hover:bg-muted")}
              >
                <span className="flex items-center gap-2">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-500/15 text-teal-600 dark:text-teal-400"><InfinityIcon size={16} /></span>
                  <span className="text-[13px] font-black text-foreground">بی‌نهایت</span>
                </span>
                <span className="mt-1.5 block text-xs leading-5">هر دور یک واژهٔ تصادفی تازه — با واژه‌های ۴ تا ۶ حرفی.</span>
                <span className="mt-1 block text-xs font-bold text-muted-foreground">
                  {setupBest ? `کمترین حدسِ برد تو (${faNum(setupPoolLen)}حرفی): ${faNum(setupBest.moves)}` : "رکوردی ثبت نشده"}
                </span>
              </button>
            </div>
          </div>

          <SetupInfiniteOptions
            mode={mode}
            wordLen={wordLen}
            setWordLen={setWordLen}
            poolsByLen={poolsByLen}
            selectedLesson={selectedLesson}
            setSelectedLesson={setSelectedLesson}
            eligibleLessons={eligibleLessons}
            weakCount={weakCount}
            hardMode={hardMode}
            setHardMode={setHardMode}
          />

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="gap-1 text-xs"><Keyboard size={12} /> استخر واژگان {faNum(setupPoolLen)}حرفی: {faNum(activePoolCount)} واژه</Badge>
            {mode === "infinite" && setupBest && (
              <Badge variant="outline" className="gap-1.5 border-amber-500/40 text-xs text-amber-600 dark:text-amber-400">
                <Trophy size={12} /> بهترین برد {faNum(setupPoolLen)}حرفی: {faNum(setupBest.moves)} حدس
              </Badge>
            )}
            {meta.dailyBest && (
              <Badge variant="outline" className="gap-1.5 border-amber-500/40 text-xs text-amber-600 dark:text-amber-400">
                <Trophy size={12} /> بهترین زنجیرهٔ روزانه: {faNum(meta.dailyBest.score)} روز
              </Badge>
            )}
          </div>

          {!(mode === "daily" ? dailyPoolOk : infinitePoolOk) && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/8 p-3 text-xs leading-5 text-muted-foreground">
              <Sparkles size={15} className="mt-0.5 shrink-0 text-amber-500" />
              <p>این کتاب فقط {faNum(poolsByLen[5].length)} واژهٔ ۵حرفی دارد — برای بازی حداقل {faNum(MIN_POOL)} واژه لازم است.</p>
            </div>
          )}

          <Button size="lg" className="h-12 w-full gap-2 text-base" onClick={mode === "daily" ? startDaily : startInfinite} disabled={mode === "daily" ? !dailyPoolOk : !infinitePoolOk}>
            <Play size={18} />
            {mode === "daily" ? (dailyToday ? "نمایش بازی امروز" : "شروع واژهٔ امروز") : "شروع دور بی‌نهایت"}
          </Button>
        </CardContent>
      </Card>
      <TutorialOverlay game={GAME_KEY} steps={TUTORIAL_STEPS} open={tutorialOpen} onOpenChange={handleTutorialOpenChange} />
    </>
  );
}
