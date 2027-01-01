"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";

export const SIDEBAR_PIN_STORAGE_KEY = "visionone:desktop-sidebar-pinned";
export const SIDEBAR_PIN_EVENT = "visionone:sidebar-pin-change";

/** تابع خالص پارس وضعیت Pin سایدبار از رشتهٔ localStorage */
export function parseSidebarPinned(raw: string | null | undefined, fallback = true): boolean {
  if (raw === "true" || raw === "1") return true;
  if (raw === "false" || raw === "0") return false;
  return fallback;
}

function subscribeSidebarPin(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(SIDEBAR_PIN_EVENT, onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener(SIDEBAR_PIN_EVENT, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

function getSidebarPinSnapshot(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return parseSidebarPinned(window.localStorage.getItem(SIDEBAR_PIN_STORAGE_KEY), true);
  } catch {
    return true;
  }
}

function getServerSidebarPinSnapshot(): boolean {
  return true;
}

/**
 * هوک مدیریت وضعیت Pin / Collapse پایدار سایدبار دسکتاپ (فاز ۱-۱ بهینه‌سازی دسکتاپ).
 * - مبتنی بر useSyncExternalStore برای همگام‌سازی بدون لگ بین کامپوننت‌های Shell
 * - پشتیبانی از میانبر صفحه‌کلید سراسری Ctrl+B / Cmd+B برای باز و بسته کردن سریع سایدبار
 */
export function useSidebarPin(enableShortcut = false) {
  const pinned = useSyncExternalStore(
    subscribeSidebarPin,
    getSidebarPinSnapshot,
    getServerSidebarPinSnapshot,
  );

  const setPinned = useCallback((next: boolean | ((prev: boolean) => boolean)) => {
    const current = getSidebarPinSnapshot();
    const resolved = typeof next === "function" ? next(current) : next;
    try {
      window.localStorage.setItem(SIDEBAR_PIN_STORAGE_KEY, String(resolved));
    } catch {
      // نادیده گرفتن خطا
    }
    window.dispatchEvent(new CustomEvent<boolean>(SIDEBAR_PIN_EVENT, { detail: resolved }));
  }, []);

  const togglePinned = useCallback(() => {
    setPinned((prev) => !prev);
  }, [setPinned]);

  useEffect(() => {
    if (!enableShortcut) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "b") {
        e.preventDefault();
        togglePinned();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enableShortcut, togglePinned]);

  return { pinned, setPinned, togglePinned };
}
