"use client";

import { useEffect, type RefObject } from "react";

const FOCUSABLE_SEL = 'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])';

/** مدیریت فوکوس، مهار Escape، پیمایش گالری (ArrowLeft/ArrowRight) و Focus Trap در مودال VocabLightbox */
export function useLightboxDialog({
  dialogRef,
  closeBtnRef,
  onClose,
  onPrev,
  onNext,
}: {
  dialogRef: RefObject<HTMLDivElement | null>;
  closeBtnRef: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}) {
  useEffect(() => {
    const prevFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        onClose();
        return;
      }
      if (e.key === "ArrowRight" && onPrev) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        onPrev();
        return;
      }
      if (e.key === "ArrowLeft" && onNext) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        onNext();
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SEL));
        if (focusables.length === 0) return;
        const first = focusables[0]!;
        const last = focusables[focusables.length - 1]!;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (prevFocused?.isConnected) prevFocused.focus();
    };
  }, [dialogRef, closeBtnRef, onClose, onPrev, onNext]);
}
