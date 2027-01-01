"use client";

// ─── کارت کپی خلاصهٔ متنی بدون اسپویل و بهترین رکورد چالش روزانه در DoneView (TASK-016) ───

import { useEffect, useRef, useState } from "react";
import { CalendarDays, Check, Copy, Lightbulb, Star, Timer, Trophy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { faNum, fmtTime } from "../shared";
import {
  formatCrosswordDailyShareSummary,
  formatDailyDateFa,
  type CrosswordDailyRecord,
} from "./daily-record";

export interface DailyShareCardProps {
  date: string;
  stars: number;
  secs: number;
  hints: number;
  words: number;
  wrongChecked: number;
  bestRecord: CrosswordDailyRecord | null;
  isNewBest: boolean;
}

async function copyTextSafely(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fallback below */
  }
  if (typeof document === "undefined") return false;
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function DailyShareCard({
  date, stars, secs, hints, words, wrongChecked, bestRecord, isNewBest,
}: DailyShareCardProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
  }, []);

  const summary = formatCrosswordDailyShareSummary({ date, stars, secs, hints, words, wrongChecked });

  async function handleCopy() {
    const ok = await copyTextSafely(summary);
    if (!ok) {
      toast.error("کپی کردن خودکار ممکن نشد");
      return;
    }
    setCopied(true);
    toast.success("خلاصهٔ چالش روزانه کپی شد!");
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 2200);
  }

  return (
    <Card data-cw-daily-share-card className="border-teal-500/35 bg-teal-500/6">
      <CardContent className="space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-black text-foreground">
            <CalendarDays size={16} className="shrink-0 text-teal-600 dark:text-teal-400" aria-hidden />
            <span>
              چالش روزانه{" "}
              <bdi dir="ltr" data-cw-daily-date className="font-bold tabular-nums">
                {formatDailyDateFa(date)}
              </bdi>
            </span>
          </div>
          {isNewBest && (
            <span
              data-cw-daily-new-best
              className="inline-flex items-center gap-1 text-xs font-black text-amber-700 dark:text-amber-300"
            >
              <Trophy size={14} aria-hidden />
              رکورد جدید امروز!
            </span>
          )}
        </div>

        {bestRecord && (
          <div
            data-cw-daily-best-row
            className="flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-xl bg-card/90 px-3 py-2 text-xs font-semibold text-muted-foreground tabular-nums"
          >
            <span className="font-bold text-foreground">بهترین رکورد امروز:</span>
            <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
              <Star size={13} className="fill-amber-400 text-amber-400" aria-hidden />
              {faNum(bestRecord.stars)} از ۳ ستاره
            </span>
            <span aria-hidden>·</span>
            <span className="inline-flex items-center gap-1 text-foreground">
              <Timer size={13} className="text-primary" aria-hidden />
              {fmtTime(bestRecord.secs)}
            </span>
            <span aria-hidden>·</span>
            <span className="inline-flex items-center gap-1">
              <Lightbulb size={13} className="text-amber-500" aria-hidden />
              راهنما: {faNum(bestRecord.hints)}
            </span>
          </div>
        )}

        <Button
          type="button"
          variant="outline"
          onClick={() => void handleCopy()}
          data-cw-daily-copy-btn
          className="min-h-11 w-full gap-2 border-teal-500/40 bg-card text-xs font-black hover:bg-teal-500/10"
        >
          {copied ? <Check size={15} className="text-emerald-600" aria-hidden /> : <Copy size={15} aria-hidden />}
          {copied ? "خلاصهٔ نتیجه کپی شد!" : "کپی خلاصهٔ متنی چالش روزانه (بدون اسپویل)"}
        </Button>
      </CardContent>
    </Card>
  );
}
