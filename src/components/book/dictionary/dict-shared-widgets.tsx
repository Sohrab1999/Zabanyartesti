"use client";

import { useState, type ReactNode } from "react";
import { BookmarkCheck, BookmarkPlus, Brain, Check, ChevronDown, NotebookPen } from "lucide-react";
import { useWordNoteRow } from "@/hooks/use-word-notes";
import { SRS_MAX_BOX } from "@/lib/srs-store";
import { cn, faNum } from "@/lib/utils";
import { getSrsMasteryMeta } from "../lookup/lookup-verb-and-srs-cards";
import { WordNoteSection } from "../lookup/word-note-section";

/** هایلایت کردن واژهٔ هدف (و پسوندهای سادهٔ آن) با تگ `<mark>` داخل جملات نمونه */
export function highlightTargetInSentence(sentence: string, headword: string): ReactNode {
  const clean = headword.trim();
  if (!clean || clean.length < 2) return sentence;
  const escaped = clean.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`(\\b${escaped}(?:s|es|ed|ing|d|er|est|ly)?\\b)`, "gi");
  const parts = sentence.split(re);
  if (parts.length === 1) return sentence;
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <mark key={i} className="rounded-sm bg-primary/18 px-0.5 font-bold text-primary">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

/** نمایش انسانی وضعیت لایتنر/تسلط به‌جای برچسب فنی `(SRS)` */
export function SrsMasteryBar({
  inSrs,
  srsBox,
  srsDueAt,
  onAddToReview,
  compact = false,
}: {
  inSrs: boolean;
  srsBox: number;
  srsDueAt?: number;
  onAddToReview: () => void;
  compact?: boolean;
}) {
  const mastery = getSrsMasteryMeta(srsBox, srsDueAt);
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/35 px-2.5 py-2">
      <button
        type="button"
        onClick={onAddToReview}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-md px-2.5 font-bold transition-colors active:scale-95",
          compact ? "min-h-8 text-[11px]" : "min-h-9 text-xs",
          inSrs
            ? "bg-emerald-500/12 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300"
            : "border border-border bg-card text-foreground hover:border-primary/40 hover:text-primary",
        )}
      >
        {inSrs ? <Check size={13} aria-hidden /> : <Brain size={13} aria-hidden />}
        <span>{inSrs ? "در صف مرور" : "افزودن به مرور"}</span>
      </button>
      <div className="text-left">
        <span className="flex items-center justify-end gap-1.5">
          <span className="text-[11px] font-bold text-muted-foreground tabular-nums">
            سطح مرور · {mastery.label} ({faNum(srsBox)}/{faNum(SRS_MAX_BOX)})
          </span>
          <span className="hidden items-center gap-0.5 sm:flex" aria-hidden>
            {Array.from({ length: SRS_MAX_BOX }).map((_, i) => (
              <span
                key={i}
                className={cn("h-1.5 w-2.5 rounded-sm", i < srsBox ? "bg-amber-500" : "bg-muted-foreground/20")}
              />
            ))}
          </span>
        </span>
        {mastery.dueLabel && (
          <p className="mt-0.5 text-[11px] font-semibold text-muted-foreground">{mastery.dueLabel}</p>
        )}
      </div>
    </div>
  );
}

/** دکمهٔ جمع‌شونده برای نمایش و ویرایش یادداشت شخصی کاربر در دیکشنری جامع و بازرس واژگان */
export function CollapsibleWordNote({
  bookId,
  word,
  pos,
}: {
  bookId: string;
  word: string;
  pos?: string;
}) {
  const [open, setOpen] = useState(false);
  const noteRow = useWordNoteRow(bookId, word);
  const hasNote = Boolean(noteRow?.note?.trim());

  return (
    <div className="border-t pt-2.5">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex min-h-9 w-full items-center justify-between gap-2 rounded-md border border-border/65 bg-muted/30 px-2.5 text-xs font-bold text-foreground/90 transition-colors hover:border-primary/35 hover:bg-primary/5"
      >
        <span className="flex items-center gap-1.5">
          <NotebookPen size={13} className="text-primary" aria-hidden />
          <span>یادداشت شخصی</span>
          {hasNote && (
            <span className="rounded bg-emerald-500/12 px-1.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              ذخیره‌شده
            </span>
          )}
        </span>
        <ChevronDown size={14} className={cn("text-muted-foreground transition-transform", open && "rotate-180")} aria-hidden />
      </button>
      {open && (
        <div className="mt-2.5">
          <WordNoteSection bookId={bookId} word={word} pos={pos} hideSentenceWidget />
        </div>
      )}
    </div>
  );
}

/** دکمهٔ کوچک ذخیرهٔ سریع جملهٔ نمونه داخل یادداشت شخصی واژه */
export function PinExampleButton({
  pinned,
  onClick,
}: {
  pinned: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={pinned ? "ذخیره شده در یادداشت" : "ذخیرهٔ جمله در یادداشت"}
      title={pinned ? "در یادداشت ذخیره شده" : "ذخیرهٔ این جمله در یادداشت"}
      className={cn(
        "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border transition-colors active:scale-95",
        pinned
          ? "border-emerald-500/40 bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
          : "border-border/60 bg-background/70 text-muted-foreground hover:border-primary/40 hover:text-primary",
      )}
    >
      {pinned ? <BookmarkCheck size={13} aria-hidden /> : <BookmarkPlus size={13} aria-hidden />}
    </button>
  );
}
