"use client";

import { ArrowUpLeft, BookOpen } from "lucide-react";
import type { CrossBookHit } from "@/lib/cross-book-vocab";
import { cn } from "@/lib/utils";
import { sameNormalizedWord } from "@/lib/word-morphology";

/** یادداشت نقش منبع — فقط وقتی معنی فارسی نداریم یا از جدول فعل است */
function kindNote(hit: CrossBookHit): string | null {
  if (hit.kind === "verb") return "جدول افعال بی‌قاعده";
  if (hit.kind === "dict") return "دیکشنری کتاب";
  return null;
}

interface CrossBookHitItemProps {
  hit: CrossBookHit;
  norm: string;
  closest: boolean;
  onJump: (hit: CrossBookHit) => void;
}

/**
 * آیتم نمایشی نتیجهٔ بین‌کتابی در بخش «معنی در کتاب‌های دیگر» (فاز ۱-۱ یکپارچه‌سازی ریشه‌یابی).
 */
export function CrossBookHitItem({ hit: h, norm, closest, onJump }: CrossBookHitItemProps) {
  const wordDiffers = !sameNormalizedWord(h.word, norm);
  const note = kindNote(h);

  return (
    <li
      className={cn(
        "rounded-xl border border-border/75 bg-card p-2.5 shadow-2xs transition-colors",
        closest && "border-primary/45 ring-1 ring-primary/25",
      )}
    >
      <div className="flex items-center gap-1.5">
        <BookOpen size={13} className="shrink-0 text-primary" aria-hidden />
        <span className="min-w-0 flex-1 truncate text-[12px] font-black text-foreground" title={h.bookTitle}>
          {h.bookTitle}
        </span>
        {closest && (
          <span className="shrink-0 rounded-md bg-primary px-1.5 py-0.5 text-[11px] font-bold text-primary-foreground">
            نزدیک‌ترین پایه
          </span>
        )}
        {h.lessonLabel && (
          <span className="shrink-0 rounded-md bg-primary/10 px-1.5 py-0.5 text-[11px] font-bold text-primary">
            {h.lessonLabel}
          </span>
        )}
      </div>

      <p className="mt-1 flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
        <span className="truncate">{h.gradeLabel}</span>
        {note && (
          <>
            <span aria-hidden>·</span>
            <span className="shrink-0">{note}</span>
          </>
        )}
      </p>

      {wordDiffers && (
        <div className="mt-1.5 flex items-center gap-1.5">
          <span className="text-[11px] font-semibold text-muted-foreground">شکل پایه:</span>
          <span dir="ltr" className="font-en text-[13px] font-black leading-5 text-foreground">
            {h.word}
          </span>
        </div>
      )}

      {(h.meaning || h.pos || h.phonetic) && (
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
          {h.pos && (
            <span dir="ltr" className="font-en shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-bold text-muted-foreground">
              {h.pos}
            </span>
          )}
          {h.phonetic && (
            <span dir="ltr" className="font-en shrink-0 text-[11px] text-muted-foreground">
              {h.phonetic}
            </span>
          )}
          {h.meaning && <span className="text-[13.5px] font-black leading-6 text-foreground">{h.meaning}</span>}
        </div>
      )}

      {h.definition && (
        <p
          dir="ltr"
          className={cn(
            "font-en mt-1.5 rounded-lg px-2 py-1 text-left leading-5",
            h.meaning
              ? "bg-muted/50 text-[11.5px] text-muted-foreground"
              : "bg-muted/40 text-[12px] text-foreground/90",
          )}
        >
          {h.definition}
        </p>
      )}

      <button
        type="button"
        onClick={() => onJump(h)}
        className={cn(
          "mt-2 inline-flex min-h-10 sm:min-h-8 items-center gap-1 rounded-lg border border-primary/35 bg-primary/5 px-2.5 text-[11px] font-black text-primary",
          "transition-colors hover:bg-primary/15 active:scale-[0.98]",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
        )}
        aria-label={`رفتن به ${h.bookTitle}${h.lessonLabel ? ` — ${h.lessonLabel}` : ""}`}
      >
        <ArrowUpLeft size={12} aria-hidden />
        رفتن به منبع
      </button>
    </li>
  );
}
