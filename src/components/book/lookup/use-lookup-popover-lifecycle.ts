"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { MOBILE_SHEET_BREAKPOINT } from "@/lib/lookup-position";

interface UseLookupPopoverLifecycleOptions {
  containerRef: RefObject<HTMLDivElement | null>;
  anchorScrollToken?: number;
  isDocked?: boolean;
  onPrevWord?: () => void;
  onNextWord?: () => void;
  onClose: () => void;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * مدیریت چرخهٔ عمر پاپ‌آپ دیکشنری متون:
 * - اندازه‌گیری واکنشی viewport (`visualViewport`)
 * - بستن با کلیک بیرون یا `Escape` و بازگردانی فوکوس به واژهٔ مبدأ
 * - پشتیبانی از حالت سایدبار ثابت دسکتاپ (`isDocked`) بدون بسته شدن در اسکرول
 * - Focus Trap واقعی در حالت `mobile-sheet` و پیمایش کیبورد (`ArrowLeft` / `ArrowRight`)
 */
export function useLookupPopoverLifecycle({
  containerRef,
  anchorScrollToken = 0,
  isDocked = false,
  onPrevWord,
  onNextWord,
  onClose,
}: UseLookupPopoverLifecycleOptions) {
  const ignoreScrollUntilRef = useRef(0);
  const baselineScrollYRef = useRef(typeof window !== "undefined" ? window.scrollY : 0);

  const [viewport, setViewport] = useState(() => ({
    vw: typeof window !== "undefined" ? window.innerWidth : 400,
    vh: typeof window !== "undefined" ? (window.visualViewport?.height ?? window.innerHeight) : 700,
  }));
  const isMobileSheet = viewport.vw < MOBILE_SHEET_BREAKPOINT;

  useEffect(() => {
    if (anchorScrollToken <= 0 || typeof window === "undefined") return;
    ignoreScrollUntilRef.current = Date.now() + 700;
    const timer = window.setTimeout(() => {
      baselineScrollYRef.current = window.scrollY;
    }, 520);
    return () => window.clearTimeout(timer);
  }, [anchorScrollToken]);

  useEffect(() => {
    const prevFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (isMobileSheet && containerRef.current) {
      const firstFocusable = containerRef.current.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      firstFocusable?.focus({ preventScroll: true });
    }
    return () => {
      if (prevFocused?.isConnected) {
        prevFocused.focus({ preventScroll: true });
      }
    };
  }, [containerRef, isMobileSheet]);

  useEffect(() => {
    baselineScrollYRef.current = window.scrollY;

    const onDown = (e: PointerEvent) => {
      if (isDocked && !isMobileSheet) return;
      const target = e.target as Element | null;
      if (target?.closest?.('[data-vocab-lightbox="true"]')) return;
      if (containerRef.current && !containerRef.current.contains(target as Node)) {
        onClose();
      }
    };

    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector('[data-vocab-lightbox="true"]')) return;
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === "Tab" && isMobileSheet && containerRef.current) {
        const focusables = Array.from(
          containerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter((el) => el.offsetParent !== null);
        if (focusables.length > 0) {
          const first = focusables[0]!;
          const last = focusables[focusables.length - 1]!;
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
            return;
          }
          if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
            return;
          }
        }
      }

      const activeEl = e.target as HTMLElement | null;
      const tag = activeEl?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (activeEl?.getAttribute("role") === "tab" && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
        const tabs = Array.from(activeEl.closest('[role="tablist"]')?.querySelectorAll<HTMLElement>('[role="tab"]') ?? []);
        const cur = tabs.indexOf(activeEl);
        if (cur >= 0 && tabs.length > 1) {
          e.preventDefault();
          const step = e.key === "ArrowLeft" ? 1 : -1;
          const next = tabs[(cur + step + tabs.length) % tabs.length];
          next?.focus();
          next?.click();
          return;
        }
      }
      if (e.key === "ArrowLeft" && onPrevWord) {
        e.preventDefault();
        onPrevWord();
      }
      if (e.key === "ArrowRight" && onNextWord) {
        e.preventDefault();
        onNextWord();
      }
    };

    const onScroll = () => {
      if (isDocked && !isMobileSheet) return;
      if (Date.now() < ignoreScrollUntilRef.current) {
        baselineScrollYRef.current = window.scrollY;
        return;
      }
      if (Math.abs(window.scrollY - baselineScrollYRef.current) > 120) {
        onClose();
      }
    };

    const onResize = () =>
      setViewport({
        vw: window.innerWidth,
        vh: window.visualViewport?.height ?? window.innerHeight,
      });

    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.visualViewport?.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.visualViewport?.removeEventListener("resize", onResize);
    };
  }, [containerRef, isDocked, isMobileSheet, onClose, onPrevWord, onNextWord]);

  return viewport;
}
