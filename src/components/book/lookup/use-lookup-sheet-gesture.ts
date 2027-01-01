"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import {
  KEYBOARD_SHRINK_THRESHOLD_PX,
  resolveSheetSwipeOutcome,
  type SheetSnapState,
} from "@/lib/lookup-sheet-state";

interface UseLookupSheetGestureOptions {
  enabled: boolean;
  containerRef: RefObject<HTMLDivElement | null>;
  activeTab: string;
  onClose: () => void;
}

interface DragSession {
  pointerId: number;
  startY: number;
  startTime: number;
  lastY: number;
  lastTime: number;
  moved: boolean;
}

/**
 * مدیریت ژست سوایپ شیت دومرحله‌ای موبایل (Peek ↔ Full + سوایپ پایین برای بستن)،
 * تشخیص باز شدن کیبورد مجازی در تب «یادداشت» و احترام به `prefers-reduced-motion`.
 */
export function useLookupSheetGesture({
  enabled,
  containerRef,
  activeTab,
  onClose,
}: UseLookupSheetGestureOptions) {
  const [snap, setSnap] = useState<SheetSnapState>("peek");
  const [dragOffsetY, setDragOffsetY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const dragRef = useRef<DragSession | null>(null);
  const suppressNextClickRef = useRef(false);

  useEffect(() => {
    if (!enabled || typeof window === "undefined") return;

    const computeKeyboard = () => {
      const vvHeight = window.visualViewport?.height;
      const layoutHeight = window.innerHeight;
      const shrunk = typeof vvHeight === "number" && layoutHeight - vvHeight > KEYBOARD_SHRINK_THRESHOLD_PX;
      const active = document.activeElement;
      const focusedInputInside = Boolean(
        active &&
          containerRef.current?.contains(active) &&
          (active.tagName === "TEXTAREA" || active.tagName === "INPUT"),
      );
      setKeyboardOpen(shrunk || (activeTab === "note" && focusedInputInside));
    };

    const raf = window.requestAnimationFrame(computeKeyboard);
    const onFocusChange = () => window.setTimeout(computeKeyboard, 60);
    window.visualViewport?.addEventListener("resize", computeKeyboard);
    window.addEventListener("focusin", onFocusChange);
    window.addEventListener("focusout", onFocusChange);
    return () => {
      window.cancelAnimationFrame(raf);
      window.visualViewport?.removeEventListener("resize", computeKeyboard);
      window.removeEventListener("focusin", onFocusChange);
      window.removeEventListener("focusout", onFocusChange);
    };
  }, [enabled, containerRef, activeTab]);

  const toggleSnap = useCallback(() => {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      return;
    }
    setSnap((prev) => (prev === "full" ? "peek" : "full"));
  }, []);

  const onHandlePointerDown = useCallback(
    (e: ReactPointerEvent<HTMLButtonElement>) => {
      if (!enabled) return;
      e.currentTarget.setPointerCapture?.(e.pointerId);
      const now = performance.now();
      dragRef.current = {
        pointerId: e.pointerId,
        startY: e.clientY,
        startTime: now,
        lastY: e.clientY,
        lastTime: now,
        moved: false,
      };
      setIsDragging(true);
    },
    [enabled],
  );

  const onHandlePointerMove = useCallback(
    (e: ReactPointerEvent<HTMLButtonElement>) => {
      const s = dragRef.current;
      if (!s || s.pointerId !== e.pointerId) return;
      const dy = e.clientY - s.startY;
      if (Math.abs(dy) > 6) s.moved = true;
      s.lastY = e.clientY;
      s.lastTime = performance.now();
      // محدودسازی کشش رو به بالا برای جلوگیری از جهش غیرطبیعی
      const clampedOffset = dy < 0 ? Math.max(-72, Math.round(dy * 0.45)) : Math.min(280, Math.round(dy));
      setDragOffsetY(clampedOffset);
    },
    [],
  );

  const finishDrag = useCallback(
    (e: ReactPointerEvent<HTMLButtonElement>, cancelled: boolean) => {
      const s = dragRef.current;
      if (!s || s.pointerId !== e.pointerId) return;
      dragRef.current = null;
      setIsDragging(false);
      setDragOffsetY(0);
      if (cancelled || !s.moved) return;

      suppressNextClickRef.current = true;
      const totalDy = e.clientY - s.startY;
      const dt = Math.max(16, performance.now() - s.startTime);
      const velocityY = totalDy / dt;
      const outcome = resolveSheetSwipeOutcome({ currentSnap: snap, deltaY: totalDy, velocityY });
      if (outcome === "close") onClose();
      else setSnap(outcome);
    },
    [snap, onClose],
  );

  return {
    snap,
    setSnap,
    dragOffsetY,
    isDragging,
    keyboardOpen: enabled && keyboardOpen,
    toggleSnap,
    handleProps: {
      onPointerDown: onHandlePointerDown,
      onPointerMove: onHandlePointerMove,
      onPointerUp: (e: ReactPointerEvent<HTMLButtonElement>) => finishDrag(e, false),
      onPointerCancel: (e: ReactPointerEvent<HTMLButtonElement>) => finishDrag(e, true),
    },
  };
}
