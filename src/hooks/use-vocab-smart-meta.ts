"use client";

import { useCallback, useMemo, useState } from "react";
import { useBookNotesMap } from "./use-word-notes";
import { normalizeNoteWord } from "./word-notes-store";
import { useSRSData, type SrsItem } from "@/lib/srs-store";
import { cleanHeadword } from "@/lib/word-clean";

export interface VocabSmartMeta {
  srsMap: Record<string, SrsItem>;
  now: number;
  hasNote: (word: string) => boolean;
  getSrs: (word: string) => SrsItem | undefined;
}

/** تجمیع واکنشی وضعیت مرور (SRS)، یادداشت‌ها و برچسب زمان پایدار برای صف‌های هوشمند کاوشگر واژگان */
export function useVocabSmartMeta(bookId: string | null | undefined): VocabSmartMeta {
  const srsMap = useSRSData();
  const notesMap = useBookNotesMap(bookId);
  const [now] = useState(() => Date.now());

  const hasNote = useCallback(
    (word: string) => {
      const k1 = normalizeNoteWord(word);
      const k2 = normalizeNoteWord(cleanHeadword(word) || word);
      return Boolean(notesMap.get(k1)?.note?.trim() || notesMap.get(k2)?.note?.trim());
    },
    [notesMap],
  );

  const getSrs = useCallback(
    (word: string) => {
      const clean = cleanHeadword(word) || word;
      return srsMap[word] ?? srsMap[clean] ?? srsMap[clean.toLowerCase()];
    },
    [srsMap],
  );

  return useMemo(() => ({ srsMap, now, hasNote, getSrs }), [srsMap, now, hasNote, getSrs]);
}
