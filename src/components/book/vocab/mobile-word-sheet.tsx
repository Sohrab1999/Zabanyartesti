"use client";

import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import type { VocabEntry } from "@/data/types";
import { useWordAtlasDetails } from "@/hooks/use-word-atlas-image";
import type { BookOverlapMap } from "@/lib/cross-book-overlap";
import { cleanHeadword, extractInlinePos, resolveBestPhonetic } from "@/lib/word-clean";
import { openWordInUniversalDictionary } from "../dictionary-view";
import { WordCrossContextAccordion } from "./word-cross-context-accordion";
import { WordInspectorBody } from "./word-inspector-body";

export interface MobileWordSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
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
 * پوستهٔ شیت لمسی جزئیات واژه در موبایل (`MobileWordSheet` — فاز ۲-۳ یکپارچه‌سازی).
 */
export function MobileWordSheet({
  open, onOpenChange, item, index, total, showImages = true, overlapMap,
  isLearned, isStarred, onToggleLearned, onToggleStar, onJumpWord, onPrev, onNext,
}: MobileWordSheetProps) {
  const atlas = useWordAtlasDetails(item?.word ?? "");
  if (!item) return null;

  const posLabel = extractInlinePos(item.word, item.pos);
  const cleanWord = cleanHeadword(item.word) || item.word;
  const displayPhonetic = resolveBestPhonetic(item.word, item.phonetic, atlas?.phoneticUk, atlas?.phoneticUs);

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="lg:hidden">
        <div className="mx-auto max-h-[80dvh] w-full max-w-md overflow-y-auto px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-2">
          <DrawerTitle className="sr-only">جزئیات واژه {item.word}</DrawerTitle>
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
            onOpenDictionary={() => {
              onOpenChange(false);
              openWordInUniversalDictionary(cleanWord, "vocab");
            }}
            onJumpWord={onJumpWord}
            onPrev={onPrev}
            onNext={onNext}
            contextSlot={<WordCrossContextAccordion word={cleanWord} onAfterJump={() => onOpenChange(false)} />}
          />
        </div>
      </DrawerContent>
    </Drawer>
  );
}
