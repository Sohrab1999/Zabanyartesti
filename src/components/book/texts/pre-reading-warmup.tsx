"use client";

import { useSyncExternalStore } from "react";
import { BookOpenCheck, Check, ChevronDown, ChevronUp, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import type { VocabEntry } from "@/data/types";
import { SpeakButton } from "../speak-button";
import type { ReaderThemeTokens } from "./story-media";
import {
  readWarmupRecord,
  saveWarmupRecord,
  subscribeWarmupStore,
  type WarmupStatus,
} from "./warmup-store";

interface PreReadingWarmupProps {
  readingId: string;
  words: readonly VocabEntry[];
  tokens: ReaderThemeTokens;
}

const EMPTY_SNAPSHOT = { collapsed: true, statuses: {} as Record<string, WarmupStatus> };

export function PreReadingWarmup({ readingId, words, tokens }: PreReadingWarmupProps) {
  const record = useSyncExternalStore(
    subscribeWarmupStore,
    () => readWarmupRecord(readingId),
    () => EMPTY_SNAPSHOT,
  );

  if (words.length === 0) return null;

  let knownCount = 0;
  let reviewCount = 0;
  for (const w of words) {
    const st = record.statuses[w.word.toLowerCase()];
    if (st === "known") knownCount += 1;
    else if (st === "review") reviewCount += 1;
  }
  const doneCount = knownCount + reviewCount;
  const allDone = doneCount === words.length;

  const setStatus = (word: string, next: WarmupStatus) => {
    const key = word.toLowerCase();
    const updatedStatuses = { ...record.statuses };
    if (updatedStatuses[key] === next) delete updatedStatuses[key];
    else updatedStatuses[key] = next;
    saveWarmupRecord(readingId, { ...record, statuses: updatedStatuses });
  };

  const toggleCollapsed = () => {
    saveWarmupRecord(readingId, { ...record, collapsed: !record.collapsed });
  };

  const resetAll = () => {
    saveWarmupRecord(readingId, { collapsed: false, statuses: {} });
  };

  return (
    <section
      aria-label="پیش‌خوانی ۳۰ ثانیه‌ای واژگان کلیدی"
      className={cn("overflow-hidden rounded-xl border transition-colors", tokens.divider, tokens.subtlePanel)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
        <button
          type="button"
          onClick={toggleCollapsed}
          aria-expanded={!record.collapsed}
          className="flex min-h-8 flex-1 items-center justify-between gap-2 text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
        >
          <span className="flex flex-wrap items-center gap-2">
            <BookOpenCheck size={16} className={cn("shrink-0", tokens.accentText)} aria-hidden />
            <span className={cn("text-[13px] font-black", tokens.proseText)}>پیش‌خوانی ۳۰ ثانیه‌ای</span>
            <span className={cn("text-[11.5px] font-semibold tabular-nums", tokens.mutedText)}>
              {allDone
                ? `تکمیل شد (${faNum(knownCount)} بلدم · ${faNum(reviewCount)} مرور)`
                : `${faNum(doneCount)} از ${faNum(words.length)} واژه بررسی شده`}
            </span>
          </span>
          <span className={cn("inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[11.5px] font-bold", tokens.accentText)}>
            {record.collapsed ? "باز کردن" : "بستن"}
            {record.collapsed ? <ChevronDown size={15} aria-hidden /> : <ChevronUp size={15} aria-hidden />}
          </span>
        </button>

        {allDone && !record.collapsed && (
          <button
            type="button"
            onClick={resetAll}
            className={cn("inline-flex min-h-8 items-center gap-1 rounded-md px-2 text-[11px] font-bold transition-colors hover:bg-current/5", tokens.mutedText)}
          >
            <RotateCcw size={12} aria-hidden /> مرور مجدد
          </button>
        )}
      </div>

      {!record.collapsed && (
        <div className={cn("border-t px-4 py-3.5", tokens.divider)}>
          <p className={cn("mb-3 text-[12px] leading-6", tokens.mutedText)}>
            قبل از شروع متن، سریع نگاهی به این واژگان کلیدی بینداز و مشخص کن کدام‌ها را بلدی.
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {words.map((entry) => {
              const key = entry.word.toLowerCase();
              const status = record.statuses[key];
              const shortMeaning = entry.meaning.split(/[,،؛;]/)[0]?.trim() || entry.meaning;
              return (
                <div
                  key={entry.word}
                  className={cn(
                    "flex flex-col justify-between gap-2.5 rounded-xl border p-3 transition-colors",
                    tokens.surface,
                    status === "known" && "border-emerald-600/50",
                    status === "review" && "border-amber-500/60",
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1 text-right">
                      <p dir="ltr" className={cn("font-en truncate text-left text-[15px] font-black", tokens.proseText)}>
                        {entry.word}
                      </p>
                      <p className={cn("mt-0.5 line-clamp-1 text-[12px] font-medium", tokens.mutedText)}>
                        {shortMeaning}
                      </p>
                    </div>
                    <SpeakButton text={entry.word} />
                  </div>

                  <div className="grid grid-cols-2 gap-1.5" role="group" aria-label={`وضعیت واژه ${entry.word}`}>
                    <button
                      type="button"
                      onClick={() => setStatus(entry.word, "known")}
                      aria-pressed={status === "known"}
                      className={cn(
                        "inline-flex min-h-9 items-center justify-center gap-1 rounded-lg border px-2 text-[11.5px] font-bold transition-colors sm:min-h-8",
                        status === "known"
                          ? "border-emerald-600 bg-emerald-600 text-white"
                          : cn(tokens.divider, tokens.mutedText, "hover:bg-current/5"),
                      )}
                    >
                      <Check size={12} aria-hidden /> بلدم
                    </button>
                    <button
                      type="button"
                      onClick={() => setStatus(entry.word, "review")}
                      aria-pressed={status === "review"}
                      className={cn(
                        "inline-flex min-h-9 items-center justify-center gap-1 rounded-lg border px-2 text-[11.5px] font-bold transition-colors sm:min-h-8",
                        status === "review"
                          ? "border-amber-600 bg-amber-600 text-white"
                          : cn(tokens.divider, tokens.mutedText, "hover:bg-current/5"),
                      )}
                    >
                      <RotateCcw size={11} aria-hidden /> مرور می‌خوام
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
