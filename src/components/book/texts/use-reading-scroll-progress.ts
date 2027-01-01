"use client";

import { useEffect, useState, type RefObject } from "react";

export function computeScrollProgressPercent(
  elementTop: number,
  elementHeight: number,
  viewportHeight: number,
): number {
  if (elementHeight <= 0 || viewportHeight <= 0) return 0;
  const scrollable = Math.max(1, elementHeight - viewportHeight * 0.55);
  const traveled = viewportHeight * 0.35 - elementTop;
  const raw = (traveled / scrollable) * 100;
  return Math.max(0, Math.min(100, Math.round(raw)));
}

export function useReadingScrollProgress(
  containerRef: RefObject<HTMLElement | null>,
  enabled: boolean,
  resetKey: string,
): number {
  const [state, setState] = useState<{ key: string; percent: number }>({
    key: resetKey,
    percent: 0,
  });

  useEffect(() => {
    if (!enabled) return;
    let rafId = 0;

    const measure = () => {
      rafId = 0;
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const next = computeScrollProgressPercent(rect.top, rect.height, window.innerHeight);
      setState((prev) =>
        prev.key === resetKey && prev.percent === next ? prev : { key: resetKey, percent: next },
      );
    };

    const schedule = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(measure);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [containerRef, enabled, resetKey]);

  if (!enabled) return 0;
  return state.key === resetKey ? state.percent : 0;
}
