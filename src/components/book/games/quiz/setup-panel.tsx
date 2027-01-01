"use client";

import { ClipboardList, Loader2, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useBookData } from "@/lib/book-context";
import type { DailyInfo } from "@/lib/daily-store";
import type { WeeklyInfo } from "@/lib/weekly-store";
import { ErrorAnalysisPanel } from "../../ai/error-analysis-panel";
import { CATEGORY_OPTIONS } from "./constants";
import { QuizFilterControls } from "./quiz-filter-controls";
import { QuizHistoryCard, type PulseInfo } from "./quiz-history-card";
import type { FeedbackMode, Mode, PoolMeta } from "./types";

export interface SetupPanelProps {
  showHeader?: boolean;
  lessonOptions: { value: string; label: string }[];
  daily: DailyInfo; weekly: WeeklyInfo; pulses: PulseInfo;
  practiceIds: string[]; starredQIds: string[]; starredQCount: number;
  mistakeCount: number; combinedIds: string[]; poolMeta: PoolMeta | null;
  loading: boolean; exporting: boolean;
  category: string; setCategory: (v: string) => void;
  lesson: string; setLesson: (v: string) => void;
  count: number; setCount: (c: number) => void;
  level: string; setLevel: (v: string) => void;
  timed: number; setTimed: (v: number) => void;
  feedbackMode?: FeedbackMode; setFeedbackMode?: (v: FeedbackMode) => void;
  startDaily: () => void; startWeekly: () => void;
  startPracticeRound: (ids: string[], nextMode?: Mode) => void;
  startQuiz: (nextMode?: Mode) => void;
  exportMistakesCsv: () => void; clearMistakes: () => void;
}

export function SetupPanel({
  showHeader = false,
  lessonOptions, daily, weekly, pulses, practiceIds, starredQIds, starredQCount,
  mistakeCount, combinedIds, poolMeta, loading, exporting, category, setCategory,
  lesson, setLesson, count, setCount, level, setLevel, timed, setTimed,
  feedbackMode = "instant", setFeedbackMode,
  startDaily, startWeekly, startPracticeRound, startQuiz, exportMistakesCsv, clearMistakes,
}: SetupPanelProps) {
  const bookData = useBookData();
  const catLabel = CATEGORY_OPTIONS.find((o) => o.value === category)?.label ?? "همه سؤال‌ها";
  const lessonLabel = lessonOptions.find((o) => o.value === lesson)?.label ?? "همه بخش‌ها";
  const levelLabel = level === "all" ? "همه سطوح" : `سطح ${level}`;
  const timedLabel = timed > 0 ? `${timed.toLocaleString("fa-IR")} ثانیه / سؤال` : "بدون محدودیت زمان";
  const modeLabel = feedbackMode === "exam" ? "شبیه‌ساز امتحان" : "بازخورد آنی";

  return (
    <div className="space-y-4 rise-in">
      {showHeader && (
        <div>
          <h1 className="flex items-center gap-2 text-xl font-black">
            <ClipboardList size={20} className="text-primary" aria-hidden />
            آزمون تعاملی
          </h1>
          <p className="mt-1 text-xs leading-6 text-muted-foreground">
            <span className="font-bold tabular-nums text-foreground">
              {bookData.stats.questions.toLocaleString("fa-IR")}
            </span>{" "}
            تست واقعی کتاب (گرامر و واژگان) با کلید تأییدشده — تنظیمات دلخواهت را بساز یا وارد چالش روزانه و مرور اشتباهات شو.
          </p>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_350px] lg:items-start">
        <Card className="border-border/80">
          <CardContent className="space-y-5 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-3.5">
              <div>
                <h2 className="text-[15px] font-black">سازندهٔ آزمون سفارشی</h2>
                <p className="mt-0.5 text-[11.5px] text-muted-foreground tabular-nums">
                  {catLabel} · {lessonLabel} · {count.toLocaleString("fa-IR")} سؤال · {levelLabel} · {timedLabel} · {modeLabel}
                </p>
              </div>
              <Button
                size="default"
                className="min-h-11 shrink-0 gap-2 px-5 text-[13.5px] font-black"
                onClick={() => startQuiz()}
                disabled={loading}
              >
                {loading ? <Loader2 className="animate-spin" size={16} /> : <Play size={16} />}
                شروع آزمون
              </Button>
            </div>

            <QuizFilterControls
              lessonOptions={lessonOptions} poolMeta={poolMeta}
              category={category} setCategory={setCategory}
              lesson={lesson} setLesson={setLesson}
              count={count} setCount={setCount}
              level={level} setLevel={setLevel}
              timed={timed} setTimed={setTimed}
              feedbackMode={feedbackMode} setFeedbackMode={setFeedbackMode}
            />

            <div className="space-y-2 pt-1">
              <Button size="lg" className="h-12 w-full gap-2 text-base font-black" onClick={() => startQuiz()} disabled={loading}>
                {loading ? <Loader2 className="animate-spin" size={18} /> : <Play size={18} />}
                {feedbackMode === "exam"
                  ? `شروع شبیه‌ساز امتحان (${count.toLocaleString("fa-IR")} سؤال)`
                  : `شروع آزمون (${count.toLocaleString("fa-IR")} سؤال)`}
              </Button>
              <p className="text-center text-[11.5px] text-muted-foreground">
                میان‌برهای کیبورد حین آزمون: ۱ تا ۴ انتخاب گزینه · Enter سؤال بعدی · ←→ جابه‌جایی · S ستاره
              </p>
            </div>
          </CardContent>
        </Card>

        <aside className="space-y-4" aria-label="چالش‌ها، صف‌های مرور و تحلیل خطاها">
          <QuizHistoryCard
            daily={daily} weekly={weekly} pulses={pulses} practiceIds={practiceIds}
            starredQIds={starredQIds} starredQCount={starredQCount}
            mistakeCount={mistakeCount} combinedIds={combinedIds}
            loading={loading} exporting={exporting}
            startDaily={startDaily} startWeekly={startWeekly}
            startPracticeRound={startPracticeRound} startQuiz={startQuiz}
            exportMistakesCsv={exportMistakesCsv} clearMistakes={clearMistakes}
          />
          <ErrorAnalysisPanel />
        </aside>
      </div>
    </div>
  );
}
