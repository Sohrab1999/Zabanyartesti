"use client";

import { useCallback, useState } from "react";
import { Maximize2 } from "lucide-react";
import { useWordAtlasImage } from "@/hooks/use-word-atlas-image";
import { cn } from "@/lib/utils";
import { useShowImages } from "@/lib/visual-prefs-store";
import { VocabLightbox } from "./vocab-lightbox";

interface VocabIllustrationProps {
  word: string;
  meaningFa?: string;
  phoneticUk?: string;
  phoneticUs?: string;
  size?: "xs" | "sm" | "md" | "lg";
  enableZoom?: boolean;
  ignoreGlobalPref?: boolean;
  allowKeywordFallback?: boolean;
  onPrev?: () => void;
  onNext?: () => void;
  galleryLabel?: string;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<VocabIllustrationProps["size"]>, string> = {
  xs: "h-12 w-12 rounded-xl",
  sm: "h-14 w-14 rounded-xl",
  md: "h-24 w-24 rounded-2xl",
  lg: "h-32 w-32 rounded-2xl",
};

/** کامپوننت اتمیک تصویر واژه با بارگذاری تنبل، اسکلتون Zero-CLS، آیکون زوم موبایل و لایت‌باکس نسل دوم */
export function VocabIllustration({
  word, meaningFa, phoneticUk, phoneticUs, size = "sm", enableZoom = true,
  ignoreGlobalPref = false, allowKeywordFallback = true, onPrev, onNext, galleryLabel, className,
}: VocabIllustrationProps) {
  const showImages = useShowImages();
  const activeWord = showImages || ignoreGlobalPref ? word : "";
  const { match, src, fullSrc, isLoaded, hasFailed, handleLoad, handleError } = useWordAtlasImage(
    activeWord,
    size === "lg" ? "full" : "thumb",
    { allowKeywordFallback },
  );
  const [zoomOpen, setZoomOpen] = useState(false);

  const imgRefCallback = useCallback(
    (img: HTMLImageElement | null) => {
      if (img && img.complete && img.naturalWidth > 0 && !isLoaded) handleLoad();
    },
    [isLoaded, handleLoad],
  );

  if (!activeWord || !match || !src || hasFailed) return null;

  const openZoom = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (enableZoom) setZoomOpen(true);
  };

  return (
    <>
      <span
        role={enableZoom ? "button" : undefined}
        tabIndex={enableZoom ? 0 : undefined}
        onClick={enableZoom ? openZoom : undefined}
        onKeyDown={
          enableZoom
            ? (e) => {
                e.stopPropagation();
                if (e.key === "Enter" || e.key === " ") openZoom(e);
              }
            : undefined
        }
        aria-label={enableZoom ? `بزرگ‌نمایی تصویر واژه ${word}` : undefined}
        title={enableZoom ? "برای بزرگ‌نمایی تصویر کلیک کنید" : undefined}
        className={cn(
          "group relative inline-flex shrink-0 overflow-hidden border border-border/70 bg-muted/40 shadow-xs transition-transform select-none",
          enableZoom && "cursor-zoom-in hover:scale-105 hover:border-primary/50 active:scale-95",
          SIZE_CLASSES[size],
          className,
        )}
      >
        {!isLoaded && <span aria-hidden className="absolute inset-0 animate-pulse bg-muted/60" />}
        <img
          ref={imgRefCallback}
          src={src}
          alt={word}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={handleLoad}
          onError={handleError}
          className={cn("h-full w-full object-cover transition-opacity duration-200", isLoaded ? "opacity-100" : "opacity-0")}
        />
        {enableZoom && isLoaded && (
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-1 left-1 rounded-md bg-black/65 p-1 text-white shadow-xs transition-opacity opacity-80 sm:opacity-0 sm:group-hover:opacity-100"
          >
            <Maximize2 size={10} />
          </span>
        )}
      </span>

      {zoomOpen && fullSrc && (
        <VocabLightbox
          word={word}
          thumbUrl={match.thumbUrl}
          phoneticUk={phoneticUk || match.phoneticUk}
          phoneticUs={phoneticUs || match.phoneticUs}
          meaningFa={meaningFa}
          matchedToken={match.matchKind === "keyword" ? match.matchedToken : undefined}
          imageUrl={fullSrc}
          onPrev={onPrev}
          onNext={onNext}
          galleryLabel={galleryLabel}
          onClose={() => setZoomOpen(false)}
        />
      )}
    </>
  );
}
