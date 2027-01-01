"use client";

import { useEffect } from "react";
import { CheckCircle2, Loader2, Radio, RefreshCw, WifiOff, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import { useLivePlayer } from "./use-live-player";
import { LivePlayerFinished } from "./live-player-finished";

export function LivePlayer({ onExit }: { onExit: () => void }) {
  const { session, data, answers, submittingIdx, pendingChoice, sawLive, connStatus, displayName, answer, retry } =
    useLivePlayer();

  const live = data?.live ?? null;
  const q = data?.question ?? null;
  const activeQuestion = live && live.status !== "finished" ? q : null;
  const answered = live ? answers[live.currentIndex] : undefined;
  const locked = answered !== undefined || submittingIdx !== null;

  useEffect(() => {
    if (!activeQuestion || locked) return;
    const optionCount = activeQuestion.options.length;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const k = e.key.toLowerCase();
      const idx = ["1", "2", "3", "4"].indexOf(k);
      const pick = idx !== -1 ? idx : ["a", "b", "c", "d"].indexOf(k);
      if (pick >= 0 && pick < optionCount) {
        e.preventDefault();
        void answer(pick);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeQuestion, locked, answer]);

  if (!session) return null;

  if (data === null) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border bg-card p-10 text-center" role="status">
        <Loader2 size={28} className="animate-spin text-primary" aria-hidden />
        <p className="text-[13px] font-medium text-muted-foreground">در حال وصل شدن به آزمون زنده…</p>
      </div>
    );
  }

  if (!live || live.status === "finished") {
    return (
      <LivePlayerFinished
        sawLive={sawLive || live?.status === "finished"}
        totalQuestions={live?.questionCount ?? Object.keys(answers).length}
        answers={answers}
        onExit={onExit}
      />
    );
  }

  const answeredRecord = q && answered && answered.choice >= 0 && answered.choice < q.options.length ? answered : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-card p-4">
        <div className="min-w-0">
          <h1 className="flex items-center gap-2 text-base font-bold">
            <Radio size={16} className="text-rose-500" aria-hidden /> آزمون زنده
          </h1>
          <p className="mt-0.5 text-[11.5px] text-muted-foreground">
            {displayName && <span>{displayName} — </span>}هر سؤال فقط یک تلاش داری (میانبر کیبورد: ۱ تا ۴)
          </p>
        </div>
        <span className="rounded-md bg-primary/10 px-2.5 py-1 text-[12px] font-semibold text-primary tabular-nums">
          سؤال {faNum(live.currentIndex + 1)} از {faNum(live.questionCount)}
        </span>
      </div>

      {connStatus !== "ok" && (
        <div role="status" aria-live="polite" className="flex items-center justify-between gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-[12px] text-amber-800 dark:text-amber-300">
          <span className="flex items-center gap-1.5 font-medium">
            <WifiOff size={14} aria-hidden />
            {connStatus === "offline" ? "اتصال به آزمون زنده قطع شده است" : "در حال برقراری مجدد اتصال…"}
          </span>
          <Button type="button" variant="outline" size="sm" onClick={() => void retry()} className="h-7 gap-1 px-2 text-[11px]">
            <RefreshCw size={12} aria-hidden /> تلاش مجدد
          </Button>
        </div>
      )}

      {q ? (
        <Card key={live.currentIndex} className="rise-in">
          <CardContent className="space-y-3.5 p-4 sm:p-5">
            <p dir="ltr" className="font-en text-lg font-bold leading-relaxed sm:text-xl">{q.text}</p>
            <div className="grid gap-2" role="group" aria-label="گزینه‌های سؤال">
              {q.options.map((opt, i) => {
                const chosen = answeredRecord?.choice === i;
                const correctPick = chosen && answeredRecord!.correct;
                const wrongPick = chosen && !answeredRecord!.correct;
                const pending = submittingIdx === live.currentIndex && pendingChoice === i;
                return (
                  <button
                    key={i} type="button" dir="ltr" disabled={locked} onClick={() => void answer(i)}
                    aria-pressed={chosen} aria-label={`گزینه ${i + 1}: ${opt}`}
                    className={cn(
                      "font-en flex min-h-11 w-full items-center gap-2.5 rounded-xl border px-4 py-2.5 text-start text-[14px] transition-all",
                      !locked && "hover:-translate-y-px hover:border-primary/50 hover:bg-primary/5",
                      !chosen && locked && "opacity-55",
                      correctPick && "border-emerald-500/60 bg-emerald-500/15 font-bold text-emerald-700 dark:text-emerald-400",
                      wrongPick && "border-rose-500/60 bg-rose-500/10 font-bold text-rose-700 dark:text-rose-400",
                      !chosen && "bg-card",
                    )}
                  >
                    <span className={cn("flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-[11px] font-bold tabular-nums", !chosen && "border-muted-foreground/30 text-muted-foreground")} aria-hidden>
                      {String.fromCharCode(65 + i)}
                    </span>
                    <span className="min-w-0 flex-1">{opt}</span>
                    {pending && <Loader2 size={14} className="shrink-0 animate-spin text-muted-foreground" aria-hidden />}
                    {correctPick && <CheckCircle2 size={16} className="shrink-0" aria-hidden />}
                    {wrongPick && <XCircle size={16} className="shrink-0" aria-hidden />}
                  </button>
                );
              })}
            </div>
            {answeredRecord && (
              <p role="status" className={cn("rounded-xl border px-3 py-2.5 text-center text-[13px] font-semibold", answeredRecord.correct ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" : "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400")}>
                {answeredRecord.correct ? "پاسخ درست ثبت شد — منتظر سؤال بعدی بمان" : "پاسخ اشتباه بود — سؤال بعدی را معلم می‌فرستد"}
              </p>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-2xl border bg-card p-10 text-center" role="status">
          <Loader2 size={26} className="animate-spin text-primary" aria-hidden />
          <p className="text-[13px] font-medium text-muted-foreground">منتظر سؤال {faNum(live.currentIndex + 1)} از معلم…</p>
        </div>
      )}
    </div>
  );
}
