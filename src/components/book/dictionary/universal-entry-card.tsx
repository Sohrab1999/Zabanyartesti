"use client";

import { useState } from "react";
import { AlertCircle, ArrowLeft, BookOpenCheck, CheckCircle2, Loader2, Mic, RotateCw, Star, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BOOKS } from "@/data/books/registry";
import { useBook } from "@/lib/book-context";
import { shouldHighlightAiEnrichCta } from "@/lib/dictionary/entry-merge";
import type { UniversalDictEntry } from "@/lib/dictionary/types";
import { analyzeWordJourney } from "@/lib/dictionary/word-journey";
import { useLearnedWords } from "@/lib/learned-store";
import { seedReviewFromQuiz, useSRSData } from "@/lib/srs-store";
import { useStarredWords } from "@/lib/star-store";
import { usePinSentenceNote } from "@/hooks/use-pin-sentence-note";
import { useWordAtlasMedia } from "@/hooks/use-word-atlas-image";
import { MemoryImageTrigger } from "../atlas/memory-image-trigger";
import { VocabIllustration } from "../atlas/vocab-illustration";
import { AI_FALLBACK_LABEL } from "../ai/ai-pipeline";
import { DialectPhoneticButtons } from "../audio/dialect-phonetic-buttons";
import { VerbFormsStrip } from "../lookup/lookup-verb-and-srs-cards";
import { SentenceCheckWidget } from "../lookup/sentence-check-widget";
import { SpeakButton } from "../speak-button";
import { DictFeedbackButton } from "./dict-feedback-button";
import { DictSenseList } from "./dict-sense-list";
import { DictShadowingPractice } from "./dict-shadowing-practice";
import { CollapsibleWordNote, SrsMasteryBar } from "./dict-shared-widgets";
import { WordBookBadges } from "./word-book-badges";
import { WordConfusablesCard } from "./word-confusables-card";
import { ExamFrequencyBadge } from "./word-journey-banner";
import { WordListPicker } from "./word-list-picker";
import { WordRelationsPanel } from "./word-relations-panel";

interface UniversalEntryCardProps {
  entry: UniversalDictEntry;
  enriching?: boolean;
  isFallbackEnrich?: boolean;
  enrichError?: string | null;
  onSelectWord: (word: string) => void;
  onRequestAiEnrich?: (word: string) => void;
  onOpenReview?: () => void;
}

export function UniversalEntryCard({
  entry, enriching = false, isFallbackEnrich = false, enrichError = null,
  onSelectWord, onRequestAiEnrich, onOpenReview,
}: UniversalEntryCardProps) {
  const { bookId } = useBook();
  const activeBook = bookId ?? BOOKS[0].id;
  const { has: isStarred, toggle: toggleStar } = useStarredWords();
  const { learned: learnedSet, toggle: toggleLearnedWord } = useLearnedWords();
  const srsMap = useSRSData();
  const { pinSentence, isPinned } = usePinSentenceNote(activeBook, entry.headword);
  const [practiceOpenForWord, setPracticeOpenForWord] = useState<string | null>(null);
  const [shadowOpenForWord, setShadowOpenForWord] = useState<string | null>(null);

  const atlas = useWordAtlasMedia(entry.headword);
  const starred = isStarred(entry.headword);
  const isLearned = learnedSet.has(entry.headword);
  const srsEntry = srsMap[entry.headword];
  const showSentencePractice = practiceOpenForWord === entry.headword;
  const showShadowing = shadowOpenForWord === entry.headword;
  const shadowExamples = entry.senses.flatMap((s) => s.examples.map((ex) => ex.en));

  return (
    <Card className="overflow-hidden border-primary/25 bg-card shadow-sm">
      <CardContent className="space-y-3.5 p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h2 dir="ltr" className="font-en text-2xl font-black tracking-tight text-primary sm:text-3xl">{entry.headword}</h2>
              <SpeakButton text={entry.headword} showSlow />
            </div>

            {(entry.cefr || entry.topic || isFallbackEnrich || entry.bookOccurrences.length >= 2) && (
              <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                {entry.cefr && <span dir="ltr" className="font-en font-black text-primary">{entry.cefr}</span>}
                {entry.cefr && entry.topic && <span aria-hidden>·</span>}
                {entry.topic && <span>{entry.topic}</span>}
                <ExamFrequencyBadge label={analyzeWordJourney(entry.bookOccurrences).examBadgeLabel} compact />
                {isFallbackEnrich && <span className="text-[11px]">{AI_FALLBACK_LABEL}</span>}
              </div>
            )}

            <DialectPhoneticButtons word={entry.headword} phoneticUk={entry.phoneticUk} phoneticUs={entry.phoneticUs} />

            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <Button type="button" variant={isLearned ? "default" : "outline"} size="sm" onClick={() => toggleLearnedWord(entry.headword)} className="min-h-10 gap-1.5 rounded-md text-xs font-bold sm:min-h-8">
                <CheckCircle2 size={13} aria-hidden />
                <span>{isLearned ? "یاد گرفته شد" : "یاد گرفتم"}</span>
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => toggleStar(entry.headword)} className="min-h-10 gap-1.5 rounded-md text-xs sm:min-h-8">
                <Star size={13} className={starred ? "fill-amber-500 text-amber-500" : ""} aria-hidden />
                <span>{starred ? "نشان‌شده" : "نشان کردن"}</span>
              </Button>
              <WordListPicker word={entry.headword} />
              {srsEntry && onOpenReview && (
                <Button type="button" variant="secondary" size="sm" onClick={onOpenReview} className="min-h-10 gap-1.5 rounded-md text-xs font-bold text-primary sm:min-h-8">
                  <span>شروع مرور</span><ArrowLeft size={13} aria-hidden />
                </Button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <button type="button" onClick={() => setShadowOpenForWord(showShadowing ? null : entry.headword)} className="inline-flex min-h-8 items-center gap-1 font-semibold text-muted-foreground transition-colors hover:text-primary">
                <Mic size={13} className="text-primary" aria-hidden /><span>تمرین تلفظ</span>
              </button>
              <button type="button" onClick={() => setPracticeOpenForWord(showSentencePractice ? null : entry.headword)} className="inline-flex min-h-8 items-center gap-1 font-semibold text-muted-foreground transition-colors hover:text-primary">
                <Wand2 size={13} className="text-primary" aria-hidden /><span>تمرین جمله‌سازی</span>
              </button>
              {onRequestAiEnrich && entry.source !== "ai" && entry.source !== "hybrid" && (
                <button
                  type="button" disabled={enriching} onClick={() => onRequestAiEnrich(entry.headword)}
                  className={shouldHighlightAiEnrichCta(entry)
                    ? "inline-flex min-h-8 items-center gap-1 font-bold text-primary transition-colors hover:underline disabled:opacity-50"
                    : "inline-flex min-h-8 items-center gap-1 font-medium text-muted-foreground transition-colors hover:text-primary disabled:opacity-50"}
                >
                  {enriching ? <Loader2 size={13} className="animate-spin" aria-hidden /> : <BookOpenCheck size={13} aria-hidden />}
                  <span>{shouldHighlightAiEnrichCta(entry) ? "تکمیل مترادف و مثال دوزبانه" : "تکمیل بیشتر با هوش مصنوعی"}</span>
                </button>
              )}
            </div>
          </div>

          <VocabIllustration word={entry.headword} meaningFa={entry.senses[0]?.meaningFa} size="lg" className="self-center sm:self-start" />
        </div>

        <SrsMasteryBar inSrs={Boolean(srsEntry)} srsBox={srsEntry?.box ?? 0} srsDueAt={srsEntry?.dueAt} onAddToReview={() => seedReviewFromQuiz(entry.headword)} />

        {entry.irregularForms && (
          <VerbFormsStrip
            verb={{ base: entry.irregularForms.base, past: entry.irregularForms.past, participle: entry.irregularForms.participle, meaning: entry.irregularForms.meaningFa }}
            queriedForm={entry.headword}
          />
        )}

        {!atlas && <MemoryImageTrigger word={entry.headword} meaningFa={entry.senses[0]?.meaningFa} phonetic={entry.phoneticUk} />}

        {enrichError && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-200">
            <span className="flex items-center gap-1.5 font-medium"><AlertCircle size={14} className="shrink-0" aria-hidden />{enrichError}</span>
            {onRequestAiEnrich && (
              <Button type="button" variant="outline" size="sm" disabled={enriching} onClick={() => onRequestAiEnrich(entry.headword)} className="min-h-9 gap-1 rounded-md border-amber-500/40 bg-background/80 px-2.5 text-xs font-bold sm:min-h-7">
                <RotateCw size={12} className={enriching ? "animate-spin" : ""} aria-hidden /><span>تلاش مجدد</span>
              </Button>
            )}
          </div>
        )}

        {showShadowing && (
          <DictShadowingPractice headword={entry.headword} phonetic={entry.phoneticUk || entry.phoneticUs} examples={shadowExamples} onClose={() => setShadowOpenForWord(null)} />
        )}
        {showSentencePractice && <SentenceCheckWidget bookId={activeBook} word={entry.headword} />}

        <DictSenseList
          headword={entry.headword}
          senses={entry.senses}
          isPinned={isPinned}
          onPinSentence={(sent) => void pinSentence(sent)}
          onSelectWord={onSelectWord}
        />

        <CollapsibleWordNote bookId={activeBook} word={entry.headword} pos={entry.senses[0]?.pos} />
        <WordConfusablesCard headword={entry.headword} onSelectWord={onSelectWord} />
        <WordRelationsPanel entry={entry} onSelectWord={onSelectWord} />
        <WordBookBadges headword={entry.headword} occurrences={entry.bookOccurrences} />
        <div className="border-t border-border/60 pt-2">
          <DictFeedbackButton
            headword={entry.headword}
            currentMeaning={entry.senses[0]?.meaningFa}
            bookId={activeBook}
            surface="dictionary"
          />
        </div>
      </CardContent>
    </Card>
  );
}
