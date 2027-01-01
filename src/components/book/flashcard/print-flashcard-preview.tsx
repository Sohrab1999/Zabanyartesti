"use client";

import { useState } from "react";
import type { VocabEntry } from "@/data/types";
import { useOptionalBookData } from "@/lib/book-context";
import { resolveAnyExampleFa } from "@/lib/dictionary/example-translation-resolver";
import { cn } from "@/lib/utils";
import type { PrintLayoutMode } from "./print-brochure-helpers";
import { lessonChip } from "./print-template-builder";

interface PrintFlashcardPreviewProps {
  sample: VocabEntry;
  mode: PrintLayoutMode;
  includePhonetic: boolean;
  includeExample: boolean;
}

function FrontFace({ sample, includePhonetic }: { sample: VocabEntry; includePhonetic: boolean }) {
  return (
    <div className="flex min-h-[126px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card p-3 text-center">
      <div className="flex items-center gap-1.5">
        <span className="rounded-sm bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
          روی کارت · {lessonChip(sample)}
        </span>
      </div>
      <p dir="ltr" className="mt-2 font-sans text-lg font-extrabold text-foreground">
        {sample.word}
      </p>
      {includePhonetic && sample.phonetic && (
        <p dir="ltr" className="mt-0.5 font-sans text-[11px] font-semibold text-teal-600 dark:text-teal-400">
          {sample.phonetic}
        </p>
      )}
      <div className="mx-auto mt-2.5 w-14 border-t border-dashed border-border" />
    </div>
  );
}

function BackFace({ sample, includeExample, exampleFa }: { sample: VocabEntry; includeExample: boolean; exampleFa?: string }) {
  return (
    <div className="flex min-h-[126px] flex-col items-center justify-center rounded-xl border border-dashed border-primary/35 bg-primary/5 p-3 text-center">
      <span className="rounded-sm bg-primary/12 px-2 py-0.5 text-[11px] font-bold text-primary">
        پشت کارت (آینه‌ای)
      </span>
      <p dir="ltr" className="mt-1.5 font-sans text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
        {sample.word}
      </p>
      <p className="mt-1 text-xs font-bold leading-5 text-foreground">{sample.meaning}</p>
      {includeExample && sample.example && (
        <>
          <p dir="ltr" className="mt-1.5 font-sans text-[11px] italic leading-4 text-muted-foreground">
            {sample.example}
          </p>
          {exampleFa && <p dir="rtl" className="mt-1 text-[11px] leading-4 text-foreground/75">{exampleFa}</p>}
        </>
      )}
    </div>
  );
}

export function PrintFlashcardPreview({
  sample,
  mode,
  includePhonetic,
  includeExample,
}: PrintFlashcardPreviewProps) {
  const [mobileSide, setMobileSide] = useState<"front" | "back">("front");
  const bookData = useOptionalBookData();
  const exampleFa = includeExample && sample.example ? resolveAnyExampleFa(sample.example, bookData) : undefined;

  if (mode === "single") {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card p-3.5 text-center">
        <span className="inline-block rounded-sm bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
          برگه مطالعه یک‌رو · {lessonChip(sample)}
        </span>
        <p dir="ltr" className="mt-2 font-sans text-lg font-extrabold text-foreground">
          {sample.word}
        </p>
        {includePhonetic && sample.phonetic && (
          <p dir="ltr" className="mt-0.5 font-sans text-[11px] font-semibold text-teal-600 dark:text-teal-400">
            {sample.phonetic}
          </p>
        )}
        <div className="mx-auto my-2 w-16 border-t border-dashed border-border" />
        <p className="text-xs font-bold text-foreground">{sample.meaning}</p>
        {includeExample && sample.example && (
          <>
            <p dir="ltr" className="mt-1.5 font-sans text-[11px] italic text-muted-foreground">
              {sample.example}
            </p>
            {exampleFa && <p dir="rtl" className="mt-1 text-[11px] leading-4 text-foreground/75">{exampleFa}</p>}
          </>
        )}
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-2">
      <div className="grid grid-cols-2 gap-1.5 sm:hidden" role="group" aria-label="پیش‌نمایش روی و پشت کارت">
        <button
          type="button"
          aria-pressed={mobileSide === "front"}
          onClick={() => setMobileSide("front")}
          className={cn(
            "min-h-10 rounded-lg border text-xs font-bold transition-colors",
            mobileSide === "front" ? "border-primary bg-primary/12 text-primary" : "bg-card text-muted-foreground",
          )}
        >
          روی کارت
        </button>
        <button
          type="button"
          aria-pressed={mobileSide === "back"}
          onClick={() => setMobileSide("back")}
          className={cn(
            "min-h-10 rounded-lg border text-xs font-bold transition-colors",
            mobileSide === "back" ? "border-primary bg-primary/12 text-primary" : "bg-card text-muted-foreground",
          )}
        >
          پشت کارت
        </button>
      </div>

      <div className="sm:hidden">
        {mobileSide === "front" ? (
          <FrontFace sample={sample} includePhonetic={includePhonetic} />
        ) : (
          <BackFace sample={sample} includeExample={includeExample} exampleFa={exampleFa} />
        )}
      </div>

      <div className="hidden gap-2.5 sm:grid sm:grid-cols-2">
        <FrontFace sample={sample} includePhonetic={includePhonetic} />
        <BackFace sample={sample} includeExample={includeExample} exampleFa={exampleFa} />
      </div>
    </div>
  );
}
