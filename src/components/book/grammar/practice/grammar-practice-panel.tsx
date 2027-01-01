"use client";

import { useMemo, useState } from "react";
import { faNum } from "@/lib/class-store";
import { findErrorRuleByCode } from "@/lib/grammar-practice/evaluator";
import {
  acknowledgeRemediation, advancePracticeQueue, advanceSpecialCaseStep, answerDiagnosticItem,
  checkCompletionCriteria, completeDiagnosticPhase, createPracticeSession, getActiveSpecialCase,
  getCurrentPracticeItem, getTopicSpecialCases, recordReasoningLog, submitPracticeAnswer,
  submitSpecialCaseAnswer, type GrammarSessionState,
} from "@/lib/grammar-practice/session-engine";
import type { GrammarPracticeTopic } from "@/lib/grammar-practice/types";
import { saveGrammarPracticeProgress } from "../grammar-studio-store";
import { CompletionRetrieval } from "./completion-retrieval";
import { DiagnosticCheckCard } from "./diagnostic-check-card";
import { FeedbackAndReasoning } from "./feedback-and-reasoning";
import { PracticeItemViews } from "./practice-item-views";
import { PracticeStageHeader } from "./practice-stage-header";
import { RemediationCard } from "./remediation-card";
import { SpecialCaseCycle } from "./special-case-cycle";

export function GrammarPracticePanel({
  topic,
  omitAnchorId = false,
}: {
  topic: GrammarPracticeTopic;
  omitAnchorId?: boolean;
}) {
  const [session, setSession] = useState<GrammarSessionState>(() => createPracticeSession(topic));
  const [retrySeed, setRetrySeed] = useState(0);

  const completion = useMemo(() => checkCompletionCriteria(session, topic), [session, topic]);
  const currentItem = useMemo(() => getCurrentPracticeItem(session, topic), [session, topic]);
  const specialCases = useMemo(() => getTopicSpecialCases(topic), [topic]);
  const activeSpecialCase = useMemo(() => getActiveSpecialCase(session, topic), [session, topic]);
  const activeRemediationRule = useMemo(
    () => findErrorRuleByCode(topic.errorTaxonomy, session.remediation.activeErrorCode ?? undefined),
    [topic.errorTaxonomy, session.remediation.activeErrorCode],
  );

  function applyTransition(next: GrammarSessionState) {
    setSession(next);
    const nextComp = checkCompletionCriteria(next, topic);
    if (next.phase === "completed" || next.correctItemIds.length > session.correctItemIds.length) {
      const passed = next.phase === "completed" && nextComp.isComplete;
      saveGrammarPracticeProgress(topic.bookId, topic.lessonId, {
        passed,
        ...(passed ? { passedAt: Date.now() } : {}),
        correctCount: next.correctItemIds.length,
        formatsPassed: [...next.correctFormats],
        specialCasePassed: next.specialCase.passed,
        lastErrorCodes: [...next.remediation.triggeredErrorCodes],
      });
    }
  }

  function handleRestart() {
    setSession(createPracticeSession(topic));
    setRetrySeed(0);
  }

  return (
    <section
      id={omitAnchorId ? undefined : `grammar-practice-${topic.lessonId}`}
      data-grammar-practice-panel={topic.lessonId}
      className="scroll-mt-24 space-y-5 rounded-2xl border border-border/70 bg-muted/15 p-4 sm:p-5"
    >
      <PracticeStageHeader
        phase={session.phase}
        correctCount={completion.correctCount}
        requiredCorrect={completion.requiredCorrect}
        formatsCount={completion.distinctFormats.length}
        requiredFormats={completion.requiredFormats}
        onRestart={handleRestart}
      />

      {session.phase === "diagnostic" && (
        <DiagnosticCheckCard
          items={topic.diagnosticItems}
          prerequisites={topic.prerequisites}
          answers={session.diagnosticAnswers}
          onSelectAnswer={(id, idx) => applyTransition(answerDiagnosticItem(session, id, idx))}
          onStartPractice={() => applyTransition(completeDiagnosticPhase(session))}
        />
      )}

      {session.phase === "practice" && currentItem && (
        <div className="space-y-3.5">
          <p className="text-xs font-bold text-muted-foreground tabular-nums">
            تمرین {faNum(session.currentIndex + 1)} از {faNum(session.queue.length)}
          </p>
          <PracticeItemViews
            key={`${currentItem.id}-${session.currentIndex}-${retrySeed}`}
            item={currentItem}
            feedback={session.lastFeedback}
            onSubmit={(payload) => applyTransition(submitPracticeAnswer(session, topic, payload))}
          />
          {session.lastFeedback && (
            <FeedbackAndReasoning
              key={`fb-${currentItem.id}-${session.currentIndex}-${session.currentAttempts}`}
              item={currentItem}
              feedback={session.lastFeedback}
              existingLog={session.reasoningLogs.find((l) => l.itemId === currentItem.id)}
              onRetry={() => setRetrySeed((n) => n + 1)}
              onAdvance={() => applyTransition(advancePracticeQueue(session, topic))}
              onSaveReasoning={(entry) => setSession((prev) => recordReasoningLog(prev, entry))}
            />
          )}
        </div>
      )}

      {session.phase === "remediation" && (
        <RemediationCard
          remediation={topic.remediation}
          activeRule={activeRemediationRule}
          onAcknowledge={() => applyTransition(acknowledgeRemediation(session))}
        />
      )}

      {session.phase === "special-case" && activeSpecialCase && (
        <SpecialCaseCycle
          key={activeSpecialCase.id}
          module={activeSpecialCase}
          progress={session.specialCase}
          cycleIndex={session.specialCase.activeIndex}
          totalCycles={specialCases.length}
          onAdvanceStep={() => applyTransition(advanceSpecialCaseStep(session, topic))}
          onSubmitAnswer={(payload) => applyTransition(submitSpecialCaseAnswer(session, topic, payload))}
        />
      )}

      {session.phase === "completed" && (
        <CompletionRetrieval completion={completion} retrievalPrompt={topic.retrievalPrompt} onRestart={handleRestart} />
      )}
    </section>
  );
}
