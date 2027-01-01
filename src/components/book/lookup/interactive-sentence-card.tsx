"use client";

/**
 * کارت تعاملی یکپارچهٔ جملات واقعی کتاب‌ها (`InteractiveSentenceCard` — فاز ۲-۱ و ۵-۱).
 * ترکیب استاندارد هایلایت واژه (`<mark>`)، پخش صوت (`SpeakButton`)، بازکردن پاراگراف کامل،
 * سنجاق به یادداشت شخصی و پرش به متن منبع با حداقل فونت ۱۱px فارسی و انضباط Zero-Pill.
 */

import { useState } from "react";
import { ArrowUpLeft, BookmarkCheck, BookmarkPlus, BookOpen, ChevronDown } from "lucide-react";
import { getBookMeta } from "@/data/books/registry";
import type { NavView } from "@/lib/nav-store";
import { cn } from "@/lib/utils";
import type { ContextRefKind, ContextSentence } from "@/lib/word-in-context";
import { SpeakButton } from "../speak-button";

export function resolveSentenceSourceView(refKind: ContextRefKind): NavView {
  if (refKind === "grammar") return "grammar";
  if (refKind === "quote") return "contents";
  return "texts";
}

function EnWithMark({
  en, start, end, className,
}: {
  en: string; start: number; end: number; className?: string;
}) {
  const validSpan = start >= 0 && end > start && end <= en.length;
  return (
    <p dir="ltr" className={cn("font-en text-left", className)}>
      {validSpan ? (
        <>
          {en.slice(0, start)}
          <mark className="rounded-sm bg-amber-300/70 px-0.5 text-inherit dark:bg-amber-500/40">
            {en.slice(start, end)}
          </mark>
          {en.slice(end)}
        </>
      ) : (
        en
      )}
    </p>
  );
}

export interface InteractiveSentenceCardProps {
  sentence: ContextSentence;
  closest?: boolean;
  pinned?: boolean;
  onOpenSource?: (sentence: ContextSentence) => void;
  onPinNote?: (sentence: ContextSentence) => void;
}

export function InteractiveSentenceCard({
  sentence: s, closest = false, pinned = false, onOpenSource, onPinNote,
}: InteractiveSentenceCardProps) {
  const [paraOpen, setParaOpen] = useState(false);
  const meta = getBookMeta(s.bookId);
  const isPara = s.level === "paragraph" && s.paraEn !== undefined && s.paraFa !== undefined;
  const paraOffset = s.paraSentenceStart ?? 0;

  return (
    <li
      className={cn(
        "rounded-xl border border-border/75 bg-card p-2.5 shadow-2xs transition-colors",
        closest && "border-primary/45 ring-1 ring-primary/25",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <EnWithMark
          en={s.en} start={s.spanStart} end={s.spanEnd}
          className="min-w-0 flex-1 text-[13px] font-medium leading-5.5 text-foreground"
        />
        <div className="shrink-0 pt-0.5">
          <SpeakButton text={s.en} />
        </div>
      </div>

      <div className="mt-1.5 border-t border-border/50 pt-1.5">
        {isPara && (
          <p className="mb-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-400">
            ترجمهٔ پاراگراف از کتاب
          </p>
        )}
        <p dir="rtl" className="text-[12px] leading-5.5 text-muted-foreground">{s.fa}</p>

        {isPara && (
          <>
            <button
              type="button"
              onClick={() => setParaOpen((v) => !v)}
              aria-expanded={paraOpen}
              aria-label={paraOpen ? "بستن پاراگراف کامل" : "نمایش پاراگراف کامل"}
              className="mt-1.5 flex min-h-10 sm:min-h-8 w-full items-center justify-center gap-1 rounded-lg border border-border/70 bg-muted/25 px-2.5 text-[11px] font-bold text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              <span>{paraOpen ? "بستن پاراگراف کامل" : "نمایش پاراگراف کامل"}</span>
              <ChevronDown size={13} className={cn("transition-transform", paraOpen && "rotate-180")} aria-hidden />
            </button>

            {paraOpen && (
              <div className="mt-1.5 rounded-lg border border-border/60 bg-muted/35 p-2.5" role="region" aria-label="پاراگراف کامل از کتاب">
                <EnWithMark
                  en={s.paraEn ?? ""} start={paraOffset + s.spanStart} end={paraOffset + s.spanEnd}
                  className="text-[12px] leading-5.5 text-foreground/90"
                />
                <p dir="rtl" className="mt-1.5 border-t border-border/50 pt-1.5 text-[11.5px] leading-5.5 text-muted-foreground">
                  {s.paraFa}
                </p>
              </div>
            )}
          </>
        )}
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5 border-t border-border/40 pt-1.5">
        <p
          className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1 text-[11px] font-semibold text-muted-foreground"
          title={`${s.bookId} · ${s.refKind} · ${s.refId}#${s.sentIdx}`}
        >
          <BookOpen size={12} className="shrink-0 text-primary" aria-hidden />
          <span className="max-w-[140px] truncate font-bold text-foreground/85" title={meta?.title}>
            {meta?.title ?? s.bookId}
          </span>
          {closest && (
            <span className="shrink-0 rounded-md bg-primary px-1.5 py-0.5 text-[11px] font-bold text-primary-foreground">
              نزدیک‌ترین پایه
            </span>
          )}
          {s.source.lessonLabel && (
            <span className="shrink-0 rounded-md bg-primary/10 px-1.5 py-0.5 text-[11px] font-bold text-primary">
              {s.source.lessonLabel}
            </span>
          )}
          <span className="shrink-0">{s.source.contentType}</span>
        </p>

        <div className="flex shrink-0 items-center gap-1.5">
          {onPinNote && (
            <button
              type="button"
              onClick={() => onPinNote(s)}
              aria-pressed={pinned}
              aria-label={pinned ? "سنجاق شده به یادداشت" : "سنجاق جمله به یادداشت شخصی"}
              className={cn(
                "inline-flex min-h-10 sm:min-h-8 shrink-0 items-center gap-1 rounded-lg border px-2.5 text-[11px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                pinned
                  ? "border-emerald-500/45 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                  : "border-border/75 bg-muted/30 text-muted-foreground hover:border-primary/40 hover:text-primary",
              )}
            >
              {pinned ? <BookmarkCheck size={12} aria-hidden /> : <BookmarkPlus size={12} aria-hidden />}
              <span>{pinned ? "سنجاق شد" : "سنجاق"}</span>
            </button>
          )}
          {onOpenSource && (
            <button
              type="button"
              onClick={() => onOpenSource(s)}
              aria-label={`باز کردن متن منبع در ${meta?.title ?? s.bookId}`}
              className="inline-flex min-h-10 sm:min-h-8 shrink-0 items-center gap-1 rounded-lg border border-primary/35 bg-primary/5 px-2.5 text-[11px] font-black text-primary transition-colors hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              <ArrowUpLeft size={12} aria-hidden />
              <span>باز کردن متن</span>
            </button>
          )}
        </div>
      </div>
    </li>
  );
}
