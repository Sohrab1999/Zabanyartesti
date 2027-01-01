"use client";

/**
 * هوک سبک سنجاق کردن یک جملهٔ واقعی کتاب به یادداشت شخصی واژه (`usePinSentenceNote` — فاز ۲.۱).
 * برای ۱۰۰٪ کاربران (مهمان روی دستگاه و کاربر واردشده در ابر) کار می‌کند و وضعیت `isPinned`
 * را مستقیماً از متن واقعی یادداشت ذخیره‌شده مشتق می‌کند تا پس از بستن و بازکردن پاپ‌آپ پایدار بماند.
 */

import { useSession } from "next-auth/react";
import { toast } from "sonner";
import type { BookId } from "@/data/books/types";
import { formatPinnedSentenceNote } from "@/lib/context-cloze";
import type { ContextSentence } from "@/lib/word-in-context";
import {
  getCachedNotesState,
  NOTE_MAX_LEN,
  normalizeNoteWord,
  persistWordNote,
  useWordNoteRow,
} from "./use-word-notes";

export function isSentencePinnedInNote(savedNote: string | undefined, sentence: Pick<ContextSentence, "en" | "fa">): boolean {
  if (!savedNote || !savedNote.trim()) return false;
  return formatPinnedSentenceNote(savedNote, sentence, NOTE_MAX_LEN).alreadyPinned;
}

export function usePinSentenceNote(bookId: BookId | null | undefined, word: string) {
  const { status: sessionStatus } = useSession();
  const savedRow = useWordNoteRow(bookId, word);

  const isPinned = (s: ContextSentence) => isSentencePinnedInNote(savedRow?.note, s);

  const pinSentence = async (s: ContextSentence) => {
    if (!bookId || !word.trim()) return;
    const state = getCachedNotesState(bookId);
    const isGuest = sessionStatus !== "authenticated" || state?.status === "guest";
    const wordKey = normalizeNoteWord(word);
    const existingNote = savedRow?.note ?? state?.rows.get(wordKey)?.note ?? "";
    const { nextNote, alreadyPinned } = formatPinnedSentenceNote(existingNote, s, NOTE_MAX_LEN);

    if (alreadyPinned) {
      toast.info("این جمله قبلاً در یادداشت این واژه ثبت شده است");
      return;
    }

    await persistWordNote(bookId, wordKey, nextNote, savedRow?.id, { guest: isGuest });
  };

  return { pinSentence, isPinned };
}
