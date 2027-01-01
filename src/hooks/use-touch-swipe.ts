"use client";

import { useRef, useState, type CSSProperties, type TouchEvent } from "react";

export type SwipeDirection = "right" | "left" | null;

/**
 * تابع خالص تشخیص جهت ژست کشیدن افقی (Swipe) با رد کردن اسکرول عمودی.
 * اگر جابه‌جایی افقی از آستانه (`threshold`) بیشتر و حداقل ۱.۲ برابر جابه‌جایی عمودی باشد، جهت را برمی‌گرداند.
 */
export function resolveSwipeDirection(
  dx: number,
  dy: number,
  threshold = 64,
): SwipeDirection {
  if (Math.abs(dx) < threshold) return null;
  if (Math.abs(dx) < Math.abs(dy) * 1.2) return null;
  return dx > 0 ? "right" : "left";
}

export interface UseTouchSwipeOptions {
  onSwipeRight?: () => void;
  onSwipeLeft?: () => void;
  threshold?: number;
  disabled?: boolean;
}

/**
 * هوک اتمیک ژست لمسی کشیدن کارت به چپ و راست (`Swipe Left / Right`) ویژهٔ موبایل.
 * همراه با بازخورد بصری چرخش نرم کارت و لرزش هپتیک در لحظهٔ ثبت.
 */
export function useTouchSwipe({
  onSwipeRight,
  onSwipeLeft,
  threshold = 64,
  disabled = false,
}: UseTouchSwipeOptions) {
  const startRef = useRef<{ x: number; y: number } | null>(null);
  const [dragX, setDragX] = useState(0);

  function onTouchStart(e: TouchEvent<HTMLElement>) {
    if (disabled || e.touches.length !== 1) return;
    const t = e.touches[0];
    startRef.current = { x: t.clientX, y: t.clientY };
  }

  function onTouchMove(e: TouchEvent<HTMLElement>) {
    if (disabled || !startRef.current || e.touches.length !== 1) return;
    const t = e.touches[0];
    const dx = t.clientX - startRef.current.x;
    const dy = t.clientY - startRef.current.y;
    if (Math.abs(dx) > Math.abs(dy) * 1.15 && Math.abs(dx) > 10) {
      const clamped = Math.max(-130, Math.min(130, dx));
      setDragX(clamped);
    }
  }

  function onTouchEnd(e: TouchEvent<HTMLElement>) {
    if (disabled || !startRef.current) return;
    const t = e.changedTouches[0];
    const dx = t ? t.clientX - startRef.current.x : dragX;
    const dy = t ? t.clientY - startRef.current.y : 0;
    startRef.current = null;
    setDragX(0);

    const dir = resolveSwipeDirection(dx, dy, threshold);
    if (dir === "right" && onSwipeRight) {
      try { navigator.vibrate?.(12); } catch { /* ignore */ }
      onSwipeRight();
    } else if (dir === "left" && onSwipeLeft) {
      try { navigator.vibrate?.(12); } catch { /* ignore */ }
      onSwipeLeft();
    }
  }

  const swipeHint: SwipeDirection =
    dragX >= threshold * 0.65 ? "right" : dragX <= -threshold * 0.65 ? "left" : null;

  const swipeStyle: CSSProperties | undefined =
    dragX !== 0
      ? {
          transform: `translate3d(${(dragX * 0.42).toFixed(1)}px, 0, 0) rotate(${(dragX * 0.035).toFixed(2)}deg)`,
          transition: "none",
        }
      : undefined;

  return {
    dragX,
    swipeHint,
    swipeStyle,
    handlers: {
      onTouchStart,
      onTouchMove,
      onTouchEnd,
    },
  };
}
