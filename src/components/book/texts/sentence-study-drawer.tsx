"use client";

import { useState } from "react";
import { Bookmark, ChevronLeft, ChevronRight, MessageSquareText, Mic, Play, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import type { ReaderThemeTokens } from "./story-media";
import { toggleSavedSentence, useSavedSentences } from "./saved-sentences-store";
import { SentenceExplainPanel } from "./sentence-explain-panel";
import { SentenceShadowingPanel } from "./sentence-shadowing-panel";

type StudyTab = "explain" | "shadow";

interface SentenceStudyDrawerProps {
  bookId: string;
  bookTitle: string;
  bookGrade?: string;
  readingId: string;
  readingTitleFa: string;
  paragraphIndex: number;
  paragraphFa: string;
  sentences: readonly string[];
  sentenceIndex: number;
  tokens: ReaderThemeTokens;
  onChangeSentence: (nextIdx: number) => void;
  onPlaySentence: (idx: number) => void;
  onClose: () => void;
}

export function SentenceStudyDrawer({
  bookId, bookTitle, bookGrade, readingId, readingTitleFa, paragraphIndex, paragraphFa,
  sentences, sentenceIndex, tokens, onChangeSentence, onPlaySentence, onClose,
}: SentenceStudyDrawerProps) {
  const [tab, setTab] = useState<StudyTab>("explain");
  const savedList = useSavedSentences();
  const safeIdx = Math.min(Math.max(0, sentenceIndex), Math.max(0, sentences.length - 1));
  const sentence = sentences[safeIdx] ?? "";
  const savedId = `${readingId}:p${paragraphIndex}:s${safeIdx}`;
  const isSaved = savedList.some((item) => item.id === savedId);

  if (!sentence) return null;

  const handleToggleSave = () => {
    toggleSavedSentence({
      id: savedId,
      bookId,
      bookTitle,
      readingId,
      readingTitleFa,
      paragraphIndex,
      en: sentence,
      fa: paragraphFa,
    });
  };

  return (
    <div
      dir="rtl"
      role="region"
      aria-label="ابزار مطالعهٔ جمله"
      className={cn("mt-4 space-y-3 rounded-2xl border p-4 transition-colors", tokens.divider, tokens.subtlePanel)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className={cn("text-[12px] font-black tabular-nums", tokens.proseText)}>
            جمله {faNum(safeIdx + 1)} از {faNum(sentences.length)}
          </span>
          {sentences.length > 1 && (
            <div className="inline-flex items-center gap-0.5">
              <button
                type="button" disabled={safeIdx <= 0} onClick={() => onChangeSentence(safeIdx - 1)}
                aria-label="جمله قبلی برای بررسی"
                className={cn("inline-flex h-7 w-7 items-center justify-center rounded-md border disabled:opacity-35", tokens.divider, tokens.surface)}
              >
                <ChevronRight size={13} aria-hidden />
              </button>
              <button
                type="button" disabled={safeIdx >= sentences.length - 1} onClick={() => onChangeSentence(safeIdx + 1)}
                aria-label="جمله بعدی برای بررسی"
                className={cn("inline-flex h-7 w-7 items-center justify-center rounded-md border disabled:opacity-35", tokens.divider, tokens.surface)}
              >
                <ChevronLeft size={13} aria-hidden />
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button" onClick={() => onPlaySentence(safeIdx)}
            className={cn("inline-flex min-h-8 items-center gap-1 rounded-lg border px-2.5 text-[11.5px] font-bold hover:bg-current/5", tokens.divider, tokens.surface, tokens.proseText)}
          >
            <Play size={11} className="fill-current" aria-hidden /> پخش
          </button>
          <button
            type="button" onClick={handleToggleSave} aria-pressed={isSaved}
            className={cn("inline-flex min-h-8 items-center gap-1 rounded-lg border px-2.5 text-[11.5px] font-bold transition-colors", tokens.divider, isSaved ? "border-primary bg-primary text-primary-foreground" : cn(tokens.surface, tokens.accentText))}
          >
            <Bookmark size={12} className={isSaved ? "fill-current" : undefined} aria-hidden />
            {isSaved ? "ذخیره شد" : "ذخیره جمله"}
          </button>
          <button
            type="button" onClick={onClose} aria-label="بستن ابزار مطالعهٔ جمله"
            className={cn("inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-current/5", tokens.mutedText)}
          >
            <X size={15} aria-hidden />
          </button>
        </div>
      </div>

      <p dir="ltr" className={cn("font-serif rounded-xl border px-3.5 py-2.5 text-left text-[15.5px] leading-7", tokens.divider, tokens.surface, tokens.proseText)}>
        {sentence}
      </p>

      <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="حالت بررسی جمله">
        <button
          type="button" role="tab" aria-selected={tab === "explain"} onClick={() => setTab("explain")}
          className={cn("inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-[11.5px] font-bold transition-colors sm:min-h-8", tab === "explain" ? tokens.activeControl : cn(tokens.surface, tokens.mutedText))}
        >
          <MessageSquareText size={13} aria-hidden /> توضیح با هوش مصنوعی
        </button>
        <button
          type="button" role="tab" aria-selected={tab === "shadow"} onClick={() => setTab("shadow")}
          className={cn("inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-[11.5px] font-bold transition-colors sm:min-h-8", tab === "shadow" ? tokens.activeControl : cn(tokens.surface, tokens.mutedText))}
        >
          <Mic size={13} aria-hidden /> سایه‌خوانی (میکروفون)
        </button>
      </div>

      {tab === "explain" ? (
        <SentenceExplainPanel key={sentence} sentence={sentence} book={{ id: bookId, title: bookTitle, grade: bookGrade }} tokens={tokens} />
      ) : (
        <SentenceShadowingPanel key={sentence} sentence={sentence} tokens={tokens} />
      )}
    </div>
  );
}
