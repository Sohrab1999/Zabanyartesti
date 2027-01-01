"use client";

import { ChevronLeft, Flag, Loader2, Radio, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { faNum, type ClassSession, type ClassState } from "@/lib/class-store";
import { useTeacherLiveQuiz } from "./use-teacher-dashboard";
import { LeaderboardRows } from "./live-leaderboard";
import { TeacherLiveQuestion } from "./teacher-live-question";

export { LeaderboardRows } from "./live-leaderboard";

export function TeacherLiveCard({
  session,
  state,
  refresh,
}: {
  session: ClassSession;
  state: ClassState | null;
  refresh: () => void;
}) {
  const { liveData, dismissFinished, count, setCount, starting, patching, start, patch } =
    useTeacherLiveQuiz(session, refresh);

  const live = liveData?.live ?? null;
  const isActive = live !== null && live.status !== "finished";
  const isFinished = live !== null && live.status === "finished";
  const leaderboard = liveData?.leaderboard ?? [];
  const memberCount = state?.members?.length ?? 0;
  const isLastQuestion = live !== null && live.currentIndex + 1 >= live.questionCount;

  return (
    <Card className="rise-in border-primary/25 bg-card">
      <CardContent className="space-y-3.5 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-sm font-bold">
            <Trophy size={16} className="text-amber-500" aria-hidden /> آزمون زنده
          </h2>
          {isActive && live && (
            <span className="inline-flex items-center gap-1.5 rounded-md bg-primary/10 px-2.5 py-1 text-[11.5px] font-semibold text-primary tabular-nums">
              <Radio size={12} aria-hidden />
              سؤال {faNum(live.currentIndex + 1)} از {faNum(live.questionCount)}
            </span>
          )}
        </div>

        {isActive && (
          <div className="space-y-3">
            <TeacherLiveQuestion
              q={liveData?.question ?? null}
              answeredCount={liveData?.answeredCount ?? 0}
              memberCount={memberCount}
            />
            <LeaderboardRows rows={leaderboard} />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {isLastQuestion ? (
                <Button disabled={patching} onClick={() => void patch("finish")} className="min-h-11 gap-1.5 font-semibold sm:col-span-2">
                  {patching ? <Loader2 size={15} className="animate-spin" aria-hidden /> : <Flag size={15} aria-hidden />}
                  پایان و ثبت گزارش
                </Button>
              ) : (
                <>
                  <Button disabled={patching} onClick={() => void patch("next")} className="min-h-11 gap-1.5 font-semibold">
                    {patching ? <Loader2 size={15} className="animate-spin" aria-hidden /> : <ChevronLeft size={15} aria-hidden />}
                    سؤال بعدی
                  </Button>
                  <Button
                    variant="outline" disabled={patching} onClick={() => void patch("finish")}
                    className="min-h-11 gap-1.5 border-amber-500/40 font-semibold text-amber-700 hover:bg-amber-500/10 dark:text-amber-400"
                  >
                    <Flag size={14} aria-hidden /> پایان آزمون
                  </Button>
                </>
              )}
            </div>
          </div>
        )}

        {isFinished && (
          <div className="space-y-3">
            <p className="flex items-center gap-1.5 text-[13px] font-bold">
              <Flag size={14} className="text-primary" aria-hidden /> آزمون تمام شد — جدول برنده‌های نهایی:
            </p>
            <LeaderboardRows rows={leaderboard} />
            <div className="flex justify-end">
              <Button variant="ghost" size="sm" className="min-h-9 text-[12px]" onClick={dismissFinished}>
                بستن گزارش
              </Button>
            </div>
          </div>
        )}

        {!live && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="تعداد سؤال آزمون زنده">
              <span className="text-[12px] text-muted-foreground">تعداد سؤال:</span>
              {[3, 5, 10].map((c) => (
                <Button
                  key={c} variant={count === c ? "secondary" : "outline"} size="sm"
                  className="min-h-9 min-w-11 font-bold tabular-nums"
                  onClick={() => setCount(c)} aria-pressed={count === c}
                >
                  {faNum(c)}
                </Button>
              ))}
            </div>
            <Button disabled={starting || memberCount === 0} onClick={() => void start()} className="min-h-12 w-full gap-2 text-[14.5px] font-bold">
              {starting ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <Radio size={16} aria-hidden />}
              شروع آزمون زنده
            </Button>
            <p className="text-center text-[11.5px] text-muted-foreground">
              همه هم‌زمان می‌بینند؛ جدول برنده‌ها لحظه‌ای پر می‌شود
              {memberCount === 0 && " — ابتدا منتظر ورود دانش‌آموزان بمانید"}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
