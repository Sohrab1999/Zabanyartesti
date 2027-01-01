"use client";

import { useState } from "react";
import { BookOpen, Maximize2, X } from "lucide-react";
import type { MemoryImageSource } from "@/hooks/use-word-memory-image";
import { cn } from "@/lib/utils";
import { VocabLightbox } from "../atlas/vocab-lightbox";

interface MemoryImagePreviewProps {
  word: string;
  phonetic?: string;
  meaningFa?: string;
  base64Data: string;
  source?: MemoryImageSource | null;
  onDismiss?: () => void;
}

/** پیشنمایش فشردهٔ تصویر حافظه یا کارت خلاصهٔ آفلاین با تفکیک صادقانهٔ منبع و اتصال به `VocabLightbox` */
export function MemoryImagePreview({
  word, phonetic, meaningFa, base64Data, source, onDismiss,
}: MemoryImagePreviewProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const isFallbackCard = source === "fallback-card" || (!source && base64Data.startsWith("PHN2Zy"));
  const imageUrl =
    (base64Data.startsWith("PHN2Zy") ? "data:image/svg+xml;base64," : "data:image/png;base64,") +
    base64Data;

  return (
    <>
      <div
        data-memory-preview="true"
        data-memory-source={isFallbackCard ? "fallback-card" : "ai"}
        className={cn(
          "flex items-center gap-2.5 rounded-xl border p-2 shadow-2xs",
          isFallbackCard ? "border-border/80 bg-muted/40" : "border-primary/25 bg-muted/35",
        )}
      >
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label={isFallbackCard ? `بزرگ‌نمایی کارت خلاصهٔ حافظه برای ${word}` : `بزرگ‌نمایی تصویر حافظه برای ${word}`}
          className="group relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-border/70 bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <img
            src={imageUrl}
            alt={isFallbackCard ? `کارت خلاصهٔ حافظه برای ${word}` : `تصویر حافظه برای واژه ${word}`}
            decoding="async"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
          />
          <span aria-hidden className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition-opacity group-hover:opacity-100">
            <Maximize2 size={14} className="text-white" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          className="min-w-0 flex-1 space-y-0.5 text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <p className={cn("flex items-center gap-1.5 text-[11.5px] font-black", isFallbackCard ? "text-foreground/90" : "text-primary")}>
            {isFallbackCard ? <BookOpen size={12} className="shrink-0 text-amber-600 dark:text-amber-400" aria-hidden /> : <Maximize2 size={12} className="shrink-0" aria-hidden />}
            <span>{isFallbackCard ? "کارت خلاصهٔ حافظه (بدون سرویس تصویرساز)" : "تصویر حافظه آماده است"}</span>
          </p>
          <p className="truncate text-[11px] font-semibold text-muted-foreground">
            <span dir="ltr" className="font-en font-bold text-foreground/85">{word}</span>
            {meaningFa ? ` · ${meaningFa}` : ""}
          </p>
          <p className={cn("text-[11px] font-bold", isFallbackCard ? "text-muted-foreground" : "text-primary/85")}>
            {isFallbackCard ? "برای مشاهدهٔ بزرگ‌تر کارت لمس کن" : "برای نمایش تمام‌صفحه و زوم لمس کن"}
          </p>
        </button>

        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="بستن پیش‌نمایش تصویر حافظه"
            title="بستن پیش‌نمایش"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border/60 bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:h-8 sm:w-8"
          >
            <X size={15} aria-hidden />
          </button>
        )}
      </div>

      {lightboxOpen && (
        <VocabLightbox
          word={word}
          phoneticUk={phonetic}
          meaningFa={meaningFa}
          imageUrl={imageUrl}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </>
  );
}
