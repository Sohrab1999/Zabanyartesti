"use client";

/**
 * صفحهٔ نتیجهٔ استاندارد بازی‌ها (ResultScreen) — نسل دوم GameKit.
 * ستاره‌بندی، آمار، همگام‌سازی خودکار خطاها با SRS، بنر اختیاری و دکمه‌های اقدام پایان دور.
 */

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { PartyPopper, Star, Trophy } from "lucide-react";
import { toast } from "sonner";
import { fireConfetti } from "@/components/book/confetti";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { faNum } from "../shared";
import { ResultActions, type ResultSecondaryAction } from "./result-actions";
import { ResultMistakesPanel, type ResultReviewItem } from "./result-mistakes-panel";
import { shareOrDownloadResultCard } from "./result-share";
import { extractUniqueMistakeWords, syncResultMistakesToSrs } from "./result-srs-sync";

export type { ResultReviewItem } from "./result-mistakes-panel";

export interface ResultStat {
  label: string;
  value: string;
  icon?: ReactNode;
}

export interface ResultScreenProps {
  title: string;
  stars: number;
  stats: ResultStat[];
  isRecord?: boolean;
  errorCount?: number;
  reviewItems?: ResultReviewItem[];
  onReview?: () => void;
  celebrate?: boolean;
  gameName?: string;
  game?: string;
  level?: string;
  onReplay: () => void;
  replayLabel?: string;
  replayIcon?: ReactNode;
  secondaryReplay?: ResultSecondaryAction;
  onExit: () => void;
  exitLabel?: string;
  exitIcon?: ReactNode;
  hideNextGame?: boolean;
  banner?: ReactNode;
}

export function ResultScreen({
  title, stars, stats, isRecord = false, errorCount = 0, reviewItems, onReview, celebrate = false,
  onReplay, replayLabel, replayIcon, secondaryReplay, onExit, exitLabel = "تنظیمات", exitIcon,
  hideNextGame = false, banner, game, gameName = game ?? "بازی ویژن وان",
}: ResultScreenProps) {
  const [shareBusy, setShareBusy] = useState(false);
  const syncedWordsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (celebrate && isRecord) fireConfetti();
  }, [celebrate, isRecord]);

  const autoSyncedCount = useMemo(
    () => (errorCount > 0 ? extractUniqueMistakeWords(reviewItems).length : 0),
    [errorCount, reviewItems],
  );

  useEffect(() => {
    if (errorCount <= 0 || !reviewItems || reviewItems.length === 0) return;
    syncResultMistakesToSrs(reviewItems, syncedWordsRef.current);
  }, [errorCount, reviewItems]);

  const starsSafe = Math.max(1, Math.min(3, Math.round(stars)));

  async function handleShareResult() {
    if (shareBusy) return;
    setShareBusy(true);
    try {
      const outcome = await shareOrDownloadResultCard({
        gameName,
        title,
        stars: starsSafe,
        stats: stats.slice(0, 3).map(({ label, value }) => ({ label, value })),
        isRecord,
      });
      if (outcome === "shared" || outcome === "saved") {
        toast.success("کارت نتیجه آماده شد");
      } else if (outcome === "failed") {
        toast.error("ساخت تصویر ممکن نشد");
      }
    } catch {
      toast.error("ساخت تصویر ممکن نشد");
    } finally {
      setShareBusy(false);
    }
  }

  return (
    <section
      aria-label={`نتیجهٔ بازی — ${title}`}
      className="mx-auto max-w-xl rise-in rounded-2xl border border-amber-500/30 bg-card shadow-sm"
    >
      <div className="flex flex-col items-center gap-4 p-6 text-center sm:p-8">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
          <PartyPopper size={30} aria-hidden />
        </span>
        <h2 className="text-xl font-black">{title}</h2>

        {isRecord && (
          <Badge className="gap-1.5 bg-amber-500 text-amber-950 shadow-md shadow-amber-500/30">
            <Trophy size={13} aria-hidden />
            رکورد جدید!
          </Badge>
        )}

        <div
          role="img"
          aria-label={`ستاره‌ها: ${faNum(starsSafe)} از ${faNum(3)}`}
          className="flex items-center gap-1"
        >
          {[0, 1, 2].map((i) => (
            <Star
              key={i}
              size={26}
              aria-hidden
              className={cn(
                "transition-all duration-300",
                i < starsSafe
                  ? "scale-110 fill-amber-400 text-amber-400 drop-shadow-sm"
                  : "text-muted-foreground/30",
              )}
            />
          ))}
        </div>

        <div className="grid w-full grid-cols-3 gap-2 text-center">
          {stats.slice(0, 3).map((s) => (
            <div key={s.label} className="rounded-xl bg-muted/60 p-3">
              {s.icon && <span className="mx-auto block w-fit">{s.icon}</span>}
              <p className="mt-1.5 text-lg font-black leading-none tabular-nums">{s.value}</p>
              <p className="mt-1 text-xs text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>

        {banner}

        <ResultMistakesPanel
          errorCount={errorCount}
          reviewItems={reviewItems}
          onReview={onReview}
          autoSyncedCount={autoSyncedCount}
        />

        <ResultActions
          onReplay={onReplay}
          replayLabel={replayLabel}
          replayIcon={replayIcon}
          secondaryReplay={secondaryReplay}
          onExit={onExit}
          exitLabel={exitLabel}
          exitIcon={exitIcon}
          hideNextGame={hideNextGame}
          shareBusy={shareBusy}
          onShare={() => void handleShareResult()}
        />
      </div>
    </section>
  );
}
