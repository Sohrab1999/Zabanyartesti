"use client";

import { useCallback } from "react";
import { BookPlus, CheckCircle2, Eye } from "lucide-react";
import { useWordAtlasImage } from "@/hooks/use-word-atlas-image";
import { useShowImages } from "@/lib/visual-prefs-store";
import { cn } from "@/lib/utils";
import type { DifficultyKey } from "../kit/difficulty";

interface VisualClueBadgeProps {
  word: string;
  meaning: string;
  level: DifficultyKey;
  result: "correct" | "wrong" | null;
}

const STRICT_CLUE_OPT = { allowKeywordFallback: false } as const;

/**
 * سرنخ و بازخورد تصویری بازی «شکار صدا» (`Listening Hunt`).
 * - در سطح آسان (`easy`) پیش از پاسخ: نمایش تصویر راهنما بدون افشای املای انگلیسی.
 * - پس از پاسخ (`correct` / `wrong`): نمایش تصویر واژه در کنار املای انگلیسی برای تثبیت دیداری-شنیداری.
 * - همگام با تنظیم سراسری `showImages`، کش/بازیابی مرکزی تصویر و استاندارد `DS_CLEAN_ZERO` (بدون کپسول).
 */
export function VisualClueBadge({ word, meaning, level, result }: VisualClueBadgeProps) {
  const showImages = useShowImages();
  const { match, src, isLoaded, hasFailed, handleLoad, handleError } = useWordAtlasImage(
    showImages ? word : "",
    "thumb",
    STRICT_CLUE_OPT,
  );
  const imgRef = useCallback((node: HTMLImageElement | null) => {
    if (node && node.complete && node.naturalWidth > 0) handleLoad();
  }, [handleLoad]);

  const hasValidImage = Boolean(showImages && match && src && !hasFailed);
  const showEasyClue = level === "easy" && result === null && hasValidImage;
  if (!showEasyClue && result === null) return null;

  return (
    <div
      className={cn(
        "flex flex-col items-center gap-2.5 rounded-xl border p-3.5 transition-all",
        result === "correct" && "match-pop border-emerald-500/40 bg-emerald-500/10",
        result === "wrong" && "match-shake border-destructive/40 bg-destructive/10",
        showEasyClue && "border-sky-500/30 bg-sky-500/5",
      )}
    >
      {showEasyClue && (
        <p className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 dark:text-sky-400">
          <Eye size={13} className="shrink-0" aria-hidden />
          راهنمای بصری سطح آسان
        </p>
      )}
      {result === "correct" && (
        <p className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 size={14} className="shrink-0" aria-hidden />
          آفرین! درست شکار شد
        </p>
      )}
      {result === "wrong" && (
        <p className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-400">
          <BookPlus size={13} className="shrink-0" aria-hidden />
          به مرور اضافه شد
        </p>
      )}

      <div className="flex items-center justify-center gap-3">
        {hasValidImage && src && (
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border bg-muted/40 shadow-sm">
            {!isLoaded && <span aria-hidden className="absolute inset-0 animate-pulse bg-muted/65" />}
            <img
              ref={imgRef}
              src={src}
              alt={result !== null ? `${word} - ${meaning}` : "سرنخ تصویری"}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onLoad={handleLoad}
              onError={handleError}
              className={cn(
                "h-full w-full object-cover transition-opacity duration-200",
                isLoaded ? "opacity-100" : "opacity-0",
              )}
            />
          </div>
        )}

        {result !== null && (
          <div className="text-center sm:text-right">
            <p className="text-xs font-medium text-muted-foreground">
              {result === "correct" ? "واژهٔ شکارشده:" : "واژهٔ درست:"}
            </p>
            <span
              dir="ltr"
              className={cn(
                "font-en text-lg font-black",
                result === "correct" ? "text-emerald-700 dark:text-emerald-300" : "text-destructive",
              )}
            >
              {word}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
