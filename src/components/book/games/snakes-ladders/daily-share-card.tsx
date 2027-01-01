"use client";

/**
 * daily-share-card — نمایش بهترین رکورد روزانهٔ `daily-seeded` و دکمهٔ کپی خلاصهٔ متنی اشتراک‌گذاری (فاز ۴.۴).
 */

import { useState } from "react";
import { CalendarDays, Check, Copy, Dices, Star, Trophy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { faNum, fmtTime } from "../shared";
import { formatDailySeed, formatDailyShareSummary, type DailySeededRecord } from "./daily-challenge";

export interface DailyShareCardProps {
  seed: number;
  winnerName: string;
  humanWon: boolean;
  stars: number;
  moves: number;
  secs: number;
  boardStars: number;
  laddersUp: number;
  snakesDown: number;
  correct: number;
  asked: number;
  bestRecord: DailySeededRecord | null;
  isNewBest: boolean;
}

async function copyTextSafe(text: string): Promise<boolean> {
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

export function DailyShareCard(p: DailyShareCardProps) {
  const [copied, setCopied] = useState(false);

  const summary = formatDailyShareSummary({
    seed: p.seed,
    winnerName: p.winnerName,
    humanWon: p.humanWon,
    stars: p.stars,
    moves: p.moves,
    secs: p.secs,
    boardStars: p.boardStars,
    laddersUp: p.laddersUp,
    snakesDown: p.snakesDown,
    correct: p.correct,
    asked: p.asked,
  });

  async function handleCopy() {
    const ok = await copyTextSafe(summary);
    if (ok) {
      setCopied(true);
      toast.success("خلاصهٔ نتیجهٔ چالش روزانه کپی شد!");
      window.setTimeout(() => setCopied(false), 2200);
    } else {
      toast.error("کپی کردن خودکار ممکن نشد");
    }
  }

  return (
    <Card data-testid="daily-share-card" className="border-primary/35 bg-primary/5">
      <CardContent className="space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-black text-foreground">
            <CalendarDays size={16} className="shrink-0 text-primary" aria-hidden />
            <span>
              چالش روزانه{" "}
              <bdi dir="ltr" className="tabular-nums">#{formatDailySeed(p.seed)}</bdi>
            </span>
          </div>
          {p.isNewBest && (
            <span
              data-testid="daily-new-record-label"
              className="inline-flex items-center gap-1 text-xs font-black text-amber-700 dark:text-amber-300"
            >
              <Trophy size={14} aria-hidden />
              رکورد جدید امروز!
            </span>
          )}
        </div>

        {p.bestRecord && (
          <div
            data-testid="daily-best-record-row"
            className="flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-xl bg-card/85 px-3 py-2 text-xs font-semibold text-muted-foreground tabular-nums"
          >
            <span className="font-bold text-foreground">بهترین رکورد امروز:</span>
            <span className="inline-flex items-center gap-1 text-foreground">
              <Dices size={13} className="text-primary" aria-hidden />
              {faNum(p.bestRecord.moves)} حرکت
            </span>
            <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
              <Star size={13} className="fill-amber-400 text-amber-400" aria-hidden />
              {faNum(p.bestRecord.stars)} از ۳ ستاره
            </span>
            <span>مدت: {fmtTime(p.bestRecord.secs)}</span>
          </div>
        )}

        <Button
          type="button"
          variant="outline"
          onClick={() => void handleCopy()}
          data-testid="daily-copy-share-btn"
          className="min-h-11 w-full gap-2 border-primary/40 bg-card text-xs font-black hover:bg-primary/10"
        >
          {copied ? <Check size={15} className="text-emerald-600" aria-hidden /> : <Copy size={15} aria-hidden />}
          {copied ? "خلاصهٔ نتیجه کپی شد!" : "کپی خلاصهٔ متنی نتیجهٔ روزانه برای اشتراک"}
        </Button>
      </CardContent>
    </Card>
  );
}
