"use client";

import { useState } from "react";
import { useWordAtlasDetails } from "@/hooks/use-word-atlas-image";
import { useTouchSwipe } from "@/hooks/use-touch-swipe";
import { previewIntervals, type SrsGrade } from "@/lib/srs-engine";
import type { SrsItem } from "@/lib/srs-store";
import { cn } from "@/lib/utils";
import { cleanHeadword, resolveBestPhonetic } from "@/lib/word-clean";
import { FlashcardDesktopSidebar } from "./flashcard-desktop-sidebar";
import { useFlashcardImageMode } from "./flashcard-illustration-toggle";
import type { FlashcardDirection } from "./flashcard-prefs";
import { FlashcardGradeBar, FlashcardToolbar } from "./flashcard-toolbar";
import { FlashcardTypingPrompt } from "./flashcard-typing-prompt";
import type { UnifiedStudyCard } from "./srs-session-engine";
import { evaluateFlashcardSpelling } from "./srs-spelling-check";
import { UnifiedCardBackFace, UnifiedCardFrontFace } from "./unified-srs-card-faces";

export interface UnifiedSrsCardProps {
  current: UnifiedStudyCard;
  queue: readonly UnifiedStudyCard[];
  index: number;
  knownCount: number;
  hardCount: number;
  againCount: number;
  flipped: boolean;
  srsItem: SrsItem | undefined;
  snapshotNow: number;
  intervalSuffix?: string;
  cardDirection?: FlashcardDirection;
  typingInReverse?: boolean;
  autoSpeak?: boolean;
  onToggleAutoSpeak?: () => void;
  isStarred?: boolean;
  onToggleStar?: () => void;
  canUndo?: boolean;
  onUndo?: () => void;
  onExit?: () => void;
  onToggleFlip: () => void;
  onAnswer: (grade: SrsGrade) => void;
  onPrev?: () => void;
  onNext?: () => void;
  onSpeak?: () => void;
}

/**
 * پخش‌کنندهٔ یکپارچهٔ نسل دوم برای هر دو نمای «مرور هوشمند امروز» و «فلاش‌کارت SRS».
 * متکی بر snapshotNow پایدار (بدون فراخوانی ناپایدار ساعت سیستم در رندر) با پشتیبانی از Undo، خروج امن، سوایپ و تست املای معکوس.
 */
export function UnifiedSrsCard({
  current, queue, index, knownCount, hardCount, againCount, flipped, srsItem, snapshotNow,
  intervalSuffix = "", cardDirection = "en-fa", typingInReverse = false, autoSpeak,
  onToggleAutoSpeak, isStarred = false, onToggleStar, canUndo = false, onUndo, onExit,
  onToggleFlip, onAnswer, onPrev, onNext, onSpeak,
}: UnifiedSrsCardProps) {
  const [imgMode, setImgMode] = useFlashcardImageMode();
  const cardScopeKey = `${index}:${current.key}`;
  const [draft, setDraft] = useState<{ key: string; value: string }>({ key: cardScopeKey, value: "" });
  const typedValue = draft.key === cardScopeKey ? draft.value : "";

  const isWord = current.kind === "word";
  const atlas = useWordAtlasDetails(isWord ? current.front : "");
  const ipa = resolveBestPhonetic(current.front, current.phonetic, atlas?.phoneticUk, atlas?.phoneticUs);
  const synonyms = isWord ? (atlas?.synonyms.slice(0, 3) ?? []) : [];
  const cleanWord = cleanHeadword(current.front) || current.front;
  const isReverse = cardDirection === "fa-en" && isWord;
  const showTypingPrompt = isReverse && typingInReverse;
  const spellingEval = showTypingPrompt && flipped ? evaluateFlashcardSpelling(typedValue, current.front) : null;
  const intervals = previewIntervals(srsItem, snapshotNow);
  const box = srsItem?.box ?? 0;

  const swipe = useTouchSwipe({
    onSwipeRight: () => (flipped ? onAnswer(2) : onToggleFlip()),
    onSwipeLeft: () => (flipped ? onAnswer(0) : onToggleFlip()),
  });

  const upcoming = queue.slice(index + 1, index + 5).map((c) => ({
    word: cardDirection === "fa-en" && c.kind === "word" ? c.meaning : c.front,
    label: c.isRequeue ? "تکرار تثبیت" : c.kind === "verb" ? "فعل بی‌قاعده" : c.lessonLabel,
  }));

  return (
    <div className="mx-auto max-w-xl rise-in md:max-w-2xl lg:max-w-5xl lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-6">
      <div className="space-y-4">
        <FlashcardToolbar
          index={index} total={queue.length} knownCount={knownCount} autoSpeak={autoSpeak}
          onToggleAutoSpeak={onToggleAutoSpeak} isStarred={isWord ? isStarred : undefined}
          onToggleStar={isWord ? onToggleStar : undefined} canUndo={canUndo} onUndo={onUndo}
          onExit={onExit} imgMode={imgMode} onChangeImgMode={setImgMode}
        />

        <div
          className="flip-scene relative h-[395px] cursor-pointer select-none touch-pan-y md:h-[445px]"
          style={swipe.swipeStyle}
          {...swipe.handlers}
          onClick={onToggleFlip}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              e.stopPropagation();
              onToggleFlip();
            }
          }}
          aria-label={
            flipped
              ? `پشت کارت — ${isReverse ? current.front : current.meaning}`
              : `روی کارت — ${isReverse ? current.meaning : current.front}`
          }
          aria-pressed={flipped}
        >
          {swipe.swipeHint && (
            <span
              aria-hidden
              className={cn(
                "pointer-events-none absolute top-3 z-20 rounded-lg border px-2.5 py-1 text-xs font-black shadow-md",
                !flipped
                  ? "right-3 border-primary/50 bg-background/95 text-primary"
                  : swipe.swipeHint === "right"
                    ? "right-3 border-emerald-500/50 bg-background/95 text-emerald-700 dark:text-emerald-300"
                    : "left-3 border-destructive/50 bg-background/95 text-destructive",
              )}
            >
              {!flipped ? "مشاهدهٔ پاسخ" : swipe.swipeHint === "right" ? "بلد بودم" : "نمی‌دونم"}
            </span>
          )}

          <div className={cn("flip-inner", flipped && "flipped")}>
            <UnifiedCardFrontFace card={current} ipa={ipa} box={box} isStarred={isStarred} isReverse={isReverse} imgMode={imgMode} contextEn={srsItem?.contextEn} />
            <UnifiedCardBackFace card={current} ipa={ipa} cleanWord={cleanWord} synonyms={synonyms} isReverse={isReverse} imgMode={imgMode} flipped={flipped} contextEn={srsItem?.contextEn} contextFa={srsItem?.contextFa} />
          </div>
        </div>

        <p role="status" aria-live="polite" className="sr-only">
          {flipped
            ? `پاسخ: ${isReverse ? current.front : current.meaning}`
            : `پرسش: ${isReverse ? current.meaning : current.front}`}
        </p>

        {showTypingPrompt && (
          <FlashcardTypingPrompt
            value={typedValue}
            onChange={(value) => setDraft({ key: cardScopeKey, value })}
            flipped={flipped}
            evaluation={spellingEval}
            onSubmitFlip={() => { if (!flipped) onToggleFlip(); }}
          />
        )}

        <FlashcardGradeBar
          flipped={flipped}
          intervals={intervals}
          suffix={intervalSuffix}
          suggestedGrade={spellingEval?.suggestedGrade ?? null}
          onToggleFlip={onToggleFlip}
          onAnswer={onAnswer}
        />
      </div>

      <FlashcardDesktopSidebar
        index={index} total={queue.length} knownCount={knownCount} hardCount={hardCount}
        againCount={againCount} upcoming={upcoming} canUndo={canUndo} onUndo={onUndo}
        onPrev={onPrev} onNext={onNext} onSpeak={onSpeak}
      />
    </div>
  );
}
