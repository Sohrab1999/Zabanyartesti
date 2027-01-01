"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useBook, useBookData } from "@/lib/book-context";
import { awardPracticeWords, notifyActivity } from "@/lib/gamification";
import { useLearnedWords } from "@/lib/learned-store";
import { clearPracticeIntent, usePracticeIntent } from "@/lib/practice-intent";
import { speak } from "@/lib/speak";
import { useSRSData } from "@/lib/srs-store";
import { useStarredWords } from "@/lib/star-store";
import { cleanSpeechText } from "@/lib/word-clean";
import type { ViewId } from "./app-header";
import { FlashcardModeTabs } from "./flashcard/flashcard-mode-tabs";
import { FlashcardDoneCard, FlashcardPlayDeck } from "./flashcard/flashcard-play";
import { shouldAutoSpeakCard, useFlashcardPrefs } from "./flashcard/flashcard-prefs";
import { ALL_LESSONS, isWeak, pickSession } from "./flashcard/flashcard-session";
import { FlashcardSetup } from "./flashcard/flashcard-setup";
import { vocabToStudyCard, type UnifiedStudyCard } from "./flashcard/srs-session-engine";
import { useSrsCardSession } from "./flashcard/use-srs-card-session";
import { MatchGame } from "./games/matching";
import { saveAttempt } from "./games/shared";
import { countBookDueSrs, summarizeBookSrsBoxes } from "./review/review-metrics";

export function FlashcardView({ onNavigate }: { onNavigate?: (v: ViewId) => void }) {
  const intent = usePracticeIntent();
  const [tabState, setTabState] = useState<{ nonce: number; tab: "cards" | "match" }>({
    nonce: intent.nonce,
    tab: intent.tab === "match" ? "match" : "cards",
  });
  const tab =
    intent.nonce > 0 && tabState.nonce !== intent.nonce
      ? intent.tab === "match" ? "match" : "cards"
      : tabState.tab;
  useEffect(() => () => clearPracticeIntent(), []);

  return (
    <div className="space-y-5">
      <FlashcardModeTabs tab={tab} onSelect={(next) => setTabState({ nonce: intent.nonce, tab: next })} />
      {tab === "cards" ? <FlashcardGame onNavigate={onNavigate} /> : <MatchGame />}
    </div>
  );
}

function FlashcardGame({ onNavigate }: { onNavigate?: (v: ViewId) => void }) {
  const { bookId } = useBook();
  const data = useBookData();
  const intent = usePracticeIntent();
  const { learned, toggle } = useLearnedWords();
  const srs = useSRSData();
  const starred = useStarredWords();
  const [prefs, updatePrefs] = useFlashcardPrefs();

  const defaultLesson = data.vocab.lessons[0]?.lesson ?? ALL_LESSONS;
  const resolveIntentLesson = () =>
    intent.lesson !== undefined && data.vocab.lessons.some((l) => l.lesson === intent.lesson)
      ? intent.lesson
      : intent.weakOnly || intent.starredOnly || intent.unlearnedOnly ? ALL_LESSONS : defaultLesson;

  const [filterState, setFilterState] = useState({
    bookId,
    nonce: intent.nonce,
    lesson: intent.nonce > 0 && intent.tab === "cards" ? resolveIntentLesson() : defaultLesson,
    weakOnly: intent.tab === "cards" && intent.weakOnly,
    starredOnly: intent.tab === "cards" && intent.starredOnly,
    unlearnedOnly: intent.tab === "cards" && Boolean(intent.unlearnedOnly),
  });
  const hasNewIntent = intent.nonce > 0 && filterState.nonce !== intent.nonce && intent.tab === "cards";
  const sameBook = filterState.bookId === bookId;
  const rawLesson = hasNewIntent ? resolveIntentLesson() : sameBook ? filterState.lesson : defaultLesson;
  const lesson = rawLesson === ALL_LESSONS || data.vocab.lessons.some((l) => l.lesson === rawLesson) ? rawLesson : defaultLesson;
  const weakOnly = hasNewIntent ? intent.weakOnly : sameBook ? filterState.weakOnly : false;
  const starredOnly = hasNewIntent ? intent.starredOnly : sameBook ? filterState.starredOnly : false;
  const unlearnedOnly = hasNewIntent ? Boolean(intent.unlearnedOnly) : sameBook ? filterState.unlearnedOnly : false;
  const updateFilter = (patch: Partial<Pick<typeof filterState, "lesson" | "weakOnly" | "starredOnly" | "unlearnedOnly">>) =>
    setFilterState({ bookId, nonce: intent.nonce, lesson, weakOnly, starredOnly, unlearnedOnly, ...patch });

  const sessionScopeId = `${bookId ?? ""}:${intent.tab === "cards" ? intent.nonce : 0}`;
  const speakCard = useCallback((c: UnifiedStudyCard) => void speak(cleanSpeechText(c.front)), []);
  const toggleStarCard = useCallback(
    (c: UnifiedStudyCard) => {
      if (c.kind === "word") starred.toggle(c.front);
    },
    [starred],
  );

  const session = useSrsCardSession({
    bookId: sessionScopeId,
    enableRequeue: true,
    bumpDailyReview: true,
    onSpeak: speakCard,
    onToggleStar: toggleStarCard,
    onCardGraded: (card, grade) => {
      if (grade === 2 && card.kind === "word" && !learned.has(card.front)) toggle(card.front);
    },
    onComplete: (finalOutcome, durMs) => {
      if (finalOutcome.gradedCount <= 0) return;
      awardPracticeWords(finalOutcome.gradedCount);
      notifyActivity();
      if (!bookId) return;
      saveAttempt(bookId, "flashcards", {
        lesson: lesson === ALL_LESSONS ? 0 : lesson,
        total: finalOutcome.gradedCount,
        correct: finalOutcome.correctCount,
        duration: Math.max(1, Math.round(durMs / 1000)),
      });
    },
  });

  const basePool = useMemo(() => (lesson === ALL_LESSONS ? data.vocab.all : data.vocab.ofLesson(lesson)), [data.vocab, lesson]);
  const pool = useMemo(
    () => basePool.filter((w) => (!weakOnly || isWeak(w.word, srs)) && (!starredOnly || starred.has(w.word)) && (!unlearnedOnly || !learned.has(w.word))),
    [basePool, weakOnly, starredOnly, unlearnedOnly, srs, starred, learned],
  );
  const boxBuckets = useMemo(() => summarizeBookSrsBoxes(srs, pool), [srs, pool]);
  const dueCount = useMemo(
    () => countBookDueSrs(srs, data.vocab.all, data.verbs, session.snapshotNow).dueCount,
    [srs, data.vocab.all, data.verbs, session.snapshotNow],
  );

  const start = useCallback(() => {
    if (pool.length === 0) {
      const msg = starredOnly
        ? "در این محدوده واژه ستاره‌داری نیست — از نمای واژگان ستاره بزن!"
        : unlearnedOnly
          ? "عالی! همهٔ واژه‌های این محدوده را یاد گرفته‌ای!"
          : weakOnly ? "واژه ضعیفی در این محدوده نیست — همه را بلدی!" : "واژه‌ای برای این درس یافت نشد";
      toast.error(msg);
      return;
    }
    setFilterState({ bookId, nonce: intent.nonce, lesson, weakOnly, starredOnly, unlearnedOnly });
    session.beginSession(pickSession(pool, learned, srs, prefs.sessionSize).map((w) => vocabToStudyCard(w, srs[w.word])));
  }, [bookId, intent.nonce, lesson, weakOnly, starredOnly, unlearnedOnly, pool, learned, srs, prefs.sessionSize, session]);

  const currentCard = session.current;
  const currentWord = currentCard?.front ?? "";
  useEffect(() => {
    if (session.phase === "playing" && currentWord && shouldAutoSpeakCard(prefs.autoSpeak, prefs.cardDirection, session.flipped)) {
      void speak(cleanSpeechText(currentWord));
    }
  }, [session.phase, currentWord, session.index, session.flipped, prefs.autoSpeak, prefs.cardDirection]);

  if (session.phase === "setup") {
    return (
      <FlashcardSetup
        totalBookWords={data.vocab.all.length} lessons={data.vocab.lessons} lesson={lesson}
        onSelectLesson={(l) => updateFilter({ lesson: l })} weakOnly={weakOnly}
        onToggleWeakOnly={() => updateFilter({ weakOnly: !weakOnly })} starredOnly={starredOnly}
        onToggleStarredOnly={() => updateFilter({ starredOnly: !starredOnly })} starredCount={starred.count}
        unlearnedOnly={unlearnedOnly} onToggleUnlearnedOnly={() => updateFilter({ unlearnedOnly: !unlearnedOnly })}
        unlearnedCount={basePool.filter((w) => !learned.has(w.word)).length}
        weakCount={basePool.filter((w) => isWeak(w.word, srs)).length}
        dueCount={dueCount} boxBuckets={boxBuckets} pool={pool}
        sessionSize={prefs.sessionSize} onChangeSessionSize={(sessionSize) => updatePrefs({ sessionSize })}
        cardDirection={prefs.cardDirection} onChangeCardDirection={(cardDirection) => updatePrefs({ cardDirection })}
        autoSpeak={prefs.autoSpeak} onToggleAutoSpeak={() => updatePrefs({ autoSpeak: !prefs.autoSpeak })}
        typingInReverse={prefs.typingInReverse}
        onToggleTypingInReverse={() => updatePrefs({ typingInReverse: !prefs.typingInReverse })}
        onStart={start} onNavigate={onNavigate}
      />
    );
  }
  if (session.phase === "done") {
    return (
      <FlashcardDoneCard
        deckSize={session.outcome.originalCount} gradedCount={session.outcome.gradedCount}
        skippedCount={session.outcome.skippedCount} knownCount={session.outcome.knownCount}
        hardCount={session.outcome.hardCount} reviewCount={session.outcome.againCount}
        elapsedMs={session.elapsedMs} missedCount={session.outcome.missedCards.length}
        onRetryMissed={() => session.beginSession(session.outcome.missedCards)}
        onRestart={start} onSetup={session.exitToSetup} onNavigate={onNavigate}
      />
    );
  }
  if (!currentCard) return null;
  return (
    <FlashcardPlayDeck
      current={currentCard} queue={session.queue} index={session.index}
      knownCount={session.outcome.knownCount} hardCount={session.outcome.hardCount}
      reviewCount={session.outcome.againCount} flipped={session.flipped}
      snapshotNow={session.snapshotNow} onToggleFlip={session.toggleFlip}
      isStarred={starred.has(currentCard.front)} onToggleStar={() => starred.toggle(currentCard.front)}
      autoSpeak={prefs.autoSpeak} onToggleAutoSpeak={() => updatePrefs({ autoSpeak: !prefs.autoSpeak })}
      cardDirection={prefs.cardDirection} typingInReverse={prefs.typingInReverse}
      srsItem={srs[currentCard.key]} canUndo={session.canUndo}
      onUndo={() => { if (session.undoLastGrade()) toast.info("آخرین کارت به وضعیت قبلی بازگردانده شد."); }}
      onExit={session.exitToSetup} onAnswer={session.answer} onPrev={session.goPrev}
      onNext={session.goNext} onSpeak={() => speakCard(currentCard)}
    />
  );
}
