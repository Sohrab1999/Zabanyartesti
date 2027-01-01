"use client";

/**
 * آکاردئون تنبل «در جملات واقعی و کتاب‌های دیگر» برای بازرس واژه در دسکتاپ و موبایل (فاز ۴-۱).
 * به‌صورت پیش‌فرض بسته است تا هیچ بار اضافه‌ای روی رندر اولیهٔ لیست واژگان ایجاد نکند
 * و فقط پس از باز شدن کاربر، `WordContextSection` و `CrossBookSection` را مانت می‌کند.
 */

import { useState } from "react";
import { BookOpenText, ChevronDown, ChevronUp, Globe2 } from "lucide-react";
import { useBook } from "@/lib/book-context";
import { cn } from "@/lib/utils";
import { cleanHeadword } from "@/lib/word-clean";
import { normalizeWord } from "@/lib/word-morphology";
import { CrossBookSection } from "../cross-book-section";
import { ContextualClozePanel } from "../lookup/contextual-cloze-panel";
import { WordContextSection } from "../word-context-section";

export interface WordCrossContextAccordionProps {
  word: string;
  compactScroll?: boolean;
  onAfterJump?: () => void;
}

const NOOP = () => {};

export function WordCrossContextAccordion({
  word,
  compactScroll = false,
  onAfterJump,
}: WordCrossContextAccordionProps) {
  const { bookId } = useBook();
  const clean = cleanHeadword(word) || word;
  const norm = normalizeWord(clean);
  const [toggleState, setToggleState] = useState<{ norm: string; open: boolean }>({
    norm,
    open: false,
  });

  if (!bookId || !norm) return null;

  const isOpen = toggleState.norm === norm && toggleState.open;
  const handleToggle = () => setToggleState({ norm, open: !isOpen });

  return (
    <section
      aria-label="جملات واقعی و حضور در کتاب‌های دیگر"
      className="rounded-xl border border-primary/25 bg-card/80 transition-colors"
    >
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={isOpen}
        className="flex min-h-11 w-full items-center justify-between gap-2 px-3 py-2 text-right transition-colors hover:bg-primary/5"
      >
        <span className="flex min-w-0 items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <BookOpenText size={14} aria-hidden />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[12px] font-black text-foreground">
              در جملات واقعی و کتاب‌های دیگر
            </span>
            <span className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
              <Globe2 size={11} className="shrink-0 text-primary/80" aria-hidden />
              <span className="truncate">جمله‌های صوت‌دار + پایه‌های همسایه</span>
            </span>
          </span>
        </span>
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-border/60 bg-background/80 text-muted-foreground">
          {isOpen ? <ChevronUp size={14} aria-hidden /> : <ChevronDown size={14} aria-hidden />}
        </span>
      </button>

      {isOpen && (
        <div
          className={cn(
            "border-t border-primary/15 px-2.5 pb-3 pt-1",
            compactScroll && "max-h-[320px] overflow-y-auto overscroll-contain",
          )}
        >
          <WordContextSection
            key={`insp-ctx-${bookId}-${norm}`}
            norm={norm}
            allowWave2={false}
            onClose={onAfterJump}
          />
          <ContextualClozePanel key={`insp-cloze-${bookId}-${norm}`} norm={norm} />
          <CrossBookSection
            key={`insp-xb-${bookId}-${norm}`}
            norm={norm}
            onClose={onAfterJump ?? NOOP}
          />
        </div>
      )}
    </section>
  );
}
