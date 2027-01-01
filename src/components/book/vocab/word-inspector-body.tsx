"use client";

import type { ReactNode } from "react";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BOOKS } from "@/data/books/registry";
import type { VocabEntry } from "@/data/types";
import type { useWordAtlasDetails } from "@/hooks/use-word-atlas-image";
import { useBook, useBookData } from "@/lib/book-context";
import type { BookOverlapMap } from "@/lib/cross-book-overlap";
import { openWordInUniversalDictionary } from "@/lib/dict-intent-store";
import { seedReviewFromQuiz, useSRSData } from "@/lib/srs-store";
import { cn, faNum } from "@/lib/utils";
import { getLookupMaps } from "@/lib/word-tokenizer";
import { MemoryImageTrigger } from "../atlas/memory-image-trigger";
import { VocabIllustration } from "../atlas/vocab-illustration";
import { DialectPhoneticButtons } from "../audio/dialect-phonetic-buttons";
import { CollapsibleWordNote, SrsMasteryBar } from "../dictionary/dict-shared-widgets";
import { VerbFormsStrip } from "../lookup/lookup-verb-and-srs-cards";
import { SpeakButton } from "../speak-button";
import { WordOverlapBadge } from "./word-overlap-badge";

export interface WordInspectorBodyProps {
  item: VocabEntry;
  cleanWord: string;
  posLabel?: string;
  displayPhonetic?: string;
  atlas?: ReturnType<typeof useWordAtlasDetails>;
  index: number;
  total: number;
  showImages?: boolean;
  overlapMap?: BookOverlapMap | null;
  isLearned: boolean;
  isStarred: boolean;
  onToggleLearned: () => void;
  onToggleStar: () => void;
  onOpenDictionary: () => void;
  onJumpWord?: (word: string) => void;
  onPrev: () => void;
  onNext: () => void;
  contextSlot?: ReactNode;
  compact?: boolean;
}

/** بدنهٔ یکپارچهٔ بازرس واژه (مشترک بین DesktopWordInspector و MobileWordSheet). */
export function WordInspectorBody({
  item, cleanWord, posLabel, displayPhonetic, atlas, index, total, showImages = true,
  overlapMap, isLearned, isStarred, onToggleLearned, onToggleStar, onOpenDictionary, onJumpWord,
  onPrev, onNext, contextSlot, compact = false,
}: WordInspectorBodyProps) {
  const { bookId } = useBook();
  const data = useBookData();
  const srsMap = useSRSData();
  const activeBook = bookId ?? BOOKS[0].id;
  const srsEntry = srsMap[item.word] ?? srsMap[cleanWord];
  const verbForms = getLookupMaps(data.dictionary, data.vocab.all, data.verbs).verbs.get((cleanWord || item.word).toLowerCase());
  const lessonText = item.lessonLabel || `درس ${faNum(item.lesson)}`;
  const btnHeight = compact ? "h-9" : "min-h-11";

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5 font-semibold">
          <span className="text-foreground/85">{lessonText}</span>
          {posLabel && (<><span aria-hidden>·</span><span dir="ltr" className="font-en italic">{posLabel}</span></>)}
          {atlas?.cefr && (<><span aria-hidden>·</span><span dir="ltr" className="font-en font-bold text-primary">{atlas.cefr}</span></>)}
        </div>
        <span className="shrink-0 font-bold tabular-nums">{faNum(index + 1)} / {faNum(total)}</span>
      </div>

      <div className="flex items-start justify-between gap-3 border-t pt-3">
        {showImages && atlas ? (
          <VocabIllustration
            word={item.word} meaningFa={item.meaning}
            phoneticUk={atlas.phoneticUk || displayPhonetic} phoneticUs={atlas.phoneticUs}
            onPrev={index > 0 ? onPrev : undefined} onNext={index + 1 < total ? onNext : undefined}
            galleryLabel={`${faNum(index + 1)} / ${faNum(total)}`} size="md"
          />
        ) : null}
        <div dir="ltr" className="min-w-0 flex-1 text-left">
          <p className={cn("font-en break-words font-black leading-snug text-foreground", compact ? "text-xl" : "text-2xl")}>{item.word}</p>
          <DialectPhoneticButtons word={item.word} phoneticUk={atlas?.phoneticUk || displayPhonetic} phoneticUs={atlas?.phoneticUs} compact={compact} className="mt-1.5" />
          <div className="mt-2 flex items-center justify-end">
            <SpeakButton text={item.word} size={compact ? "sm" : "md"} showSlow />
          </div>
        </div>
      </div>

      <div className="space-y-1.5 border-t pt-3 text-right">
        <p className="text-[11px] font-bold text-muted-foreground">معنی و مفهوم فارسی</p>
        <p className={cn("font-black leading-7 text-foreground", compact ? "text-base" : "text-lg")}>{item.meaning}</p>
        {item.example && <p dir="ltr" className="font-en pt-1 text-left text-xs leading-5 text-muted-foreground">{item.example}</p>}
      </div>

      {verbForms && <VerbFormsStrip verb={verbForms} queriedForm={cleanWord || item.word} />}
      {showImages && !atlas && <MemoryImageTrigger word={cleanWord || item.word} meaningFa={item.meaning} phonetic={displayPhonetic} compact={compact} />}

      {atlas && (atlas.synonyms.length > 0 || atlas.collocations.length > 0) && (
        <div className="space-y-2 border-t pt-2.5 text-xs">
          {atlas.synonyms.length > 0 && (
            <div className="space-y-1">
              <p className="text-[11px] font-bold text-muted-foreground">مترادف‌ها:</p>
              <div dir="ltr" className="flex flex-wrap gap-1 font-en">
                {atlas.synonyms.slice(0, 5).map((s) => (
                  <button key={s} type="button" onClick={() => (onJumpWord ? onJumpWord(s) : openWordInUniversalDictionary(s, "vocab"))} className="rounded-md bg-emerald-500/12 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 transition-colors hover:bg-emerald-500/22 dark:text-emerald-300">= {s}</button>
                ))}
              </div>
            </div>
          )}
          {atlas.collocations.length > 0 && (
            <div className="space-y-1">
              <p className="text-[11px] font-bold text-muted-foreground">هم‌نشین‌ها:</p>
              <div dir="ltr" className="flex flex-wrap gap-1 font-en">
                {atlas.collocations.slice(0, 3).map((c) => (
                  <button key={c.phrase} type="button" onClick={() => (onJumpWord ? onJumpWord(c.phrase) : openWordInUniversalDictionary(c.phrase, "vocab"))} className="rounded-md border border-border/65 bg-muted/40 px-2 py-0.5 text-[11px] font-semibold text-foreground/85 transition-colors hover:border-primary/40 hover:text-primary">{c.phrase}</button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <SrsMasteryBar inSrs={Boolean(srsEntry)} srsBox={srsEntry?.box ?? 0} srsDueAt={srsEntry?.dueAt} onAddToReview={() => seedReviewFromQuiz(item.word)} compact={compact} />
      <WordOverlapBadge word={cleanWord} overlapMap={overlapMap} />
      {contextSlot}
      <CollapsibleWordNote bookId={activeBook} word={cleanWord || item.word} pos={posLabel} />

      <div className="grid grid-cols-2 gap-2 border-t pt-3">
        <Button type="button" size="sm" variant={isLearned ? "default" : "outline"} onClick={onToggleLearned} className={cn("gap-1.5 rounded-lg text-xs font-bold", btnHeight)}>
          <CheckCircle2 size={14} />{isLearned ? "یاد گرفته شد" : "ثبت یادگیری"}
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={onToggleStar} className={cn("gap-1.5 rounded-lg text-xs font-bold", btnHeight, isStarred && "border-amber-500/50 bg-amber-500/15 text-amber-600 dark:text-amber-400")}>
          <Star size={14} className={cn(isStarred && "fill-amber-500 text-amber-500")} />{isStarred ? "نشان‌شده" : "نشان‌گذاری"}
        </Button>
      </div>

      <Button type="button" size="sm" variant="secondary" onClick={onOpenDictionary} className={cn("w-full gap-1.5 rounded-lg text-xs font-black text-primary", btnHeight)}>
        <BookOpen size={14} /><span>باز کردن در دیکشنری جامع</span>
      </Button>

      <div className="flex items-center justify-between gap-2 border-t pt-2.5">
        <Button type="button" variant="ghost" size="sm" disabled={index <= 0} onClick={onPrev} className="min-h-9 flex-1 gap-1 text-xs">
          <ArrowRight size={14} /> واژهٔ قبلی
        </Button>
        <Button type="button" variant="ghost" size="sm" disabled={index + 1 >= total} onClick={onNext} className="min-h-9 flex-1 gap-1 text-xs">
          واژهٔ بعدی <ArrowLeft size={14} />
        </Button>
      </div>
    </div>
  );
}
