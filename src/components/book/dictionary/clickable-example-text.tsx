"use client";

import { useState } from "react";
import { Eye } from "lucide-react";
import { tokenizeExampleWords } from "@/lib/dictionary/parallel-focus";
import { cn } from "@/lib/utils";

interface ClickableExampleTextProps {
  headword: string;
  en: string;
  onSelectWord?: (word: string) => void;
  className?: string;
}

/** رندر تعاملی واژگان مثال انگلیسی با هایلایت واژهٔ هدف و کلیک زنجیره‌ای بدون برهم‌زدن فاصلهٔ علائم نگارشی */
export function ClickableExampleText({ headword, en, onSelectWord, className }: ClickableExampleTextProps) {
  const tokens = tokenizeExampleWords(en, headword);
  return (
    <span className={className}>
      {tokens.map((tok, idx) =>
        tok.isTarget ? (
          <mark key={idx} className="rounded-sm bg-primary/18 px-0.5 font-bold text-primary">
            {tok.text}
          </mark>
        ) : tok.lookupWord && onSelectWord ? (
          <button
            key={idx}
            type="button"
            onClick={() => onSelectWord(tok.lookupWord!)}
            className="inline cursor-pointer rounded-xs text-left underline decoration-transparent decoration-dotted underline-offset-4 transition-colors hover:bg-primary/10 hover:text-primary hover:decoration-primary/50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary/50"
          >
            {tok.text}
          </button>
        ) : (
          <span key={idx}>{tok.text}</span>
        ),
      )}
    </span>
  );
}

interface RecallableTranslationProps {
  fa: string;
  recallBlur: boolean;
  className?: string;
}

/** نمایش ترجمهٔ فارسی با پشتیبانی حالت تمرین درک جمله (محوسازی فعال و آشکارسازی با کلیک) */
export function RecallableTranslation({ fa, recallBlur, className }: RecallableTranslationProps) {
  const [revealed, setRevealed] = useState(false);
  if (!recallBlur || revealed) {
    return <p dir="rtl" className={cn("text-[11.5px] leading-5 text-foreground/75", className)}>{fa}</p>;
  }
  return (
    <button
      type="button"
      onClick={() => setRevealed(true)}
      aria-pressed={false}
      className={cn(
        "group flex min-h-8 w-full items-center justify-between gap-2 rounded-md border border-dashed border-border/70 bg-muted/25 px-2 py-1 text-right transition-colors hover:border-primary/40 hover:bg-primary/5",
        className,
      )}
    >
      <span className="line-clamp-1 select-none text-[11.5px] leading-5 text-muted-foreground blur-[5px] transition-all group-hover:blur-[3px]">
        {fa}
      </span>
      <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-bold text-primary">
        <Eye size={12} aria-hidden />
        <span>نمایش</span>
      </span>
    </button>
  );
}
