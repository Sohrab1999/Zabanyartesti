"use client";

import { ArrowUpLeft, BookOpen, CheckCircle2, Loader2 } from "lucide-react";
import type { BookId } from "@/data/books/types";
import type { CoreDictWord } from "@/data/dictionary-core";
import { useOptionalBookData } from "@/lib/book-context";
import type { CrossBookHit } from "@/lib/cross-book-vocab";
import { resolveAnyExampleFa } from "@/lib/dictionary/example-translation-resolver";
import { SRS_MAX_BOX } from "@/lib/srs-store";
import { cn, faNum } from "@/lib/utils";
import type { resolveWordAtlasMedia } from "@/lib/word-atlas/resolver";
import type { IrregularInflection } from "@/lib/word-lemmatizer";
import type { LookupHit } from "@/lib/word-tokenizer";
import type { ContextSentence } from "@/lib/word-in-context";
import type { MemoryImageSource } from "@/hooks/use-word-memory-image";
import type { CrossBookSectionStatus } from "../cross-book-section";
import { LookupConfusablesStrip } from "./lookup-confusables-strip";
import { LookupCoreMeaningCard } from "./lookup-core-meaning-card";
import { LookupMeaningFooter } from "./lookup-meaning-footer";
import { LookupOfflineMeaningCard } from "./lookup-offline-meaning-card";
import { MemoryImagePreview } from "./memory-image-preview";
import { getSrsMasteryMeta, QuickContextSnippet, VerbFormsStrip } from "./lookup-verb-and-srs-cards";
import { LookupPedagogicalStrip } from "../dictionary/pedagogical-badges";

interface LookupMeaningTabProps {
  hit: LookupHit;
  atlas: ReturnType<typeof resolveWordAtlasMedia>;
  promotedCrossHit?: CrossBookHit;
  coreEntry?: CoreDictWord | null;
  crossStatus?: CrossBookSectionStatus;
  verbForms?: IrregularInflection;
  quickSentence?: ContextSentence;
  quickFromReading?: boolean;
  quickPinned?: boolean;
  onPinQuick?: () => void;
  missMessage: string;
  phonetic?: string;
  isLearned: boolean;
  srsBox: number;
  srsDueAt?: number;
  starredCount: number;
  memImg: { word: string | null; data: string | null; source?: MemoryImageSource | null; loading: boolean };
  onToggleLearned: () => void;
  onJumpCrossBook: (hit: CrossBookHit) => void;
  onSelectWord?: (word: string) => void;
  onSwitchToExamples: () => void;
  onOpenUniversalDict: () => void;
  onPracticeStarred: () => void;
  onClearMemoryImage?: () => void;
  bookId?: BookId | null;
}

/** تب اول پاپ‌آپ دیکشنری («معنی») با صرف فعل بی‌قاعده، هستهٔ آفلاین، گمراه‌کننده‌ها، مثال فوری و پشتیبان TinyTranslate */
export function LookupMeaningTab({
  hit, atlas, promotedCrossHit, coreEntry, crossStatus, verbForms, quickSentence, quickFromReading, quickPinned, onPinQuick, missMessage, phonetic,
  isLearned, srsBox, srsDueAt, starredCount, memImg, bookId,
  onToggleLearned, onJumpCrossBook, onSelectWord, onSwitchToExamples, onOpenUniversalDict, onPracticeStarred, onClearMemoryImage,
}: LookupMeaningTabProps) {
  const bookData = useOptionalBookData();
  const hasDirectMeaning = Boolean(hit.vocab?.meaning);
  const effectiveMeaning = hit.vocab?.meaning || promotedCrossHit?.meaning || coreEntry?.meaningFa;
  const lessonNum = hit.vocab?.lesson ?? 0;
  const mastery = getSrsMasteryMeta(srsBox, srsDueAt);

  return (
    <div className="space-y-2.5">
      {hasDirectMeaning ? (
        <div className="rounded-xl border border-primary/30 bg-primary/10 px-3 py-2.5">
          <p className="text-[15px] font-black leading-7 text-foreground">{hit.vocab!.meaning}</p>
          {lessonNum > 0 && <p className="mt-0.5 text-[11px] font-semibold text-primary">واژهٔ کلیدی درس {faNum(lessonNum)}</p>}
        </div>
      ) : promotedCrossHit ? (
        <div className="rounded-xl border border-primary/35 bg-primary/10 p-2.5" aria-label="معنی ترفیع‌یافته از سایر پایه‌ها">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-black text-primary">
              <BookOpen size={12} className="shrink-0" aria-hidden />
              <span>{promotedCrossHit.bookTitle}</span>
              {promotedCrossHit.lessonLabel && <span>· {promotedCrossHit.lessonLabel}</span>}
            </span>
            <button
              type="button" onClick={() => onJumpCrossBook(promotedCrossHit)}
              className="inline-flex min-h-9 sm:min-h-8 items-center gap-1 rounded-lg border border-primary/35 bg-card px-2.5 text-[11px] font-black text-primary transition-colors hover:bg-primary/15"
            >
              <ArrowUpLeft size={12} aria-hidden /> رفتن به منبع
            </button>
          </div>
          {promotedCrossHit.meaning && <p className="mt-1.5 text-[14.5px] font-black leading-6 text-foreground">{promotedCrossHit.meaning}</p>}
          {promotedCrossHit.definition && <p dir="ltr" className="font-en mt-1 text-left text-[11.5px] leading-5 text-muted-foreground">{promotedCrossHit.definition}</p>}
        </div>
      ) : coreEntry ? (
        <LookupCoreMeaningCard core={coreEntry} />
      ) : crossStatus === "loading" ? (
        <div className="flex h-9 items-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-3" role="status">
          <Loader2 size={13} className="animate-spin text-primary" />
          <span className="text-[11px] font-bold text-primary">در حال جست‌وجوی معنی در همهٔ پایه‌ها…</span>
        </div>
      ) : (
        <LookupOfflineMeaningCard word={hit.word} missMessage={missMessage} hasDict={Boolean(hit.dict)} onSwitchToExamples={onSwitchToExamples} />
      )}

      {verbForms && <VerbFormsStrip verb={verbForms} queriedForm={hit.queriedForm ?? hit.word} />}
      <LookupPedagogicalStrip word={hit.word} />
      <LookupConfusablesStrip word={hit.word} onSelectWord={onSelectWord} />

      {quickSentence ? (
        <QuickContextSnippet
          en={quickSentence.en}
          fa={quickSentence.fa || resolveAnyExampleFa(quickSentence.en, bookData)}
          headword={hit.word}
          spanStart={quickSentence.spanStart}
          spanEnd={quickSentence.spanEnd}
          fromActiveReading={quickFromReading}
          pinned={quickPinned}
          onPin={onPinQuick}
          onSelectWord={onSelectWord}
        />
      ) : hit.dict?.examples[0] ? (
        <QuickContextSnippet en={hit.dict.examples[0]} fa={resolveAnyExampleFa(hit.dict.examples[0], bookData)} headword={hit.word} onSelectWord={onSelectWord} />
      ) : coreEntry?.example ? (
        <QuickContextSnippet en={coreEntry.example.en} fa={coreEntry.example.fa} headword={hit.word} onSelectWord={onSelectWord} />
      ) : null}

      {atlas && (atlas.synonyms.length > 0 || atlas.antonyms.length > 0) && (
        <div dir="ltr" className="flex flex-wrap gap-1 font-en text-[11px]">
          {atlas.synonyms.slice(0, 4).map((s: string) => (
            <button key={s} type="button" onClick={() => onSelectWord?.(s)} className="rounded-md bg-emerald-500/12 px-2 py-0.5 font-semibold text-emerald-700 transition-colors hover:bg-emerald-500/22 dark:text-emerald-300">
              = {s}
            </button>
          ))}
          {atlas.antonyms.slice(0, 2).map((a: string) => (
            <button key={a} type="button" onClick={() => onSelectWord?.(a)} className="rounded-md bg-rose-500/12 px-2 py-0.5 font-semibold text-rose-700 transition-colors hover:bg-rose-500/22 dark:text-rose-300">
              ≠ {a}
            </button>
          ))}
        </div>
      )}

      {memImg.word === hit.word && memImg.loading && (
        <div className="flex min-h-10 items-center justify-center gap-2 rounded-xl border border-primary/25 bg-primary/5 px-3 py-1.5" role="status">
          <Loader2 size={14} className="animate-spin text-primary" aria-hidden />
          <p className="text-[11.5px] font-bold text-muted-foreground">در حال ساخت تصویر حافظه…</p>
        </div>
      )}

      {memImg.word === hit.word && memImg.data && (
        <MemoryImagePreview word={hit.word} phonetic={phonetic} meaningFa={effectiveMeaning} base64Data={memImg.data} source={memImg.source} onDismiss={onClearMemoryImage} />
      )}

      {(hit.vocab || promotedCrossHit || coreEntry) && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-muted/40 px-2.5 py-2">
          <button
            type="button" onClick={onToggleLearned} aria-pressed={isLearned}
            className={cn("flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-[12px] font-black transition-all active:scale-95", isLearned ? "bg-primary text-primary-foreground shadow-sm shadow-primary/30" : "border border-primary/45 bg-card text-primary hover:bg-primary/10")}
          >
            <CheckCircle2 size={14} aria-hidden />
            <span>{isLearned ? "یاد گرفتم" : "ثبت یادگیری"}</span>
          </button>
          <div className="text-left">
            <span className="flex items-center justify-end gap-1.5">
              <span className="text-[11px] font-bold text-muted-foreground tabular-nums">
                سطح مرور · {mastery.label} ({faNum(srsBox)}/{faNum(SRS_MAX_BOX)})
              </span>
              <span className="flex items-center gap-0.5" aria-hidden>
                {Array.from({ length: SRS_MAX_BOX }).map((_, i) => (
                  <span key={i} className={cn("h-1.5 w-3 rounded-sm transition-colors", i < srsBox ? "bg-amber-500" : "bg-muted-foreground/20")} />
                ))}
              </span>
            </span>
            {mastery.dueLabel && <p className="mt-0.5 text-[11px] font-semibold text-muted-foreground">{mastery.dueLabel}</p>}
          </div>
        </div>
      )}

      <LookupMeaningFooter
        hit={hit}
        effectiveMeaning={effectiveMeaning}
        bookId={bookId}
        starredCount={starredCount}
        onSelectWord={onSelectWord}
        onOpenUniversalDict={onOpenUniversalDict}
        onPracticeStarred={onPracticeStarred}
      />
    </div>
  );
}
