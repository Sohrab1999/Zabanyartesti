"use client";

import { useCallback, useEffect, useState, type RefObject } from "react";
import { toggleShowImages, useShowImages } from "@/lib/visual-prefs-store";

/** تنظیم سراسری نمایش تصاویر واژگان با همگام‌سازی زنده و ذخیره در `visionone:global:visual-prefs` */
export function useVocabImagePref(): [boolean, () => void] {
  const showImages = useShowImages();
  const handleToggle = useCallback(() => {
    toggleShowImages();
  }, []);
  return [showImages, handleToggle];
}

/** تشخیص واکنش‌گرا برای عرض موبایل جهت محاسبهٔ اندازهٔ دستهٔ رندر */
export function useIsMobileViewport(breakpoint = 768): boolean {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < breakpoint);
    onResize();
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, [breakpoint]);
  return isMobile;
}

/** رندر تدریجی فهرست‌های بلند با ریست خودکار بر اساس کلید فیلتر */
export function useIncrementalReveal(
  total: number,
  initial: number,
  step: number,
  resetKey: string,
  minVisible = 0,
) {
  const [st, setSt] = useState(() => ({ key: resetKey, visible: initial }));
  const base = st.key === resetKey ? st.visible : initial;
  const visible = Math.min(total, Math.max(base, minVisible));
  const hasMore = visible < total;
  const loadMore = useCallback(() => {
    setSt((prev) => ({
      key: resetKey,
      visible: Math.min((prev.key === resetKey ? prev.visible : initial) + step, total),
    }));
  }, [resetKey, initial, step, total]);
  return { visible, hasMore, loadMore };
}

/** اتصال خودکار IntersectionObserver به sentinel برای بارگذاری دستهٔ بعدی */
export function useRevealSentinel(
  sentinelRef: RefObject<HTMLDivElement | null>,
  hasMore: boolean,
  loadMore: () => void,
) {
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) loadMore();
      },
      { rootMargin: "480px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [sentinelRef, hasMore, loadMore]);
}
