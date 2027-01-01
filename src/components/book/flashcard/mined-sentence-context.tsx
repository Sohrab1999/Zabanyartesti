"use client";

import { Brain, Quote } from "lucide-react";
import { buildClozeContextParts } from "@/lib/dictionary/sentence-mining";
import { SpeakButton } from "../speak-button";

/** نمایش جملهٔ انتخابی زبان‌آموز روی کارت مرور به صورت جای‌خالی (Cloze) روی واژهٔ هدف */
export function MinedSentenceFrontCloze({
  contextEn,
  headword,
}: {
  contextEn: string;
  headword: string;
}) {
  const parts = buildClozeContextParts(contextEn, headword);
  return (
    <div
      className="w-full max-w-md rounded-md border border-primary/25 bg-primary/5 px-3 py-2 text-right"
      aria-label="جملهٔ تمرینی انتخابی شما با جای‌خالی"
    >
      <p className="mb-1 flex items-center justify-end gap-1 text-[11px] font-bold text-primary">
        <Brain size={12} aria-hidden />
        <span>در جملهٔ انتخابی شما</span>
      </p>
      <p dir="ltr" className="font-en line-clamp-2 text-left text-[12.5px] leading-6 text-foreground/95">
        {parts ? (
          <>
            {parts.before}
            <span
              className="mx-0.5 inline-block min-w-12 rounded-sm border-b-2 border-primary bg-primary/15 px-1.5 text-center font-black tracking-widest text-primary"
              aria-label="جای‌خالی واژهٔ هدف"
            >
              _____
            </span>
            {parts.after}
          </>
        ) : (
          contextEn
        )}
      </p>
    </div>
  );
}

/** نمایش کامل جملهٔ انتخابی زبان‌آموز در پشت کارت مرور با هایلایت واژهٔ هدف و ترجمهٔ فارسی */
export function MinedSentenceBackReveal({
  contextEn,
  contextFa,
  headword,
}: {
  contextEn: string;
  contextFa?: string;
  headword: string;
}) {
  const parts = buildClozeContextParts(contextEn, headword);
  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="mt-1 w-full max-w-md rounded-md border border-emerald-500/35 bg-background/90 px-3 py-2 shadow-2xs"
      aria-label="جملهٔ کامل انتخابی شما"
    >
      <div className="mb-1 flex items-center justify-between gap-2">
        <p className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
          <Quote size={11} aria-hidden />
          <span>جملهٔ انتخابی شما</span>
        </p>
        <SpeakButton text={contextEn} size="sm" label="پخش جملهٔ انتخابی" />
      </div>
      <p dir="ltr" className="font-en line-clamp-3 text-left text-[12.5px] leading-6 text-foreground/95">
        {parts ? (
          <>
            {parts.before}
            <mark className="rounded-sm bg-emerald-500/20 px-1 font-bold text-emerald-800 dark:bg-emerald-400/25 dark:text-emerald-200">
              {parts.target}
            </mark>
            {parts.after}
          </>
        ) : (
          contextEn
        )}
      </p>
      {contextFa && (
        <p dir="rtl" className="mt-1 border-t border-border/50 pt-1 text-right text-[11.5px] font-medium text-muted-foreground">
          {contextFa}
        </p>
      )}
    </div>
  );
}
