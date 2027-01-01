"use client";

import { useMemo, useState } from "react";
import { BookOpenText, Check, CheckCircle2, PartyPopper, RotateCcw, Sparkles, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { faNum } from "@/components/book/games/shared";
import type { Reading } from "@/data/types";
import { scenarioScoreKey } from "./speaking-prefs";
import { computeShadowingAverage, type ShadowingChunkMode } from "./shadowing-engine";

export function ShadowingPickView({
  readings,
  completedIds = [],
  scenarioScores = {},
  onStartReading,
}: {
  readings: Reading[];
  completedIds?: string[];
  scenarioScores?: Record<string, number>;
  onStartReading: (r: Reading) => void;
}) {
  const [lessonFilter, setLessonFilter] = useState<number | "all">("all");
  const lessons = useMemo(
    () => Array.from(new Set(readings.map((r) => r.lesson))).sort((a, b) => a - b),
    [readings],
  );
  const filtered = useMemo(
    () => (lessonFilter === "all" ? readings : readings.filter((r) => r.lesson === lessonFilter)),
    [readings, lessonFilter],
  );
  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);

  return (
    <div className="mx-auto max-w-2xl space-y-4 rise-in xl:max-w-3xl">
      {lessons.length > 1 && (
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="فیلتر درس متون سایه‌خوانی">
          <button
            type="button" onClick={() => setLessonFilter("all")} aria-pressed={lessonFilter === "all"}
            className={cn(
              "whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors",
              lessonFilter === "all" ? "bg-primary text-primary-foreground shadow-sm" : "bg-muted text-muted-foreground hover:text-foreground",
            )}
          >
            همه ({faNum(readings.length)})
          </button>
          {lessons.map((l) => (
            <button
              key={l} type="button" onClick={() => setLessonFilter(l)} aria-pressed={lessonFilter === l}
              className={cn(
                "whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors",
                lessonFilter === l ? "bg-primary text-primary-foreground shadow-sm" : "bg-muted text-muted-foreground hover:text-foreground",
              )}
            >
              درس {faNum(l)}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center text-[13px] text-muted-foreground">
            در این کتاب متنی برای سایه‌خوانی ثبت نشده است.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {filtered.map((r) => {
            const done = completedSet.has(r.id);
            const best = scenarioScores[scenarioScoreKey("shadowing", r.id)];
            return (
              <button
                key={r.id} type="button" onClick={() => onStartReading(r)}
                className={cn(
                  "rounded-2xl border bg-card/60 p-4 text-right shadow-sm transition-all hover:border-primary/50 hover:bg-muted/40 active:scale-[0.99]",
                  done && "border-emerald-500/35",
                )}
              >
                <h3 className="text-[14px] font-black leading-6 text-foreground">{r.titleFa}</h3>
                <p dir="ltr" className="font-en mt-0.5 text-left text-[11px] text-muted-foreground">{r.title}</p>
                <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] tabular-nums text-muted-foreground">
                  <span>درس {faNum(r.lesson)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{faNum(r.paragraphs.length)} پاراگراف</span>
                  {done && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 size={12} aria-hidden /> تمرین‌شده
                      </span>
                      {typeof best === "number" && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-bold text-foreground">بهترین دقت: {faNum(best)}٪</span>
                        </>
                      )}
                    </>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function ShadowingDoneView({
  reading,
  practiced,
  scores,
  totalUnits,
  chunkMode = "sentence",
  onRestart,
  onPickAnother,
}: {
  reading: Reading | null;
  practiced: boolean[];
  scores: Record<number, number | undefined>;
  totalUnits?: number;
  chunkMode?: ShadowingChunkMode;
  onRestart: (r: Reading) => void;
  onPickAnother: () => void;
}) {
  const m = totalUnits ?? (reading?.paragraphs.length ?? 0);
  const practicedCount = practiced.filter(Boolean).length;
  const scored = Object.values(scores).filter((s): s is number => typeof s === "number");
  const avg = computeShadowingAverage(scores);
  const greatCount = scored.filter((s) => s >= 85).length;
  const unitLabel = chunkMode === "sentence" ? "جمله تمرین‌شده" : "پاراگراف تمرین‌شده";

  return (
    <Card className="mx-auto max-w-xl rise-in border-amber-500/30 xl:max-w-2xl">
      <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
          <PartyPopper size={30} />
        </span>
        <div>
          <h2 className="text-xl font-black">تمرین سایه‌خوانی تمام شد!</h2>
          {reading && <p className="mt-1 text-xs text-muted-foreground">{reading.titleFa}</p>}
        </div>
        <div className="grid w-full grid-cols-3 gap-2 tabular-nums">
          <div className="rounded-xl bg-muted/60 p-3">
            <Check size={16} className="mx-auto text-emerald-500" aria-hidden />
            <p className="mt-1.5 text-lg font-black leading-none">{faNum(practicedCount)} از {faNum(m)}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">{unitLabel}</p>
          </div>
          <div className="rounded-xl bg-muted/60 p-3">
            <Target size={16} className="mx-auto text-amber-500" aria-hidden />
            <p className="mt-1.5 text-lg font-black leading-none">{avg === null ? "—" : `${faNum(avg)}٪`}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">میانگین نمره</p>
          </div>
          <div className="rounded-xl bg-muted/60 p-3">
            <Sparkles size={16} className="mx-auto text-teal-500" aria-hidden />
            <p className="mt-1.5 text-lg font-black leading-none">{faNum(greatCount)}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">واحد عالی</p>
          </div>
        </div>
        <p className="text-xs leading-6 text-muted-foreground">
          {avg === null
            ? "این‌بار فقط گوش دادی — دفعهٔ بعد «تکرار کن» یا تایپ را امتحان کن تا نمرهٔ تلفظ بگیری."
            : avg >= 85
              ? "تلفظت فوق‌العاده بود — همین ریتم را حفظ کن!"
              : "خوب پیش رفتی؛ بخش‌های کم‌نمره را یک‌بار دیگر گوش بده و تکرار کن."}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {reading && (
            <Button className="min-h-11 gap-1.5" onClick={() => onRestart(reading)}>
              <RotateCcw size={15} aria-hidden /> تمرین دوباره
            </Button>
          )}
          <Button variant="outline" className="min-h-11 gap-1.5" onClick={onPickAnother}>
            <BookOpenText size={15} aria-hidden /> متن دیگر
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
