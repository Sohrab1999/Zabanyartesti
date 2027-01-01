"use client";

import { Eye, EyeOff, Highlighter } from "lucide-react";
import { BOOKS } from "@/data/books/registry";
import { updateExampleStudyPrefs, useExampleStudyPrefs } from "@/lib/dictionary/example-study-prefs";
import type { DictSense } from "@/lib/dictionary/types";
import { cn } from "@/lib/utils";
import type { ContextSentence } from "@/lib/word-in-context";
import { InteractiveExampleRow } from "./interactive-example-row";
import { CountabilityBadge, GrammarPatternChip, PedagogicalTipsBox, RegisterBadge } from "./pedagogical-badges";

interface DictSenseListProps {
  headword: string;
  senses: DictSense[];
  isPinned: (sentence: ContextSentence) => boolean;
  onPinSentence: (sentence: ContextSentence) => void;
  onSelectWord?: (word: string) => void;
}

const toPinTarget = (headword: string, en: string, fa?: string): ContextSentence =>
  ({
    bookId: BOOKS[0].id,
    bookTitle: "",
    refKind: "reading",
    refId: "dict",
    sentIdx: 0,
    en,
    fa: fa ?? "",
    spanStart: 0,
    spanEnd: 0,
    paragraphEn: en,
    source: { lessonLabel: null },
    _w: headword,
  }) as unknown as ContextSentence;

/** نمایش مرتب‌شدهٔ معانی چندگانه همراه با شمارش‌پذیری، لحن، الگوی گرامری، نکات فارسی و مثال‌های تعاملی دوزبانه */
export function DictSenseList({ headword, senses, isPinned, onPinSentence, onSelectWord }: DictSenseListProps) {
  const isPolysemous = senses.length > 1;
  const hasAnyExample = senses.some((s) => s.examples.length > 0);
  const studyPrefs = useExampleStudyPrefs();

  return (
    <div className="border-t">
      {hasAnyExample && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 py-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              aria-pressed={studyPrefs.recallBlur}
              onClick={() => updateExampleStudyPrefs({ recallBlur: !studyPrefs.recallBlur })}
              className={cn(
                "inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 text-[11.5px] font-bold transition-colors sm:min-h-8",
                studyPrefs.recallBlur
                  ? "border-primary/45 bg-primary/12 text-primary"
                  : "border-border/70 bg-muted/30 text-muted-foreground hover:text-foreground",
              )}
            >
              {studyPrefs.recallBlur ? <EyeOff size={13} aria-hidden /> : <Eye size={13} aria-hidden />}
              <span>تمرین درک جمله</span>
            </button>
            <button
              type="button"
              aria-pressed={studyPrefs.parallelFocus}
              onClick={() => updateExampleStudyPrefs({ parallelFocus: !studyPrefs.parallelFocus })}
              className={cn(
                "inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 text-[11.5px] font-bold transition-colors sm:min-h-8",
                studyPrefs.parallelFocus
                  ? "border-amber-500/45 bg-amber-500/12 text-amber-800 dark:text-amber-200"
                  : "border-border/70 bg-muted/30 text-muted-foreground hover:text-foreground",
              )}
            >
              <Highlighter size={13} aria-hidden />
              <span>هایلایت متناظر</span>
            </button>
          </div>
          <span className="text-[11px] text-muted-foreground">روی هر کلمهٔ داخل مثال بزنید تا معنی سریع آن را ببینید</span>
        </div>
      )}

      <div className="divide-y">
        {senses.map((sense, idx) => {
          const showNatural = Boolean(sense.naturalFa && sense.naturalFa !== sense.meaningFa);
          const focusMeanings = [sense.meaningFa, sense.naturalFa];
          return (
            <div key={`${sense.pos}-${idx}`} className="space-y-2 py-3 first:pt-3 last:pb-0">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {isPolysemous && (
                      <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-primary/10 px-1 text-[11px] font-bold text-primary tabular-nums">
                        {(idx + 1).toLocaleString("fa-IR")}
                      </span>
                    )}
                    <span className="text-sm font-bold text-foreground">{sense.meaningFa}</span>
                    {sense.countability && <CountabilityBadge countability={sense.countability} />}
                    {sense.register && <RegisterBadge register={sense.register} />}
                  </div>
                  {showNatural && (
                    <p className="text-[11.5px] text-muted-foreground">
                      معادل رایج: <span className="font-semibold text-foreground/90">{sense.naturalFa}</span>
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {sense.contextHintFa && (
                    <span className="text-[11px] font-medium text-muted-foreground">{sense.contextHintFa}</span>
                  )}
                  <span dir="ltr" className="font-en text-xs font-semibold italic text-muted-foreground">
                    {sense.pos || "word"}
                  </span>
                </div>
              </div>

              {sense.pattern && <GrammarPatternChip pattern={sense.pattern} />}

              {sense.definitionEn && (
                <p dir="ltr" className="font-en max-w-[68ch] text-[13px] leading-relaxed text-muted-foreground">
                  {sense.definitionEn}
                </p>
              )}

              <PedagogicalTipsBox usageNoteFa={sense.usageNoteFa} commonMistakeFa={sense.commonMistakeFa} />

              {sense.examples.length > 0 && (
                <div className="max-w-[68ch] space-y-2.5 border-r-2 border-primary/25 pr-2.5">
                  {sense.examples.map((ex, i) => (
                    <InteractiveExampleRow
                      key={`${headword}-${idx}-${i}-${ex.en}`}
                      headword={headword}
                      en={ex.en}
                      fa={ex.fa}
                      sourceLabel={ex.sourceLabel}
                      focusMeanings={focusMeanings}
                      recallBlur={studyPrefs.recallBlur}
                      parallelFocus={studyPrefs.parallelFocus}
                      pinned={isPinned(toPinTarget(headword, ex.en, ex.fa))}
                      onPin={(resolvedFa) => onPinSentence(toPinTarget(headword, ex.en, resolvedFa))}
                      onSelectWord={onSelectWord}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
