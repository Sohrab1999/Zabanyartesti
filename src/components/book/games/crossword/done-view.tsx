"use client";

import { useMemo } from "react";
import { Lightbulb, Target, Timer, Zap } from "lucide-react";
import { ResultScreen } from "../kit/result-screen";
import { faNum, fmtTime } from "../shared";
import type { CrosswordPuzzle } from "./generator";
import { GAME_KEY, type Phase } from "./types";
import type { MissedWord } from "./draft";
import { extractDailyDate, type CrosswordDailyRecord } from "./daily-record";
import {
  CROSSWORD_GAME_NAME,
  buildSolvedWordReviewList,
  computeCrosswordStars,
  resolveDoneReplayConfig,
} from "./done-summary";
import { DailyShareCard } from "./daily-share-card";
import { SolvedWordsCard } from "./solved-words-card";

interface DoneViewProps {
  puzzle: CrosswordPuzzle;
  wrongChecked: number;
  hints: number;
  secs: number;
  isRecord: boolean;
  xpGained: number;
  dailySeed: string | null;
  dailyRecord: CrosswordDailyRecord | null;
  isNewDailyBest: boolean;
  missedWords: MissedWord[];
  hintedWords: string[];
  onNewPuzzle: () => void;
  onReplayDaily?: () => void;
  setPhase: (phase: Phase) => void;
}

export function DoneView({
  puzzle, wrongChecked, hints, secs, isRecord, xpGained, dailySeed, dailyRecord,
  isNewDailyBest, missedWords, hintedWords, onNewPuzzle, onReplayDaily, setPhase,
}: DoneViewProps) {
  const isDaily = Boolean(dailySeed);
  const stars = computeCrosswordStars(wrongChecked, hints);
  const solvedWords = useMemo(
    () => buildSolvedWordReviewList(puzzle, missedWords, hintedWords),
    [puzzle, missedWords, hintedWords],
  );
  const replayConfig = resolveDoneReplayConfig({ isDaily, onNewPuzzle, onReplayDaily });

  const xpBanner = xpGained > 0 ? (
    <div
      role="status"
      data-cw-xp-banner
      className="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2.5 text-xs font-bold text-amber-800 tabular-nums dark:text-amber-300"
    >
      <Zap size={15} className="shrink-0 text-amber-600 dark:text-amber-400" aria-hidden />
      <span>+{faNum(xpGained)} امتیاز XP برای حل این جدول ثبت شد</span>
    </div>
  ) : null;

  return (
    <div data-cw-done-view className="mx-auto max-w-xl space-y-3">
      <ResultScreen
        game={GAME_KEY}
        gameName={CROSSWORD_GAME_NAME}
        celebrate
        title="جدول کامل شد!"
        stars={stars}
        isRecord={isRecord}
        errorCount={wrongChecked}
        reviewItems={missedWords}
        banner={xpBanner}
        stats={[
          { label: "زمان", value: fmtTime(secs), icon: <Timer size={16} className="text-primary" /> },
          { label: "واژه", value: faNum(puzzle.placements.length), icon: <Target size={16} className="text-teal-500" /> },
          { label: "راهنما", value: faNum(hints), icon: <Lightbulb size={16} className="text-amber-500" /> },
        ]}
        onReplay={replayConfig.onReplay}
        replayLabel={replayConfig.replayLabel}
        secondaryReplay={replayConfig.secondaryReplay}
        onExit={() => setPhase("setup")}
        exitLabel="تنظیمات"
      />

      {isDaily && (
        <DailyShareCard
          date={extractDailyDate(dailySeed)}
          stars={stars}
          secs={secs}
          hints={hints}
          words={puzzle.placements.length}
          wrongChecked={wrongChecked}
          bestRecord={dailyRecord}
          isNewBest={isNewDailyBest}
        />
      )}

      <SolvedWordsCard items={solvedWords} />
    </div>
  );
}
