"use client";

import { Layers, Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import { useStarredWords } from "@/lib/star-store";
import { normalizeWord } from "@/lib/word-morphology";
import type { VocabEntry } from "@/data/types";
import type { ViewId } from "../shell/nav-config";
import { SpeakButton } from "../speak-button";
import type { PassageVocabResult } from "./passage-vocab";

interface PassageGlossaryPanelProps {
  result: PassageVocabResult;
  onClose: () => void;
  onNavigate?: (view: ViewId) => void;
}

function GlossaryRow({
  entry,
  starred,
  onToggleStar,
}: {
  entry: VocabEntry;
  starred: boolean;
  onToggleStar: () => void;
}) {
  return (
    <li className="flex items-center justify-between gap-2 rounded-lg border bg-card px-3 py-2">
      <div className="min-w-0 flex-1 space-y-0.5">
        <div className="flex flex-wrap items-center gap-1.5" dir="ltr">
          <span className="font-en text-[13.5px] font-black text-foreground">{entry.word}</span>
          {entry.pos && (
            <span className="text-[11px] font-semibold text-muted-foreground">({entry.pos})</span>
          )}
          {entry.phonetic && (
            <span className="font-en text-[11px] text-muted-foreground">{entry.phonetic}</span>
          )}
        </div>
        <p className="truncate text-xs text-muted-foreground">{entry.meaning}</p>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <SpeakButton text={entry.word} />
        <button
          type="button"
          onClick={onToggleStar}
          aria-pressed={starred}
          aria-label={starred ? `حذف ${entry.word} از ستاره‌دارها` : `افزودن ${entry.word} به ستاره‌دارها`}
          title={starred ? "حذف از واژگان ستاره‌دار" : "افزودن به واژگان ستاره‌دار"}
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
            starred
              ? "border-amber-500/40 bg-amber-500/15 text-amber-600 dark:text-amber-400"
              : "border-transparent bg-muted/50 text-muted-foreground hover:text-foreground",
          )}
        >
          <Star size={14} className={starred ? "fill-current" : undefined} />
        </button>
      </div>
    </li>
  );
}

export function PassageGlossaryPanel({
  result,
  onClose,
  onNavigate,
}: PassageGlossaryPanelProps) {
  const { has, toggle } = useStarredWords();

  if (result.totalMatchedCount === 0) return null;

  return (
    <section
      aria-label="واژگان هدف این متن"
      className="space-y-3 rounded-xl border border-primary/25 bg-muted/25 p-3.5 lg:p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-2.5">
        <div className="flex flex-wrap items-center gap-2 text-xs font-black text-foreground tabular-nums">
          <span>واژگان هدف این متن</span>
          <span aria-hidden="true" className="text-muted-foreground">·</span>
          <span className="font-semibold text-primary">
            {faNum(result.lessonVocabMatches.length)} واژهٔ همین درس
          </span>
          {result.otherBookVocabMatches.length > 0 && (
            <>
              <span aria-hidden="true" className="text-muted-foreground">·</span>
              <span className="font-semibold text-muted-foreground">
                {faNum(result.otherBookVocabMatches.length)} واژه از سایر دروس
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {onNavigate && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onNavigate("flashcards")}
              className="h-8 gap-1.5 whitespace-nowrap text-[11px] font-bold"
            >
              <Layers size={13} /> تمرین در فلش‌کارت
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClose}
            aria-label="بستن فهرست واژگان متن"
            className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
          >
            <X size={15} />
          </Button>
        </div>
      </div>

      {result.lessonVocabMatches.length > 0 && (
        <div className="space-y-2">
          <p className="text-[11px] font-bold text-muted-foreground">واژگان همین درس</p>
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {result.lessonVocabMatches.map((entry) => {
              const key = normalizeWord(entry.word);
              return (
                <GlossaryRow
                  key={`lesson:${key}`}
                  entry={entry}
                  starred={has(key)}
                  onToggleStar={() => toggle(key)}
                />
              );
            })}
          </ul>
        </div>
      )}

      {result.otherBookVocabMatches.length > 0 && (
        <div className="space-y-2">
          <p className="text-[11px] font-bold text-muted-foreground">سایر واژگان کتاب در این متن</p>
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {result.otherBookVocabMatches.map((entry) => {
              const key = normalizeWord(entry.word);
              return (
                <GlossaryRow
                  key={`other:${key}`}
                  entry={entry}
                  starred={has(key)}
                  onToggleStar={() => toggle(key)}
                />
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
