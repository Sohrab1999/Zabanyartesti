"use client";

import { useEffect } from "react";
import { getActiveBookSnapshot, subscribeActiveBook } from "@/lib/book-storage";
import { flushOfflineQueue } from "@/lib/offline-queue";
import { cacheBookForOffline, collectPageChunkUrls, fetchCachedBooksFromSw } from "@/lib/pwa-offline-books";
import { setPwaSwReady, setPwaUpdateAvailable } from "@/lib/pwa-store";

/**
 * ثبت سرویس‌ورکر PWA، همگام‌سازی کتاب‌های کش‌شده و اتصال وضعیت به pwa-store.
 * پاکسازی کش‌های قدیمی (مانند visionone-v3) به activate در public/sw.js و
 * flush رویداد online به offline-queue.ts واگذار شده است.
 */
export function PwaRegister() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mountFlush = setTimeout(() => { void flushOfflineQueue(); }, 2500);
    if (!("serviceWorker" in navigator)) return () => clearTimeout(mountFlush);

    const { protocol, hostname } = window.location;
    const isSecure = protocol === "https:" || hostname === "localhost" || hostname === "127.0.0.1";
    setPwaSwReady(Boolean(navigator.serviceWorker.controller));

    const onSwMessage = (event: MessageEvent) => {
      const data = (event.data ?? {}) as { type?: string };
      const port = event.ports?.[0];
      if (data.type !== "COLLECT_SCRIPTS" || !port) return;
      try { port.postMessage({ urls: collectPageChunkUrls() }); } catch { /* noop */ }
    };
    const onControllerChange = () => {
      setPwaSwReady(Boolean(navigator.serviceWorker.controller));
      setPwaUpdateAvailable(null);
      void fetchCachedBooksFromSw();
    };
    navigator.serviceWorker.addEventListener("message", onSwMessage);
    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);

    if (!isSecure) {
      return () => {
        navigator.serviceWorker.removeEventListener("message", onSwMessage);
        navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
        clearTimeout(mountFlush);
      };
    }

    let cancelled = false;
    let bookTimer: ReturnType<typeof setTimeout> | null = null;
    let lastScheduledBook: string | null = null;

    const scheduleActiveBookBundle = (delayMs = 2500) => {
      const activeBook = getActiveBookSnapshot();
      if (!activeBook || activeBook === lastScheduledBook) return;
      if (bookTimer) clearTimeout(bookTimer);
      bookTimer = setTimeout(() => {
        bookTimer = null;
        if (cancelled) return;
        const current = getActiveBookSnapshot();
        if (!current) return;
        lastScheduledBook = current;
        void cacheBookForOffline(current);
      }, delayMs);
    };

    const unsubBook = subscribeActiveBook(() => scheduleActiveBookBundle(2500));

    const watchRegistration = (reg: ServiceWorkerRegistration) => {
      if (reg.waiting && navigator.serviceWorker.controller) setPwaUpdateAvailable(reg.waiting);
      reg.addEventListener("updatefound", () => {
        const installing = reg.installing;
        if (!installing) return;
        installing.addEventListener("statechange", () => {
          if (installing.state === "installed" && navigator.serviceWorker.controller) {
            setPwaUpdateAvailable(reg.waiting ?? installing);
          }
        });
      });
    };

    const register = () => {
      if (cancelled) return;
      navigator.serviceWorker.getRegistrations()
        .then((regs) => Promise.all(regs.map((r) => r.update().catch(() => undefined))))
        .catch(() => undefined);
      navigator.serviceWorker.register("/sw.js")
        .then((reg) => {
          watchRegistration(reg);
          void reg.update().catch(() => undefined);
          return navigator.serviceWorker.ready;
        })
        .then((reg) => {
          if (cancelled) return;
          setPwaSwReady(Boolean(navigator.serviceWorker.controller ?? reg.active));
          void fetchCachedBooksFromSw();
          scheduleActiveBookBundle(3500);
        })
        .catch(() => undefined);
    };

    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });

    return () => {
      cancelled = true;
      unsubBook();
      if (bookTimer) clearTimeout(bookTimer);
      window.removeEventListener("load", register);
      navigator.serviceWorker.removeEventListener("message", onSwMessage);
      navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
      clearTimeout(mountFlush);
    };
  }, []);

  return null;
}

export default PwaRegister;
