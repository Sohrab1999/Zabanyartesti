"use client";

import { useEffect, useState } from "react";
import { Download, Languages, Loader2, SearchX, WifiOff } from "lucide-react";
import {
  resolvePopupOfflineMeaning,
  resolvePopupOfflineSentenceFa,
} from "@/lib/dictionary/reading-popup-parity";
import { tinyTranslateClient, useTinyTranslateState } from "@/lib/dictionary/tiny-translate-client";
import { OFFLINE_TRANSLATE_BADGE_LABEL, type BoldTextSegment } from "@/lib/dictionary/tiny-translate-fallback";
import { faNum } from "@/lib/utils";

interface LookupOfflineMeaningCardProps {
  word: string;
  missMessage: string;
  hasDict: boolean;
  onSwitchToExamples: () => void;
}

/** پشتیبان ترجمهٔ آفلاین TinyTranslate در پاپ‌آپ ریدینگ هنگام نبود معنی در کتاب، میان‌کتابی و هسته */
export function LookupOfflineMeaningCard({
  word, missMessage, hasDict, onSwitchToExamples,
}: LookupOfflineMeaningCardProps) {
  const tt = useTinyTranslateState();
  const [settled, setSettled] = useState<{ word: string; meaningFa: string | null } | null>(null);

  const isReady = tt.status === "ready";
  const canDownload = tt.status !== "unsupported" && tt.status !== "downloading" && !isReady;
  const activeResult = settled?.word === word ? settled.meaningFa : null;
  const translating = Boolean(isReady && word.trim() && settled?.word !== word);

  useEffect(() => {
    if (!isReady || !word.trim()) return;
    let cancelled = false;
    void resolvePopupOfflineMeaning({
      word,
      isOfflineReady: true,
      translateOffline: (text, src, tgt) => tinyTranslateClient.translate(text, src, tgt),
    }).then((res) => {
      if (cancelled) return;
      setSettled({ word, meaningFa: res.ok ? res.meaningFa : null });
    });
    return () => { cancelled = true; };
  }, [isReady, word]);

  if (activeResult) {
    return (
      <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/8 px-3 py-2.5" aria-label={OFFLINE_TRANSLATE_BADGE_LABEL}>
        <p className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
          <WifiOff size={12} aria-hidden />
          <span>{OFFLINE_TRANSLATE_BADGE_LABEL}</span>
        </p>
        <p className="mt-1 text-[14.5px] font-black leading-6 text-foreground">{activeResult}</p>
      </div>
    );
  }

  if (translating) {
    return (
      <div className="flex h-9 items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/6 px-3" role="status">
        <Loader2 size={13} className="animate-spin text-emerald-600 dark:text-emerald-400" aria-hidden />
        <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">در حال ترجمهٔ آفلاین با TinyTranslate…</span>
      </div>
    );
  }

  if (hasDict) return null;

  return (
    <div className="space-y-2 rounded-xl border border-border/70 bg-muted/35 p-2.5">
      <p className="flex items-center gap-1.5 text-[11.5px] leading-5 text-muted-foreground">
        <SearchX size={13} className="shrink-0" aria-hidden /> {missMessage}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {canDownload && (
          <button
            type="button"
            onClick={() => void tinyTranslateClient.ensureReady()}
            className="inline-flex min-h-9 sm:min-h-8 items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 text-[11px] font-black text-emerald-700 transition-colors hover:bg-emerald-500/18 dark:text-emerald-300"
          >
            <Download size={12} aria-hidden />
            <span>ترجمهٔ آفلاین (TinyTranslate)</span>
          </button>
        )}
        {tt.status === "downloading" && (
          <span className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-primary/25 bg-primary/8 px-2.5 text-[11px] font-bold text-primary tabular-nums">
            <Loader2 size={12} className="animate-spin" aria-hidden />
            <span>آماده‌سازی مترجم آفلاین ({faNum(tt.progressPercent)}٪)</span>
          </span>
        )}
        <button type="button" onClick={onSwitchToExamples} className="inline-flex min-h-9 sm:min-h-8 items-center text-[11.5px] font-black text-primary underline-offset-4 hover:underline">
          مشاهدهٔ جمله‌های واقعی این واژه در کتاب‌ها ←
        </button>
      </div>
    </div>
  );
}

/** دکمهٔ ترجمهٔ آفلاین جملهٔ فعال ریدینگ با حفظ امن تگ <b> روی واژهٔ هدف */
export function PopupOfflineSentenceTranslateAction({
  sentence, headword, onTranslated,
}: {
  sentence: string;
  headword: string;
  onTranslated: (faPlain: string, segments: BoldTextSegment[]) => void;
}) {
  const tt = useTinyTranslateState();
  const [busy, setBusy] = useState(false);

  if (tt.status === "unsupported") return null;

  async function handleTranslate() {
    setBusy(true);
    try {
      if (tt.status !== "ready") await tinyTranslateClient.ensureReady();
      const res = await resolvePopupOfflineSentenceFa({
        sentence,
        headword,
        isOfflineReady: tinyTranslateClient.getSnapshot().status === "ready",
        translateOffline: (text, src, tgt) => tinyTranslateClient.translate(text, src, tgt),
      });
      if (res.ok) onTranslated(res.faPlain, res.segments);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      disabled={busy || tt.status === "downloading"}
      onClick={() => void handleTranslate()}
      className="inline-flex min-h-8 items-center gap-1.5 rounded-md border border-emerald-500/35 bg-emerald-500/8 px-2 text-[11px] font-bold text-emerald-700 transition-colors hover:bg-emerald-500/15 disabled:opacity-60 dark:text-emerald-300"
    >
      {busy || tt.status === "downloading" ? <Loader2 size={12} className="animate-spin" aria-hidden /> : <Languages size={12} aria-hidden />}
      <span>
        {tt.status === "downloading"
          ? `دانلود مترجم آفلاین (${faNum(tt.progressPercent)}٪)`
          : tt.status === "ready"
            ? "ترجمهٔ آفلاین این جمله"
            : "ترجمهٔ آفلاین (TinyTranslate)"}
      </span>
    </button>
  );
}
