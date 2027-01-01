"use client";

import { Eye } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { VocabEntry } from "@/data/types";
import { useWordAtlasDetails } from "@/hooks/use-word-atlas-image";
import type { BookOverlapMap } from "@/lib/cross-book-overlap";
import { cleanHeadword, extractInlinePos, resolveBestPhonetic } from "@/lib/word-clean";
import { openWordInUniversalDictionary } from "../dictionary-view";
import { WordCrossContextAccordion } from "./word-cross-context-accordion";
import { WordInspectorBody } from "./word-inspector-body";

export interface DesktopWordInspectorProps {
  item: VocabEntry | null;
  index: number;
  total: number;
  showImages?: boolean;
  overlapMap?: BookOverlapMap | null;
  isLearned: boolean;
  isStarred: boolean;
  onToggleLearned: () => void;
  onToggleStar: () => void;
  onJumpWord?: (word: string) => void;
  onPrev: () => void;
  onNext: () => void;
}

/**
 * پوستهٔ چسبان بازرس واژه در دسکتاپ (`DesktopWordInspector` — فاز ۲-۳ یکپارچه‌سازی).
 */
export function DesktopWordInspector({
  item, index, total, showImages = true, overlapMap, isLearned, isStarred,
  onToggleLearned, onToggleStar, onJumpWord, onPrev, onNext,
}: DesktopWordInspectorProps) {
  const atlas = useWordAtlasDetails(item?.word ?? "");
  if (!item) {
    return (
      <aside aria-label="بازرس واژه در دسکتاپ" className="hidden lg:sticky lg:top-20 lg:block">
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-2 p-6 text-center text-xs text-muted-foreground">
            <Eye size={22} className="text-muted-foreground/50" />
            <p className="font-bold text-foreground">واژه‌ای در این فیلتر یافت نشد</p>
            <p>عبارت جست‌وجو یا فیلتر درس را تغییر دهید تا جزئیات واژه در این پنل نمایش داده شود.</p>
          </CardContent>
        </Card>
      </aside>
    );
  }

  const posLabel = extractInlinePos(item.word, item.pos);
  const cleanWord = cleanHeadword(item.word) || item.word;
  const displayPhonetic = resolveBestPhonetic(item.word, item.phonetic, atlas?.phoneticUk, atlas?.phoneticUs);

  return (
    <aside aria-label="بازرس واژه در دسکتاپ" className="hidden lg:sticky lg:top-20 lg:block">
      <Card className="border-primary/25 bg-card shadow-sm">
        <CardContent className="p-4">
          <WordInspectorBody
            item={item}
            cleanWord={cleanWord}
            posLabel={posLabel}
            displayPhonetic={displayPhonetic}
            atlas={atlas}
            index={index}
            total={total}
            showImages={showImages}
            overlapMap={overlapMap}
            isLearned={isLearned}
            isStarred={isStarred}
            onToggleLearned={onToggleLearned}
            onToggleStar={onToggleStar}
            onOpenDictionary={() => openWordInUniversalDictionary(cleanWord, "vocab")}
            onJumpWord={onJumpWord}
            onPrev={onPrev}
            onNext={onNext}
            contextSlot={<WordCrossContextAccordion word={cleanWord} compactScroll />}
            compact
          />
        </CardContent>
      </Card>
    </aside>
  );
}
