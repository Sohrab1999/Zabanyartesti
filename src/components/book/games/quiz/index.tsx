"use client";

import type { ViewId } from "../../app-header";
import { findNextUnansweredIndex } from "./quiz-session-logic";
import { SetupPanel } from "./setup-panel";
import { ResultView } from "./result-view";
import { QuestionCard } from "./question-card";
import { useQuizSession } from "./use-quiz-session";

export function QuizGame({
  lessonFilter,
  onNavigate,
  showHeader = false,
}: {
  lessonFilter?: number;
  onNavigate?: (v: ViewId) => void;
  showHeader?: boolean;
}) {
  const q = useQuizSession(lessonFilter);

  if (q.phase === "setup") {
    return (
      <SetupPanel
        showHeader={showHeader}
        lessonOptions={q.lessonOptions}
        daily={q.daily}
        weekly={q.weekly}
        pulses={q.pulses}
        practiceIds={q.practiceIds}
        starredQIds={q.starredQIds}
        starredQCount={q.starredQCount}
        mistakeCount={q.mistakeCount}
        combinedIds={q.combinedIds}
        poolMeta={q.poolMeta}
        loading={q.loading}
        exporting={q.exporting}
        category={q.category}
        setCategory={q.setCategory}
        lesson={q.lesson}
        setLesson={q.setLesson}
        count={q.count}
        setCount={q.setCount}
        level={q.level}
        setLevel={q.setLevel}
        timed={q.timed}
        setTimed={q.setTimed}
        feedbackMode={q.feedbackMode}
        setFeedbackMode={q.setFeedbackMode}
        startDaily={q.startDaily}
        startWeekly={q.startWeekly}
        startPracticeRound={q.startPracticeRound}
        startQuiz={q.startQuiz}
        exportMistakesCsv={q.exportMistakesCsv}
        clearMistakes={q.clearMistakes}
      />
    );
  }

  if (q.phase === "result") {
    const handleRepeatSame = () => {
      if (q.mode === "daily") return q.startDaily();
      if (q.mode === "weekly") return q.startWeekly();
      if (q.mode === "starred") return q.startPracticeRound(q.starredQIds, "starred");
      if (q.mode === "combined") return q.startPracticeRound(q.combinedIds, "combined");
      return q.startQuiz(q.mode);
    };
    return (
      <ResultView
        questions={q.questions}
        answers={q.answers}
        correctCount={q.correctCount}
        scorePct={q.scorePct}
        elapsed={q.elapsed}
        mode={q.mode}
        level={q.level}
        timed={q.timed}
        userName={q.userName}
        loading={q.loading}
        hasQStar={q.hasQStar}
        toggleQStar={q.toggleQStar}
        reset={q.reset}
        startQuiz={q.startQuiz}
        onRepeatSame={handleRepeatSame}
        onNavigate={onNavigate}
      />
    );
  }

  if (!q.current) return null;
  return (
    <QuestionCard
      current={q.current}
      index={q.index}
      questions={q.questions}
      answers={q.answers}
      selected={q.selected}
      shownLeft={q.shownLeft}
      elapsed={q.elapsed}
      timed={q.timed}
      mode={q.mode}
      feedbackMode={q.roundFeedbackMode}
      weekly={q.weekly}
      correctCount={q.correctCount}
      unansweredCount={q.unansweredCount}
      aiExplanation={q.aiExplanation}
      aiExplainFallback={q.aiExplainFallback}
      aiExplaining={q.aiExplaining}
      bonus={q.bonus}
      bonusLoading={q.bonusLoading}
      bonusSelected={q.bonusSelected}
      bonusRegen={q.bonusRegen}
      setBonus={q.setBonus}
      setBonusSelected={q.setBonusSelected}
      hasQStar={q.hasQStar}
      toggleQStar={q.toggleQStar}
      chooseOption={q.chooseOption}
      nextQuestion={q.nextQuestion}
      jumpToQuestion={q.jumpToQuestion}
      jumpToUnanswered={() => {
        const idx = findNextUnansweredIndex(q.answers, q.index);
        if (idx !== -1) q.jumpToQuestion(idx);
      }}
      onFinish={q.finish}
      askAiExplanation={q.askAiExplanation}
      generateSimilar={q.generateSimilar}
      onReset={q.reset}
    />
  );
}
