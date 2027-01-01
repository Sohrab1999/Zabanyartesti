"use client";

import { lazy, Suspense, useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { useBook, useBookData } from "@/lib/book-context";
import { useStarredWords } from "@/lib/star-store";
import { computeMobileAnchorScrollDelta } from "@/lib/lookup-position";
import { pushLookupBackStack } from "@/lib/dictionary/dict-history";
import { getLookupMaps, lookup, matchesVocabTarget, normalize, segmentText, type LookupHit } from "@/lib/word-tokenizer";
import { ensureNotes } from "@/hooks/use-word-notes";
import { ClickableWordToken, SelectionSearchFloatingButton } from "./lookup/clickable-word-token";
import { registerSelectionHost, type TextSelectionSnapshot } from "./lookup/selection-manager";
import { getReaderFullscreen } from "./texts/reader-fullscreen-store";
import type { ReaderTheme } from "./texts/story-media";

export {
  buildMaps, extractWords, getLookupMaps, lookup, normalize, segmentText,
  type LookupHit, type LookupMaps, type Segment, type WordSpan,
} from "@/lib/word-tokenizer";

const LazyLookupPopover = lazy(() => import("./lookup/lookup-popover"));
const LOOKUP_OPENED_EVENT = "visionone:lookup-opened";

interface ScopedSelection { scopeKey: string; hit: LookupHit; x: number; y: number; anchorTop?: number; segIndex?: number; readerTheme?: ReaderTheme | null; }
interface ScopedTextSearch extends TextSelectionSnapshot { scopeKey: string; }

/** متن انگلیسی قابل‌کلیک: هر واژه (و عبارت شناخته‌شده) یک دکمهٔ جست‌وجوست + پیمایش واژه‌به‌واژه و Singleton انتخاب متن */
export function ClickableEnText({
  text, className, highlightTargets = false,
}: {
  text: string; className?: string; highlightTargets?: boolean;
}) {
  const data = useBookData();
  const { bookId } = useBook();
  const { status: sessionStatus } = useSession();
  const starred = useStarredWords();
  const scopeKey = `${bookId ?? ""}\u0000${text}`;
  const [sel, setSel] = useState<ScopedSelection | null>(null);
  const [history, setHistory] = useState<ScopedSelection[]>([]);
  const [selSearch, setSelSearch] = useState<ScopedTextSearch | null>(null);
  const [scrollToken, setScrollToken] = useState(0);
  const activeSel = sel && sel.scopeKey === scopeKey ? sel : null;
  const activeHistory = activeSel ? history.filter((h) => h.scopeKey === scopeKey) : [];
  const prevHistoryEntry = activeHistory[activeHistory.length - 1];
  const activeSelSearch = selSearch && selSearch.scopeKey === scopeKey ? selSearch : null;
  const wrapRef = useRef<HTMLSpanElement>(null);
  const hostId = useId();

  const maps = useMemo(() => getLookupMaps(data.dictionary, data.vocab.all, data.verbs), [data.dictionary, data.vocab.all, data.verbs]);
  const segs = useMemo(() => segmentText(text, maps), [text, maps]);
  const wordSegIndices = useMemo(() => segs.map((s, idx) => (s.kind === "word" && s.norm ? idx : -1)).filter((idx) => idx >= 0), [segs]);

  useEffect(() => {
    const onOtherOpened = (e: Event) => {
      const owner = (e as CustomEvent<string>).detail;
      if (owner !== hostId) { setHistory([]); setSel(null); }
    };
    window.addEventListener(LOOKUP_OPENED_EVENT, onOtherOpened);
    return () => window.removeEventListener(LOOKUP_OPENED_EVENT, onOtherOpened);
  }, [hostId]);

  const scrollAnchorIntoViewIfMobile = useCallback((rect: DOMRect) => {
    if (typeof window === "undefined") return;
    const railRect = document.querySelector<HTMLElement>('[role="progressbar"][aria-label="پیشرفت مطالعه"]')?.getBoundingClientRect();
    const topOffset = railRect && railRect.bottom > 0 && railRect.top <= 120 ? railRect.bottom : undefined;
    const delta = computeMobileAnchorScrollDelta({
      wordTop: rect.top, wordBottom: rect.bottom,
      viewportWidth: window.innerWidth, viewportHeight: window.visualViewport?.height ?? window.innerHeight,
      isFullscreen: getReaderFullscreen(), topOffset,
    });
    if (delta !== 0) {
      setScrollToken((t) => t + 1);
      const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      window.scrollBy({ top: delta, behavior: reduced ? "auto" : "smooth" });
    }
  }, []);

  const onWordClick = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    const norm = e.currentTarget.dataset.norm ?? "";
    if (!norm) return;
    window.dispatchEvent(new CustomEvent<string>(LOOKUP_OPENED_EVENT, { detail: hostId }));
    const idxAttr = e.currentTarget.dataset.segIdx;
    const rect = e.currentTarget.getBoundingClientRect();
    scrollAnchorIntoViewIfMobile(rect);
    const rawTheme = wrapRef.current?.closest("[data-reader-theme]")?.getAttribute("data-reader-theme");
    const readerTheme: ReaderTheme | null = rawTheme === "paper" || rawTheme === "studio" || rawTheme === "night" ? rawTheme : null;
    setHistory([]);
    setSel({
      scopeKey, hit: lookup(maps, norm), x: rect.left + rect.width / 2, y: rect.bottom,
      anchorTop: rect.top, segIndex: idxAttr !== undefined ? Number(idxAttr) : undefined, readerTheme,
    });
    ensureNotes(bookId ?? "", sessionStatus === "authenticated");
  }, [hostId, maps, bookId, sessionStatus, scopeKey, scrollAnchorIntoViewIfMobile]);

  const selectWordBySegIndex = useCallback((targetSegIdx: number) => {
    const targetSeg = segs[targetSegIdx];
    if (!targetSeg || targetSeg.kind !== "word" || !targetSeg.norm) return;
    const rect = wrapRef.current?.querySelector<HTMLButtonElement>(`button[data-seg-idx="${targetSegIdx}"]`)?.getBoundingClientRect();
    if (rect) scrollAnchorIntoViewIfMobile(rect);
    setHistory([]);
    setSel((prev) => ({
      scopeKey, hit: lookup(maps, targetSeg.norm!),
      x: rect ? rect.left + rect.width / 2 : (prev?.x ?? 200),
      y: rect ? rect.bottom : (prev?.y ?? 200),
      anchorTop: rect ? rect.top : prev?.anchorTop, segIndex: targetSegIdx,
    }));
    ensureNotes(bookId ?? "", sessionStatus === "authenticated");
  }, [segs, maps, bookId, sessionStatus, scopeKey, scrollAnchorIntoViewIfMobile]);

  const activeWordPos = activeSel?.segIndex !== undefined ? wordSegIndices.indexOf(activeSel.segIndex) : -1;
  const wordPositionLabel = activeWordPos >= 0 && wordSegIndices.length > 1
    ? `${(activeWordPos + 1).toLocaleString("fa-IR")} از ${wordSegIndices.length.toLocaleString("fa-IR")}`
    : undefined;

  useEffect(() => {
    const host = wrapRef.current;
    if (!host) return;
    return registerSelectionHost(host, (snapshot) => setSelSearch(snapshot ? { ...snapshot, scopeKey } : null));
  }, [scopeKey]);

  function openSelectionSearch() {
    if (!activeSelSearch) return;
    const { raw, x, y, anchorTop } = activeSelSearch;
    setSelSearch(null);
    setHistory([]);
    setSel({ scopeKey, hit: lookup(maps, normalize(raw)), x, y, anchorTop });
    ensureNotes(bookId ?? "", sessionStatus === "authenticated");
  }

  const handleJumpRelatedWord = useCallback((w: string) => {
    const nextNorm = normalize(w);
    if (!nextNorm || !activeSel) return;
    if (activeSel.hit.word.toLowerCase() === nextNorm.toLowerCase()) return;
    setHistory((h) => pushLookupBackStack(h.filter((item) => item.scopeKey === scopeKey), activeSel));
    setSel({ ...activeSel, hit: lookup(maps, nextNorm), segIndex: undefined });
  }, [activeSel, maps, scopeKey]);

  const handleGoBack = useCallback(() => {
    setHistory((h) => {
      const scoped = h.filter((item) => item.scopeKey === scopeKey);
      const prev = scoped[scoped.length - 1];
      if (!prev) return [];
      setSel(prev);
      return scoped.slice(0, -1);
    });
  }, [scopeKey]);

  return (
    <>
      <span ref={wrapRef} dir="ltr" data-active-lookup={activeSel ? activeSel.hit.word : undefined} className={className}>
        {segs.map((s, i) => {
          if (s.kind === "text") return <span key={i}>{s.raw}</span>;
          const isActive = activeSel !== null && (activeSel.segIndex === i || (activeSel.segIndex === undefined && activeSel.hit.word === s.norm));
          const isStarred = highlightTargets && Boolean(s.norm && starred.has(s.norm));
          const isKeyVocab = highlightTargets && !isStarred && Boolean(s.norm && matchesVocabTarget(maps, s.norm));
          return <ClickableWordToken key={i} seg={s} index={i} isActive={isActive} isStarred={isStarred} isKeyVocab={isKeyVocab} onClick={onWordClick} />;
        })}
      </span>
      {activeSelSearch && !activeSel && <SelectionSearchFloatingButton selection={activeSelSearch} onOpen={openSelectionSearch} />}
      {activeSel && (
        <Suspense fallback={null}>
          <LazyLookupPopover
            sel={activeSel} sourceText={text} wordPositionLabel={wordPositionLabel} anchorScrollToken={scrollToken}
            readerTheme={activeSel.readerTheme}
            backWord={prevHistoryEntry?.hit.word}
            onGoBack={prevHistoryEntry ? handleGoBack : undefined}
            onSelectWord={handleJumpRelatedWord}
            onPrevWord={activeWordPos > 0 ? () => selectWordBySegIndex(wordSegIndices[activeWordPos - 1]) : undefined}
            onNextWord={activeWordPos >= 0 && activeWordPos + 1 < wordSegIndices.length ? () => selectWordBySegIndex(wordSegIndices[activeWordPos + 1]) : undefined}
            onClose={() => { setHistory([]); setSel(null); }}
          />
        </Suspense>
      )}
    </>
  );
}
