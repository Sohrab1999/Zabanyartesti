"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

interface StorySceneLightboxProps {
  src: string;
  alt: string;
  captionFa: string;
  onClose: () => void;
}

export function StorySceneLightbox({ src, alt, captionFa, onClose }: StorySceneLightboxProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const prevFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      else if (e.key === "Tab") {
        e.preventDefault();
        closeBtnRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = prevOverflow;
      prevFocused?.focus();
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={captionFa}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4 backdrop-blur-xs sm:p-6"
    >
      <figure
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl overflow-hidden rounded-2xl bg-[#181511] p-3 text-[#F4EFE5] shadow-2xl sm:p-4"
      >
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="بستن تصویر"
          className="absolute left-5 top-5 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/65 text-white transition-colors hover:bg-black/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 sm:h-10 sm:w-10"
        >
          <X size={18} aria-hidden />
        </button>
        <div className="aspect-[16/9] w-full overflow-hidden rounded-xl bg-black/30">
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            className="h-full w-full object-contain"
          />
        </div>
        <figcaption className="mt-3 text-center text-[13px] font-medium leading-6 text-[#E4DCCB]">
          {captionFa}
        </figcaption>
      </figure>
    </div>
  );
}
