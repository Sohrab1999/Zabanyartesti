"use client";

import { useMemo, useState } from "react";
import { BookOpen, Printer } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useBook, useBookData } from "@/lib/book-context";
import { useCrossBookJumpEffect } from "@/lib/cross-book-jump";
import { resolveVocabJumpTarget } from "@/lib/cross-book-jump-resolvers";
import { useLearnedWords } from "@/lib/learned-store";
import { setPracticeIntent } from "@/lib/practice-intent";
import { cn } from "@/lib/utils";
import { updateVocabPrefs, useVocabPrefs } from "@/lib/vocab-prefs-store";
import type { ViewId } from "./app-header";
import { PrintFlashcards } from "./print-flashcards";
import { VocabCardGrid } from "./vocab-card-grid";
import { buildVocabPracticeIntent } from "./vocab/blind-recall-helpers";
import { LessonBatchDialog } from "./vocab/lesson-batch-dialog";
import { VoiceSpeedPopover } from "./vocab/voice-speed-popover";

export const MAIN_LESSONS_ONLY = -2;

export function resolveValidVocabLesson(
  candidate: number | undefined,
  lessons: readonly { lesson: number }[],
  hasReviewLesson: boolean,
): number | undefined {
  if (candidate === undefined) return undefined;
  if (candidate === MAIN_LESSONS_ONLY) return hasReviewLesson ? MAIN_LESSONS_ONLY : undefined;
  return lessons.some((l) => l.lesson === candidate) ? candidate : undefined;
}

export function VocabularyView({ onNavigate }: { onNavigate?: (v: ViewId) => void }) {
  const { bookId } = useBook();
  const data = useBookData();
  const prefs = useVocabPrefs();
  const { learned } = useLearnedWords();
  const hasReviewLesson = data.vocab.lessons.some((l) => l.lesson === 0);
  const [scopedBook, setScopedBook] = useState<string | null>(bookId);
  const [jumpTarget, setJumpTarget] = useState<{ word: string; nonce: number } | null>(null);
  const [printOpen, setPrintOpen] = useState(false);

  if (scopedBook !== bookId) { setScopedBook(bookId); setJumpTarget(null); setPrintOpen(false); }

  const setLesson = (next: number | undefined) => {
    updateVocabPrefs({ lesson: next === undefined ? null : next });
  };

  useCrossBookJumpEffect(bookId, "vocab", (intent) => {
    const resolved = resolveVocabJumpTarget(data.vocab.all, data.vocab.lessons, intent);
    if (resolved.lesson !== undefined) updateVocabPrefs({ lesson: resolved.lesson });
    if (resolved.matchedWord) setJumpTarget({ word: resolved.matchedWord, nonce: intent.nonce });
  });

  const lessonCandidate = prefs.lesson === null ? undefined : prefs.lesson;
  const lesson = useMemo(
    () => resolveValidVocabLesson(lessonCandidate, data.vocab.lessons, hasReviewLesson),
    [lessonCandidate, data.vocab.lessons, hasReviewLesson],
  );

  const words = useMemo(
    () =>
      lesson === undefined
        ? data.vocab.all
        : lesson === MAIN_LESSONS_ONLY
          ? data.vocab.lessons.filter((l) => l.lesson > 0).flatMap((l) => data.vocab.ofLesson(l.lesson))
          : data.vocab.ofLesson(lesson),
    [data.vocab, lesson],
  );

  const scopeLabel =
    lesson === undefined
      ? "همهٔ واژگان کتاب"
      : lesson === MAIN_LESSONS_ONLY
        ? "درس‌های اصلی"
        : data.vocab.lessons.find((l) => l.lesson === lesson)?.label ?? `درس ${lesson.toLocaleString("fa-IR")}`;

  const wordKeys = useMemo(() => words.map((w) => w.word), [words]);
  const scopeLearnedCount = useMemo(() => words.reduce((acc, w) => acc + (learned.has(w.word) ? 1 : 0), 0), [words, learned]);

  return (
    <div className="space-y-3.5 sm:space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <h1 className="flex items-center gap-2 text-lg font-black sm:text-xl">
            <BookOpen size={20} className="text-primary" aria-hidden />
            واژگان کلیدی و تکمیلی
          </h1>
          <p className="mt-0.5 text-[11.5px] text-muted-foreground sm:mt-1 sm:text-xs">
            <span className="tabular-nums">{data.stats.words.toLocaleString("fa-IR")}</span> واژه از کل کتاب — روی کارت بزن تا معنی و مثال را ببینی، و با دکمهٔ تیک (✓) واژه‌های یادگرفته را ثبت کن.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            className="min-h-10 gap-1.5 text-xs font-bold"
            onClick={() => (words.length ? setPrintOpen(true) : toast.error("واژه‌ای برای چاپ در این محدوده نیست"))}
          >
            <Printer size={15} aria-hidden /> چاپ فلش‌کارت
          </Button>
          <LessonBatchDialog scopeLabel={scopeLabel} words={wordKeys} learnedCount={scopeLearnedCount} />
          <VoiceSpeedPopover />
        </div>
      </div>

      <div
        role="tablist"
        aria-label="فیلتر درس‌های واژگان"
        className="-mx-3 flex gap-1.5 overflow-x-auto px-3 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden snap-x sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
      >
        <FilterChip active={lesson === undefined} onClick={() => setLesson(undefined)} label={`همه واژگان (${data.vocab.all.length.toLocaleString("fa-IR")})`} />
        {hasReviewLesson && (
          <FilterChip active={lesson === MAIN_LESSONS_ONLY} onClick={() => setLesson(MAIN_LESSONS_ONLY)} label="فقط درس‌های اصلی" />
        )}
        {data.vocab.lessons.map((l) => (
          <FilterChip key={l.lesson} active={lesson === l.lesson} onClick={() => setLesson(l.lesson)} label={l.label} />
        ))}
      </div>

      <VocabCardGrid
        words={words}
        jumpTarget={jumpTarget}
        showLessonBadge={lesson === undefined || lesson === MAIN_LESSONS_ONLY}
        onPracticeStarred={onNavigate ? () => {
          setPracticeIntent(buildVocabPracticeIntent({ starredOnly: true }, undefined));
          onNavigate("flashcards");
        } : undefined}
        onPracticeFlashcards={onNavigate ? (opts) => {
          setPracticeIntent(buildVocabPracticeIntent(opts, lesson));
          onNavigate("flashcards");
        } : undefined}
      />
      {printOpen && <PrintFlashcards entries={words} scopeLabel={scopeLabel} onClose={() => setPrintOpen(false)} />}
    </div>
  );
}

function FilterChip({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button" role="tab" aria-selected={active} onClick={onClick}
      className={cn(
        "min-h-10 shrink-0 snap-start whitespace-nowrap rounded-lg border px-3.5 text-xs font-bold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 active:scale-95 sm:min-h-9",
        active ? "border-primary bg-primary text-primary-foreground shadow-xs" : "bg-card/70 text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      {label}
    </button>
  );
}
