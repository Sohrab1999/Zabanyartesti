"use client";

/**
 * بخش «در متن‌های واقعی» (فاز ۱-۲ و ۱-۳ موتور بین‌کتابی و بافت‌محور).
 * مبتنی بر هوک واکنشی `useWordContextLookup`، کش LRU، دکمهٔ Retry و گسترش صریح به ۱۰ کتاب دیگر.
 */

import { useState } from "react";
import { BookOpenText, Globe2, Loader2, WifiOff } from "lucide-react";
import { usePinSentenceNote } from "@/hooks/use-pin-sentence-note";
import { useBook } from "@/lib/book-context";
import { BOOKS } from "@/data/books/registry";
import { isGradedBookId } from "@/lib/cross-book-vocab";
import { requestCrossBookJump } from "@/lib/cross-book-jump";
import { orderContextSentences } from "@/lib/context-sentence-order";
import type { ContextSentence } from "@/lib/word-in-context";
import { InteractiveSentenceCard, resolveSentenceSourceView } from "./lookup/interactive-sentence-card";
import { useWordContextLookup } from "./lookup/use-word-context-lookup";
import { WordContextEmpty, WordContextUnavailable } from "./lookup/word-context-fallbacks";

export { useWordContextLookup };

const INITIAL_COUNT = 2;
const STEP = 2;
const UI_CAP = 6;
const fa = (n: number) => n.toLocaleString("fa-IR");
const OTHER_BOOKS_FA = fa(Math.max(1, BOOKS.length - 1));

export function WordContextSection({
  norm,
  allowWave2 = false,
  activeContextText,
  onClose,
}: {
  norm: string;
  allowWave2?: boolean;
  activeContextText?: string;
  onClose?: () => void;
}) {
  const { bookId, setBook } = useBook();
  const scopeKey = `${bookId ?? ""}::${norm}`;
  const [viewState, setViewState] = useState<{
    scopeKey: string;
    visible: number;
    expandToAllBooks: boolean;
  }>({ scopeKey, visible: INITIAL_COUNT, expandToAllBooks: false });

  const isSameScope = viewState.scopeKey === scopeKey;
  const visible = isSameScope ? viewState.visible : INITIAL_COUNT;
  const expandToAllBooks = isSameScope ? viewState.expandToAllBooks : false;
  const effectiveWave2 = allowWave2 || expandToAllBooks;

  const { entry, retry } = useWordContextLookup(bookId, norm, effectiveWave2, true);
  const { pinSentence, isPinned } = usePinSentenceNote(bookId, norm);

  if (!bookId || !entry) return null;

  const triggerExpandAllBooks = () =>
    setViewState({ scopeKey, visible: INITIAL_COUNT, expandToAllBooks: true });

  const openSource = (s: ContextSentence) => {
    onClose?.();
    requestCrossBookJump(
      {
        targetBookId: s.bookId, view: resolveSentenceSourceView(s.refKind), word: norm,
        lessonLabel: s.source.lessonLabel ?? undefined, refKind: s.refKind, refId: s.refId, originBookId: bookId,
      },
      setBook,
    );
  };

  if (entry.status === "loading") {
    return (
      <div
        className="mt-2 flex h-9 items-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-3"
        role="status" aria-live="polite" aria-label="در حال یافتن جمله‌ها"
      >
        <Loader2 size={13} className="animate-spin text-primary" aria-hidden />
        <span className="text-[11px] font-bold text-primary">
          {expandToAllBooks ? `در حال جست‌وجو در ${OTHER_BOOKS_FA} کتاب دیگر…` : "در حال یافتن جمله‌های کتاب…"}
        </span>
      </div>
    );
  }

  if (entry.status === "empty") {
    return <WordContextEmpty effectiveWave2={effectiveWave2} onExpandAllBooks={triggerExpandAllBooks} />;
  }

  if (entry.status === "unavailable") {
    return <WordContextUnavailable onRetry={retry} retryLabel="تلاش مجدد" />;
  }

  const ordered = orderContextSentences(entry.sentences, activeContextText);
  const total = ordered.length;
  const shown = ordered.slice(0, Math.min(visible, UI_CAP));
  const canExpand = visible < total && visible < UI_CAP;
  const atUiCap = visible >= UI_CAP && total > UI_CAP;
  const multiple = total > 1;
  const hasCrossBook = shown.some((s) => s.bookId !== bookId);
  const firstCrossIdx = effectiveWave2 ? ordered.findIndex((s) => s.bookId !== bookId) : -1;
  const nextMore = Math.min(STEP, total - visible, UI_CAP - visible);

  return (
    <div className="mt-2.5 rounded-xl border border-primary/25 bg-primary/5 p-2.5" aria-label="جمله‌های واقعی از کتاب‌ها">
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <p className="flex items-center gap-1 text-[12px] font-black text-primary">
          <BookOpenText size={13} aria-hidden />
          در متن‌های واقعی ({fa(total)})
        </p>
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground">
          <WifiOff size={11} aria-hidden />
          {hasCrossBook && multiple ? "آفلاین · نزدیک‌ترین پایه" : "متن اصلی · آفلاین"}
        </span>
      </div>

      <ul className="mt-2 space-y-2">
        {shown.map((s, i) => (
          <InteractiveSentenceCard
            key={`${s.bookId}-${s.refKind}-${s.refId}-${s.sentIdx}`}
            sentence={s}
            closest={effectiveWave2 && multiple && i === firstCrossIdx && isGradedBookId(s.bookId) && s.bookId !== bookId}
            pinned={isPinned(s)}
            onPinNote={(sent) => void pinSentence(sent)}
            onOpenSource={openSource}
          />
        ))}
      </ul>

      {canExpand && (
        <button
          type="button"
          onClick={() => setViewState({ scopeKey, visible: Math.min(visible + STEP, UI_CAP), expandToAllBooks })}
          aria-label={`نمایش ${fa(nextMore)} جملهٔ بیشتر`}
          className="mt-2 flex min-h-9 w-full items-center justify-center gap-1 rounded-lg border border-primary/40 bg-primary/5 px-3 text-[11px] font-black text-primary transition-all hover:bg-primary/15 active:scale-[0.98]"
        >
          نمایش بیشتر ({fa(nextMore)}+)
        </button>
      )}

      {!effectiveWave2 && (
        <button
          type="button"
          onClick={triggerExpandAllBooks}
          className="mt-2 flex min-h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-border/70 bg-card/80 px-3 text-[11px] font-bold text-foreground transition-colors hover:border-primary/40 hover:text-primary"
        >
          <Globe2 size={12} aria-hidden />
          گسترش جست‌وجو به {OTHER_BOOKS_FA} کتاب دیگر
        </button>
      )}

      {atUiCap && (
        <p className="mt-1.5 text-center text-[11px] font-semibold text-muted-foreground">
          {fa(UI_CAP)} جملهٔ نخست از {fa(total)} جمله
        </p>
      )}
    </div>
  );
}
