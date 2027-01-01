"use client";

import { lookupCoreDictionaryWord } from "@/data/dictionary-core";
import { useBook } from "@/lib/book-context";
import { getBookMeta } from "@/data/books/registry";
import { useStarredWords, toggleStar } from "@/lib/star-store";
import { seedReviewFromQuiz, useSRSData } from "@/lib/srs-store";
import { useLearnedWords } from "@/lib/learned-store";
import { setPracticeIntent } from "@/lib/practice-intent";
import { requestView } from "@/lib/nav-store";
import { extractActiveReadingSentence } from "@/lib/dictionary/reading-popup-parity";
import { orderContextSentences } from "@/lib/context-sentence-order";
import { usePinSentenceNote } from "@/hooks/use-pin-sentence-note";
import { useWordMemoryImage, useWordNoteRow } from "@/hooks/use-word-notes";
import { useWordAtlasMedia } from "@/hooks/use-word-atlas-image";
import type { ContextSentence } from "@/lib/word-in-context";
import type { LookupHit } from "@/lib/word-tokenizer";
import { openWordInUniversalDictionary } from "../dictionary-view";
import { useCrossBookLookup } from "../cross-book-section";

/** تجمیع استورها، داده‌های بافت‌محور و اکشن‌های پنجرهٔ بازرس واژه در یک هوک تک‌مسئولیتی */
export function useLookupPopoverData(
  hit: LookupHit,
  sourceText: string | undefined,
  contextSentences: ContextSentence[] | undefined,
  onClose: () => void,
) {
  const { bookId, setBook } = useBook();
  const starred = useStarredWords();
  const srs = useSRSData();
  const { learned, toggle: toggleLearnedWord } = useLearnedWords();

  const crossEntry = useCrossBookLookup(bookId, hit.word, !hit.vocab?.meaning);
  const promotedCrossHit = !hit.vocab
    ? (crossEntry?.hits?.find((h) => h.meaning) ?? crossEntry?.hits?.[0])
    : undefined;
  const coreEntry = lookupCoreDictionaryWord(hit.word) ?? (hit.queriedForm ? lookupCoreDictionaryWord(hit.queriedForm) : null);
  const effectiveMeaning = hit.vocab?.meaning || promotedCrossHit?.meaning || coreEntry?.meaningFa || "";

  const atlas = useWordAtlasMedia(hit.word);
  const { memImg, loadMemoryImage, clearMemoryImage } = useWordMemoryImage(hit.word, effectiveMeaning, {
    hasAtlasImage: Boolean(atlas),
  });
  const { pinSentence, isPinned: isSentencePinned } = usePinSentenceNote(bookId, hit.word);
  const hasSavedNote = Boolean(useWordNoteRow(bookId, hit.word)?.note?.trim());
  const phonetic = hit.dict?.phonetic || atlas?.phoneticUk || promotedCrossHit?.phonetic || coreEntry?.uk;
  const pos = hit.vocab?.pos || hit.dict?.pos || promotedCrossHit?.pos || coreEntry?.pos;

  const activeBookTitle = bookId ? getBookMeta(bookId)?.title : undefined;
  const missMessage = activeBookTitle
    ? `این واژه در دیکشنری و واژگان «${activeBookTitle}» پیدا نشد.`
    : "این واژه در دیکشنری و واژگان کتاب پیدا نشد.";

  const orderedContext = orderContextSentences(contextSentences ?? [], sourceText);
  const extractedActive = extractActiveReadingSentence(sourceText, [hit.queriedForm, hit.word]);
  const matchedActiveFa = extractedActive
    ? (contextSentences ?? []).find((s) => s.fa && s.en.trim().toLowerCase() === extractedActive.en.trim().toLowerCase())?.fa
    : undefined;
  const activeReadingSentence: ContextSentence | undefined = extractedActive
    ? {
        en: extractedActive.en,
        fa: matchedActiveFa,
        sourceLabel: "جملهٔ همین متن",
        sourceType: "reading",
        lesson: hit.vocab?.lesson ?? 0,
        spanStart: extractedActive.spanStart ?? 0,
        spanEnd: extractedActive.spanEnd ?? 0,
      }
    : undefined;
  const quickSentence = activeReadingSentence ?? orderedContext[0];
  const quickFromReading = Boolean(activeReadingSentence);
  const examplesTabCount = orderedContext.length + (crossEntry?.hits?.length ?? 0);

  return {
    bookId,
    setBook,
    crossEntry,
    promotedCrossHit,
    coreEntry,
    effectiveMeaning,
    memImg,
    loadMemoryImage,
    clearMemoryImage,
    atlas,
    hasSavedNote,
    phonetic,
    pos,
    isStarred: starred.has(hit.word),
    canStar: Boolean(hit.vocab || hit.dict || hit.related || promotedCrossHit || coreEntry),
    srsBox: srs[hit.word]?.box ?? 0,
    srsDueAt: srs[hit.word]?.dueAt,
    isLearned: learned.has(hit.word),
    starredCount: starred.count,
    missMessage,
    orderedContext,
    quickSentence,
    quickFromReading,
    examplesTabCount,
    isSentencePinned,
    pinSentenceAndQueue: async (sentence: ContextSentence) => {
      await pinSentence(sentence);
      seedReviewFromQuiz(hit.word);
    },
    handleToggleStar: () => toggleStar(hit.word),
    handleToggleLearned: () => toggleLearnedWord(hit.word),
    handleOpenUniversalDict: () => { onClose(); openWordInUniversalDictionary(hit.word); },
    handlePracticeStarred: () => { setPracticeIntent({ tab: "cards", starredOnly: true, weakOnly: false }); onClose(); requestView("flashcards"); },
  };
}
