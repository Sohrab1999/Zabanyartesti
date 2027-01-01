"use client";

import { useEffect, useRef, useState } from "react";
import { isVirtualKeyboardVisible } from "../mobile-nav";

const isEditableElement = (el: Element | null) =>
  !!el &&
  el instanceof HTMLElement &&
  (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable);

/** Detects whether the mobile virtual keyboard is currently open via visualViewport height drop. */
export function useVirtualKeyboard(): boolean {
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const baselineHeightRef = useRef(0);

  useEffect(() => {
    baselineHeightRef.current = window.innerHeight;
    let rafId = 0;
    const sync = () => {
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        const vv = window.visualViewport;
        setKeyboardOpen(
          vv
            ? isVirtualKeyboardVisible(
                Math.max(baselineHeightRef.current, window.innerHeight),
                vv.height,
                isEditableElement(document.activeElement),
              )
            : false,
        );
      });
    };
    const onOrientation = () => {
      baselineHeightRef.current = window.innerHeight;
      sync();
    };
    window.visualViewport?.addEventListener("resize", sync);
    window.addEventListener("orientationchange", onOrientation);
    document.addEventListener("focusin", sync);
    document.addEventListener("focusout", sync);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.visualViewport?.removeEventListener("resize", sync);
      window.removeEventListener("orientationchange", onOrientation);
      document.removeEventListener("focusin", sync);
      document.removeEventListener("focusout", sync);
    };
  }, []);

  return keyboardOpen;
}
