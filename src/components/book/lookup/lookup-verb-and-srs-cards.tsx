"use client";

import { useState } from "react";
import { ArrowLeftRight, BookmarkCheck, BookmarkPlus, Eye, EyeOff, Quote } from "lucide-react";
import { resolveExampleTranslationFa } from "@/data/dictionary-examples";
import { updateExampleStudyPrefs, useExampleStudyPrefs } from "@/lib/dictionary/example-study-prefs";
import { OFFLINE_TRANSLATE_BADGE_LABEL, type BoldTextSegment } from "@/lib/dictionary/tiny-translate-fallback";
import { DAY_MS } from "@/lib/srs-engine";
import { cn, faNum } from "@/lib/utils";
import type { IrregularInflection } from "@/lib/word-lemmatizer";
import { ClickableExampleText, RecallableTranslation } from "../dictionary/clickable-example-text";
import { MineSentenceButton } from "../dictionary/mine-sentence-button";
import { SpeakButton } from "../speak-button";
import { PopupOfflineSentenceTranslateAction } from "./lookup-offline-meaning-card";

export interface SrsMasteryMeta {
  label: string;
  dueLabel?: string;
}

export function getSrsMasteryMeta(box: number, dueAt?: number, now: number = Date.now()): SrsMasteryMeta {
  const label =
    box <= 0 ? "جدید"
      : box === 1 ? "آشنایی اولیه"
        : box === 2 ? "در حال یادگیری"
          : box === 3 ? "آشنا"
            : box === 4 ? "نزدیک تسلط"
              : "مسلط";

  if (!dueAt || box <= 0) return { label };
  const diffDays = Math.ceil((dueAt - now) / DAY_MS);
  if (diffDays <= 0) return { label, dueLabel: "امروز نوبت مرور" };
  if (diffDays === 1) return { label, dueLabel: "مرور بعدی: فردا" };
  return { label, dueLabel: `مرور بعدی: ${faNum(diffDays)} روز دیگر` };
}

export function VerbFormsStrip({
  verb,
  queriedForm,
}: {
  verb: IrregularInflection;
  queriedForm?: string;
}) {
  const q = (queriedForm ?? verb.base).toLowerCase();
  const cols: { label: string; value: string; active: boolean }[] = [
    { label: "ساده", value: verb.base, active: q === verb.base.toLowerCase() },
    { label: "گذشته", value: verb.past, active: verb.past.toLowerCase().split(/[\/,]/).map((s) => s.trim()).includes(q) },
    { label: "قسمت سوم", value: verb.participle, active: verb.participle.toLowerCase().split(/[\/,]/).map((s) => s.trim()).includes(q) },
  ];

  return (
    <div className="rounded-xl border border-border/70 bg-muted/30 p-2" aria-label="صرف فعل بی‌قاعده">
      <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground">
        <ArrowLeftRight size={12} className="text-primary" aria-hidden />
        <span>صرف فعل بی‌قاعده</span>
      </p>
      <div dir="ltr" className="grid grid-cols-3 gap-1.5 text-center">
        {cols.map((c) => (
          <div
            key={c.label}
            className={cn(
              "rounded-lg border px-1.5 py-1",
              c.active ? "border-primary/45 bg-primary/12 text-primary" : "border-border/60 bg-card/70 text-foreground/85",
            )}
          >
            <p className="text-[11px] font-semibold text-muted-foreground" dir="rtl">{c.label}</p>
            <p className="font-en truncate text-[12px] font-black leading-5">{c.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function QuickContextSnippet({
  en, fa, headword, spanStart, spanEnd, fromActiveReading = false, pinned = false, onPin, onSelectWord,
}: {
  en: string; fa?: string; headword?: string; spanStart?: number; spanEnd?: number;
  fromActiveReading?: boolean; pinned?: boolean; onPin?: () => void; onSelectWord?: (word: string) => void;
}) {
  const studyPrefs = useExampleStudyPrefs();
  const [offlineFa, setOfflineFa] = useState<{ en: string; faPlain: string; segments: BoldTextSegment[] } | null>(null);
  const validSpan =
    spanStart !== undefined && spanEnd !== undefined && spanStart >= 0 && spanEnd > spanStart && spanEnd <= en.length;
  const resolvedFa = fa || resolveExampleTranslationFa(en);
  const activeOffline = offlineFa?.en === en ? offlineFa : null;
  const effectiveFa = resolvedFa || activeOffline?.faPlain;

  return (
    <div className="space-y-1.5 rounded-xl border border-border/65 bg-muted/25 p-2.5" aria-label={fromActiveReading ? "جملهٔ فعال همین متن" : "یک مثال کاربردی سریع"}>
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <p className="flex items-center gap-1 text-[11px] font-bold text-muted-foreground">
          <Quote size={11} className="text-primary" aria-hidden />
          <span>{fromActiveReading ? "در همین متن" : "در جمله"}</span>
        </p>
        <div className="flex flex-wrap shrink-0 items-center gap-1">
          {effectiveFa && (
            <button
              type="button" aria-pressed={studyPrefs.recallBlur}
              onClick={() => updateExampleStudyPrefs({ recallBlur: !studyPrefs.recallBlur })}
              title="محو کردن ترجمه برای تمرین درک جمله"
              className={cn(
                "inline-flex h-8 shrink-0 items-center gap-1 rounded-md border px-2 text-[11px] font-bold transition-colors",
                studyPrefs.recallBlur
                  ? "border-amber-500/45 bg-amber-500/12 text-amber-800 dark:text-amber-200"
                  : "border-border/70 bg-card text-muted-foreground hover:border-primary/40 hover:text-primary",
              )}
            >
              {studyPrefs.recallBlur ? <EyeOff size={12} aria-hidden /> : <Eye size={12} aria-hidden />}
              <span>محو</span>
            </button>
          )}
          {onPin && (
            <button
              type="button" onClick={onPin}
              aria-label={pinned ? "ذخیره شده در یادداشت و مرور" : "ذخیرهٔ این جمله در یادداشت و مرور"}
              title={pinned ? "در یادداشت و صف مرور ذخیره شد" : "ذخیرهٔ این جمله در یادداشت و افزودن به مرور"}
              className={cn(
                "inline-flex h-8 shrink-0 items-center gap-1 rounded-md border px-2 text-[11px] font-bold transition-colors active:scale-95",
                pinned
                  ? "border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:border-emerald-400/35 dark:text-emerald-300"
                  : "border-border/70 bg-card text-muted-foreground hover:border-primary/40 hover:text-primary",
              )}
            >
              {pinned ? <BookmarkCheck size={12} aria-hidden /> : <BookmarkPlus size={12} aria-hidden />}
              <span>{pinned ? "ذخیره شد" : "ذخیره"}</span>
            </button>
          )}
          {headword && <MineSentenceButton headword={headword} en={en} fa={effectiveFa} compact />}
          <SpeakButton text={en} size="sm" label="پخش جمله نمونه" />
        </div>
      </div>
      <p dir="ltr" className="font-en w-full text-left text-[13px] leading-6 text-foreground/95">
        {headword && onSelectWord ? (
          <ClickableExampleText headword={headword} en={en} onSelectWord={onSelectWord} />
        ) : validSpan ? (
          <>
            {en.slice(0, spanStart)}
            <mark className="rounded-sm bg-primary/18 px-0.5 font-bold text-primary">{en.slice(spanStart, spanEnd)}</mark>
            {en.slice(spanEnd)}
          </>
        ) : (
          en
        )}
      </p>
      {resolvedFa ? (
        <div className="border-t border-border/45 pt-1.5">
          <RecallableTranslation fa={resolvedFa} recallBlur={studyPrefs.recallBlur} className="text-muted-foreground" />
        </div>
      ) : activeOffline ? (
        <div className="space-y-1 border-t border-border/45 pt-1.5">
          <p className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">{OFFLINE_TRANSLATE_BADGE_LABEL}</p>
          <p className="text-[12px] leading-5 text-muted-foreground">
            {activeOffline.segments.map((seg, i) =>
              seg.bold ? <strong key={i} className="font-black text-primary">{seg.text}</strong> : <span key={i}>{seg.text}</span>,
            )}
          </p>
        </div>
      ) : headword ? (
        <div className="border-t border-border/45 pt-1.5">
          <PopupOfflineSentenceTranslateAction
            sentence={en}
            headword={headword}
            onTranslated={(faPlain, segments) => setOfflineFa({ en, faPlain, segments })}
          />
        </div>
      ) : null}
    </div>
  );
}
