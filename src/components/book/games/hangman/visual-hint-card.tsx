"use client";

import { useCallback } from "react";
import { Eye } from "lucide-react";
import { useWordAtlasImage } from "@/hooks/use-word-atlas-image";
import { useShowImages } from "@/lib/visual-prefs-store";
import { cn, faNum } from "@/lib/utils";
import { calcVisualHintBlurPx } from "./engine";

interface VisualHintCardProps {
  word: string;
  meaning: string;
  used: readonly string[];
  result: boolean | null;
}

const STRICT_HINT_OPT = { allowKeywordFallback: false } as const;

/**
 * راهنمای تصویری تدریجی در بازی «دارباز» (`Hangman`).
 * - تصویر واژه در ابتدا تار است و با هر حدس حرف درست واضح‌تر می‌شود تا پس از تکمیل واژه کاملاً شفاف گردد.
 * - همگام با تنظیم سراسری `showImages`، کش/بازیابی مرکزی تصویر و استاندارد `DS_CLEAN_ZERO` (بدون کپسول).
 */
export function VisualHintCard({ word, meaning, used, result }: VisualHintCardProps) {
  const showImages = useShowImages();
  const { match, src, isLoaded, hasFailed, handleLoad, handleError } = useWordAtlasImage(
    showImages ? word : "",
    "thumb",
    STRICT_HINT_OPT,
  );
  const imgRef = useCallback((node: HTMLImageElement | null) => {
    if (node && node.complete && node.naturalWidth > 0) handleLoad();
  }, [handleLoad]);

  const hasValidImage = Boolean(showImages && match && src && !hasFailed);
  const { revealRatio, blurPx } = calcVisualHintBlurPx(word, used, result);
  const clarityPct = Math.round(revealRatio * 100);

  return (
    <div className="flex flex-col items-center justify-between gap-3 rounded-xl bg-muted/50 p-3.5 sm:flex-row">
      <div className={cn("flex-1 text-center", hasValidImage && "sm:text-right")}>
        <p className="text-[11.5px] font-bold text-muted-foreground">معنی واژه</p>
        <p className="mt-0.5 text-[15px] font-black leading-7">{meaning}</p>
        {hasValidImage && (
          <p className="mt-1.5 inline-flex items-center gap-1.5 text-[11.5px] font-bold leading-5 text-primary">
            <Eye size={13} className="shrink-0" aria-hidden />
            {clarityPct === 0
              ? `وضوح تصویر راهنما: ${faNum(0)}٪ — با هر حرف درست شفاف‌تر می‌شود`
              : `وضوح تصویر راهنما: ${faNum(clarityPct)}٪`}
          </p>
        )}
      </div>

      {hasValidImage && src && (
        <div
          aria-label={`تصویر راهنما با وضوح ${faNum(clarityPct)} درصد`}
          className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border bg-background/60 shadow-sm"
        >
          {!isLoaded && <span aria-hidden className="absolute inset-0 animate-pulse bg-muted/65" />}
          <img
            ref={imgRef}
            src={src}
            alt={meaning}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onLoad={handleLoad}
            onError={handleError}
            style={{ filter: `blur(${blurPx}px)` }}
            className={cn(
              "h-full w-full scale-105 object-cover transition-all duration-300",
              result !== null && "scale-100",
              isLoaded ? "opacity-100" : "opacity-0",
            )}
          />
        </div>
      )}
    </div>
  );
}
