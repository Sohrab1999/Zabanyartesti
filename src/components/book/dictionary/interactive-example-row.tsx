"use client";

import { useState, type ReactNode } from "react";
import { Eye, Languages, Loader2, Quote, WifiOff } from "lucide-react";
import { resolveExampleTranslationFa } from "@/data/dictionary-examples";
import { normalizeExampleKey } from "@/lib/dictionary/bilingual-corpus";
import { findParallelFocusSpans, tokenizeExampleWords } from "@/lib/dictionary/parallel-focus";
import { tinyTranslateClient } from "@/lib/dictionary/tiny-translate-client";
import {
  OFFLINE_TRANSLATE_BADGE_LABEL, parseSafeBoldSegments, resolveExampleTranslationWithFallback,
  stripBoldTags, type TranslationOrigin,
} from "@/lib/dictionary/tiny-translate-fallback";
import { safeReadJson } from "@/lib/safe-json";
import { cn } from "@/lib/utils";
import { SpeakButton } from "../speak-button";
import { PinExampleButton } from "./dict-shared-widgets";
import { ExampleMiniLookupCard } from "./example-mini-lookup-card";
import { MineSentenceButton } from "./mine-sentence-button";

interface InteractiveExampleRowProps {
  headword: string;
  en: string;
  fa?: string;
  sourceLabel?: string;
  focusMeanings: readonly (string | undefined)[];
  recallBlur: boolean;
  parallelFocus: boolean;
  pinned: boolean;
  onPin: (resolvedFa?: string) => void;
  onSelectWord?: (word: string) => void;
}

interface LazyTranslationRecord {
  fa: string;
  origin: TranslationOrigin;
}

const lazyTranslatedCache = new Map<string, LazyTranslationRecord>();

function renderParallelHighlightedFa(faText: string, focusMeanings: readonly (string | undefined)[], enabled: boolean): ReactNode {
  if (/<b>[\s\S]*?<\/b>/i.test(faText)) {
    return parseSafeBoldSegments(faText).map((seg, i) =>
      seg.bold ? <mark key={i} className="rounded-sm bg-amber-500/20 px-0.5 font-semibold text-foreground dark:bg-amber-400/25">{seg.text}</mark> : <span key={i}>{seg.text}</span>,
    );
  }
  if (!enabled) return faText;
  const spans = findParallelFocusSpans(faText, focusMeanings, 2);
  if (spans.length === 0) return faText;

  const nodes: ReactNode[] = [];
  let cursor = 0;
  spans.forEach((sp, idx) => {
    if (sp.start > cursor) nodes.push(faText.slice(cursor, sp.start));
    nodes.push(<mark key={idx} className="rounded-sm bg-amber-500/20 px-0.5 font-semibold text-foreground dark:bg-amber-400/25">{faText.slice(sp.start, sp.end)}</mark>);
    cursor = sp.end;
  });
  if (cursor < faText.length) nodes.push(faText.slice(cursor));
  return nodes;
}

/** سطر مثال تعاملی با کلیک زنجیره‌ای، هایلایت متناظر، خودآزمایی محو و ترجمهٔ خودترمیم‌شونده + پشتیبان آفلاین TinyTranslate */
export function InteractiveExampleRow({
  headword, en, fa, sourceLabel, focusMeanings, recallBlur, parallelFocus, pinned, onPin, onSelectWord,
}: InteractiveExampleRowProps) {
  const normKey = normalizeExampleKey(en);
  const [lazyRec, setLazyRec] = useState<LazyTranslationRecord | undefined>(() =>
    normKey ? lazyTranslatedCache.get(normKey) : undefined,
  );
  const [translating, setTranslating] = useState(false);
  const [translateErr, setTranslateErr] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [activeMiniWord, setActiveMiniWord] = useState<string | null>(null);

  const bookFa = fa || resolveExampleTranslationFa(en);
  const faText = bookFa || lazyRec?.fa;
  const isOfflineTrans = !bookFa && lazyRec?.origin === "tinytranslate";
  const plainFa = faText ? stripBoldTags(faText) : undefined;
  const isBlurred = Boolean(recallBlur && !revealed && faText);
  const tokens = tokenizeExampleWords(en, headword);

  const handleLazyTranslate = async () => {
    if (translating) return;
    setTranslating(true);
    setTranslateErr(null);
    try {
      const result = await resolveExampleTranslationWithFallback({
        sentence: en,
        headword,
        bookFa,
        isOnline: typeof navigator === "undefined" ? true : navigator.onLine !== false,
        isOfflineReady: tinyTranslateClient.getSnapshot().status === "ready",
        fetchServerTranslation: async () => {
          const res = await fetch("/api/dictionary-translate-example", {
            method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sentence: en, headword }),
          });
          const json = await safeReadJson<{ fa?: string; error?: string }>(res);
          return { ok: res.ok, fa: json?.fa, error: json?.error };
        },
        translateOffline: (text, src, tgt) => tinyTranslateClient.translate(text, src, tgt),
      });
      if (result.ok) {
        const rec: LazyTranslationRecord = { fa: result.fa, origin: result.origin };
        if (normKey) lazyTranslatedCache.set(normKey, rec);
        setLazyRec(rec);
        setRevealed(true);
      } else {
        setTranslateErr(result.errorFa);
      }
    } finally {
      setTranslating(false);
    }
  };

  return (
    <div className="max-w-[68ch] space-y-1 text-xs">
      <div dir="ltr" className="font-en flex items-start gap-1.5 font-medium text-foreground">
        <Quote size={11} className="mt-1 shrink-0 text-primary/60" aria-hidden />
        <p className="flex-1 leading-relaxed">
          {tokens.map((tok, idx) =>
            tok.isTarget ? (
              <mark key={idx} className="rounded-sm bg-primary/18 px-0.5 font-bold text-primary">{tok.text}</mark>
            ) : tok.lookupWord ? (
              <button
                key={idx} type="button"
                onClick={() => setActiveMiniWord((prev) => (prev === tok.lookupWord ? null : tok.lookupWord!))}
                className={cn(
                  "inline cursor-pointer rounded-xs text-left underline decoration-transparent decoration-dotted underline-offset-4 transition-colors hover:bg-primary/10 hover:text-primary hover:decoration-primary/50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary/50",
                  activeMiniWord === tok.lookupWord && "bg-primary/15 font-semibold text-primary decoration-primary/60",
                )}
              >{tok.text}</button>
            ) : (
              <span key={idx}>{tok.text}</span>
            ),
          )}
        </p>
        <PinExampleButton pinned={pinned} onClick={() => onPin(plainFa)} />
        <SpeakButton text={en} />
      </div>

      {activeMiniWord && (
        <ExampleMiniLookupCard
          word={activeMiniWord}
          onClose={() => setActiveMiniWord(null)}
          onOpenFull={onSelectWord ? (w) => { setActiveMiniWord(null); onSelectWord(w); } : undefined}
        />
      )}

      {faText ? (
        isBlurred ? (
          <button
            type="button" onClick={() => setRevealed(true)} aria-pressed={false}
            className="group flex min-h-8 w-full items-center justify-between gap-2 rounded-md border border-dashed border-border/70 bg-muted/25 px-2.5 py-1 text-right transition-colors hover:border-primary/40 hover:bg-primary/5"
          >
            <span className="line-clamp-1 select-none text-[11.5px] leading-relaxed text-muted-foreground blur-[5px] transition-all group-hover:blur-[3px]">{plainFa}</span>
            <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-bold text-primary"><Eye size={12} aria-hidden /><span>نمایش ترجمه</span></span>
          </button>
        ) : (
          <div className="space-y-1 pr-4">
            <p className="text-[11.5px] leading-relaxed text-muted-foreground">{renderParallelHighlightedFa(faText, focusMeanings, parallelFocus)}</p>
            {isOfflineTrans && (
              <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                <WifiOff size={11} aria-hidden /><span>{OFFLINE_TRANSLATE_BADGE_LABEL}</span>
              </span>
            )}
          </div>
        )
      ) : (
        <div className="pr-4">
          <button
            type="button" disabled={translating} onClick={() => void handleLazyTranslate()}
            className="inline-flex min-h-8 items-center gap-1.5 rounded-md border border-primary/30 bg-primary/5 px-2.5 text-[11px] font-bold text-primary transition-colors hover:bg-primary/12 disabled:opacity-60"
          >
            {translating ? <Loader2 size={12} className="animate-spin" aria-hidden /> : <Languages size={12} aria-hidden />}
            <span>{translating ? "در حال ترجمهٔ روان…" : "ترجمهٔ روان این جمله"}</span>
          </button>
          {translateErr && <p className="mt-1 text-[11px] text-amber-700 dark:text-amber-300">{translateErr}</p>}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pr-4 pt-0.5">
        {sourceLabel ? <p className="text-[11px] text-muted-foreground/80">منبع: {sourceLabel}</p> : <span />}
        <MineSentenceButton headword={headword} en={en} fa={plainFa} />
      </div>
    </div>
  );
}
