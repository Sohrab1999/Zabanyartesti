"use client";

import { ImagePlay, Loader2 } from "lucide-react";
import { useWordMemoryImage } from "@/hooks/use-word-memory-image";
import { cn } from "@/lib/utils";
import { useShowImages } from "@/lib/visual-prefs-store";
import { MemoryImagePreview } from "../lookup/memory-image-preview";

interface MemoryImageTriggerProps {
  word: string;
  meaningFa?: string;
  phonetic?: string;
  compact?: boolean;
  className?: string;
}

/**
 * دکمهٔ اتمیک ساخت «تصویر حافظه» برای واژه‌های واقعاً بی‌تصویر در بازرس واژه و دیکشنری جامع.
 * به تنظیم سراسری `showImages` احترام می‌گذارد و در صورت وجود تصویر، پیش‌نمایش صادقانه نمایش می‌دهد.
 */
export function MemoryImageTrigger({
  word,
  meaningFa,
  phonetic,
  compact = false,
  className,
}: MemoryImageTriggerProps) {
  const showImages = useShowImages();
  const { memImg, loadMemoryImage, clearMemoryImage } = useWordMemoryImage(word, meaningFa ?? "", {
    hasAtlasImage: false,
  });

  if (!showImages || !word.trim()) return null;

  if (memImg.word === word && memImg.data) {
    return (
      <div className={className}>
        <MemoryImagePreview
          word={word}
          phonetic={phonetic}
          meaningFa={meaningFa}
          base64Data={memImg.data}
          source={memImg.source}
          onDismiss={clearMemoryImage}
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => void loadMemoryImage()}
      disabled={memImg.loading}
      data-memory-trigger="true"
      aria-label={`ساخت تصویر حافظه برای ${word}`}
      className={cn(
        "inline-flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-primary/35 bg-primary/5 px-3 text-xs font-bold text-primary transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-60",
        compact ? "min-h-10 sm:min-h-9" : "min-h-10",
        className,
      )}
    >
      {memImg.loading ? (
        <>
          <Loader2 size={14} className="animate-spin shrink-0" aria-hidden />
          <span>در حال ساخت تصویر حافظه…</span>
        </>
      ) : (
        <>
          <ImagePlay size={14} className="shrink-0" aria-hidden />
          <span>ساخت تصویر حافظه برای این واژه</span>
        </>
      )}
    </button>
  );
}
