"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useBook, useBookData } from "@/lib/book-context";
import { awardReviewActivity } from "@/lib/gamification";
import { speak } from "@/lib/speak";
import { getDailyNewLimit, getTodayReview, setDailyNewLimit, useSRSData } from "@/lib/srs-store";
import { useStarredWords } from "@/lib/star-store";
import { cleanSpeechText } from "@/lib/word-clean";
import { shouldAutoSpeakCard, useFlashcardPrefs } from "./flashcard/flashcard-prefs";
import { queueCardToStudyCard, type UnifiedStudyCard } from "./flashcard/srs-session-engine";
import { useSrsCardSession } from "./flashcard/use-srs-card-session";
import { saveAttempt } from "./games/shared";
import {
  buildForecast,
  buildQueue,
  collectLeeches,
  collectScopeKeys,
  countBookDueSrs,
  countNew,
  EMPTY_QUEUE,
  fa,
  filterReviewScope,
  QUEUE_CAP,
  type QueueCard,
  type ReviewScope,
} from "./review/review-engine";
import { ReviewDoneSection, ReviewPlaySection } from "./review/review-play-done-view";
import { ReviewSetupView } from "./review/review-setup-view";

export function ReviewView({ onNavigate }: { onNavigate?: (v: string) => void }) {
  const { bookId } = useBook();
  const data = useBookData();
  const srs = useSRSData();
  const starred = useStarredWords();
  const [prefs, updatePrefs] = useFlashcardPrefs();

  const [newLimit, setNewLimitUi] = useState(() => getDailyNewLimit());
  const [newDone, setNewDone] = useState(() => getTodayReview().newDone);
  const [scopeState, setScopeState] = useState<{ bookId: string | null; value: ReviewScope }>({
    bookId,
    value: "all",
  });
  const scope: ReviewScope = scopeState.bookId === bookId ? scopeState.value : "all";
  const setScope = (value: ReviewScope) => setScopeState({ bookId, value });

  const speakCard = useCallback((card: UnifiedStudyCard) => {
    void speak(cleanSpeechText(card.front));
  }, []);

  const toggleStarCard = useCallback(
    (card: UnifiedStudyCard) => {
      if (card.kind === "word") starred.toggle(card.front);
    },
    [starred],
  );

  const session = useSrsCardSession({
    bookId,
    enableRequeue: true,
    bumpDailyReview: true,
    onSpeak: speakCard,
    onToggleStar: toggleStarCard,
    onComplete: (finalOutcome, durMs) => {
      if (finalOutcome.gradedCount > 0) {
        awardReviewActivity(finalOutcome.gradedCount, finalOutcome.correctCount);
        if (bookId) {
          saveAttempt(bookId, "review", {
            lesson: typeof scope === "number" ? scope : 0,
            total: finalOutcome.gradedCount,
            correct: finalOutcome.correctCount,
            duration: Math.max(1, Math.round(durMs / 1000)),
          });
        }
      }
      setNewDone(getTodayReview().newDone);
    },
  });

  const currentCard = session.current;
  const currentFront = currentCard?.front ?? "";
  const currentKind = currentCard?.kind;

  useEffect(() => {
    if (
      session.phase === "playing" &&
      currentFront &&
      shouldAutoSpeakCard(prefs.autoSpeak, currentKind === "word" ? prefs.cardDirection : "en-fa", session.flipped)
    ) {
      void speak(cleanSpeechText(currentFront));
    }
  }, [session.phase, currentFront, currentKind, session.index, session.flipped, prefs.autoSpeak, prefs.cardDirection]);

  const scoped = useMemo(
    () => filterReviewScope(data.vocab.all, data.verbs, scope),
    [data.vocab.all, data.verbs, scope],
  );
  const scopedKeys = useMemo(
    () => (scope === "all" ? undefined : collectScopeKeys(scoped.words, scoped.verbs)),
    [scope, scoped.words, scoped.verbs],
  );

  const { dueCount, inCycle } = countBookDueSrs(srs, scoped.words, scoped.verbs, session.snapshotNow);
  const totalNew = countNew(srs, scoped.words, scoped.verbs);
  const newRemaining = Math.max(0, Math.min(newLimit - newDone, totalNew));
  const leeches = collectLeeches(srs, scoped.words, scoped.verbs);
  const forecast = buildForecast(srs, session.snapshotNow, scopedKeys);
  const forecastMax = Math.max(1, ...forecast.map((f) => f.count));
  const preview =
    session.phase === "setup" ? buildQueue(srs, scoped.words, scoped.verbs, session.snapshotNow, newLimit, newDone) : EMPTY_QUEUE;

  function startFromQueue(cards: QueueCard[]) {
    session.beginSession(cards.map(queueCardToStudyCard));
  }

  function startLeechSession() {
    const q = leeches.slice(0, QUEUE_CAP);
    if (q.length === 0) return void toast.error("الان کارت دردسرسازی برای تمرین ویژه نیست.");
    startFromQueue(q);
  }

  function changeLimit(n: number) {
    setDailyNewLimit(n);
    setNewLimitUi(n);
    toast.info(`سقف کارت نو روزانه روی ${fa(n)} کارت تنظیم شد.`);
  }

  function backToSetup() {
    setNewDone(getTodayReview().newDone);
    setNewLimitUi(getDailyNewLimit());
    session.exitToSetup();
  }

  const announcement =
    session.phase === "setup"
      ? "نمای مرور هوشمند امروز آماده است"
      : session.phase === "playing"
        ? `کارت ${fa(session.index + 1)} از ${fa(session.queue.length)}`
        : "جلسهٔ مرور به پایان رسید";

  return (
    <div className="space-y-4" role="region" aria-label="مرور هوشمند امروز">
      <div className="sr-only" role="status" aria-live="polite">
        {announcement}
      </div>
      {session.phase === "setup" && (
        <ReviewSetupView
          dueCount={dueCount} newRemaining={newRemaining} inCycle={inCycle} newLimit={newLimit}
          leeches={leeches} forecast={forecast} forecastMax={forecastMax} preview={preview}
          lessons={data.vocab.lessons} hasVerbs={data.verbs.length > 0} scope={scope}
          onChangeScope={setScope} cardDirection={prefs.cardDirection}
          onChangeCardDirection={(cardDirection) => updatePrefs({ cardDirection })}
          autoSpeak={prefs.autoSpeak} onToggleAutoSpeak={() => updatePrefs({ autoSpeak: !prefs.autoSpeak })}
          typingInReverse={prefs.typingInReverse}
          onToggleTypingInReverse={() => updatePrefs({ typingInReverse: !prefs.typingInReverse })}
          onChangeLimit={changeLimit} onStartLeechSession={startLeechSession}
          onBeginSession={startFromQueue} onNavigate={onNavigate}
        />
      )}
      {session.phase === "playing" && currentCard && (
        <ReviewPlaySection
          current={currentCard} queue={session.queue} index={session.index}
          goodCount={session.outcome.knownCount} hardCount={session.outcome.hardCount}
          againCount={session.outcome.againCount} flipped={session.flipped}
          srsItem={srs[currentCard.key]} snapshotNow={session.snapshotNow}
          autoSpeak={prefs.autoSpeak} onToggleAutoSpeak={() => updatePrefs({ autoSpeak: !prefs.autoSpeak })}
          isStarred={currentCard.kind === "word" && starred.has(currentCard.front)}
          onToggleStar={() => toggleStarCard(currentCard)} cardDirection={prefs.cardDirection}
          typingInReverse={prefs.typingInReverse} canUndo={session.canUndo}
          onUndo={() => { if (session.undoLastGrade()) toast.info("آخرین کارت به وضعیت قبلی بازگردانده شد."); }}
          onExit={backToSetup} onToggleFlip={session.toggleFlip} onAnswer={session.answer}
          onPrev={session.goPrev} onNext={session.goNext} onSpeak={() => speakCard(currentCard)}
        />
      )}
      {session.phase === "done" && (
        <ReviewDoneSection
          againCount={session.outcome.againCount} hardCount={session.outcome.hardCount}
          goodCount={session.outcome.knownCount} gradedCount={session.outcome.gradedCount}
          skippedCount={session.outcome.skippedCount} elapsedMs={session.elapsedMs}
          missedCount={session.outcome.missedCards.length}
          onRetryMissed={() => session.beginSession(session.outcome.missedCards)}
          onBackToSetup={backToSetup} onNavigate={onNavigate}
        />
      )}
    </div>
  );
}
