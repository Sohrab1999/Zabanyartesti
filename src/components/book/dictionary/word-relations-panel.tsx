"use client";

import { ArrowLeftRight, ArrowUpLeft, GitBranch, Layers, Link2, ListTree } from "lucide-react";
import type { UniversalDictEntry } from "@/lib/dictionary/types";
import { cn } from "@/lib/utils";
import { SpeakButton } from "../speak-button";

interface WordRelationsPanelProps {
  entry: UniversalDictEntry;
  onSelectWord: (word: string) => void;
}

export function WordRelationsPanel({ entry, onSelectWord }: WordRelationsPanelProps) {
  const { synonyms, antonyms, wordFamily, collocations, irregularForms } = entry;
  const relatedPhrases = entry.relatedPhrases ?? [];
  const cardCount = [synonyms.length, antonyms.length, wordFamily.length, collocations.length, relatedPhrases.length].filter((n) => n > 0).length;
  if (cardCount === 0 && !irregularForms) return null;

  return (
    <div className={cn("grid gap-3 border-t pt-3.5", cardCount > 1 ? "sm:grid-cols-2" : "grid-cols-1")}>
      {irregularForms && (
        <div className={cn("rounded-xl border border-amber-500/30 bg-amber-500/5 p-3", cardCount > 1 && "sm:col-span-2")}>
          <div className="mb-2 flex items-center justify-between text-xs font-bold text-amber-700 dark:text-amber-300">
            <span>صرف فعل بی‌قاعده (Irregular Verb)</span>
            <span>{irregularForms.meaningFa}</span>
          </div>
          <div dir="ltr" className="grid grid-cols-3 divide-x rounded-md bg-background/80 text-center font-en text-xs">
            <div className="p-2">
              <span className="block text-[11px] text-muted-foreground">Base (V1)</span>
              <span className="font-black text-foreground">{irregularForms.base}</span>
            </div>
            <div className="p-2">
              <span className="block text-[11px] text-muted-foreground">Past (V2)</span>
              <span className="font-black text-primary">{irregularForms.past}</span>
            </div>
            <div className="p-2">
              <span className="block text-[11px] text-muted-foreground">Participle (V3)</span>
              <span className="font-black text-emerald-600 dark:text-emerald-400">{irregularForms.participle}</span>
            </div>
          </div>
        </div>
      )}

      {synonyms.length > 0 && (
        <div className="space-y-2 rounded-xl border bg-card/60 p-3">
          <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
            <Link2 size={13} aria-hidden />
            مترادف‌ها (Synonyms)
          </p>
          <div className="flex flex-wrap gap-1.5">
            {synonyms.map((syn) => {
              const gloss = entry.synonymGlosses?.[syn];
              return (
                <button
                  key={syn}
                  type="button"
                  onClick={() => onSelectWord(syn)}
                  className="inline-flex min-h-8 items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 dark:text-emerald-300"
                >
                  <span dir="ltr" className="font-en">{syn}</span>
                  {gloss && <span className="text-[11px] font-medium text-emerald-700/80 dark:text-emerald-300/80">— {gloss}</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {antonyms.length > 0 && (
        <div className="space-y-2 rounded-xl border bg-card/60 p-3">
          <p className="flex items-center gap-1.5 text-xs font-bold text-rose-600 dark:text-rose-400">
            <ArrowLeftRight size={13} aria-hidden />
            متضادها (Antonyms)
          </p>
          <div className="flex flex-wrap gap-1.5">
            {antonyms.map((ant) => {
              const gloss = entry.antonymGlosses?.[ant];
              return (
                <button
                  key={ant}
                  type="button"
                  onClick={() => onSelectWord(ant)}
                  className="inline-flex min-h-8 items-center gap-1.5 rounded-md border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 dark:text-rose-300"
                >
                  <span dir="ltr" className="font-en">{ant}</span>
                  {gloss && <span className="text-[11px] font-medium text-rose-700/80 dark:text-rose-300/80">— {gloss}</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {wordFamily.length > 0 && (
        <div className="space-y-2 rounded-xl border bg-card/60 p-3">
          <p className="flex items-center gap-1.5 text-xs font-bold text-violet-600 dark:text-violet-400">
            <GitBranch size={13} aria-hidden />
            خانوادهٔ کلمات و مشتقات (Word Family)
          </p>
          <div className="flex flex-wrap gap-1.5">
            {wordFamily.map((fam) => (
              <button
                key={fam.word}
                type="button"
                onClick={() => onSelectWord(fam.word)}
                className="flex min-h-8 items-center gap-1.5 rounded-md border bg-muted/40 px-2.5 py-1 text-xs transition-colors hover:border-primary/40 hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              >
                <span dir="ltr" className="font-en font-bold text-primary">{fam.word}</span>
                {fam.pos && <span dir="ltr" className="font-en text-[11px] italic text-muted-foreground">({fam.pos})</span>}
                {fam.meaningFa && <span className="text-[11px] text-muted-foreground">— {fam.meaningFa}</span>}
              </button>
            ))}
          </div>
        </div>
      )}

      {collocations.length > 0 && (
        <div className={cn("space-y-2 rounded-xl border bg-card/60 p-3", cardCount === 3 && "sm:col-span-2")}>
          <p className="flex items-center gap-1.5 text-xs font-bold text-teal-600 dark:text-teal-400">
            <Layers size={13} aria-hidden />
            هم‌آیندها و عبارات (Collocations)
          </p>
          <div className="divide-y">
            {collocations.map((col) => (
              <div key={col.phrase} className="flex flex-wrap items-center justify-between gap-2 py-1.5 text-xs first:pt-0 last:pb-0">
                <div className="flex min-w-0 flex-1 items-center gap-1.5">
                  <SpeakButton text={col.phrase} />
                  {col.meaningFa && <span className="font-medium text-foreground/85">{col.meaningFa}</span>}
                </div>
                <span dir="ltr" className="font-en shrink-0 font-semibold text-foreground">{col.phrase}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {relatedPhrases.length > 0 && (
        <div className={cn("space-y-2 rounded-xl border bg-card/60 p-3", cardCount > 1 && "sm:col-span-2")}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-xs font-bold text-sky-700 dark:text-sky-300">
              <ListTree size={13} aria-hidden />
              <span>افعال عبارتی و ترکیب‌های مرتبط (Phrasal Verbs &amp; Phrases)</span>
            </p>
            <span className="text-[11px] font-semibold text-muted-foreground tabular-nums">
              {relatedPhrases.length.toLocaleString("fa-IR")} عبارت
            </span>
          </div>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {relatedPhrases.map((item) => (
              <div
                key={item.phrase}
                className="flex items-center gap-1.5 rounded-md border border-border/75 bg-background/70 px-2 py-1.5 transition-colors hover:border-sky-500/40 hover:bg-sky-500/5"
              >
                <SpeakButton text={item.phrase} />
                <button
                  type="button"
                  onClick={() => onSelectWord(item.phrase)}
                  className="flex min-h-9 min-w-0 flex-1 items-center justify-between gap-2 rounded-sm text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:min-h-8"
                >
                  <span className="min-w-0 flex-1 truncate text-xs font-medium text-foreground/90">
                    {item.meaningFa}
                    <span className="mr-1.5 text-[11px] font-normal text-muted-foreground">
                      · {item.kind === "phrasal" ? "فعل عبارتی" : "عبارت"}
                    </span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1">
                    <span dir="ltr" className="font-en text-xs font-bold text-primary">{item.phrase}</span>
                    <ArrowUpLeft size={12} className="text-muted-foreground" aria-hidden />
                  </span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
