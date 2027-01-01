"use client";

import { AlertTriangle, BookOpen, Sparkles } from "lucide-react";
import type { CoreDictWord } from "@/data/dictionary-core";

interface LookupCoreMeaningCardProps {
  core: CoreDictWord;
}

/** کارت نمایش فوری معنی، سطح CEFR و مثال دوزبانه از لایهٔ هستهٔ آفلاین در پاپ‌آپ واژه */
export function LookupCoreMeaningCard({ core }: LookupCoreMeaningCardProps) {
  return (
    <div className="space-y-1.5 rounded-xl border border-primary/30 bg-primary/10 p-2.5" aria-label="معنی از لایهٔ هستهٔ آفلاین">
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <span className="inline-flex items-center gap-1 text-[11px] font-black text-primary">
          <BookOpen size={12} className="shrink-0" aria-hidden />
          <span>واژهٔ پرتکرار پایه</span>
          {core.topic && <span className="font-semibold text-primary/80">· {core.topic}</span>}
        </span>
        <span dir="ltr" className="font-en rounded-md bg-card px-1.5 py-0.5 text-[11px] font-black text-primary">
          {core.cefr}
        </span>
      </div>
      <p className="text-[14.5px] font-black leading-6 text-foreground">{core.meaningFa}</p>
      {core.definitionEn && (
        <p dir="ltr" className="font-en text-left text-[11.5px] leading-5 text-muted-foreground">
          {core.definitionEn}
        </p>
      )}
      {core.pattern && (
        <p className="flex items-center gap-1.5 text-[11px] font-semibold text-primary/90">
          <Sparkles size={11} className="shrink-0" aria-hidden />
          <span dir="ltr" className="font-en">{core.pattern}</span>
        </p>
      )}
      {core.commonMistakeFa && (
        <p className="flex items-start gap-1.5 rounded-lg bg-amber-500/10 px-2 py-1 text-[11px] leading-5 text-amber-800 dark:text-amber-200">
          <AlertTriangle size={12} className="mt-0.5 shrink-0" aria-hidden />
          <span>{core.commonMistakeFa}</span>
        </p>
      )}
    </div>
  );
}
