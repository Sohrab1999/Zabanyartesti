"use client";

import { Brain, Check } from "lucide-react";
import { isSameMinedSentence } from "@/lib/dictionary/sentence-mining";
import { seedReviewWithSentence, useSRSData } from "@/lib/srs-store";
import { cn } from "@/lib/utils";

interface MineSentenceButtonProps {
  headword: string;
  en: string;
  fa?: string;
  compact?: boolean;
}

/** دکمهٔ تک‌کلیکی «مرور با این جمله» (Sentence Mining → SRS) برای ارسال مثال واقعی به صف مرور روزانه */
export function MineSentenceButton({ headword, en, fa, compact = false }: MineSentenceButtonProps) {
  const srsMap = useSRSData();
  const key = headword.trim();
  const savedContext = key ? (srsMap[key]?.contextEn ?? srsMap[key.toLowerCase()]?.contextEn) : undefined;
  const mined = Boolean(key && isSameMinedSentence(savedContext, en));

  return (
    <button
      type="button"
      aria-pressed={mined}
      title={mined ? "این جمله در کارت مرور روزانه ثبت شده است" : "افزودن این جمله با جای‌خالی روی واژهٔ هدف به مرور روزانه"}
      onClick={(e) => {
        e.stopPropagation();
        seedReviewWithSentence(headword, en, fa);
      }}
      className={cn(
        "inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md border font-bold transition-colors active:scale-95",
        compact ? "h-8 px-2 text-[11px]" : "min-h-7 px-2 text-[11px]",
        mined
          ? "border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:border-emerald-400/35 dark:text-emerald-300"
          : "border-border/70 bg-card text-muted-foreground hover:border-primary/40 hover:text-primary",
      )}
    >
      {mined ? <Check size={12} aria-hidden /> : <Brain size={12} aria-hidden />}
      <span>{mined ? "در صف مرور" : "مرور با این جمله"}</span>
    </button>
  );
}
