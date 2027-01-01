"use client";

import { useState, type RefObject } from "react";
import { BookOpen, Eye } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import type { VocabEntry } from "@/data/types";
import { cn } from "@/lib/utils";
import { buildStableEntryKeys, buildVocabEntryKey } from "@/lib/vocab-entry-keys";
import { resolveWordAtlasMedia } from "@/lib/word-atlas/resolver";
import { cleanHeadword, extractInlinePos, resolveBestPhonetic } from "@/lib/word-clean";
import { VocabIllustration } from "../atlas/vocab-illustration";
import { openWordInUniversalDictionary } from "../dictionary-view";
import { SpeakButton } from "../speak-button";
import { isRowMeaningHidden, toggleRevealedKey } from "./blind-recall-helpers";
import { LearnToggle, StarToggle } from "./vocab-card-item";

interface VocabTableViewProps {
  items: VocabEntry[];
  totalCount: number;
  visibleCount: number;
  hasMore: boolean;
  showLessonBadge: boolean;
  showImages?: boolean;
  blindRecall?: boolean;
  sentinelRef: RefObject<HTMLDivElement | null>;
  inspectedWord?: string | null;
  isLearned: (word: string) => boolean;
  hasStar: (word: string) => boolean;
  onToggleLearned?: (word: string) => void;
  onToggleStar: (word: string) => void;
  onInspect?: (word: string) => void;
  onOpenMobileSheet?: (word: string) => void;
}

export function VocabTableView({
  items, totalCount, visibleCount, hasMore, showLessonBadge, showImages = true, blindRecall = false,
  sentinelRef, inspectedWord, isLearned, hasStar, onToggleLearned, onToggleStar, onInspect, onOpenMobileSheet,
}: VocabTableViewProps) {
  const [revealed, setRevealed] = useState<Set<string>>(() => new Set());
  const [prevBlind, setPrevBlind] = useState(blindRecall);
  if (prevBlind !== blindRecall) {
    setPrevBlind(blindRecall);
    if (!blindRecall && revealed.size > 0) setRevealed(new Set());
  }

  const visibleItems = items.slice(0, visibleCount);
  const stableKeys = buildStableEntryKeys(visibleItems, buildVocabEntryKey);
  return (
    <Card className="overflow-hidden">
      <ScrollArea className="h-[560px]">
        <div className="min-w-[480px]">
          <Table>
            <TableHeader className="sticky top-0 z-10 bg-card">
              <TableRow>
                <TableHead className="w-10">#</TableHead>
                <TableHead className="text-left">واژه</TableHead>
                <TableHead>{blindRecall ? "معنی (کلیک برای افشا)" : "معنی"}</TableHead>
                {showLessonBadge && <TableHead className="w-24">بخش</TableHead>}
                <TableHead className="w-36">ابزارها</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleItems.map((w, i) => {
                const rowKey = stableKeys[i];
                const posLabel = extractInlinePos(w.word, w.pos);
                const cleanWord = cleanHeadword(w.word) || w.word;
                const atlas = resolveWordAtlasMedia(w.word);
                const displayPhonetic = resolveBestPhonetic(w.word, w.phonetic, atlas?.phoneticUk, atlas?.phoneticUs);
                const learned = isLearned(w.word);
                const inspected = inspectedWord === w.word;
                const meaningHidden = isRowMeaningHidden(blindRecall, revealed, rowKey);
                return (
                  <TableRow
                    key={rowKey}
                    onFocus={() => onInspect?.(w.word)}
                    onClick={() => {
                      onInspect?.(w.word);
                      if (blindRecall) {
                        setRevealed((prev) => toggleRevealedKey(prev, rowKey));
                        return;
                      }
                      if (onOpenMobileSheet && typeof window !== "undefined" && window.innerWidth < 1024) {
                        onOpenMobileSheet(w.word);
                      }
                    }}
                    className={cn(
                      "cursor-pointer transition-colors",
                      learned && "bg-emerald-500/[0.04]",
                      inspected && "bg-primary/8",
                    )}
                  >
                    <TableCell className="text-xs text-muted-foreground tabular-nums">
                      {(i + 1).toLocaleString("fa-IR")}
                    </TableCell>
                    <TableCell>
                      <div dir="ltr" className="flex items-center gap-2.5 text-left font-en">
                        {showImages && <VocabIllustration word={w.word} meaningFa={w.meaning} size="xs" />}
                        <div>
                          <span className="block font-bold text-primary">{w.word}</span>
                          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                            {posLabel && <span className="italic">{posLabel}</span>}
                            {displayPhonetic && <span>{displayPhonetic}</span>}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">
                      {meaningHidden ? (
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-dashed border-amber-500/40 bg-amber-500/8 px-2.5 py-1 text-xs font-bold text-amber-700 select-none dark:text-amber-300">
                          <Eye size={12} aria-hidden />
                          <span>نمایش معنی</span>
                        </span>
                      ) : (
                        w.meaning
                      )}
                    </TableCell>
                    {showLessonBadge && (
                      <TableCell className="text-[11px] font-semibold text-muted-foreground tabular-nums">
                        {w.lessonLabel}
                      </TableCell>
                    )}
                    <TableCell>
                      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => onOpenMobileSheet ? onOpenMobileSheet(w.word) : openWordInUniversalDictionary(cleanWord, "vocab")}
                          title="مشاهده جزئیات سریع واژه"
                          aria-label="مشاهده جزئیات سریع واژه"
                          className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted/50 text-muted-foreground transition-colors hover:bg-primary/15 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:h-8 sm:w-8 lg:hidden"
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => openWordInUniversalDictionary(cleanWord, "vocab")}
                          title="مشاهده در دیکشنری جامع"
                          aria-label="مشاهده در دیکشنری جامع"
                          className="hidden h-8 w-8 items-center justify-center rounded-lg bg-muted/50 text-muted-foreground transition-colors hover:bg-primary/15 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 lg:flex"
                        >
                          <BookOpen size={14} />
                        </button>
                        {onToggleLearned && (
                          <LearnToggle active={learned} onClick={() => onToggleLearned(w.word)} />
                        )}
                        <StarToggle active={hasStar(w.word)} onClick={() => onToggleStar(w.word)} />
                        <SpeakButton text={w.word} showSlow />
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
        {hasMore && <div ref={sentinelRef} aria-hidden className="h-px" />}
      </ScrollArea>
      {hasMore ? (
        <p className="border-t bg-muted/30 px-4 py-2.5 text-center text-xs text-muted-foreground tabular-nums">
          {visibleCount.toLocaleString("fa-IR")} واژه از {totalCount.toLocaleString("fa-IR")} نمایش داده شده — به اسکرول ادامه بده…
        </p>
      ) : (
        totalCount > 120 && (
          <p className="border-t bg-muted/30 px-4 py-2.5 text-center text-xs text-muted-foreground tabular-nums">
            همهٔ {totalCount.toLocaleString("fa-IR")} واژه نمایش داده شد ✓
          </p>
        )
      )}
    </Card>
  );
}
