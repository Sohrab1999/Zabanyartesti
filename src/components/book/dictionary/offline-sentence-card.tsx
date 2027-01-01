"use client";

import { useState } from "react";
import { Check, Copy, Languages, WifiOff, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import {
  OFFLINE_TRANSLATE_BADGE_LABEL,
  parseSafeBoldSegments,
  stripBoldTags,
  type FreeSentenceTranslation,
} from "@/lib/dictionary/tiny-translate-fallback";
import { SpeakButton } from "../speak-button";

interface OfflineSentenceCardProps {
  translation: FreeSentenceTranslation;
  onClose?: () => void;
}

/** کارت نمایش ترجمهٔ جملهٔ آزاد توسط موتور آفلاین TinyTranslate با برچسب شفاف منبع */
export function OfflineSentenceCard({ translation, onClose }: OfflineSentenceCardProps) {
  const [copied, setCopied] = useState(false);
  const segments = parseSafeBoldSegments(translation.translatedText);
  const plainOut = stripBoldTags(translation.translatedText);
  const englishSide = translation.srcLang === "en" ? translation.sourceText : plainOut;
  const directionLabel = translation.srcLang === "en" ? "انگلیسی ← فارسی" : "فارسی ← انگلیسی";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(plainOut);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // نادیده گرفتن محدودیت کلیپ‌بورد در محیط‌های محدود
    }
  };

  return (
    <Card className="overflow-hidden border-emerald-500/30 bg-card shadow-sm">
      <CardContent className="space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/35 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              <WifiOff size={12} aria-hidden />
              <span>{OFFLINE_TRANSLATE_BADGE_LABEL}</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-md border border-border/70 bg-muted/40 px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
              <Languages size={12} aria-hidden />
              <span>{directionLabel}</span>
            </span>
          </div>
          <div className="flex items-center gap-1">
            {englishSide && <SpeakButton text={englishSide} />}
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="inline-flex min-h-8 items-center gap-1 rounded-md border border-border/70 bg-muted/30 px-2 text-[11px] font-bold text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
              aria-label="کپی ترجمه"
            >
              {copied ? <Check size={12} className="text-emerald-600" aria-hidden /> : <Copy size={12} aria-hidden />}
              <span>{copied ? "کپی شد" : "کپی"}</span>
            </button>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="بستن کارت ترجمه"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="rounded-lg border border-border/70 bg-muted/25 p-3">
            <p className="mb-1 text-[11px] font-bold text-muted-foreground">متن ورودی</p>
            <p
              dir={translation.srcLang === "en" ? "ltr" : "rtl"}
              className={translation.srcLang === "en" ? "font-en text-sm leading-relaxed text-foreground" : "text-sm leading-relaxed text-foreground"}
            >
              {translation.sourceText}
            </p>
          </div>

          <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/5 p-3">
            <p className="mb-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">ترجمهٔ پیشنهادی</p>
            <p
              dir={translation.tgtLang === "en" ? "ltr" : "rtl"}
              className={translation.tgtLang === "en" ? "font-en text-sm font-medium leading-relaxed text-foreground" : "text-sm font-medium leading-relaxed text-foreground"}
            >
              {segments.map((seg, i) =>
                seg.bold ? (
                  <strong key={i} className="rounded-sm bg-primary/15 px-0.5 font-bold text-primary">
                    {seg.text}
                  </strong>
                ) : (
                  <span key={i}>{seg.text}</span>
                ),
              )}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
