"use client";

import { useEffect } from "react";
import { Target, Timer, Trophy, CheckCircle2, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { fireConfetti } from "@/components/book/confetti";
import { SpeakButton } from "@/components/book/speak-button";
import type { VocabEntry } from "@/data/types";
import { faNum, fmtTime } from "../shared";
import { ResultScreen } from "../kit/result-screen";
import { TutorialOverlay } from "../kit/tutorial-overlay";
import { VocabIllustration } from "../../atlas/vocab-illustration";
import { starsFor } from "./helpers";
import { TUTORIAL_STEPS } from "./tutorial-steps";
import { GAME_KEY, MAX_ROWS } from "./constants";
import { WordleShareCard } from "./wordle-share-card";
import { WordleStatsCard } from "./wordle-stats-card";
import type { MetaSnapshot, WordLevel, WordleBookStats } from "./types";

function WordSummaryCard({
  answerEntry,
  activeAnswer,
  won,
  isDaily,
}: {
  answerEntry: VocabEntry | null;
  activeAnswer: string;
  won: boolean;
  isDaily: boolean;
}) {
  if (!answerEntry) return null;
  return (
    <div className="mx-auto mt-3 max-w-xl space-y-2.5 rounded-2xl border bg-muted/40 p-4 text-center">
      <div className="flex flex-col items-center gap-2">
        <VocabIllustration word={answerEntry.word} meaningFa={answerEntry.meaning} size="md" enableZoom />
        <div className="flex items-center justify-center gap-2">
          <p className="font-en text-2xl font-black tracking-wider">
            <bdi dir="ltr">{activeAnswer.toUpperCase()}</bdi>
          </p>
          <SpeakButton
            text={answerEntry.word}
            size="md"
            label={`تلفظ واژهٔ ${answerEntry.word}`}
          />
        </div>
      </div>
      <p className="text-[13px] font-bold leading-6">{answerEntry.meaning}</p>
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <Badge variant="secondary" className="text-xs">
          {answerEntry.lessonLabel}
        </Badge>
        {answerEntry.pos && (
          <Badge variant="outline" className="font-en text-xs">
            <bdi dir="ltr">{answerEntry.pos}</bdi>
          </Badge>
        )}
        {!won && (
          <Badge variant="outline" className="gap-1 border-emerald-500/40 text-xs text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 size={12} aria-hidden />
            به مرور اضافه شد
          </Badge>
        )}
      </div>
      {isDaily && (
        <p className="flex items-center justify-center gap-1.5 pt-1 text-xs font-bold text-muted-foreground">
          <Clock size={14} aria-hidden className="text-teal-500" />
          واژهٔ بعدی فردا آماده می‌شود
        </p>
      )}
    </div>
  );
}

export interface WordleDoneViewProps {
  isDaily: boolean;
  guesses: string[];
  activeAnswer: string;
  activeLen: WordLevel;
  answerEntry: VocabEntry | null;
  won: boolean;
  isRecord: boolean;
  finalSecs: number;
  dateKey: string;
  meta: MetaSnapshot;
  bookStats: WordleBookStats;
  liveMsg: string;
  startInfinite: () => void;
  onExit: () => void;
  tutorialOpen: boolean;
  handleTutorialOpenChange: (open: boolean) => void;
}

export function WordleDoneView({
  isDaily,
  guesses,
  activeAnswer,
  activeLen,
  answerEntry,
  won,
  isRecord,
  finalSecs,
  dateKey,
  meta,
  bookStats,
  liveMsg,
  startInfinite,
  onExit,
  tutorialOpen,
  handleTutorialOpenChange,
}: WordleDoneViewProps) {
  useEffect(() => {
    if (won && !isRecord) fireConfetti();
  }, [won, isRecord]);

  const rowsUsed = guesses.length;
  const streakNow = meta.activeStreak;
  const title = isDaily
    ? (won ? "واژهٔ امروز پیدا شد!" : "فرصت‌های امروز تمام شد")
    : (won ? "آفرین، واژه را پیدا کردی!" : "این‌بار پیدا نشد");
  const reviewItems = !won && answerEntry
    ? [{ front: answerEntry.word, back: answerEntry.meaning }]
    : undefined;

  return (
    <>
      <ResultScreen
        title={title}
        stars={starsFor(won, rowsUsed)}
        isRecord={isRecord}
        celebrate={won}
        errorCount={reviewItems ? reviewItems.length : 0}
        reviewItems={reviewItems}
        stats={[
          { label: "حدس‌ها", value: `${faNum(rowsUsed)} از ${faNum(MAX_ROWS)}`, icon: <Target size={16} className="text-primary" /> },
          { label: "زمان", value: fmtTime(finalSecs), icon: <Timer size={16} className="text-teal-500" /> },
          { label: "زنجیرهٔ برد", value: `${faNum(streakNow)} روز`, icon: <Trophy size={16} className="text-amber-500" /> },
        ]}
        onReplay={startInfinite}
        replayLabel={isDaily ? "ادامه در حالت بی‌نهایت" : "دور جدید"}
        onExit={onExit}
        exitLabel={isDaily ? "بازگشت" : "تنظیمات"}
        game={GAME_KEY}
        gameName="وردل ویژن"
      />
      <WordSummaryCard answerEntry={answerEntry} activeAnswer={activeAnswer} won={won} isDaily={isDaily} />
      <WordleShareCard
        guesses={guesses}
        answer={activeAnswer}
        wordLen={activeLen}
        won={won}
        isDaily={isDaily}
        dateKey={dateKey}
        activeStreak={streakNow}
      />
      <WordleStatsCard stats={bookStats} activeStreak={streakNow} highlightRow={won ? rowsUsed : null} />
      <p role="status" aria-live="polite" className="sr-only">{liveMsg}</p>
      <TutorialOverlay game={GAME_KEY} steps={TUTORIAL_STEPS} open={tutorialOpen} onOpenChange={handleTutorialOpenChange} />
    </>
  );
}
