"use client";

import { ArrowLeft, Globe2, Library, Search } from "lucide-react";
import { CommandGroup, CommandItem } from "@/components/ui/command";
import type { UniversalDictEntry } from "@/lib/dictionary/types";
import { cleanHeadword } from "@/lib/word-clean";
import { VocabIllustration } from "../atlas/vocab-illustration";
import { SpeakButton } from "../speak-button";

interface GlobalSearchDictCardProps {
  query: string;
  entry: UniversalDictEntry | null;
  compactFallback?: boolean;
  onOpenInUniversalDict: (word: string) => void;
}

/**
 * کارت پیش‌نمایش فوری «دیکشنری جامع هوشمند» در دیالوگ جست‌وجوی سراسری.
 * وقتی `entry` محلی یافت شود کارت غنی در صدر نمایش داده می‌شود؛ در نبود مدخل محلی
 * و وجود نتایج کتاب/فرمان، حالت `compactFallback` در پایین لیست رندر می‌شود.
 */
export function GlobalSearchDictCard({
  query,
  entry,
  compactFallback = false,
  onOpenInUniversalDict,
}: GlobalSearchDictCardProps) {
  const targetWord = entry?.headword ?? (cleanHeadword(query) || query.trim());
  if (!targetWord) return null;

  const primaryMeaning = entry?.senses[0]?.meaningFa;
  const primaryPos = entry?.senses[0]?.pos;

  if (!entry && compactFallback) {
    return (
      <CommandGroup heading={<span className="text-[11px] font-bold text-muted-foreground">جست‌وجوی تکمیلی در دیکشنری جامع</span>}>
        <CommandItem
          value={`universal-dict-ai-fallback-${targetWord}`}
          onSelect={() => onOpenInUniversalDict(targetWord)}
          className="flex items-center justify-between gap-2.5 rounded-xl border border-dashed border-primary/25 bg-primary/5 px-3 py-2"
        >
          <span className="flex min-w-0 items-center gap-2 text-xs font-bold text-primary">
            <Search size={14} className="shrink-0" aria-hidden />
            <span className="truncate">واکشی هوشمند «{query.trim()}» در دیکشنری جامع (بانک آزاد + AI)</span>
          </span>
          <ArrowLeft size={13} className="shrink-0 text-primary" aria-hidden />
        </CommandItem>
      </CommandGroup>
    );
  }

  return (
    <CommandGroup
      heading={
        <span className="flex items-center justify-between text-xs font-black text-primary">
          <span className="flex items-center gap-1.5">
            <Library size={13} aria-hidden />
            دیکشنری جامع هوشمند (انگلیسی ↔ فارسی)
          </span>
          <span className="flex items-center gap-1 text-[11px] font-bold text-muted-foreground tabular-nums">
            <Globe2 size={11} aria-hidden />
            ۱۱ کتاب · واژه‌یاب آزاد
          </span>
        </span>
      }
    >
      {entry ? (
        <CommandItem
          value={`universal-dict-entry-${entry.headword}`}
          onSelect={() => onOpenInUniversalDict(entry.headword)}
          className="flex items-center justify-between gap-3 rounded-xl border border-primary/25 bg-primary/5 p-3 data-[selected=true]:bg-primary/10"
        >
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <VocabIllustration word={entry.headword} meaningFa={primaryMeaning} size="xs" enableZoom={false} />
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span dir="ltr" className="font-en text-sm font-black text-primary">{entry.headword}</span>
                {entry.phoneticUk && <span dir="ltr" className="font-en text-[11px] text-muted-foreground">{entry.phoneticUk}</span>}
                {primaryPos && <span dir="ltr" className="font-en text-[11px] italic text-muted-foreground">· {primaryPos}</span>}
                {entry.cefr && <span dir="ltr" className="font-en text-[11px] font-bold text-primary">· {entry.cefr}</span>}
              </div>
              {primaryMeaning && <p className="truncate text-xs font-bold text-foreground">{primaryMeaning}</p>}
              {entry.synonyms.length > 0 && (
                <p dir="ltr" className="font-en truncate text-[11px] text-muted-foreground">
                  Syn: {entry.synonyms.slice(0, 4).join(", ")}
                </p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <div onClick={(e) => e.stopPropagation()}>
              <SpeakButton text={entry.headword} size="sm" />
            </div>
            <span className="inline-flex min-h-8 items-center gap-1 rounded-lg bg-primary px-2.5 text-[11px] font-bold text-primary-foreground">
              <span>مدخل کامل</span>
              <ArrowLeft size={12} aria-hidden />
            </span>
          </div>
        </CommandItem>
      ) : (
        <CommandItem
          value={`universal-dict-ai-fallback-${targetWord}`}
          onSelect={() => onOpenInUniversalDict(targetWord)}
          className="flex items-center justify-between gap-2.5 rounded-xl border border-dashed border-primary/30 bg-primary/5 px-3 py-2.5"
        >
          <span className="flex items-center gap-2 text-xs font-bold text-primary">
            <Search size={14} className="shrink-0" aria-hidden />
            <span>جست‌وجوی عمیق «{query.trim()}» در دیکشنری جامع هوشمند (بانک آزاد + هوش مصنوعی)</span>
          </span>
          <ArrowLeft size={13} className="shrink-0 text-primary" aria-hidden />
        </CommandItem>
      )}
    </CommandGroup>
  );
}
