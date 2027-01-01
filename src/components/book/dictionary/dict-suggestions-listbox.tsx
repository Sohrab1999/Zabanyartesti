"use client";

import { cn } from "@/lib/utils";
import type { DictSuggestionEntryKind, DictSuggestionItem } from "@/lib/dictionary/types";

interface DictSuggestionsListboxProps {
  id: string;
  suggestions: readonly DictSuggestionItem[];
  activeIndex: number;
  onSelect: (headword: string) => void;
}

const ENTRY_KIND_BADGE: Record<DictSuggestionEntryKind, { label: string; cls: string }> = {
  word: {
    label: "واژه",
    cls: "border-primary/25 bg-primary/8 text-primary",
  },
  phrase: {
    label: "عبارت",
    cls: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  },
  collocation: {
    label: "هم‌آیند",
    cls: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
};

/** لیست پیشنهادهای زندهٔ دیکشنری با نشانه‌گذاری کامل WAI-ARIA، سطح CEFR، نوع مدخل و استاندارد Zero-Pill */
export function DictSuggestionsListbox({ id, suggestions, activeIndex, onSelect }: DictSuggestionsListboxProps) {
  return (
    <div id={id} role="listbox" className="absolute z-30 mt-1 max-h-72 w-full divide-y overflow-y-auto rounded-xl border bg-popover shadow-lg">
      {suggestions.map((s, idx) => {
        const showKind = s.entryKind && (s.matchKind === "persian" || s.entryKind !== "word");
        const kindBadge = showKind && s.entryKind ? ENTRY_KIND_BADGE[s.entryKind] : null;
        return (
          <button
            key={`${s.headword}-${s.matchKind}-${s.entryKind ?? "w"}`}
            id={`smart-dict-opt-${idx}`}
            type="button"
            role="option"
            aria-selected={idx === activeIndex}
            onClick={() => onSelect(s.headword)}
            className={cn(
              "flex min-h-11 w-full items-center justify-between gap-3 px-3.5 py-2.5 text-right transition-colors hover:bg-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/50",
              idx === activeIndex && "bg-accent/75 ring-1 ring-inset ring-primary/30",
            )}
          >
            <div className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
              {s.matchKind === "fuzzy" && <span className="shrink-0 text-[11px] font-bold text-amber-600 dark:text-amber-400">مشابه املایی ·</span>}
              {kindBadge && (
                <span className={cn("shrink-0 rounded-md border px-1.5 py-0.5 text-[11px] font-bold leading-none", kindBadge.cls)}>
                  {kindBadge.label}
                </span>
              )}
              {s.cefr && (
                <span dir="ltr" className="font-en shrink-0 rounded-md border border-border/75 bg-muted/60 px-1.5 py-0.5 text-[11px] font-extrabold leading-none text-foreground/85">
                  {s.cefr}
                </span>
              )}
              <span className="line-clamp-1 font-medium text-foreground">{s.meaningFa}</span>
            </div>
            <div dir="ltr" className="flex shrink-0 items-center gap-1.5 font-en">
              <span className="font-bold text-primary">{s.headword}</span>
              {s.pos && s.pos !== "colloc." && <span className="text-[11px] italic text-muted-foreground">({s.pos})</span>}
            </div>
          </button>
        );
      })}
    </div>
  );
}
