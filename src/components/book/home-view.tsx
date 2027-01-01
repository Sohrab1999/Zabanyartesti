"use client";

import { useState } from "react";
import { useBook, useBookData } from "@/lib/book-context";
import { useLearnedWords } from "@/lib/learned-store";
import { useUserName } from "@/lib/name-store";
import { useStreak } from "@/lib/streak-store";
import { useSRSData } from "@/lib/srs-store";
import { useMistakes } from "@/lib/mistakes-store";
import { useQuestionStars } from "@/lib/question-star-store";
import { useDailyGoal } from "@/lib/goal-store";
import { useDailyInfo } from "@/lib/daily-store";
import { useWeeklyInfo } from "@/lib/weekly-store";
import { isTrulyFreshUser } from "@/lib/next-action";
import { useHomeAttemptsAndPulses } from "@/hooks/use-home-attempts-and-pulses";
import type { ViewId } from "./app-header";
import { useNextActionQueue } from "./next-action/use-next-action-queue";
import { TodayCommandHub } from "./home/command-hub/today-command-hub";
import {
  HomeHeroSection,
  useFeatureCards,
  useWordOfDay,
} from "./home/home-hero-and-goal";
import {
  HomeChallengeCards,
  HomeMistakesAndStarredRow,
  HomeStatsRow,
} from "./home/home-challenges-and-stats";
import {
  HomeFeatureGrid,
  HomeProgressAndWordRow,
  HomeQuoteAndChapters,
} from "./home/home-progress-and-sections";
import { pickWordOfDayWithOffset } from "./home/home-bookshelf-helpers";

export function HomeView({ onNavigate }: { onNavigate: (v: ViewId) => void }) {
  const { bookId } = useBook();
  const data = useBookData();
  const baseWordOfDay = useWordOfDay(data.vocab.all);
  const featureCards = useFeatureCards();
  const { learned: learnedSet, toggle: toggleLearnedWord, count: learned } = useLearnedWords();
  const userName = useUserName();
  const streak = useStreak();
  const srs = useSRSData();
  const { count: mistakeCount } = useMistakes();
  const { count: starredQCount } = useQuestionStars();
  const daily = useDailyGoal();
  const dailyInfo = useDailyInfo();
  const weekly = useWeeklyInfo();
  const { stats, chart, pulses, attemptsCount } = useHomeAttemptsAndPulses(bookId);
  const [wordState, setWordState] = useState<{ bookId: string | null; offset: number }>({
    bookId: bookId ?? null,
    offset: 0,
  });

  const wordOffset = wordState.bookId === (bookId ?? null) ? wordState.offset : 0;
  const wordOfDay =
    pickWordOfDayWithOffset(data.vocab.all, Math.floor(Date.now() / 86400000), wordOffset) ??
    baseWordOfDay;

  const learnedPct = Math.round((learned / data.stats.words) * 100);
  const isReturningUser = !isTrulyFreshUser({
    learnedCount: learned,
    srsCount: Object.keys(srs).length,
    dailyTotalDone: dailyInfo.totalDone,
    weeklyTotalDone: weekly.totalDone,
    attemptsCount,
    streakBest: streak.best,
  });
  const queueState = useNextActionQueue(attemptsCount);
  const quizDoneToday = dailyInfo.doneToday || daily.todaySessions > 0;

  return (
    <div className="space-y-5 pb-4">
      <HomeHeroSection
        userName={userName}
        streakCount={streak.effectiveCount}
        isReturningUser={isReturningUser}
        onNavigate={onNavigate}
      />

      <TodayCommandHub
        bookId={bookId}
        daily={daily}
        streak={streak}
        quizDoneToday={quizDoneToday}
        queueState={queueState}
        onNavigate={onNavigate}
      />

      <HomeChallengeCards
        dailyInfo={dailyInfo}
        weekly={weekly}
        pulses={pulses}
        primaryActionId={queueState.action.id}
        onNavigate={onNavigate}
      />

      <HomeStatsRow />
      <HomeProgressAndWordRow
        learned={learned}
        learnedPct={learnedPct}
        stats={stats}
        chart={chart}
        wordOfDay={wordOfDay}
        onNavigate={onNavigate}
        onNextWord={() =>
          setWordState((prev) => ({
            bookId: bookId ?? null,
            offset: prev.bookId === (bookId ?? null) ? prev.offset + 1 : 1,
          }))
        }
        isWordLearned={wordOfDay ? learnedSet.has(wordOfDay.word) : false}
        onToggleWordLearned={() => wordOfDay && toggleLearnedWord(wordOfDay.word)}
      />
      <HomeMistakesAndStarredRow
        mistakeCount={mistakeCount}
        starredQCount={starredQCount}
        onNavigate={onNavigate}
      />
      <HomeFeatureGrid featureCards={featureCards} onNavigate={onNavigate} />
      <HomeQuoteAndChapters onNavigate={onNavigate} />
    </div>
  );
}
