"use client";

import { Calendar, CheckCircle2, Play, Sparkles, Star, Target, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { useBookData } from "@/lib/book-context";
import { DifficultyPicker } from "../kit/difficulty-picker";
import type { DifficultyKey } from "../kit/difficulty";
import { cn, faNum, fmtTime } from "@/lib/utils";
import { ALL_LESSONS, COUNT_OPTIONS, getDifficultyRules } from "./types";
import type { CrosswordDraft } from "./draft";
import { formatDailyDateFa, type CrosswordDailyRecord } from "./daily-record";
import { SavedDraftBanner } from "./saved-draft-banner";

interface SetupPanelProps {
  data: ReturnType<typeof useBookData>;
  lesson: number;
  setLesson: (lesson: number) => void;
  wordCount: number;
  setWordCount: (count: number) => void;
  level: DifficultyKey;
  handleLevelChange: (level: DifficultyKey) => void;
  best: number | null;
  dailyRecord: CrosswordDailyRecord | null;
  weakCount: number;
  poolCount: number;
  savedDraft: CrosswordDraft | null;
  resumeFromDraft: () => void;
  setDiscardAsk: (open: boolean) => void;
  start: () => void;
  startDaily: () => void;
}

export function SetupPanel({
  data, lesson, setLesson, wordCount, setWordCount, level, handleLevelChange,
  best, dailyRecord, weakCount, poolCount, savedDraft, resumeFromDraft, setDiscardAsk, start, startDaily,
}: SetupPanelProps) {
  const rules = getDifficultyRules(level);
  const chipCls = (active: boolean) =>
    cn(
      "flex min-h-11 items-center rounded-full border px-3.5 text-xs font-bold transition-all",
      active
        ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/25"
        : "text-muted-foreground hover:bg-muted",
    );

  return (
    <Card className="mx-auto max-w-xl rise-in">
      <CardContent className="space-y-5 p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3 rounded-xl border border-teal-500/25 bg-teal-500/8 p-3.5">
          <div className="flex items-start gap-2.5 text-xs leading-5 text-muted-foreground">
            <Sparkles size={15} className="mt-0.5 shrink-0 text-teal-600 dark:text-teal-400" aria-hidden />
            <p>
              سرنخ‌های فارسی را در خانه‌های افقی و عمودی بنویس؛ با ضربهٔ دوباره روی تقاطع (یا Space) جهت عوض می‌شود و با
              کلید Tab به سرنخ بعدی می‌روی.
            </p>
          </div>
          {best !== null && (
            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-amber-700 tabular-nums dark:text-amber-300">
              <Trophy size={13} aria-hidden />
              رکورد: {fmtTime(best)}
            </span>
          )}
        </div>

        {savedDraft && (
          <SavedDraftBanner
            savedDraft={savedDraft}
            resumeFromDraft={resumeFromDraft}
            onRequestDiscard={() => setDiscardAsk(true)}
          />
        )}

        <div>
          <p className="mb-2 text-xs font-bold sm:text-sm">کدام درس؟</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="انتخاب درس">
            <button type="button" aria-pressed={lesson === ALL_LESSONS} onClick={() => setLesson(ALL_LESSONS)} className={chipCls(lesson === ALL_LESSONS)}>
              کل کتاب
            </button>
            {data.vocab.lessons.filter((l) => l.lesson > 0).map((l) => (
              <button key={l.lesson} type="button" aria-pressed={lesson === l.lesson} onClick={() => setLesson(l.lesson)} className={chipCls(lesson === l.lesson)}>
                {l.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-bold sm:text-sm">تعداد واژه‌های هدف در جدول؟</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="تعداد واژه‌ها">
            {COUNT_OPTIONS.map((n) => (
              <button key={n} type="button" aria-pressed={wordCount === n} onClick={() => setWordCount(n)} className={chipCls(wordCount === n)}>
                {faNum(n)} واژه
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <DifficultyPicker value={level} onChange={handleLevelChange} />
          <p
            data-cw-level-rules
            className="rounded-xl border border-border/70 bg-muted/40 px-3 py-2 text-xs font-medium text-muted-foreground"
          >
            {rules.summaryFa}
          </p>
        </div>

        <div aria-live="polite">
          {weakCount > 0 && (
            <p className="flex items-center gap-1.5 text-xs font-bold text-teal-700 dark:text-teal-300">
              <Target size={14} className="shrink-0" aria-hidden />
              مرکز این دور: {faNum(weakCount)} واژهٔ ضعیف تو در اولویت ساخت جدول است
            </p>
          )}
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          <Button size="lg" className="h-12 w-full gap-2 text-base" onClick={start} disabled={poolCount < 4}>
            <Play size={18} aria-hidden />
            شروع جدول
          </Button>
          <Button
            size="lg"
            variant="outline"
            data-cw-daily-btn
            className={cn(
              "h-12 w-full gap-2 text-sm font-black",
              dailyRecord
                ? "border-emerald-500/45 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/15 dark:text-emerald-300"
                : "border-teal-500/40 text-teal-700 hover:bg-teal-500/10 dark:text-teal-300",
            )}
            onClick={startDaily}
            disabled={poolCount < 4}
          >
            {dailyRecord ? <CheckCircle2 size={17} aria-hidden /> : <Calendar size={17} aria-hidden />}
            {dailyRecord ? "چالش روزانه حل شد (تکرار)" : "جدول روزانهٔ امروز (Daily)"}
          </Button>
        </div>

        {dailyRecord && (
          <div
            data-cw-daily-status
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/8 px-3.5 py-2.5 text-xs font-semibold text-muted-foreground tabular-nums"
          >
            <span className="inline-flex items-center gap-1.5 font-bold text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 size={14} aria-hidden />
              بهترین رکورد امروز{" "}
              <bdi dir="ltr">{formatDailyDateFa(dailyRecord.date)}</bdi>
            </span>
            <span className="inline-flex flex-wrap items-center gap-2 text-foreground">
              <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
                <Star size={13} className="fill-amber-400 text-amber-400" aria-hidden />
                {faNum(dailyRecord.stars)} از ۳
              </span>
              <span aria-hidden>·</span>
              <span>زمان {fmtTime(dailyRecord.secs)}</span>
              <span aria-hidden>·</span>
              <span>راهنما: {faNum(dailyRecord.hints)}</span>
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
